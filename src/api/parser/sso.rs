use anyhow::{Result, anyhow};
use scraper::{Html, Selector};

pub fn parse_sso_html(html: &str, sso_url: &str) -> Result<(reqwest::Url, Vec<(String, String)>)> {
    let document = Html::parse_document(html);
    let form_selector =
        Selector::parse("form[name='ssoForm'], form#ssoForm, form[name='ssoform'], form").unwrap();
    let input_selector = Selector::parse("input").unwrap();

    let form = document
        .select(&form_selector)
        .next()
        .ok_or_else(|| anyhow!("SSO form not found, might not be logged in"))?;

    let action = form
        .value()
        .attr("action")
        .ok_or_else(|| anyhow!("SSO form action missing"))?;

    let base_url = reqwest::Url::parse(sso_url)?;
    let mut action_url = base_url.join(action)?;
    // Enforce HTTPS to prevent port 80 timeout on NTUT subsystem servers (e.g. iStudy)
    if action_url.scheme() == "http" {
        let _ = action_url.set_scheme("https");
    }

    let mut form_data = Vec::new();
    for input in form.select(&input_selector) {
        if let Some(name) = input.value().attr("name") {
            let value = input.value().attr("value").unwrap_or("");
            form_data.push((name.to_string(), value.to_string()));
        }
    }

    Ok((action_url, form_data))
}
