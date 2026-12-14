use super::utils::setup_memory_db;
use crate::api::models::Course;
use crate::db::courses::{list_cached_semesters, list_schedule, upsert_courses};

#[test]
fn test_multi_semester_schedule_isolation_and_listing() {
    let conn = setup_memory_db();

    // Verify empty list initially
    let empty_semesters = list_cached_semesters(&conn).expect("list cached semesters empty");
    assert!(empty_semesters.is_empty());

    let courses_112_2 = vec![Course {
        day: "星期二".to_string(),
        period: "2".to_string(),
        name: "機率與統計".to_string(),
        instructor: "李教授".to_string(),
        location: "綜科101".to_string(),
        id: "210001".to_string(),
        credit: "3.0".to_string(),
        course_type: "必修".to_string(),
    }];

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

    let courses_113_2 = vec![Course {
        day: "星期四".to_string(),
        period: "5".to_string(),
        name: "作業系統".to_string(),
        instructor: "張教授".to_string(),
        location: "綜科201".to_string(),
        id: "310002".to_string(),
        credit: "3.0".to_string(),
        course_type: "選修".to_string(),
    }];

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
    let updated_113_1 = vec![Course {
        day: "星期五".to_string(),
        period: "7".to_string(),
        name: "專題研究".to_string(),
        instructor: "陳教授".to_string(),
        location: "綜科501".to_string(),
        id: "310099".to_string(),
        credit: "2.0".to_string(),
        course_type: "選修".to_string(),
    }];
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
