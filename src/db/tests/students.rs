use super::utils::setup_memory_db;
use crate::api::models::CourseStudent;
use crate::db::courses::{get_all_students, get_students, upsert_students};

#[test]
fn test_students_upsert_and_get() {
    let conn = setup_memory_db();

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

    upsert_students(&conn, "352902", &students).expect("upsert students");

    let retrieved = get_students(&conn, "352902").expect("get students");
    assert_eq!(retrieved.len(), 2);
    assert_eq!(retrieved[0].id, "111360109");
    assert_eq!(retrieved[0].name, "何承軒");
    assert_eq!(retrieved[1].id, "111592347");
    assert_eq!(retrieved[1].name, "王大同");

    let all_map = get_all_students(&conn).expect("get all students");
    assert_eq!(all_map.get("352902").map(|v| v.len()), Some(2));

    // Test upserting empty roster (e.g. course not on iStudy or 0 enrolled)
    upsert_students(&conn, "999999", &[]).expect("upsert empty students");
    let retrieved_empty = get_students(&conn, "999999").expect("get empty students");
    assert_eq!(retrieved_empty.len(), 0);

    let all_map_after_empty = get_all_students(&conn).expect("get all students after empty");
    // Crucial: 999999 exists in map as empty Vec (distinguishing cached empty from unfetched None)
    assert_eq!(all_map_after_empty.get("999999").map(|v| v.len()), Some(0));
}
