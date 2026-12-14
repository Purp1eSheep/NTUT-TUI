use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use std::collections::HashMap;

use crate::api::models::{
    CampusCourse, CampusCourseName, CampusNamedItem, Course, WithdrawalStatItem,
};
use crate::ui::app::LocalCache;
use crate::ui::explore::search::{
    CourseSearchState, LanguageFilter, is_course_planned, toggle_course_planned,
};
use crate::ui::explore::simulator::{
    calculate_combined_credits, calculate_unique_credits, check_conflicts, get_unique_courses,
};
use crate::ui::explore::withdrawal::{WithdrawalRisk, WithdrawalSortMode, WithdrawalState};
use crate::ui::explore::{ExploreModel, ExploreSubTab};
use crate::ui::settings::Language;
use crate::ui::submodel::SubModel;
use ratatui::style::Color;

fn sample_campus_course(
    id: &str,
    name_zh: &str,
    teacher: &str,
    day: &str,
    periods: &[&str],
) -> CampusCourse {
    let mut time = HashMap::new();
    time.insert(
        day.to_string(),
        periods.iter().map(|p| p.to_string()).collect(),
    );

    CampusCourse {
        id: id.to_string(),
        code: format!("C_{}", id),
        name: CampusCourseName {
            zh: name_zh.to_string(),
            en: Some(format!("EN {}", name_zh)),
        },
        credit: "3.0".to_string(),
        hours: "3".to_string(),
        course_type: "★".to_string(),
        stage: "1".to_string(),
        class: vec![CampusNamedItem {
            name: "四資工四".to_string(),
            ..Default::default()
        }],
        teacher: vec![CampusNamedItem {
            name: teacher.to_string(),
            ..Default::default()
        }],
        time,
        classroom: vec![CampusNamedItem {
            name: "綜科301".to_string(),
            ..Default::default()
        }],
        notes: "英語授課 創創領域".to_string(),
        language: "英語".to_string(),
    }
}

#[test]
fn test_search_filtering_and_keywords() {
    let c1 = sample_campus_course("1001", "計算機網路", "王大明", "mon", &["1", "2"]);
    let c2 = sample_campus_course("1002", "演算法", "李小花", "tue", &["3", "4"]);
    let mut state = CourseSearchState::new();
    state.set_courses(vec![c1, c2]);

    assert_eq!(state.filtered_courses.len(), 2);

    state.query = "演算法".to_string();
    state.refilter();
    assert_eq!(state.filtered_courses.len(), 1);
    assert_eq!(state.filtered_courses[0].id, "1002");

    state.query = "王大明".to_string();
    state.refilter();
    assert_eq!(state.filtered_courses.len(), 1);
    assert_eq!(state.filtered_courses[0].id, "1001");

    state.query = "綜科301".to_string();
    state.refilter();
    assert_eq!(state.filtered_courses.len(), 2);
}

#[test]
fn test_search_language_filter() {
    let mut c1 = sample_campus_course("1001", "網路", "王大明", "mon", &["1"]);
    c1.language = "英語".to_string();
    let mut c2 = sample_campus_course("1002", "系統", "李小花", "tue", &["2"]);
    c2.language = "中文".to_string();
    c2.notes = "".to_string();

    let mut state = CourseSearchState::new();
    state.set_courses(vec![c1, c2]);

    state.language_filter = LanguageFilter::EnglishOnly;
    state.refilter();
    assert_eq!(state.filtered_courses.len(), 1);
    assert_eq!(state.filtered_courses[0].id, "1001");

    state.language_filter = LanguageFilter::ChineseOnly;
    state.refilter();
    assert_eq!(state.filtered_courses.len(), 1);
    assert_eq!(state.filtered_courses[0].id, "1002");
}

#[test]
fn test_toggle_course_planned() {
    let c = sample_campus_course("2001", "人工智慧", "陳教授", "wed", &["5", "6"]);
    let mut planned = Vec::new();

    assert!(!is_course_planned("2001", &planned));
    toggle_course_planned(&c, &mut planned);
    assert!(is_course_planned("2001", &planned));
    assert_eq!(planned.len(), 1);
    assert_eq!(planned[0].day, "星期三");
    assert_eq!(planned[0].period, "5, 6");

    // Toggle off
    toggle_course_planned(&c, &mut planned);
    assert!(!is_course_planned("2001", &planned));
    assert!(planned.is_empty());
}

#[test]
fn test_conflict_detection_enrolled_vs_planned() {
    let enrolled = vec![Course {
        day: "星期一".to_string(),
        period: "1, 2".to_string(),
        name: "微積分".to_string(),
        instructor: "老師A".to_string(),
        location: "教室A".to_string(),
        id: "E01".to_string(),
        credit: "3.0".to_string(),
        course_type: "○".to_string(),
    }];

    // Planned course on Monday period 2, 3 (conflicts on period 2)
    let planned_conflict = vec![Course {
        day: "星期一".to_string(),
        period: "2, 3".to_string(),
        name: "線性代數".to_string(),
        instructor: "老師B".to_string(),
        location: "教室B".to_string(),
        id: "P01".to_string(),
        credit: "3.0".to_string(),
        course_type: "▲".to_string(),
    }];

    let conflicts = check_conflicts(&enrolled, &planned_conflict);
    assert_eq!(conflicts.len(), 1);
    assert_eq!(conflicts[0].period, "2");
    assert_eq!(conflicts[0].course_a_id, "E01");
    assert_eq!(conflicts[0].course_b_id, "P01");

    // Planned course on Monday period 3, 4 (no conflict)
    let planned_no_conflict = vec![Course {
        day: "星期一".to_string(),
        period: "3, 4".to_string(),
        name: "物理".to_string(),
        instructor: "老師C".to_string(),
        location: "教室C".to_string(),
        id: "P02".to_string(),
        credit: "3.0".to_string(),
        course_type: "○".to_string(),
    }];

    let no_conflicts = check_conflicts(&enrolled, &planned_no_conflict);
    assert!(no_conflicts.is_empty());
}

#[test]
fn test_conflict_detection_planned_vs_planned() {
    let enrolled = Vec::new();
    let planned = vec![
        Course {
            day: "星期二".to_string(),
            period: "5, 6".to_string(),
            name: "音樂欣賞".to_string(),
            instructor: "老師1".to_string(),
            location: "綜科101".to_string(),
            id: "P01".to_string(),
            credit: "2.0".to_string(),
            course_type: "☆".to_string(),
        },
        Course {
            day: "星期二".to_string(),
            period: "6, 7".to_string(),
            name: "歷史與文化".to_string(),
            instructor: "老師2".to_string(),
            location: "綜科102".to_string(),
            id: "P02".to_string(),
            credit: "2.0".to_string(),
            course_type: "☆".to_string(),
        },
    ];

    let conflicts = check_conflicts(&enrolled, &planned);
    assert_eq!(conflicts.len(), 1);
    assert_eq!(conflicts[0].period, "6");
    assert!(!conflicts[0].is_with_enrolled);
}

#[test]
fn test_credits_calculation_deduplication() {
    let courses = vec![
        Course {
            day: "星期一".to_string(),
            period: "1".to_string(),
            name: "軟體工程".to_string(),
            instructor: "老師".to_string(),
            location: "教室".to_string(),
            id: "SE101".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        },
        Course {
            day: "星期一".to_string(),
            period: "2".to_string(),
            name: "軟體工程".to_string(),
            instructor: "老師".to_string(),
            location: "教室".to_string(),
            id: "SE101".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        },
    ];

    assert_eq!(get_unique_courses(&courses).len(), 1);
    assert_eq!(calculate_unique_credits(&courses), 3.0);
}

#[test]
fn test_withdrawal_distribution_and_risk() {
    let stats = vec![
        WithdrawalStatItem {
            name: "高退選師".to_string(),
            withdraw: 30,
            people: 100,
            rate: 30.0,
            rate_percent: "30.00".to_string(),
        },
        WithdrawalStatItem {
            name: "中退選師".to_string(),
            withdraw: 10,
            people: 100,
            rate: 10.0,
            rate_percent: "10.00".to_string(),
        },
        WithdrawalStatItem {
            name: "低退選師".to_string(),
            withdraw: 0,
            people: 100,
            rate: 0.0,
            rate_percent: "0.00".to_string(),
        },
    ];

    let mut state = WithdrawalState::new();
    state.set_stats(stats);

    assert!(state.distribution.is_some());
    let dist = state.distribution.as_ref().unwrap();
    assert_eq!(dist.mean, (30.0 + 10.0 + 0.0) / 3.0);

    assert_eq!(state.classify_risk(30.0), WithdrawalRisk::High);
    assert_eq!(state.classify_risk(10.0), WithdrawalRisk::Normal);
    assert_eq!(state.classify_risk(0.0), WithdrawalRisk::Low);
}

#[test]
fn test_withdrawal_sorting_modes() {
    let stats = vec![
        WithdrawalStatItem {
            name: "老師B".to_string(),
            withdraw: 15,
            people: 50,
            rate: 30.0,
            rate_percent: "30.00".to_string(),
        },
        WithdrawalStatItem {
            name: "老師A".to_string(),
            withdraw: 40,
            people: 200,
            rate: 20.0,
            rate_percent: "20.00".to_string(),
        },
    ];

    let mut state = WithdrawalState::new();
    state.set_stats(stats);

    // RateDesc
    state.sort_mode = WithdrawalSortMode::RateDesc;
    state.refilter();
    assert_eq!(state.filtered_stats[0].name, "老師B");

    // WithdrawDesc
    state.sort_mode = WithdrawalSortMode::WithdrawDesc;
    state.refilter();
    assert_eq!(state.filtered_stats[0].name, "老師A");
}

#[test]
fn test_explore_model_navigation_and_rendering() {
    let mut cache = LocalCache::default();
    let c = sample_campus_course("3001", "作業系統", "林老師", "wed", &["1", "2"]);
    cache.campus_courses = vec![c];
    cache.withdrawal_stats = vec![WithdrawalStatItem {
        name: "林老師".to_string(),
        withdraw: 5,
        people: 60,
        rate: 8.33,
        rate_percent: "8.33".to_string(),
    }];

    let mut model = ExploreModel::new(&cache);
    let key = |c| KeyEvent::new(KeyCode::Char(c), KeyModifiers::NONE);

    // Switch subtabs via ] / [ and Right / Left
    model.update(key(']'), &cache);
    assert_eq!(model.active_subtab, ExploreSubTab::Simulator);

    model.update(KeyEvent::new(KeyCode::Right, KeyModifiers::NONE), &cache);
    assert_eq!(model.active_subtab, ExploreSubTab::Withdrawal);

    model.update(key('['), &cache);
    assert_eq!(model.active_subtab, ExploreSubTab::Simulator);

    model.update(KeyEvent::new(KeyCode::Left, KeyModifiers::NONE), &cache);
    assert_eq!(model.active_subtab, ExploreSubTab::Search);

    // Search editing state should report is_editing() == true and accept 'q' without leaving
    assert!(!model.is_editing());
    model.update(key('/'), &cache);
    assert!(model.is_editing());
    model.update(key('q'), &cache);
    assert_eq!(model.search_state.query, "q");
    model.update(KeyEvent::new(KeyCode::Esc, KeyModifiers::NONE), &cache);
    assert!(!model.is_editing());

    // Test render without panic
    let backend = TestBackend::new(120, 40);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    // Render simulator
    model.active_subtab = ExploreSubTab::Simulator;
    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    // Render withdrawal
    model.active_subtab = ExploreSubTab::Withdrawal;
    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();
}

#[test]
fn test_explore_utf8_input_ctrl_rejection_and_simulator_edge_cases() {
    let mut cache = LocalCache::default();
    let sun_course = sample_campus_course("4001", "週日專題", "陳老師", "sun", &["3", "4"]);
    cache.campus_courses = vec![sun_course];
    cache.schedule = vec![Course {
        id: "E100".to_string(),
        name: "資安實務".to_string(),
        credit: "3.0".to_string(),
        day: "星期一".to_string(),
        period: "1, 2".to_string(),
        ..Default::default()
    }];

    let mut model = ExploreModel::new(&cache);
    let key = |c| KeyEvent::new(KeyCode::Char(c), KeyModifiers::NONE);

    // Search UTF-8 input, Ctrl rejection, Backspace
    model.update(key('/'), &cache);
    model.update(
        KeyEvent::new(KeyCode::Char('u'), KeyModifiers::CONTROL),
        &cache,
    );
    model.update(key('專'), &cache);
    model.update(key('題'), &cache);
    assert_eq!(model.search_state.query, "專題");
    assert_eq!(model.search_state.filtered_courses.len(), 1);
    model.update(
        KeyEvent::new(KeyCode::Backspace, KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.search_state.query, "專");
    model.update(KeyEvent::new(KeyCode::Esc, KeyModifiers::NONE), &cache);
    assert!(!model.is_editing());

    // Withdrawal UTF-8 input & Ctrl rejection
    model.active_subtab = ExploreSubTab::Withdrawal;
    model.update(key('/'), &cache);
    model.update(
        KeyEvent::new(KeyCode::Char('w'), KeyModifiers::CONTROL),
        &cache,
    );
    model.update(key('王'), &cache);
    assert_eq!(model.withdrawal_state.query, "王");
    model.update(
        KeyEvent::new(KeyCode::Backspace, KeyModifiers::NONE),
        &cache,
    );
    assert_eq!(model.withdrawal_state.query, "");
    model.update(KeyEvent::new(KeyCode::Enter, KeyModifiers::NONE), &cache);
    assert!(!model.is_editing());

    // Simulator: empty-id removal targets exact row & Enter opens detail
    model.active_subtab = ExploreSubTab::Simulator;
    model.planned_courses = vec![
        Course {
            id: "".to_string(),
            name: "無代碼講座".to_string(),
            credit: "1.0".to_string(),
            day: "星期日".to_string(),
            period: "3".to_string(),
            ..Default::default()
        },
        Course {
            id: "E100".to_string(),
            name: "資安實務".to_string(),
            credit: "3.0".to_string(),
            day: "星期一".to_string(),
            period: "1, 2".to_string(),
            ..Default::default()
        },
    ];

    // Combined credits must not double-count overlapping E100
    assert_eq!(
        calculate_combined_credits(&cache.schedule, &model.planned_courses),
        4.0
    );

    // Enter selects index 0 (empty-id course)
    model.update(KeyEvent::new(KeyCode::Enter, KeyModifiers::NONE), &cache);
    assert_eq!(
        model.pending_detail_course.take().map(|c| c.name),
        Some("無代碼講座".to_string())
    );

    // Down selects index 1 (E100), 'd' removes E100 and leaves 無代碼講座
    model.update(key('j'), &cache);
    model.update(key('d'), &cache);
    assert_eq!(model.planned_courses.len(), 1);
    assert_eq!(model.planned_courses[0].name, "無代碼講座");

    // Delete empty-id entry at index 0 cleanly
    model.update(KeyEvent::new(KeyCode::Delete, KeyModifiers::NONE), &cache);
    assert!(model.planned_courses.is_empty());
}

#[test]
fn test_explore_renders_both_languages_compact_and_sunday_no_dark_gray() {
    let empty_cache = LocalCache::default();
    let mut full_cache = LocalCache {
        schedule: vec![Course {
            id: "SUN1".to_string(),
            name: "週日課程".to_string(),
            credit: "2.0".to_string(),
            day: "星期日".to_string(),
            period: "1".to_string(),
            ..Default::default()
        }],
        campus_courses: vec![sample_campus_course(
            "1001",
            "編譯器",
            "張老師",
            "mon",
            &["1"],
        )],
        withdrawal_stats: vec![WithdrawalStatItem {
            name: "張老師".to_string(),
            withdraw: 5,
            people: 50,
            rate: 10.0,
            rate_percent: "10.0%".to_string(),
        }],
        ..Default::default()
    };

    for lang in [Language::ZhTw, Language::EnUs] {
        full_cache.language = lang;
        let mut model = ExploreModel::new(&full_cache);

        for (w, h) in [(120, 40), (60, 16)] {
            for tab in [
                ExploreSubTab::Search,
                ExploreSubTab::Simulator,
                ExploreSubTab::Withdrawal,
            ] {
                model.active_subtab = tab;
                let backend = TestBackend::new(w, h);
                let mut terminal = Terminal::new(backend).unwrap();
                terminal
                    .draw(|f| {
                        model.draw(f, f.area(), &full_cache);
                    })
                    .unwrap();

                let buf = terminal.backend().buffer();
                if tab == ExploreSubTab::Simulator && w == 120 {
                    let text: String = buf
                        .content()
                        .iter()
                        .map(|c| c.symbol())
                        .filter(|s| !s.trim().is_empty())
                        .collect();
                    assert!(text.contains(if lang == Language::ZhTw {
                        "週日"
                    } else {
                        "Sun"
                    }));
                }
                for cell in buf.content() {
                    assert_ne!(cell.fg, Color::DarkGray);
                    assert_ne!(cell.bg, Color::DarkGray);
                }
            }
        }
    }

    // Empty unsynced state renders without panic
    let mut empty_model = ExploreModel::new(&empty_cache);
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();
    terminal
        .draw(|f| {
            empty_model.draw(f, f.area(), &empty_cache);
        })
        .unwrap();
}
