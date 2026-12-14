use crate::api::models::{Course, Semester};
use anyhow::Result;
use regex::Regex;
use scraper::{Html, Selector};

/// Extracts the ROC academic year and semester from the oads schedule page header
/// (e.g., `"115學年度   第1學期"` -> `Semester { year: 115, term: 1 }`).
pub fn parse_schedule_semester(html: &str) -> Option<Semester> {
    let re = Regex::new(r"(\d{2,3})\s*學年度\s*第\s*([0-3])\s*學期").unwrap();
    let cap = re.captures(html)?;
    let year = cap[1].parse::<u32>().ok()?;
    let term = cap[2].parse::<u8>().ok()?;
    Some(Semester { year, term })
}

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
                    let Some(period_cell) = cells.next() else {
                        continue;
                    };
                    let period = period_cell
                        .text()
                        .collect::<Vec<_>>()
                        .join("")
                        .trim()
                        .to_string();
                    if period.is_empty() {
                        continue;
                    }

                    for (day_idx, cell) in cells.enumerate() {
                        if day_idx >= 7 {
                            break;
                        }
                        let text = cell.text().collect::<Vec<_>>().join(" ").trim().to_string();
                        if !text.is_empty() {
                            let parts: Vec<&str> = text.split_whitespace().collect();
                            let (id, name, instructor, location) = if !parts.is_empty()
                                && parts[0].chars().all(|c| c.is_ascii_digit())
                            {
                                let id = parts[0].to_string();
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
                                (id, name, instructor, location)
                            } else {
                                let name =
                                    parts.first().copied().unwrap_or(text.as_str()).to_string();
                                let instructor = parts
                                    .get(1)
                                    .map(|s| s.trim_matches(|c| c == '(' || c == ')').to_string())
                                    .unwrap_or_default();
                                let location =
                                    parts.get(2).map(|s| (*s).to_string()).unwrap_or_default();
                                ("".to_string(), name, instructor, location)
                            };

                            grid_courses.push(Course {
                                day: days[day_idx].to_string(),
                                period: period.clone(),
                                name,
                                instructor,
                                location,
                                id,
                                credit: "".to_string(),
                                course_type: "".to_string(),
                            });
                        }
                    }
                }
                continue;
            }
        }

        // 2. Check if this is an unscheduled courses table
        let mut header_found = false;
        let mut code_col = None;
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
                    code_col = cell_texts.iter().position(|t| t.contains("課號"));
                    name_col = cell_texts.iter().position(|t| t.contains("課程名稱"));
                    instructor_col = cell_texts
                        .iter()
                        .position(|t| t.contains("教師") || t.contains("授課"));
                    location_col = cell_texts
                        .iter()
                        .position(|t| t.contains("教室") || t.contains("地點"));
                }
            } else if let Some(n_col) = name_col
                && cells.len() > n_col
            {
                let name = cell_texts[n_col].clone();
                if !name.is_empty() && !name.contains("課程名稱") {
                    let id = code_col
                        .and_then(|idx| cell_texts.get(idx))
                        .cloned()
                        .unwrap_or_default();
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
                        id,
                        credit: "".to_string(),
                        course_type: "".to_string(),
                    });
                }
            }
        }
    }

    let day_order = |d: &str| -> usize { days.iter().position(|&x| x == d).unwrap_or(7) };

    grid_courses.sort_by_key(|c| day_order(&c.day));

    let mut merged: Vec<Course> = Vec::new();
    for c in grid_courses {
        if let Some(last) = merged.last_mut()
            && last.day == c.day
            && last.name == c.name
            && last.instructor == c.instructor
            && last.location == c.location
            && is_consecutive_period(&last.period, &c.period)
        {
            let start = last.period.split('~').next().unwrap();
            last.period = format!("{}~{}", start, c.period);
            continue;
        }
        merged.push(c);
    }

    merged.extend(unscheduled_courses);

    Ok(merged)
}

pub(crate) fn period_index(p: &str) -> Option<usize> {
    const PERIODS: &[&str] = &[
        "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D",
    ];
    let token = p.split('~').next_back().unwrap_or(p);
    PERIODS.iter().position(|&x| x.eq_ignore_ascii_case(token))
}

pub(crate) fn is_consecutive_period(prev: &str, next: &str) -> bool {
    match (period_index(prev), period_index(next)) {
        (Some(i1), Some(i2)) => i2 == i1 + 1,
        _ => false,
    }
}

/// Parses the semester list from Select.jsp.
/// Searches for links with format `Select.jsp?format=-2&code=...&year=(\d+)&sem=(\d+)`.
/// Deduplicates and returns semesters sorted from newest to oldest.
pub fn parse_semester_list(html: &str) -> Vec<Semester> {
    let document = Html::parse_document(html);
    let a_selector = Selector::parse("a[href]").unwrap();
    let year_re = Regex::new(r"[?&]year=(\d+)").unwrap();
    let sem_re = Regex::new(r"[?&]sem=(\d+)").unwrap();

    let mut semesters = Vec::new();
    let mut seen = std::collections::HashSet::new();

    let mut check_and_add = |url: &str| {
        if url.contains("Select.jsp")
            && let (Some(y_cap), Some(s_cap)) = (year_re.captures(url), sem_re.captures(url))
            && let (Ok(year), Ok(term)) = (y_cap[1].parse::<u32>(), s_cap[1].parse::<u8>())
        {
            let sem = Semester { year, term };
            if seen.insert(sem.clone()) {
                semesters.push(sem);
            }
        }
    };

    for a in document.select(&a_selector) {
        if let Some(href) = a.value().attr("href") {
            check_and_add(href);
        }
    }

    // Also fallback to raw regex search over HTML in case of unescaped or script-rendered links
    let raw_re = Regex::new(r#"Select\.jsp\?[^"'<>\s]+"#).unwrap();
    for mat in raw_re.find_iter(html) {
        check_and_add(mat.as_str());
    }

    // Sort from newest to oldest: year descending, then term descending
    semesters.sort_by_key(|a| std::cmp::Reverse((a.year, a.term)));
    semesters
}
