use super::utils::setup_memory_db;

#[test]
fn test_table_creation() {
    let conn = setup_memory_db();

    // Verify all expected tables exist in sqlite_master
    let expected_tables = [
        "courses",
        "course_schedules",
        "course_syllabuses",
        "course_students",
        "grades",
        "student_ranks",
        "student_gpas",
        "meta",
        "calendar_events",
        "campus_courses",
        "planned_courses",
        "withdrawal_stats",
    ];

    for table in expected_tables {
        let count: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = ?1",
                [table],
                |row| row.get(0),
            )
            .expect("query sqlite_master");
        assert_eq!(count, 1, "Table '{}' should exist", table);
    }
}
