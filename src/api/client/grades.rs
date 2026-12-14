use super::Client;
use anyhow::{Result, anyhow};

impl Client {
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
}
