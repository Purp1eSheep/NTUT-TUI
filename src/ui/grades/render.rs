use super::GradesModel;
use super::summary::{calculate_overall_summary, calculate_semester_summary};
use crate::ui::app::LocalCache;
use crate::ui::bold;
use crate::ui::settings::Language;
use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Cell, Paragraph, Row, Table},
};

pub(crate) fn grade_display(score: &str) -> (String, Color, String) {
    if score.is_empty() {
        ("--".to_string(), Color::Yellow, "評分中".to_string())
    } else if score.contains("通過") {
        (score.to_string(), Color::Green, "通過".to_string())
    } else if let Ok(val) = score.parse::<f32>() {
        if val >= 60.0 {
            (format!("{:.0}", val), Color::Green, "及格".to_string())
        } else {
            (format!("{:.0}", val), Color::Red, "不及格".to_string())
        }
    } else {
        (score.to_string(), Color::White, "--".to_string())
    }
}

impl GradesModel {
    pub fn draw_grades(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        let title = match cache.language {
            Language::ZhTw => " 成績 ",
            Language::EnUs => " Grades ",
        };
        let block = Block::default()
            .borders(Borders::ALL)
            .border_type(BorderType::Rounded)
            .border_style(Style::default().fg(Color::Cyan))
            .title(Span::styled(title, bold(Color::Yellow)));

        let inner_area = block.inner(area);
        f.render_widget(block, area);

        if cache.grades.is_empty() {
            let msg = match (cache.last_updated == "Never", cache.language) {
                (true, Language::ZhTw) => "無快取資料，按 'u' 下載",
                (true, Language::EnUs) => "No cached data. Press 'u' to fetch.",
                (false, Language::ZhTw) => "查無成績資料",
                (false, Language::EnUs) => "No academic grades data found.",
            };
            let empty_para = Paragraph::new(msg)
                .style(Style::default().fg(Color::White))
                .alignment(Alignment::Center);

            let empty_chunks = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Length(inner_area.height.saturating_sub(1) / 2),
                    Constraint::Length(1),
                    Constraint::Min(0),
                ])
                .split(inner_area);

            f.render_widget(empty_para, empty_chunks[1]);
            return;
        }

        let total_items = Self::total_grades(cache);
        if self.selected_index >= total_items && total_items > 0 {
            self.selected_index = total_items - 1;
        }

        // Layout: Top Summary Bar (2 lines) and Body (min 0)
        let main_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(2), Constraint::Min(0)])
            .split(inner_area);

        // 1. Top Summary Bar
        let (total_sems, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);
        let summary_spans = vec![
            Span::raw(" "),
            Span::styled("總學期: ", Style::default().fg(Color::White)),
            Span::styled(format!("{}  ", total_sems), bold(Color::Cyan)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("總修: ", Style::default().fg(Color::White)),
            Span::styled(format!("{:.1}  ", total_credits), bold(Color::Yellow)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("及格: ", Style::default().fg(Color::White)),
            Span::styled(format!("{:.1}  ", passed_credits), bold(Color::Green)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("通過率: ", Style::default().fg(Color::White)),
            Span::styled(
                if total_credits > 0.0 {
                    format!("{:.1}%", (passed_credits / total_credits) * 100.0)
                } else {
                    "--".to_string()
                },
                bold(Color::Magenta),
            ),
        ];

        let summary_para = Paragraph::new(vec![
            Line::from(summary_spans),
            Line::from(Span::styled(
                "─".repeat(inner_area.width as usize),
                Style::default().fg(Color::Blue),
            )),
        ]);
        f.render_widget(summary_para, main_chunks[0]);

        // 2. Body Table
        let body_area = main_chunks[1];
        let header = match cache.language {
            Language::ZhTw => Row::new(vec!["   課程", "修別", "成績", "狀態"]),
            Language::EnUs => Row::new(vec!["   Course", "Type", "Score", "Status"]),
        }
        .style(bold(Color::Cyan))
        .bottom_margin(1);

        let mut rows = Vec::new();
        let mut item_row_indices = Vec::new();
        let mut current_item_idx = 0;

        for sg in &cache.grades {
            let sem_summary = calculate_semester_summary(&sg.grades);
            let avg_str = if let Some(avg) = sem_summary.weighted_avg {
                format!(" │ 均分 {:.1}", avg)
            } else {
                String::new()
            };

            let header_text = format!(
                "◆ {} [{:.1} 學分 │ 及格 {:.1}{}]",
                sg.semester, sem_summary.total_credits, sem_summary.passed_credits, avg_str
            );

            rows.push(
                Row::new(vec![
                    Cell::from(header_text).style(bold(Color::Yellow)),
                    Cell::from(""),
                    Cell::from(""),
                    Cell::from(""),
                ])
                .bottom_margin(0),
            );

            for g in &sg.grades {
                let is_selected = current_item_idx == self.selected_index;
                item_row_indices.push(rows.len());

                let prefix = if is_selected { "> " } else { "  " };
                let name_color = if is_selected {
                    Color::Yellow
                } else {
                    Color::White
                };
                let name_modifier = if is_selected {
                    Modifier::BOLD
                } else {
                    Modifier::empty()
                };

                let (type_text, type_color) = if !g.category_symbol.is_empty() {
                    let color = match g.category_symbol.as_str() {
                        "▲" => Color::Cyan,      // 專業必修
                        "★" => Color::Green,     // 專業選修
                        "△" => Color::Magenta,   // 校訂必修 (含通識、基礎共同)
                        "◇" => Color::LightBlue, // 博雅通識
                        "☆" => Color::Yellow,    // 系外選修
                        _ => Color::White,
                    };
                    (
                        format!("{} {}", g.category_symbol, g.required_elective),
                        color,
                    )
                } else {
                    let color = match g.required_elective.trim() {
                        "必" => Color::Cyan,
                        "選" => Color::Green,
                        "通" => Color::Magenta,
                        _ => Color::White,
                    };
                    (format!(" {}", g.required_elective), color)
                };

                let type_credit_spans =
                    match (type_text.trim().is_empty(), g.credits.trim().is_empty()) {
                        (false, false) => vec![
                            Span::styled(format!(" {}", type_text.trim()), bold(type_color)),
                            Span::styled(
                                format!(" ({})", g.credits.trim()),
                                Style::default().fg(Color::White),
                            ),
                        ],
                        (false, true) => vec![Span::styled(
                            format!(" {}", type_text.trim()),
                            bold(type_color),
                        )],
                        (true, false) => vec![Span::styled(
                            format!(" ({})", g.credits.trim()),
                            Style::default().fg(Color::White),
                        )],
                        (true, true) => {
                            vec![Span::styled(" --", Style::default().fg(Color::White))]
                        }
                    };

                let (score_text, score_color, status_text) = grade_display(&g.score);

                let row_style = if is_selected {
                    Style::default().add_modifier(Modifier::BOLD)
                } else {
                    Style::default()
                };

                let row = Row::new(vec![
                    Cell::from(format!("{}{}", prefix, g.name))
                        .style(Style::default().fg(name_color).add_modifier(name_modifier)),
                    Cell::from(Line::from(type_credit_spans)),
                    Cell::from(format!(" {}", score_text)).style(bold(score_color)),
                    Cell::from(format!(" {}", status_text)).style(bold(score_color)),
                ])
                .style(row_style);

                rows.push(row);
                current_item_idx += 1;
            }

            // Semester divider spacer row
            rows.push(Row::new([""; 4]));
        }

        // Available height for table data rows (area height minus header and bottom margin: 2 lines)
        let visible_lines = body_area.height.saturating_sub(2) as usize;
        self.update_scroll(visible_lines, &item_row_indices);

        let widths = [
            Constraint::Percentage(42),
            Constraint::Percentage(28),
            Constraint::Percentage(15),
            Constraint::Percentage(15),
        ];

        let display_rows: Vec<Row> = rows.into_iter().skip(self.scroll).collect();
        let table = Table::new(display_rows, widths).header(header);
        f.render_widget(table, body_area);
    }
}
