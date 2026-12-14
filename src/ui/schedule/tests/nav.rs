use super::{make_key, sample_course};
use crate::ui::app::LocalCache;
use crate::ui::schedule::*;
use crate::ui::submodel::SubModel;
use chrono::{NaiveTime, Weekday};
use crossterm::event::KeyCode;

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
    cache.schedule.push(sample_course("", "", "未排定時間課程"));

    let mut model = ScheduleModel::default();

    // 1. Initial cursor validation: cursor at (0, 0) should automatically snap to Monday 5~6 (idx 5)
    model.ensure_valid_cursor(&cache);
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "資訊安全");

    // 2. Down key on Monday: moves to next course on Monday (7~8, idx 7)
    model.update(make_key(KeyCode::Down), &cache);
    assert_eq!(model.cursor, (0, 7));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "藝術概論");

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
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "藝術概論");

    // 5. Up key on Monday: returns to Monday 5~6 (idx 5)
    model.update(make_key(KeyCode::Up), &cache);
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "資訊安全");

    // 6. Right key from Monday 5~6 (center 5.5):
    // Tuesday has [2 (center 1.0), 6 (center 6.0)].
    // Smart snapping picks Tuesday 6 (idx 6, dist 0.5 vs 4.5)!
    model.update(make_key(KeyCode::Right), &cache);
    assert_eq!(model.cursor, (1, 6));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "資訊安全2");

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
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "工程數學");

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
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週三課程");

    // Moving Left skips Tuesday and snaps directly back to Monday period 2 (idx 1)
    model.update(make_key(KeyCode::Left), &cache);
    assert_eq!(model.cursor, (0, 1));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "週一課程");
}

#[test]
fn test_cursor_initial_focus_behavior() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    // Monday 1 (08:10-09:00), Monday 5 (13:10-14:00)
    cache.schedule.push(sample_course("星期一", "1", "微積分"));
    cache
        .schedule
        .push(sample_course("星期一", "5", "資料結構"));
    cache.schedule.push(sample_course("星期二", "2", "英文"));

    let mut model = ScheduleModel::default();

    // 1. During Monday 1 (08:30) -> auto-focuses on ongoing course: Monday 1 (0, 0)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(8, 30));
    assert_eq!(model.cursor, (0, 0));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "微積分");

    // 2. Break time Monday 10:00 -> auto-focuses on upcoming course: Monday 5 (0, 5)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, 5));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "資料結構");

    // 3. Monday evening 19:00 -> auto-focuses on next day's course: Tuesday 2 (1, 1)
    model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(19, 0));
    assert_eq!(model.cursor, (1, 1));
    assert_eq!(model.get_selected_course(&cache).unwrap().name, "英文");

    // 4. Empty cache -> falls back to (0, 0)
    let empty_cache = LocalCache::default();
    model.select_current_or_upcoming_at(&empty_cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, 0));

    // 5. Unscheduled only -> falls back to unscheduled position
    let mut unsched_cache = LocalCache::default();
    unsched_cache.schedule.push(sample_course("", "", "實習課"));
    let (_, active_periods) = ScheduleModel::get_grid_dims(&unsched_cache);
    model.select_current_or_upcoming_at(&unsched_cache, Weekday::Mon, t(10, 0));
    assert_eq!(model.cursor, (0, active_periods.len()));
    assert_eq!(
        model.get_selected_course(&unsched_cache).unwrap().name,
        "實習課"
    );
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
