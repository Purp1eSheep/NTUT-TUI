use crate::api::models::CourseStudent;
use anyhow::Result;
use scraper::{Html, Selector};

/// Parses iStudy mooc_sysbar.php course select options.
/// Returns a list of (internal_id, course_number).
pub fn parse_istudy_courses(html: &str) -> Vec<(String, String)> {
    let document = Html::parse_document(html);
    let option_selector = Selector::parse("select#selcourse option, #selcourse option").unwrap();
    let mut courses = Vec::new();

    for option in document.select(&option_selector) {
        if let Some(internal_id) = option.value().attr("value") {
            let internal_id = internal_id.trim();
            if internal_id.is_empty() {
                continue;
            }
            let text = option.text().collect::<Vec<_>>().join("");
            let text = text.trim();
            let course_num = if let Some(idx) = text.rfind('_') {
                text[idx + 1..].trim()
            } else if let Some(idx) = text.rfind('(') {
                text[idx + 1..].trim_end_matches(')').trim()
            } else {
                ""
            };
            if !course_num.is_empty() {
                courses.push((internal_id.to_string(), course_num.to_string()));
            }
        }
    }
    courses
}

/// Parses iStudy learn_ranking.php student list.
/// Extracts student ID and student name, filtering out header rows ("學員", "名次") and system accounts.
pub fn parse_istudy_students(html: &str) -> Result<Vec<CourseStudent>> {
    let document = Html::parse_document(html);
    let tr_selector =
        Selector::parse(".content .data2 tbody tr, table.data2 tbody tr, table.data2 tr").unwrap();
    let td_selector = Selector::parse("td").unwrap();
    let mut students = Vec::new();

    for tr in document.select(&tr_selector) {
        let tds: Vec<_> = tr.select(&td_selector).collect();
        // Student information is located in the second column (index 1)
        if tds.len() >= 2 {
            let col0 = tds[0].text().collect::<Vec<_>>().join(" ");
            let col0 = col0.trim();
            // Filter header rows where first column is "名次", "Rank", "序號", "#"
            if col0 == "名次" || col0.eq_ignore_ascii_case("rank") || col0 == "序號" || col0 == "#"
            {
                continue;
            }

            let text = tds[1].text().collect::<Vec<_>>().join(" ");
            let text = text.trim();
            if text.is_empty()
                || text == "學員"
                || text == "學號"
                || text == "姓名"
                || (text.starts_with("學員") && !text.chars().any(|c| c.is_ascii_digit()))
            {
                continue;
            }

            // Expected format: "111360109 (何承軒)" or "111360109(何承軒)" or "111360109 何承軒" or "111360109"
            let (id, name) = if let Some(paren_idx) = text.find('(') {
                (
                    text[..paren_idx].trim().to_string(),
                    text[paren_idx + 1..]
                        .trim()
                        .trim_end_matches(')')
                        .trim()
                        .to_string(),
                )
            } else {
                let parts: Vec<&str> = text.split_whitespace().collect();
                if let Some(first) = parts.first() {
                    let name = parts[1..].join(" ");
                    (first.to_string(), name)
                } else {
                    (text.to_string(), String::new())
                }
            };

            // Strict student ID validation:
            // 1. Must not be empty or header label keywords ("學員", "學號", "姓名", "名次")
            // 2. Must not be system account "istudyoaa", "admin", "system"
            // 3. Must be ASCII alphanumeric with optional '-' or '_' (completely eliminates Chinese words like "學員")
            // 4. Must contain at least one ASCII digit (student numbers always have digits)
            if id.is_empty()
                || id == "學員"
                || id == "學號"
                || id == "姓名"
                || id == "名次"
                || id.eq_ignore_ascii_case("istudyoaa")
                || id.eq_ignore_ascii_case("admin")
                || id.eq_ignore_ascii_case("system")
            {
                continue;
            }

            if !id
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
            {
                continue;
            }

            if !id.chars().any(|c| c.is_ascii_digit()) {
                continue;
            }

            students.push(CourseStudent { id, name });
        }
    }

    Ok(students)
}
