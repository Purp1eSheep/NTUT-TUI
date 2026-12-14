use regex::Regex;
use scraper::{ElementRef, Html, Selector};
use std::collections::{HashMap, HashSet};

use crate::api::models::Course;
use crate::api::parser::classify::classify_course_category;
use crate::api::parser::schedule::{is_consecutive_period, period_index};

const DAYS: [&str; 7] = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
];

#[derive(Default, Clone, Debug)]
pub(crate) struct Table1Course {
    pub id: String,
    pub name: String,
    pub credit: String,
    pub course_type: String,
    pub instructor: String,
}

pub(crate) fn norm(s: &str) -> String {
    s.chars().filter(|c| !c.is_whitespace()).collect()
}

fn find_grid_and_list_tables<'a>(
    document: &'a Html,
    table_selector: &Selector,
    tr_selector: &Selector,
) -> (Option<ElementRef<'a>>, Option<ElementRef<'a>>) {
    let tables: Vec<_> = document.select(table_selector).collect();
    let mut grid_table = None;
    let mut list_table = None;

    for table in &tables {
        let first_rows_text: String = table
            .select(tr_selector)
            .take(3)
            .flat_map(|tr| tr.text())
            .collect::<Vec<_>>()
            .join(" ");

        if grid_table.is_none()
            && first_rows_text.contains("星期")
            && (first_rows_text.contains("節次") || first_rows_text.contains("星期一"))
        {
            grid_table = Some(*table);
            continue;
        }

        if list_table.is_none()
            && first_rows_text.contains("課號")
            && first_rows_text.contains("課程名稱")
        {
            list_table = Some(*table);
            continue;
        }
    }

    // Fallback if heuristics didn't match: if there are >= 2 tables, use table[0] and table[1]
    if grid_table.is_none() && !tables.is_empty() {
        grid_table = Some(tables[0]);
    }
    if list_table.is_none() && tables.len() >= 2 {
        list_table = Some(tables[1]);
    }

    (grid_table, list_table)
}

fn parse_course_list_table(
    list_table: Option<ElementRef<'_>>,
    tr_selector: &Selector,
    td_th_selector: &Selector,
    a_selector: &Selector,
) -> (Vec<Table1Course>, HashMap<String, Table1Course>) {
    let mut table1_courses: Vec<Table1Course> = Vec::new();
    let mut table1_map: HashMap<String, Table1Course> = HashMap::new();

    let Some(lt) = list_table else {
        return (table1_courses, table1_map);
    };

    let mut header_found = false;
    let mut code_col = 0;
    let mut name_col = 1;
    let mut credit_col = 3;
    let mut type_col = 5;
    let mut instructor_col = 6;

    let code_re = Regex::new(r#"[?&]code=([^&"'\s]+)"#).unwrap();
    for row in lt.select(tr_selector) {
        let cells: Vec<_> = row.select(td_th_selector).collect();
        if cells.is_empty() {
            continue;
        }
        let cell_texts: Vec<String> = cells
            .iter()
            .map(|c| c.text().collect::<Vec<_>>().join(" ").trim().to_string())
            .collect();

        if !header_found {
            if cell_texts.iter().any(|t| t.contains("課號"))
                && cell_texts.iter().any(|t| t.contains("課程名稱"))
            {
                header_found = true;
                if let Some(idx) = cell_texts.iter().position(|t| t.contains("課號")) {
                    code_col = idx;
                }
                if let Some(idx) = cell_texts.iter().position(|t| t.contains("課程名稱")) {
                    name_col = idx;
                }
                if let Some(idx) = cell_texts.iter().position(|t| t.contains("學分")) {
                    credit_col = idx;
                }
                if let Some(idx) = cell_texts.iter().position(|t| t.contains("修")) {
                    type_col = idx;
                }
                if let Some(idx) = cell_texts
                    .iter()
                    .position(|t| t.contains("教師") || t.contains("授課"))
                {
                    instructor_col = idx;
                }
            }
        } else {
            if cell_texts
                .iter()
                .any(|t| t.contains("選課學分") || t.contains("小計") || t.contains("Total"))
            {
                continue;
            }
            if cells.len() <= name_col {
                continue;
            }

            let name = if let Some(a) = cells[name_col].select(a_selector).next() {
                a.text().collect::<Vec<_>>().join("").trim().to_string()
            } else {
                cell_texts[name_col].clone()
            };

            if name.is_empty() || name.contains("課程名稱") {
                continue;
            }

            let mut id = if cells.len() > code_col {
                cell_texts[code_col].clone()
            } else {
                "".to_string()
            };

            // Fallback course id from href code=
            if id.is_empty()
                && let Some(a) = cells[name_col].select(a_selector).next()
                && let Some(href) = a.value().attr("href")
                && let Some(cap) = code_re.captures(href)
            {
                id = cap[1].to_string();
            }

            let credit = if cells.len() > credit_col {
                cell_texts[credit_col].clone()
            } else {
                "".to_string()
            };

            let raw_type = if cells.len() > type_col {
                cell_texts[type_col].clone()
            } else {
                "".to_string()
            };

            let (sym, _) = classify_course_category(&name, &id, &raw_type, "");
            let course_type = if !sym.is_empty() {
                sym.to_string()
            } else {
                raw_type
            };

            let instructor = if cells.len() > instructor_col {
                let teacher_anchors: Vec<_> = cells[instructor_col].select(a_selector).collect();
                if !teacher_anchors.is_empty() {
                    teacher_anchors
                        .iter()
                        .map(|a| a.text().collect::<Vec<_>>().join("").trim().to_string())
                        .filter(|s| !s.is_empty())
                        .collect::<Vec<_>>()
                        .join(", ")
                } else {
                    cell_texts[instructor_col].clone()
                }
            } else {
                "".to_string()
            };

            let t1_item = Table1Course {
                id,
                name: name.clone(),
                credit,
                course_type,
                instructor,
            };
            table1_map.insert(name.clone(), t1_item.clone());
            table1_map.insert(norm(&name), t1_item.clone());
            table1_courses.push(t1_item);
        }
    }

    (table1_courses, table1_map)
}

#[allow(clippy::too_many_arguments)]
fn parse_timetable_grid(
    grid_table: Option<ElementRef<'_>>,
    tr_selector: &Selector,
    td_th_selector: &Selector,
    a_selector: &Selector,
    period_re: &Regex,
    period_code_re: &Regex,
    e_room_re: &Regex,
    table1_map: &HashMap<String, Table1Course>,
    scheduled_names: &mut HashSet<String>,
) -> Vec<Course> {
    let mut grid_courses: Vec<Course> = Vec::new();
    let Some(gt) = grid_table else {
        return grid_courses;
    };

    let mut col_to_day: HashMap<usize, String> = HashMap::new();
    let mut header_found = false;

    for row in gt.select(tr_selector) {
        let cells: Vec<_> = row.select(td_th_selector).collect();
        if cells.is_empty() {
            continue;
        }

        if !header_found {
            let row_text: String = cells
                .iter()
                .map(|c| c.text().collect::<Vec<_>>().join(""))
                .collect();
            if row_text.contains('一') || row_text.contains('二') || row_text.contains('三') {
                for (i, cell) in cells.iter().enumerate() {
                    let text = cell.text().collect::<Vec<_>>().join(" ");
                    let day_name = if text.contains('日') {
                        Some("星期日")
                    } else if text.contains('一') {
                        Some("星期一")
                    } else if text.contains('二') {
                        Some("星期二")
                    } else if text.contains('三') {
                        Some("星期三")
                    } else if text.contains('四') {
                        Some("星期四")
                    } else if text.contains('五') {
                        Some("星期五")
                    } else if text.contains('六') {
                        Some("星期六")
                    } else {
                        None
                    };
                    if let Some(d) = day_name {
                        col_to_day.insert(i, d.to_string());
                    }
                }
                if !col_to_day.is_empty() {
                    header_found = true;
                }
            }
        } else {
            let cell0_text = cells[0]
                .text()
                .collect::<Vec<_>>()
                .join(" ")
                .trim()
                .to_string();
            let period = if let Some(cap) = period_re.captures(&cell0_text) {
                cap[1].to_uppercase()
            } else if let Some(cap) = period_code_re.captures(&cell0_text) {
                cap[1].to_uppercase()
            } else {
                "".to_string()
            };

            if period.is_empty() {
                continue;
            }

            for (col_idx, cell) in cells.iter().enumerate() {
                if col_idx == 0 {
                    continue;
                }
                let day = match col_to_day.get(&col_idx) {
                    Some(d) => d.clone(),
                    None => continue,
                };

                let anchors: Vec<_> = cell.select(a_selector).collect();
                let full_text = cell.text().collect::<Vec<_>>().join(" ").trim().to_string();
                if full_text.is_empty() {
                    continue;
                }

                let course_name = if !anchors.is_empty() {
                    anchors[0]
                        .text()
                        .collect::<Vec<_>>()
                        .join("")
                        .trim()
                        .to_string()
                } else {
                    full_text.clone()
                };

                if course_name.is_empty() {
                    continue;
                }

                // Extract classroom: look for Croom.jsp, or last anchor (if >= 3)
                let mut classroom = "".to_string();
                for a in &anchors {
                    if let Some(href) = a.value().attr("href")
                        && href.contains("Croom.jsp")
                    {
                        classroom = a.text().collect::<Vec<_>>().join("").trim().to_string();
                        break;
                    }
                }
                if classroom.is_empty() && anchors.len() >= 3 {
                    classroom = anchors
                        .last()
                        .unwrap()
                        .text()
                        .collect::<Vec<_>>()
                        .join("")
                        .trim()
                        .to_string();
                }
                let classroom = e_room_re.replace(classroom.trim(), "").to_string();

                // Extract instructor from cell if teach link present
                let mut cell_instructor = "".to_string();
                for a in &anchors {
                    if let Some(href) = a.value().attr("href")
                        && href.contains("Teach.jsp")
                    {
                        cell_instructor = a.text().collect::<Vec<_>>().join("").trim().to_string();
                        break;
                    }
                }
                if cell_instructor.is_empty() && anchors.len() >= 2 {
                    cell_instructor = anchors[1]
                        .text()
                        .collect::<Vec<_>>()
                        .join("")
                        .trim()
                        .to_string();
                }

                // Merge with Table 1 metadata if found
                let (id, credit, course_type, instructor) = if let Some(t1) = table1_map
                    .get(&course_name)
                    .or_else(|| table1_map.get(&norm(&course_name)))
                {
                    scheduled_names.insert(t1.name.clone());
                    scheduled_names.insert(norm(&t1.name));
                    let inst = if !t1.instructor.is_empty() {
                        t1.instructor.clone()
                    } else {
                        cell_instructor
                    };
                    (
                        t1.id.clone(),
                        t1.credit.clone(),
                        t1.course_type.clone(),
                        inst,
                    )
                } else {
                    let (sym, _) = classify_course_category(&course_name, "", "", "");
                    (
                        "".to_string(),
                        "".to_string(),
                        sym.to_string(),
                        cell_instructor,
                    )
                };

                grid_courses.push(Course {
                    day,
                    period: period.clone(),
                    name: course_name,
                    instructor,
                    location: classroom,
                    id,
                    credit,
                    course_type,
                });
            }
        }
    }

    grid_courses
}

fn merge_grid_courses(mut grid_courses: Vec<Course>) -> Vec<Course> {
    let day_order = |d: &str| -> usize { DAYS.iter().position(|&x| x == d).unwrap_or(7) };
    let period_order = |p: &str| -> usize { period_index(p).unwrap_or(99) };

    grid_courses.sort_by_key(|c| (day_order(&c.day), period_order(&c.period)));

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
    merged
}

/// Parses past schedule HTML from Select.jsp?format=-2...
/// Extracts Table 0 (timetable grid) and Table 1 (course list),
/// mapping and combining them into a full Vec<Course>.
pub fn parse_past_schedule_html(html: &str) -> Vec<Course> {
    let document = Html::parse_document(html);
    let table_selector = Selector::parse("table").unwrap();
    let tr_selector = Selector::parse("tr").unwrap();
    let td_th_selector = Selector::parse("td, th").unwrap();
    let a_selector = Selector::parse("a").unwrap();

    let period_re = Regex::new(r"第\s*([0-9NABCDa-d]+)\s*節").unwrap();
    let period_code_re = Regex::new(r"([0-9NABCDa-d]+)").unwrap();
    let e_room_re = Regex::new(r"\s*\(?\s*[eE]\s*\)?\s*$").unwrap();

    let (grid_table, list_table) =
        find_grid_and_list_tables(&document, &table_selector, &tr_selector);

    let (table1_courses, table1_map) =
        parse_course_list_table(list_table, &tr_selector, &td_th_selector, &a_selector);

    let mut scheduled_names = HashSet::new();
    let grid_courses = parse_timetable_grid(
        grid_table,
        &tr_selector,
        &td_th_selector,
        &a_selector,
        &period_re,
        &period_code_re,
        &e_room_re,
        &table1_map,
        &mut scheduled_names,
    );

    let mut merged = merge_grid_courses(grid_courses);

    // Add unscheduled courses from Table 1
    for t1 in table1_courses {
        if !scheduled_names.contains(&t1.name) && !scheduled_names.contains(&norm(&t1.name)) {
            merged.push(Course {
                day: "".to_string(),
                period: "".to_string(),
                name: t1.name,
                instructor: t1.instructor,
                location: "".to_string(),
                id: t1.id,
                credit: t1.credit,
                course_type: t1.course_type,
            });
        }
    }

    merged
}
