use crate::api::models::{
    CampusCourse, CampusCourseName, CampusNamedItem, Course, WithdrawalStatItem,
};
use crate::db::explore::{
    list_campus_courses, list_planned_courses, list_withdrawal_stats, save_planned_courses,
    upsert_campus_courses, upsert_withdrawal_stats,
};
use std::collections::HashMap;

use super::utils::setup_memory_db;

fn sample_campus(id: &str, name_zh: &str) -> CampusCourse {
    let mut time = HashMap::new();
    time.insert("mon".to_string(), vec!["1".to_string(), "2".to_string()]);

    CampusCourse {
        id: id.to_string(),
        code: format!("CS_{}", id),
        name: CampusCourseName {
            zh: name_zh.to_string(),
            en: Some(format!("EN {}", name_zh)),
        },
        credit: "3.0".to_string(),
        hours: "3".to_string(),
        course_type: "▲".to_string(),
        stage: "1".to_string(),
        class: vec![CampusNamedItem {
            name: "資工三".to_string(),
            ..Default::default()
        }],
        teacher: vec![
            CampusNamedItem {
                name: "王老師".to_string(),
                ..Default::default()
            },
            CampusNamedItem {
                name: "李老師".to_string(),
                ..Default::default()
            },
        ],
        time,
        classroom: vec![CampusNamedItem {
            name: "宏裕B1".to_string(),
            ..Default::default()
        }],
        notes: "備註".to_string(),
        language: "中文".to_string(),
    }
}

#[test]
fn test_campus_courses_roundtrip_and_overwrite() {
    let conn = setup_memory_db();
    let courses = vec![
        sample_campus("1001", "作業系統"),
        sample_campus("1002", "編譯器"),
    ];
    upsert_campus_courses(&conn, "115-1", &courses).expect("upsert campus courses");

    let loaded = list_campus_courses(&conn, "115-1").expect("list campus courses");
    assert_eq!(loaded.len(), 2);
    assert_eq!(loaded[0].name.zh, "作業系統");
    assert_eq!(loaded[0].teacher.len(), 2);
    assert_eq!(loaded[0].time.get("mon").unwrap(), &vec!["1", "2"]);

    // Overwrite semester 115-1 with empty list
    upsert_campus_courses(&conn, "115-1", &[]).expect("overwrite with empty");
    assert!(list_campus_courses(&conn, "115-1").unwrap().is_empty());
}

#[test]
fn test_planned_courses_roundtrip_and_isolation() {
    let conn = setup_memory_db();
    let p1 = vec![
        Course {
            id: "1001".to_string(),
            name: "作業系統".to_string(),
            day: "星期一".to_string(),
            period: "1, 2".to_string(),
            credit: "3.0".to_string(),
            ..Default::default()
        },
        Course {
            id: "1002".to_string(),
            name: "編譯器".to_string(),
            day: "星期二".to_string(),
            period: "3, 4".to_string(),
            credit: "3.0".to_string(),
            ..Default::default()
        },
    ];
    let p2 = vec![Course {
        id: "2001".to_string(),
        name: "計算機圖學".to_string(),
        day: "星期五".to_string(),
        period: "5, 6".to_string(),
        credit: "3.0".to_string(),
        ..Default::default()
    }];

    save_planned_courses(&conn, "115-1", &p1).expect("save planned 115-1");
    save_planned_courses(&conn, "115-2", &p2).expect("save planned 115-2");

    let loaded1 = list_planned_courses(&conn, "115-1").expect("list 115-1");
    assert_eq!(loaded1.len(), 2);
    assert_eq!(loaded1[0].id, "1001");
    assert_eq!(loaded1[1].id, "1002");

    let loaded2 = list_planned_courses(&conn, "115-2").expect("list 115-2");
    assert_eq!(loaded2.len(), 1);
    assert_eq!(loaded2[0].id, "2001");
}

#[test]
fn test_withdrawal_stats_roundtrip_and_sorting() {
    let conn = setup_memory_db();
    let stats = vec![
        WithdrawalStatItem {
            name: "低退選".to_string(),
            withdraw: 2,
            people: 100,
            rate: 2.0,
            rate_percent: "2.00%".to_string(),
        },
        WithdrawalStatItem {
            name: "高退選".to_string(),
            withdraw: 25,
            people: 100,
            rate: 25.0,
            rate_percent: "25.00%".to_string(),
        },
    ];
    upsert_withdrawal_stats(&conn, &stats).expect("upsert stats");

    let loaded = list_withdrawal_stats(&conn).expect("list stats");
    assert_eq!(loaded.len(), 2);
    assert_eq!(loaded[0].name, "高退選");
    assert_eq!(loaded[1].name, "低退選");

    // Overwrite with single item
    upsert_withdrawal_stats(&conn, &stats[..1]).expect("overwrite stats");
    let reloaded = list_withdrawal_stats(&conn).expect("relist stats");
    assert_eq!(reloaded.len(), 1);
    assert_eq!(reloaded[0].name, "低退選");
}
