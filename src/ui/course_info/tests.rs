use super::*;
use crate::api::models::{Course, CourseStudent, CourseSyllabus};
use ratatui::{backend::TestBackend, style::Color, Terminal};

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
    assert_eq!(list[0].score_policy, "Midterm: 30%, Final: 30%, Homework: 40%");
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
            CourseInfoModel::draw_raw(f, f.area(), &course, Some(&syllabuses), Some(&students), 0, 0);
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
            CourseInfoModel::draw_raw(f, f.area(), &course, Some(&syllabuses), Some(&students), 1, 0);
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
}
