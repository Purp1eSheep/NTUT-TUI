use super::super::*;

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
    assert!(!match_semester("114 學年度 第 2 學期", "114 - 1"));
}
