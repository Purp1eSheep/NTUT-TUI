use super::super::*;
use super::utils::make_test_cache;
use crossterm::event::{KeyCode, KeyEvent};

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
