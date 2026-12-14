use super::*;
use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

fn key_event(code: KeyCode) -> KeyEvent {
    KeyEvent::new(code, KeyModifiers::NONE)
}

#[test]
fn test_language_default_is_zh_tw() {
    assert_eq!(Language::default(), Language::ZhTw);
    assert_eq!(Language::ZhTw.code(), "zh-TW");
    assert_eq!(Language::EnUs.code(), "en-US");
}

#[test]
fn test_language_from_code() {
    assert_eq!(Language::from_code("zh-TW"), Language::ZhTw);
    assert_eq!(Language::from_code("zh"), Language::ZhTw);
    assert_eq!(Language::from_code("en-US"), Language::EnUs);
    assert_eq!(Language::from_code("en"), Language::EnUs);
    assert_eq!(Language::from_code("English"), Language::EnUs);
    assert_eq!(Language::from_code("unknown"), Language::ZhTw);
}

#[test]
fn test_language_cycle_next_prev() {
    let mut lang = Language::ZhTw;
    lang = lang.next();
    assert_eq!(lang, Language::EnUs);
    lang = lang.next();
    assert_eq!(lang, Language::ZhTw);

    lang = lang.prev();
    assert_eq!(lang, Language::EnUs);
    lang = lang.prev();
    assert_eq!(lang, Language::ZhTw);
}

#[test]
fn test_language_serde_roundtrip() {
    let serialized_zh = serde_json::to_string(&Language::ZhTw).unwrap();
    assert_eq!(serialized_zh, "\"zh-TW\"");
    let deserialized_zh: Language = serde_json::from_str(&serialized_zh).unwrap();
    assert_eq!(deserialized_zh, Language::ZhTw);

    let serialized_en = serde_json::to_string(&Language::EnUs).unwrap();
    assert_eq!(serialized_en, "\"en-US\"");
    let deserialized_en: Language = serde_json::from_str(&serialized_en).unwrap();
    assert_eq!(deserialized_en, Language::EnUs);
}

#[test]
fn test_settings_navigation_and_wrapping() {
    let mut model = SettingsModel::new(Language::ZhTw);
    assert_eq!(model.selected, SettingItem::Language);

    // Down moves to ClearData
    let act = model.update(key_event(KeyCode::Down));
    assert_eq!(act, SettingsAction::None);
    assert_eq!(model.selected, SettingItem::ClearData);

    // Down wraps to Language
    let act = model.update(key_event(KeyCode::Char('j')));
    assert_eq!(act, SettingsAction::None);
    assert_eq!(model.selected, SettingItem::Language);

    // Up wraps to ClearData
    let act = model.update(key_event(KeyCode::Up));
    assert_eq!(act, SettingsAction::None);
    assert_eq!(model.selected, SettingItem::ClearData);

    // Up moves to Language
    let act = model.update(key_event(KeyCode::Char('k')));
    assert_eq!(act, SettingsAction::None);
    assert_eq!(model.selected, SettingItem::Language);
}

#[test]
fn test_settings_toggle_language_keys() {
    let mut model = SettingsModel::new(Language::ZhTw);
    assert_eq!(model.selected, SettingItem::Language);

    // Right toggles to English
    let act = model.update(key_event(KeyCode::Right));
    assert_eq!(act, SettingsAction::LanguageChanged(Language::EnUs));
    assert_eq!(model.language, Language::EnUs);

    // Left toggles back to ZhTw
    let act = model.update(key_event(KeyCode::Left));
    assert_eq!(act, SettingsAction::LanguageChanged(Language::ZhTw));
    assert_eq!(model.language, Language::ZhTw);

    // Space toggles to English
    let act = model.update(key_event(KeyCode::Char(' ')));
    assert_eq!(act, SettingsAction::LanguageChanged(Language::EnUs));
    assert_eq!(model.language, Language::EnUs);

    // Enter toggles back to ZhTw
    let act = model.update(key_event(KeyCode::Enter));
    assert_eq!(act, SettingsAction::LanguageChanged(Language::ZhTw));
    assert_eq!(model.language, Language::ZhTw);
}

#[test]
fn test_settings_clear_data_actions() {
    let mut model = SettingsModel::new(Language::ZhTw);
    model.select_next(); // Move to ClearData
    assert_eq!(model.selected, SettingItem::ClearData);

    // First Enter on ClearData enters confirmation state without immediately clearing
    let act = model.update(key_event(KeyCode::Enter));
    assert_eq!(act, SettingsAction::None);
    assert!(model.confirm_clear);

    // Esc cancels confirmation
    let act = model.update(key_event(KeyCode::Esc));
    assert_eq!(act, SettingsAction::None);
    assert!(!model.confirm_clear);

    // Pressing Enter twice confirms ClearData
    let act = model.update(key_event(KeyCode::Enter));
    assert_eq!(act, SettingsAction::None);
    assert!(model.confirm_clear);
    let act = model.update(key_event(KeyCode::Enter));
    assert_eq!(act, SettingsAction::ClearData);
    assert!(!model.confirm_clear);

    // 'd' or 'D' key should NOT trigger ClearData
    model.select_prev();
    assert_eq!(model.selected, SettingItem::Language);
    let act = model.update(key_event(KeyCode::Char('d')));
    assert_eq!(act, SettingsAction::None);

    model.select_next();
    assert_eq!(model.selected, SettingItem::ClearData);
    let act = model.update(key_event(KeyCode::Char('d')));
    assert_eq!(act, SettingsAction::None);
    let act = model.update(key_event(KeyCode::Char('D')));
    assert_eq!(act, SettingsAction::None);
}

#[test]
fn test_settings_render_zh_no_dark_gray() {
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    let model = SettingsModel::new(Language::ZhTw);
    let cache = LocalCache::default();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as fg in ZhTw",
                x,
                y
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as bg in ZhTw",
                x,
                y
            );
        }
    }
}

#[test]
fn test_settings_render_en_no_dark_gray() {
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    let model = SettingsModel::new(Language::EnUs);
    let cache = LocalCache::default();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as fg in EnUs",
                x,
                y
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as bg in EnUs",
                x,
                y
            );
        }
    }
}

#[test]
fn test_language_methods_and_constants() {
    assert_eq!(Language::ALL.len(), 2);
    assert_eq!(SettingItem::ALL.len(), 2);
    assert_eq!(Language::ZhTw.short_name(), "繁體中文");
    assert_eq!(Language::EnUs.short_name(), "English");
    assert!(Language::ZhTw.display_name().contains("繁體中文"));
    assert!(Language::EnUs.display_name().contains("English"));
}

#[test]
fn test_language_sqlite_persistence() {
    let conn = rusqlite::Connection::open_in_memory().unwrap();
    crate::db::schema::create_tables(&conn).unwrap();

    // Default load when not set
    let cache = LocalCache::load_from_db(&conn);
    assert_eq!(cache.language, Language::ZhTw);

    // Save language to DB
    crate::db::meta::set_meta(&conn, "language", Language::EnUs.code()).unwrap();
    let cache2 = LocalCache::load_from_db(&conn);
    assert_eq!(cache2.language, Language::EnUs);
}
