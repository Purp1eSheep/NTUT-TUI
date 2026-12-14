use chrono::NaiveDate;

use super::utils::setup_memory_db;
use crate::api::models::{
    CalendarEvent, CampusCourse, CampusCourseName, Course, Grade, SemesterGrades,
    WithdrawalStatItem,
};
use crate::db::{calendar, courses, explore, grades, meta, ranks, schema};
use courses::{get_all_students, get_all_syllabuses, list_schedule, upsert_courses};
use explore::{
    list_campus_courses, list_planned_courses, list_withdrawal_stats, save_planned_courses,
    upsert_campus_courses, upsert_withdrawal_stats,
};
use grades::{list_semesters, upsert_grades};
use meta::{get_meta, set_meta};
use ranks::latest_student_info;
use schema::drop_all_data;

#[test]
fn test_drop_all_data() {
    let conn = setup_memory_db();

    // Populate data
    set_meta(&conn, "key1", "val1").expect("set meta");
    let courses = vec![Course {
        day: "星期一".to_string(),
        period: "1".to_string(),
        name: "測試課程".to_string(),
        instructor: "老師".to_string(),
        location: "教室".to_string(),
        id: "999999".to_string(),
        credit: "1.0".to_string(),
        course_type: "".to_string(),
    }];
    upsert_courses(&conn, "113-1", &courses).expect("upsert courses");

    let grades = vec![SemesterGrades {
        semester: "113-1".to_string(),
        grades: vec![Grade {
            code: "999999".to_string(),
            name: "測試課程".to_string(),
            required_elective: "".to_string(),
            credits: "1.0".to_string(),
            score: "100".to_string(),
            category_symbol: "".to_string(),
            category_name: "".to_string(),
        }],
    }];
    upsert_grades(&conn, &grades).expect("upsert grades");

    let ev_dt = NaiveDate::from_ymd_opt(2026, 9, 25)
        .unwrap()
        .and_hms_opt(0, 0, 0)
        .unwrap();
    calendar::upsert_calendar_events(
        &conn,
        &[CalendarEvent {
            id: 1,
            title: "校慶".to_string(),
            start: ev_dt,
            end: ev_dt,
            all_day: true,
            ..Default::default()
        }],
    )
    .expect("upsert calendar");

    upsert_campus_courses(
        &conn,
        "113-1",
        &[CampusCourse {
            id: "C1".to_string(),
            name: CampusCourseName {
                zh: "校課".to_string(),
                en: None,
            },
            ..Default::default()
        }],
    )
    .expect("upsert campus courses");
    save_planned_courses(&conn, "113-1", &courses).expect("save planned courses");
    upsert_withdrawal_stats(
        &conn,
        &[WithdrawalStatItem {
            name: "王老師".to_string(),
            withdraw: 1,
            people: 10,
            rate: 10.0,
            rate_percent: "10%".to_string(),
        }],
    )
    .expect("upsert withdrawal stats");

    // Clear everything
    drop_all_data(&conn).expect("drop all data");

    assert!(get_meta(&conn, "key1").expect("get meta").is_none());
    assert!(
        list_schedule(&conn, "113-1")
            .expect("list schedule")
            .is_empty()
    );
    assert!(list_semesters(&conn).expect("list semesters").is_empty());
    assert!(latest_student_info(&conn).expect("student info").is_none());
    assert!(
        get_all_syllabuses(&conn)
            .expect("all syllabuses")
            .is_empty()
    );
    assert!(get_all_students(&conn).expect("all students").is_empty());
    assert!(
        calendar::list_all_calendar_events(&conn)
            .expect("calendar")
            .is_empty()
    );
    assert!(
        list_campus_courses(&conn, "113-1")
            .expect("campus")
            .is_empty()
    );
    assert!(
        list_planned_courses(&conn, "113-1")
            .expect("planned")
            .is_empty()
    );
    assert!(list_withdrawal_stats(&conn).expect("withdrawal").is_empty());

    // Verify tables still exist and work
    set_meta(&conn, "after_drop", "works").expect("set meta after drop");
    assert_eq!(
        get_meta(&conn, "after_drop")
            .expect("get meta after drop")
            .as_deref(),
        Some("works")
    );
}
