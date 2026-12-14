use super::Client;
use crate::api::models::{get_candidate_sems_with_next, parse_semester_key};
use anyhow::{Result, anyhow};

impl Client {
    /// Fetches course syllabus (大綱與評分標準) from Gnehs CDN for a given course ID / number.
    /// Prioritizes `preferred_sem` if provided, then traverses semesters starting from next semester.
    pub async fn fetch_gnehs_syllabus(
        &self,
        course_id: &str,
        preferred_sem: Option<&str>,
    ) -> Result<Vec<crate::api::models::CourseSyllabus>> {
        let trimmed_id = course_id.trim();
        if trimmed_id.is_empty() {
            return Err(anyhow!("無效的課程編號"));
        }

        let mut candidate_sems: Vec<(String, String)> = Vec::new();
        if let Some(pref) = preferred_sem
            && let Some(parsed) = parse_semester_key(pref)
        {
            candidate_sems.push((parsed.year.to_string(), parsed.term.to_string()));
        }
        for pair in get_candidate_sems_with_next(6) {
            if !candidate_sems.contains(&pair) {
                candidate_sems.push(pair);
            }
        }

        for (year, sem) in &candidate_sems {
            let url = format!(
                "https://gnehs.github.io/ntut-course-crawler-node/{}/{}/course/{}.json",
                year, sem, trimmed_id
            );
            if let Ok(res) = self.http_client.get(&url).send().await
                && res.status().is_success()
                && let Ok(syllabuses) = res.json::<Vec<crate::api::models::CourseSyllabus>>().await
                && !syllabuses.is_empty()
            {
                return Ok(syllabuses);
            }
        }

        Err(anyhow!("查無課程大綱資料 (ID: {})", trimmed_id))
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
}
