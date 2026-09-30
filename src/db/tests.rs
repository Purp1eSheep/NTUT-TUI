use rusqlite::Connection;
use std::fs;

use crate::api::models::{Course, CourseStudent, CourseSyllabus, Grade, SemesterGrades, SemesterRank};
use crate::db::{courses, grades, meta, ranks, schema};
use courses::{
    get_all_students, get_all_syllabuses, get_students, get_syllabus, list_cached_semesters,
    list_schedule, upsert_courses, upsert_students, upsert_syllabus,
};
use grades::{list_semesters, upsert_grades};
use meta::{get_meta, migrate_from_json, set_meta};
use ranks::{latest_student_info, upsert_gpas, upsert_ranks};
use schema::drop_all_data;

fn setup_memory_db() -> Connection {
    let conn = Connection::open_in_memory().expect("open in-memory db");
    conn.execute_batch("PRAGMA foreign_keys = ON;").expect("enable foreign keys");
    schema::create_tables(&conn).expect("create tables");
    conn
}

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

#[test]
fn test_course_upsert_and_list_roundtrip() {
    let conn = setup_memory_db();

    let courses = vec![
        Course {
            day: "星期一".to_string(),
            period: "1".to_string(),
            name: "計算機組織".to_string(),
            instructor: "林教授".to_string(),
            location: "綜科312".to_string(),
            id: "310001".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        },
        Course {
            day: "星期三".to_string(),
            period: "3".to_string(),
            name: "計算機組織".to_string(),
            instructor: "林教授".to_string(),
            location: "綜科312".to_string(),
            id: "310001".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        },
        Course {
            day: "".to_string(),
            period: "".to_string(),
            name: "服務學習".to_string(),
            instructor: "陳教官".to_string(),
            location: "".to_string(),
            id: "".to_string(),
            credit: "0.0".to_string(),
            course_type: "△".to_string(),
        },
    ];

    upsert_courses(&conn, "113-1", &courses).expect("upsert courses");
    let loaded = list_schedule(&conn, "113-1").expect("list schedule");

    assert_eq!(loaded.len(), courses.len());
    assert_eq!(loaded, courses);

    // Verify empty semester returns empty list
    let other = list_schedule(&conn, "113-2").expect("list schedule empty semester");
    assert!(other.is_empty());
}

#[test]
fn test_multi_semester_schedule_isolation_and_listing() {
    let conn = setup_memory_db();

    // Verify empty list initially
    let empty_semesters = list_cached_semesters(&conn).expect("list cached semesters empty");
    assert!(empty_semesters.is_empty());

    let courses_112_2 = vec![
        Course {
            day: "星期二".to_string(),
            period: "2".to_string(),
            name: "機率與統計".to_string(),
            instructor: "李教授".to_string(),
            location: "綜科101".to_string(),
            id: "210001".to_string(),
            credit: "3.0".to_string(),
            course_type: "必修".to_string(),
        },
    ];

    let courses_113_1 = vec![
        Course {
            day: "星期一".to_string(),
            period: "1".to_string(),
            name: "計算機組織".to_string(),
            instructor: "林教授".to_string(),
            location: "綜科312".to_string(),
            id: "310001".to_string(),
            credit: "3.0".to_string(),
            course_type: "必修".to_string(),
        },
        Course {
            day: "星期三".to_string(),
            period: "3".to_string(),
            name: "計算機組織".to_string(),
            instructor: "林教授".to_string(),
            location: "綜科312".to_string(),
            id: "310001".to_string(),
            credit: "3.0".to_string(),
            course_type: "必修".to_string(),
        },
    ];

    let courses_113_2 = vec![
        Course {
            day: "星期四".to_string(),
            period: "5".to_string(),
            name: "作業系統".to_string(),
            instructor: "張教授".to_string(),
            location: "綜科201".to_string(),
            id: "310002".to_string(),
            credit: "3.0".to_string(),
            course_type: "選修".to_string(),
        },
    ];

    // Upsert out of chronological order
    upsert_courses(&conn, "113-1", &courses_113_1).expect("upsert 113-1");
    upsert_courses(&conn, "112-2", &courses_112_2).expect("upsert 112-2");
    upsert_courses(&conn, "113-2", &courses_113_2).expect("upsert 113-2");

    // Verify distinct semesters ordered descending
    let cached_semesters = list_cached_semesters(&conn).expect("list cached semesters");
    assert_eq!(cached_semesters, vec!["113-2", "113-1", "112-2"]);

    // Verify independent retrieval and isolation
    let loaded_112_2 = list_schedule(&conn, "112-2").expect("load 112-2");
    assert_eq!(loaded_112_2, courses_112_2);

    let loaded_113_1 = list_schedule(&conn, "113-1").expect("load 113-1");
    assert_eq!(loaded_113_1, courses_113_1);

    let loaded_113_2 = list_schedule(&conn, "113-2").expect("load 113-2");
    assert_eq!(loaded_113_2, courses_113_2);

    // Verify overwriting one semester does not affect other semesters
    let updated_113_1 = vec![
        Course {
            day: "星期五".to_string(),
            period: "7".to_string(),
            name: "專題研究".to_string(),
            instructor: "陳教授".to_string(),
            location: "綜科501".to_string(),
            id: "310099".to_string(),
            credit: "2.0".to_string(),
            course_type: "選修".to_string(),
        },
    ];
    upsert_courses(&conn, "113-1", &updated_113_1).expect("update 113-1");

    assert_eq!(
        list_schedule(&conn, "113-1").expect("load updated 113-1"),
        updated_113_1
    );
    assert_eq!(
        list_schedule(&conn, "112-2").expect("load 112-2 unchanged"),
        courses_112_2
    );
    assert_eq!(
        list_schedule(&conn, "113-2").expect("load 113-2 unchanged"),
        courses_113_2
    );
}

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

#[test]
fn test_grades_upsert_and_list() {
    let conn = setup_memory_db();

    let semester_grades = vec![
        SemesterGrades {
            semester: "112-2".to_string(),
            grades: vec![Grade {
                code: "310001".to_string(),
                name: "微積分(二)".to_string(),
                required_elective: "必修".to_string(),
                credits: "3.0".to_string(),
                score: "85".to_string(),
                category_symbol: "▲".to_string(),
                category_name: "專業必修".to_string(),
            }],
        },
        SemesterGrades {
            semester: "113-1".to_string(),
            grades: vec![
                Grade {
                    code: "310002".to_string(),
                    name: "資料結構".to_string(),
                    required_elective: "必修".to_string(),
                    credits: "3.0".to_string(),
                    score: "92".to_string(),
                    category_symbol: "▲".to_string(),
                    category_name: "專業必修".to_string(),
                },
                Grade {
                    code: "310003".to_string(),
                    name: "密碼學概論".to_string(),
                    required_elective: "選修".to_string(),
                    credits: "3.0".to_string(),
                    score: "88".to_string(),
                    category_symbol: "★".to_string(),
                    category_name: "專業選修".to_string(),
                },
            ],
        },
    ];

    upsert_grades(&conn, &semester_grades).expect("upsert grades");
    let loaded = list_semesters(&conn).expect("list semesters");

    assert_eq!(loaded.len(), 2);
    assert_eq!(loaded, semester_grades);
}

#[test]
fn test_rank_gpa_upsert_and_retrieve() {
    let conn = setup_memory_db();

    // Initially none
    let empty_info = latest_student_info(&conn).expect("empty student info");
    assert!(empty_info.is_none());

    let ranks = vec![
        SemesterRank {
            semester: "113-1".to_string(),
            class_sem: "2/50 (4%)".to_string(),
            class_cum: "3/50 (6%)".to_string(),
            dept_sem: "5/100 (5%)".to_string(),
            dept_cum: "8/100 (8%)".to_string(),
        },
        SemesterRank {
            semester: "112-2".to_string(),
            class_sem: "4/50 (8%)".to_string(),
            class_cum: "4/50 (8%)".to_string(),
            dept_sem: "9/100 (9%)".to_string(),
            dept_cum: "9/100 (9%)".to_string(),
        },
    ];

    let gpas = vec![
        ("113-1".to_string(), "3.92".to_string()),
        ("112-2".to_string(), "3.85".to_string()),
    ];

    upsert_ranks(&conn, &ranks).expect("upsert ranks");
    upsert_gpas(&conn, &gpas).expect("upsert gpas");

    let loaded = latest_student_info(&conn).expect("latest student info");
    assert!(loaded.is_some());
    let info = loaded.unwrap();
    assert_eq!(info.ranks, ranks);
    assert_eq!(info.gpas, gpas);
}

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

    let temp_path = std::env::temp_dir().join("test_ntut_cache_migration.json");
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
    let info = latest_student_info(&conn).expect("student info").expect("must exist");
    assert_eq!(info.ranks.len(), 1);
    assert_eq!(info.ranks[0].class_sem, "1/50 (2%)");
    assert_eq!(info.gpas, vec![("113-1".to_string(), "4.00".to_string())]);

    // Check syllabus
    let syl = get_syllabus(&conn, "310099").expect("get syllabus");
    assert_eq!(syl.len(), 1);
    assert_eq!(syl[0].materials, "CLRS");
}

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

    // Clear everything
    drop_all_data(&conn).expect("drop all data");

    assert!(get_meta(&conn, "key1").expect("get meta").is_none());
    assert!(list_schedule(&conn, "113-1").expect("list schedule").is_empty());
    assert!(list_semesters(&conn).expect("list semesters").is_empty());
    assert!(latest_student_info(&conn).expect("student info").is_none());
    assert!(get_all_syllabuses(&conn).expect("all syllabuses").is_empty());
    assert!(get_all_students(&conn).expect("all students").is_empty());

    // Verify tables still exist and work
    set_meta(&conn, "after_drop", "works").expect("set meta after drop");
    assert_eq!(
        get_meta(&conn, "after_drop").expect("get meta after drop").as_deref(),
        Some("works")
    );
}

#[test]
fn test_students_upsert_and_get() {
    let conn = setup_memory_db();

    let students = vec![
        CourseStudent {
            id: "111360109".to_string(),
            name: "何承軒".to_string(),
        },
        CourseStudent {
            id: "111592347".to_string(),
            name: "王大同".to_string(),
        },
    ];

    upsert_students(&conn, "352902", &students).expect("upsert students");

    let retrieved = get_students(&conn, "352902").expect("get students");
    assert_eq!(retrieved.len(), 2);
    assert_eq!(retrieved[0].id, "111360109");
    assert_eq!(retrieved[0].name, "何承軒");
    assert_eq!(retrieved[1].id, "111592347");
    assert_eq!(retrieved[1].name, "王大同");

    let all_map = get_all_students(&conn).expect("get all students");
    assert_eq!(all_map.get("352902").map(|v| v.len()), Some(2));

    // Test upserting empty roster (e.g. course not on iStudy or 0 enrolled)
    upsert_students(&conn, "999999", &[]).expect("upsert empty students");
    let retrieved_empty = get_students(&conn, "999999").expect("get empty students");
    assert_eq!(retrieved_empty.len(), 0);

    let all_map_after_empty = get_all_students(&conn).expect("get all students after empty");
    // Crucial: 999999 exists in map as empty Vec (distinguishing cached empty from unfetched None)
    assert_eq!(all_map_after_empty.get("999999").map(|v| v.len()), Some(0));
}
