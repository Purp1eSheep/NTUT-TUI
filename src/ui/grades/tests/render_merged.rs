use super::super::*;
use crate::api::models::{Grade, SemesterGrades};
use crate::ui::app::LocalCache;
use ratatui::Terminal;
use ratatui::backend::TestBackend;

#[test]
fn test_render_merged_type_and_credits_with_symbols() {
    let cache = LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-26 12:00".to_string(),
        student_info: None,
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Default::default(),
        grades: vec![SemesterGrades {
            semester: "114 學年度 第 1 學期".to_string(),
            grades: vec![
                Grade {
                    name: "資料結構".to_string(),
                    required_elective: "必".to_string(),
                    credits: "3.0".to_string(),
                    score: "88".to_string(),
                    category_symbol: "▲".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "計算機網路".to_string(),
                    required_elective: "選".to_string(),
                    credits: "3.0".to_string(),
                    score: "78".to_string(),
                    category_symbol: "★".to_string(),
                    ..Default::default()
                },
                Grade {
                    name: "生活哲學".to_string(),
                    required_elective: "通".to_string(),
                    credits: "2.0".to_string(),
                    score: "95".to_string(),
                    category_symbol: "◇".to_string(),
                    ..Default::default()
                },
            ],
        }],
        ..Default::default()
    };

    let mut model = GradesModel::default();
    let backend = TestBackend::new(100, 24);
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
            let cell = &buffer[(x, y)];
            text_output.push_str(cell.symbol());
        }
        text_output.push('\n');
    }

    let compact_text: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();
    assert!(
        compact_text.contains("▲必(3.0)"),
        "Expected '▲必(3.0)' in compact text:\n{}",
        compact_text
    );
    assert!(
        compact_text.contains("★選(3.0)"),
        "Expected '★選(3.0)' in compact text:\n{}",
        compact_text
    );
    assert!(
        compact_text.contains("◇通(2.0)"),
        "Expected '◇通(2.0)' in compact text:\n{}",
        compact_text
    );
    assert!(
        compact_text.contains("修別"),
        "Expected header '修別' in compact text:\n{}",
        compact_text
    );
}
