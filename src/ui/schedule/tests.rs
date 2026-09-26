use super::*;
use crate::ui::submodel::SubModel;
use crossterm::event::{KeyCode, KeyEvent, KeyEventKind, KeyEventState, KeyModifiers};
use ratatui::layout::Constraint;
use ratatui::style::Color;

fn make_key(code: KeyCode) -> KeyEvent {
    KeyEvent {
        code,
        modifiers: KeyModifiers::empty(),
        kind: KeyEventKind::Press,
        state: KeyEventState::empty(),
    }
}

fn sample_course(day: &str, period: &str, name: &str) -> Course {
    Course {
        day: day.to_string(),
        period: period.to_string(),
        name: name.to_string(),
        instructor: "教師".to_string(),
        location: "教室".to_string(),
        id: "123456".to_string(),
        credit: "3.0".to_string(),
        course_type: "▲".to_string(),
    }
}

#[test]
fn test_period_includes() {
    assert!(period_includes("2", "2"));
    assert!(!period_includes("2", "3"));
    assert!(period_includes("5~6", "5"));
    assert!(period_includes("5~6", "6"));
    assert!(!period_includes("5~6", "4"));
    assert!(!period_includes("5~6", "7"));
    assert!(period_includes("7~9", "7"));
    assert!(period_includes("7~9", "8"));
    assert!(period_includes("7~9", "9"));
    assert!(!period_includes("7~9", "N"));
    assert!(period_includes("A~C", "A"));
    assert!(period_includes("A~C", "B"));
    assert!(period_includes("A~C", "C"));
    assert!(!period_includes("A~C", "9"));
    assert!(!period_includes("A~C", "D"));
}

#[test]
fn test_requirement_1_period_filtering() {
    // 1. Empty schedule: 1-9 (and N) MUST always be displayed, ABCD must NOT be displayed
    let cache_empty = LocalCache::default();
    let (_, periods) = ScheduleModel::get_grid_dims(&cache_empty);
    assert_eq!(
        periods,
        vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"],
        "Empty schedule must show 1-9 and N, with ABCD hidden"
    );

    // 2. Schedule with only daytime courses: ABCD must NOT be displayed
    let mut cache_daytime = LocalCache::default();
    cache_daytime
        .schedule
        .push(sample_course("星期一", "5~6", "資訊安全"));
    cache_daytime
        .schedule
        .push(sample_course("星期三", "1~2", "創業概論"));
    let (_, periods) = ScheduleModel::get_grid_dims(&cache_daytime);
    assert_eq!(
        periods,
        vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"],
        "Daytime-only courses must keep ABCD hidden"
    );

    // 3. Schedule with night course in period A: show A, but hide B, C, D
    let mut cache_a = LocalCache::default();
    cache_a
        .schedule
        .push(sample_course("星期一", "A", "夜間演講"));
    let (_, periods) = ScheduleModel::get_grid_dims(&cache_a);
    assert_eq!(
        periods,
        vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A"],
        "Night course in A must show A while hiding B, C, D"
    );

    // 4. Schedule with night course spanning A~B: show A, B, but hide C, D
    let mut cache_ab = LocalCache::default();
    cache_ab
        .schedule
        .push(sample_course("星期二", "A~B", "專題研討"));
    let (_, periods) = ScheduleModel::get_grid_dims(&cache_ab);
    assert_eq!(
        periods,
        vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B"],
        "Night course spanning A~B must show A, B while hiding C, D"
    );

    // 5. Schedule with night course in D: show all A, B, C, D
    let mut cache_d = LocalCache::default();
    cache_d
        .schedule
        .push(sample_course("星期五", "D", "夜間自習"));
    let (_, periods) = ScheduleModel::get_grid_dims(&cache_d);
    assert_eq!(
        periods,
        vec![
            "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D"
        ],
        "Night course in D must show up to D"
    );
}

#[test]
fn test_requirement_2_smart_snapping_navigation() {
    let mut cache = LocalCache::default();
    // Monday: 5~6, 7~8
    cache
        .schedule
        .push(sample_course("星期一", "5~6", "資訊安全"));
    cache
        .schedule
        .push(sample_course("星期一", "7~8", "藝術概論"));
    // Tuesday: 2, 6
    cache
        .schedule
        .push(sample_course("星期二", "2", "物聯網安全技術"));
    cache
        .schedule
        .push(sample_course("星期二", "6", "資訊安全2"));
    // Wednesday: 1~2, 3~4, 5, 7~9
    cache
        .schedule
        .push(sample_course("星期三", "1~2", "創業概論"));
    cache
        .schedule
        .push(sample_course("星期三", "3~4", "資料庫系統"));
    cache
        .schedule
        .push(sample_course("星期三", "5", "編譯器原理"));
    cache
        .schedule
        .push(sample_course("星期三", "7~9", "微算機系統實習"));
    // Thursday: 3~4, 5~6
    cache
        .schedule
        .push(sample_course("星期四", "3~4", "物聯網安全技術2"));
    cache
        .schedule
        .push(sample_course("星期四", "5~6", "工程數學"));
    // Friday: 2, 3~4, 5
    cache
        .schedule
        .push(sample_course("星期五", "2", "資料庫系統2"));
    cache
        .schedule
        .push(sample_course("星期五", "3~4", "編譯器原理2"));
    cache
        .schedule
        .push(sample_course("星期五", "5", "工程數學2"));
    // Unscheduled: 1 course
    cache
        .schedule
        .push(sample_course("", "", "未排定時間課程"));

    let mut model = ScheduleModel::default();

    // 1. Initial cursor validation: cursor at (0, 0) should automatically snap to Monday 5~6 (idx 5)
    model.ensure_valid_cursor(&cache);
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "資訊安全"
    );

    // 2. Down key on Monday: moves to next course on Monday (7~8, idx 7)
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (0, 7));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "藝術概論"
    );

    // 3. Down key on Monday 7~8: no more courses on Monday, smartly jumps to next day (Tuesday 2, idx 1)
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (1, 1));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "物聯網安全技術"
    );

    // 4. Up key from Tuesday 2: smartly jumps back to Monday 7~8 (idx 7)
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor, (0, 7));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "藝術概論"
    );

    // 5. Up key on Monday: returns to Monday 5~6 (idx 5)
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "資訊安全"
    );

    // 6. Right key from Monday 5~6 (center 5.5):
    // Tuesday has [2 (center 1.0), 6 (center 6.0)].
    // Smart snapping picks Tuesday 6 (idx 6, dist 0.5 vs 4.5)!
    model.update(make_key(KeyCode::Right), &cache);
    assert_eq!(model.cursor, (1, 6));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "資訊安全2"
    );

    // 7. Right key from Tuesday 6 (center 6.0):
    // Wednesday has [1~2 (0.5), 3~4 (2.5), 5 (5.0), 7~9 (8.0)].
    // Closest is Wednesday 5 (dist 1.0). Smart snapping picks Wednesday 5!
    model.update(make_key(KeyCode::Right), &cache);
    assert_eq!(model.cursor, (2, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "編譯器原理"
    );

    // 8. Down key on Wednesday 5: moves to Wednesday 7~9 (idx 7)
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (2, 7));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "微算機系統實習"
    );

    // 9. Right key from Wednesday 7~9 (center 8.0):
    // Thursday has [3~4 (center 2.5), 5~6 (center 5.5)].
    // Closest is Thursday 5~6 (dist 2.5 vs 5.5). Smart snapping picks Thursday 5~6!
    model.update(make_key(KeyCode::Right), &cache);
    assert_eq!(model.cursor, (3, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "工程數學"
    );

    // 10. Left key from Thursday 5~6 (center 5.5):
    // Smartly snaps back to Wednesday 5 (center 5.0, dist 0.5)!
    model.update(make_key(KeyCode::Left), &cache);
    assert_eq!(model.cursor, (2, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "編譯器原理"
    );
}

#[test]
fn test_smart_snapping_skips_empty_days() {
    let mut cache = LocalCache::default();
    // Monday has course, Tuesday is empty, Wednesday has course
    cache
        .schedule
        .push(sample_course("星期一", "2", "週一課程"));
    cache
        .schedule
        .push(sample_course("星期三", "3", "週三課程"));

    let mut model = ScheduleModel::default();
    model.ensure_valid_cursor(&cache);
    assert_eq!(model.cursor, (0, 1)); // Monday period 2

    // Moving Right skips Tuesday (empty) and snaps directly to Wednesday period 3 (idx 2)
    model.update(make_key(KeyCode::Right), &cache);
    assert_eq!(model.cursor, (2, 2));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "週三課程"
    );

    // Moving Left skips Tuesday and snaps directly back to Monday period 2 (idx 1)
    model.update(make_key(KeyCode::Left), &cache);
    assert_eq!(model.cursor, (0, 1));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "週一課程"
    );
}

#[test]
fn test_period_time_ranges() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();

    assert_eq!(period_time_range("1"), Some((t(8, 10), t(9, 0))));
    assert_eq!(period_time_range("2"), Some((t(9, 10), t(10, 0))));
    assert_eq!(period_time_range("3"), Some((t(10, 10), t(11, 0))));
    assert_eq!(period_time_range("4"), Some((t(11, 10), t(12, 0))));
    assert_eq!(period_time_range("N"), Some((t(12, 10), t(13, 0))));
    assert_eq!(period_time_range("5"), Some((t(13, 10), t(14, 0))));
    assert_eq!(period_time_range("6"), Some((t(14, 10), t(15, 0))));
    assert_eq!(period_time_range("7"), Some((t(15, 10), t(16, 0))));
    assert_eq!(period_time_range("8"), Some((t(16, 10), t(17, 0))));
    assert_eq!(period_time_range("9"), Some((t(17, 10), t(18, 0))));
    assert_eq!(period_time_range("A"), Some((t(18, 25), t(19, 15))));
    assert_eq!(period_time_range("B"), Some((t(19, 20), t(20, 10))));
    assert_eq!(period_time_range("C"), Some((t(20, 15), t(21, 5))));
    assert_eq!(period_time_range("D"), Some((t(21, 10), t(22, 0))));
    assert_eq!(period_time_range("Invalid"), None);
}

#[test]
fn test_scheduled_block_time_range() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "5~6", "資料結構"));
    cache
        .schedule
        .push(sample_course("星期二", "A~C", "夜間專案"));

    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
    let blocks = ScheduleModel::get_scheduled_blocks(&cache);

    // Block 0: 資料結構 on Monday, period 5~6
    let block_ds = &blocks[0];
    assert_eq!(
        block_ds.time_range(&active_periods),
        Some((t(13, 10), t(15, 0)))
    );

    // Block 1: 夜間專案 on Tuesday, period A~C
    let block_proj = &blocks[1];
    assert_eq!(
        block_proj.time_range(&active_periods),
        Some((t(18, 25), t(21, 5)))
    );
}

#[test]
fn test_ongoing_and_upcoming_courses_same_day() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1", "微積分"));
    cache
        .schedule
        .push(sample_course("星期一", "5~6", "資料結構"));
    cache
        .schedule
        .push(sample_course("星期二", "2", "英文"));

    // 1. Monday 07:30 - Before any classes
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(7, 30),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 2. Monday 08:30 - During period 1 (08:10 - 09:00)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(8, 30),
    );
    assert_eq!(ongoing.as_ref().unwrap().course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 3. Monday 09:05 - Class break between 09:00 and 09:10
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(9, 5),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 4. Monday 14:00 - During multi-period class 5~6 (13:10 - 15:00)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(14, 0),
    );
    assert_eq!(ongoing.as_ref().unwrap().course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "英文");
    assert_eq!(upcoming.as_ref().unwrap().1, 1); // tomorrow (Tuesday)

    // 5. Monday 17:00 - After all classes today
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(17, 0),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "英文");
    assert_eq!(upcoming.as_ref().unwrap().1, 1); // tomorrow (Tuesday)
}

#[test]
fn test_upcoming_course_weekend_and_future_wrapping() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1~2", "微積分"));
    cache
        .schedule
        .push(sample_course("星期五", "7~8", "作業系統"));

    // 1. Friday 17:30 - After all classes on Friday, next class is Monday (3 days ahead)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Fri,
        t(17, 30),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 3); // Monday is 3 days ahead

    // 2. Saturday 12:00 - Weekend, next class is Monday (2 days ahead)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Sat,
        t(12, 0),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 2);

    // 3. Sunday 18:00 - Weekend, next class is Monday (1 day ahead)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Sun,
        t(18, 0),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 1);
}

#[test]
fn test_upcoming_course_wraps_around_single_course_in_week() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期三", "3~4", "編譯器原理"));

    // Wednesday 13:00 - After the only class in the week, wraps to next Wednesday (7 days ahead)
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Wed,
        t(13, 0),
    );
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "編譯器原理");
    assert_eq!(upcoming.as_ref().unwrap().1, 7);
}

#[test]
fn test_cursor_initial_focus_behavior() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    // Monday 1 (08:10-09:00), Monday 5 (13:10-14:00)
    cache
        .schedule
        .push(sample_course("星期一", "1", "微積分"));
    cache
        .schedule
        .push(sample_course("星期一", "5", "資料結構"));
    cache
        .schedule
        .push(sample_course("星期二", "2", "英文"));

    let mut model = ScheduleModel::default();

    // 1. During Monday 1 (08:30) -> auto-focuses on ongoing course: Monday 1 (0, 0)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(8, 30));
    assert_eq!(model.cursor, (0, 0));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "微積分"
    );

    // 2. Break time Monday 10:00 -> auto-focuses on upcoming course: Monday 5 (0, 5)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "資料結構"
    );

    // 3. Monday evening 19:00 -> auto-focuses on next day's course: Tuesday 2 (1, 1)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(19, 0));
    assert_eq!(model.cursor, (1, 1));
    assert_eq!(
        model.get_selected_course(&cache).unwrap().name,
        "英文"
    );

    // 4. Empty cache -> falls back to (0, 0)
    let empty_cache = LocalCache::default();
    model.select_current_or_upcoming_at(&empty_cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, 0));

    // 5. Unscheduled only -> falls back to unscheduled position
    let mut unsched_cache = LocalCache::default();
    unsched_cache
        .schedule
        .push(sample_course("", "", "實習課"));
    let (_, active_periods) = ScheduleModel::get_grid_dims(&unsched_cache);
    model.select_current_or_upcoming_at(&unsched_cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, active_periods.len()));
    assert_eq!(
        model.get_selected_course(&unsched_cache).unwrap().name,
        "實習課"
    );
}

#[test]
fn test_build_status_line() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1", "微積分"));
    cache
        .schedule
        .push(sample_course("星期二", "2", "英文"));

    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);

    // 1. Ongoing and upcoming
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(8, 30),
    );
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("進行中"));
    assert!(text.contains("微積分"));
    assert!(text.contains("下一堂"));
    assert!(text.contains("英文"));

    // 2. Currently no class, upcoming exists
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &cache,
        Weekday::Mon,
        t(10, 0),
    );
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("目前無課"));
    assert!(text.contains("下一堂"));
    assert!(text.contains("英文"));

    // 3. Empty schedule
    let empty_cache = LocalCache::default();
    let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
        &empty_cache,
        Weekday::Mon,
        t(10, 0),
    );
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("目前無課"));
    assert!(text.contains("無後續課程"));
}

#[test]
fn test_time_slot_constraints_when_no_n_course() {
    let active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];
    let constraints = ScheduleModel::get_time_slot_constraints(&active_periods, false);

    assert_eq!(constraints.len(), active_periods.len());
    for (i, &p) in active_periods.iter().enumerate() {
        if p == "N" {
            assert_eq!(
                constraints[i],
                Constraint::Length(1),
                "Period N must have Constraint::Length(1) when no N course"
            );
        } else {
            assert_eq!(
                constraints[i],
                Constraint::Fill(1),
                "Period {} must have Constraint::Fill(1) when no N course",
                p
            );
        }
    }
}

#[test]
fn test_time_slot_constraints_when_has_n_course() {
    let active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];
    let constraints = ScheduleModel::get_time_slot_constraints(&active_periods, true);

    assert_eq!(constraints.len(), active_periods.len());
    for (i, &p) in active_periods.iter().enumerate() {
        assert_eq!(
            constraints[i],
            Constraint::Fill(1),
            "Period {} must have Constraint::Fill(1) when N has courses",
            p
        );
    }
}

#[test]
fn test_day_slot_constraints_when_no_n_course() {
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1~2", "微積分"));
    cache
        .schedule
        .push(sample_course("星期一", "5~6", "資料結構"));

    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
    let n_has_course = cache
        .schedule
        .iter()
        .any(|c| period_includes(&c.period, "N"));
    assert!(!n_has_course, "Schedule should have no courses in period N");

    let slots = ScheduleModel::get_day_slots(&cache, "星期一", &active_periods);
    let constraints = ScheduleModel::get_day_slot_constraints(&slots, n_has_course);

    assert_eq!(slots.len(), constraints.len());

    // Locate empty N slot
    let n_slot_idx = slots
        .iter()
        .position(|s| s.is_empty_n)
        .expect("Must have an empty N slot");

    assert_eq!(
        constraints[n_slot_idx],
        Constraint::Length(1),
        "Empty N slot must have Constraint::Length(1)"
    );

    for (i, s) in slots.iter().enumerate() {
        if i == n_slot_idx {
            continue;
        }
        assert_eq!(
            constraints[i],
            Constraint::Fill(s.span),
            "Slot {} (span {}) must have Constraint::Fill({})",
            i,
            s.span,
            s.span
        );
    }
}

#[test]
fn test_day_slot_constraints_when_has_n_course() {
    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "N", "午間討論"));

    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
    let n_has_course = cache
        .schedule
        .iter()
        .any(|c| period_includes(&c.period, "N"));
    assert!(n_has_course, "Schedule should have course in period N");

    let slots = ScheduleModel::get_day_slots(&cache, "星期一", &active_periods);
    let constraints = ScheduleModel::get_day_slot_constraints(&slots, n_has_course);

    assert_eq!(slots.len(), constraints.len());
    for (i, s) in slots.iter().enumerate() {
        assert_eq!(
            constraints[i],
            Constraint::Fill(s.span),
            "Slot {} with N course must have Constraint::Fill({})",
            i,
            s.span
        );
    }
}

#[test]
fn test_render_with_no_n_course_terminal() {
    use ratatui::{Terminal, backend::TestBackend};

    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1~2", "微積分"));
    cache
        .schedule
        .push(sample_course("星期三", "5~6", "計算機網路"));

    let backend = TestBackend::new(100, 45);
    let mut terminal = Terminal::new(backend).unwrap();
    let mut model = ScheduleModel::new(&cache);

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    // Check that 'N' appears in the rendered buffer
    let mut found_n = false;
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            if let Some(cell) = buffer.cell((x, y))
                && cell.symbol() == "N"
            {
                found_n = true;
                break;
            }
        }
        if found_n {
            break;
        }
    }
    assert!(found_n, "Period 'N' label must be rendered on screen");
}

#[test]
fn test_selected_course_has_no_background_color() {
    use ratatui::{Terminal, backend::TestBackend};

    let mut cache = LocalCache::default();
    cache
        .schedule
        .push(sample_course("星期一", "1~2", "演算法"));
    cache
        .schedule
        .push(sample_course("未排定", "未排定", "專題研究"));

    let backend = TestBackend::new(100, 45);
    let mut terminal = Terminal::new(backend).unwrap();
    let mut model = ScheduleModel::new(&cache);

    // 1. Scheduled course selected
    model.cursor = (0, 0);
    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            if let Some(cell) = buffer.cell((x, y)) {
                assert_ne!(
                    cell.bg,
                    Color::Rgb(40, 40, 40),
                    "Cell ({x}, {y}) should not have dark gray background"
                );
            }
        }
    }

    // 2. Unscheduled course selected
    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
    model.cursor = (0, active_periods.len());
    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            if let Some(cell) = buffer.cell((x, y)) {
                assert_ne!(
                    cell.bg,
                    Color::Rgb(40, 40, 40),
                    "Unscheduled cell ({x}, {y}) should not have dark gray background"
                );
            }
        }
    }
}

#[test]
fn test_continuous_loop_navigation() {
    let mut cache = LocalCache::default();
    cache.schedule.push(sample_course("星期一", "1", "週一課"));
    cache.schedule.push(sample_course("星期二", "5", "週二課"));
    cache.schedule.push(sample_course("星期五", "8", "週五課"));
    cache.schedule.push(sample_course("", "", "無時間課1"));
    cache.schedule.push(sample_course("", "", "無時間課2"));

    let (_, periods) = ScheduleModel::get_grid_dims(&cache);
    let mut model = ScheduleModel::default();
    model.ensure_valid_cursor(&cache);
    assert_eq!(model.cursor, (0, 0)); // Monday period 1
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週一課");

    // 1. Moving Down advances from Monday -> Tuesday -> Friday
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (1, 5)); // Tuesday period 5 (idx 5, because N is idx 4)
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週二課");

    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (4, 8)); // Friday period 8 (idx 8)
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週五課");

    // 2. Moving Down from Friday (last day) -> jumps to first unscheduled course
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor.1, periods.len());
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課1");

    // 3. Moving Down in unscheduled -> second unscheduled course
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor.1, periods.len() + 1);
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課2");

    // 4. Moving Down from last unscheduled -> loops back to Monday (first course)
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (0, 0));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週一課");

    // 5. Moving Up from Monday (top of week) -> jumps to last unscheduled course
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor.1, periods.len() + 1);
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課2");

    // 6. Moving Up in unscheduled -> first unscheduled course
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor.1, periods.len());
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課1");

    // 7. Moving Up from first unscheduled -> jumps to Friday (last day's last course)
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor, (4, 8));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週五課");
}

#[test]
fn test_wasd_navigation() {
    let mut cache = LocalCache::default();
    cache.schedule.push(sample_course("星期一", "1", "週一課1"));
    cache.schedule.push(sample_course("星期一", "3", "週一課2"));
    cache.schedule.push(sample_course("星期二", "3", "週二課"));

    let mut model = ScheduleModel::default();
    model.ensure_valid_cursor(&cache);
    assert_eq!(model.cursor, (0, 0));

    // 's' moves down
    model.update(make_key(KeyCode::Char('s')), &cache);
    assert_eq!(model.cursor, (0, 2));

    // 'w' moves up
    model.update(make_key(KeyCode::Char('w')), &cache);
    assert_eq!(model.cursor, (0, 0));

    // 'd' moves right
    model.update(make_key(KeyCode::Char('d')), &cache);
    assert_eq!(model.cursor, (1, 2));

    // 'a' moves left
    model.update(make_key(KeyCode::Char('a')), &cache);
    assert_eq!(model.cursor, (0, 2));
}

#[test]
fn test_semester_selection_helpers() {
    let mut model = ScheduleModel::default();

    // 1. Initial state with no semesters
    assert!(model.available_semesters.is_empty());
    assert_eq!(model.selected_semester(), None);

    // prev/next on empty semesters should not panic or underflow
    model.prev_semester();
    assert_eq!(model.selected_semester_idx, 0);
    assert_eq!(model.selected_semester(), None);

    model.next_semester();
    assert_eq!(model.selected_semester_idx, 0);
    assert_eq!(model.selected_semester(), None);

    // 2. Set available semesters
    model.set_semesters(vec![
        "112-1".to_string(),
        "112-2".to_string(),
        "113-1".to_string(),
        "113-2".to_string(),
    ]);
    assert_eq!(model.selected_semester_idx, 0);
    assert_eq!(model.selected_semester(), Some("112-1"));

    // 3. prev_semester at index 0 stays at 0 (lower bound)
    model.prev_semester();
    assert_eq!(model.selected_semester_idx, 0);
    assert_eq!(model.selected_semester(), Some("112-1"));

    // 4. next_semester moves sequentially
    model.next_semester();
    assert_eq!(model.selected_semester_idx, 1);
    assert_eq!(model.selected_semester(), Some("112-2"));

    model.next_semester();
    assert_eq!(model.selected_semester_idx, 2);
    assert_eq!(model.selected_semester(), Some("113-1"));

    model.next_semester();
    assert_eq!(model.selected_semester_idx, 3);
    assert_eq!(model.selected_semester(), Some("113-2"));

    // 5. next_semester at last index stays at 3 (upper bound)
    model.next_semester();
    assert_eq!(model.selected_semester_idx, 3);
    assert_eq!(model.selected_semester(), Some("113-2"));

    // 6. prev_semester moves back
    model.prev_semester();
    assert_eq!(model.selected_semester_idx, 2);
    assert_eq!(model.selected_semester(), Some("113-1"));

    // 7. set_semesters with shorter list clamps index safely
    model.set_semesters(vec!["114-1".to_string(), "114-2".to_string()]);
    assert_eq!(model.selected_semester_idx, 1);
    assert_eq!(model.selected_semester(), Some("114-2"));

    // 8. set_semesters with empty list resets index to 0
    model.set_semesters(vec![]);
    assert_eq!(model.selected_semester_idx, 0);
    assert_eq!(model.selected_semester(), None);
}

#[test]
fn test_semester_key_navigation() {
    let mut model = ScheduleModel::default();
    model.set_semesters(vec![
        "112-2".to_string(),
        "113-1".to_string(),
        "113-2".to_string(),
    ]);

    // Test with empty schedule cache
    let empty_cache = LocalCache::default();
    assert_eq!(model.selected_semester(), Some("112-2"));

    // ']' moves to next semester
    model.update(make_key(KeyCode::Char(']')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("113-1"));

    // '>' moves to next semester
    model.update(make_key(KeyCode::Char('>')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("113-2"));

    // Boundary check: '>' at last semester stays at last
    model.update(make_key(KeyCode::Char('>')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("113-2"));

    // '[' moves to previous semester
    model.update(make_key(KeyCode::Char('[')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("113-1"));

    // '<' moves to previous semester
    model.update(make_key(KeyCode::Char('<')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("112-2"));

    // Boundary check: '<' at first semester stays at first
    model.update(make_key(KeyCode::Char('<')), &empty_cache);
    assert_eq!(model.selected_semester(), Some("112-2"));

    // Test with non-empty schedule cache
    let mut cache = LocalCache::default();
    cache.schedule.push(sample_course("星期一", "1", "軟體工程"));
    model.update(make_key(KeyCode::Char(']')), &cache);
    assert_eq!(model.selected_semester(), Some("113-1"));
}

#[test]
fn test_semester_title_and_render_indicator() {
    use ratatui::{backend::TestBackend, Terminal};

    let mut model = ScheduleModel::default();
    model.set_semesters(vec!["113-2".to_string()]);

    // 1. Verify build_title
    let title = model.build_title(&[]);
    let title_text: String = title.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(title_text.contains("課表"));
    assert!(title_text.contains("113-2"));
    assert!(title_text.contains("◀"));
    assert!(title_text.contains("▶"));
    assert!(!title_text.contains("(使用 [ / ] 切換學期)"));

    let courses = vec![sample_course("星期一", "1", "微積分")];
    let title_with_courses = model.build_title(&courses);
    let title_courses_text: String = title_with_courses
        .spans
        .iter()
        .map(|s| s.content.as_ref())
        .collect();
    assert!(title_courses_text.contains("[1 門 / 3 學分 (△0 ◇0 ▲3 ★0 ☆0)]"));

    // 2. Verify rendering in terminal buffer with empty schedule
    let empty_cache = LocalCache::default();
    let backend = TestBackend::new(100, 20);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &empty_cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let mut full_rendered = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            if let Some(cell) = buffer.cell((x, y)) {
                full_rendered.push_str(cell.symbol());
            }
        }
        full_rendered.push('\n');
    }
    assert!(
        full_rendered.contains("113-2"),
        "Buffer should contain semester 113-2. Rendered:\n{}",
        full_rendered
    );
    assert!(
        full_rendered.contains("◀"),
        "Buffer should contain ◀ arrow. Rendered:\n{}",
        full_rendered
    );
    assert!(
        full_rendered.contains("▶"),
        "Buffer should contain ▶ arrow. Rendered:\n{}",
        full_rendered
    );
}
