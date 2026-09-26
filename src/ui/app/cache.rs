use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Serialize, Deserialize, Default)]
pub struct LocalCache {
    pub schedule: Vec<crate::api::models::Course>,
    #[serde(default)]
    pub past_schedules: std::collections::HashMap<String, Vec<crate::api::models::Course>>,
    #[serde(default)]
    pub available_semesters: Vec<String>,
    pub grades: Vec<crate::api::models::SemesterGrades>,
    pub student_info: Option<crate::api::models::StudentInfo>,
    #[serde(default)]
    pub syllabuses: std::collections::HashMap<String, Vec<crate::api::models::CourseSyllabus>>,
    #[serde(default)]
    pub course_students: std::collections::HashMap<String, Vec<crate::api::models::CourseStudent>>,
    #[serde(default)]
    pub calendar_events: Vec<crate::api::models::CalendarEvent>,
    pub last_updated: String,
    #[serde(default)]
    pub language: crate::ui::settings::Language,
}

impl LocalCache {
    pub fn load_from_db(conn: &rusqlite::Connection) -> Self {
        let current_sem = crate::api::client::get_candidate_sems(1)
            .first()
            .map(|(y, s)| format!("{}-{}", y, s))
            .unwrap_or_else(|| "114-2".to_string());

        let available_semesters =
            crate::db::courses::list_cached_semesters(conn).unwrap_or_default();
        let mut past_schedules = std::collections::HashMap::new();
        for sem in &available_semesters {
            if let Ok(sched) = crate::db::courses::list_schedule(conn, sem) {
                past_schedules.insert(sem.clone(), sched);
            }
        }

        let schedule = past_schedules
            .get(&current_sem)
            .cloned()
            .unwrap_or_else(|| crate::db::courses::list_schedule(conn, &current_sem).unwrap_or_default());

        let grades = crate::db::grades::list_semesters(conn).unwrap_or_default();
        let student_info = crate::db::ranks::latest_student_info(conn).unwrap_or(None);
        let syllabuses = crate::db::courses::get_all_syllabuses(conn).unwrap_or_default();
        let course_students = crate::db::courses::get_all_students(conn).unwrap_or_default();
        let calendar_events = crate::db::calendar::list_all_calendar_events(conn).unwrap_or_default();
        let last_updated = crate::db::meta::get_meta(conn, "last_updated")
            .unwrap_or(None)
            .unwrap_or_else(|| "Never".to_string());
        let language_str = crate::db::meta::get_meta(conn, "language")
            .unwrap_or(None)
            .unwrap_or_else(|| "zh-TW".to_string());
        let language = crate::ui::settings::Language::from_code(&language_str);

        Self {
            schedule,
            past_schedules,
            available_semesters,
            grades,
            student_info,
            syllabuses,
            course_students,
            calendar_events,
            last_updated,
            language,
        }
    }

    pub fn load() -> Self {
        // Try to load from SQLite database first
        if let Ok(conn) = crate::db::init_default() {
            let legacy_path = Path::new("cache.json");
            if legacy_path.exists() {
                let _ = crate::db::meta::migrate_from_json(&conn, legacy_path);
            }
            let cache = Self::load_from_db(&conn);
            if cache.last_updated != "Never"
                || !cache.schedule.is_empty()
                || !cache.past_schedules.is_empty()
                || !cache.grades.is_empty()
            {
                return cache;
            }
        }

        // Fallback to legacy cache.json
        if let Ok(data) = fs::read_to_string("cache.json")
            && let Ok(cache) = serde_json::from_str(&data) {
                return cache;
            }

        Self::default()
    }
}

fn current_semester() -> String {
    crate::api::client::get_candidate_sems(1)
        .first()
        .map(|(y, s)| format!("{}-{}", y, s))
        .unwrap_or_else(|| "114-2".to_string())
}

impl LocalCache {
    pub fn save_json(&self) {
        if let Ok(data) = serde_json::to_string_pretty(self) {
            let _ = fs::write("cache.json", data);
        }
    }

    pub fn save_current_schedule(&self) {
        if let Ok(conn) = crate::db::init_default() {
            let current_sem = current_semester();
            if !self.schedule.is_empty() {
                let _ = crate::db::courses::upsert_courses(&conn, &current_sem, &self.schedule);
            }
        }
        self.save_json();
    }

    pub fn save_past_schedule(&self, semester: &str) {
        if let Ok(conn) = crate::db::init_default()
            && let Some(courses) = self.past_schedules.get(semester)
        {
            let _ = crate::db::courses::upsert_courses(&conn, semester, courses);
        }
        self.save_json();
    }

    pub fn save_grades(&self) {
        if let Ok(conn) = crate::db::init_default()
            && !self.grades.is_empty()
        {
            let _ = crate::db::grades::upsert_grades(&conn, &self.grades);
        }
        self.save_json();
    }

    pub fn save_student_info(&self) {
        if let Ok(conn) = crate::db::init_default()
            && let Some(ref info) = self.student_info
        {
            let _ = crate::db::ranks::upsert_ranks(&conn, &info.ranks);
            let _ = crate::db::ranks::upsert_gpas(&conn, &info.gpas);
        }
        self.save_json();
    }

    pub fn save_syllabus(&self, course_id: &str) {
        if let Ok(conn) = crate::db::init_default()
            && let Some(syls) = self.syllabuses.get(course_id)
        {
            let current_sem = current_semester();
            let _ = crate::db::courses::upsert_syllabus(&conn, &current_sem, course_id, syls);
        }
        self.save_json();
    }

    pub fn save_students(&self, course_id: &str) {
        if let Ok(conn) = crate::db::init_default()
            && let Some(students) = self.course_students.get(course_id)
        {
            let _ = crate::db::courses::upsert_students(&conn, course_id, students);
        }
        self.save_json();
    }

    pub fn save_calendar(&self) {
        if let Ok(conn) = crate::db::init_default()
            && !self.calendar_events.is_empty()
        {
            let _ = crate::db::calendar::upsert_calendar_events(&conn, &self.calendar_events);
        }
        self.save_json();
    }

    pub fn save_meta(&self) {
        if let Ok(conn) = crate::db::init_default() {
            let _ = crate::db::meta::set_meta(&conn, "last_updated", &self.last_updated);
            let _ = crate::db::meta::set_meta(&conn, "language", self.language.code());
        }
        self.save_json();
    }


    pub fn clear(&mut self) {
        if let Ok(conn) = crate::db::init_default() {
            let _ = crate::db::schema::drop_all_data(&conn);
        }
        self.schedule = Vec::new();
        self.past_schedules.clear();
        self.available_semesters.clear();
        self.grades = Vec::new();
        self.student_info = None;
        self.syllabuses.clear();
        self.course_students.clear();
        self.calendar_events.clear();
        self.last_updated = "Never".to_string();
        self.language = crate::ui::settings::Language::default();
        let _ = fs::remove_file("cache.json");
    }
}
