use chrono::Local;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Gauge, Paragraph},
};

use crate::ui::settings::Language;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum FetchStepId {
    Login,
    Schedule,
    Grades,
    Semesters,
    Calendar,
}

#[derive(Debug, Clone, PartialEq)]
pub enum StepStatus {
    Pending,
    InProgress,
    Success(String),
    Failed(String),
}

#[derive(Debug, Clone)]
pub struct FetchStep {
    pub id: FetchStepId,
    pub status: StepStatus,
}

#[derive(Debug, Clone)]
pub struct FetchTracker {
    pub steps: Vec<FetchStep>,
    pub current_step: Option<FetchStepId>,
    pub logs: Vec<String>,
}

impl Default for FetchTracker {
    fn default() -> Self {
        Self::new()
    }
}

impl FetchTracker {
    pub fn new() -> Self {
        let step_ids = [
            FetchStepId::Login,
            FetchStepId::Schedule,
            FetchStepId::Grades,
            FetchStepId::Semesters,
            FetchStepId::Calendar,
        ];

        let steps = step_ids
            .into_iter()
            .map(|id| FetchStep {
                id,
                status: StepStatus::Pending,
            })
            .collect();

        Self {
            steps,
            current_step: None,
            logs: Vec::new(),
        }
    }

    pub fn reset(&mut self) {
        for step in &mut self.steps {
            step.status = StepStatus::Pending;
        }
        self.current_step = None;
        self.logs.clear();
    }

    pub fn start_step(&mut self, id: FetchStepId) {
        self.current_step = Some(id);
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::InProgress;
        }
    }

    pub fn complete_step(&mut self, id: FetchStepId, summary: impl Into<String>) {
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::Success(summary.into());
        }
        if self.current_step == Some(id) {
            self.current_step = None;
        }
    }

    pub fn fail_step(&mut self, id: FetchStepId, error: impl Into<String>) {
        let err_str = error.into();
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::Failed(err_str);
        }
        if self.current_step == Some(id) {
            self.current_step = None;
        }
    }

    pub fn log(&mut self, message: impl Into<String>) {
        let time_str = Local::now().format("%H:%M:%S");
        self.logs.push(format!("[{}] {}", time_str, message.into()));
    }

    pub fn progress_percent(&self) -> u16 {
        let total = self.steps.len() as u16;
        if total == 0 {
            return 100;
        }

        let completed = self
            .steps
            .iter()
            .filter(|s| matches!(s.status, StepStatus::Success(_) | StepStatus::Failed(_)))
            .count() as u16;

        let has_in_progress = self
            .steps
            .iter()
            .any(|s| matches!(s.status, StepStatus::InProgress));

        let base_percent = (completed * 100) / total;
        if has_in_progress {
            (base_percent + (100 / total / 2)).min(99)
        } else {
            base_percent.min(100)
        }
    }

    pub fn completed_count(&self) -> (usize, usize) {
        let completed = self
            .steps
            .iter()
            .filter(|s| matches!(s.status, StepStatus::Success(_) | StepStatus::Failed(_)))
            .count();
        (completed, self.steps.len())
    }

    pub fn step_names(id: FetchStepId, lang: Language) -> (&'static str, &'static str) {
        match (id, lang) {
            (FetchStepId::Login, Language::ZhTw) => ("登入入口網站", "Portal Login"),
            (FetchStepId::Login, Language::EnUs) => ("Portal Login", "登入入口網站"),
            (FetchStepId::Schedule, Language::ZhTw) => ("課表、排名與 GPA", "Schedule, Rank & GPA"),
            (FetchStepId::Schedule, Language::EnUs) => ("Schedule, Rank & GPA", "課表、排名與 GPA"),
            (FetchStepId::Grades, Language::ZhTw) => ("歷年與學期成績", "Grades & Transcripts"),
            (FetchStepId::Grades, Language::EnUs) => ("Grades & Transcripts", "歷年與學期成績"),
            (FetchStepId::Semesters, Language::ZhTw) => ("可用學期清單", "Semester List"),
            (FetchStepId::Semesters, Language::EnUs) => ("Semester List", "可用學期清單"),
            (FetchStepId::Calendar, Language::ZhTw) => ("全校行事曆", "Campus Calendar"),
            (FetchStepId::Calendar, Language::EnUs) => ("Campus Calendar", "全校行事曆"),
        }
    }

    pub fn current_step_description(&self, lang: Language) -> String {
        if let Some(id) = self.current_step {
            let (name, _) = Self::step_names(id, lang);
            match lang {
                Language::ZhTw => format!("正在同步：{}...", name),
                Language::EnUs => format!("Fetching: {}...", name),
            }
        } else {
            let (done, total) = self.completed_count();
            if done >= total {
                match lang {
                    Language::ZhTw => "所有資料同步完成！".to_string(),
                    Language::EnUs => "All data synchronized!".to_string(),
                }
            } else {
                match lang {
                    Language::ZhTw => "準備同步中...".to_string(),
                    Language::EnUs => "Preparing to sync...".to_string(),
                }
            }
        }
    }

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
                .label(format!("{}% - {}", percent, self.current_step_description(lang)));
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
                Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
            ),
            Span::styled(
                self.current_step_description(lang),
                Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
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
                    "[ ]",
                    Style::default().fg(Color::White),
                    Span::styled(
                        match lang {
                            Language::ZhTw => "等待中",
                            Language::EnUs => "Pending",
                        },
                        Style::default().fg(Color::White),
                    ),
                ),
                StepStatus::InProgress => (
                    "[⟳]",
                    Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
                    Span::styled(
                        match lang {
                            Language::ZhTw => "同步中...",
                            Language::EnUs => "In progress...",
                        },
                        Style::default().fg(Color::Yellow),
                    ),
                ),
                StepStatus::Success(summary) => (
                    "[✔]",
                    Style::default().fg(Color::Green).add_modifier(Modifier::BOLD),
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
                    "[✖]",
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
                    Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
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
                } else if l.contains("完成") || l.contains("successful") || l.contains("fetched") {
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
    use ratatui::backend::TestBackend;
    use ratatui::Terminal;

    #[test]
    fn test_fetch_tracker_initial_state() {
        let tracker = FetchTracker::new();
        assert_eq!(tracker.steps.len(), 5);
        assert_eq!(tracker.progress_percent(), 0);
        assert_eq!(tracker.completed_count(), (0, 5));
        assert!(tracker.current_step.is_none());
    }

    #[test]
    fn test_fetch_tracker_progression() {
        let mut tracker = FetchTracker::new();

        tracker.start_step(FetchStepId::Login);
        assert_eq!(tracker.current_step, Some(FetchStepId::Login));
        assert!(tracker.progress_percent() > 0 && tracker.progress_percent() < 20);

        tracker.complete_step(FetchStepId::Login, "登入成功");
        assert_eq!(tracker.progress_percent(), 20);
        assert_eq!(tracker.completed_count(), (1, 5));

        tracker.start_step(FetchStepId::Schedule);
        assert!(tracker.progress_percent() > 20 && tracker.progress_percent() < 40);

        tracker.complete_step(FetchStepId::Schedule, "12 門課程");
        assert_eq!(tracker.progress_percent(), 40);
        assert_eq!(tracker.completed_count(), (2, 5));

        tracker.complete_step(FetchStepId::Grades, "8 學期");
        tracker.complete_step(FetchStepId::Semesters, "10 學期");
        tracker.complete_step(FetchStepId::Calendar, "40 筆活動");
        assert_eq!(tracker.progress_percent(), 100);
        assert_eq!(tracker.completed_count(), (5, 5));
    }

    #[test]
    fn test_fetch_tracker_failure() {
        let mut tracker = FetchTracker::new();
        tracker.start_step(FetchStepId::Login);
        tracker.fail_step(FetchStepId::Login, "帳號密碼錯誤");
        assert_eq!(tracker.completed_count(), (1, 5));
        match &tracker.steps[0].status {
            StepStatus::Failed(err) => assert_eq!(err, "帳號密碼錯誤"),
            _ => panic!("Expected Failed status"),
        }
    }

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
