use crossterm::event::{KeyCode, KeyEvent, KeyEventKind, KeyModifiers};

use crate::auth;
use crate::ui::academic::AcademicModel;
use crate::ui::course_info::CourseInfoModel;
use crate::ui::grades::GradesModel;
use crate::ui::schedule::ScheduleModel;
use crate::ui::settings::{Language, SettingsAction};
use crate::ui::submodel::SubModel;

use super::{App, AppState, LoginAction, LoginModel};

impl App {
    pub fn switch_tab(&mut self, target: AppState) {
        if self.state == AppState::Settings && target != AppState::Settings {
            self.settings_model.cancel_confirm();
        }
        self.state = target;
    }

    pub(crate) fn explore_semester_key(&self) -> String {
        self.schedule_model
            .selected_semester()
            .map(|s| s.to_string())
            .unwrap_or_else(crate::api::models::current_semester_key)
    }

    fn dispatch_explore_key(&mut self, key: KeyEvent) {
        self.explore_model.update(key, &self.cache);
        if self.explore_model.planned_changed {
            self.cache.planned_courses = self.explore_model.planned_courses.clone();
            let sem = self.explore_semester_key();
            self.cache.save_planned_courses(&sem);
            self.explore_model.planned_changed = false;
        }
        if let Some(course) = self.explore_model.pending_detail_course.take() {
            self.open_course_detail(course);
        }
    }

    pub fn handle_key(&mut self, key: KeyEvent) {
        if key.kind != KeyEventKind::Press {
            return;
        }

        if key.code == KeyCode::Char('c') && key.modifiers.contains(KeyModifiers::CONTROL) {
            self.should_quit = true;
            return;
        }

        if self.login_model.is_open {
            match self.login_model.handle_key(key) {
                LoginAction::Submit { .. } => {
                    self.status_msg = match self.cache.language {
                        Language::ZhTw => "登入中...".to_string(),
                        Language::EnUs => "Logging in...".to_string(),
                    };
                    self.trigger_login();
                }
                LoginAction::Close | LoginAction::None => {}
            }
            return;
        }

        if self.show_help {
            let max_scroll = super::help::max_help_scroll();
            match key.code {
                KeyCode::Up | KeyCode::Char('k' | 'K' | 'w' | 'W') => {
                    self.help_scroll = self.help_scroll.saturating_sub(1);
                }
                KeyCode::Down | KeyCode::Char('j' | 'J' | 's' | 'S') => {
                    self.help_scroll = self.help_scroll.saturating_add(1).min(max_scroll);
                }
                KeyCode::PageUp => {
                    self.help_scroll = self.help_scroll.saturating_sub(8);
                }
                KeyCode::PageDown => {
                    self.help_scroll = self.help_scroll.saturating_add(8).min(max_scroll);
                }
                KeyCode::Home | KeyCode::Char('g') => {
                    self.help_scroll = 0;
                }
                KeyCode::Char('?') | KeyCode::Esc | KeyCode::Enter | KeyCode::Char('q' | 'Q') => {
                    self.show_help = false;
                    self.help_scroll = 0;
                }
                _ => {}
            }
            return;
        }

        // Prevent hidden view mutations or duplicate triggers while the sync overlay is active.
        if self.is_fetching {
            match key.code {
                KeyCode::Char('?') => {
                    self.help_scroll = 0;
                    self.show_help = true;
                }
                KeyCode::Char('q' | 'Q') => {
                    self.should_quit = true;
                }
                _ => {}
            }
            return;
        }

        // When typing in an inline search box (e.g. Explore), never hijack keys for global actions.
        if self.state == AppState::Explore && self.explore_model.is_editing() {
            self.dispatch_explore_key(key);
            return;
        }

        match key.code {
            KeyCode::Char('?') => {
                self.help_scroll = 0;
                self.show_help = true;
            }
            KeyCode::Char('1') => self.switch_tab(AppState::Schedule),
            KeyCode::Char('2') => self.switch_tab(AppState::Grades),
            KeyCode::Char('3') => self.switch_tab(AppState::Academic),
            KeyCode::Char('4') => self.switch_tab(AppState::Calendar),
            KeyCode::Char('5') => self.switch_tab(AppState::Explore),
            KeyCode::Char('6') => self.switch_tab(AppState::Settings),
            KeyCode::Tab => {
                if self.state == AppState::CourseInfo {
                    self.course_info_model.update(key, &self.cache);
                } else {
                    self.switch_tab(self.state.next());
                }
            }
            KeyCode::BackTab => {
                if self.state == AppState::CourseInfo {
                    self.course_info_model.update(key, &self.cache);
                } else {
                    self.switch_tab(self.state.prev());
                }
            }
            KeyCode::Char('e' | 'E') if self.state == AppState::Schedule => {
                let sem_label = self.schedule_model.selected_semester().unwrap_or("current");
                match crate::ui::schedule::export::save_export_files(
                    &self.cache.schedule,
                    sem_label,
                    std::path::Path::new("."),
                ) {
                    Ok((ics_path, txt_path)) => {
                        self.status_msg = match self.cache.language {
                            Language::ZhTw => format!(
                                "課表已匯出: {} 及 {}",
                                ics_path.display(),
                                txt_path.display()
                            ),
                            Language::EnUs => format!(
                                "Schedule exported: {} and {}",
                                ics_path.display(),
                                txt_path.display()
                            ),
                        };
                    }
                    Err(e) => {
                        self.status_msg = match self.cache.language {
                            Language::ZhTw => format!("匯出失敗: {}", e),
                            Language::EnUs => format!("Export failed: {}", e),
                        };
                    }
                }
            }
            KeyCode::Char('q' | 'Q') => {
                self.should_quit = true;
            }
            KeyCode::Char('r' | 'u' | 'R' | 'U') => {
                if self.state == AppState::Explore {
                    let sem = self.explore_semester_key();
                    let mut triggered = false;
                    if !self.is_fetching_explore_courses {
                        self.is_fetching_explore_courses = true;
                        self.trigger_fetch_campus_courses(&sem);
                        triggered = true;
                    }
                    if !self.is_fetching_explore_withdrawal {
                        self.is_fetching_explore_withdrawal = true;
                        self.trigger_fetch_withdrawal_stats();
                        triggered = true;
                    }
                    if triggered {
                        self.status_msg = match self.cache.language {
                            Language::ZhTw => "正在同步全校開課資料與退選率...".to_string(),
                            Language::EnUs => {
                                "Syncing campus courses and withdrawal stats...".to_string()
                            }
                        };
                    }
                } else if self.login_model.student_id.is_empty()
                    || self.login_model.password.is_empty()
                {
                    self.login_model.open();
                } else {
                    self.status_msg = match self.cache.language {
                        Language::ZhTw => "更新中...".to_string(),
                        Language::EnUs => "Updating...".to_string(),
                    };
                    if self.state == AppState::CourseInfo
                        && !self.course_info_model.course.id.is_empty()
                    {
                        let id = self.course_info_model.course.id.clone();
                        self.cache.student_fetch_errors.remove(&id);
                        self.pending_student_fetch = Some(id);
                    }
                    self.trigger_login();
                }
            }
            KeyCode::Enter => match self.state {
                AppState::Schedule => {
                    if let Some(c) = self.schedule_model.get_selected_course(&self.cache) {
                        self.open_course_detail(c);
                    }
                }
                AppState::Grades => {
                    if let Some(g) = self.grades_model.get_selected_grade(&self.cache) {
                        let c = crate::api::models::Course {
                            name: g.name.clone(),
                            id: g.code.clone(),
                            credit: g.credits.clone(),
                            course_type: g.category_symbol.clone(),
                            ..Default::default()
                        };
                        self.open_course_detail(c);
                    }
                }
                AppState::Explore => {
                    self.dispatch_explore_key(key);
                }
                AppState::Settings => {
                    let action = self.settings_model.update(key);
                    self.handle_settings_action(action);
                }
                _ => {}
            },
            KeyCode::Esc => match self.state {
                AppState::CourseInfo => {
                    self.state = self.prev_state;
                }
                AppState::Settings => {
                    let action = self.settings_model.update(key);
                    self.handle_settings_action(action);
                }
                AppState::Explore => {
                    self.dispatch_explore_key(key);
                }
                _ => {}
            },
            KeyCode::Backspace if self.state == AppState::CourseInfo => {
                self.state = self.prev_state;
            }
            _ => match self.state {
                AppState::Schedule => {
                    let old_sem = self
                        .schedule_model
                        .selected_semester()
                        .map(|s| s.to_string());
                    self.schedule_model.update(key, &self.cache);
                    let new_sem = self
                        .schedule_model
                        .selected_semester()
                        .map(|s| s.to_string());
                    if old_sem != new_sem
                        && let Some(ref sem) = new_sem
                    {
                        self.switch_to_semester(sem);
                    }
                }
                AppState::Grades => self.grades_model.update(key, &self.cache),
                AppState::Academic => self.academic_model.update(key, &self.cache),
                AppState::Calendar => self.calendar_model.update(key),
                AppState::Explore => self.dispatch_explore_key(key),
                AppState::Settings => {
                    let action = self.settings_model.update(key);
                    self.handle_settings_action(action);
                }
                AppState::CourseInfo => self.course_info_model.update(key, &self.cache),
            },
        }
    }

    pub(crate) fn open_course_detail(&mut self, course: crate::api::models::Course) {
        if self.state != AppState::CourseInfo {
            self.prev_state = self.state;
        }
        if !course.id.is_empty() {
            if !self.cache.syllabuses.contains_key(&course.id) {
                let preferred_sem = self
                    .schedule_model
                    .selected_semester()
                    .map(|s| s.to_string());
                self.trigger_fetch_syllabus(&course.id, preferred_sem);
            }
            if !self.cache.course_students.contains_key(&course.id) {
                self.cache.student_fetch_errors.remove(&course.id);
                self.trigger_fetch_students(&course.id);
            }
        }
        self.course_info_model = CourseInfoModel::new(course);
        self.state = AppState::CourseInfo;
    }

    pub(crate) fn handle_settings_action(&mut self, action: SettingsAction) {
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

    pub(crate) fn reset_in_memory_state(&mut self) {
        self.login_model = LoginModel::new();
        self.schedule_model = ScheduleModel::new(&self.cache);
        self.grades_model = GradesModel::default();
        self.academic_model = AcademicModel::default();
        self.calendar_model.set_events(Vec::new());
        self.calendar_model.event_scroll = 0;
        self.explore_model = crate::ui::explore::ExploreModel::new(&self.cache);
        self.course_info_model = CourseInfoModel::default();
        self.settings_model.language = self.cache.language;
        self.settings_model.account_id = None;
        self.pending_student_fetch = None;
        self.status_msg = match self.cache.language {
            Language::ZhTw => "已清除本機資料".to_string(),
            Language::EnUs => "Cleared local data".to_string(),
        };
    }

    pub(crate) fn clear_local_data(&mut self) {
        self.cache.clear();
        #[cfg(test)]
        let skip_keyring = self.cache.skip_disk_save;
        #[cfg(not(test))]
        let skip_keyring = false;
        if !skip_keyring {
            let _ = auth::keyring::clear_credentials();
        }
        self.reset_in_memory_state();
    }

    pub fn switch_to_semester(&mut self, sem: &str) {
        if let Some(courses) = self.cache.past_schedules.get(sem) {
            self.cache.schedule = courses.clone();
            self.schedule_model.select_current_or_upcoming(&self.cache);
            self.schedule_model.cursor_initialized = true;
            self.status_msg = match self.cache.language {
                Language::ZhTw => format!("已切換至 {} 學期課表 (快取)", sem),
                Language::EnUs => format!("Switched to {} schedule (cached)", sem),
            };
        } else {
            self.status_msg = match self.cache.language {
                Language::ZhTw => format!("正在下載 {} 學期課表...", sem),
                Language::EnUs => format!("Downloading schedule for {}...", sem),
            };
            self.trigger_fetch_past_schedule(sem);
        }
    }
}
