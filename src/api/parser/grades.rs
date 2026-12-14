use crate::api::models::{Grade, SemesterGrades};
use anyhow::Result;
use regex::Regex;
use scraper::{Html, Selector};

use super::classify::classify_course_category;

pub fn parse_grades_html(html: &str) -> Result<Vec<SemesterGrades>> {
    let document = Html::parse_document(html);
    let item_selector = Selector::parse("input[type='submit'], table").unwrap();
    let tr_selector = Selector::parse("tr").unwrap();
    let td_th_selector = Selector::parse("td, th").unwrap();
    let sem_regex = Regex::new(r"(\d+)\s*學年度\s*第\s*(\d+)\s*學期").unwrap();

    let mut all_semesters = Vec::new();
    let mut pending_semester: Option<String> = None;

    for element in document.select(&item_selector) {
        if element.value().name() == "input" {
            if let Some(val) = element.value().attr("value")
                && sem_regex.is_match(val)
            {
                pending_semester = Some(val.trim().to_string());
            }
        } else if element.value().name() == "table" {
            let mut semester_grades = Vec::new();

            for row in element.select(&tr_selector) {
                let mut row_texts = Vec::new();
                for cell in row.select(&td_th_selector) {
                    let text = cell.text().collect::<Vec<_>>().join("");
                    row_texts.push(text.trim().to_string());
                }
                if row_texts.is_empty() {
                    continue;
                }

                let full_row_text = row_texts.join(" ");
                if full_row_text.contains("學年度") && full_row_text.contains("學期") {
                    if pending_semester.is_none() {
                        pending_semester = Some(full_row_text.trim().to_string());
                    }
                    continue;
                }

                // Skip header row
                if (row_texts[0].contains("課") && row_texts[0].contains("號"))
                    || (row_texts.len() > 2
                        && (row_texts[2].contains("課") && row_texts[2].contains("程")))
                    || (row_texts.len() > 2 && row_texts[2].contains("Course Name"))
                {
                    continue;
                }

                if row_texts.len() >= 8 {
                    let name = row_texts[2].clone();
                    if name.contains("總 平 均")
                        || name.contains("操行成績")
                        || name == "科目名稱"
                        || name.contains("This Semester Score")
                    {
                        continue;
                    }

                    let req_elec = row_texts[1]
                        .chars()
                        .find(|c| !c.is_whitespace())
                        .unwrap_or(' ')
                        .to_string();

                    let code = if row_texts.len() > 4 {
                        row_texts[4].trim().to_string()
                    } else {
                        String::new()
                    };

                    let remark = if row_texts.len() > 8 {
                        row_texts[8].trim()
                    } else {
                        ""
                    };

                    let (cat_sym, cat_name) =
                        classify_course_category(&name, &code, &req_elec, remark);

                    let credits = row_texts[6].replace('#', "").trim().to_string();
                    let score = row_texts[7].trim().to_string();

                    semester_grades.push(Grade {
                        name,
                        required_elective: req_elec,
                        credits,
                        score,
                        code,
                        category_symbol: cat_sym.to_string(),
                        category_name: cat_name.to_string(),
                    });
                }
            }

            if !semester_grades.is_empty() {
                let sem_name = pending_semester
                    .take()
                    .unwrap_or_else(|| format!("第 {} 學期", all_semesters.len() + 1));
                all_semesters.push(SemesterGrades {
                    semester: sem_name,
                    grades: semester_grades,
                });
            }
        }
    }

    // Detect student's department code from major required courses
    let mut dept_counts = std::collections::HashMap::new();
    for sem in &all_semesters {
        for g in &sem.grades {
            if g.required_elective == "必" {
                let prefix: String = g.code.chars().take(3).collect();
                if prefix.chars().count() == 3
                    && !matches!(
                        prefix.as_str(),
                        "100" | "110" | "140" | "141" | "142" | "14E"
                    )
                {
                    *dept_counts.entry(prefix).or_insert(0) += 1;
                }
            }
        }
    }
    if let Some((dept, _)) = dept_counts.into_iter().max_by_key(|&(_, count)| count) {
        for sem in &mut all_semesters {
            for g in &mut sem.grades {
                if g.required_elective == "選"
                    && g.code.chars().nth(2).is_some()
                    && !g.code.starts_with("14")
                    && !g.code.starts_with(&dept)
                {
                    g.category_symbol = "☆".to_string();
                    g.category_name = "系外選修".to_string();
                }
            }
        }
    }

    Ok(all_semesters)
}
