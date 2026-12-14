use super::Client;
use crate::api::models::{Course, Semester};
use anyhow::Result;

fn is_session_expired_body(body: &str) -> bool {
    body.trim().is_empty()
        || body.contains("尚未登錄入口網站")
        || body.contains("應用系統連線已逾時")
        || body.contains("應用系統已中斷連線")
        || body.contains("Please login")
}

impl Client {
    /// Fetches current/next schedule from oads (aa_030_oauth) without blocking on external CDN.
    pub async fn fetch_oads_schedule(&mut self) -> Result<(Option<Semester>, Vec<Course>)> {
        self.sso("aa_030_oauth").await?;
        let schedule_url = "https://aps-course.ntut.edu.tw/oads/Main?func=ShowSchedule";
        let schedule_body = self
            .http_client
            .get(schedule_url)
            .send()
            .await?
            .text()
            .await?;

        let semester = crate::api::parser::parse_schedule_semester(&schedule_body);
        let mut courses = crate::api::parser::parse_schedule_html(&schedule_body)?;
        for c in &mut courses {
            if c.course_type.is_empty() {
                let (sym, _) = crate::api::parser::classify_course_category(&c.name, &c.id, "", "");
                c.course_type = sym.to_string();
            }
        }

        Ok((semester, courses))
    }

    /// Fetches class/department rank and GPA via aa_003_LB_oauth session (學業成績查詢專區).
    pub async fn fetch_student_info(&mut self) -> Result<crate::api::models::StudentInfo> {
        self.sso("aa_003_LB_oauth").await?;
        let rank_url = "https://aps-course.ntut.edu.tw/StuQuery/QryRank.jsp";
        let gpa_url = "https://aps-course.ntut.edu.tw/StuQuery/QryGPA.jsp";
        let stu_referer = "https://aps-course.ntut.edu.tw/StuQuery/StudentQuery.jsp";

        let mut rank_body = self
            .http_client
            .get(rank_url)
            .header("Referer", stu_referer)
            .send()
            .await?
            .text()
            .await?;

        let mut gpa_body = self
            .http_client
            .get(gpa_url)
            .header("Referer", stu_referer)
            .send()
            .await?
            .text()
            .await?;

        if is_session_expired_body(&rank_body) || is_session_expired_body(&gpa_body) {
            self.sso("aa_003_LB_oauth").await?;
            rank_body = self
                .http_client
                .get(rank_url)
                .header("Referer", stu_referer)
                .send()
                .await?
                .text()
                .await?;
            gpa_body = self
                .http_client
                .get(gpa_url)
                .header("Referer", stu_referer)
                .send()
                .await?
                .text()
                .await?;
            if is_session_expired_body(&rank_body) || is_session_expired_body(&gpa_body) {
                return Err(anyhow::anyhow!("成績查詢系統連線逾時，請重新登入後再試"));
            }
        }

        crate::api::parser::parse_student_info_html(&rank_body, &gpa_body)
    }

    /// Fetches the list of past and available semesters from Select.jsp (aa_0010-oauth).
    pub async fn fetch_semester_list(&mut self) -> Result<Vec<Semester>> {
        self.sso("aa_0010-oauth").await?;
        let url = "https://aps.ntut.edu.tw/course/tw/Select.jsp";
        let res = self
            .http_client
            .get(url)
            .header("Referer", "https://aps.ntut.edu.tw/course/")
            .send()
            .await?;
        let mut body = res.text().await?;

        if body.contains("尚未登錄入口網站")
            || body.contains("應用系統連線已逾時")
            || body.contains("應用系統已中斷連線")
        {
            self.sso("aa_0010-oauth").await?;
            let retry_res = self
                .http_client
                .get(url)
                .header("Referer", "https://aps.ntut.edu.tw/course/")
                .send()
                .await?;
            body = retry_res.text().await?;
        }

        Ok(crate::api::parser::parse_semester_list(&body))
    }

    /// Fetches the course schedule for a specific semester from Select.jsp?format=-2... (aa_0010-oauth).
    pub async fn fetch_schedule_by_semester(
        &mut self,
        student_id: &str,
        year: u32,
        term: u8,
    ) -> Result<Vec<Course>> {
        let effective_id = if student_id.is_empty() {
            self.student_id.as_deref().unwrap_or("")
        } else {
            student_id
        };
        if effective_id.is_empty() {
            return Err(anyhow::anyhow!("缺少學號，無法查詢學期課表"));
        }

        let url = format!(
            "https://aps.ntut.edu.tw/course/tw/Select.jsp?format=-2&code={}&year={}&sem={}",
            effective_id, year, term
        );
        let referer = "https://aps.ntut.edu.tw/course/tw/Select.jsp";
        let res = self
            .http_client
            .get(&url)
            .header("Referer", referer)
            .send()
            .await?;
        let mut body = res.text().await?;

        if is_session_expired_body(&body) {
            self.sso("aa_0010-oauth").await?;
            let retry_res = self
                .http_client
                .get(&url)
                .header("Referer", referer)
                .send()
                .await?;
            body = retry_res.text().await?;
            if is_session_expired_body(&body) {
                return Err(anyhow::anyhow!("選課系統連線逾時，請重新登入後再試"));
            }
        }

        Ok(crate::api::parser::parse_past_schedule_html(&body))
    }
}
