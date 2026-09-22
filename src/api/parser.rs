use crate::api::models::{Course, Grade, SemesterGrades};
use anyhow::{Result, anyhow};
use regex::Regex;
use scraper::{Html, Selector};

pub fn parse_schedule_html(html: &str) -> Result<Vec<Course>> {
    let document = Html::parse_document(html);
    let table_selector = Selector::parse("table").unwrap();
    let tr_selector = Selector::parse("tr").unwrap();
    let td_th_selector = Selector::parse("td, th").unwrap();

    let mut grid_courses = Vec::new();
    let mut unscheduled_courses = Vec::new();
    let days = [
        "星期日",
        "星期一",
        "星期二",
        "星期三",
        "星期四",
        "星期五",
        "星期六",
    ];

    let mut parsed_grid = false;

    for table in document.select(&table_selector) {
        // 1. Check if this is the schedule grid table
        if !parsed_grid {
            let first_tr_text = table
                .select(&tr_selector)
                .next()
                .map(|tr| tr.text().collect::<Vec<_>>().join(" "))
                .unwrap_or_default();

            if first_tr_text.contains("星期")
                && (first_tr_text.contains("節次") || first_tr_text.contains("星期一"))
            {
                parsed_grid = true;
                let mut row_idx = 0;
                for row in table.select(&tr_selector) {
                    if row_idx == 0 {
                        row_idx += 1;
                        continue;
                    }

                    let mut cells = row.select(&td_th_selector);
                    let period_cell = cells.next();
                    if period_cell.is_none() {
                        continue;
                    }
                    let period = period_cell
                        .unwrap()
                        .text()
                        .collect::<Vec<_>>()
                        .join("")
                        .trim()
                        .to_string();
                    if period.is_empty() {
                        continue;
                    }

                    let mut day_idx = 0;
                    for cell in cells {
                        if day_idx >= 7 {
                            break;
                        }
                        let text = cell.text().collect::<Vec<_>>().join(" ").trim().to_string();
                        if !text.is_empty() {
                            let parts: Vec<&str> = text.split_whitespace().collect();
                            let name = if parts.len() > 1 {
                                parts[1].to_string()
                            } else {
                                text.clone()
                            };
                            let instructor = if parts.len() > 2 {
                                parts[2].trim_matches(|c| c == '(' || c == ')').to_string()
                            } else {
                                "".to_string()
                            };
                            let location = if parts.len() > 3 {
                                parts[3].to_string()
                            } else {
                                "".to_string()
                            };

                            grid_courses.push(Course {
                                day: days[day_idx].to_string(),
                                period: period.clone(),
                                name,
                                instructor,
                                location,
                            });
                        }
                        day_idx += 1;
                    }
                }
                continue;
            }
        }

        // 2. Check if this is an unscheduled courses table
        let mut header_found = false;
        let mut name_col = None;
        let mut instructor_col = None;
        let mut location_col = None;

        for row in table.select(&tr_selector) {
            let cells: Vec<_> = row.select(&td_th_selector).collect();
            let cell_texts: Vec<String> = cells
                .iter()
                .map(|c| c.text().collect::<Vec<_>>().join(" ").trim().to_string())
                .collect();

            if !header_found {
                let has_code = cell_texts.iter().any(|t| t.contains("課號"));
                let has_name = cell_texts.iter().any(|t| t.contains("課程名稱"));
                if has_code && has_name {
                    header_found = true;
                    name_col = cell_texts.iter().position(|t| t.contains("課程名稱"));
                    instructor_col = cell_texts
                        .iter()
                        .position(|t| t.contains("教師") || t.contains("授課"));
                    location_col = cell_texts
                        .iter()
                        .position(|t| t.contains("教室") || t.contains("地點"));
                }
            } else if let Some(n_col) = name_col {
                if cells.len() > n_col {
                    let name = cell_texts[n_col].clone();
                    if !name.is_empty() && !name.contains("課程名稱") {
                        let instructor = instructor_col
                            .and_then(|idx| cell_texts.get(idx))
                            .cloned()
                            .unwrap_or_default();
                        let location = location_col
                            .and_then(|idx| cell_texts.get(idx))
                            .cloned()
                            .unwrap_or_default();

                        unscheduled_courses.push(Course {
                            day: "".to_string(),
                            period: "".to_string(),
                            name,
                            instructor,
                            location,
                        });
                    }
                }
            }
        }
    }

    let day_order = |d: &str| -> usize { days.iter().position(|&x| x == d).unwrap_or(7) };

    grid_courses.sort_by_key(|c| day_order(&c.day));

    let mut merged: Vec<Course> = Vec::new();
    for c in grid_courses {
        if let Some(last) = merged.last_mut() {
            if last.day == c.day
                && last.name == c.name
                && last.instructor == c.instructor
                && last.location == c.location
            {
                let start = last.period.split('~').next().unwrap();
                last.period = format!("{}~{}", start, c.period);
                continue;
            }
        }
        merged.push(c);
    }

    merged.extend(unscheduled_courses);

    Ok(merged)
}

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
            if let Some(val) = element.value().attr("value") {
                if sem_regex.is_match(val) {
                    pending_semester = Some(val.trim().to_string());
                }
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
                    || (row_texts.len() > 2 && (row_texts[2].contains("課") && row_texts[2].contains("程")))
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

                    let credits = row_texts[6].replace('#', "").trim().to_string();
                    let score = row_texts[7].trim().to_string();

                    semester_grades.push(Grade {
                        name,
                        required_elective: req_elec,
                        credits,
                        score,
                    });
                }
            }

            if !semester_grades.is_empty() {
                let sem_name = pending_semester.take().unwrap_or_else(|| {
                    format!("第 {} 學期", all_semesters.len() + 1)
                });
                all_semesters.push(SemesterGrades {
                    semester: sem_name,
                    grades: semester_grades,
                });
            }
        }
    }

    Ok(all_semesters)
}

pub fn parse_sso_html(html: &str, sso_url: &str) -> Result<(reqwest::Url, Vec<(String, String)>)> {
    let document = Html::parse_document(html);
    let form_selector = Selector::parse("form[name='ssoForm']").unwrap();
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
    let action_url = base_url.join(action)?;

    let mut form_data = Vec::new();
    for input in form.select(&input_selector) {
        if let Some(name) = input.value().attr("name") {
            let value = input.value().attr("value").unwrap_or("");
            form_data.push((name.to_string(), value.to_string()));
        }
    }

    Ok((action_url, form_data))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn test_parse_grades_html() {
        let html = fs::read_to_string("web/學生查詢專區_files/Blank.html").unwrap();
        let grades = parse_grades_html(&html).unwrap();
        println!("Parsed {} semesters", grades.len());
        for g in &grades {
            println!("{}: {} courses", g.semester, g.grades.len());
        }
        assert_eq!(grades.len(), 1);
        assert_eq!(grades[0].semester, "114 學年度 第 2 學期 (2026 - Spring)");
        assert_eq!(grades[0].grades.len(), 10);
        assert_eq!(grades[0].grades[0].name, "微算機系統");
        assert_eq!(grades[0].grades[0].score, "91");
    }

    #[test]
    fn test_parse_historical_grades_html() {
        let html = fs::read_to_string("web/查詢歷年紀錄_files/Blank.html").unwrap();
        let grades = parse_grades_html(&html).unwrap();
        println!("Historical parsed {} semesters", grades.len());
        for g in &grades {
            println!("{}: {} courses", g.semester, g.grades.len());
        }
        assert_eq!(grades.len(), 4);

        // Check 114-2
        assert_eq!(grades[0].semester, "114 學年度 第 2 學期 (2026 - Spring)");
        assert_eq!(grades[0].grades.len(), 10);
        assert_eq!(grades[0].grades[0].name, "微算機系統");
        assert_eq!(grades[0].grades[0].required_elective, "必");
        assert_eq!(grades[0].grades[0].credits, "3.0");
        assert_eq!(grades[0].grades[0].score, "91");
        assert_eq!(grades[0].grades[9].name, "音樂概論");
        assert_eq!(grades[0].grades[9].required_elective, "通");
        assert_eq!(grades[0].grades[9].credits, "2.0");
        assert_eq!(grades[0].grades[9].score, "99");

        // Check 113-1
        assert_eq!(grades[3].semester, "113 學年度 第 1 學期 (2024 - Fall)");
        assert_eq!(grades[3].grades.len(), 12);
        assert_eq!(grades[3].grades[0].name, "全民國防教育");
        assert_eq!(grades[3].grades[0].score, "78");
    }

    #[test]
    fn test_parse_schedule_html() {
        let html = fs::read_to_string("web/網路加退選系統2.html").unwrap();
        let courses = parse_schedule_html(&html).unwrap();
        println!("Parsed {} courses from schedule HTML", courses.len());

        let tba = courses.iter().find(|c| c.name == "實務專題(一)");
        assert!(tba.is_some(), "Should find '實務專題(一)' in parsed courses");
        let tba = tba.unwrap();
        assert_eq!(tba.day, "");
        assert_eq!(tba.period, "");

        // Also check regular grid course parsed
        let grid_course = courses.iter().find(|c| c.name == "創業概論");
        assert!(grid_course.is_some());
        let grid_course = grid_course.unwrap();
        assert_eq!(grid_course.day, "星期三");
        assert_eq!(grid_course.period, "1~2");
    }
}
