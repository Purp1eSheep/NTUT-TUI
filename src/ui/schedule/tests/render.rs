use super::sample_course;
use crate::ui::app::LocalCache;
use crate::ui::schedule::*;
use crate::ui::submodel::SubModel;
use chrono::{NaiveTime, Weekday};
use ratatui::style::Color;

#[test]
fn test_build_status_line() {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    let mut cache = LocalCache::default();
    cache.schedule.push(sample_course("星期一", "1", "微積分"));
    cache.schedule.push(sample_course("星期二", "2", "英文"));

    let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);

    // 1. Ongoing and upcoming
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(8, 30));
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("進行中"));
    assert!(text.contains("微積分"));
    assert!(text.contains("下一堂"));
    assert!(text.contains("英文"));

    // 2. Currently no class, upcoming exists
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&cache, Weekday::Mon, t(10, 0));
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("目前無課"));
    assert!(text.contains("下一堂"));
    assert!(text.contains("英文"));

    // 3. Empty schedule
    let empty_cache = LocalCache::default();
    let (ongoing, upcoming) =
        ScheduleModel::get_current_and_upcoming_courses_at(&empty_cache, Weekday::Mon, t(10, 0));
    let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
    let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(text.contains("目前無課"));
    assert!(text.contains("無後續課程"));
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
fn test_semester_title_and_render_indicator() {
    use ratatui::{Terminal, backend::TestBackend};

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

#[test]
fn test_next_semester_badge_in_title() {
    let mut model = ScheduleModel::default();
    let cur = crate::api::models::current_semester_key();
    let nxt = crate::api::models::next_semester_key();
    model.set_semesters(vec![nxt.clone(), cur.clone()]);

    // Selected index 0 -> next semester -> should show "(下學期)"
    let nxt_title = model.build_title(&[]);
    let nxt_text: String = nxt_title.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(nxt_text.contains(&nxt));
    assert!(nxt_text.contains("(下學期)"));

    // Selected index 1 -> current semester -> should NOT show "(下學期)"
    model.next_semester();
    let cur_title = model.build_title(&[]);
    let cur_text: String = cur_title.spans.iter().map(|s| s.content.as_ref()).collect();
    assert!(cur_text.contains(&cur));
    assert!(!cur_text.contains("(下學期)"));
}
