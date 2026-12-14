use super::App;
use crate::auth;
use crate::ui::app::fetching::FetchStepId;

pub enum Message {
    FetchStepStart(FetchStepId),
    LoginSuccess,
    LoginFailed(String),
    FetchScheduleSuccess(Vec<(String, Vec<crate::api::models::Course>)>),
    FetchSemesterListSuccess(Vec<crate::api::models::Semester>),
    FetchPastScheduleSuccess(String, Vec<crate::api::models::Course>),
    FetchCalendarSuccess(Vec<crate::api::models::CalendarEvent>),
    FetchCalendarFailed(String),
    FetchGradesSuccess(Vec<crate::api::models::SemesterGrades>),
    FetchStudentInfoSuccess(crate::api::models::StudentInfo),
    FetchSyllabusSuccess(String, Vec<crate::api::models::CourseSyllabus>),
    FetchStudentsSuccess(String, Vec<crate::api::models::CourseStudent>),
    FetchStudentsFailed(String, String),
    FetchCampusCoursesSuccess(String, Vec<crate::api::models::CampusCourse>),
    FetchCampusCoursesFailed(String),
    FetchWithdrawalStatsSuccess(Vec<crate::api::models::WithdrawalStatItem>),
    FetchWithdrawalStatsFailed(String),
    Error(String),
    Log(String),
    FetchComplete,
}

impl App {
    pub fn trigger_login(&mut self) {
        self.is_fetching = true;
        self.login_model.clear_error();
        self.fetch_tracker.reset();
        self.fetch_tracker.start_step(FetchStepId::Login);
        self.fetch_tracker
            .log("正在登入校務系統入口 (UA-Bypass)...");

        let client = self.client.clone();
        let student_id = self.login_model.student_id.clone();
        let password = self.login_model.password.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            let mut c = client.lock().await;
            match c.login(&student_id, &password).await {
                Ok(_) => {
                    let _ = auth::keyring::save_credentials(&student_id, &password);
                    let _ = tx.send(Message::Log("校務系統登入成功".to_string()));
                    let _ = tx.send(Message::LoginSuccess);
                }
                Err(e) => {
                    let err_str = e.to_string();
                    let _ = tx.send(Message::Log(format!("登入失敗: {}", err_str)));
                    let _ = tx.send(Message::LoginFailed(err_str));
                }
            }
        });
    }

    pub fn trigger_fetch(&self) {
        let client = self.client.clone();
        let student_id = self.login_model.student_id.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            // Step 2: Semesters
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Semesters));
            let _ = tx.send(Message::Log(
                "正在連線選課系統取得可用學期清單...".to_string(),
            ));
            let sem_list_res = {
                let mut c = client.lock().await;
                c.fetch_semester_list().await
            };
            let sems = match sem_list_res {
                Ok(sems) => {
                    let count = sems.len();
                    let _ = tx.send(Message::FetchSemesterListSuccess(sems.clone()));
                    let _ = tx.send(Message::Log(format!(
                        "學期清單獲取完成: 共 {} 個學期",
                        count
                    )));
                    sems
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("學期清單抓取失敗: {}", e)));
                    Vec::new()
                }
            };

            // Step 3: Schedule, Rank & GPA
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Schedule));
            let cur_sem = crate::api::models::current_semester_struct();
            let nxt_sem = crate::api::models::next_semester(cur_sem.year, cur_sem.term);

            let mut targets: Vec<crate::api::models::Semester> = Vec::new();
            if let Some(latest) = sems.first()
                && *latest > cur_sem
            {
                targets.push(latest.clone());
            }
            if (sems.is_empty() || sems.contains(&cur_sem)) && !targets.contains(&cur_sem) {
                targets.push(cur_sem.clone());
            }
            let has_newer_in_sems = sems.iter().any(|s| *s > cur_sem);
            if !has_newer_in_sems && !targets.contains(&nxt_sem) {
                targets.push(nxt_sem.clone());
            }
            if let Some(first) = sems.first()
                && !sems.contains(&cur_sem)
                && !has_newer_in_sems
                && !targets.contains(first)
            {
                targets.push(first.clone());
            }

            let mut fetched: Vec<(String, Vec<crate::api::models::Course>)> = Vec::new();
            let mut schedule_err: Option<String> = None;

            for sem in &targets {
                let sem_key = sem.to_key();
                let _ = tx.send(Message::Log(format!(
                    "正在抓取 {} 學期課表 (Select.jsp)...",
                    sem_key
                )));
                let res = {
                    let mut c = client.lock().await;
                    c.fetch_schedule_by_semester(&student_id, sem.year, sem.term)
                        .await
                };
                match res {
                    Ok(courses) if !courses.is_empty() => {
                        let _ = tx.send(Message::Log(format!(
                            "{} 課表獲取完成: {} 門課程",
                            sem_key,
                            courses.len()
                        )));
                        fetched.push((sem_key, courses));
                    }
                    Ok(_) => {
                        let _ = tx.send(Message::Log(format!("{} 尚無選課資料", sem_key)));
                    }
                    Err(e) => {
                        let _ = tx.send(Message::Log(format!("{} 課表抓取提示: {}", sem_key, e)));
                        schedule_err = Some(e.to_string());
                    }
                }
            }

            let nxt_key = nxt_sem.to_key();
            if fetched.is_empty() || !fetched.iter().any(|(k, _)| k == &nxt_key) {
                let _ = tx.send(Message::Log(
                    "正在檢查加退選系統 (oads) 課表...".to_string(),
                ));
                let oads_res = {
                    let mut c = client.lock().await;
                    c.fetch_oads_schedule().await
                };
                match oads_res {
                    Ok((oads_sem, oads_courses)) if !oads_courses.is_empty() => {
                        let key = oads_sem
                            .map(|s| s.to_key())
                            .unwrap_or_else(crate::api::models::current_semester_key);
                        if !fetched.iter().any(|(k, _)| k == &key) {
                            let _ = tx.send(Message::Log(format!(
                                "oads 獲取 {} 課表: {} 門課程",
                                key,
                                oads_courses.len()
                            )));
                            fetched.push((key, oads_courses));
                        }
                    }
                    Ok(_) => {}
                    Err(e) => {
                        let _ = tx.send(Message::Log(format!("oads 課表檢查提示: {}", e)));
                        if schedule_err.is_none() {
                            schedule_err = Some(e.to_string());
                        }
                    }
                }
            }

            let _ = tx.send(Message::Log("正在抓取班級/系級排名與 GPA...".to_string()));
            let info_res = {
                let mut c = client.lock().await;
                c.fetch_student_info().await
            };
            let info_ok = match info_res {
                Ok(info) => {
                    let _ = tx.send(Message::FetchStudentInfoSuccess(info));
                    let _ = tx.send(Message::Log("排名與 GPA 獲取完成".to_string()));
                    true
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("排名與 GPA 抓取提示: {}", e)));
                    false
                }
            };

            if !fetched.is_empty() || info_ok {
                let summary = if fetched.is_empty() {
                    "僅更新排名/GPA".to_string()
                } else {
                    fetched
                        .iter()
                        .map(|(k, cs)| format!("{} ({}門)", k, cs.len()))
                        .collect::<Vec<_>>()
                        .join("、")
                };
                let _ = tx.send(Message::FetchScheduleSuccess(fetched));
                let _ = tx.send(Message::Log(format!("課表與排名更新完成: {}", summary)));
            } else {
                let err_detail = schedule_err.unwrap_or_else(|| "未知錯誤".to_string());
                let _ = tx.send(Message::Error(format!(
                    "課表與排名抓取失敗: {}",
                    err_detail
                )));
            }

            // Step 4: Grades
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Grades));
            let _ = tx.send(Message::Log("正在抓取歷年與學期成績...".to_string()));
            let grades_res = {
                let mut c = client.lock().await;
                c.fetch_grades().await
            };

            match grades_res {
                Ok(data) => {
                    let count = data.len();
                    let _ = tx.send(Message::FetchGradesSuccess(data));
                    let _ = tx.send(Message::Log(format!(
                        "成績獲取完成: 共 {} 個學期成績",
                        count
                    )));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("成績抓取失敗: {}", e)));
                }
            }

            // Step 5: Campus Calendar
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Calendar));
            let _ = tx.send(Message::Log("正在抓取全校行事曆...".to_string()));
            let today = chrono::Local::now().date_naive();
            let start_date = today - chrono::Duration::days(180);
            let end_date = today + chrono::Duration::days(180);
            let cal_res = {
                let c = client.lock().await;
                c.fetch_calendar(start_date, end_date).await
            };
            match cal_res {
                Ok(events) => {
                    let count = events.len();
                    let _ = tx.send(Message::FetchCalendarSuccess(events));
                    let _ = tx.send(Message::Log(format!(
                        "全校行事曆獲取完成: 共 {} 筆活動",
                        count
                    )));
                }
                Err(e) => {
                    let err_str = e.to_string();
                    let _ = tx.send(Message::Log(format!("行事曆抓取提示: {}", err_str)));
                    let _ = tx.send(Message::FetchCalendarFailed(err_str));
                }
            }

            let _ = tx.send(Message::FetchComplete);
        });
    }

    pub fn trigger_fetch_syllabus(&self, course_id: &str, preferred_sem: Option<String>) {
        let client = self.client.clone();
        let tx = self.tx.clone();
        let id = course_id.to_string();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!(
                "正在自 Gnehs CDN 獲取課程大綱 [{}]...",
                id
            )));
            let res = {
                let c = client.lock().await;
                c.fetch_gnehs_syllabus(&id, preferred_sem.as_deref()).await
            };

            match res {
                Ok(syllabuses) => {
                    let _ = tx.send(Message::Log(format!(
                        "課程大綱獲取完成 [{}]: 共 {} 週進度",
                        id,
                        syllabuses.len()
                    )));
                    let _ = tx.send(Message::FetchSyllabusSuccess(id, syllabuses));
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("課程大綱獲取提示 [{}]: {}", id, e)));
                }
            }
        });
    }

    pub fn trigger_fetch_students(&self, course_id: &str) {
        let client = self.client.clone();
        let tx = self.tx.clone();
        let id = course_id.to_string();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!(
                "正在向 iStudy 同步修課名單 [{}]...",
                id
            )));
            let res = {
                let mut c = client.lock().await;
                c.fetch_course_students(&id).await
            };

            match res {
                Ok(students) => {
                    let _ = tx.send(Message::Log(format!(
                        "修課名單獲取完成 [{}]: 共 {} 位學生",
                        id,
                        students.len()
                    )));
                    let _ = tx.send(Message::FetchStudentsSuccess(id, students));
                }
                Err(e) => {
                    let err_str = e.to_string();
                    let _ = tx.send(Message::Log(format!(
                        "修課名單同步失敗 [{}]: {}",
                        id, err_str
                    )));
                    let _ = tx.send(Message::FetchStudentsFailed(id, err_str));
                }
            }
        });
    }

    pub fn trigger_fetch_past_schedule(&self, semester: &str) {
        let client = self.client.clone();
        let student_id = self.login_model.student_id.clone();
        let tx = self.tx.clone();
        let sem = semester.to_string();

        let Some(parsed) = crate::api::models::parse_semester_key(&sem) else {
            let _ = tx.send(Message::Error(format!("無效的學期格式: {}", sem)));
            return;
        };
        if parsed.year == 0 || parsed.term == 0 {
            let _ = tx.send(Message::Error(format!("無效的學期格式: {}", sem)));
            return;
        }
        let year = parsed.year;
        let term = parsed.term;

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!("正在下載 {} 學期課表...", sem)));
            let sched_res = {
                let mut c = client.lock().await;
                c.fetch_schedule_by_semester(&student_id, year, term).await
            };

            match sched_res {
                Ok(courses) => {
                    let count = courses.len();
                    let _ = tx.send(Message::Log(format!(
                        "{} 學期課表下載完成: 共 {} 門課程",
                        sem, count
                    )));
                    let _ = tx.send(Message::FetchPastScheduleSuccess(sem, courses));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("下載 {} 學期課表失敗: {}", sem, e)));
                }
            }
        });
    }

    pub fn trigger_fetch_campus_courses(&self, semester: &str) {
        let client = self.client.clone();
        let tx = self.tx.clone();
        let sem = semester.to_string();

        let Some(parsed) = crate::api::models::parse_semester_key(&sem) else {
            let _ = tx.send(Message::FetchCampusCoursesFailed(format!(
                "無效的學期格式: {}",
                sem
            )));
            return;
        };
        let year = parsed.year.to_string();
        let term = parsed.term.to_string();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!(
                "正在自 Gnehs CDN 獲取 {} 全校開課資料...",
                sem
            )));
            let res = {
                let c = client.lock().await;
                c.fetch_campus_courses(&year, &term).await
            };

            match res {
                Ok(courses) => {
                    let _ = tx.send(Message::Log(format!(
                        "全校開課資料獲取完成 [{}]: 共 {} 門",
                        sem,
                        courses.len()
                    )));
                    let _ = tx.send(Message::FetchCampusCoursesSuccess(sem, courses));
                }
                Err(e) => {
                    let msg = format!("[{}] {}", sem, e);
                    let _ = tx.send(Message::Log(format!("全校開課資料獲取失敗 {}", msg)));
                    let _ = tx.send(Message::FetchCampusCoursesFailed(msg));
                }
            }
        });
    }

    pub fn trigger_fetch_withdrawal_stats(&self) {
        let client = self.client.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(
                "正在自 Gnehs CDN 獲取近期退選率資料...".to_string(),
            ));
            let res = {
                let c = client.lock().await;
                c.fetch_withdrawal_stats().await
            };

            match res {
                Ok(stats) => {
                    let _ = tx.send(Message::Log(format!(
                        "退選率資料獲取完成: 共 {} 筆",
                        stats.len()
                    )));
                    let _ = tx.send(Message::FetchWithdrawalStatsSuccess(stats));
                }
                Err(e) => {
                    let msg = e.to_string();
                    let _ = tx.send(Message::Log(format!("退選率資料獲取失敗: {}", msg)));
                    let _ = tx.send(Message::FetchWithdrawalStatsFailed(msg));
                }
            }
        });
    }
}
