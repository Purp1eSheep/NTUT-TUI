use crate::api::models::{Course, Grade, SemesterGrades, StudentInfo};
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
                        day_idx += 1;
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
            } else if let Some(n_col) = name_col {
                if cells.len() > n_col {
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

/// Classify a course into the 5 categories:
/// - "△": 校訂必修 (共同體育/國防/國英/服務學習/大學入門等)
/// - "◇": 博雅通識 (博雅課程、向度)
/// - "▲": 專業必修 (系所專業必修、微積分)
/// - "★": 專業選修 (系所專業選修)
/// - "☆": 系外選修 (外系學分)
pub fn classify_course_category(
    name: &str,
    code: &str,
    required_elective: &str,
    remark: &str,
) -> (&'static str, &'static str) {
    classify_course_category_with_dept(name, code, required_elective, remark, None)
}

pub fn classify_course_category_with_dept(
    name: &str,
    code: &str,
    required_elective: &str,
    remark: &str,
    dept: Option<&str>,
) -> (&'static str, &'static str) {
    let req = required_elective.trim();
    let code_upper = code.trim().to_uppercase();

    // 1. 博雅通識課程
    if req == "通"
        || code_upper.starts_with("141")
        || code_upper.starts_with("142")
        || remark.contains("博雅")
        || remark.contains("向度")
        || name.contains("博雅")
    {
        return ("◇", "博雅通識");
    }

    // 2. 微積分在理工/電資學院為專業必修
    if code_upper == "1401032" || name.contains("微積分") {
        return ("▲", "專業必修");
    }

    // 3. 校訂共同必修課程（國文、英文、體育、國防、勞作教育、大學入門等）
    if code_upper.starts_with("140")
        || code_upper.starts_with("14E")
        || code_upper.starts_with("100")
        || code_upper.starts_with("110")
        || name.contains("體育")
        || name.contains("國防")
        || name.contains("服務學習")
        || name.contains("勞作教育")
        || name.contains("大學入門")
    {
        return ("△", "校訂必修");
    }

    // 4. 選修課程：區分專業選修與外系選修
    if req == "選" {
        if remark.contains("外系") || remark.contains("系外") || name.contains("系外") {
            return ("☆", "系外選修");
        }
        if let Some(d) = dept {
            if !code_upper.is_empty()
                && code_upper.len() >= 3
                && !code_upper.starts_with("14")
                && !code_upper.starts_with(d)
            {
                return ("☆", "系外選修");
            }
        }
        return ("★", "專業選修");
    }

    // 5. 其他必修課程（系所專業課程）均為專業必修
    if req == "必" {
        ("▲", "專業必修")
    } else {
        ("△", "校訂必修")
    }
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

                    let (cat_sym, cat_name) = classify_course_category(&name, &code, &req_elec, remark);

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

    // Detect student's department code from major required courses
    let mut dept_counts = std::collections::HashMap::new();
    for sem in &all_semesters {
        for g in &sem.grades {
            if g.required_elective == "必" && g.code.len() >= 3 {
                let p = &g.code[0..3];
                if !matches!(p, "100" | "110" | "140" | "141" | "142" | "14E") {
                    *dept_counts.entry(p.to_string()).or_insert(0) += 1;
                }
            }
        }
    }
    if let Some((dept, _)) = dept_counts.into_iter().max_by_key(|&(_, count)| count) {
        for sem in &mut all_semesters {
            for g in &mut sem.grades {
                if g.required_elective == "選"
                    && !g.code.is_empty()
                    && g.code.len() >= 3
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

pub fn parse_student_info_html(rank_html: &str, gpa_html: &str) -> Result<StudentInfo> {
    use crate::api::models::SemesterRank;

    let td_sel = Selector::parse("td").unwrap();
    let tr_sel = Selector::parse("tr").unwrap();
    let table_sel = Selector::parse("table").unwrap();

    // Helper: extract trimmed joined text from a td
    let cell_text = |el: &scraper::ElementRef| -> String {
        el.text()
            .collect::<Vec<_>>()
            .join(" ")
            .split_whitespace()
            .collect::<Vec<_>>()
            .join(" ")
    };

    // --- Parse ranks ---
    let rank_doc = Html::parse_document(rank_html);
    let mut ranks: Vec<SemesterRank> = Vec::new();
    let mut current: Option<SemesterRank> = None;

    for table in rank_doc.select(&table_sel) {
        for row in table.select(&tr_sel) {
            let tds: Vec<_> = row.select(&td_sel).collect();
            if tds.is_empty() {
                continue;
            }
            let texts: Vec<String> = tds.iter().map(|td| cell_text(td)).collect();

            if texts.len() >= 8 {
                // New semester block — this is the 班級排名 row (has rowspan semester td)
                if let Some(prev) = current.take() {
                    ranks.push(prev);
                }
                let rank_fmt = |r: &str, t: &str, p: &str| format!("{}/{} ({})", r, t, p);
                current = Some(SemesterRank {
                    semester: texts[0].clone(),
                    class_sem: rank_fmt(&texts[2], &texts[3], &texts[4]),
                    class_cum: rank_fmt(&texts[5], &texts[6], &texts[7]),
                    dept_sem: String::new(),
                    dept_cum: String::new(),
                });
            } else if texts.len() >= 7 && texts[0].contains("系") {
                // 系(科)所排名 row
                if let Some(ref mut entry) = current {
                    let rank_fmt = |r: &str, t: &str, p: &str| format!("{}/{} ({})", r, t, p);
                    entry.dept_sem = rank_fmt(&texts[1], &texts[2], &texts[3]);
                    entry.dept_cum = rank_fmt(&texts[4], &texts[5], &texts[6]);
                }
            }
        }
    }
    if let Some(last) = current {
        ranks.push(last);
    }

    // --- Parse GPA ---
    // GPA table header uses <th>, so all <td> rows are data rows.
    let gpa_doc = Html::parse_document(gpa_html);
    let mut gpas: Vec<(String, String)> = Vec::new();

    for table in gpa_doc.select(&table_sel) {
        for row in table.select(&tr_sel) {
            let tds: Vec<_> = row.select(&td_sel).collect();
            if tds.len() < 2 {
                continue;
            }
            let sem = cell_text(&tds[0]);
            let gpa = cell_text(&tds[1]);
            if !sem.is_empty() && !gpa.is_empty() {
                gpas.push((sem, gpa));
            }
        }
    }

    Ok(StudentInfo { ranks, gpas })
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
        assert_eq!(grades[0].grades[0].category_symbol, "▲");
        assert_eq!(grades[0].grades[0].code, "5902207");
        assert_eq!(grades[0].grades[0].credits, "3.0");
        assert_eq!(grades[0].grades[0].score, "91");
        assert_eq!(grades[0].grades[9].name, "音樂概論");
        assert_eq!(grades[0].grades[9].required_elective, "通");
        assert_eq!(grades[0].grades[9].category_symbol, "◇");
        assert_eq!(grades[0].grades[9].code, "1411022");
        assert_eq!(grades[0].grades[9].credits, "2.0");
        assert_eq!(grades[0].grades[9].score, "99");

        // Check 113-1
        assert_eq!(grades[3].semester, "113 學年度 第 1 學期 (2024 - Fall)");
        assert_eq!(grades[3].grades.len(), 12);
        assert_eq!(grades[3].grades[0].name, "全民國防教育");
        assert_eq!(grades[3].grades[0].category_symbol, "△");
        assert_eq!(grades[3].grades[0].code, "1101007");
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

    #[test]
    fn test_parse_student_info_html() {
        let rank_html = fs::read_to_string("scratch/rank_dump.html").unwrap();
        let gpa_html = fs::read_to_string("scratch/gpa_dump.html").unwrap();
        let info = parse_student_info_html(&rank_html, &gpa_html).unwrap();

        // Ranks: should have 4 semesters
        assert_eq!(info.ranks.len(), 4, "Expected 4 semester rank entries");

        // Latest semester (114-2)
        let r0 = &info.ranks[0];
        assert!(r0.semester.contains("114"), "Semester should contain 114");
        assert_eq!(r0.class_sem, "31/60 (51.7%)");
        assert_eq!(r0.class_cum, "23/60 (38.3%)");
        assert_eq!(r0.dept_sem, "31/60 (51.7%)");
        assert_eq!(r0.dept_cum, "23/60 (38.3%)");

        // GPAs: should have 4 entries
        assert_eq!(info.gpas.len(), 4, "Expected 4 GPA entries");
        assert!(info.gpas[0].0.contains("114"));
        assert_eq!(info.gpas[0].1, "3.57");
        assert_eq!(info.gpas[3].1, "3.91");
    }

    #[test]
    fn test_classify_course_category() {
        // 專業必修
        assert_eq!(classify_course_category("微算機系統", "5902207", "必", "資工二"), ("▲", "專業必修"));
        assert_eq!(classify_course_category("微積分", "1401032", "必", "資工一"), ("▲", "專業必修"));
        assert_eq!(classify_course_category("離散數學", "5901201", "必", "資工一"), ("▲", "專業必修"));

        // 專業選修
        assert_eq!(classify_course_category("資料科學導論", "5902312", "選", "資工二"), ("★", "專業選修"));
        assert_eq!(classify_course_category("生成式人工智慧導論", "5902320", "選", "資工二"), ("★", "專業選修"));
        assert_eq!(classify_course_category("駭客攻防概論", "5902314", "選", "資工二"), ("★", "專業選修"));

        // 博雅通識
        assert_eq!(classify_course_category("創新思考", "1418002", "通", "博雅課程(十一)"), ("◇", "博雅通識"));
        assert_eq!(classify_course_category("音樂概論", "1411022", "通", "博雅課程(十二)"), ("◇", "博雅通識"));

        // 校訂必修
        assert_eq!(classify_course_category("體育", "1001002", "必", "羽球H"), ("△", "校訂必修"));
        assert_eq!(classify_course_category("進階專業英文-電資(二)", "14E3073", "必", "大二專業英文"), ("△", "校訂必修"));
        assert_eq!(classify_course_category("全民國防教育", "1101007", "必", "資工一"), ("△", "校訂必修"));

        // 系外選修
        assert_eq!(
            classify_course_category_with_dept("總體經濟學", "7102301", "選", "", Some("590")),
            ("☆", "系外選修")
        );
        assert_eq!(
            classify_course_category("企業管理概論", "7101001", "選", "外系課程"),
            ("☆", "系外選修")
        );
    }
}
