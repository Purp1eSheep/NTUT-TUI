use crate::ui::app::LocalCache;
use crate::ui::bold;
use crate::ui::grades::summary::SemesterPreviewCredits;
use crate::ui::grades::{
    calculate_overall_categorized_credits, calculate_overall_summary, CategorizedCredits,
};
use crate::ui::settings::Language;
use ratatui::{
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Style},
    text::{Line, Span},
    widgets::{Cell, Paragraph, Row, Table},
    Frame,
};

pub(super) fn fmt_c_val(passed: f32, total: f32) -> String {
    if passed == total {
        if passed.fract() == 0.0 {
            format!("{:.0}", passed)
        } else {
            format!("{:.1}", passed)
        }
    } else if passed.fract() == 0.0 && total.fract() == 0.0 {
        format!("{:.0}/{:.0}", passed, total)
    } else {
        format!("{:.1}/{:.1}", passed, total)
    }
}

pub(super) fn fmt_category_credits(
    c: Option<&CategorizedCredits>,
    field: fn(&CategorizedCredits) -> (f32, f32),
) -> String {
    match c {
        Some(cat) => {
            let (passed, total) = field(cat);
            if total == 0.0 {
                "--".to_string()
            } else {
                fmt_c_val(passed, total)
            }
        }
        None => "--".to_string(),
    }
}

pub(super) fn draw_top_summary(
    f: &mut Frame,
    area: Rect,
    cache: &LocalCache,
    schedule_preview: &SemesterPreviewCredits,
    has_preview: bool,
    inner_width: u16,
) {
    let (total_sems, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);

    let latest_gpa = cache
        .student_info
        .as_ref()
        .and_then(|i| i.gpas.first())
        .map(|(_, g)| g.as_str())
        .unwrap_or("--");

    let latest_class_cum = cache
        .student_info
        .as_ref()
        .and_then(|i| i.ranks.first())
        .map(|r| r.class_cum.as_str())
        .unwrap_or("--");

    let latest_dept_cum = cache
        .student_info
        .as_ref()
        .and_then(|i| i.ranks.first())
        .map(|r| r.dept_cum.as_str())
        .unwrap_or("--");

    let pass_rate = if total_credits > 0.0 {
        format!("{:.1}%", (passed_credits / total_credits) * 100.0)
    } else {
        "--".to_string()
    };

    let summary_line1 = Line::from(vec![
        Span::raw(" "),
        Span::styled("總學期: ", Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", total_sems), bold(Color::Cyan)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled("通過率: ", Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", pass_rate), bold(Color::Magenta)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled("GPA: ", Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", latest_gpa), bold(Color::Cyan)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled("歷年班排: ", Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", latest_class_cum), bold(Color::Yellow)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled("歷年系排: ", Style::default().fg(Color::White)),
        Span::styled(latest_dept_cum, bold(Color::Green)),
    ]);

    let divider = Line::from(Span::styled(
        "─".repeat(inner_width as usize),
        Style::default().fg(Color::Blue),
    ));

    let mut summary_lines = vec![summary_line1];
    if has_preview {
        let preview_line = Line::from(vec![
            Span::raw(" "),
            Span::styled("All Pass 預覽: ", bold(Color::Yellow)),
            Span::styled(
                format!(
                    "+{:.0} (△{:.0} ◇{:.0} ▲{:.0} ★{:.0} ☆{:.0}) ",
                    schedule_preview.total,
                    schedule_preview.general_required,
                    schedule_preview.general_education,
                    schedule_preview.major_required,
                    schedule_preview.major_elective,
                    schedule_preview.outside_elective,
                ),
                bold(Color::White),
            ),
            Span::styled("➜ 預計累計: ", Style::default().fg(Color::White)),
            Span::styled(
                format!("{:.1} 學分", passed_credits + schedule_preview.total),
                bold(Color::Green),
            ),
        ]);
        summary_lines.push(preview_line);
    }
    summary_lines.push(divider);

    f.render_widget(Paragraph::new(summary_lines), area);
}

#[allow(clippy::too_many_arguments)]
pub(super) fn draw_footer_summary(
    f: &mut Frame,
    area: Rect,
    cache: &LocalCache,
    has_preview: bool,
    schedule_preview: &SemesterPreviewCredits,
    widths: &[Constraint],
    inner_width: u16,
    footer_lines: u16,
) {
    let footer_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Length(1), Constraint::Length(footer_lines)])
        .split(area);

    let bottom_divider = Paragraph::new(Line::from(Span::styled(
        "─".repeat(inner_width as usize),
        Style::default().fg(Color::Blue),
    )));
    f.render_widget(bottom_divider, footer_chunks[0]);

    let (_, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);
    let cat_total = calculate_overall_categorized_credits(&cache.grades);

    let latest_gpa = cache
        .student_info
        .as_ref()
        .and_then(|i| i.gpas.first())
        .map(|(_, g)| g.as_str())
        .unwrap_or("--");

    let latest_class_cum = cache
        .student_info
        .as_ref()
        .and_then(|i| i.ranks.first())
        .map(|r| r.class_cum.as_str())
        .unwrap_or("--");

    let latest_dept_cum = cache
        .student_info
        .as_ref()
        .and_then(|i| i.ranks.first())
        .map(|r| r.dept_cum.as_str())
        .unwrap_or("--");

    let earned_label = match cache.language {
        Language::ZhTw => "   總計",
        Language::EnUs => "   Total",
    };

    let mut footer_rows = vec![Row::new(vec![
        Cell::from(earned_label).style(bold(Color::Yellow)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(format!(" {}", latest_gpa)).style(bold(Color::Cyan)),
        Cell::from(format!(
            " {}",
            fmt_c_val(cat_total.general_required.0, cat_total.general_required.1)
        ))
        .style(bold(Color::Magenta)),
        Cell::from(format!(
            " {}",
            fmt_c_val(cat_total.general_education.0, cat_total.general_education.1)
        ))
        .style(bold(Color::LightBlue)),
        Cell::from(format!(
            " {}",
            fmt_c_val(cat_total.major_required.0, cat_total.major_required.1)
        ))
        .style(bold(Color::Cyan)),
        Cell::from(format!(
            " {}",
            fmt_c_val(cat_total.major_elective.0, cat_total.major_elective.1)
        ))
        .style(bold(Color::Green)),
        Cell::from(format!(
            " {}",
            fmt_c_val(cat_total.outside_elective.0, cat_total.outside_elective.1)
        ))
        .style(bold(Color::Yellow)),
        Cell::from(format!(
            " {}",
            fmt_c_val(passed_credits, total_credits)
        ))
        .style(bold(Color::Yellow)),
        Cell::from(" --").style(Style::default().fg(Color::White)),
        Cell::from(format!(
            " {}",
            if latest_class_cum.is_empty() {
                "--"
            } else {
                latest_class_cum
            }
        ))
        .style(bold(Color::Yellow)),
        Cell::from(format!(
            " {}",
            if latest_dept_cum.is_empty() {
                "--"
            } else {
                latest_dept_cum
            }
        ))
        .style(bold(Color::Green)),
    ])];

    if has_preview {
        footer_rows.push(Row::new(vec![
            Cell::from("   預計 (All Pass)").style(bold(Color::Green)),
            Cell::from(" --").style(Style::default().fg(Color::White)),
            Cell::from(" --").style(Style::default().fg(Color::White)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    cat_total.general_required.0 + schedule_preview.general_required,
                    cat_total.general_required.1 + schedule_preview.general_required,
                )
            ))
            .style(bold(Color::Magenta)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    cat_total.general_education.0 + schedule_preview.general_education,
                    cat_total.general_education.1 + schedule_preview.general_education,
                )
            ))
            .style(bold(Color::LightBlue)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    cat_total.major_required.0 + schedule_preview.major_required,
                    cat_total.major_required.1 + schedule_preview.major_required,
                )
            ))
            .style(bold(Color::Cyan)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    cat_total.major_elective.0 + schedule_preview.major_elective,
                    cat_total.major_elective.1 + schedule_preview.major_elective,
                )
            ))
            .style(bold(Color::Green)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    cat_total.outside_elective.0 + schedule_preview.outside_elective,
                    cat_total.outside_elective.1 + schedule_preview.outside_elective,
                )
            ))
            .style(bold(Color::Yellow)),
            Cell::from(format!(
                " {}",
                fmt_c_val(
                    passed_credits + schedule_preview.total,
                    total_credits + schedule_preview.total,
                )
            ))
            .style(bold(Color::Yellow)),
            Cell::from(" --").style(Style::default().fg(Color::White)),
            Cell::from(" --").style(Style::default().fg(Color::White)),
            Cell::from(" --").style(Style::default().fg(Color::White)),
        ]));
    }

    let footer_table = Table::new(footer_rows, widths);
    f.render_widget(footer_table, footer_chunks[1]);
}
