use super::super::*;
use crate::api::models::{Grade, SemesterGrades, SemesterRank, StudentInfo};
use ratatui::Terminal;
use ratatui::backend::TestBackend;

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
        ..Default::default()
    };

    let backend = TestBackend::new(120, 20);
    let mut terminal = Terminal::new(backend).unwrap();
    terminal
        .draw(|f| model.draw(f, f.area(), &cache_en))
        .unwrap();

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
    assert!(text_output.contains("Total Credits"));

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
        ..Default::default()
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
