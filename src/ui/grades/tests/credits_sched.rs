use super::super::*;
use crate::api::models::Course;

#[test]
fn test_calculate_schedule_credits() {
    let courses = vec![
        Course {
            name: "資料庫系統".to_string(),
            id: "362048".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
            day: "週三".to_string(),
            period: "2~4".to_string(),
            ..Default::default()
        },
        // Duplicate entry for different day/period, must NOT count twice
        Course {
            name: "資料庫系統".to_string(),
            id: "362048".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
            day: "週五".to_string(),
            period: "2".to_string(),
            ..Default::default()
        },
        Course {
            name: "物聯網安全技術".to_string(),
            id: "364890".to_string(),
            credit: "3.0".to_string(),
            course_type: "★".to_string(),
            ..Default::default()
        },
        Course {
            name: "創業概論".to_string(),
            id: "366814".to_string(),
            credit: "2.0".to_string(),
            course_type: "△".to_string(),
            ..Default::default()
        },
        Course {
            name: "生命科學概論".to_string(),
            id: "367001".to_string(),
            credit: "2.0".to_string(),
            course_type: "◇".to_string(),
            ..Default::default()
        },
        Course {
            name: "行銷管理".to_string(),
            id: "368001".to_string(),
            credit: "3.0".to_string(),
            course_type: "☆".to_string(),
            ..Default::default()
        },
    ];

    let preview = calculate_schedule_credits(&courses);
    assert_eq!(preview.courses_count, 5);
    assert_eq!(preview.total, 13.0);
    assert_eq!(preview.general_required, 2.0);
    assert_eq!(preview.general_education, 2.0);
    assert_eq!(preview.major_required, 3.0);
    assert_eq!(preview.major_elective, 3.0);
    assert_eq!(preview.outside_elective, 3.0);
}
