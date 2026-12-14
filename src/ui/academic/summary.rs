use crate::ui::app::LocalCache;
use crate::ui::bold;
use crate::ui::grades::summary::SemesterPreviewCredits;
use crate::ui::grades::{
    CategorizedCredits, calculate_overall_categorized_credits, calculate_overall_summary,
    calculate_semester_summary,
};
use crate::ui::settings::Language;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Style},
    text::{Line, Span},
    widgets::{Bar, BarChart, BarGroup, Block, Borders, Paragraph},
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

// Convert "114 學年度 第 1 學期" to "114-1"
fn short_sem(sem: &str) -> String {
    let nums: Vec<u32> = sem
        .split(|c: char| !c.is_ascii_digit())
        .filter_map(|t| t.parse().ok())
        .collect();
    if nums.len() >= 2 {
        format!("{}-{}", nums[0], nums[1])
    } else {
        sem.to_string()
    }
}

pub(super) fn draw_dashboard(f: &mut Frame, area: Rect, cache: &LocalCache) {
    let chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(50), Constraint::Percentage(50)])
        .split(area);

    let mut grade_sems: Vec<_> = cache.grades.iter().collect();
    grade_sems.reverse();

    let mut avg_groups = Vec::new();
    let mut cred_groups = Vec::new();

    for sg in &grade_sems {
        let label = short_sem(&sg.semester);
        let s = calculate_semester_summary(&sg.grades);

        let avg_val = s.weighted_avg.unwrap_or(0.0);
        let avg_u64 = (avg_val * 10.0) as u64;

        let c = crate::ui::grades::calculate_categorized_credits(&sg.grades);
        let cred_val = c.total_passed();
        let cred_u64 = cred_val as u64;

        let b_avg = Bar::default()
            .value(avg_u64)
            .text_value(format!("{:.1}", avg_val))
            .style(Style::default().fg(Color::Cyan))
            .value_style(Style::default().fg(Color::White).bg(Color::Cyan));

        let b_cred = Bar::default()
            .value(cred_u64)
            .text_value(format!("{:.0}", cred_val))
            .style(Style::default().fg(Color::Green))
            .value_style(Style::default().fg(Color::White).bg(Color::Green));

        avg_groups.push(
            BarGroup::default()
                .label(Line::from(label.clone()))
                .bars(&[b_avg]),
        );

        cred_groups.push(
            BarGroup::default()
                .label(Line::from(label.clone()))
                .bars(&[b_cred]),
        );
    }

    let title_avg = match cache.language {
        Language::ZhTw => " 📈 各學期均分趨勢 ",
        _ => " Semester Avg Trend ",
    };
    let mut avg_chart = BarChart::default()
        .block(
            Block::default()
                .borders(Borders::ALL)
                .title(title_avg)
                .border_style(Style::default().fg(Color::Cyan)),
        )
        .bar_width(5)
        .bar_gap(0)
        .group_gap(1)
        .max(1000);
    for g in avg_groups {
        avg_chart = avg_chart.data(g);
    }

    let title_cred = match cache.language {
        Language::ZhTw => " 📚 各學期實得學分 ",
        _ => " Semester Credits ",
    };
    let mut cred_chart = BarChart::default()
        .block(
            Block::default()
                .borders(Borders::ALL)
                .title(title_cred)
                .border_style(Style::default().fg(Color::Green)),
        )
        .bar_width(5)
        .bar_gap(0)
        .group_gap(1)
        .max(30);
    for g in cred_groups {
        cred_chart = cred_chart.data(g);
    }

    f.render_widget(avg_chart, chunks[0]);
    f.render_widget(cred_chart, chunks[1]);
}
pub(super) fn draw_top_summary(
    f: &mut Frame,
    area: Rect,
    cache: &LocalCache,
    schedule_preview: &SemesterPreviewCredits,
    has_preview: bool,
    inner_width: u16,
) {
    let (_, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);
    let cat_total = calculate_overall_categorized_credits(&cache.grades);

    let pass_rate = if total_credits > 0.0 {
        format!("{:.1}%", (passed_credits / total_credits) * 100.0)
    } else {
        "--".to_string()
    };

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

    let (total_label, pass_rate_label, gpa_label, class_cum_label, dept_cum_label) =
        match cache.language {
            Language::ZhTw => (
                "總實得學分: ",
                "通過率: ",
                "GPA: ",
                "歷年班排: ",
                "歷年系排: ",
            ),
            Language::EnUs => (
                "Total Credits: ",
                "Pass Rate: ",
                "GPA: ",
                "CumClass Rank: ",
                "CumDept Rank: ",
            ),
        };

    let summary_line1 = Line::from(vec![
        Span::raw(" "),
        Span::styled(total_label, Style::default().fg(Color::White)),
        Span::styled(format!("{:.1}  ", passed_credits), bold(Color::Yellow)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled(pass_rate_label, Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", pass_rate), bold(Color::Magenta)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled(gpa_label, Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", latest_gpa), bold(Color::Cyan)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled(class_cum_label, Style::default().fg(Color::White)),
        Span::styled(format!("{}  ", latest_class_cum), bold(Color::Yellow)),
        Span::styled("│  ", Style::default().fg(Color::White)),
        Span::styled(dept_cum_label, Style::default().fg(Color::White)),
        Span::styled(latest_dept_cum, bold(Color::Green)),
    ]);

    let (req_label, gen_label, maj_label, ele_label, out_label) = match cache.language {
        Language::ZhTw => ("校必: ", "通識: ", "專必: ", "專選: ", "系外: "),
        Language::EnUs => ("Req: ", "Gen: ", "MajReq: ", "MajEle: ", "Out: "),
    };

    let summary_line2 = Line::from(vec![
        Span::raw(" "),
        Span::styled(req_label, Style::default().fg(Color::White)),
        Span::styled(
            format!(
                "{}  ",
                fmt_c_val(cat_total.general_required.0, cat_total.general_required.1)
            ),
            bold(Color::Magenta),
        ),
        Span::styled(gen_label, Style::default().fg(Color::White)),
        Span::styled(
            format!(
                "{}  ",
                fmt_c_val(cat_total.general_education.0, cat_total.general_education.1)
            ),
            bold(Color::LightBlue),
        ),
        Span::styled(maj_label, Style::default().fg(Color::White)),
        Span::styled(
            format!(
                "{}  ",
                fmt_c_val(cat_total.major_required.0, cat_total.major_required.1)
            ),
            bold(Color::Cyan),
        ),
        Span::styled(ele_label, Style::default().fg(Color::White)),
        Span::styled(
            format!(
                "{}  ",
                fmt_c_val(cat_total.major_elective.0, cat_total.major_elective.1)
            ),
            bold(Color::Green),
        ),
        Span::styled(out_label, Style::default().fg(Color::White)),
        Span::styled(
            fmt_c_val(cat_total.outside_elective.0, cat_total.outside_elective.1),
            bold(Color::Yellow),
        ),
    ]);

    let divider = Line::from(Span::styled(
        "─".repeat(inner_width as usize),
        Style::default().fg(Color::Blue),
    ));

    let mut summary_lines = vec![summary_line1, summary_line2];
    if has_preview {
        let (preview_label, to_label) = match cache.language {
            Language::ZhTw => ("All Pass 預覽: ", "➜ 預計累計: "),
            Language::EnUs => ("All Pass Preview: ", "➜ Est. Cum: "),
        };

        let preview_line = Line::from(vec![
            Span::raw(" "),
            Span::styled(preview_label, bold(Color::Yellow)),
            Span::styled(
                format!(
                    "+{:.0} (校必{:.0} 通識{:.0} 專必{:.0} 專選{:.0} 系外{:.0}) ",
                    schedule_preview.total,
                    schedule_preview.general_required,
                    schedule_preview.general_education,
                    schedule_preview.major_required,
                    schedule_preview.major_elective,
                    schedule_preview.outside_elective,
                ),
                bold(Color::White),
            ),
            Span::styled(to_label, Style::default().fg(Color::White)),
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
