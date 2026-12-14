use super::utils::setup_memory_db;
use crate::api::models::SemesterRank;
use crate::db::ranks::{latest_student_info, upsert_gpas, upsert_ranks};

#[test]
fn test_rank_gpa_upsert_and_retrieve() {
    let conn = setup_memory_db();

    // Initially none
    let empty_info = latest_student_info(&conn).expect("empty student info");
    assert!(empty_info.is_none());

    let ranks = vec![
        SemesterRank {
            semester: "113-1".to_string(),
            class_sem: "2/50 (4%)".to_string(),
            class_cum: "3/50 (6%)".to_string(),
            dept_sem: "5/100 (5%)".to_string(),
            dept_cum: "8/100 (8%)".to_string(),
        },
        SemesterRank {
            semester: "112-2".to_string(),
            class_sem: "4/50 (8%)".to_string(),
            class_cum: "4/50 (8%)".to_string(),
            dept_sem: "9/100 (9%)".to_string(),
            dept_cum: "9/100 (9%)".to_string(),
        },
    ];

    let gpas = vec![
        ("113-1".to_string(), "3.92".to_string()),
        ("112-2".to_string(), "3.85".to_string()),
    ];

    upsert_ranks(&conn, &ranks).expect("upsert ranks");
    upsert_gpas(&conn, &gpas).expect("upsert gpas");

    let loaded = latest_student_info(&conn).expect("latest student info");
    assert!(loaded.is_some());
    let info = loaded.unwrap();
    assert_eq!(info.ranks, ranks);
    assert_eq!(info.gpas, gpas);
}
