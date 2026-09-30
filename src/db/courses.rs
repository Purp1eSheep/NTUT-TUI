use std::collections::HashMap;
use anyhow::Result;
use rusqlite::{Connection, params};

use crate::api::models::{Course, CourseStudent, CourseSyllabus};

/// Upserts courses and their schedule slots for the given semester.
pub fn upsert_courses(conn: &Connection, semester: &str, courses: &[Course]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute("DELETE FROM course_schedules WHERE semester = ?1", params![semester])?;
    tx.execute("DELETE FROM courses WHERE semester = ?1", params![semester])?;

    for (idx, c) in courses.iter().enumerate() {
        let course_id = if c.id.is_empty() {
            if c.name.is_empty() {
                format!("_unnamed_{}", idx)
            } else {
                format!("_name_{}", c.name)
            }
        } else {
            c.id.clone()
        };

        tx.execute(
            "INSERT INTO courses (semester, course_id, name, instructor, credit, course_type, category_name)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
             ON CONFLICT(semester, course_id) DO UPDATE SET
                name = excluded.name,
                instructor = CASE WHEN excluded.instructor != '' THEN excluded.instructor ELSE courses.instructor END,
                credit = CASE WHEN excluded.credit != '' THEN excluded.credit ELSE courses.credit END,
                course_type = CASE WHEN excluded.course_type != '' THEN excluded.course_type ELSE courses.course_type END",
            params![
                semester,
                course_id,
                &c.name,
                &c.instructor,
                &c.credit,
                &c.course_type,
                "",
            ],
        )?;

        tx.execute(
            "INSERT INTO course_schedules (semester, course_id, day, period, location)
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                semester,
                course_id,
                &c.day,
                &c.period,
                &c.location,
            ],
        )?;
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves schedule courses for the given semester in their registered slot order.
pub fn list_schedule(conn: &Connection, semester: &str) -> Result<Vec<Course>> {
    let mut stmt = conn.prepare(
        "SELECT 
            s.day,
            s.period,
            c.name,
            c.instructor,
            s.location,
            s.course_id,
            c.credit,
            c.course_type
         FROM course_schedules s
         JOIN courses c ON s.semester = c.semester AND s.course_id = c.course_id
         WHERE s.semester = ?1
         ORDER BY s.id ASC",
    )?;

    let rows = stmt.query_map(params![semester], |row| {
        let raw_id: String = row.get(5)?;
        let id = if raw_id.starts_with("_name_") || raw_id.starts_with("_unnamed_") {
            String::new()
        } else {
            raw_id
        };
        Ok(Course {
            day: row.get(0)?,
            period: row.get(1)?,
            name: row.get(2)?,
            instructor: row.get(3)?,
            location: row.get(4)?,
            id,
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

/// Retrieves all distinct semesters that have cached course schedules, ordered descending.
pub fn list_cached_semesters(conn: &Connection) -> Result<Vec<String>> {
    let mut stmt =
        conn.prepare("SELECT DISTINCT semester FROM course_schedules ORDER BY semester DESC")?;
    let rows = stmt.query_map([], |row| row.get(0))?;
    let mut semesters = Vec::new();
    for r in rows {
        semesters.push(r?);
    }
    Ok(semesters)
}

/// Upserts syllabus entries for a specific course.
pub fn upsert_syllabus(
    conn: &Connection,
    semester: &str,
    course_id: &str,
    syls: &[CourseSyllabus],
) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "DELETE FROM course_syllabuses WHERE semester = ?1 AND course_id = ?2",
        params![semester, course_id],
    )?;

    for s in syls {
        if !s.name.is_empty() {
            tx.execute(
                "INSERT INTO courses (semester, course_id, name, instructor, credit, course_type, category_name)
                 VALUES (?1, ?2, '', ?3, '', '', '')
                 ON CONFLICT(semester, course_id) DO UPDATE SET
                    instructor = CASE WHEN courses.instructor = '' THEN excluded.instructor ELSE courses.instructor END",
                params![semester, course_id, &s.name],
            )?;
        }

        tx.execute(
            "INSERT INTO course_syllabuses (
                semester, course_id, instructor_email, objective, schedule_text, score_policy, materials, consultation, remarks
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                semester,
                course_id,
                &s.email,
                &s.objective,
                &s.schedule,
                &s.score_policy,
                &s.materials,
                &s.consultation,
                &s.remarks,
            ],
        )?;
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves syllabus entries for a given course ID.
#[cfg_attr(not(test), allow(dead_code))]
pub fn get_syllabus(conn: &Connection, course_id: &str) -> Result<Vec<CourseSyllabus>> {
    let mut stmt = conn.prepare(
        "SELECT 
            COALESCE(
                (SELECT c.instructor FROM courses c WHERE c.course_id = cs.course_id AND c.instructor != '' LIMIT 1),
                ''
            ) as name,
            cs.instructor_email,
            cs.objective,
            cs.schedule_text,
            cs.score_policy,
            cs.materials,
            cs.consultation,
            cs.remarks
         FROM course_syllabuses cs
         WHERE cs.course_id = ?1
         ORDER BY cs.id ASC",
    )?;

    let rows = stmt.query_map(params![course_id], |row| {
        Ok(CourseSyllabus {
            name: row.get(0)?,
            email: row.get(1)?,
            objective: row.get(2)?,
            schedule: row.get(3)?,
            score_policy: row.get(4)?,
            materials: row.get(5)?,
            consultation: row.get(6)?,
            remarks: row.get(7)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        list.push(r?);
    }
    Ok(list)
}

/// Retrieves all syllabuses grouped by course ID.
pub fn get_all_syllabuses(conn: &Connection) -> Result<HashMap<String, Vec<CourseSyllabus>>> {
    let mut stmt = conn.prepare(
        "SELECT 
            cs.course_id,
            COALESCE(
                (SELECT c.instructor FROM courses c WHERE c.course_id = cs.course_id AND c.instructor != '' LIMIT 1),
                ''
            ) as name,
            cs.instructor_email,
            cs.objective,
            cs.schedule_text,
            cs.score_policy,
            cs.materials,
            cs.consultation,
            cs.remarks
         FROM course_syllabuses cs
         ORDER BY cs.id ASC",
    )?;

    let rows = stmt.query_map([], |row| {
        let cid: String = row.get(0)?;
        let syl = CourseSyllabus {
            name: row.get(1)?,
            email: row.get(2)?,
            objective: row.get(3)?,
            schedule: row.get(4)?,
            score_policy: row.get(5)?,
            materials: row.get(6)?,
            consultation: row.get(7)?,
            remarks: row.get(8)?,
        };
        Ok((cid, syl))
    })?;

    let mut map: HashMap<String, Vec<CourseSyllabus>> = HashMap::new();
    for r in rows {
        let (cid, syl) = r?;
        map.entry(cid).or_default().push(syl);
    }
    Ok(map)
}

/// Upserts student roster for a specific course.
pub fn upsert_students(
    conn: &Connection,
    course_id: &str,
    students: &[CourseStudent],
) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "DELETE FROM course_students WHERE course_id = ?1",
        params![course_id],
    )?;

    if students.is_empty() {
        tx.execute(
            "INSERT INTO course_students (course_id, student_id, student_name)
             VALUES (?1, '', '')",
            params![course_id],
        )?;
    } else {
        for s in students {
            if !s.id.is_empty()
                && s.id != "學員"
                && s.id != "istudyoaa"
                && s.id.chars().any(|c| c.is_ascii_digit())
            {
                tx.execute(
                    "INSERT INTO course_students (course_id, student_id, student_name)
                     VALUES (?1, ?2, ?3)",
                    params![course_id, &s.id, &s.name],
                )?;
            }
        }
    }

    tx.commit()?;
    Ok(())
}

/// Retrieves enrolled students for a given course ID.
#[cfg_attr(not(test), allow(dead_code))]
pub fn get_students(conn: &Connection, course_id: &str) -> Result<Vec<CourseStudent>> {
    let mut stmt = conn.prepare(
        "SELECT student_id, student_name
         FROM course_students
         WHERE course_id = ?1 AND student_id != '' AND student_id != '學員' AND student_id != 'istudyoaa'
         ORDER BY id ASC",
    )?;

    let rows = stmt.query_map(params![course_id], |row| {
        Ok(CourseStudent {
            id: row.get(0)?,
            name: row.get(1)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        let s = r?;
        if s.id.chars().any(|c| c.is_ascii_digit()) {
            list.push(s);
        }
    }
    Ok(list)
}

/// Retrieves all course students grouped by course ID.
pub fn get_all_students(conn: &Connection) -> Result<HashMap<String, Vec<CourseStudent>>> {
    let mut stmt = conn.prepare(
        "SELECT course_id, student_id, student_name
         FROM course_students
         WHERE student_id != '學員' AND student_id != 'istudyoaa'
         ORDER BY id ASC",
    )?;

    let mut map: HashMap<String, Vec<CourseStudent>> = HashMap::new();
    let rows = stmt.query_map([], |row| {
        let cid: String = row.get(0)?;
        let sid: String = row.get(1)?;
        let name: String = row.get(2)?;
        Ok((cid, sid, name))
    })?;

    for r in rows {
        let (cid, sid, name) = r?;
        let list = map.entry(cid).or_default();
        if !sid.is_empty() && sid != "學員" && sid != "istudyoaa" && sid.chars().any(|c| c.is_ascii_digit()) {
            list.push(CourseStudent { id: sid, name });
        }
    }
    Ok(map)
}
