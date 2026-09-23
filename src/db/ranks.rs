use anyhow::Result;
use rusqlite::{Connection, params};

use crate::api::models::{SemesterRank, StudentInfo};

/// Upserts student class and department ranking per semester.
pub fn upsert_ranks(conn: &Connection, ranks: &[SemesterRank]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    for r in ranks {
        tx.execute(
            "DELETE FROM student_ranks WHERE semester = ?1",
            params![&r.semester],
        )?;
        tx.execute(
            "INSERT INTO student_ranks (semester, class_sem, class_cum, dept_sem, dept_cum)
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                &r.semester,
                &r.class_sem,
                &r.class_cum,
                &r.dept_sem,
                &r.dept_cum,
            ],
        )?;
    }
    tx.commit()?;
    Ok(())
}

/// Upserts student GPAs per semester.
pub fn upsert_gpas(conn: &Connection, gpas: &[(String, String)]) -> Result<()> {
    let tx = conn.unchecked_transaction()?;
    for (sem, gpa) in gpas {
        tx.execute(
            "DELETE FROM student_gpas WHERE semester = ?1",
            params![sem],
        )?;
        tx.execute(
            "INSERT INTO student_gpas (semester, gpa) VALUES (?1, ?2)",
            params![sem, gpa],
        )?;
    }
    tx.commit()?;
    Ok(())
}

/// Retrieves the latest student ranking and GPA info, if any exists.
pub fn latest_student_info(conn: &Connection) -> Result<Option<StudentInfo>> {
    let mut stmt = conn.prepare(
        "SELECT semester, class_sem, class_cum, dept_sem, dept_cum
         FROM student_ranks
         ORDER BY id ASC",
    )?;

    let rank_rows = stmt.query_map([], |row| {
        Ok(SemesterRank {
            semester: row.get(0)?,
            class_sem: row.get(1)?,
            class_cum: row.get(2)?,
            dept_sem: row.get(3)?,
            dept_cum: row.get(4)?,
        })
    })?;

    let mut ranks = Vec::new();
    for r in rank_rows {
        ranks.push(r?);
    }

    let mut stmt = conn.prepare("SELECT semester, gpa FROM student_gpas ORDER BY id ASC")?;
    let gpa_rows = stmt.query_map([], |row| {
        let sem: String = row.get(0)?;
        let gpa: String = row.get(1)?;
        Ok((sem, gpa))
    })?;

    let mut gpas = Vec::new();
    for g in gpa_rows {
        gpas.push(g?);
    }

    if ranks.is_empty() && gpas.is_empty() {
        Ok(None)
    } else {
        Ok(Some(StudentInfo { ranks, gpas }))
    }
}
