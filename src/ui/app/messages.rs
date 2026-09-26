use crate::auth;
use super::App;

pub enum Message {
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
    Error(String),
    Log(String),
    FetchComplete,
}

impl App {
    pub fn trigger_login(&mut self) {
        self.is_fetching = true;
        self.login_model.clear_error();
        self.fetch_logs.clear();
        let _ = self
            .tx
            .send(Message::Log("Initiating NTUT portal login...".to_string()));

        let client = self.client.clone();
        let student_id = self.login_model.student_id.clone();
        let password = self.login_model.password.clone();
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

    pub fn trigger_fetch(&self) {
        let client = self.client.clone();
        let tx = self.tx.clone();

        tokio::spawn(async move {
            let _ = tx.send(Message::Log("Fetching schedule, rank & GPA...".to_string()));
            let schedule_res = {
                let c = client.lock().await;
                c.fetch_schedule().await
            };

            match schedule_res {
                Ok((courses, student_info)) => {
                    let _ = tx.send(Message::Log("Schedule, rank & GPA fetched.".to_string()));
                    let _ = tx.send(Message::FetchScheduleSuccess(courses));
                    let _ = tx.send(Message::FetchStudentInfoSuccess(student_info));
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

            let _ = tx.send(Message::Log("Fetching available semester list...".to_string()));
            let sem_list_res = {
                let c = client.lock().await;
                c.fetch_semester_list().await
            };
            if let Ok(sems) = sem_list_res {
                let _ = tx.send(Message::FetchSemesterListSuccess(sems));
            }

            let _ = tx.send(Message::Log("Fetching campus calendar...".to_string()));
            let today = chrono::Local::now().date_naive();
            let start_date = today - chrono::Duration::days(180);
            let end_date = today + chrono::Duration::days(180);
            let cal_res = {
                let c = client.lock().await;
                c.fetch_calendar(start_date, end_date).await
            };
            match cal_res {
                Ok(events) => {
                    let _ = tx.send(Message::FetchCalendarSuccess(events));
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("Calendar fetch info: {}", e)));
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
            let res = {
                let c = client.lock().await;
                c.fetch_gnehs_syllabus(&id).await
            };

            match res {
                Ok(syllabuses) => {
                    let _ = tx.send(Message::FetchSyllabusSuccess(id, syllabuses));
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("Syllabus fetch info: {}", e)));
                }
            }
        });
    }

    pub fn trigger_fetch_students(&self, course_id: &str) {
        let client = self.client.clone();
        let tx = self.tx.clone();
        let id = course_id.to_string();

        tokio::spawn(async move {
            let res = {
                let c = client.lock().await;
                c.fetch_course_students(&id).await
            };

            match res {
                Ok(students) => {
                    let _ = tx.send(Message::FetchStudentsSuccess(id, students));
                }
                Err(e) => {
                    let _ = tx.send(Message::Log(format!("Students fetch info: {}", e)));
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
            let _ = tx.send(Message::Log(format!("Fetching past schedule for {}...", sem)));
            let sched_res = {
                let c = client.lock().await;
                c.fetch_schedule_by_semester(&student_id, year, term).await
            };

            match sched_res {
                Ok(courses) => {
                    let _ = tx.send(Message::Log(format!("Schedule for {} fetched.", sem)));
                    let _ = tx.send(Message::FetchPastScheduleSuccess(sem, courses));
                }
                Err(e) => {
                    let _ = tx.send(Message::Error(format!("Failed to fetch {}: {}", sem, e)));
                }
            }
        });
    }
}
