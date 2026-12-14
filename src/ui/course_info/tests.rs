use super::*;
use crate::api::models::{Course, CourseStudent, CourseSyllabus};
use ratatui::{Terminal, backend::TestBackend, style::Color};

#[test]
fn test_course_syllabus_deserialization() {
    let json_str = r#"[
        {
            "name": "劉建宏",
            "email": "cliu@ntut.edu.tw",
            "objective": "Introduce database concepts.",
            "schedule": "Week 1: Intro",
            "scorePolicy": "Midterm: 30%, Final: 30%, Homework: 40%",
            "materials": "Fundamentals of Database Systems",
            "consultation": "Mon 14:00-16:00",
            "remarks": "Online link will be provided"
        }
    ]"#;

    let list: Vec<CourseSyllabus> = serde_json::from_str(json_str).expect("deserialize syllabus");
    assert_eq!(list.len(), 1);
    assert_eq!(list[0].name, "劉建宏");
    assert_eq!(list[0].email, "cliu@ntut.edu.tw");
    assert_eq!(
        list[0].score_policy,
        "Midterm: 30%, Final: 30%, Homework: 40%"
    );
}

#[test]
fn test_course_info_render_no_dark_gray() {
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    let course = Course {
        day: "週三".to_string(),
        period: "2~4".to_string(),
        name: "資料庫系統".to_string(),
        instructor: "劉建宏".to_string(),
        location: "六教327(e)".to_string(),
        id: "362048".to_string(),
        credit: "3.0".to_string(),
        course_type: "▲".to_string(),
    };

    let syllabuses = vec![CourseSyllabus {
        name: "劉建宏".to_string(),
        email: "cliu@ntut.edu.tw".to_string(),
        objective: "Introduce database concepts.".to_string(),
        schedule: "Week 1: Intro".to_string(),
        score_policy: "Midterm: 30%, Final: 30%, Homework: 40%".to_string(),
        materials: "Fundamentals of Database Systems".to_string(),
        consultation: "Mon 14:00-16:00".to_string(),
        remarks: "".to_string(),
    }];

    let students = vec![
        CourseStudent {
            id: "111360109".to_string(),
            name: "何承軒".to_string(),
        },
        CourseStudent {
            id: "111592347".to_string(),
            name: "王大同".to_string(),
        },
    ];

    terminal
        .draw(|f| {
            CourseInfoModel::draw_raw(
                f,
                f.area(),
                &course,
                Some(&syllabuses),
                Some(&students),
                0,
                0,
            );
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as fg",
                x,
                y
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Cell ({}, {}) used forbidden Color::DarkGray as bg",
                x,
                y
            );
        }
    }

    // Test student roster tab rendering as well
    terminal
        .draw(|f| {
            CourseInfoModel::draw_raw(
                f,
                f.area(),
                &course,
                Some(&syllabuses),
                Some(&students),
                1,
                0,
            );
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Student tab: Cell ({}, {}) used forbidden Color::DarkGray as fg",
                x,
                y
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Student tab: Cell ({}, {}) used forbidden Color::DarkGray as bg",
                x,
                y
            );
        }
    }

    // Test student roster error state rendering
    let err_msg = "尚未登入入口網站".to_string();
    terminal
        .draw(|f| {
            render::draw_course_info(
                f,
                f.area(),
                &course,
                Some(&syllabuses),
                None,
                Some(&err_msg),
                1,
                0,
            );
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Error state: Cell ({}, {}) used forbidden Color::DarkGray as fg",
                x,
                y
            );
        }
    }

    // Test student roster empty state rendering
    let empty_students = Vec::new();
    let empty_backend = TestBackend::new(100, 30);
    let mut empty_terminal = Terminal::new(empty_backend).unwrap();
    empty_terminal
        .draw(|f| {
            render::draw_course_info(
                f,
                f.area(),
                &course,
                Some(&syllabuses),
                Some(&empty_students),
                None,
                1,
                0,
            );
        })
        .unwrap();

    let buffer = empty_terminal.backend().buffer();
    let mut found_empty_label = false;
    for y in 0..buffer.area.height {
        let mut row_str = String::new();
        for x in 0..buffer.area.width {
            row_str.push_str(buffer.cell((x, y)).unwrap().symbol());
        }
        let compact: String = row_str.chars().filter(|c| !c.is_whitespace()).collect();
        if compact.contains("查無修課名單") {
            found_empty_label = true;
            break;
        }
    }
    assert!(found_empty_label, "Expected to find empty roster label");
}

#[test]
fn test_course_info_render_student_vertical_and_filter_xueyuan() {
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    let course = Course {
        name: "演算法".to_string(),
        id: "310002".to_string(),
        ..Default::default()
    };

    let students = vec![
        CourseStudent {
            id: "學員".to_string(),
            name: "".to_string(),
        },
        CourseStudent {
            id: "111360109".to_string(),
            name: "何承軒".to_string(),
        },
        CourseStudent {
            id: "111592347".to_string(),
            name: "王大同".to_string(),
        },
    ];

    terminal
        .draw(|f| {
            CourseInfoModel::draw_raw(f, f.area(), &course, None, Some(&students), 1, 0);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let mut lines = Vec::new();
    for y in 0..buffer.area.height {
        let mut row_str = String::new();
        for x in 0..buffer.area.width {
            row_str.push_str(buffer.cell((x, y)).unwrap().symbol());
        }
        lines.push(row_str);
    }
    let compact_lines: Vec<String> = lines
        .iter()
        .map(|l| l.chars().filter(|c| !c.is_whitespace()).collect())
        .collect();
    let full_compact = compact_lines.join("\n");

    // "全班修課名單(共2人)" - "學員" filtered out!
    assert!(
        full_compact.contains("全班修課名單(共2人)"),
        "Should filter out '學員' row and count 2 students"
    );
    assert!(!full_compact.contains("學員"), "Should not contain '學員'");

    // Table header should exist
    assert!(
        full_compact.contains("序號學號姓名"),
        "Should contain column headers"
    );

    // Check vertical rows: each student on separate line
    let line1 = compact_lines
        .iter()
        .find(|l| l.contains("111360109"))
        .expect("Find student 1 row");
    assert!(line1.contains("1.111360109何承軒"));
    assert!(
        !line1.contains("111592347"),
        "Student 2 should not be on same row (must be vertical)"
    );

    let line2 = compact_lines
        .iter()
        .find(|l| l.contains("111592347"))
        .expect("Find student 2 row");
    assert!(line2.contains("2.111592347王大同"));
}
