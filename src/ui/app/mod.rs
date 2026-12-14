pub mod cache;
pub mod events;
pub mod fetching;
mod handler;
pub mod help;
pub mod login;
pub mod messages;
pub mod render;

#[cfg(test)]
mod tests;

pub use cache::LocalCache;
pub use fetching::{FetchStepId, FetchTracker};
pub use login::{LoginAction, LoginModel};
pub use messages::Message;

use crate::api::Client;
use crate::auth;
use anyhow::Result;
use crossterm::event::{Event, EventStream};
use futures::StreamExt;
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};

use crate::ui::academic::AcademicModel;
use crate::ui::calendar::CalendarModel;
use crate::ui::course_info::CourseInfoModel;
use crate::ui::grades::GradesModel;
use crate::ui::schedule::ScheduleModel;
use crate::ui::settings::{Language, SettingsModel};

#[derive(PartialEq, Clone, Copy, Debug)]
pub enum AppState {
    Schedule,
    Grades,
    Academic,
    Calendar,
    Explore,
    Settings,
    CourseInfo,
}

impl AppState {
    pub fn next(self) -> Self {
        match self {
            AppState::Schedule => AppState::Grades,
            AppState::Grades => AppState::Academic,
            AppState::Academic => AppState::Calendar,
            AppState::Calendar => AppState::Explore,
            AppState::Explore => AppState::Settings,
            AppState::Settings | AppState::CourseInfo => AppState::Schedule,
        }
    }

    pub fn prev(self) -> Self {
        match self {
            AppState::Schedule => AppState::Settings,
            AppState::Settings => AppState::Explore,
            AppState::Explore => AppState::Calendar,
            AppState::Calendar => AppState::Academic,
            AppState::Academic => AppState::Grades,
            AppState::Grades | AppState::CourseInfo => AppState::Schedule,
        }
    }
}

pub struct App {
    pub client: Arc<Mutex<Client>>,
    pub state: AppState,
    pub prev_state: AppState,
    pub show_help: bool,
    pub help_scroll: u16,
    pub status_msg: String,

    pub login_model: LoginModel,

    pub is_fetching: bool,
    pub is_fetching_explore_courses: bool,
    pub is_fetching_explore_withdrawal: bool,
    pub pending_student_fetch: Option<String>,
    pub fetch_tracker: FetchTracker,

    pub cache: LocalCache,
    pub schedule_model: ScheduleModel,
    pub grades_model: GradesModel,
    pub academic_model: AcademicModel,
    pub calendar_model: CalendarModel,
    pub explore_model: crate::ui::explore::ExploreModel,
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
        let mut settings_model = SettingsModel::new(cache.language);

        let mut login_model = LoginModel::new();
        if let Ok((id, pass)) = auth::keyring::get_credentials()
            && !id.is_empty()
        {
            settings_model.account_id = Some(id.clone());
            login_model.set_credentials(id, pass);
        }

        let explore_model = crate::ui::explore::ExploreModel::new(&cache);
        let status_msg = match cache.language {
            Language::ZhTw => "就緒".to_string(),
            Language::EnUs => "Ready".to_string(),
        };

        Ok(App {
            client: Arc::new(Mutex::new(client)),
            state: AppState::Schedule,
            prev_state: AppState::Schedule,
            show_help: false,
            help_scroll: 0,
            status_msg,
            login_model,
            is_fetching: false,
            is_fetching_explore_courses: false,
            is_fetching_explore_withdrawal: false,
            pending_student_fetch: None,
            fetch_tracker: FetchTracker::new(),
            cache,
            schedule_model,
            grades_model: GradesModel::default(),
            academic_model: AcademicModel::default(),
            calendar_model,
            explore_model,
            settings_model,
            course_info_model: CourseInfoModel::default(),
            tx,
            rx,
            should_quit: false,
        })
    }

    #[cfg(test)]
    pub(crate) fn new_for_test(mut cache: LocalCache) -> Self {
        cache.skip_disk_save = true;
        let (tx, rx) = mpsc::unbounded_channel();
        let client = Client::new().expect("client init");
        let schedule_model = ScheduleModel::new(&cache);
        let calendar_model = CalendarModel::new(cache.calendar_events.clone());
        let settings_model = SettingsModel::new(cache.language);
        let explore_model = crate::ui::explore::ExploreModel::new(&cache);

        App {
            client: Arc::new(Mutex::new(client)),
            state: AppState::Schedule,
            prev_state: AppState::Schedule,
            show_help: false,
            help_scroll: 0,
            status_msg: "Ready".to_string(),
            login_model: LoginModel::new(),
            is_fetching: false,
            is_fetching_explore_courses: false,
            is_fetching_explore_withdrawal: false,
            pending_student_fetch: None,
            fetch_tracker: FetchTracker::new(),
            cache,
            schedule_model,
            grades_model: GradesModel::default(),
            academic_model: AcademicModel::default(),
            calendar_model,
            explore_model,
            settings_model,
            course_info_model: CourseInfoModel::default(),
            tx,
            rx,
            should_quit: false,
        }
    }

    pub async fn run(
        &mut self,
        terminal: &mut ratatui::Terminal<ratatui::backend::CrosstermBackend<std::io::Stdout>>,
    ) -> Result<()> {
        let mut reader = EventStream::new();
        let mut tick_interval = tokio::time::interval(std::time::Duration::from_millis(200));
        tick_interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);

        if self.cache.last_updated == "Never" {
            if self.login_model.student_id.is_empty() || self.login_model.password.is_empty() {
                self.login_model.open();
                self.status_msg = match self.cache.language {
                    Language::ZhTw => "請先登入以取得初始資料".to_string(),
                    Language::EnUs => "Please log in to fetch initial data".to_string(),
                };
            } else {
                self.status_msg = match self.cache.language {
                    Language::ZhTw => "自動更新中...".to_string(),
                    Language::EnUs => "Auto-updating...".to_string(),
                };
                self.trigger_login();
            }
        }

        loop {
            if self.should_quit {
                return Ok(());
            }

            terminal.draw(|f| self.draw(f))?;

            tokio::select! {
                _ = tick_interval.tick(), if self.is_fetching => {
                    self.fetch_tracker.tick();
                }
                Some(Ok(event)) = reader.next() => {
                    if let Event::Key(key) = event {
                        self.handle_key(key);
                    }
                }
                Some(msg) = self.rx.recv() => {
                    self.handle_message(msg);
                }
            }
        }
    }
}
