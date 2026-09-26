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
            if let Some(idx) = text.rfind('_') {
                let course_num = text[idx + 1..].trim();
                if !course_num.is_empty() {
                    courses.push((internal_id.to_string(), course_num.to_string()));
                }
            }
        }
    }
    courses
}

/// Parses iStudy learn_ranking.php student list.
/// Extracts student ID and student name, filtering out system accounts.
pub fn parse_istudy_students(html: &str) -> Result<Vec<CourseStudent>> {
    let document = Html::parse_document(html);
    let tr_selector = Selector::parse(".content .data2 tbody tr, table.data2 tbody tr, table.data2 tr").unwrap();
    let td_selector = Selector::parse("td").unwrap();
    let mut students = Vec::new();

    for tr in document.select(&tr_selector) {
        let tds: Vec<_> = tr.select(&td_selector).collect();
        // Student information is located in the second column (index 1)
        if tds.len() >= 2 {
            let text = tds[1].text().collect::<Vec<_>>().join(" ");
            let text = text.trim();
            // Expected format: "111360109 (何承軒)" or "111360109(何承軒)"
            if let Some(paren_idx) = text.find('(') {
                let id = text[..paren_idx].trim();
                let name = text[paren_idx + 1..].trim().trim_end_matches(')').trim();
                if !id.is_empty() && id != "istudyoaa" {
                    students.push(CourseStudent {
                        id: id.to_string(),
                        name: name.to_string(),
                    });
                }
            }
        }
    }

    Ok(students)
}
