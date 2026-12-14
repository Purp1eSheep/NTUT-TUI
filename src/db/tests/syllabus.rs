use super::utils::setup_memory_db;
use crate::api::models::CourseSyllabus;
use crate::db::courses::{get_all_syllabuses, get_syllabus, upsert_syllabus};

#[test]
fn test_syllabus_upsert_and_get() {
    let conn = setup_memory_db();

    let syls = vec![CourseSyllabus {
        name: "劉建宏".to_string(),
        email: "cliu@ntut.edu.tw".to_string(),
        objective: "Introduce database concepts.".to_string(),
        schedule: "Week 1: Introduction".to_string(),
        score_policy: "Midterm: 30%, Final: 30%, Homework: 40%".to_string(),
        materials: "Fundamentals of Database Systems".to_string(),
        consultation: "Mon 14:00-16:00".to_string(),
        remarks: "Online link will be provided".to_string(),
    }];

    upsert_syllabus(&conn, "113-1", "362048", &syls).expect("upsert syllabus");

    let loaded = get_syllabus(&conn, "362048").expect("get syllabus");
    assert_eq!(loaded.len(), 1);
    assert_eq!(loaded[0], syls[0]);

    let all = get_all_syllabuses(&conn).expect("get all syllabuses");
    assert_eq!(all.len(), 1);
    assert!(all.contains_key("362048"));
    assert_eq!(all["362048"], syls);
}
