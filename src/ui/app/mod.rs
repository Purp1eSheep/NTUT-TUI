pub mod cache;
pub mod login;
pub mod messages;

pub use cache::LocalCache;
pub use messages::Message;

use crate::api::Client;
use crate::auth;
use anyhow::Result;
use chrono::Local;
use crossterm::event::{Event, EventStream, KeyCode, KeyEvent, KeyEventKind};
use futures::StreamExt;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Clear, Paragraph},
};
use crate::ui::submodel::SubModel;
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};

use crate::ui::academic::AcademicModel;
use crate::ui::course_info::CourseInfoModel;
use crate::ui::grades::GradesModel;
use crate::ui::schedule::ScheduleModel;

#[derive(PartialEq)]
pub enum AppState {
    Schedule,
    Grades,
    Academic,
    CourseInfo(crate::api::models::Course),
}

pub struct App {
    pub client: Arc<Mutex<Client>>,
    pub state: AppState,
    pub status_msg: String,

    pub student_id: String,
    pub password: String,
    pub focus_pass: bool,
    pub show_login_modal: bool,
    pub login_error: Option<String>,

    pub is_fetching: bool,
    pub fetch_logs: Vec<String>,
    pub show_debug_log: bool,

    pub cache: LocalCache,
    pub schedule_model: ScheduleModel,
    pub grades_model: GradesModel,
    pub academic_model: AcademicModel,
    pub course_info_scroll: usize,

    pub tx: mpsc::UnboundedSender<Message>,
    pub rx: mpsc::UnboundedReceiver<Message>,
    pub should_quit: bool,
}

impl App {
    pub fn new() -> Result<Self> {
        let (tx, rx) = mpsc::unbounded_channel();
        let client = Client::new()?;
        let cache = LocalCache::load();
        let schedule_model = ScheduleModel::new(&cache);

        let mut app = App {
            client: Arc::new(Mutex::new(client)),
            state: AppState::Schedule,
            status_msg: "Ready".to_string(),
            student_id: String::new(),
            password: String::new(),
            focus_pass: false,
            show_login_modal: false,
            login_error: None,
            is_fetching: false,
            fetch_logs: Vec::new(),
            show_debug_log: false,
            cache,
            schedule_model,
            grades_model: GradesModel::default(),
            academic_model: AcademicModel::default(),
            course_info_scroll: 0,
            tx,
            rx,
            should_quit: false,
        };

        if let Ok((id, pass)) = auth::keyring::get_credentials() {
            if !id.is_empty() {
                app.student_id = id;
                app.password = pass;
            }
        }

        Ok(app)
    }

    pub fn handle_key(&mut self, key: KeyEvent) {
        if key.kind != KeyEventKind::Press {
            return;
        }

        if key.code == KeyCode::Char('c')
            && key
                .modifiers
                .contains(crossterm::event::KeyModifiers::CONTROL)
        {
            self.should_quit = true;
            return;
        }

        if self.show_login_modal {
            self.handle_login_key(key);
        } else {
            match key.code {
                KeyCode::Tab => {
                    self.state = match self.state {
                        AppState::Schedule => AppState::Grades,
                        AppState::Grades => AppState::Academic,
                        AppState::Academic => AppState::Schedule,
                        _ => AppState::Schedule,
                    };
                }
                KeyCode::BackTab => {
                    self.state = match self.state {
                        AppState::Schedule => AppState::Academic,
                        AppState::Academic => AppState::Grades,
                        AppState::Grades => AppState::Schedule,
                        _ => AppState::Schedule,
                    };
                }
                KeyCode::Char('q') | KeyCode::Char('Q') => {
                    self.should_quit = true;
                }
                KeyCode::Char('d') | KeyCode::Char('D') => {
                    self.clear_local_data();
                }
                KeyCode::Char('r') | KeyCode::Char('u') | KeyCode::Char('R') | KeyCode::Char('U') => {
                    if !self.is_fetching {
                        if self.student_id.is_empty() || self.password.is_empty() {
                            self.show_login_modal = true;
                        } else {
                            self.status_msg = "Updating...".to_string();
                            self.trigger_login();
                        }
                    }
                }
                KeyCode::PageUp if matches!(self.state, AppState::CourseInfo(_)) => {
                    self.course_info_scroll = self.course_info_scroll.saturating_sub(10);
                }
                KeyCode::PageDown if matches!(self.state, AppState::CourseInfo(_)) => {
                    self.course_info_scroll = self.course_info_scroll.saturating_add(10);
                }
                KeyCode::Home if matches!(self.state, AppState::CourseInfo(_)) => {
                    self.course_info_scroll = 0;
                }
                KeyCode::Enter => {
                    if self.state == AppState::Schedule {
                        if let Some(c) = self.schedule_model.get_selected_course(&self.cache) {
                            if !c.id.is_empty() && !self.cache.syllabuses.contains_key(&c.id) {
                                self.trigger_fetch_syllabus(&c.id);
                            }
                            self.course_info_scroll = 0;
                            self.state = AppState::CourseInfo(c);
                        }
                    } else if self.state == AppState::Grades {
                        if let Some(g) = self.grades_model.get_selected_grade(&self.cache) {
                            let c = crate::api::models::Course {
                                day: "".to_string(),
                                period: "".to_string(),
                                name: g.name.clone(),
                                instructor: "".to_string(),
                                location: "".to_string(),
                                id: g.code.clone(),
                                credit: g.credits.clone(),
                                course_type: g.category_symbol.clone(),
                            };
                            if !g.code.is_empty() && !self.cache.syllabuses.contains_key(&g.code) {
                                self.trigger_fetch_syllabus(&g.code);
                            }
                            self.course_info_scroll = 0;
                            self.state = AppState::CourseInfo(c);
                        }
                    }
                }
                KeyCode::Char('`') => {
                    self.show_debug_log = !self.show_debug_log;
                }
                KeyCode::Esc => {
                    if self.show_debug_log {
                        self.show_debug_log = false;
                    } else if let AppState::CourseInfo(_) = self.state {
                        self.course_info_scroll = 0;
                        self.state = AppState::Schedule;
                    }
                }
                _ => {
                    match self.state {
                        AppState::Schedule => self.schedule_model.update(key, &self.cache),
                        AppState::Grades => self.grades_model.update(key, &self.cache),
                        AppState::Academic => self.academic_model.update(key, &self.cache),
                        AppState::CourseInfo(_) => match key.code {
                            KeyCode::Up | KeyCode::Char('k' | 'K' | 'w' | 'W') => {
                                self.course_info_scroll = self.course_info_scroll.saturating_sub(1);
                            }
                            KeyCode::Down | KeyCode::Char('j' | 'J' | 's' | 'S') => {
                                self.course_info_scroll = self.course_info_scroll.saturating_add(1);
                            }
                            _ => {}
                        },
                    }
                }
            }
        }
    }

    pub async fn run(
        &mut self,
        terminal: &mut ratatui::Terminal<ratatui::backend::CrosstermBackend<std::io::Stdout>>,
    ) -> Result<()> {
        let mut reader = EventStream::new();

        if self.cache.last_updated == "Never" {
            if self.student_id.is_empty() || self.password.is_empty() {
                self.show_login_modal = true;
                self.status_msg = "Please login to fetch initial data.".to_string();
            } else {
                self.status_msg = "Auto updating...".to_string();
                self.trigger_login();
            }
        }

        loop {
            if self.should_quit {
                return Ok(());
            }

            terminal.draw(|f| self.draw(f))?;

            tokio::select! {
                Some(Ok(event)) = reader.next() => {
                    if let Event::Key(key) = event {
                        self.handle_key(key);
                    }
                }
                Some(msg) = self.rx.recv() => {
                    match msg {
                        Message::LoginSuccess => {
                            self.show_login_modal = false;
                            self.status_msg = "Updating data...".to_string();
                            self.trigger_fetch();
                        }
                        Message::LoginFailed(err_str) => {
                            self.is_fetching = false;
                            self.login_error = Some(err_str);
                            self.status_msg = "Login failed.".to_string();
                        }
                        Message::FetchScheduleSuccess(data) => {
                            self.cache.schedule = data;
                            self.schedule_model.select_current_or_upcoming(&self.cache);
                            self.schedule_model.cursor_initialized = true;
                            self.update_last_updated();
                        }
                        Message::FetchGradesSuccess(data) => {
                            self.cache.grades = data;
                            self.update_last_updated();
                        }
                        Message::FetchStudentInfoSuccess(info) => {
                            self.cache.student_info = Some(info);
                            self.cache.save();
                        }
                        Message::FetchSyllabusSuccess(id, data) => {
                            self.cache.syllabuses.insert(id, data);
                            self.cache.save();
                        }
                        Message::Error(err) => {
                            self.status_msg = format!("Error: {}", err);
                            self.fetch_logs.push(format!("Error: {}", err));
                        }
                        Message::Log(log) => {
                            self.fetch_logs.push(log);
                        }
                        Message::FetchComplete => {
                            self.is_fetching = false;
                            self.status_msg = "Update complete.".to_string();
                        }
                    }
                }
            }
        }
    }

    fn clear_local_data(&mut self) {
        self.cache.clear();
        self.student_id.clear();
        self.password.clear();
        let _ = auth::keyring::clear_credentials();
        self.schedule_model.cursor = (0, 0);
        self.schedule_model.cursor_initialized = false;
        self.status_msg = "Local data cleared.".to_string();
    }

    fn update_last_updated(&mut self) {
        let now = Local::now();
        self.cache.last_updated = now.format("%Y-%m-%d %H:%M").to_string();
        self.cache.save();
    }

    pub fn draw(&mut self, f: &mut Frame) {
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .margin(0)
            .constraints([
                Constraint::Length(1),
                Constraint::Min(0),
                Constraint::Length(1),
            ])
            .split(f.area());

        let active_style = Style::default()
            .fg(Color::Black)
            .bg(Color::White)
            .add_modifier(Modifier::BOLD);
        let inactive_style = Style::default();
        let status_style = Style::default().fg(Color::Cyan);

        let header_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(60), Constraint::Percentage(40)])
            .split(chunks[0]);

        let (sched_style, grade_style, acad_style) = match self.state {
            AppState::Schedule | AppState::CourseInfo(_) => {
                (active_style, inactive_style, inactive_style)
            }
            AppState::Grades => (inactive_style, active_style, inactive_style),
            AppState::Academic => (inactive_style, inactive_style, active_style),
        };

        let tabs = Line::from(vec![
            Span::raw("[ "),
            Span::styled(" Schedule ", sched_style),
            Span::raw(" | "),
            Span::styled(" Grades ", grade_style),
            Span::raw(" | "),
            Span::styled(" Academic ", acad_style),
            Span::raw(" ]"),
        ]);
        f.render_widget(Paragraph::new(tabs), header_chunks[0]);

        let last_updated_text = format!("Last updated: {} ", self.cache.last_updated);
        let last_updated =
            Line::from(last_updated_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(
            Paragraph::new(last_updated).style(status_style),
            header_chunks[1],
        );

        if self.is_fetching {
            let body_content = format!(" Fetching Data...\n\n{}", self.fetch_logs.join("\n "));
            f.render_widget(Paragraph::new(body_content), chunks[1]);
        } else {
            match self.state {
                AppState::Schedule => {
                    self.schedule_model.draw(f, chunks[1], &self.cache);
                }
                AppState::CourseInfo(ref c) => {
                    let syls = self.cache.syllabuses.get(&c.id);
                    CourseInfoModel::draw(f, chunks[1], c, syls, self.course_info_scroll);
                }
                AppState::Grades => {
                    self.grades_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Academic => {
                    self.academic_model.draw(f, chunks[1], &self.cache);
                }
            }
        }

        let footer_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(50), Constraint::Percentage(50)])
            .split(chunks[2]);

        let status = Line::from(format!(" Status: {}", self.status_msg));
        f.render_widget(Paragraph::new(status).style(status_style), footer_chunks[0]);

        let hints_text = if self.show_debug_log {
            "[`/Esc] Close Log "
        } else if matches!(self.state, AppState::CourseInfo(_)) {
            "[▲/▼/j/k] Scroll  [Esc] Back  [`] Log  [q] Quit "
        } else {
            "[Tab] Switch  [Enter] Course Info  [u] Update  [d] Clear Data  [`] Log  [q] Quit "
        };
        let hints = Line::from(hints_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(Paragraph::new(hints).style(status_style), footer_chunks[1]);

        // Debug log overlay
        if self.show_debug_log {
            let area = f.area();
            f.render_widget(Clear, area);

            let log_title = Span::styled(
                " Debug Log (fetch history) ",
                Style::default().fg(Color::Black).bg(Color::Yellow).add_modifier(Modifier::BOLD),
            );
            let mut log_lines: Vec<Line> = vec![
                Line::from(log_title),
                Line::from(""),
            ];
            for entry in &self.fetch_logs {
                let style = if entry.starts_with("Error") {
                    Style::default().fg(Color::Red)
                } else {
                    Style::default().fg(Color::White)
                };
                log_lines.push(Line::from(Span::styled(format!(" {}", entry), style)));
            }
            if self.fetch_logs.is_empty() {
                log_lines.push(Line::from(Span::styled(
                    " (no logs yet — press u to fetch data)",
                    Style::default().fg(Color::Yellow),
                )));
            }
            log_lines.push(Line::from(""));
            log_lines.push(Line::from(Span::styled(
                " [` / Esc] Close",
                Style::default().fg(Color::Cyan),
            )));

            f.render_widget(
                Paragraph::new(log_lines)
                    .style(Style::default().bg(Color::Black))
                    .wrap(ratatui::widgets::Wrap { trim: false }),
                area,
            );
            return;
        }

        if self.show_login_modal {
            self.draw_login_modal(f);
        }
    }
}
