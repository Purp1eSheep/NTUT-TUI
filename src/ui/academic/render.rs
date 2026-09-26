use super::summary::{draw_footer_summary, draw_top_summary, fmt_category_credits};
use super::{match_semester, AcademicModel};
use crate::api::models::{SemesterGrades, SemesterRank};
use crate::ui::app::LocalCache;
use crate::ui::bold;
use crate::ui::grades::summary::SemesterPreviewCredits;
use crate::ui::grades::{
    calculate_categorized_credits, calculate_schedule_credits, calculate_semester_summary,
};
use crate::ui::settings::Language;
use ratatui::{
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::Span,
    widgets::{Block, BorderType, Borders, Cell, Paragraph, Row, Table},
    Frame,
};

const COLUMN_WIDTHS: [Constraint; 12] = [
    Constraint::Percentage(24),
    Constraint::Percentage(5),
    Constraint::Percentage(8),
    Constraint::Percentage(5),
    Constraint::Percentage(5),
    Constraint::Percentage(5),
    Constraint::Percentage(5),
    Constraint::Percentage(5),
    Constraint::Percentage(9),
    Constraint::Percentage(10),
    Constraint::Percentage(10),
    Constraint::Percentage(9),
];

fn draw_empty_state(f: &mut Frame, inner: Rect, cache: &LocalCache) {
    let msg = match (cache.last_updated == "Never", cache.language) {
        (true, Language::ZhTw) => "無快取資料，按 'u' 下載",
        (true, Language::EnUs) => "No cached data. Press 'u' to fetch.",
        (false, Language::ZhTw) => "查無歷年資料",
        (false, Language::EnUs) => "No academic data found.",
    };
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(inner.height.saturating_sub(1) / 2),
            Constraint::Length(1),
            Constraint::Min(0),
        ])
        .split(inner);
    f.render_widget(
        Paragraph::new(msg)
            .style(Style::default().fg(Color::White))
            .alignment(Alignment::Center),
        chunks[1],
    );
}

fn build_preview_row(is_sel: bool, schedule_preview: &SemesterPreviewCredits) -> Row<'static> {
    let prefix = if is_sel { "> " } else { "  " };
    Row::new(vec![
        Cell::from(format!("{}本學期 (預覽)", prefix)).style(bold(Color::Yellow)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(format!(" +{:.0}", schedule_preview.general_required))
            .style(bold(Color::Magenta)),
        Cell::from(format!(" +{:.0}", schedule_preview.general_education))
            .style(bold(Color::LightBlue)),
        Cell::from(format!(" +{:.0}", schedule_preview.major_required))
            .style(bold(Color::Cyan)),
        Cell::from(format!(" +{:.0}", schedule_preview.major_elective)).style(bold(Color::Green)),
        Cell::from(format!(" +{:.0}", schedule_preview.outside_elective))
            .style(bold(Color::Yellow)),
        Cell::from(format!(" +{:.0}", schedule_preview.total)).style(bold(Color::Yellow)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
    ])
    .style(if is_sel {
        Style::default().add_modifier(Modifier::BOLD)
    } else {
        Style::default()
    })
}

fn build_semester_row(
    is_sel: bool,
    sg: &SemesterGrades,
    rank: Option<&SemesterRank>,
    gpa: Option<&str>,
    empty_rank: &SemesterRank,
) -> Row<'static> {
    let prefix = if is_sel { "> " } else { "  " };
    let name_style = if is_sel {
        bold(Color::Yellow)
    } else {
        Style::default().fg(Color::White)
    };

    let sem_label = if !sg.semester.is_empty() {
        sg.semester.clone()
    } else {
        rank.map(|r| r.semester.clone()).unwrap_or_default()
    };

    let (avg_str, sem_cat_opt) = if sg.grades.is_empty() {
        ("--".to_string(), None)
    } else {
        let s = calculate_semester_summary(&sg.grades);
        let cat = calculate_categorized_credits(&sg.grades);
        (
            s.weighted_avg
                .map(|a| format!("{:.1}", a))
                .unwrap_or_else(|| "--".to_string()),
            Some(cat),
        )
    };

    let r = rank.unwrap_or(empty_rank);
    let cum_gpa = gpa.unwrap_or("--");

    let gen_req_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| c.general_required);
    let gen_edu_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| c.general_education);
    let maj_req_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| c.major_required);
    let maj_ele_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| c.major_elective);
    let out_ele_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| c.outside_elective);
    let tot_cred_str = fmt_category_credits(sem_cat_opt.as_ref(), |c| {
        (c.total_passed(), c.total_taken())
    });

    let row_style = if is_sel {
        Style::default().add_modifier(Modifier::BOLD)
    } else {
        Style::default()
    };

    Row::new(vec![
        Cell::from(format!("{}{}", prefix, sem_label)).style(name_style),
        Cell::from(format!(" {}", avg_str)).style(Style::default().fg(Color::White)),
        Cell::from(format!(" {}", cum_gpa)).style(bold(Color::White)),
        Cell::from(format!(" {}", gen_req_str)).style(bold(Color::Magenta)),
        Cell::from(format!(" {}", gen_edu_str)).style(bold(Color::LightBlue)),
        Cell::from(format!(" {}", maj_req_str)).style(bold(Color::Cyan)),
        Cell::from(format!(" {}", maj_ele_str)).style(bold(Color::Green)),
        Cell::from(format!(" {}", out_ele_str)).style(bold(Color::Yellow)),
        Cell::from(format!(" {}", tot_cred_str)).style(bold(Color::Yellow)),
        Cell::from(format!(
            " {}",
            if r.class_sem.is_empty() {
                "--"
            } else {
                &r.class_sem
            }
        ))
        .style(bold(Color::Yellow)),
        Cell::from(format!(
            " {}",
            if r.class_cum.is_empty() {
                "--"
            } else {
                &r.class_cum
            }
        ))
        .style(bold(Color::Green)),
        Cell::from(format!(
            " {}",
            if r.dept_cum.is_empty() {
                "--"
            } else {
                &r.dept_cum
            }
        ))
        .style(bold(Color::Magenta)),
    ])
    .style(row_style)
}

fn build_academic_rows(
    cache: &LocalCache,
    selected_index: usize,
    has_preview: bool,
    schedule_preview: &SemesterPreviewCredits,
) -> Vec<Row<'static>> {
    let mut rows: Vec<Row> = Vec::new();
    let empty_rank = SemesterRank::default();
    let empty_grades = SemesterGrades::default();

    let grade_sems: Vec<&SemesterGrades> = cache.grades.iter().collect();
    let rank_list: &[SemesterRank] = cache
        .student_info
        .as_ref()
        .map(|i| i.ranks.as_slice())
        .unwrap_or(&[]);
    let gpa_list: &[(String, String)] = cache
        .student_info
        .as_ref()
        .map(|i| i.gpas.as_slice())
        .unwrap_or(&[]);

    let paired: Vec<(&SemesterGrades, Option<&SemesterRank>, Option<&str>)> = grade_sems
        .iter()
        .map(|sg| {
            let rank = rank_list
                .iter()
                .find(|r| match_semester(&sg.semester, &r.semester));
            let gpa = gpa_list
                .iter()
                .find(|(sem, _)| match_semester(&sg.semester, sem))
                .map(|(_, g)| g.as_str());
            (*sg, rank, gpa)
        })
        .collect();

    let extra_ranks: Vec<_> = rank_list
        .iter()
        .filter(|r| {
            !grade_sems
                .iter()
                .any(|sg| match_semester(&sg.semester, &r.semester))
        })
        .collect();
    let extra_pairs: Vec<(&SemesterGrades, Option<&SemesterRank>, Option<&str>)> = extra_ranks
        .iter()
        .map(|r| {
            let gpa = gpa_list
                .iter()
                .find(|(sem, _)| match_semester(sem, &r.semester))
                .map(|(_, g)| g.as_str());
            (&empty_grades as &SemesterGrades, Some(*r), gpa)
        })
        .collect();

    let all_rows: Vec<_> = paired.into_iter().chain(extra_pairs).collect();

    if has_preview {
        rows.push(build_preview_row(selected_index == 0, schedule_preview));
    }

    let offset = if has_preview { 1 } else { 0 };
    for (i, (sg, rank, gpa)) in all_rows.into_iter().enumerate() {
        let is_sel = (i + offset) == selected_index;
        rows.push(build_semester_row(
            is_sel,
            sg,
            rank,
            gpa,
            &empty_rank,
        ));
    }

    rows
}

impl AcademicModel {
    pub fn draw_academic(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        let title = match cache.language {
            Language::ZhTw => " 歷年總覽 ",
            Language::EnUs => " Academic Overview ",
        };
        let block = Block::default()
            .borders(Borders::ALL)
            .border_type(BorderType::Rounded)
            .border_style(Style::default().fg(Color::Cyan))
            .title(Span::styled(title, bold(Color::Yellow)));

        let inner = block.inner(area);
        f.render_widget(block, area);

        let has_data = !cache.grades.is_empty()
            || !cache.schedule.is_empty()
            || cache
                .student_info
                .as_ref()
                .map(|i| !i.ranks.is_empty())
                .unwrap_or(false);

        if !has_data {
            draw_empty_state(f, inner, cache);
            return;
        }

        let schedule_preview = calculate_schedule_credits(&cache.schedule);
        let has_preview = schedule_preview.total > 0.0;
        let summary_height = if has_preview { 3 } else { 2 };

        let footer_lines = if has_preview { 2 } else { 1 };
        let footer_height = if inner.height >= summary_height + footer_lines + 3 {
            footer_lines + 1
        } else {
            0
        };

        let constraints = if footer_height > 0 {
            vec![
                Constraint::Length(summary_height),
                Constraint::Min(0),
                Constraint::Length(footer_height),
            ]
        } else {
            vec![
                Constraint::Length(summary_height),
                Constraint::Min(0),
            ]
        };

        // Layout: top summary + body table (+ bottom footer)
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints(constraints)
            .split(inner);

        // ── Top summary ──────────────────────────────────────────────────────
        draw_top_summary(
            f,
            chunks[0],
            cache,
            &schedule_preview,
            has_preview,
            inner.width,
        );

        // ── Body table ───────────────────────────────────────────────────────
        let body = chunks[1];
        let header = match cache.language {
            Language::ZhTw => Row::new(vec![
                "   學期", "均分", "GPA", "△校必", "◇通識", "▲專必", "★專選", "☆系外", "學分", "班排", "歷年班排", "歷年系排",
            ]),
            Language::EnUs => Row::new(vec![
                "   Sem", "Avg", "GPA", "Req", "Gen", "Maj", "Ele", "Out", "Credits", "Rank", "CumClass", "CumDept",
            ]),
        }
        .style(bold(Color::Cyan))
        .bottom_margin(1);

        let total = Self::row_count(cache);
        if total == 0 {
            return;
        }
        if self.selected_index >= total {
            self.selected_index = total - 1;
        }

        let rows = build_academic_rows(cache, self.selected_index, has_preview, &schedule_preview);
        let display_total = rows.len();
        if self.selected_index >= display_total && display_total > 0 {
            self.selected_index = display_total - 1;
        }

        // Scroll
        let visible = body.height.saturating_sub(2) as usize;
        if self.selected_index < self.scroll {
            self.scroll = self.selected_index;
        } else if self.selected_index >= self.scroll + visible {
            self.scroll = self.selected_index.saturating_sub(visible.saturating_sub(1));
        }

        let display_rows: Vec<Row> = rows.into_iter().skip(self.scroll).collect();
        let table = Table::new(display_rows, COLUMN_WIDTHS).header(header);
        f.render_widget(table, body);

        // ── Footer summary ───────────────────────────────────────────────────
        if footer_height > 0 && chunks.len() > 2 {
            draw_footer_summary(
                f,
                chunks[2],
                cache,
                has_preview,
                &schedule_preview,
                &COLUMN_WIDTHS,
                inner.width,
                footer_lines,
            );
        }
    }
}
