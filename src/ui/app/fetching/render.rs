use super::{FetchTracker, StepStatus};
use crate::ui::settings::Language;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Gauge, Paragraph},
};

impl FetchTracker {
    pub fn draw(&self, f: &mut Frame, area: Rect, lang: Language) {
        let outer_block = Block::default()
            .borders(Borders::ALL)
            .border_style(Style::default().fg(Color::Cyan))
            .title(match lang {
                Language::ZhTw => " [ 資料同步進度 / Sync Progress ] ",
                Language::EnUs => " [ Data Synchronization Progress ] ",
            });

        let inner_area = outer_block.inner(area);
        f.render_widget(outer_block, area);

        if inner_area.height < 6 {
            let percent = self.progress_percent();
            let simple_gauge = Gauge::default()
                .gauge_style(Style::default().fg(Color::Cyan))
                .percent(percent)
                .label(format!(
                    "{}% - {}",
                    percent,
                    self.current_step_description(lang)
                ));
            f.render_widget(simple_gauge, inner_area);
            return;
        }

        let main_chunks = Layout::default()
            .direction(Direction::Vertical)
            .margin(1)
            .constraints([
                Constraint::Length(3), // Progress Gauge & info
                Constraint::Length(6), // Steps list
                Constraint::Min(4),    // Live logs box
            ])
            .split(inner_area);

        // 1. Progress Gauge & info line
        let percent = self.progress_percent();
        let (completed, total) = self.completed_count();
        let gauge_label = format!("{}/{} ({}%)", completed, total, percent);

        let gauge_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(1), Constraint::Length(1)])
            .split(main_chunks[0]);

        let curr_desc = Line::from(vec![
            Span::styled(
                match lang {
                    Language::ZhTw => "▶ 目前項目：",
                    Language::EnUs => "▶ Current: ",
                },
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled(
                self.current_step_description(lang),
                Style::default()
                    .fg(Color::White)
                    .add_modifier(Modifier::BOLD),
            ),
        ]);
        f.render_widget(Paragraph::new(curr_desc), gauge_chunks[0]);

        let gauge = Gauge::default()
            .gauge_style(
                Style::default()
                    .fg(Color::Cyan)
                    .bg(Color::Reset)
                    .add_modifier(Modifier::BOLD),
            )
            .percent(percent)
            .label(gauge_label);
        f.render_widget(gauge, gauge_chunks[1]);

        // 2. Steps list
        let mut step_lines = Vec::new();
        for (idx, step) in self.steps.iter().enumerate() {
            let (name, _) = Self::step_names(step.id, lang);
            let num = idx + 1;

            let (icon, icon_style, detail_span) = match &step.status {
                StepStatus::Pending => (
                    "[ ]".to_string(),
                    Style::default().fg(Color::White),
                    Span::styled(
                        match lang {
                            Language::ZhTw => "等待中",
                            Language::EnUs => "Pending",
                        },
                        Style::default().fg(Color::White),
                    ),
                ),
                StepStatus::InProgress => {
                    let spinner = format!("[{}]", self.current_spinner_frame());
                    let base_text = match lang {
                        Language::ZhTw => "同步中...",
                        Language::EnUs => "In progress...",
                    };
                    let detail = match self.step_elapsed_secs() {
                        Some(secs) if secs > 0 => format!("{} ({}s)", base_text, secs),
                        _ => base_text.to_string(),
                    };
                    (
                        spinner,
                        Style::default()
                            .fg(Color::Yellow)
                            .add_modifier(Modifier::BOLD),
                        Span::styled(detail, Style::default().fg(Color::Yellow)),
                    )
                }
                StepStatus::Success(summary) => (
                    "[✔]".to_string(),
                    Style::default()
                        .fg(Color::Green)
                        .add_modifier(Modifier::BOLD),
                    Span::styled(
                        if summary.is_empty() {
                            match lang {
                                Language::ZhTw => "完成".to_string(),
                                Language::EnUs => "Done".to_string(),
                            }
                        } else {
                            summary.clone()
                        },
                        Style::default().fg(Color::Green),
                    ),
                ),
                StepStatus::Failed(err) => (
                    "[✖]".to_string(),
                    Style::default().fg(Color::Red).add_modifier(Modifier::BOLD),
                    Span::styled(
                        format!(
                            "{}: {}",
                            match lang {
                                Language::ZhTw => "失敗",
                                Language::EnUs => "Failed",
                            },
                            err
                        ),
                        Style::default().fg(Color::Red),
                    ),
                ),
            };

            step_lines.push(Line::from(vec![
                Span::styled(format!(" {} ", icon), icon_style),
                Span::styled(
                    format!("[{}/{}] {:<18} ", num, total, name),
                    Style::default()
                        .fg(Color::White)
                        .add_modifier(Modifier::BOLD),
                ),
                detail_span,
            ]));
        }
        f.render_widget(Paragraph::new(step_lines), main_chunks[1]);

        // 3. Live Logs Box
        let log_title = match lang {
            Language::ZhTw => " 即時日誌 / Live Activity ",
            Language::EnUs => " Live Activity Logs ",
        };
        let log_block = Block::default()
            .borders(Borders::ALL)
            .border_style(Style::default().fg(Color::White))
            .title(log_title);

        let log_inner = log_block.inner(main_chunks[2]);
        f.render_widget(log_block, main_chunks[2]);

        let available_lines = log_inner.height as usize;
        let start_idx = if self.logs.len() > available_lines {
            self.logs.len() - available_lines
        } else {
            0
        };

        let log_spans: Vec<Line> = self.logs[start_idx..]
            .iter()
            .map(|l| {
                let style = if l.contains("Error") || l.contains("失敗") {
                    Style::default().fg(Color::Red)
                } else if l.contains("完成") || l.contains("successful") || l.contains("fetched")
                {
                    Style::default().fg(Color::Green)
                } else {
                    Style::default().fg(Color::White)
                };
                Line::from(Span::styled(format!("  {}", l), style))
            })
            .collect();

        f.render_widget(Paragraph::new(log_spans), log_inner);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ui::app::fetching::FetchStepId;
    use ratatui::Terminal;
    use ratatui::backend::TestBackend;

    #[test]
    fn test_fetch_tracker_render_no_dark_gray() {
        let backend = TestBackend::new(80, 24);
        let mut terminal = Terminal::new(backend).unwrap();
        let mut tracker = FetchTracker::new();
        tracker.log("Test log entry");
        tracker.start_step(FetchStepId::Schedule);

        terminal
            .draw(|f| {
                tracker.draw(f, f.area(), Language::ZhTw);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();
        for cell in buffer.content() {
            assert_ne!(cell.fg, Color::DarkGray);
            assert_ne!(cell.bg, Color::DarkGray);
        }
    }
}
