use super::super::*;
use crate::api::models::{Grade, SemesterGrades, SemesterRank, StudentInfo};
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

#[test]
fn test_academic_navigation_and_render() {
    let mut model = AcademicModel::default();
    let cache = LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Default::default(),
        student_info: Some(StudentInfo {
            ranks: vec![
                SemesterRank {
                    semester: "114 - 2 2026 - Spring".to_string(),
                    class_sem: "31/60 (51.7%)".to_string(),
                    class_cum: "23/60 (38.3%)".to_string(),
                    dept_sem: "31/60 (51.7%)".to_string(),
                    dept_cum: "23/60 (38.3%)".to_string(),
                },
                SemesterRank {
                    semester: "114 - 1 2025 - Fall".to_string(),
                    class_sem: "30/61 (49.2%)".to_string(),
                    class_cum: "21/61 (34.4%)".to_string(),
                    dept_sem: "30/61 (49.2%)".to_string(),
                    dept_cum: "21/61 (34.4%)".to_string(),
                },
            ],
            gpas: vec![
                ("114 - 2".to_string(), "3.57".to_string()),
                ("114 - 1".to_string(), "3.56".to_string()),
            ],
        }),
        grades: vec![
            SemesterGrades {
                semester: "114 學年度 第 2 學期".to_string(),
                grades: vec![Grade {
                    name: "系統程式".to_string(),
                    required_elective: "必".to_string(),
                    credits: "3.0".to_string(),
                    score: "85".to_string(),
                    ..Default::default()
                }],
            },
            SemesterGrades {
                semester: "114 學年度 第 1 學期".to_string(),
                grades: vec![Grade {
                    name: "計算機組織".to_string(),
                    required_elective: "必".to_string(),
                    credits: "3.0".to_string(),
                    score: "88".to_string(),
                    ..Default::default()
                }],
            },
        ],
        ..Default::default()
    };

    assert_eq!(model.selected_index, 0);

    // Test navigation
    model.update(KeyEvent::from(KeyCode::Char('j')), &cache);
    assert_eq!(model.selected_index, 1);

    model.update(KeyEvent::from(KeyCode::Char('j')), &cache);
    assert_eq!(model.selected_index, 1); // at boundary

    model.update(KeyEvent::from(KeyCode::Char('k')), &cache);
    assert_eq!(model.selected_index, 0);

    // Test render to TestBackend
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let content = format!("{:?}", buffer);
    assert!(content.contains("歷年總覽"));
    assert!(content.contains("3.57"));
    assert!(content.contains("31/60"));
    assert!(content.contains("學分"));

    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as fg",
                x,
                y
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as bg",
                x,
                y
            );
        }
    }
}

#[test]
fn test_academic_row_count_matches_distinct_semesters() {
    let cache = LocalCache {
        grades: vec![SemesterGrades {
            semester: "114 學年度 第 1 學期".to_string(),
            grades: vec![],
        }],
        student_info: Some(StudentInfo {
            ranks: vec![
                SemesterRank {
                    semester: "114 - 1".to_string(),
                    ..Default::default()
                },
                SemesterRank {
                    semester: "113 - 2".to_string(),
                    ..Default::default()
                },
            ],
            gpas: vec![],
        }),
        ..Default::default()
    };
    assert_eq!(AcademicModel::row_count(&cache), 2);
}
