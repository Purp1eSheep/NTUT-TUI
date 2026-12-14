use chrono::Local;

use crate::ui::settings::Language;

use super::{App, AppState, FetchStepId, Message};

impl App {
    pub(crate) fn handle_message(&mut self, msg: Message) {
        match msg {
            Message::FetchStepStart(step_id) => {
                self.fetch_tracker.start_step(step_id);
                let percent = self.fetch_tracker.progress_percent();
                let desc = self
                    .fetch_tracker
                    .current_step_description(self.cache.language);
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("同步中 ({}%): {}", percent, desc),
                    Language::EnUs => format!("Syncing ({}%): {}", percent, desc),
                };
            }
            Message::LoginSuccess => {
                self.login_model.close();
                if !self.login_model.student_id.is_empty() {
                    self.settings_model.account_id = Some(self.login_model.student_id.clone());
                }
                self.fetch_tracker.complete_step(
                    FetchStepId::Login,
                    match self.cache.language {
                        Language::ZhTw => "登入成功",
                        Language::EnUs => "Login successful",
                    },
                );
                let percent = self.fetch_tracker.progress_percent();
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("同步中 ({}%): 資料抓取準備中...", percent),
                    Language::EnUs => format!("Syncing ({}%): Preparing data fetch...", percent),
                };
                self.trigger_fetch();
                if let Some(course_id) = self.pending_student_fetch.take() {
                    self.trigger_fetch_students(&course_id);
                }
            }
            Message::LoginFailed(err_str) => {
                self.is_fetching = false;
                self.pending_student_fetch = None;
                self.fetch_tracker.fail_step(FetchStepId::Login, &err_str);
                self.login_model.error = Some(err_str);
                self.status_msg = match self.cache.language {
                    Language::ZhTw => "登入失敗".to_string(),
                    Language::EnUs => "Login failed".to_string(),
                };
            }
            Message::FetchScheduleSuccess(fetched) => {
                let prev_selected = self
                    .schedule_model
                    .selected_semester()
                    .map(|s| s.to_string());

                let mut summary_parts_zh = Vec::new();
                let mut summary_parts_en = Vec::new();
                for (sem_key, courses) in fetched {
                    summary_parts_zh.push(format!("{} ({}門)", sem_key, courses.len()));
                    summary_parts_en.push(format!("{} ({})", sem_key, courses.len()));
                    self.cache.past_schedules.insert(sem_key.clone(), courses);
                    self.cache.save_past_schedule(&sem_key);
                    if !self.cache.available_semesters.contains(&sem_key) {
                        self.cache.available_semesters.push(sem_key);
                    }
                }

                crate::api::models::sort_semester_keys_desc(&mut self.cache.available_semesters);
                self.cache.save_available_semesters();
                self.schedule_model
                    .set_semesters(self.cache.available_semesters.clone());

                let cur_key = crate::api::models::current_semester_key();
                let chosen = if let Some(ref prev) = prev_selected
                    && self.cache.available_semesters.contains(prev)
                    && self.cache.past_schedules.contains_key(prev)
                {
                    Some(prev.clone())
                } else if self.cache.past_schedules.contains_key(&cur_key) {
                    Some(cur_key)
                } else {
                    self.cache
                        .available_semesters
                        .iter()
                        .find(|s| self.cache.past_schedules.contains_key(*s))
                        .cloned()
                };

                if let Some(ref sel) = chosen {
                    self.schedule_model.select_semester(sel);
                    if let Some(courses) = self.cache.past_schedules.get(sel) {
                        self.cache.schedule = courses.clone();
                    }
                } else {
                    self.schedule_model.selected_semester_idx = 0;
                }

                self.schedule_model.select_current_or_upcoming(&self.cache);
                self.schedule_model.cursor_initialized = true;
                self.update_last_updated();

                let summary_zh = if summary_parts_zh.is_empty() {
                    "排名/GPA 已更新".to_string()
                } else {
                    summary_parts_zh.join("、")
                };
                let summary_en = if summary_parts_en.is_empty() {
                    "Rank/GPA updated".to_string()
                } else {
                    summary_parts_en.join(", ")
                };

                self.fetch_tracker.complete_step(
                    FetchStepId::Schedule,
                    match self.cache.language {
                        Language::ZhTw => summary_zh,
                        Language::EnUs => summary_en,
                    },
                );
                let percent = self.fetch_tracker.progress_percent();
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("同步中 ({}%): 課表已更新", percent),
                    Language::EnUs => format!("Syncing ({}%): Schedule updated", percent),
                };
            }
            Message::FetchSemesterListSuccess(sems) => {
                let prev_selected = self
                    .schedule_model
                    .selected_semester()
                    .map(|s| s.to_string());
                let mut merged: Vec<String> = sems.iter().map(|s| s.to_key()).collect();
                merged.extend(self.cache.past_schedules.keys().cloned());
                crate::api::models::sort_semester_keys_desc(&mut merged);

                let count = sems.len();
                if !merged.is_empty() {
                    self.cache.available_semesters = merged.clone();
                    self.cache.save_available_semesters();
                    self.schedule_model.set_semesters(merged);

                    let cur_key = crate::api::models::current_semester_key();
                    let restored = prev_selected
                        .as_deref()
                        .is_some_and(|prev| self.schedule_model.select_semester(prev));
                    if !restored && !self.schedule_model.select_semester(&cur_key) {
                        self.schedule_model.selected_semester_idx = 0;
                    }

                    if let Some(sel) = self
                        .schedule_model
                        .selected_semester()
                        .map(|s| s.to_string())
                        && let Some(courses) = self.cache.past_schedules.get(&sel)
                    {
                        self.cache.schedule = courses.clone();
                        self.schedule_model.select_current_or_upcoming(&self.cache);
                        self.schedule_model.cursor_initialized = true;
                    }
                }
                self.fetch_tracker.complete_step(
                    FetchStepId::Semesters,
                    match self.cache.language {
                        Language::ZhTw => format!("共 {} 個學期", count),
                        Language::EnUs => format!("{} semesters", count),
                    },
                );
            }
            Message::FetchPastScheduleSuccess(sem, courses) => {
                let count = courses.len();
                self.cache
                    .past_schedules
                    .insert(sem.clone(), courses.clone());
                self.cache.save_past_schedule(&sem);
                if self.schedule_model.selected_semester() == Some(&sem) {
                    self.cache.schedule = courses;
                    self.schedule_model.select_current_or_upcoming(&self.cache);
                    self.schedule_model.cursor_initialized = true;
                }
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("{} 學期課表下載完成 (共 {} 門課程)", sem, count),
                    Language::EnUs => {
                        format!("Schedule for {} downloaded ({} courses)", sem, count)
                    }
                };
            }
            Message::FetchCalendarSuccess(events) => {
                let count = events.len();
                self.cache.calendar_events = events.clone();
                self.calendar_model.set_events(events);
                self.cache.save_calendar();
                self.fetch_tracker.complete_step(
                    FetchStepId::Calendar,
                    match self.cache.language {
                        Language::ZhTw => format!("共 {} 筆活動", count),
                        Language::EnUs => format!("{} events", count),
                    },
                );
            }
            Message::FetchCalendarFailed(err) => {
                self.fetch_tracker.fail_step(FetchStepId::Calendar, &err);
                self.fetch_tracker.log(format!("Calendar error: {}", err));
            }
            Message::FetchGradesSuccess(data) => {
                let count = data.len();
                self.cache.grades = data;
                self.cache.save_grades();
                self.update_last_updated();
                self.fetch_tracker.complete_step(
                    FetchStepId::Grades,
                    match self.cache.language {
                        Language::ZhTw => format!("共 {} 個學期成績", count),
                        Language::EnUs => format!("{} semesters", count),
                    },
                );
                let percent = self.fetch_tracker.progress_percent();
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("同步中 ({}%): 成績已更新", percent),
                    Language::EnUs => format!("Syncing ({}%): Grades updated", percent),
                };
            }
            Message::FetchStudentInfoSuccess(info) => {
                self.cache.student_info = Some(info);
                self.cache.save_student_info();
            }
            Message::FetchSyllabusSuccess(id, data) => {
                let count = data.len();
                self.cache.syllabuses.insert(id.clone(), data);
                self.cache.save_syllabus(&id);
                if self.state == AppState::CourseInfo && self.course_info_model.course.id == id {
                    self.status_msg = match self.cache.language {
                        Language::ZhTw => format!("課程大綱下載完成 (共 {} 週進度)", count),
                        Language::EnUs => format!("Syllabus downloaded ({} weeks)", count),
                    };
                }
            }
            Message::FetchStudentsSuccess(id, data) => {
                let count = data.len();
                self.cache.student_fetch_errors.remove(&id);
                self.cache.course_students.insert(id.clone(), data);
                self.cache.save_students(&id);
                if self.state == AppState::CourseInfo && self.course_info_model.course.id == id {
                    self.status_msg = match self.cache.language {
                        Language::ZhTw => format!("修課名單同步完成 (共 {} 位學生)", count),
                        Language::EnUs => format!("Student roster synced ({} students)", count),
                    };
                }
            }
            Message::FetchStudentsFailed(id, err) => {
                self.cache
                    .student_fetch_errors
                    .insert(id.clone(), err.clone());
                if self.state == AppState::CourseInfo && self.course_info_model.course.id == id {
                    self.status_msg = match self.cache.language {
                        Language::ZhTw => format!("修課名單同步失敗: {}", err),
                        Language::EnUs => format!("Student roster sync failed: {}", err),
                    };
                }
            }
            Message::FetchCampusCoursesSuccess(sem, data) => {
                self.is_fetching_explore_courses = false;
                self.cache.campus_courses = data.clone();
                self.explore_model.set_campus_courses(data);
                self.cache.save_campus_courses(&sem);
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("{} 開課資料同步完成", sem),
                    Language::EnUs => format!("{} campus courses synced", sem),
                };
            }
            Message::FetchCampusCoursesFailed(err) => {
                self.is_fetching_explore_courses = false;
                self.fetch_tracker
                    .log(format!("Campus courses error: {}", err));
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("全校開課資料獲取失敗: {}", err),
                    Language::EnUs => format!("Campus courses fetch failed: {}", err),
                };
            }
            Message::FetchWithdrawalStatsSuccess(data) => {
                self.is_fetching_explore_withdrawal = false;
                self.cache.withdrawal_stats = data.clone();
                self.explore_model.set_withdrawal_stats(data);
                self.cache.save_withdrawal_stats();
                self.status_msg = match self.cache.language {
                    Language::ZhTw => "退選率資料同步完成".to_string(),
                    Language::EnUs => "Withdrawal stats synced".to_string(),
                };
            }
            Message::FetchWithdrawalStatsFailed(err) => {
                self.is_fetching_explore_withdrawal = false;
                self.fetch_tracker
                    .log(format!("Withdrawal stats error: {}", err));
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("退選率資料獲取失敗: {}", err),
                    Language::EnUs => format!("Withdrawal stats fetch failed: {}", err),
                };
            }
            Message::Error(err) => {
                self.status_msg = match self.cache.language {
                    Language::ZhTw => format!("錯誤: {}", err),
                    Language::EnUs => format!("Error: {}", err),
                };
                if let Some(step) = self.fetch_tracker.current_step {
                    self.fetch_tracker.fail_step(step, &err);
                }
                self.fetch_tracker.log(format!("Error: {}", err));
            }
            Message::Log(log) => {
                self.fetch_tracker.log(log);
            }
            Message::FetchComplete => {
                self.is_fetching = false;
                self.status_msg = match self.cache.language {
                    Language::ZhTw => "資料同步完成 (100%)".to_string(),
                    Language::EnUs => "Data synchronization completed (100%)".to_string(),
                };
            }
        }
    }

    fn update_last_updated(&mut self) {
        let now = Local::now();
        self.cache.last_updated = now.format("%Y-%m-%d %H:%M").to_string();
        self.cache.save_meta();
    }
}
