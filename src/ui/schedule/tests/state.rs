use super::{make_key, sample_course};
use crate::ui::app::LocalCache;
use crate::ui::schedule::*;
use crate::ui::submodel::SubModel;
use chrono::{NaiveTime, Weekday};
use crossterm::event::KeyCode;
use ratatui::layout::Constraint;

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
    cache.schedule.push(sample_course("星期一", "1", "微積分"));
    cache
        .schedule
        .push(sample_course("星期一", "5~6", "資料結構"));
    cache.schedule.push(sample_course("星期二", "2", "英文"));

    // 1. Monday 07:30 - Before any classes
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(7, 30));
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 2. Monday 08:30 - During period 1 (08:10 - 09:00)
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(8, 30));
    assert_eq!(ongoing.as_ref().unwrap().course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 3. Monday 09:05 - Class break between 09:00 and 09:10
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(9, 5));
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

    // 4. Monday 14:00 - During multi-period class 5~6 (13:10 - 15:00)
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(14, 0));
    assert_eq!(ongoing.as_ref().unwrap().course.name, "資料結構");
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "英文");
    assert_eq!(upcoming.as_ref().unwrap().1, 1); // tomorrow (Tuesday)

    // 5. Monday 17:00 - After all classes today
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(17, 0));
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
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Fri, t(17, 30));
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 3); // Monday is 3 days ahead

    // 2. Saturday 12:00 - Weekend, next class is Monday (2 days ahead)
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Sat, t(12, 0));
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
    assert_eq!(upcoming.as_ref().unwrap().1, 2);

    // 3. Sunday 18:00 - Weekend, next class is Monday (1 day ahead)
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Sun, t(18, 0));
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
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Wed, t(13, 0));
    assert_eq!(ongoing, None);
    assert_eq!(upcoming.as_ref().unwrap().0.course.name, "編譯器原理");
    assert_eq!(upcoming.as_ref().unwrap().1, 7);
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
    cache
        .schedule
        .push(sample_course("星期一", "1", "軟體工程"));
    model.update(make_key(KeyCode::Char(']')), &cache);
    assert_eq!(model.selected_semester(), Some("113-1"));
}
