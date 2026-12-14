use super::utils::setup_memory_db;
use crate::api::models::Course;
use crate::db::courses::{list_schedule, upsert_courses};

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
