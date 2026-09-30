use anyhow::{Result, anyhow};
use crate::api::models::{CalendarEvent, Course, RawCalendarEvent, Semester};
use reqwest::{
    Client as ReqwestClient,
    header::{HeaderMap, HeaderValue, USER_AGENT},
};
use serde_json::Value;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

pub struct Client {
    http_client: ReqwestClient,
    pub student_id: Option<String>,
}

impl Client {
    pub fn new() -> Result<Self> {
        let mut headers = HeaderMap::new();
        headers.insert(USER_AGENT, HeaderValue::from_static("Direk ios App"));
        headers.insert(
            "X-Client",
            HeaderValue::from_static("f39e5855ffb05dd0030e6cdd6b7b27f45303aa96dd5439f5021171b714afd755"),
        );

        let http_client = ReqwestClient::builder()
            .cookie_store(true)
            .default_headers(headers)
            .timeout(Duration::from_secs(15))
            .build()?;

        Ok(Client {
            http_client,
            student_id: None,
        })
    }

    pub async fn login(&mut self, student_id: &str, password: &str) -> Result<()> {
        let login_url = "https://app.ntut.edu.tw/login.do";
        let unix_millis = SystemTime::now().duration_since(UNIX_EPOCH)?.as_millis();

        let form = [
            ("muid", student_id),
            ("mpassword", password),
            ("thetime", &unix_millis.to_string()),
        ];

        let res = self
            .http_client
            .post(login_url)
            .form(&form)
            .header("Connection", "close")
            .send()
            .await?;

        let text = res.text().await?;
        let json: Value = serde_json::from_str(&text)?;

        let success = json["success"].as_bool().unwrap_or(false);
        let error_msg = json["errorMsg"].as_str().unwrap_or("");

        if !success {
            if !error_msg.is_empty() {
                return Err(anyhow!("登入失敗: {}", error_msg));
            }
            return Err(anyhow!("登入失敗 (未知錯誤)"));
        }

        self.student_id = Some(student_id.to_string());
        Ok(())
    }

    pub async fn sso(&mut self, ap_ou: &str) -> Result<()> {
        let sso_url = format!("https://app.ntut.edu.tw/ssoIndex.do?apOu={}", ap_ou);

        let res = self
            .http_client
            .get(&sso_url)
            .header("Referer", "https://app.ntut.edu.tw/")
            .send()
            .await?;
        let body = res.text().await?;

        let parsed = crate::api::parser::parse_sso_html(&body, &sso_url);
        let (mut action_url, form_data) = match parsed {
            Ok(data) => data,
            Err(e) => {
                // If not logged in or session expired, attempt auto-reauthentication using stored credentials
                if let Ok((id, pass)) = crate::auth::keyring::get_credentials() {
                    if !id.is_empty() && !pass.is_empty() {
                        self.login(&id, &pass).await?;
                        let retry_res = self
                            .http_client
                            .get(&sso_url)
                            .header("Referer", "https://app.ntut.edu.tw/")
                            .send()
                            .await?;
                        let retry_body = retry_res.text().await?;
                        crate::api::parser::parse_sso_html(&retry_body, &sso_url)?
                    } else {
                        return Err(e);
                    }
                } else {
                    return Err(e);
                }
            }
        };

        if action_url.scheme() == "http" {
            let _ = action_url.set_scheme("https");
        }

        self.http_client
            .post(action_url)
            .header("Referer", &sso_url)
            .form(&form_data)
            .send()
            .await?;

        Ok(())
    }

    /// Fetches schedule (aa_030_oauth) then rank/GPA (aa_003_LB_oauth) in sequence.
    pub async fn fetch_schedule(
        &mut self,
    ) -> Result<(
        Vec<crate::api::models::Course>,
        crate::api::models::StudentInfo,
    )> {
        // Step 1: Fetch schedule via aa_030_oauth session
        self.sso("aa_030_oauth").await?;
        let schedule_url = "https://aps-course.ntut.edu.tw/oads/Main?func=ShowSchedule";
        let schedule_body = self
            .http_client
            .get(schedule_url)
            .send()
            .await?
            .text()
            .await?;

        // Step 2: Fetch rank/GPA via aa_003_LB_oauth session (學業成績查詢專區)
        self.sso("aa_003_LB_oauth").await?;
        let rank_url = "https://aps-course.ntut.edu.tw/StuQuery/QryRank.jsp";
        let gpa_url = "https://aps-course.ntut.edu.tw/StuQuery/QryGPA.jsp";
        let stu_referer = "https://aps-course.ntut.edu.tw/StuQuery/StudentQuery.jsp";

        let rank_body = self
            .http_client
            .get(rank_url)
            .header("Referer", stu_referer)
            .send()
            .await?
            .text()
            .await?;

        let gpa_body = self
            .http_client
            .get(gpa_url)
            .header("Referer", stu_referer)
            .send()
            .await?
            .text()
            .await?;

        let mut courses = crate::api::parser::parse_schedule_html(&schedule_body)?;
        let student_info = crate::api::parser::parse_student_info_html(&rank_body, &gpa_body)?;

        // Enrich schedule courses with credits and courseType from Gnehs CDN
        let _ = self.enrich_courses_from_gnehs(&mut courses).await;

        Ok((courses, student_info))
    }

    /// Fetches the list of past and available semesters from Select.jsp (aa_0010-oauth).
    #[allow(dead_code)]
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
    #[allow(dead_code)]
    pub async fn fetch_schedule_by_semester(
        &mut self,
        student_id: &str,
        year: u32,
        term: u8,
    ) -> Result<Vec<Course>> {
        self.sso("aa_0010-oauth").await?;
        let effective_id = if student_id.is_empty() {
            self.student_id.as_deref().unwrap_or("")
        } else {
            student_id
        };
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

        if body.contains("尚未登錄入口網站")
            || body.contains("應用系統連線已逾時")
            || body.contains("應用系統已中斷連線")
        {
            self.sso("aa_0010-oauth").await?;
            let retry_res = self
                .http_client
                .get(&url)
                .header("Referer", referer)
                .send()
                .await?;
            body = retry_res.text().await?;
        }

        Ok(crate::api::parser::parse_past_schedule_html(&body))
    }

    pub async fn fetch_grades(&mut self) -> Result<Vec<crate::api::models::SemesterGrades>> {
        let qry_url = "https://aps-stu.ntut.edu.tw/StuQuery/QryScore.jsp?format=-2";
        let referer = "https://aps-stu.ntut.edu.tw/StuQuery/QryScore.jsp";

        let res = self
            .http_client
            .get(qry_url)
            .header("Referer", referer)
            .send()
            .await?;
        let mut body = res.text().await?;

        // Check if session expired or disconnected; re-authenticate via SSO if needed
        if body.contains("應用系統已中斷連線") || body.trim().is_empty() {
            self.sso("sa_003_oauth").await?;

            let retry_res = self
                .http_client
                .get(qry_url)
                .header("Referer", referer)
                .send()
                .await?;
            body = retry_res.text().await?;
        }

        if body.contains("應用系統已中斷連線") {
            return Err(anyhow!("查詢成績失敗：應用系統已中斷連線"));
        }

        crate::api::parser::parse_grades_html(&body)
    }

    /// Fetches course syllabus (大綱與評分標準) from Gnehs CDN for a given course ID / number.
    /// Traverses semesters in descending order starting from the current semester.
    pub async fn fetch_gnehs_syllabus(
        &self,
        course_id: &str,
    ) -> Result<Vec<crate::api::models::CourseSyllabus>> {
        let trimmed_id = course_id.trim();
        if trimmed_id.is_empty() {
            return Err(anyhow!("無效的課程編號"));
        }

        let candidate_sems = get_candidate_sems(5);

        for (year, sem) in &candidate_sems {
            let url = format!(
                "https://gnehs.github.io/ntut-course-crawler-node/{}/{}/course/{}.json",
                year, sem, trimmed_id
            );
            if let Ok(res) = self.http_client.get(&url).send().await
                && res.status().is_success()
                    && let Ok(syllabuses) =
                        res.json::<Vec<crate::api::models::CourseSyllabus>>().await
                        && !syllabuses.is_empty() {
                            return Ok(syllabuses);
                        }
        }

        Err(anyhow!("查無課程大綱資料 (ID: {})", trimmed_id))
    }

    /// Enriches parsed schedule courses with official credits and category (▲, ★, △)
    /// by querying Gnehs CDN catalog.
    pub async fn enrich_courses_from_gnehs(
        &self,
        courses: &mut [crate::api::models::Course],
    ) -> Result<()> {
        if courses.is_empty() {
            return Ok(());
        }

        #[derive(serde::Deserialize)]
        struct GnehsCourseItem {
            #[serde(default)]
            id: String,
            #[serde(default)]
            credit: String,
            #[serde(default, rename = "courseType")]
            course_type: String,
        }

        let candidate_sems = get_candidate_sems(5);

        for (year, sem) in &candidate_sems {
            let url = format!(
                "https://gnehs.github.io/ntut-course-crawler-node/{}/{}/main.json",
                year, sem
            );
            if let Ok(res) = self.http_client.get(&url).send().await
                && res.status().is_success()
                    && let Ok(items) = res.json::<Vec<GnehsCourseItem>>().await {
                        let mut map = std::collections::HashMap::new();
                        for item in items {
                            if !item.id.is_empty() {
                                map.insert(item.id, (item.credit, item.course_type));
                            }
                        }

                        let mut matched_any = false;
                        for c in courses.iter_mut() {
                            if let Some((credit, c_type)) = map.get(&c.id) {
                                if !credit.is_empty() {
                                    c.credit = credit.clone();
                                }
                                if !c_type.is_empty() {
                                    c.course_type = c_type.clone();
                                }
                                matched_any = true;
                            } else if c.course_type.is_empty() {
                                let (sym, _) = crate::api::parser::classify_course_category(
                                    &c.name,
                                    &c.id,
                                    "",
                                    "",
                                );
                                c.course_type = sym.to_string();
                            }
                        }

                        if matched_any {
                            return Ok(());
                        }
                    }
        }

        // Fallback default category
        for c in courses.iter_mut() {
            if c.course_type.is_empty() {
                let (sym, _) = crate::api::parser::classify_course_category(&c.name, &c.id, "", "");
                c.course_type = sym.to_string();
            }
        }

        Ok(())
    }

    /// Fetches course enrolled students (修課名單) from iStudy (iSchool+).
    pub async fn fetch_course_students(
        &mut self,
        course_number: &str,
    ) -> Result<Vec<crate::api::models::CourseStudent>> {
        let trimmed_num = course_number.trim();
        if trimmed_num.is_empty() {
            return Err(anyhow!("無效的課程編號"));
        }

        // 1. Authenticate to iStudy via SSO (auto-reauths if session expired)
        self.sso("ischool_plus_oauth").await?;

        // 2. Fetch course list navigation bar to map course_number -> internal_id
        let sysbar_url = "https://istudy.ntut.edu.tw/learn/mooc_sysbar.php";
        let sysbar_body = self
            .http_client
            .get(sysbar_url)
            .send()
            .await?
            .text()
            .await?;

        let course_map = crate::api::parser::parse_istudy_courses(&sysbar_body);
        let internal_id = match course_map
            .into_iter()
            .find(|(_, num)| num == trimmed_num)
            .map(|(id, _)| id)
        {
            Some(id) => id,
            None => {
                // If course is not on iStudy (e.g. PE, military, off-semester),
                // return an empty roster (matching tattoo behavior).
                return Ok(Vec::new());
            }
        };

        // 3. Switch course context in iStudy
        let goto_url = "https://istudy.ntut.edu.tw/learn/goto_course.php";
        let xml_payload = format!(
            "<manifest><ticket/><course_id>{}</course_id><env/></manifest>",
            internal_id
        );
        self.http_client
            .post(goto_url)
            .header("Content-Type", "application/x-www-form-urlencoded")
            .body(xml_payload)
            .send()
            .await?;

        // 4. Fetch student ranking / roster page
        let ranking_url = "https://istudy.ntut.edu.tw/learn/learn_ranking.php";
        let ranking_body = self
            .http_client
            .get(ranking_url)
            .send()
            .await?
            .text()
            .await?;

        crate::api::parser::parse_istudy_students(&ranking_body)
    }

    /// Fetches campus calendar events from Portal API (calModeApp.do).
    pub async fn fetch_calendar(
        &self,
        start_date: chrono::NaiveDate,
        end_date: chrono::NaiveDate,
    ) -> Result<Vec<CalendarEvent>> {
        let url = format!(
            "https://app.ntut.edu.tw/calModeApp.do?startDate={}&endDate={}",
            start_date.format("%Y/%m/%d"),
            end_date.format("%Y/%m/%d")
        );
        let taipei_offset = chrono::FixedOffset::east_opt(8 * 3600).unwrap();

        let res = self
            .http_client
            .get(&url)
            .header("Connection", "close")
            .send()
            .await?;

        let raw_events: Vec<RawCalendarEvent> = res.json().await?;

        let events = raw_events
            .into_iter()
            .filter(|e| e.is_holiday.as_deref() != Some("1"))
            .filter_map(|e| {
                let id = e.id?;
                let start_utc = chrono::DateTime::from_timestamp_millis(e.cal_start)?;
                let end_utc = chrono::DateTime::from_timestamp_millis(e.cal_end)?;
                let start_taipei = start_utc.with_timezone(&taipei_offset).naive_local();
                let mut end_taipei = end_utc.with_timezone(&taipei_offset).naive_local();

                let all_day = e.all_day.as_deref() == Some("1");
                if all_day && end_taipei > start_taipei {
                    end_taipei -= chrono::Duration::seconds(1);
                }

                let title = e.cal_title.unwrap_or_default().trim().to_string();
                if title.is_empty() {
                    return None;
                }

                Some(CalendarEvent {
                    id,
                    title,
                    start: start_taipei,
                    end: end_taipei,
                    all_day,
                    place: e.cal_place.filter(|s| !s.trim().is_empty()),
                    content: e.cal_content.filter(|s| !s.trim().is_empty()),
                    creator_name: e.creator_name.filter(|s| !s.trim().is_empty()),
                })
            })
            .collect();

        Ok(events)
    }
}

#[allow(unused_imports)]
pub use crate::api::models::{candidate_sems_from_date, date_to_semester, get_candidate_sems};
