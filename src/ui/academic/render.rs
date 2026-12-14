use super::summary::{draw_dashboard, draw_top_summary, fmt_category_credits};
use super::{AcademicModel, match_semester};
use crate::api::models::{SemesterGrades, SemesterRank};
use crate::ui::app::LocalCache;
use crate::ui::bold;
use crate::ui::grades::summary::SemesterPreviewCredits;
use crate::ui::grades::{
    calculate_categorized_credits, calculate_schedule_credits, calculate_semester_summary,
};
use crate::ui::settings::Language;
use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::Span,
    widgets::{Block, BorderType, Borders, Cell, Paragraph, Row, Table},
};

const COLUMN_WIDTHS: [Constraint; 7] = [
    Constraint::Percentage(26), // 學期
    Constraint::Percentage(10), // 均分
    Constraint::Percentage(12), // GPA
    Constraint::Percentage(12), // 學分
    Constraint::Percentage(12), // 班排
    Constraint::Percentage(14), // 歷年班排
    Constraint::Percentage(14), // 歷年系排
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
        rows.push(build_semester_row(is_sel, sg, rank, gpa, &empty_rank));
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
        let summary_height = if has_preview { 4 } else { 3 };

        // We only show dashboard if there is enough vertical space
        let show_dashboard = inner.height >= (summary_height + 8);
        let dashboard_height = if show_dashboard {
            (inner.height - summary_height - 4).clamp(6, 10)
        } else {
            0
        };

        let constraints = if show_dashboard {
            vec![
                Constraint::Length(dashboard_height),
                Constraint::Length(summary_height),
                Constraint::Min(0),
            ]
        } else {
            vec![Constraint::Length(summary_height), Constraint::Min(0)]
        };

        // Layout: dashboard (optional) + top summary + body table
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints(constraints)
            .split(inner);

        let (dashboard_chunk, summary_chunk, body) = if show_dashboard {
            (Some(chunks[0]), chunks[1], chunks[2])
        } else {
            (None, chunks[0], chunks[1])
        };

        if let Some(c) = dashboard_chunk {
            draw_dashboard(f, c, cache);
        }

        // ── Top summary ──────────────────────────────────────────────────────
        draw_top_summary(
            f,
            summary_chunk,
            cache,
            &schedule_preview,
            has_preview,
            inner.width,
        );

        // ── Body table ───────────────────────────────────────────────────────
        let header = match cache.language {
            Language::ZhTw => Row::new(vec![
                "   學期",
                "均分",
                "GPA",
                "學分",
                "班排",
                "歷年班排",
                "歷年系排",
            ]),
            Language::EnUs => Row::new(vec![
                "   Sem", "Avg", "GPA", "Credits", "Rank", "CumClass", "CumDept",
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
            self.scroll = self
                .selected_index
                .saturating_sub(visible.saturating_sub(1));
        }

        let display_rows: Vec<Row> = rows.into_iter().skip(self.scroll).collect();
        let table = Table::new(display_rows, COLUMN_WIDTHS).header(header);
        f.render_widget(table, body);
    }
}
