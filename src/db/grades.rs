use anyhow::Result;
use rusqlite::{Connection, params};

use crate::api::models::{Grade, SemesterGrades};

/// Upserts grades for the given semesters.
pub fn upsert_grades(conn: &Connection, semester_grades: &[SemesterGrades]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    for sg in semester_grades {
        tx.execute(
            "DELETE FROM grades WHERE semester = ?1",
            params![&sg.semester],
        )?;
        for g in &sg.grades {
            tx.execute(
                "INSERT INTO grades (
                    semester, course_id, course_name, required_elective, credits, score, category_symbol, category_name
                ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                params![
                    &sg.semester,
                    &g.code,
                    &g.name,
                    &g.required_elective,
                    &g.credits,
                    &g.score,
                    &g.category_symbol,
                    &g.category_name,
                ],
            )?;
        }
    }
    tx.commit()?;
    Ok(())
}

/// Retrieves all semester grades ordered by original snapshot/entry order.
pub fn list_semesters(conn: &Connection) -> Result<Vec<SemesterGrades>> {
    let mut stmt = conn.prepare(
        "SELECT 
            semester,
            course_id,
            course_name,
            required_elective,
            credits,
            score,
            category_symbol,
            category_name
         FROM grades
         ORDER BY id ASC",
    )?;

    let rows = stmt.query_map([], |row| {
        let semester: String = row.get(0)?;
        let grade = Grade {
            code: row.get(1)?,
            name: row.get(2)?,
            required_elective: row.get(3)?,
            credits: row.get(4)?,
            score: row.get(5)?,
            category_symbol: row.get(6)?,
            category_name: row.get(7)?,
        };
        Ok((semester, grade))
    })?;

    let mut result: Vec<SemesterGrades> = Vec::new();
    for r in rows {
        let (semester, grade) = r?;
        if let Some(existing) = result.iter_mut().find(|sg| sg.semester == semester) {
            existing.grades.push(grade);
        } else {
            result.push(SemesterGrades {
                semester,
                grades: vec![grade],
            });
        }
    }

    Ok(result)
}
