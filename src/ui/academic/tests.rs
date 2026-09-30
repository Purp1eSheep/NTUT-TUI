use super::*;
use crate::api::models::{Course, Grade, SemesterGrades, SemesterRank, StudentInfo};
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::backend::TestBackend;
use ratatui::style::Color;
use ratatui::Terminal;

#[test]
fn test_match_semester() {
    assert!(match_semester(
        "114 學年度 第 2 學期 (2026 - Spring)",
        "114 - 2 2026 - Spring"
    ));
    assert!(match_semester(
        "113 學年度 第 1 學期 (2024 - Fall)",
        "113 - 1"
    ));
    assert!(!match_semester(
        "114 學年度 第 2 學期",
        "114 - 1"
    ));
}

#[test]
fn test_academic_navigation_and_render() {
    let mut model = AcademicModel::default();
    let cache = LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Default::default(),
        student_info: Some(StudentInfo {
            ranks: vec![
                SemesterRank {
                    semester: "114 - 2 2026 - Spring".to_string(),
                    class_sem: "31/60 (51.7%)".to_string(),
                    class_cum: "23/60 (38.3%)".to_string(),
                    dept_sem: "31/60 (51.7%)".to_string(),
                    dept_cum: "23/60 (38.3%)".to_string(),
                },
                SemesterRank {
                    semester: "114 - 1 2025 - Fall".to_string(),
                    class_sem: "30/61 (49.2%)".to_string(),
                    class_cum: "21/61 (34.4%)".to_string(),
                    dept_sem: "30/61 (49.2%)".to_string(),
                    dept_cum: "21/61 (34.4%)".to_string(),
                },
            ],
            gpas: vec![
                ("114 - 2".to_string(), "3.57".to_string()),
                ("114 - 1".to_string(), "3.56".to_string()),
            ],
        }),
        grades: vec![
            SemesterGrades {
                semester: "114 學年度 第 2 學期".to_string(),
                grades: vec![
                    Grade {
                        name: "系統程式".to_string(),
                        required_elective: "必".to_string(),
                        credits: "3.0".to_string(),
                        score: "85".to_string(),
                        ..Default::default()
                    },
                ],
            },
            SemesterGrades {
                semester: "114 學年度 第 1 學期".to_string(),
                grades: vec![
                    Grade {
                        name: "計算機組織".to_string(),
                        required_elective: "必".to_string(),
                        credits: "3.0".to_string(),
                        score: "88".to_string(),
                        ..Default::default()
                    },
                ],
            },
        ],
    };

    assert_eq!(model.selected_index, 0);

    // Test navigation
    model.update(
        KeyEvent::from(KeyCode::Char('j')),
        &cache,
    );
    assert_eq!(model.selected_index, 1);

    model.update(
        KeyEvent::from(KeyCode::Char('j')),
        &cache,
    );
    assert_eq!(model.selected_index, 1); // at boundary

    model.update(
        KeyEvent::from(KeyCode::Char('k')),
        &cache,
    );
    assert_eq!(model.selected_index, 0);

    // Test render to TestBackend
    let backend = TestBackend::new(100, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let content = format!("{:?}", buffer);
    assert!(content.contains("歷年總覽"));
    assert!(content.contains("3.57"));
    assert!(content.contains("31/60"));
    assert!(content.contains("▲專必"));
    assert!(content.contains("★專選"));
    assert!(content.contains("△校必"));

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
}

#[test]
fn test_academic_with_schedule_preview() {
    let mut model = AcademicModel::default();
    let cache = LocalCache {
        schedule: vec![
            Course {
                id: "310001".to_string(),
                name: "進階軟體工程".to_string(),
                instructor: "王教授".to_string(),
                location: "宏裕 301".to_string(),
                day: "1".to_string(),
                period: "2".to_string(),
                credit: "3.0".to_string(),
                course_type: "▲ 專業必修".to_string(),
            },
            Course {
                id: "310002".to_string(),
                name: "雲端計算實務".to_string(),
                instructor: "李教授".to_string(),
                location: "宏裕 302".to_string(),
                day: "2".to_string(),
                period: "3".to_string(),
                credit: "3.0".to_string(),
                course_type: "★ 專業選修".to_string(),
            },
        ],
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        student_info: Some(StudentInfo {
            ranks: vec![],
            gpas: vec![],
        }),
        grades: vec![
            SemesterGrades {
                semester: "113 學年度 第 2 學期".to_string(),
                grades: vec![
                    Grade {
                        name: "計算機組織".to_string(),
                        required_elective: "必".to_string(),
                        credits: "3.0".to_string(),
                        score: "80".to_string(),
                        ..Default::default()
                    },
                ],
            },
        ],
        language: Default::default(),
    };

    // Two rows in table: preview row (index 0) and 113-2 (index 1)
    assert_eq!(model.selected_index, 0);

    model.update(KeyEvent::from(KeyCode::Char('j')), &cache);
    assert_eq!(model.selected_index, 1);

    model.update(KeyEvent::from(KeyCode::Char('k')), &cache);
    assert_eq!(model.selected_index, 0);

    let backend = TestBackend::new(120, 30);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let mut text_output = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            text_output.push_str(cell.symbol());
        }
        text_output.push('\n');
    }
    let compact_text: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();

    // Verify preview row and summary
    assert!(compact_text.contains("本學期(預覽)"));
    assert!(compact_text.contains("AllPass預覽:"));
    assert!(compact_text.contains("+6(△0◇0▲3★3☆0)"));
    assert!(compact_text.contains("➜預計累計:9.0學分"));

    // Verify bottom bar has both earned total and preview row
    assert!(compact_text.contains("總計"));
    assert!(compact_text.contains("預計(AllPass)"));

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
}

#[test]
fn test_academic_footer_alignment_and_totals() {
    let mut model = AcademicModel::default();
    let cache = LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        student_info: Some(StudentInfo {
            ranks: vec![
                SemesterRank {
                    semester: "114 - 1".to_string(),
                    class_sem: "10/50".to_string(),
                    class_cum: "12/50".to_string(),
                    dept_sem: "10/50".to_string(),
                    dept_cum: "12/50".to_string(),
                },
            ],
            gpas: vec![("114 - 1".to_string(), "3.80".to_string())],
        }),
        grades: vec![
            SemesterGrades {
                semester: "114 學年度 第 1 學期".to_string(),
                grades: vec![
                    Grade {
                        name: "英文閱讀".to_string(),
                        required_elective: "必".to_string(),
                        category_symbol: "△".to_string(),
                        credits: "2.0".to_string(),
                        score: "80".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "博雅通識".to_string(),
                        required_elective: "必".to_string(),
                        category_symbol: "◇".to_string(),
                        credits: "2.0".to_string(),
                        score: "80".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "系統程式".to_string(),
                        required_elective: "必".to_string(),
                        category_symbol: "▲".to_string(),
                        credits: "3.0".to_string(),
                        score: "85".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "人工智慧".to_string(),
                        required_elective: "選".to_string(),
                        category_symbol: "★".to_string(),
                        credits: "3.0".to_string(),
                        score: "90".to_string(),
                        ..Default::default()
                    },
                    Grade {
                        name: "日文一".to_string(),
                        required_elective: "選".to_string(),
                        category_symbol: "☆".to_string(),
                        credits: "2.0".to_string(),
                        score: "85".to_string(),
                        ..Default::default()
                    },
                ],
            },
        ],
        language: Default::default(),
    };

    let backend = TestBackend::new(120, 20);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();

    // Convert buffer to lines
    let mut lines: Vec<String> = Vec::new();
    for y in 0..buffer.area.height {
        let mut line = String::new();
        for x in 0..buffer.area.width {
            line.push_str(buffer.cell((x, y)).unwrap().symbol());
        }
        lines.push(line);
    }

    let compact_lines: Vec<String> = lines
        .iter()
        .map(|l| l.chars().filter(|c| !c.is_whitespace()).collect())
        .collect();

    // Verify top summary line
    let top_summary = &compact_lines[1];
    assert!(top_summary.contains("總學期:1"));
    assert!(top_summary.contains("GPA:3.80"));
    assert!(top_summary.contains("12/50"));

    // Header line (e.g. line 3)
    let header_idx = compact_lines.iter().position(|l| l.contains("▲專必")).expect("header row not found");
    let header_line = &compact_lines[header_idx];
    assert!(header_line.contains("學期"));
    assert!(header_line.contains("△校必"));
    assert!(header_line.contains("◇通識"));
    assert!(header_line.contains("▲專必"));
    assert!(header_line.contains("★專選"));
    assert!(header_line.contains("☆系外"));
    assert!(header_line.contains("學分"));

    // Footer is at the bottom (line 18 in 20-height buffer, with borders at 0 and 19)
    let footer_idx = compact_lines.iter().rposition(|l| l.contains("總計")).expect("footer row not found");
    assert!(footer_idx > header_idx, "footer must be below header");
    assert_eq!(footer_idx, 18, "footer should be on line 18 (bottom right above border)");

    // Verify the divider line directly precedes the footer
    let divider_line = &compact_lines[footer_idx - 1];
    assert!(divider_line.contains("───"), "bottom divider should precede footer");

    let footer_line = &compact_lines[footer_idx];
    assert!(footer_line.contains("總計"));

    // Check categorized credits and total credits in footer
    // △ 校必: 2, ◇ 通識: 2, ▲ 專必: 3, ★ 專選: 3, ☆ 系外: 2, 實得/修習: 12
    assert!(footer_line.contains("2233212"), "Footer should contain categorized (2, 2, 3, 3, 2) and total (12) credits");

    let header_y = header_idx as u16;
    let footer_y = footer_idx as u16;
    let mut h_tri_x = 0;
    for x in 0..buffer.area.width {
        if buffer.cell((x, header_y)).unwrap().symbol() == "▲" {
            h_tri_x = x;
            break;
        }
    }
    let has_3_near = ((h_tri_x.saturating_sub(2))..=(h_tri_x + 5))
        .any(|x| buffer.cell((x, footer_y)).unwrap().symbol() == "3");
    assert!(has_3_near, "Footer should have '3' under header column '▲ 專必'");

    // Verify no Color::DarkGray used
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            let cell = buffer.cell((x, y)).unwrap();
            assert_ne!(cell.fg, Color::DarkGray);
            assert_ne!(cell.bg, Color::DarkGray);
        }
    }
}

#[test]
fn test_academic_i18n_and_empty_states() {
    use crate::ui::settings::Language;

    let mut model = AcademicModel::default();
    let cache_en = LocalCache {
        schedule: Vec::new(),
        last_updated: "2026-09-23 11:00".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Language::EnUs,
        student_info: Some(StudentInfo {
            ranks: vec![SemesterRank {
                semester: "114 - 1".to_string(),
                class_sem: "10/50".to_string(),
                class_cum: "12/50".to_string(),
                dept_sem: "10/50".to_string(),
                dept_cum: "12/50".to_string(),
            }],
            gpas: vec![("114 - 1".to_string(), "3.80".to_string())],
        }),
        grades: vec![SemesterGrades {
            semester: "114 學年度 第 1 學期".to_string(),
            grades: vec![Grade {
                name: "系統程式".to_string(),
                required_elective: "必".to_string(),
                category_symbol: "▲".to_string(),
                credits: "3.0".to_string(),
                score: "85".to_string(),
                ..Default::default()
            }],
        }],
    };

    let backend = TestBackend::new(120, 20);
    let mut terminal = Terminal::new(backend).unwrap();
    terminal.draw(|f| model.draw(f, f.area(), &cache_en)).unwrap();

    let buf = terminal.backend().buffer();
    let content = format!("{:?}", buf);
    assert!(content.contains("Academic Overview"));

    let mut text_output = String::new();
    for y in 0..buf.area.height {
        for x in 0..buf.area.width {
            text_output.push_str(buf[(x, y)].symbol());
        }
        text_output.push('\n');
    }
    assert!(text_output.contains("Sem"));
    assert!(text_output.contains("Avg"));
    assert!(text_output.contains("GPA"));
    assert!(text_output.contains("Req"));
    assert!(text_output.contains("Gen"));
    assert!(text_output.contains("Maj"));
    assert!(text_output.contains("Ele"));
    assert!(text_output.contains("Out"));
    assert!(text_output.contains("Credits"));
    assert!(text_output.contains("Rank"));
    assert!(text_output.contains("CumClass"));
    assert!(text_output.contains("CumDept"));
    assert!(text_output.contains("Total"));

    // Empty state tests
    let get_compact = |cache: &LocalCache| -> String {
        let backend = TestBackend::new(80, 10);
        let mut term = Terminal::new(backend).unwrap();
        let mut m = AcademicModel::default();
        term.draw(|f| m.draw(f, f.area(), cache)).unwrap();
        let buf = term.backend().buffer();
        let mut out = String::new();
        for y in 0..buf.area.height {
            for x in 0..buf.area.width {
                out.push_str(buf[(x, y)].symbol());
            }
            out.push('\n');
        }
        out.chars().filter(|c| !c.is_whitespace()).collect()
    };

    let mut empty_cache = LocalCache {
        schedule: Vec::new(),
        last_updated: "Never".to_string(),
        syllabuses: std::collections::HashMap::new(),
        course_students: std::collections::HashMap::new(),
        student_fetch_errors: std::collections::HashMap::new(),
        past_schedules: std::collections::HashMap::new(),
        available_semesters: Vec::new(),
        calendar_events: Vec::new(),
        language: Language::ZhTw,
        student_info: None,
        grades: Vec::new(),
    };
    assert!(get_compact(&empty_cache).contains("無快取資料，按'u'下載"));

    empty_cache.last_updated = "2026-09-26".to_string();
    assert!(get_compact(&empty_cache).contains("查無歷年資料"));

    empty_cache.language = Language::EnUs;
    empty_cache.last_updated = "Never".to_string();
    assert!(get_compact(&empty_cache).contains("Nocacheddata.Press'u'tofetch."));

    empty_cache.last_updated = "2026-09-26".to_string();
    assert!(get_compact(&empty_cache).contains("Noacademicdatafound."));
}
