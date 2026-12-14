use super::super::*;
use super::utils::make_test_cache;
use crate::ui::app::LocalCache;
use ratatui::Terminal;
use ratatui::backend::TestBackend;

#[test]
fn test_grades_i18n_and_empty_states() {
    use crate::ui::settings::Language;

    // 1. English rendering test
    let mut cache_en = make_test_cache();
    cache_en.language = Language::EnUs;
    let mut model = GradesModel::default();
    let backend = TestBackend::new(200, 24);
    let mut terminal = Terminal::new(backend).unwrap();

    terminal
        .draw(|f| {
            model.draw(f, f.area(), &cache_en);
        })
        .unwrap();

    let buffer = terminal.backend().buffer();
    let mut text_output = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            text_output.push_str(buffer[(x, y)].symbol());
        }
        text_output.push('\n');
    }
    assert!(text_output.contains("Grades"));
    assert!(text_output.contains("Course"));
    assert!(text_output.contains("Type"));
    assert!(text_output.contains("Score"));
    assert!(text_output.contains("Status"));

    // Check semester divider format: ◆ {} [{:.1} 學分 │ 及格 {:.1}{}]
    let compact: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();
    assert!(compact.contains("8.0學分│及格3.0│均分73.0"));
    assert!(compact.contains("1.0學分│及格1.0"));

    // 2. Empty states test (ZhTw)
    let get_compact = |cache: &LocalCache| -> String {
        let backend = TestBackend::new(80, 10);
        let mut term = Terminal::new(backend).unwrap();
        let mut m = GradesModel::default();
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
        grades: Vec::new(),
        last_updated: "Never".to_string(),
        language: Language::ZhTw,
        ..make_test_cache()
    };
    assert!(get_compact(&empty_cache).contains("無快取資料，按'u'下載"));

    empty_cache.last_updated = "2026-09-26".to_string();
    assert!(get_compact(&empty_cache).contains("查無成績資料"));

    // 3. Empty states test (EnUs)
    empty_cache.language = Language::EnUs;
    empty_cache.last_updated = "Never".to_string();
    assert!(get_compact(&empty_cache).contains("Nocacheddata.Press'u'tofetch."));

    empty_cache.last_updated = "2026-09-26".to_string();
    assert!(get_compact(&empty_cache).contains("Noacademicgradesdatafound."));
}
