use super::Client;
use crate::api::models::{CampusCourse, WithdrawalResponse, WithdrawalStatItem};
use anyhow::{Result, bail};

pub(crate) fn parse_withdrawal_stats_json(text: &str) -> Result<Vec<WithdrawalStatItem>> {
    // Support both { "data": [...] } and direct array [...]
    if let Ok(resp) = serde_json::from_str::<WithdrawalResponse>(text) {
        return Ok(resp.data);
    }

    if let Ok(items) = serde_json::from_str::<Vec<WithdrawalStatItem>>(text) {
        return Ok(items);
    }

    bail!("退選率 JSON 解析失敗")
}

impl Client {
    /// Fetches all campus courses for the specified semester from Gnehs CDN.
    pub async fn fetch_campus_courses(&self, year: &str, sem: &str) -> Result<Vec<CampusCourse>> {
        let year = year.trim();
        let sem = sem.trim();
        if year.is_empty()
            || sem.is_empty()
            || !year.chars().all(|c| c.is_ascii_digit())
            || !sem.chars().all(|c| c.is_ascii_digit())
        {
            bail!("無效的學期參數: {}-{}", year, sem);
        }

        let url = format!(
            "https://gnehs.github.io/ntut-course-crawler-node/{}/{}/main.json",
            year, sem
        );

        let res = self
            .http_client
            .get(&url)
            .timeout(std::time::Duration::from_secs(30))
            .send()
            .await?
            .error_for_status()?;
        let courses: Vec<CampusCourse> = res.json().await?;
        Ok(courses)
    }

    /// Fetches withdrawal statistics (recent 3 years) from Gnehs CDN.
    pub async fn fetch_withdrawal_stats(&self) -> Result<Vec<WithdrawalStatItem>> {
        let url = "https://gnehs.github.io/ntut-course-crawler-node/analytics/withdrawal-recent-3-years.json";
        let res = self.http_client.get(url).send().await?.error_for_status()?;
        let text = res.text().await?;
        parse_withdrawal_stats_json(&text)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_withdrawal_stats_json_variants() {
        let wrapped = r#"{"data":[{"name":"王老師","withdraw":10,"people":50,"rate":20.0,"rate_percent":"20.00%"}]}"#;
        let parsed = parse_withdrawal_stats_json(wrapped).unwrap();
        assert_eq!(parsed.len(), 1);
        assert_eq!(parsed[0].name, "王老師");

        let bare =
            r#"[{"name":"李老師","withdraw":5,"people":25,"rate":20.0,"rate_percent":"20.00%"}]"#;
        let parsed_bare = parse_withdrawal_stats_json(bare).unwrap();
        assert_eq!(parsed_bare.len(), 1);
        assert_eq!(parsed_bare[0].name, "李老師");

        let empty_wrapped = r#"{"data":[]}"#;
        assert!(
            parse_withdrawal_stats_json(empty_wrapped)
                .unwrap()
                .is_empty()
        );

        assert!(parse_withdrawal_stats_json("<html>404 Not Found</html>").is_err());
        assert!(parse_withdrawal_stats_json("").is_err());
    }
}
