use super::utils::setup_memory_db;
use crate::api::models::{Grade, SemesterGrades};
use crate::db::grades::{list_semesters, upsert_grades};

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
