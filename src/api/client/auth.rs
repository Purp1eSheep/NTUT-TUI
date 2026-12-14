use super::Client;
use anyhow::{Result, anyhow};
use serde_json::Value;
use std::time::{SystemTime, UNIX_EPOCH};

impl Client {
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
}
