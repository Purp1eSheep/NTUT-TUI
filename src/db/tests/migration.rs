use std::fs;

use super::utils::setup_memory_db;
use crate::db::{courses, grades, meta, ranks};
use courses::{get_syllabus, list_schedule};
use grades::list_semesters;
use meta::{get_meta, migrate_from_json};
use ranks::latest_student_info;

#[test]
fn test_json_migration() {
    let conn = setup_memory_db();

    let json_content = r#"{
        "schedule": [
            {
                "day": "星期二",
                "period": "5",
                "name": "演算法",
                "instructor": "黃教授",
                "location": "綜科410",
                "id": "310099",
                "credit": "3.0",
                "course_type": "▲"
            }
        ],
        "grades": [
            {
                "semester": "113-1",
                "grades": [
                    {
                        "name": "演算法",
                        "required_elective": "必修",
                        "credits": "3.0",
                        "score": "95",
                        "code": "310099",
                        "category_symbol": "▲",
                        "category_name": "專業必修"
                    }
                ]
            }
        ],
        "student_info": {
            "ranks": [
                {
                    "semester": "113-1",
                    "class_sem": "1/50 (2%)",
                    "class_cum": "1/50 (2%)",
                    "dept_sem": "2/100 (2%)",
                    "dept_cum": "2/100 (2%)"
                }
            ],
            "gpas": [
                ["113-1", "4.00"]
            ]
        },
        "syllabuses": {
            "310099": [
                {
                    "name": "黃教授",
                    "email": "huang@ntut.edu.tw",
                    "objective": "Understand algorithms.",
                    "schedule": "Week 1: Complexity",
                    "scorePolicy": "Exam 100%",
                    "materials": "CLRS",
                    "consultation": "Wed 10-12",
                    "remarks": ""
                }
            ]
        },
        "last_updated": "2026-09-23 20:00"
    }"#;

    let unique_id = format!("test_ntut_cache_migration_{}.json", std::process::id());
    let temp_path = std::env::temp_dir().join(unique_id);
    fs::write(&temp_path, json_content).expect("write json");

    let result = migrate_from_json(&conn, &temp_path);
    let _ = fs::remove_file(&temp_path);
    result.expect("migrate from json");

    // Check meta
    let last_updated = get_meta(&conn, "last_updated").expect("get meta");
    assert_eq!(last_updated.as_deref(), Some("2026-09-23 20:00"));

    // Check schedule
    let schedule = list_schedule(&conn, "113-1").expect("list schedule");
    assert_eq!(schedule.len(), 1);
    assert_eq!(schedule[0].name, "演算法");
    assert_eq!(schedule[0].id, "310099");

    // Check grades
    let grades = list_semesters(&conn).expect("list grades");
    assert_eq!(grades.len(), 1);
    assert_eq!(grades[0].grades[0].score, "95");

    // Check student info
    let info = latest_student_info(&conn)
        .expect("student info")
        .expect("must exist");
    assert_eq!(info.ranks.len(), 1);
    assert_eq!(info.ranks[0].class_sem, "1/50 (2%)");
    assert_eq!(info.gpas, vec![("113-1".to_string(), "4.00".to_string())]);

    // Check syllabus
    let syl = get_syllabus(&conn, "310099").expect("get syllabus");
    assert_eq!(syl.len(), 1);
    assert_eq!(syl[0].materials, "CLRS");
}
