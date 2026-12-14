use super::super::*;
use crate::api::models::{Grade, SemesterGrades, SemesterRank, StudentInfo};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

#[test]
fn test_academic_summary_and_no_dark_gray() {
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
        student_info: Some(StudentInfo {
            ranks: vec![SemesterRank {
                semester: "114 - 1".to_string(),
                class_sem: "10/50".to_string(),
                class_cum: "12/50".to_string(),
                dept_sem: "10/50".to_string(),
                dept_cum: "12/50".to_string(),
            }],
            gpas: vec![("114 - 1".to_string(), "3.80".to_string())],
        }),
        grades: vec![SemesterGrades {
            semester: "114 學年度 第 1 學期".to_string(),
            grades: vec![
                Grade {
                    name: "英文閱讀".to_string(),
                    required_elective: "必".to_string(),
                    category_symbol: "△".to_string(),
                    credits: "2.0".to_string(),
                    score: "80".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "博雅通識".to_string(),
                    required_elective: "必".to_string(),
                    category_symbol: "◇".to_string(),
                    credits: "2.0".to_string(),
                    score: "80".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "系統程式".to_string(),
                    required_elective: "必".to_string(),
                    category_symbol: "▲".to_string(),
                    credits: "3.0".to_string(),
                    score: "85".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "人工智慧".to_string(),
                    required_elective: "選".to_string(),
                    category_symbol: "★".to_string(),
                    credits: "3.0".to_string(),
                    score: "90".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "日文一".to_string(),
                    required_elective: "選".to_string(),
                    category_symbol: "☆".to_string(),
                    credits: "2.0".to_string(),
                    score: "85".to_string(),
                    ..Default::default()
                },
            ],
        }],
        language: Default::default(),
        ..Default::default()
    };

    let backend = TestBackend::new(120, 20);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();

    // Convert buffer to lines
    let mut lines: Vec<String> = Vec::new();
    for y in 0..buffer.area.height {
        let mut line = String::new();
        for x in 0..buffer.area.width {
            line.push_str(buffer.cell((x, y)).unwrap().symbol());
        }
        lines.push(line);
    }

    let compact_lines: Vec<String> = lines
        .iter()
        .map(|l| l.chars().filter(|c| !c.is_whitespace()).collect())
        .collect();
    // Verify top summary line 1
    let has_summary_1 = compact_lines
        .iter()
        .any(|l| l.contains("總實得學分:12") && l.contains("GPA:3.80") && l.contains("12/50"));
    assert!(has_summary_1, "Missing main summary line");

    // Verify top summary line 2
    let has_summary_2 = compact_lines.iter().any(|l| {
        l.contains("校必:2")
            && l.contains("通識:2")
            && l.contains("專必:3")
            && l.contains("專選:3")
            && l.contains("系外:2")
    });
    assert!(has_summary_2, "Missing category summary line");

    // Header line (should be line 4 or 5)
    let header_idx = compact_lines
        .iter()
        .position(|l| l.contains("學期均分GPA學分班排"))
        .expect("header row not found");
    let header_line = &compact_lines[header_idx];
    assert!(header_line.contains("學期"));
    assert!(!header_line.contains("△校必"));
    assert!(!header_line.contains("★專選"));

    // Verify no Color::DarkGray used
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(cell.fg, Color::DarkGray);
            assert_ne!(cell.bg, Color::DarkGray);
        }
    }
}
