pub mod cache;
pub mod login;
pub mod messages;
pub mod render;

pub use cache::LocalCache;
pub use login::{LoginAction, LoginModel};
pub use messages::Message;

use crate::api::Client;
use crate::auth;
use anyhow::Result;
use chrono::Local;
use crossterm::event::{Event, EventStream, KeyCode, KeyEvent, KeyEventKind};
use futures::StreamExt;
use crate::ui::submodel::SubModel;
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};

use crate::ui::academic::AcademicModel;
use crate::ui::calendar::CalendarModel;
use crate::ui::course_info::CourseInfoModel;
use crate::ui::grades::GradesModel;
use crate::ui::schedule::ScheduleModel;
use crate::ui::settings::{Language, SettingsAction, SettingsModel};

#[derive(PartialEq)]
pub enum AppState {
    Schedule,
    Grades,
    Academic,
    Calendar,
    Settings,
    CourseInfo,
}

pub struct App {
    pub client: Arc<Mutex<Client>>,
    pub state: AppState,
    pub status_msg: String,

    pub login_model: LoginModel,

    pub is_fetching: bool,
    pub fetch_logs: Vec<String>,

    pub cache: LocalCache,
    pub schedule_model: ScheduleModel,
    pub grades_model: GradesModel,
    pub academic_model: AcademicModel,
    pub calendar_model: CalendarModel,
    pub settings_model: SettingsModel,
    pub course_info_model: CourseInfoModel,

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
        let calendar_model = CalendarModel::new(cache.calendar_events.clone());
        let settings_model = SettingsModel::new(cache.language);

        let mut login_model = LoginModel::new();
        if let Ok((id, pass)) = auth::keyring::get_credentials()
            && !id.is_empty() {
                login_model.set_credentials(id, pass);
            }

        let app = App {
            client: Arc::new(Mutex::new(client)),
            state: AppState::Schedule,
            status_msg: "Ready".to_string(),
            login_model,
            is_fetching: false,
            fetch_logs: Vec::new(),
            cache,
            schedule_model,
            grades_model: GradesModel::default(),
            academic_model: AcademicModel::default(),
            calendar_model,
            settings_model,
            course_info_model: CourseInfoModel::default(),
            tx,
            rx,
            should_quit: false,
        };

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

        if self.login_model.is_open {
            match self.login_model.handle_key(key) {
                LoginAction::Submit { .. } => {
                    self.status_msg = "Logging in...".to_string();
                    self.trigger_login();
                }
                LoginAction::Close | LoginAction::None => {}
            }
            return;
        }

        match key.code {
                KeyCode::Tab => {
                    if self.state == AppState::CourseInfo {
                        self.course_info_model.update(key, &self.cache);
                    } else {
                        self.state = match self.state {
                            AppState::Schedule => AppState::Grades,
                            AppState::Grades => AppState::Academic,
                            AppState::Academic => AppState::Calendar,
                            AppState::Calendar => AppState::Settings,
                            AppState::Settings => AppState::Schedule,
                            _ => AppState::Schedule,
                        };
                    }
                }
                KeyCode::BackTab => {
                    if self.state == AppState::CourseInfo {
                        self.course_info_model.update(key, &self.cache);
                    } else {
                        self.state = match self.state {
                            AppState::Schedule => AppState::Settings,
                            AppState::Settings => AppState::Calendar,
                            AppState::Calendar => AppState::Academic,
                            AppState::Academic => AppState::Grades,
                            AppState::Grades => AppState::Schedule,
                            _ => AppState::Schedule,
                        };
                    }
                }
                KeyCode::Char('e' | 'E') if self.state == AppState::Schedule => {
                    let sem_label = self.schedule_model.selected_semester().unwrap_or("current");
                    match crate::ui::schedule::export::save_export_files(&self.cache.schedule, sem_label, std::path::Path::new(".")) {
                        Ok((ics_path, txt_path)) => {
                            self.status_msg = format!("課表已匯出: {} 及 {}", ics_path.display(), txt_path.display());
                        }
                        Err(e) => {
                            self.status_msg = format!("匯出失敗: {}", e);
                        }
                    }
                }
                KeyCode::Char('q') | KeyCode::Char('Q') => {
                    self.should_quit = true;
                }
                KeyCode::Char('d') | KeyCode::Char('D') => {
                    self.clear_local_data();
                }
                KeyCode::Char('r') | KeyCode::Char('u') | KeyCode::Char('R') | KeyCode::Char('U') => {
                    if !self.is_fetching {
                        if self.login_model.student_id.is_empty() || self.login_model.password.is_empty() {
                            self.login_model.open();
                        } else {
                            self.status_msg = "更新中...".to_string();
                            self.trigger_login();
                        }
                    }
                }
                KeyCode::Enter => {
                    if self.state == AppState::Schedule {
                        if let Some(c) = self.schedule_model.get_selected_course(&self.cache) {
                            if !c.id.is_empty() {
                                if !self.cache.syllabuses.contains_key(&c.id) {
                                    self.trigger_fetch_syllabus(&c.id);
                                }
                                if !self.cache.course_students.contains_key(&c.id) {
                                    self.trigger_fetch_students(&c.id);
                                }
                            }
                            self.course_info_model = CourseInfoModel::new(c);
                            self.state = AppState::CourseInfo;
                        }
                    } else if self.state == AppState::Grades
                        && let Some(g) = self.grades_model.get_selected_grade(&self.cache) {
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
                            if !g.code.is_empty() {
                                if !self.cache.syllabuses.contains_key(&g.code) {
                                    self.trigger_fetch_syllabus(&g.code);
                                }
                                if !self.cache.course_students.contains_key(&g.code) {
                                    self.trigger_fetch_students(&g.code);
                                }
                            }
                            self.course_info_model = CourseInfoModel::new(c);
                            self.state = AppState::CourseInfo;
                        } else if self.state == AppState::Settings {
                            let action = self.settings_model.update(key);
                            self.handle_settings_action(action);
                        }
                }
                KeyCode::Esc => {
                    if self.state == AppState::CourseInfo {
                        self.state = AppState::Schedule;
                    }
                }
                _ => {
                    match self.state {
                        AppState::Schedule => {
                            let old_sem = self.schedule_model.selected_semester().map(|s| s.to_string());
                            self.schedule_model.update(key, &self.cache);
                            let new_sem = self.schedule_model.selected_semester().map(|s| s.to_string());
                            if old_sem != new_sem
                                && let Some(ref sem) = new_sem
                            {
                                self.switch_to_semester(sem);
                            }
                        }
                        AppState::Grades => self.grades_model.update(key, &self.cache),
                        AppState::Academic => self.academic_model.update(key, &self.cache),
                        AppState::Calendar => self.calendar_model.update(key),
                        AppState::Settings => {
                            let action = self.settings_model.update(key);
                            self.handle_settings_action(action);
                        }
                        AppState::CourseInfo => self.course_info_model.update(key, &self.cache),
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
            if self.login_model.student_id.is_empty() || self.login_model.password.is_empty() {
                self.login_model.open();
                self.status_msg = "請先登入以取得初始資料".to_string();
            } else {
                self.status_msg = "自動更新中...".to_string();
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
                            self.login_model.close();
                            self.status_msg = "資料同步中...".to_string();
                            self.trigger_fetch();
                        }
                        Message::LoginFailed(err_str) => {
                            self.is_fetching = false;
                            self.login_model.error = Some(err_str);
                            self.status_msg = "登入失敗".to_string();
                        }
                        Message::FetchScheduleSuccess(data) => {
                            self.cache.schedule = data;
                            self.schedule_model.select_current_or_upcoming(&self.cache);
                            self.schedule_model.cursor_initialized = true;
                            self.cache.save_current_schedule();
                            self.update_last_updated();
                        }
                        Message::FetchSemesterListSuccess(sems) => {
                            let sem_strings: Vec<String> = sems.iter().map(|s| s.to_key()).collect();
                            if !sem_strings.is_empty() {
                                self.cache.available_semesters = sem_strings.clone();
                                self.schedule_model.set_semesters(sem_strings);
                                self.cache.save_json();
                            }
                        }
                        Message::FetchPastScheduleSuccess(sem, courses) => {
                            self.cache.past_schedules.insert(sem.clone(), courses.clone());
                            self.cache.save_past_schedule(&sem);
                            if self.schedule_model.selected_semester() == Some(&sem) {
                                self.cache.schedule = courses;
                                self.schedule_model.select_current_or_upcoming(&self.cache);
                                self.schedule_model.cursor_initialized = true;
                            }
                            self.status_msg = format!("{} 學期課表下載完成", sem);
                        }
                        Message::FetchCalendarSuccess(events) => {
                            self.cache.calendar_events = events.clone();
                            self.calendar_model.set_events(events);
                            self.cache.save_calendar();
                        }
                        Message::FetchGradesSuccess(data) => {
                            self.cache.grades = data;
                            self.cache.save_grades();
                            self.update_last_updated();
                        }
                        Message::FetchStudentInfoSuccess(info) => {
                            self.cache.student_info = Some(info);
                            self.cache.save_student_info();
                        }
                        Message::FetchSyllabusSuccess(id, data) => {
                            self.cache.syllabuses.insert(id.clone(), data);
                            self.cache.save_syllabus(&id);
                        }
                        Message::FetchStudentsSuccess(id, data) => {
                            self.cache.course_students.insert(id.clone(), data);
                            self.cache.save_students(&id);
                        }
                        Message::Error(err) => {
                            self.status_msg = format!("錯誤: {}", err);
                            self.fetch_logs.push(format!("Error: {}", err));
                        }
                        Message::Log(log) => {
                            self.fetch_logs.push(log);
                        }
                        Message::FetchComplete => {
                            self.is_fetching = false;
                            self.status_msg = "更新完成".to_string();
                        }
                    }
                }
            }
        }
    }

    fn handle_settings_action(&mut self, action: SettingsAction) {
        match action {
            SettingsAction::LanguageChanged(lang) => {
                self.cache.language = lang;
                self.cache.save_meta();
                self.status_msg = match lang {
                    Language::ZhTw => "語言已切換為: 繁體中文".to_string(),
                    Language::EnUs => "Language switched to: English".to_string(),
                };
            }
            SettingsAction::ClearData => {
                self.clear_local_data();
            }
            SettingsAction::None => {}
        }
    }

    fn clear_local_data(&mut self) {
        self.cache.clear();
        self.login_model = LoginModel::new();
        let _ = auth::keyring::clear_credentials();
        self.schedule_model.cursor = (0, 0);
        self.schedule_model.cursor_initialized = false;
        self.settings_model.language = self.cache.language;
        self.status_msg = match self.cache.language {
            Language::ZhTw => "已清除本機資料".to_string(),
            Language::EnUs => "Cleared local data".to_string(),
        };
    }

    fn update_last_updated(&mut self) {
        let now = Local::now();
        self.cache.last_updated = now.format("%Y-%m-%d %H:%M").to_string();
        self.cache.save_meta();
    }

    pub fn switch_to_semester(&mut self, sem: &str) {
        if let Some(courses) = self.cache.past_schedules.get(sem) {
            self.cache.schedule = courses.clone();
            self.schedule_model.select_current_or_upcoming(&self.cache);
            self.schedule_model.cursor_initialized = true;
            self.status_msg = format!("已切換至 {} 學期課表 (快取)", sem);
        } else {
            self.status_msg = format!("正在下載 {} 學期課表...", sem);
            self.trigger_fetch_past_schedule(sem);
        }
    }
}
