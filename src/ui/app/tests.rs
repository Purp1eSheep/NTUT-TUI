use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use ratatui::style::Color;

use crate::api::models::{CampusCourse, CampusCourseName, Course, Semester, WithdrawalStatItem};
use crate::ui::app::fetching::FetchStepId;
use crate::ui::settings::{Language, SettingItem};

use super::{App, AppState, LocalCache, Message};

fn key(code: KeyCode) -> KeyEvent {
    KeyEvent::new(code, KeyModifiers::NONE)
}

fn assert_no_dark_gray(buffer: &ratatui::buffer::Buffer) {
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(cell.fg, Color::DarkGray, "DarkGray fg at ({}, {})", x, y);
            assert_ne!(cell.bg, Color::DarkGray, "DarkGray bg at ({}, {})", x, y);
        }
    }
}

#[test]
fn test_tab_routing_and_help_overlay() {
    let mut app = App::new_for_test(LocalCache::default());
    assert_eq!(app.state, AppState::Schedule);

    app.handle_key(key(KeyCode::Char('5')));
    assert_eq!(app.state, AppState::Explore);

    app.handle_key(key(KeyCode::Char('6')));
    assert_eq!(app.state, AppState::Settings);

    app.handle_key(key(KeyCode::Tab));
    assert_eq!(app.state, AppState::Schedule);

    app.handle_key(key(KeyCode::BackTab));
    assert_eq!(app.state, AppState::Settings);

    // Open, scroll, and close Help overlay
    app.handle_key(key(KeyCode::Char('?')));
    assert!(app.show_help);
    assert_eq!(app.help_scroll, 0);

    app.handle_key(key(KeyCode::Down));
    assert_eq!(app.help_scroll, 1);

    app.handle_key(key(KeyCode::PageDown));
    assert_eq!(app.help_scroll, 9);

    app.handle_key(key(KeyCode::Home));
    assert_eq!(app.help_scroll, 0);

    // Pressing 'q' while Help is open closes Help instead of quitting
    app.handle_key(key(KeyCode::Char('q')));
    assert!(!app.show_help);
    assert!(!app.should_quit);
}

#[test]
fn test_explore_editing_isolates_global_shortcuts() {
    let mut app = App::new_for_test(LocalCache::default());
    app.handle_key(key(KeyCode::Char('5')));
    assert_eq!(app.state, AppState::Explore);

    app.handle_key(key(KeyCode::Char('/')));
    assert!(app.explore_model.is_editing());

    // Keys like q, 1, u, ? must go to search query, not trigger global actions
    app.handle_key(key(KeyCode::Char('q')));
    app.handle_key(key(KeyCode::Char('1')));
    app.handle_key(key(KeyCode::Char('u')));
    assert!(!app.should_quit);
    assert!(!app.show_help);
    assert_eq!(app.state, AppState::Explore);
    assert_eq!(app.explore_model.search_state.query, "q1u");

    // Ctrl+C still quits even while editing
    app.handle_key(KeyEvent::new(KeyCode::Char('c'), KeyModifiers::CONTROL));
    assert!(app.should_quit);
}

#[test]
fn test_is_fetching_blocks_hidden_tab_and_settings_mutations() {
    let mut app = App::new_for_test(LocalCache::default());
    app.is_fetching = true;

    app.handle_key(key(KeyCode::Char('6')));
    assert_eq!(app.state, AppState::Schedule);

    app.handle_key(key(KeyCode::Tab));
    assert_eq!(app.state, AppState::Schedule);

    app.handle_key(key(KeyCode::Char('?')));
    assert!(app.show_help);
    app.handle_key(key(KeyCode::Esc));
    assert!(!app.show_help);

    app.handle_key(key(KeyCode::Char('q')));
    assert!(app.should_quit);
}

#[test]
fn test_settings_confirm_clear_resets_on_tab_switch() {
    let mut app = App::new_for_test(LocalCache::default());
    app.handle_key(key(KeyCode::Char('6')));
    app.handle_key(key(KeyCode::Down));
    assert_eq!(app.settings_model.selected, SettingItem::ClearData);

    app.handle_key(key(KeyCode::Enter));
    assert!(app.settings_model.confirm_clear);

    // Switching away resets confirmation
    app.handle_key(key(KeyCode::Char('1')));
    assert_eq!(app.state, AppState::Schedule);
    assert!(!app.settings_model.confirm_clear);
}

#[test]
fn test_clear_local_data_resets_all_submodels() {
    let mut cache = LocalCache::default();
    cache.campus_courses.push(CampusCourse {
        id: "C100".to_string(),
        name: CampusCourseName {
            zh: "測試課程".to_string(),
            en: None,
        },
        ..Default::default()
    });
    cache.planned_courses.push(Course {
        id: "C100".to_string(),
        name: "測試課程".to_string(),
        ..Default::default()
    });
    cache.withdrawal_stats.push(WithdrawalStatItem {
        name: "王老師".to_string(),
        withdraw: 5,
        people: 50,
        rate: 10.0,
        rate_percent: "10.0%".to_string(),
    });
    cache
        .calendar_events
        .push(crate::api::models::CalendarEvent {
            id: 1,
            title: "校慶".to_string(),
            ..Default::default()
        });
    cache
        .student_fetch_errors
        .insert("C100".to_string(), "err".to_string());

    let mut app = App::new_for_test(cache);
    app.settings_model.account_id = Some("111360000".to_string());
    assert_eq!(app.calendar_model.events.len(), 1);
    assert_eq!(app.explore_model.planned_courses.len(), 1);
    assert_eq!(app.explore_model.search_state.all_courses.len(), 1);
    assert_eq!(app.explore_model.withdrawal_state.all_stats.len(), 1);

    app.clear_local_data();

    assert!(app.cache.student_fetch_errors.is_empty());
    assert!(app.calendar_model.events.is_empty());
    assert!(app.explore_model.planned_courses.is_empty());
    assert!(app.explore_model.search_state.all_courses.is_empty());
    assert!(app.explore_model.withdrawal_state.all_stats.is_empty());
    assert!(app.settings_model.account_id.is_none());
}

#[test]
fn test_handle_message_state_transitions() {
    let mut app = App::new_for_test(LocalCache::default());
    app.cache.language = Language::EnUs;
    app.is_fetching = true;
    app.pending_student_fetch = Some("310001".to_string());

    app.handle_message(Message::LoginFailed("Bad password".to_string()));
    assert!(!app.is_fetching);
    assert!(app.pending_student_fetch.is_none());
    assert_eq!(app.status_msg, "Login failed");

    // Calendar failure marks step Failed and clears current_step
    app.handle_message(Message::FetchStepStart(FetchStepId::Calendar));
    assert_eq!(app.fetch_tracker.current_step, Some(FetchStepId::Calendar));
    app.handle_message(Message::FetchCalendarFailed("timeout".to_string()));
    assert!(app.fetch_tracker.current_step.is_none());

    // Explore fetch completion/failure resets in-flight flags
    app.is_fetching_explore_courses = true;
    app.handle_message(Message::FetchCampusCoursesFailed("network".to_string()));
    assert!(!app.is_fetching_explore_courses);

    app.is_fetching_explore_withdrawal = true;
    app.handle_message(Message::FetchWithdrawalStatsSuccess(vec![
        WithdrawalStatItem {
            name: "林老師".to_string(),
            withdraw: 1,
            people: 10,
            rate: 10.0,
            rate_percent: "10%".to_string(),
        },
    ]));
    assert!(!app.is_fetching_explore_withdrawal);
    assert_eq!(app.cache.withdrawal_stats.len(), 1);

    // Semester list success updates available semesters
    app.handle_message(Message::FetchSemesterListSuccess(vec![Semester {
        year: 115,
        term: 1,
    }]));
    assert_eq!(app.cache.available_semesters, vec!["115-1".to_string()]);
}

#[test]
fn test_app_draw_high_contrast_in_both_languages() {
    for lang in [Language::ZhTw, Language::EnUs] {
        let mut cache = LocalCache {
            language: lang,
            ..Default::default()
        };
        cache.skip_disk_save = true;
        let mut app = App::new_for_test(cache);

        let backend = TestBackend::new(100, 30);
        let mut terminal = Terminal::new(backend).unwrap();
        terminal
            .draw(|f| {
                app.draw(f);
            })
            .unwrap();
        assert_no_dark_gray(terminal.backend().buffer());
    }
}
