use super::super::*;
use super::utils::make_test_cache;
use crate::api::models::Grade;
use crate::ui::grades::summary::detect_department_code_from_grades;

#[test]
fn test_calculate_semester_and_overall_summary() {
    let cache = make_test_cache();
    let sem0_summary = calculate_semester_summary(&cache.grades[0].grades);
    assert_eq!(sem0_summary.total_credits, 8.0);
    assert_eq!(sem0_summary.passed_credits, 3.0);
    // (91*3 + 55*3) / (3+3) = (273 + 165) / 6 = 438 / 6 = 73.0
    assert_eq!(sem0_summary.weighted_avg, Some(73.0));

    let (total_sems, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);
    assert_eq!(total_sems, 2);
    assert_eq!(total_credits, 9.0);
    assert_eq!(passed_credits, 4.0);
}

#[test]
fn test_detect_department_code_handles_non_ascii_safely() {
    let grades = vec![
        Grade {
            name: "中文課名".to_string(),
            required_elective: "必".to_string(),
            credits: "2.0".to_string(),
            score: "85".to_string(),
            code: "a課".to_string(),
            ..Default::default()
        },
        Grade {
            name: "中文字碼".to_string(),
            required_elective: "必".to_string(),
            credits: "3.0".to_string(),
            score: "90".to_string(),
            code: "中文字碼".to_string(),
            ..Default::default()
        },
        Grade {
            name: "演算法".to_string(),
            required_elective: "必".to_string(),
            credits: "3.0".to_string(),
            score: "95".to_string(),
            code: "5901234".to_string(),
            ..Default::default()
        },
    ];
    let dept = detect_department_code_from_grades(&grades);
    assert!(dept.is_some());
}
