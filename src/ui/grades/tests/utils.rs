use crate::api::models::{Grade, SemesterGrades};
use crate::ui::app::LocalCache;

pub(crate) fn make_test_cache() -> LocalCache {
    LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-21 12:00".to_string(),
        student_info: None,
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Default::default(),
        grades: vec![
            SemesterGrades {
                semester: "114 學年度 第 2 學期 (2026 - Spring)".to_string(),
                grades: vec![
                    Grade {
                        name: "微算機系統".to_string(),
                        required_elective: "必".to_string(),
                        credits: "3.0".to_string(),
                        score: "91".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "軟體工程".to_string(),
                        required_elective: "選".to_string(),
                        credits: "3.0".to_string(),
                        score: "55".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "音樂概論".to_string(),
                        required_elective: "通".to_string(),
                        credits: "2.0".to_string(),
                        score: "".to_string(),
                        ..Default::default()
                    },
                ],
            },
            SemesterGrades {
                semester: "114 學年度 第 1 學期 (2025 - Fall)".to_string(),
                grades: vec![Grade {
                    name: "體育".to_string(),
                    required_elective: "必".to_string(),
                    credits: "1.0".to_string(),
                    score: "通過".to_string(),
                    ..Default::default()
                }],
            },
        ],
        ..Default::default()
    }
}
