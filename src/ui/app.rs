use crate::api::Client;
use crate::auth;
use anyhow::Result;
use chrono::Local;
use crossterm::event::{Event, EventStream, KeyCode, KeyEvent, KeyEventKind};
use futures::StreamExt;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Clear, Paragraph},
};
use serde::{Deserialize, Serialize};
use std::fs;
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};

use crate::ui::course_info::CourseInfoModel;
use crate::ui::grades::GradesModel;
use crate::ui::schedule::ScheduleModel;
use crate::ui::settings::SettingsModel;

#[derive(Serialize, Deserialize, Default)]
pub struct LocalCache {
    pub schedule: Vec<crate::api::models::Course>,
    pub grades: Vec<crate::api::models::SemesterGrades>,
    pub last_updated: String,
}

impl LocalCache {
    pub fn load() -> Self {
        if let Ok(data) = fs::read_to_string("cache.json") {
            if let Ok(cache) = serde_json::from_str(&data) {
                return cache;
            }
        }
        Self {
            schedule: Vec::new(),
            grades: Vec::new(),
            last_updated: "Never".to_string(),
        }
    }

    pub fn save(&self) {
        if let Ok(data) = serde_json::to_string_pretty(self) {
            let _ = fs::write("cache.json", data);
        }
    }

    pub fn clear(&mut self) {
        self.schedule = Vec::new();
        self.grades = Vec::new();
        self.last_updated = "Never".to_string();
        let _ = fs::remove_file("cache.json");
    }
}

#[derive(PartialEq)]
pub enum AppState {
    Schedule,
    Grades,
    Settings,
    CourseInfo(crate::api::models::Course),
}

pub enum Message {
    LoginSuccess,
    LoginFailed(String),
    FetchScheduleSuccess(Vec<crate::api::models::Course>),
    FetchGradesSuccess(Vec<crate::api::models::SemesterGrades>),
    Error(String),
    Log(String),
    FetchComplete,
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

    pub cache: LocalCache,
    pub schedule_model: ScheduleModel,
    pub grades_model: GradesModel,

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
            cache,
            schedule_model,
            grades_model: GradesModel::default(),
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
            match key.code {
                KeyCode::Enter => {
                    if !self.focus_pass {
                        self.focus_pass = true;
                    } else {
                        self.status_msg = "Logging in...".to_string();
                        self.trigger_login();
                    }
                }
                KeyCode::Backspace => {
                    self.login_error = None;
                    if self.focus_pass {
                        if self.password.is_empty() {
                            self.focus_pass = false;
                        } else {
                            self.password.pop();
                        }
                    } else {
                        self.student_id.pop();
                    }
                }
                KeyCode::Char(c) => {
                    self.login_error = None;
                    if self.focus_pass {
                        self.password.push(c);
                    } else {
                        self.student_id.push(c);
                    }
                }
                _ => {}
            }
        } else {
            match key.code {
                KeyCode::Tab => {
                    if self.state == AppState::Schedule {
                        self.state = AppState::Grades;
                    } else if self.state == AppState::Grades {
                        self.state = AppState::Settings;
                    } else {
                        self.state = AppState::Schedule;
                    }
                }
                KeyCode::Char('q') | KeyCode::Char('Q') => {
                    self.should_quit = true;
                }
                KeyCode::Char('d') | KeyCode::Char('D') if self.state == AppState::Settings => {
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
                KeyCode::Down
                | KeyCode::Char('j')
                | KeyCode::Char('J')
                | KeyCode::Char('s')
                | KeyCode::Char('S') => {
                    use crate::ui::submodel::SubModel;
                    if self.state == AppState::Schedule {
                        self.schedule_model.update(key, &self.cache);
                    } else if self.state == AppState::Grades {
                        self.grades_model.update(key, &self.cache);
                    }
                }
                KeyCode::Up
                | KeyCode::Char('k')
                | KeyCode::Char('K')
                | KeyCode::Char('w')
                | KeyCode::Char('W') => {
                    use crate::ui::submodel::SubModel;
                    if self.state == AppState::Schedule {
                        self.schedule_model.update(key, &self.cache);
                    } else if self.state == AppState::Grades {
                        self.grades_model.update(key, &self.cache);
                    }
                }
                KeyCode::Left
                | KeyCode::Char('h')
                | KeyCode::Char('H')
                | KeyCode::Char('a')
                | KeyCode::Char('A') => {
                    use crate::ui::submodel::SubModel;
                    if self.state == AppState::Schedule {
                        self.schedule_model.update(key, &self.cache);
                    }
                }
                KeyCode::Right
                | KeyCode::Char('l')
                | KeyCode::Char('L')
                | KeyCode::Char('d')
                | KeyCode::Char('D') => {
                    use crate::ui::submodel::SubModel;
                    if self.state == AppState::Schedule {
                        self.schedule_model.update(key, &self.cache);
                    }
                }
                KeyCode::Enter => {
                    if self.state == AppState::Schedule {
                        if let Some(c) = self.schedule_model.get_selected_course(&self.cache) {
                            self.state = AppState::CourseInfo(c);
                        }
                    }
                }
                KeyCode::Esc => {
                    if let AppState::CourseInfo(_) = self.state {
                        self.state = AppState::Schedule;
                    }
                }
                _ => {}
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

    fn trigger_login(&mut self) {
        self.is_fetching = true;
        self.login_error = None;
        self.fetch_logs.clear();
        let _ = self
            .tx
            .send(Message::Log("Initiating NTUT portal login...".to_string()));

        let client = self.client.clone();
        let student_id = self.student_id.clone();
        let password = self.password.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            let mut c = client.lock().await;
            match c.login(&student_id, &password).await {
                Ok(_) => {
                    let _ = auth::keyring::save_credentials(&student_id, &password);
                    let _ = tx.send(Message::Log("Login successful.".to_string()));
                    let _ = tx.send(Message::LoginSuccess);
                }
                Err(e) => {
                    let err_str = e.to_string();
                    let _ = tx.send(Message::LoginFailed(err_str.clone()));
                    let _ = tx.send(Message::Error(err_str));
                }
            }
        });
    }

    fn trigger_fetch(&self) {
        let client = self.client.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log("Fetching schedule data...".to_string()));
            let schedule_res = {
                let c = client.lock().await;
                c.fetch_schedule().await
            };

            match schedule_res {
                Ok(data) => {
                    let _ = tx.send(Message::Log("Schedule fetched successfully.".to_string()));
                    let _ = tx.send(Message::FetchScheduleSuccess(data));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("Schedule error: {}", e)));
                }
            }

            let _ = tx.send(Message::Log("Fetching grades data...".to_string()));
            let grades_res = {
                let c = client.lock().await;
                c.fetch_grades().await
            };

            match grades_res {
                Ok(data) => {
                    let _ = tx.send(Message::Log("Grades fetched successfully.".to_string()));
                    let _ = tx.send(Message::FetchGradesSuccess(data));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("Grades error: {}", e)));
                }
            }

            let _ = tx.send(Message::FetchComplete);
        });
    }

    fn draw(&mut self, f: &mut Frame) {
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

        let (sched_style, grade_style, set_style) = match self.state {
            AppState::Schedule | AppState::CourseInfo(_) => {
                (active_style, inactive_style, inactive_style)
            }
            AppState::Grades => (inactive_style, active_style, inactive_style),
            AppState::Settings => (inactive_style, inactive_style, active_style),
        };

        let tabs = Line::from(vec![
            Span::raw("[ "),
            Span::styled(" Schedule ", sched_style),
            Span::raw(" | "),
            Span::styled(" Grades ", grade_style),
            Span::raw(" | "),
            Span::styled(" Settings ", set_style),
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
                    use crate::ui::submodel::SubModel;
                    self.schedule_model.draw(f, chunks[1], &self.cache);
                }
                AppState::CourseInfo(ref c) => {
                    CourseInfoModel::draw(f, chunks[1], c);
                }
                AppState::Grades => {
                    use crate::ui::submodel::SubModel;
                    self.grades_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Settings => {
                    SettingsModel::draw(f, chunks[1]);
                }
            }
        }

        let footer_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(50), Constraint::Percentage(50)])
            .split(chunks[2]);

        let status = Line::from(format!(" Status: {}", self.status_msg));
        f.render_widget(Paragraph::new(status).style(status_style), footer_chunks[0]);

        let hints_text = if self.state == AppState::Settings {
            "[Tab] Switch  [d] Delete Data  [q] Quit "
        } else {
            "[Tab] Switch  [u] Update  [q] Quit "
        };
        let hints = Line::from(hints_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(Paragraph::new(hints).style(status_style), footer_chunks[1]);

        if self.show_login_modal {
            let modal_height = if self.login_error.is_some() { 8 } else { 5 };
            let area = centered_rect(50, modal_height, f.area());
            f.render_widget(Clear, area);

            let id_prefix = if !self.focus_pass { "> " } else { "  " };
            let pass_prefix = if self.focus_pass { "> " } else { "  " };

            let id_display = format!("{:<15}", self.student_id);
            let pass_hidden = "*".repeat(self.password.len());
            let pass_display = format!("{:<15}", pass_hidden);

            let mut text = vec![
                Line::from(Span::styled(
                    "NTUT LOGIN",
                    Style::default().add_modifier(Modifier::BOLD),
                )),
                Line::from(""),
                Line::from(format!("{}ID: [{}]", id_prefix, id_display)),
                Line::from(format!("{}PW: [{}]", pass_prefix, pass_display)),
            ];

            if let Some(err) = &self.login_error {
                text.push(Line::from(""));
                text.push(Line::from(Span::styled(
                    err.clone(),
                    Style::default().fg(Color::Red),
                )));
            }

            f.render_widget(
                Paragraph::new(text)
                    .alignment(ratatui::layout::Alignment::Center)
                    .wrap(ratatui::widgets::Wrap { trim: true }),
                area,
            );
        }
    }
}

fn centered_rect(width: u16, height: u16, r: Rect) -> Rect {
    let popup_layout = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(r.height.saturating_sub(height) / 2),
            Constraint::Length(height),
            Constraint::Min(0),
        ])
        .split(r);

    Layout::default()
        .direction(Direction::Horizontal)
        .constraints([
            Constraint::Length(r.width.saturating_sub(width) / 2),
            Constraint::Length(width),
            Constraint::Min(0),
        ])
        .split(popup_layout[1])[1]
}
