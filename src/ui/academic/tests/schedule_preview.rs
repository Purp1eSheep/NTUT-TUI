use super::super::*;
use crate::api::models::{Course, Grade, SemesterGrades, StudentInfo};
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

#[test]
fn test_academic_with_schedule_preview() {
    let mut model = AcademicModel::default();
    let cache = LocalCache {
        schedule: vec![
            Course {
                id: "310001".to_string(),
                name: "進階軟體工程".to_string(),
                instructor: "王教授".to_string(),
                location: "宏裕 301".to_string(),
                day: "1".to_string(),
                period: "2".to_string(),
                credit: "3.0".to_string(),
                course_type: "▲ 專業必修".to_string(),
            },
            Course {
                id: "310002".to_string(),
                name: "雲端計算實務".to_string(),
                instructor: "李教授".to_string(),
                location: "宏裕 302".to_string(),
                day: "2".to_string(),
                period: "3".to_string(),
                credit: "3.0".to_string(),
                course_type: "★ 專業選修".to_string(),
            },
        ],
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        student_info: Some(StudentInfo {
            ranks: vec![],
            gpas: vec![],
        }),
        grades: vec![SemesterGrades {
            semester: "113 學年度 第 2 學期".to_string(),
            grades: vec![Grade {
                name: "計算機組織".to_string(),
                required_elective: "必".to_string(),
                credits: "3.0".to_string(),
                score: "80".to_string(),
                ..Default::default()
            }],
        }],
        language: Default::default(),
        ..Default::default()
    };

    // Two rows in table: preview row (index 0) and 113-2 (index 1)
    assert_eq!(model.selected_index, 0);

    model.update(KeyEvent::from(KeyCode::Char('j')), &cache);
    assert_eq!(model.selected_index, 1);

    model.update(KeyEvent::from(KeyCode::Char('k')), &cache);
    assert_eq!(model.selected_index, 0);

    let backend = TestBackend::new(120, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let mut text_output = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            text_output.push_str(cell.symbol());
        }
        text_output.push('\n');
    }
    let compact_text: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();

    // Verify preview row and summary
    assert!(compact_text.contains("本學期(預覽)"));
    assert!(compact_text.contains("AllPass預覽:"));
    assert!(compact_text.contains("+6(校必0通識0專必3專選3系外0)"));
    assert!(compact_text.contains("➜預計累計:9.0學分"));

    // Verify bottom bar has both earned total and preview row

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
