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
    #[serde(skip)]
    pub student_fetch_errors: std::collections::HashMap<String, String>,
    #[serde(default)]
    pub calendar_events: Vec<crate::api::models::CalendarEvent>,
    pub last_updated: String,
    #[serde(default)]
    pub language: crate::ui::settings::Language,
    #[serde(default)]
    pub planned_courses: Vec<crate::api::models::Course>,
    #[serde(default)]
    pub campus_courses: Vec<crate::api::models::CampusCourse>,
    #[serde(default)]
    pub withdrawal_stats: Vec<crate::api::models::WithdrawalStatItem>,
    #[cfg(test)]
    #[serde(skip)]
    pub(crate) skip_disk_save: bool,
}

impl LocalCache {
    pub fn load_from_db(conn: &rusqlite::Connection) -> Self {
        let current_sem = crate::api::models::current_semester_key();

        let cached_sems = crate::db::courses::list_cached_semesters(conn).unwrap_or_default();
        let meta_sems: Vec<String> = crate::db::meta::get_meta(conn, "available_semesters")
            .ok()
            .flatten()
            .and_then(|s| serde_json::from_str(&s).ok())
            .unwrap_or_default();

        let mut available_semesters = cached_sems.clone();
        available_semesters.extend(meta_sems);
        crate::api::models::sort_semester_keys_desc(&mut available_semesters);

        let mut past_schedules = std::collections::HashMap::new();
        for sem in &cached_sems {
            if let Ok(sched) = crate::db::courses::list_schedule(conn, sem)
                && !sched.is_empty()
            {
                past_schedules.insert(sem.clone(), sched);
            }
        }

        let initial_sem = if past_schedules
            .get(&current_sem)
            .is_some_and(|v| !v.is_empty())
        {
            current_sem.clone()
        } else {
            available_semesters
                .iter()
                .find(|s| past_schedules.get(*s).is_some_and(|v| !v.is_empty()))
                .cloned()
                .unwrap_or_else(|| current_sem.clone())
        };

        let schedule = past_schedules
            .get(&initial_sem)
            .cloned()
            .unwrap_or_default();

        let grades = crate::db::grades::list_semesters(conn).unwrap_or_default();
        let student_info = crate::db::ranks::latest_student_info(conn).unwrap_or(None);
        let syllabuses = crate::db::courses::get_all_syllabuses(conn).unwrap_or_default();
        let course_students = crate::db::courses::get_all_students(conn).unwrap_or_default();
        let calendar_events =
            crate::db::calendar::list_all_calendar_events(conn).unwrap_or_default();
        let last_updated = crate::db::meta::get_meta(conn, "last_updated")
            .unwrap_or(None)
            .unwrap_or_else(|| "Never".to_string());
        let language_str = crate::db::meta::get_meta(conn, "language")
            .unwrap_or(None)
            .unwrap_or_else(|| "zh-TW".to_string());
        let language = crate::ui::settings::Language::from_code(&language_str);

        let explore_sem = crate::db::meta::get_meta(conn, "explore_semester")
            .ok()
            .flatten()
            .filter(|s| !s.is_empty());

        let mut explore_candidates: Vec<&str> = Vec::new();
        if let Some(ref s) = explore_sem {
            explore_candidates.push(s.as_str());
        }
        explore_candidates.push(initial_sem.as_str());
        if current_sem != initial_sem {
            explore_candidates.push(current_sem.as_str());
        }

        let mut planned_courses = Vec::new();
        for sem in &explore_candidates {
            let found = crate::db::explore::list_planned_courses(conn, sem).unwrap_or_default();
            if !found.is_empty() {
                planned_courses = found;
                break;
            }
        }

        let mut campus_courses = Vec::new();
        for sem in &explore_candidates {
            let found = crate::db::explore::list_campus_courses(conn, sem).unwrap_or_default();
            if !found.is_empty() {
                campus_courses = found;
                break;
            }
        }

        let withdrawal_stats = crate::db::explore::list_withdrawal_stats(conn).unwrap_or_default();

        Self {
            schedule,
            past_schedules,
            available_semesters,
            grades,
            student_info,
            syllabuses,
            course_students,
            student_fetch_errors: std::collections::HashMap::new(),
            calendar_events,
            last_updated,
            language,
            planned_courses,
            campus_courses,
            withdrawal_stats,
            #[cfg(test)]
            skip_disk_save: false,
        }
    }

    pub fn load() -> Self {
        // Try to load from SQLite database first
        if let Ok(conn) = crate::db::init_default() {
            let mut cache = Self::load_from_db(&conn);
            let legacy_path = Path::new("cache.json");
            if legacy_path.exists()
                && cache.last_updated == "Never"
                && cache.schedule.is_empty()
                && cache.grades.is_empty()
                && crate::db::meta::migrate_from_json(&conn, legacy_path).is_ok()
            {
                let _ = fs::rename(legacy_path, "cache.json.migrated");
                cache = Self::load_from_db(&conn);
            }
            if cache.last_updated != "Never"
                || !cache.schedule.is_empty()
                || !cache.past_schedules.is_empty()
                || !cache.grades.is_empty()
                || !cache.campus_courses.is_empty()
                || !cache.planned_courses.is_empty()
                || !cache.withdrawal_stats.is_empty()
                || cache.language != crate::ui::settings::Language::default()
            {
                return cache;
            }
        }

        // Fallback to legacy cache.json
        if let Ok(data) = fs::read_to_string("cache.json")
            && let Ok(cache) = serde_json::from_str(&data)
        {
            return cache;
        }

        Self::default()
    }

    /// Determines the initial semester matching the loaded `schedule` and `available_semesters`.
    pub fn initial_semester(&self) -> Option<String> {
        let current_sem = crate::api::models::current_semester_key();
        if self.available_semesters.contains(&current_sem)
            && self
                .past_schedules
                .get(&current_sem)
                .is_some_and(|v| !v.is_empty())
        {
            return Some(current_sem);
        }
        if let Some(first_non_empty) = self
            .available_semesters
            .iter()
            .find(|s| self.past_schedules.get(*s).is_some_and(|v| !v.is_empty()))
        {
            return Some(first_non_empty.clone());
        }
        if self.available_semesters.contains(&current_sem) {
            Some(current_sem)
        } else {
            self.available_semesters.first().cloned()
        }
    }

    fn open_db(&self) -> Option<rusqlite::Connection> {
        #[cfg(test)]
        if self.skip_disk_save {
            return None;
        }
        crate::db::init_default().ok()
    }

    pub fn save_available_semesters(&self) {
        if let Some(conn) = self.open_db()
            && let Ok(json) = serde_json::to_string(&self.available_semesters)
        {
            let _ = crate::db::meta::set_meta(&conn, "available_semesters", &json);
        }
    }

    pub fn save_past_schedule(&self, semester: &str) {
        if let Some(conn) = self.open_db()
            && let Some(courses) = self.past_schedules.get(semester)
        {
            let _ = crate::db::courses::upsert_courses(&conn, semester, courses);
        }
    }

    pub fn save_grades(&self) {
        if let Some(conn) = self.open_db()
            && !self.grades.is_empty()
        {
            let _ = crate::db::grades::upsert_grades(&conn, &self.grades);
        }
    }

    pub fn save_student_info(&self) {
        if let Some(conn) = self.open_db()
            && let Some(ref info) = self.student_info
        {
            let _ = crate::db::ranks::upsert_ranks(&conn, &info.ranks);
            let _ = crate::db::ranks::upsert_gpas(&conn, &info.gpas);
        }
    }

    pub fn save_syllabus(&self, course_id: &str) {
        if let Some(conn) = self.open_db()
            && let Some(syls) = self.syllabuses.get(course_id)
        {
            let current_sem = crate::api::models::current_semester_key();
            let _ = crate::db::courses::upsert_syllabus(&conn, &current_sem, course_id, syls);
        }
    }

    pub fn save_students(&self, course_id: &str) {
        if let Some(conn) = self.open_db()
            && let Some(students) = self.course_students.get(course_id)
        {
            let _ = crate::db::courses::upsert_students(&conn, course_id, students);
        }
    }

    pub fn save_calendar(&self) {
        if let Some(conn) = self.open_db()
            && !self.calendar_events.is_empty()
        {
            let _ = crate::db::calendar::upsert_calendar_events(&conn, &self.calendar_events);
        }
    }

    pub fn save_meta(&self) {
        if let Some(conn) = self.open_db() {
            let _ = crate::db::meta::set_meta(&conn, "last_updated", &self.last_updated);
            let _ = crate::db::meta::set_meta(&conn, "language", self.language.code());
        }
    }

    pub fn save_planned_courses(&self, semester: &str) {
        if let Some(conn) = self.open_db() {
            let _ = crate::db::meta::set_meta(&conn, "explore_semester", semester);
            let _ =
                crate::db::explore::save_planned_courses(&conn, semester, &self.planned_courses);
        }
    }

    pub fn save_campus_courses(&self, semester: &str) {
        if let Some(conn) = self.open_db() {
            let _ = crate::db::meta::set_meta(&conn, "explore_semester", semester);
            let _ =
                crate::db::explore::upsert_campus_courses(&conn, semester, &self.campus_courses);
        }
    }

    pub fn save_withdrawal_stats(&self) {
        if let Some(conn) = self.open_db() {
            let _ = crate::db::explore::upsert_withdrawal_stats(&conn, &self.withdrawal_stats);
        }
    }

    pub fn clear_in_memory(&mut self) {
        self.schedule = Vec::new();
        self.past_schedules.clear();
        self.available_semesters.clear();
        self.grades = Vec::new();
        self.student_info = None;
        self.syllabuses.clear();
        self.course_students.clear();
        self.student_fetch_errors.clear();
        self.calendar_events.clear();
        self.last_updated = "Never".to_string();
        self.language = crate::ui::settings::Language::default();
        self.planned_courses.clear();
        self.campus_courses.clear();
        self.withdrawal_stats.clear();
    }

    pub fn clear_with_conn(&mut self, conn: Option<&rusqlite::Connection>) {
        if let Some(conn) = conn {
            let _ = crate::db::schema::drop_all_data(conn);
        }
        self.clear_in_memory();
    }

    pub fn clear(&mut self) {
        let conn = self.open_db();
        self.clear_with_conn(conn.as_ref());
        #[cfg(test)]
        if self.skip_disk_save {
            return;
        }
        let _ = fs::remove_file("cache.json");
        let _ = fs::remove_file("cache.json.migrated");
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::api::models::{Course, current_semester_key, next_semester_key, parse_semester_key};
    use crate::ui::schedule::ScheduleModel;

    fn make_course(id: &str, name: &str) -> Course {
        Course {
            day: "星期一".to_string(),
            period: "1~2".to_string(),
            name: name.to_string(),
            instructor: "教師".to_string(),
            location: "教室".to_string(),
            id: id.to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        }
    }

    #[test]
    fn test_load_from_db_preserves_current_and_next_semesters() {
        let conn = rusqlite::Connection::open_in_memory().unwrap();
        crate::db::schema::create_tables(&conn).unwrap();

        let cur_key = current_semester_key();
        let nxt_key = next_semester_key();
        let older_key = {
            let cur = parse_semester_key(&cur_key).unwrap();
            format!("{}-{}", cur.year - 1, cur.term)
        };

        let cur_courses = vec![make_course("100001", "作業系統")];
        let nxt_courses = vec![make_course("200001", "編譯器原理")];

        crate::db::courses::upsert_courses(&conn, &cur_key, &cur_courses).unwrap();
        crate::db::courses::upsert_courses(&conn, &nxt_key, &nxt_courses).unwrap();

        let avail_json = serde_json::to_string(&vec![&nxt_key, &cur_key, &older_key]).unwrap();
        crate::db::meta::set_meta(&conn, "available_semesters", &avail_json).unwrap();

        let cache = LocalCache::load_from_db(&conn);

        assert_eq!(
            cache.available_semesters,
            vec![nxt_key.clone(), cur_key.clone(), older_key.clone()]
        );
        assert_eq!(
            cache.past_schedules.get(&cur_key).unwrap()[0].name,
            "作業系統"
        );
        assert_eq!(
            cache.past_schedules.get(&nxt_key).unwrap()[0].name,
            "編譯器原理"
        );
        assert_eq!(cache.schedule.len(), 1);
        assert_eq!(cache.schedule[0].name, "作業系統");

        let sched_model = ScheduleModel::new(&cache);
        assert_eq!(sched_model.selected_semester(), Some(cur_key.as_str()));
    }

    #[test]
    fn test_load_from_db_falls_back_to_next_semester_when_current_empty() {
        let conn = rusqlite::Connection::open_in_memory().unwrap();
        crate::db::schema::create_tables(&conn).unwrap();

        let cur_key = current_semester_key();
        let nxt_key = next_semester_key();
        let nxt_courses = vec![make_course("200001", "下學期課程")];

        crate::db::courses::upsert_courses(&conn, &nxt_key, &nxt_courses).unwrap();
        let avail_json = serde_json::to_string(&vec![&nxt_key, &cur_key]).unwrap();
        crate::db::meta::set_meta(&conn, "available_semesters", &avail_json).unwrap();

        let cache = LocalCache::load_from_db(&conn);
        assert_eq!(cache.schedule.len(), 1);
        assert_eq!(cache.schedule[0].name, "下學期課程");

        let sched_model = ScheduleModel::new(&cache);
        assert_eq!(sched_model.selected_semester(), Some(nxt_key.as_str()));
    }

    #[test]
    fn test_load_from_db_restores_explore_via_meta_and_clear_wipes_all() {
        use crate::api::models::{CampusCourse, CampusCourseName, WithdrawalStatItem};

        let conn = rusqlite::Connection::open_in_memory().unwrap();
        crate::db::schema::create_tables(&conn).unwrap();

        let nxt_key = next_semester_key();
        let campus = vec![CampusCourse {
            id: "C500".to_string(),
            name: CampusCourseName {
                zh: "探索測試課".to_string(),
                en: None,
            },
            credit: "2.0".to_string(),
            ..Default::default()
        }];
        let planned = vec![make_course("C500", "探索測試課")];
        let stats = vec![WithdrawalStatItem {
            name: "測試教師".to_string(),
            withdraw: 3,
            people: 30,
            rate: 10.0,
            rate_percent: "10.0%".to_string(),
        }];

        crate::db::meta::set_meta(&conn, "explore_semester", &nxt_key).unwrap();
        crate::db::meta::set_meta(&conn, "language", "en-US").unwrap();
        crate::db::explore::upsert_campus_courses(&conn, &nxt_key, &campus).unwrap();
        crate::db::explore::save_planned_courses(&conn, &nxt_key, &planned).unwrap();
        crate::db::explore::upsert_withdrawal_stats(&conn, &stats).unwrap();

        let mut cache = LocalCache::load_from_db(&conn);
        assert_eq!(cache.language, crate::ui::settings::Language::EnUs);
        assert_eq!(cache.campus_courses.len(), 1);
        assert_eq!(cache.planned_courses.len(), 1);
        assert_eq!(cache.withdrawal_stats.len(), 1);

        cache
            .student_fetch_errors
            .insert("C500".to_string(), "err".to_string());
        cache.clear_with_conn(Some(&conn));

        assert!(cache.campus_courses.is_empty());
        assert!(cache.planned_courses.is_empty());
        assert!(cache.withdrawal_stats.is_empty());
        assert!(cache.student_fetch_errors.is_empty());
        assert_eq!(cache.language, crate::ui::settings::Language::ZhTw);

        let after = LocalCache::load_from_db(&conn);
        assert!(after.campus_courses.is_empty());
        assert!(after.planned_courses.is_empty());
        assert!(after.withdrawal_stats.is_empty());
    }
}
