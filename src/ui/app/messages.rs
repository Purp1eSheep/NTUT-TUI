use crate::auth;
use super::App;
use crate::ui::app::fetching::FetchStepId;

pub enum Message {
    FetchStepStart(FetchStepId),
    LoginSuccess,
    LoginFailed(String),
    FetchScheduleSuccess(Vec<crate::api::models::Course>),
    FetchSemesterListSuccess(Vec<crate::api::models::Semester>),
    FetchPastScheduleSuccess(String, Vec<crate::api::models::Course>),
    FetchCalendarSuccess(Vec<crate::api::models::CalendarEvent>),
    FetchGradesSuccess(Vec<crate::api::models::SemesterGrades>),
    FetchStudentInfoSuccess(crate::api::models::StudentInfo),
    FetchSyllabusSuccess(String, Vec<crate::api::models::CourseSyllabus>),
    FetchStudentsSuccess(String, Vec<crate::api::models::CourseStudent>),
    FetchStudentsFailed(String, String),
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
        self.fetch_tracker.log("正在登入校務系統入口 (UA-Bypass)...");
        let _ = self.tx.send(Message::FetchStepStart(FetchStepId::Login));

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
                    let _ = tx.send(Message::LoginFailed(err_str.clone()));
                    let _ = tx.send(Message::Error(format!("登入失敗: {}", err_str)));
                }
            }
        });
    }

    pub fn trigger_fetch(&self) {
        let client = self.client.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            // Step 2: Schedule, Rank & GPA
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Schedule));
            let _ = tx.send(Message::Log("正在抓取當前學期課表、班級排名與 GPA...".to_string()));
            let schedule_res = {
                let mut c = client.lock().await;
                c.fetch_schedule().await
            };

            match schedule_res {
                Ok((courses, student_info)) => {
                    let count = courses.len();
                    let _ = tx.send(Message::FetchScheduleSuccess(courses));
                    let _ = tx.send(Message::FetchStudentInfoSuccess(student_info));
                    let _ = tx.send(Message::Log(format!("課表獲取完成: 共 {} 門課程，GPA/排名已更新", count)));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("課表抓取失敗: {}", e)));
                }
            }

            // Step 3: Grades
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
                    let _ = tx.send(Message::Log(format!("成績獲取完成: 共 {} 個學期成績", count)));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("成績抓取失敗: {}", e)));
                }
            }

            // Step 4: Semesters
            let _ = tx.send(Message::FetchStepStart(FetchStepId::Semesters));
            let _ = tx.send(Message::Log("正在抓取可用學期清單...".to_string()));
            let sem_list_res = {
                let mut c = client.lock().await;
                c.fetch_semester_list().await
            };
            match sem_list_res {
                Ok(sems) => {
                    let count = sems.len();
                    let _ = tx.send(Message::FetchSemesterListSuccess(sems));
                    let _ = tx.send(Message::Log(format!("學期清單獲取完成: 共 {} 個學期", count)));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("學期清單抓取失敗: {}", e)));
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
                    let _ = tx.send(Message::Log(format!("全校行事曆獲取完成: 共 {} 筆活動", count)));
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("行事曆抓取提示: {}", e)));
                }
            }

            let _ = tx.send(Message::FetchComplete);
        });
    }

    pub fn trigger_fetch_syllabus(&self, course_id: &str) {
        let client = self.client.clone();
        let tx = self.tx.clone();
        let id = course_id.to_string();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!("正在自 Gnehs CDN 獲取課程大綱 [{}]...", id)));
            let res = {
                let c = client.lock().await;
                c.fetch_gnehs_syllabus(&id).await
            };

            match res {
                Ok(syllabuses) => {
                    let _ = tx.send(Message::Log(format!("課程大綱獲取完成 [{}]: 共 {} 週進度", id, syllabuses.len())));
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
            let _ = tx.send(Message::Log(format!("正在向 iStudy 同步修課名單 [{}]...", id)));
            let res = {
                let mut c = client.lock().await;
                c.fetch_course_students(&id).await
            };

            match res {
                Ok(students) => {
                    let _ = tx.send(Message::Log(format!("修課名單獲取完成 [{}]: 共 {} 位學生", id, students.len())));
                    let _ = tx.send(Message::FetchStudentsSuccess(id, students));
                }
                Err(e) => {
                    let err_str = e.to_string();
                    let _ = tx.send(Message::Log(format!("修課名單同步失敗 [{}]: {}", id, err_str)));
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

        let parts: Vec<&str> = sem.split('-').collect();
        let year: u32 = parts.first().and_then(|s| s.parse().ok()).unwrap_or(0);
        let term: u8 = parts.get(1).and_then(|s| s.parse().ok()).unwrap_or(0);

        if year == 0 || term == 0 {
            return;
        }

        tokio::spawn(async move {
            let _ = tx.send(Message::Log(format!("正在下載 {} 學期課表...", sem)));
            let sched_res = {
                let mut c = client.lock().await;
                c.fetch_schedule_by_semester(&student_id, year, term).await
            };

            match sched_res {
                Ok(courses) => {
                    let count = courses.len();
                    let _ = tx.send(Message::Log(format!("{} 學期課表下載完成: 共 {} 門課程", sem, count)));
                    let _ = tx.send(Message::FetchPastScheduleSuccess(sem, courses));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("下載 {} 學期課表失敗: {}", sem, e)));
                }
            }
        });
    }
}
