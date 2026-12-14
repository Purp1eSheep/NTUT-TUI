use super::*;
use chrono::{NaiveDate, NaiveDateTime, NaiveTime};
use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};
use ratatui::style::Color;

fn make_key(code: KeyCode) -> KeyEvent {
    KeyEvent::new(code, KeyModifiers::NONE)
}

fn dt(year: i32, month: u32, day: u32, hour: u32, min: u32) -> NaiveDateTime {
    NaiveDateTime::new(
        NaiveDate::from_ymd_opt(year, month, day).unwrap(),
        NaiveTime::from_hms_opt(hour, min, 0).unwrap(),
    )
}

#[test]
fn test_days_in_month_and_leap_year() {
    assert_eq!(days_in_month(2024, 2), 29); // Leap year
    assert_eq!(days_in_month(2025, 2), 28); // Non-leap year
    assert_eq!(days_in_month(2026, 8), 31);
    assert_eq!(days_in_month(2026, 9), 30);
    assert_eq!(days_in_month(2000, 2), 29); // Century leap
    assert_eq!(days_in_month(1900, 2), 28); // Non-leap century
}

#[test]
fn test_navigation_day_by_day() {
    let mut model = CalendarModel::new(vec![]);
    model.selected_date = NaiveDate::from_ymd_opt(2026, 9, 15).unwrap();
    model.view_year = 2026;
    model.view_month = 9;

    // Move right (next day)
    model.update(make_key(KeyCode::Right));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 16).unwrap()
    );

    // Move right using 'l'
    model.update(make_key(KeyCode::Char('l')));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 17).unwrap()
    );

    // Move left (prev day)
    model.update(make_key(KeyCode::Left));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 16).unwrap()
    );

    // Move left using 'h'
    model.update(make_key(KeyCode::Char('h')));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 15).unwrap()
    );
}

#[test]
fn test_navigation_week_by_week() {
    let mut model = CalendarModel::new(vec![]);
    model.selected_date = NaiveDate::from_ymd_opt(2026, 9, 15).unwrap();
    model.view_year = 2026;
    model.view_month = 9;

    // Down: 7 days forward
    model.update(make_key(KeyCode::Down));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 22).unwrap()
    );

    // Down using 'j'
    model.update(make_key(KeyCode::Char('j')));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 29).unwrap()
    );

    // Up: 7 days backward
    model.update(make_key(KeyCode::Up));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 22).unwrap()
    );

    // Up using 'k'
    model.update(make_key(KeyCode::Char('k')));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2026, 9, 15).unwrap()
    );
}

#[test]
fn test_navigation_month_boundaries_and_leap_year() {
    let mut model = CalendarModel::new(vec![]);

    // 2024 (Leap year) Feb 28 -> Feb 29 -> Mar 1
    model.selected_date = NaiveDate::from_ymd_opt(2024, 2, 28).unwrap();
    model.view_year = 2024;
    model.view_month = 2;

    model.update(make_key(KeyCode::Right));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2024, 2, 29).unwrap()
    );
    assert_eq!(model.view_year, 2024);
    assert_eq!(model.view_month, 2);

    model.update(make_key(KeyCode::Right));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2024, 3, 1).unwrap()
    );
    assert_eq!(model.view_year, 2024);
    assert_eq!(model.view_month, 3);

    // 2025 (Non-leap year) Feb 28 -> Mar 1
    model.selected_date = NaiveDate::from_ymd_opt(2025, 2, 28).unwrap();
    model.view_year = 2025;
    model.view_month = 2;

    model.update(make_key(KeyCode::Right));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2025, 3, 1).unwrap()
    );
    assert_eq!(model.view_year, 2025);
    assert_eq!(model.view_month, 3);

    // Year boundary: Dec 31 -> Jan 1
    model.selected_date = NaiveDate::from_ymd_opt(2026, 12, 31).unwrap();
    model.view_year = 2026;
    model.view_month = 12;

    model.update(make_key(KeyCode::Right));
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2027, 1, 1).unwrap()
    );
    assert_eq!(model.view_year, 2027);
    assert_eq!(model.view_month, 1);
}

#[test]
fn test_navigation_prev_next_month_clamping() {
    let mut model = CalendarModel::new(vec![]);

    // Start on March 31, 2024 (Leap year)
    model.selected_date = NaiveDate::from_ymd_opt(2024, 3, 31).unwrap();
    model.view_year = 2024;
    model.view_month = 3;

    // Previous month: February 2024 has 29 days
    model.update(make_key(KeyCode::Char('[')));
    assert_eq!(model.view_year, 2024);
    assert_eq!(model.view_month, 2);
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2024, 2, 29).unwrap()
    );

    // Next month: March 2024 has 31 days, day remains 29
    model.update(make_key(KeyCode::Char(']')));
    assert_eq!(model.view_year, 2024);
    assert_eq!(model.view_month, 3);
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2024, 3, 29).unwrap()
    );

    // January 31, 2025 (Non-leap year) -> prev month -> Feb 28
    model.selected_date = NaiveDate::from_ymd_opt(2025, 1, 31).unwrap();
    model.view_year = 2025;
    model.view_month = 1;

    // Prev month goes to Dec 2024 (31 days)
    model.update(make_key(KeyCode::Char('[')));
    assert_eq!(model.view_year, 2024);
    assert_eq!(model.view_month, 12);
    assert_eq!(
        model.selected_date,
        NaiveDate::from_ymd_opt(2024, 12, 31).unwrap()
    );
}

#[test]
fn test_navigation_today_and_scroll() {
    let mut model = CalendarModel::new(vec![]);
    model.selected_date = NaiveDate::from_ymd_opt(2020, 1, 1).unwrap();
    model.view_year = 2020;
    model.view_month = 1;

    // Press 't' jumps to today
    model.update(make_key(KeyCode::Char('t')));
    let today = chrono::Local::now().date_naive();
    assert_eq!(model.selected_date, today);
    assert_eq!(model.view_year, today.year());
    assert_eq!(model.view_month, today.month());

    // PageDown and PageUp
    assert_eq!(model.event_scroll, 0);
    model.update(make_key(KeyCode::PageDown));
    assert_eq!(model.event_scroll, 5);
    model.update(make_key(KeyCode::PageDown));
    assert_eq!(model.event_scroll, 10);
    model.update(make_key(KeyCode::PageUp));
    assert_eq!(model.event_scroll, 5);
    model.update(make_key(KeyCode::PageUp));
    assert_eq!(model.event_scroll, 0);
    model.update(make_key(KeyCode::PageUp)); // Saturating sub
    assert_eq!(model.event_scroll, 0);
}

#[test]
fn test_events_for_date_filtering() {
    let events = vec![
        CalendarEvent {
            id: 1,
            title: "單日活動".to_string(),
            start: dt(2026, 9, 25, 10, 0),
            end: dt(2026, 9, 25, 12, 0),
            all_day: false,
            ..Default::default()
        },
        CalendarEvent {
            id: 2,
            title: "跨日全天活動".to_string(),
            start: dt(2026, 9, 24, 0, 0),
            // NTUT midnight convention: ends at midnight of Sept 27 -> covers 24, 25, 26
            end: dt(2026, 9, 27, 0, 0),
            all_day: true,
            ..Default::default()
        },
        CalendarEvent {
            id: 3,
            title: "其他日期活動".to_string(),
            start: dt(2026, 9, 28, 9, 0),
            end: dt(2026, 9, 28, 17, 0),
            all_day: false,
            ..Default::default()
        },
    ];

    let model = CalendarModel::new(events);

    // On Sept 25: both event 1 and 2 should be returned
    let res_25 = model.events_for_date(NaiveDate::from_ymd_opt(2026, 9, 25).unwrap());
    assert_eq!(res_25.len(), 2);
    assert_eq!(res_25[0].id, 2); // Starts 9/24 (earlier)
    assert_eq!(res_25[1].id, 1);

    // On Sept 26: only event 2
    let res_26 = model.events_for_date(NaiveDate::from_ymd_opt(2026, 9, 26).unwrap());
    assert_eq!(res_26.len(), 1);
    assert_eq!(res_26[0].id, 2);

    // On Sept 27: event 2 ended at midnight, so it does NOT cover Sept 27
    let res_27 = model.events_for_date(NaiveDate::from_ymd_opt(2026, 9, 27).unwrap());
    assert!(res_27.is_empty());

    // On Sept 28: only event 3
    let res_28 = model.events_for_date(NaiveDate::from_ymd_opt(2026, 9, 28).unwrap());
    assert_eq!(res_28.len(), 1);
    assert_eq!(res_28[0].id, 3);
}

#[test]
fn test_events_for_month_filtering() {
    let events = vec![
        CalendarEvent {
            id: 1,
            title: "8月活動".to_string(),
            start: dt(2026, 8, 10, 0, 0),
            end: dt(2026, 8, 20, 0, 0),
            all_day: true,
            ..Default::default()
        },
        CalendarEvent {
            id: 2,
            title: "跨8月與9月活動".to_string(),
            start: dt(2026, 8, 28, 0, 0),
            end: dt(2026, 9, 5, 0, 0),
            all_day: true,
            ..Default::default()
        },
        CalendarEvent {
            id: 3,
            title: "9月中旬活動".to_string(),
            start: dt(2026, 9, 15, 0, 0),
            end: dt(2026, 9, 18, 0, 0),
            all_day: true,
            ..Default::default()
        },
        CalendarEvent {
            id: 4,
            title: "10月活動".to_string(),
            start: dt(2026, 10, 1, 0, 0),
            end: dt(2026, 10, 5, 0, 0),
            all_day: true,
            ..Default::default()
        },
    ];

    let model = CalendarModel::new(events);

    // Month 9/2026: should include event 2 (crosses boundary) and event 3
    let res_sep = model.events_for_month(2026, 9);
    assert_eq!(res_sep.len(), 2);
    assert_eq!(res_sep[0].id, 2);
    assert_eq!(res_sep[1].id, 3);

    // Month 8/2026: should include event 1 and event 2
    let res_aug = model.events_for_month(2026, 8);
    assert_eq!(res_aug.len(), 2);
    assert_eq!(res_aug[0].id, 1);
    assert_eq!(res_aug[1].id, 2);

    // Month 10/2026: should include only event 4
    let res_oct = model.events_for_month(2026, 10);
    assert_eq!(res_oct.len(), 1);
    assert_eq!(res_oct[0].id, 4);
}

#[test]
fn test_milestone_countdown_calculation() {
    let from_date = NaiveDate::from_ymd_opt(2026, 9, 25).unwrap();

    let events = vec![
        CalendarEvent {
            id: 1,
            title: "加退選截止".to_string(),
            start: dt(2026, 9, 28, 0, 0),
            end: dt(2026, 9, 29, 0, 0),
            all_day: true,
            ..Default::default()
        },
        CalendarEvent {
            id: 2,
            title: "期中考週".to_string(),
            start: dt(2026, 11, 9, 0, 0),
            end: dt(2026, 11, 14, 0, 0),
            all_day: true,
            ..Default::default()
        },
    ];

    let model = CalendarModel::new(events);

    // Next upcoming event relative to 2026-09-25
    let next_ev = model
        .next_upcoming_event(from_date)
        .expect("Should find upcoming event");
    assert_eq!(next_ev.id, 1);
    assert_eq!(next_ev.title, "加退選截止");

    let days_diff = (next_ev.start.date() - from_date).num_days();
    assert_eq!(days_diff, 3); // 28 - 25 = 3 days

    // Event on the same day (today)
    let today_model = CalendarModel::new(vec![CalendarEvent {
        id: 10,
        title: "今日校慶".to_string(),
        start: dt(2026, 9, 25, 9, 0),
        end: dt(2026, 9, 25, 17, 0),
        all_day: false,
        ..Default::default()
    }]);
    let today_ev = today_model
        .next_upcoming_event(from_date)
        .expect("Should find today's event");
    assert_eq!(today_ev.id, 10);
    assert_eq!((today_ev.start.date() - from_date).num_days(), 0);

    // Ongoing multi-day event starting in the past
    let ongoing_model = CalendarModel::new(vec![CalendarEvent {
        id: 20,
        title: "全校運動會".to_string(),
        start: dt(2026, 9, 20, 0, 0),
        end: dt(2026, 9, 30, 0, 0),
        all_day: true,
        ..Default::default()
    }]);
    let ongoing_ev = ongoing_model
        .next_upcoming_event(from_date)
        .expect("Should find ongoing event");
    assert_eq!(ongoing_ev.id, 20);

    // All events in past
    let past_model = CalendarModel::new(vec![CalendarEvent {
        id: 30,
        title: "開學日".to_string(),
        start: dt(2026, 9, 1, 0, 0),
        end: dt(2026, 9, 2, 0, 0),
        all_day: true,
        ..Default::default()
    }]);
    assert!(past_model.next_upcoming_event(from_date).is_none());
}

#[test]
fn test_calendar_render_with_test_backend() {
    let backend = ratatui::backend::TestBackend::new(100, 30);
    let mut terminal = ratatui::Terminal::new(backend).unwrap();

    let events = vec![CalendarEvent {
        id: 1,
        title: "期中考".to_string(),
        start: dt(2026, 9, 25, 9, 0),
        end: dt(2026, 9, 25, 17, 0),
        all_day: false,
        place: Some("第六教學大樓".to_string()),
        content: Some("請攜帶學生證".to_string()),
        creator_name: Some("教務處".to_string()),
    }];

    let mut model = CalendarModel::new(events);
    model.selected_date = NaiveDate::from_ymd_opt(2026, 9, 25).unwrap();
    model.view_year = 2026;
    model.view_month = 9;

    terminal
        .draw(|f| {
            model.draw(f, f.area());
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let symbols: Vec<&str> = buffer
        .content()
        .iter()
        .map(|c| c.symbol())
        .filter(|s| !s.trim().is_empty())
        .collect();

    assert!(symbols.contains(&"2026") || symbols.contains(&"2") && symbols.contains(&"0"));
    assert!(symbols.contains(&"期"));
    assert!(symbols.contains(&"中"));
    assert!(symbols.contains(&"考"));

    for cell in buffer.content() {
        assert_ne!(cell.fg, Color::DarkGray);
        assert_ne!(cell.bg, Color::DarkGray);
    }
}

#[test]
fn test_calendar_all_day_midnight_end_renders_single_date() {
    let backend = ratatui::backend::TestBackend::new(100, 30);
    let mut terminal = ratatui::Terminal::new(backend).unwrap();

    let events = vec![CalendarEvent {
        id: 2,
        title: "開學典禮".to_string(),
        start: dt(2026, 9, 25, 0, 0),
        end: dt(2026, 9, 26, 0, 0),
        all_day: true,
        ..Default::default()
    }];

    let mut model = CalendarModel::new(events);
    model.selected_date = NaiveDate::from_ymd_opt(2026, 9, 25).unwrap();
    model.view_year = 2026;
    model.view_month = 9;

    terminal.draw(|f| model.draw(f, f.area())).unwrap();
    let buf = terminal.backend().buffer();
    let rendered: String = buf
        .content()
        .iter()
        .map(|c| c.symbol())
        .filter(|s| !s.trim().is_empty())
        .collect();
    assert!(rendered.contains("日期:09/25"));
    assert!(!rendered.contains("09/25~09/26"));
}
