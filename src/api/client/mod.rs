use anyhow::Result;
use reqwest::{
    Client as ReqwestClient,
    header::{HeaderMap, HeaderValue, USER_AGENT},
};
use std::time::Duration;

pub struct Client {
    pub(crate) http_client: ReqwestClient,
    pub student_id: Option<String>,
}

impl Client {
    pub fn new() -> Result<Self> {
        let mut headers = HeaderMap::new();
        headers.insert(USER_AGENT, HeaderValue::from_static("Direk ios App"));
        headers.insert(
            "X-Client",
            HeaderValue::from_static(
                "f39e5855ffb05dd0030e6cdd6b7b27f45303aa96dd5439f5021171b714afd755",
            ),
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
}

mod auth;
mod calendar;
mod course;
mod explore;
mod grades;
mod schedule;
