use super::super::*;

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
