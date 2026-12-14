use super::super::*;
use crate::api::models::Grade;

#[test]
fn test_calculate_categorized_credits() {
    let grades = vec![
        Grade {
            name: "系統程式".to_string(),
            required_elective: "必".to_string(),
            credits: "3.0".to_string(),
            score: "85".to_string(),
            category_symbol: "▲".to_string(),
            category_name: "專業必修".to_string(),
            ..Default::default()
        },
        Grade {
            name: "演算法".to_string(),
            required_elective: "選".to_string(),
            credits: "3.0".to_string(),
            score: "55".to_string(), // failed
            category_symbol: "★".to_string(),
            category_name: "專業選修".to_string(),
            ..Default::default()
        },
        Grade {
            name: "英文閱讀".to_string(),
            required_elective: "必".to_string(),
            credits: "2.0".to_string(),
            score: "80".to_string(),
            category_symbol: "△".to_string(),
            category_name: "校訂必修".to_string(),
            ..Default::default()
        },
        Grade {
            name: "音樂概論".to_string(),
            required_elective: "通".to_string(),
            credits: "2.0".to_string(),
            score: "90".to_string(),
            category_symbol: "◇".to_string(),
            category_name: "博雅通識".to_string(),
            ..Default::default()
        },
        Grade {
            name: "經濟學概論".to_string(),
            required_elective: "選".to_string(),
            credits: "3.0".to_string(),
            score: "85".to_string(),
            category_symbol: "☆".to_string(),
            category_name: "系外選修".to_string(),
            ..Default::default()
        },
    ];

    let cat = calculate_categorized_credits(&grades);
    assert_eq!(cat.major_required, (3.0, 3.0));
    assert_eq!(cat.major_elective, (0.0, 3.0)); // 0 passed, 3 taken
    assert_eq!(cat.general_required, (2.0, 2.0));
    assert_eq!(cat.general_education, (2.0, 2.0));
    assert_eq!(cat.outside_elective, (3.0, 3.0));
    assert_eq!(cat.total_passed(), 10.0);
    assert_eq!(cat.total_taken(), 13.0);
}
