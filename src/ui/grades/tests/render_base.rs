use super::super::*;
use super::utils::make_test_cache;
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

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
        compact_text.contains("成績"),
        "Expected title 成績. Compact text:\n{}",
        compact_text
    );
    assert!(
        compact_text.contains("總學期:2"),
        "Expected summary bar with 總學期: 2"
    );
    assert!(
        compact_text.contains("修別"),
        "Expected column header '修別'"
    );
    assert!(
        compact_text.contains("必(3.0)"),
        "Expected merged course type and credits '必(3.0)'"
    );
}
