use anyhow::Result;
use rusqlite::Connection;

/// Creates the required tables in SQLite if they don't already exist.
pub fn create_tables(conn: &Connection) -> Result<()> {
    conn.execute_batch(
        r#"
        CREATE TABLE IF NOT EXISTS courses (
            semester TEXT NOT NULL,
            course_id TEXT NOT NULL,
            name TEXT NOT NULL,
            instructor TEXT NOT NULL,
            credit TEXT NOT NULL,
            course_type TEXT NOT NULL,
            category_name TEXT NOT NULL,
            PRIMARY KEY (semester, course_id)
        );

        CREATE TABLE IF NOT EXISTS course_schedules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            semester TEXT NOT NULL,
            course_id TEXT NOT NULL,
            day TEXT NOT NULL,
            period TEXT NOT NULL,
            location TEXT NOT NULL,
            FOREIGN KEY (semester, course_id) REFERENCES courses(semester, course_id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS course_syllabuses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            semester TEXT NOT NULL,
            course_id TEXT NOT NULL,
            instructor_email TEXT NOT NULL,
            objective TEXT NOT NULL,
            schedule_text TEXT NOT NULL,
            score_policy TEXT NOT NULL,
            materials TEXT NOT NULL,
            consultation TEXT NOT NULL,
            remarks TEXT NOT NULL,
            fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS grades (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            semester TEXT NOT NULL,
            course_id TEXT NOT NULL,
            course_name TEXT NOT NULL,
            required_elective TEXT NOT NULL,
            credits TEXT NOT NULL,
            score TEXT NOT NULL,
            category_symbol TEXT NOT NULL,
            category_name TEXT NOT NULL,
            snapshot_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS student_ranks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            semester TEXT NOT NULL,
            class_sem TEXT NOT NULL,
            class_cum TEXT NOT NULL,
            dept_sem TEXT NOT NULL,
            dept_cum TEXT NOT NULL,
            snapshot_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS student_gpas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            semester TEXT NOT NULL,
            gpa TEXT NOT NULL,
            snapshot_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS course_students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id TEXT NOT NULL,
            student_id TEXT NOT NULL,
            student_name TEXT NOT NULL,
            fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS calendar_events (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            all_day INTEGER NOT NULL,
            place TEXT,
            content TEXT,
            creator_name TEXT
        );
        "#,
    )?;
    Ok(())
}

/// Clears all stored data from tables while preserving schema definition.
pub fn drop_all_data(conn: &Connection) -> Result<()> {
    conn.execute_batch(
        r#"
        DELETE FROM course_schedules;
        DELETE FROM courses;
        DELETE FROM course_syllabuses;
        DELETE FROM course_students;
        DELETE FROM grades;
        DELETE FROM student_ranks;
        DELETE FROM student_gpas;
        DELETE FROM calendar_events;
        DELETE FROM meta;
        "#,
    )?;
    Ok(())
}
