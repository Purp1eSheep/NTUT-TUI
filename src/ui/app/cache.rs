use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Serialize, Deserialize, Default)]
pub struct LocalCache {
    pub schedule: Vec<crate::api::models::Course>,
    pub grades: Vec<crate::api::models::SemesterGrades>,
    pub student_info: Option<crate::api::models::StudentInfo>,
    #[serde(default)]
    pub syllabuses: std::collections::HashMap<String, Vec<crate::api::models::CourseSyllabus>>,
    pub last_updated: String,
}

impl LocalCache {
    pub fn load_from_db(conn: &rusqlite::Connection) -> Self {
        let current_sem = crate::api::client::get_candidate_sems(1)
            .first()
            .map(|(y, s)| format!("{}-{}", y, s))
            .unwrap_or_else(|| "114-2".to_string());

        let schedule = crate::db::courses::list_schedule(conn, &current_sem).unwrap_or_default();
        let grades = crate::db::grades::list_semesters(conn).unwrap_or_default();
        let student_info = crate::db::ranks::latest_student_info(conn).unwrap_or(None);
        let syllabuses = crate::db::courses::get_all_syllabuses(conn).unwrap_or_default();
        let last_updated = crate::db::meta::get_meta(conn, "last_updated")
            .unwrap_or(None)
            .unwrap_or_else(|| "Never".to_string());

        Self {
            schedule,
            grades,
            student_info,
            syllabuses,
            last_updated,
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
            if cache.last_updated != "Never" || !cache.schedule.is_empty() || !cache.grades.is_empty() {
                return cache;
            }
        }

        // Fallback to legacy cache.json
        if let Ok(data) = fs::read_to_string("cache.json") {
            if let Ok(cache) = serde_json::from_str(&data) {
                return cache;
            }
        }

        Self::default()
    }

    pub fn save(&self) {
        // Save to SQLite database
        if let Ok(conn) = crate::db::init_default() {
            let current_sem = crate::api::client::get_candidate_sems(1)
                .first()
                .map(|(y, s)| format!("{}-{}", y, s))
                .unwrap_or_else(|| "114-2".to_string());

            if !self.schedule.is_empty() {
                let _ = crate::db::courses::upsert_courses(&conn, &current_sem, &self.schedule);
            }
            if !self.grades.is_empty() {
                let _ = crate::db::grades::upsert_grades(&conn, &self.grades);
            }
            if let Some(ref info) = self.student_info {
                let _ = crate::db::ranks::upsert_ranks(&conn, &info.ranks);
                let _ = crate::db::ranks::upsert_gpas(&conn, &info.gpas);
            }
            for (id, syls) in &self.syllabuses {
                let _ = crate::db::courses::upsert_syllabus(&conn, &current_sem, id, syls);
            }
            let _ = crate::db::meta::set_meta(&conn, "last_updated", &self.last_updated);
        }

        // Backup to JSON
        if let Ok(data) = serde_json::to_string_pretty(self) {
            let _ = fs::write("cache.json", data);
        }
    }

    pub fn clear(&mut self) {
        if let Ok(conn) = crate::db::init_default() {
            let _ = crate::db::schema::drop_all_data(&conn);
        }
        self.schedule = Vec::new();
        self.grades = Vec::new();
        self.student_info = None;
        self.syllabuses.clear();
        self.last_updated = "Never".to_string();
        let _ = fs::remove_file("cache.json");
    }
}
