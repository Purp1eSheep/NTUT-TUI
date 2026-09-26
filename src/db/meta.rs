use std::collections::HashMap;
use std::path::Path;
use anyhow::Result;
use rusqlite::{Connection, params};
use serde::Deserialize;

use crate::api::models::{Course, CourseSyllabus, SemesterGrades, StudentInfo};

#[derive(Deserialize, Default)]
struct LocalCacheJson {
    #[serde(default)]
    pub schedule: Vec<Course>,
    #[serde(default)]
    pub grades: Vec<SemesterGrades>,
    #[serde(default)]
    pub student_info: Option<StudentInfo>,
    #[serde(default)]
    pub syllabuses: HashMap<String, Vec<CourseSyllabus>>,
    #[serde(default)]
    pub last_updated: String,
    #[serde(default)]
    pub language: Option<String>,
}

/// Retrieves a metadata value by key.
pub fn get_meta(conn: &Connection, key: &str) -> Result<Option<String>> {
    let mut stmt = conn.prepare("SELECT value FROM meta WHERE key = ?1")?;
    let mut rows = stmt.query(params![key])?;
    if let Some(row) = rows.next()? {
        Ok(Some(row.get(0)?))
    } else {
        Ok(None)
    }
}

/// Sets or updates a metadata key-value pair.
pub fn set_meta(conn: &Connection, key: &str, value: &str) -> Result<()> {
    conn.execute(
        "INSERT INTO meta (key, value) VALUES (?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        params![key, value],
    )?;
    Ok(())
}

/// Migrates legacy cache.json data into the SQLite database.
pub fn migrate_from_json(conn: &Connection, json_path: &Path) -> Result<()> {
    if !json_path.exists() {
        return Ok(());
    }

    let data = std::fs::read_to_string(json_path)?;
    let cache: LocalCacheJson = serde_json::from_str(&data)?;

    if !cache.last_updated.is_empty() {
        set_meta(conn, "last_updated", &cache.last_updated)?;
    }

    if let Some(lang) = &cache.language {
        set_meta(conn, "language", lang)?;
    }

    if let Some(info) = &cache.student_info {
        if !info.ranks.is_empty() {
            crate::db::ranks::upsert_ranks(conn, &info.ranks)?;
        }
        if !info.gpas.is_empty() {
            crate::db::ranks::upsert_gpas(conn, &info.gpas)?;
        }
    }

    if !cache.grades.is_empty() {
        crate::db::grades::upsert_grades(conn, &cache.grades)?;
    }

    let semester = cache
        .grades
        .first()
        .map(|g| g.semester.as_str())
        .unwrap_or("current");

    if !cache.schedule.is_empty() {
        crate::db::courses::upsert_courses(conn, semester, &cache.schedule)?;
    }

    for (course_id, syl_list) in &cache.syllabuses {
        if !syl_list.is_empty() {
            crate::db::courses::upsert_syllabus(conn, semester, course_id, syl_list)?;
        }
    }

    Ok(())
}
