use crate::auth;
use super::App;

pub enum Message {
    LoginSuccess,
    LoginFailed(String),
    FetchScheduleSuccess(Vec<crate::api::models::Course>),
    FetchGradesSuccess(Vec<crate::api::models::SemesterGrades>),
    FetchStudentInfoSuccess(crate::api::models::StudentInfo),
    FetchSyllabusSuccess(String, Vec<crate::api::models::CourseSyllabus>),
    Error(String),
    Log(String),
    FetchComplete,
}

impl App {
    pub fn trigger_login(&mut self) {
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
}
