use super::*;
use crate::api::models::{Course, Grade, SemesterGrades};
use crate::ui::app::LocalCache;
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::backend::TestBackend;
use ratatui::style::Color;
use ratatui::Terminal;

fn make_test_cache() -> LocalCache {
    LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-21 12:00".to_string(),
        student_info: None,
        syllabuses: std::collections::HashMap::new(),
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
    }
}

#[test]
fn test_calculate_semester_and_overall_summary() {
    let cache = make_test_cache();
    let sem0_summary = calculate_semester_summary(&cache.grades[0].grades);
    assert_eq!(sem0_summary.total_credits, 8.0);
    assert_eq!(sem0_summary.passed_credits, 3.0);
    // (91*3 + 55*3) / (3+3) = (273 + 165) / 6 = 438 / 6 = 73.0
    assert_eq!(sem0_summary.weighted_avg, Some(73.0));

    let (total_sems, total_credits, passed_credits) =
        calculate_overall_summary(&cache.grades);
    assert_eq!(total_sems, 2);
    assert_eq!(total_credits, 9.0);
    assert_eq!(passed_credits, 4.0);
}

#[test]
fn test_selection_navigation() {
    let cache = make_test_cache();
    let mut model = GradesModel::default();
    let items = GradesModel::get_flattened_items(&cache);
    assert_eq!(items.len(), 4);

    // Initial selected is 0
    assert_eq!(model.selected_index, 0);

    // Down / j key
    model.update(
        KeyEvent::new(KeyCode::Down, crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 1);

    model.update(
        KeyEvent::new(KeyCode::Char('j'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 2);

    model.update(
        KeyEvent::new(KeyCode::Char('j'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 3);

    // Cannot go past end
    model.update(
        KeyEvent::new(KeyCode::Down, crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 3);

    // Up / k key
    model.update(
        KeyEvent::new(KeyCode::Up, crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 2);

    model.update(
        KeyEvent::new(KeyCode::Char('k'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 1);

    model.update(
        KeyEvent::new(KeyCode::Char('k'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 0);

    // Cannot go below 0
    model.update(
        KeyEvent::new(KeyCode::Up, crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 0);

    // s / w key
    model.update(
        KeyEvent::new(KeyCode::Char('s'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 1);

    model.update(
        KeyEvent::new(KeyCode::Char('w'), crossterm::event::KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.selected_index, 0);
}

#[test]
fn test_auto_scroll() {
    let mut model = GradesModel::default();
    let item_rows = vec![1, 2, 3, 5, 6, 7, 8, 10]; // Simulated row positions
    let visible_lines = 4;

    model.selected_index = 0;
    model.update_scroll(visible_lines, &item_rows);
    assert_eq!(model.scroll, 0);

    // Select item at row index 5 (which is item 3)
    model.selected_index = 3; // row 5
    model.update_scroll(visible_lines, &item_rows);
    // Row 5 with visible_lines=4 -> 5 - (4 - 1) = 2
    assert_eq!(model.scroll, 2);

    // Scroll back up
    model.selected_index = 0; // row 1
    model.update_scroll(visible_lines, &item_rows);
    assert_eq!(model.scroll, 1);
}

#[test]
fn test_render_no_dark_gray_and_cursor_prefix() {
    let cache = make_test_cache();
    let mut model = GradesModel::default();
    let backend = TestBackend::new(80, 24);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();

    // 1. Verify that Color::DarkGray is NOT present anywhere in buffer
    for cell in buffer.content() {
        assert_ne!(
            cell.fg,
            Color::DarkGray,
            "Found prohibited Color::DarkGray in fg"
        );
        assert_ne!(
            cell.bg,
            Color::DarkGray,
            "Found prohibited Color::DarkGray in bg"
        );
    }

    // 2. Verify cursor prefix "> " on selected item
    let mut text_output = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = &buffer[(x, y)];
            text_output.push_str(cell.symbol());
        }
        text_output.push('\n');
    }

    // In ratatui Buffer, double-width CJK characters may have empty spacer cells between them.
    let compact_text: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();
    assert!(
        compact_text.contains(">微算機系統"),
        "Expected cursor prefix '>微算機系統' for selected index 0. Compact text:\n{}",
        compact_text
    );
    assert!(
        text_output.contains("Academic Grades"),
        "Expected title Academic Grades"
    );
    assert!(
        compact_text.contains("總學期數:2"),
        "Expected summary bar with 總學期數: 2"
    );
}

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
