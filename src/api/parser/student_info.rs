use crate::api::models::StudentInfo;
use anyhow::Result;
use scraper::{Html, Selector};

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
            let texts: Vec<String> = tds.iter().map(&cell_text).collect();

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
