use anyhow::{Result, anyhow};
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

    pub async fn sso(&self, ap_ou: &str) -> Result<()> {
        let sso_url = format!("https://app.ntut.edu.tw/ssoIndex.do?apOu={}", ap_ou);

        let res = self
            .http_client
            .get(&sso_url)
            .header("Referer", "https://app.ntut.edu.tw/")
            .send()
            .await?;
        let body = res.text().await?;

        let (action_url, form_data) = crate::api::parser::parse_sso_html(&body, &sso_url)?;

        self.http_client
            .post(action_url)
            .header("Referer", &sso_url)
            .form(&form_data)
            .send()
            .await?;

        Ok(())
    }

    pub async fn fetch_schedule(&self) -> Result<Vec<crate::api::models::Course>> {
        self.sso("aa_030_oauth").await?;

        let target_url = "https://aps-course.ntut.edu.tw/oads/Main?func=ShowSchedule";

        let res = self.http_client.get(target_url).send().await?;
        let body = res.text().await?;

        crate::api::parser::parse_schedule_html(&body)
    }

    pub async fn fetch_grades(&self) -> Result<Vec<crate::api::models::SemesterGrades>> {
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

        let _ = std::fs::create_dir_all("scratch");
        std::fs::write("scratch/grades_dump.html", &body).unwrap_or_default();

        if body.contains("應用系統已中斷連線") {
            return Err(anyhow!("查詢成績失敗：應用系統已中斷連線"));
        }

        crate::api::parser::parse_grades_html(&body)
    }
}
