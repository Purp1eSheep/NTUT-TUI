use anyhow::Result;
use rusqlite::{Connection, params};

use crate::api::models::{
    CampusCourse, CampusCourseName, CampusNamedItem, Course, WithdrawalStatItem,
};

fn parse_named_items(raw: &str) -> Vec<CampusNamedItem> {
    if raw.is_empty() {
        Vec::new()
    } else {
        raw.split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(|s| CampusNamedItem {
                name: s.to_string(),
                ..Default::default()
            })
            .collect()
    }
}

/// Upserts campus courses for the specified semester.
pub fn upsert_campus_courses(
    conn: &Connection,
    semester: &str,
    courses: &[CampusCourse],
) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "DELETE FROM campus_courses WHERE semester = ?1",
        params![semester],
    )?;

    {
        let mut stmt = tx.prepare_cached(
            "INSERT INTO campus_courses (
                semester, course_id, code, name_zh, name_en,
                credit, hours, course_type, stage, class_name,
                instructor, time_json, classroom, notes, language
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)
            ON CONFLICT(semester, course_id) DO UPDATE SET
                code = excluded.code,
                name_zh = excluded.name_zh,
                name_en = excluded.name_en,
                credit = excluded.credit,
                hours = excluded.hours,
                course_type = excluded.course_type,
                stage = excluded.stage,
                class_name = excluded.class_name,
                instructor = excluded.instructor,
                time_json = excluded.time_json,
                classroom = excluded.classroom,
                notes = excluded.notes,
                language = excluded.language",
        )?;

        for c in courses {
            let time_json = serde_json::to_string(&c.time).unwrap_or_else(|_| "{}".to_string());
            let instructor = c.teachers_string();
            let classroom = c.classrooms_string();
            let class_name = c.classes_string();
            let name_en = c.name.en.as_deref().unwrap_or("");

            stmt.execute(params![
                semester,
                &c.id,
                &c.code,
                &c.name.zh,
                name_en,
                &c.credit,
                &c.hours,
                &c.course_type,
                &c.stage,
                class_name,
                instructor,
                time_json,
                classroom,
                &c.notes,
                &c.language,
            ])?;
        }
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves all cached campus courses for the specified semester.
pub fn list_campus_courses(conn: &Connection, semester: &str) -> Result<Vec<CampusCourse>> {
    let mut stmt = conn.prepare(
        "SELECT course_id, code, name_zh, name_en, credit, hours, course_type, stage,
                class_name, instructor, time_json, classroom, notes, language
         FROM campus_courses
         WHERE semester = ?1
         ORDER BY course_id ASC",
    )?;

    let rows = stmt.query_map(params![semester], |row| {
        let name_en: String = row.get(3)?;
        let class_name: String = row.get(8)?;
        let instructor: String = row.get(9)?;
        let time_json: String = row.get(10)?;
        let classroom: String = row.get(11)?;

        let time: std::collections::HashMap<String, Vec<String>> =
            serde_json::from_str(&time_json).unwrap_or_default();

        let class = parse_named_items(&class_name);
        let teacher = parse_named_items(&instructor);
        let classroom_list = parse_named_items(&classroom);

        Ok(CampusCourse {
            id: row.get(0)?,
            code: row.get(1)?,
            name: CampusCourseName {
                zh: row.get(2)?,
                en: if name_en.is_empty() {
                    None
                } else {
                    Some(name_en)
                },
            },
            credit: row.get(4)?,
            hours: row.get(5)?,
            course_type: row.get(6)?,
            stage: row.get(7)?,
            class,
            teacher,
            time,
            classroom: classroom_list,
            notes: row.get(12)?,
            language: row.get(13)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        list.push(r?);
    }
    Ok(list)
}

/// Upserts planned courses for the specified semester.
pub fn save_planned_courses(conn: &Connection, semester: &str, courses: &[Course]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "DELETE FROM planned_courses WHERE semester = ?1",
        params![semester],
    )?;

    {
        let mut stmt = tx.prepare_cached(
            "INSERT INTO planned_courses (
                semester, course_id, name, instructor, credit,
                course_type, day, period, location, notes
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        )?;

        for c in courses {
            stmt.execute(params![
                semester,
                &c.id,
                &c.name,
                &c.instructor,
                &c.credit,
                &c.course_type,
                &c.day,
                &c.period,
                &c.location,
                "",
            ])?;
        }
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves all planned courses for the specified semester.
pub fn list_planned_courses(conn: &Connection, semester: &str) -> Result<Vec<Course>> {
    let mut stmt = conn.prepare(
        "SELECT day, period, name, instructor, location, course_id, credit, course_type
         FROM planned_courses
         WHERE semester = ?1
         ORDER BY id ASC",
    )?;

    let rows = stmt.query_map(params![semester], |row| {
        Ok(Course {
            day: row.get(0)?,
            period: row.get(1)?,
            name: row.get(2)?,
            instructor: row.get(3)?,
            location: row.get(4)?,
            id: row.get(5)?,
            credit: row.get(6)?,
            course_type: row.get(7)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        list.push(r?);
    }
    Ok(list)
}

/// Upserts withdrawal stats records into the database.
pub fn upsert_withdrawal_stats(conn: &Connection, items: &[WithdrawalStatItem]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute("DELETE FROM withdrawal_stats", [])?;

    {
        let mut stmt = tx.prepare_cached(
            "INSERT INTO withdrawal_stats (name, withdraw, people, rate, rate_percent)
             VALUES (?1, ?2, ?3, ?4, ?5)
             ON CONFLICT(name) DO UPDATE SET
                withdraw = excluded.withdraw,
                people = excluded.people,
                rate = excluded.rate,
                rate_percent = excluded.rate_percent",
        )?;

        for item in items {
            stmt.execute(params![
                &item.name,
                item.withdraw,
                item.people,
                item.rate,
                &item.rate_percent
            ])?;
        }
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves all stored withdrawal stats records.
pub fn list_withdrawal_stats(conn: &Connection) -> Result<Vec<WithdrawalStatItem>> {
    let mut stmt = conn.prepare(
        "SELECT name, withdraw, people, rate, rate_percent
         FROM withdrawal_stats
         ORDER BY rate DESC, withdraw DESC",
    )?;

    let rows = stmt.query_map([], |row| {
        Ok(WithdrawalStatItem {
            name: row.get(0)?,
            withdraw: row.get(1)?,
            people: row.get(2)?,
            rate: row.get(3)?,
            rate_percent: row.get(4)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        list.push(r?);
    }
    Ok(list)
}
