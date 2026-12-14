use anyhow::Result;
use chrono::NaiveDateTime;
use rusqlite::{Connection, params};

pub use crate::api::models::CalendarEvent;

/// Creates the `calendar_events` table in SQLite if it does not already exist.
#[cfg_attr(not(test), allow(dead_code))]
pub fn create_table(conn: &Connection) -> Result<()> {
    conn.execute_batch(
        r#"
        CREATE TABLE IF NOT EXISTS calendar_events (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            all_day INTEGER NOT NULL,
            place TEXT,
            content TEXT,
            creator_name TEXT
        );
        "#,
    )?;
    Ok(())
}

/// Upserts a slice of calendar events into the database.
pub fn upsert_calendar_events(conn: &Connection, events: &[CalendarEvent]) -> Result<()> {
    if events.is_empty() {
        return Ok(());
    }

    let tx = conn.unchecked_transaction()?;
    {
        let mut stmt = tx.prepare_cached(
            r#"
            INSERT INTO calendar_events (id, title, start_time, end_time, all_day, place, content, creator_name)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                start_time = excluded.start_time,
                end_time = excluded.end_time,
                all_day = excluded.all_day,
                place = excluded.place,
                content = excluded.content,
                creator_name = excluded.creator_name;
            "#,
        )?;

        for event in events {
            let start_str = event.start.format("%Y-%m-%d %H:%M:%S").to_string();
            let end_str = event.end.format("%Y-%m-%d %H:%M:%S").to_string();
            let all_day_int = if event.all_day { 1 } else { 0 };

            stmt.execute(params![
                event.id,
                event.title,
                start_str,
                end_str,
                all_day_int,
                event.place,
                event.content,
                event.creator_name,
            ])?;
        }
    }
    tx.commit()?;
    Ok(())
}

/// Lists all cached calendar events ordered chronologically by start time and ID.
pub fn list_all_calendar_events(conn: &Connection) -> Result<Vec<CalendarEvent>> {
    let mut stmt = conn.prepare(
        r#"
        SELECT id, title, start_time, end_time, all_day, place, content, creator_name
        FROM calendar_events
        ORDER BY start_time ASC, id ASC;
        "#,
    )?;

    let event_iter = stmt.query_map([], row_to_calendar_event)?;
    let mut events = Vec::new();
    for event in event_iter {
        events.push(event?);
    }
    Ok(events)
}

/// Lists calendar events overlapping with the given datetime range [start, end].
#[cfg_attr(not(test), allow(dead_code))]
pub fn list_calendar_events_range(
    conn: &Connection,
    start: NaiveDateTime,
    end: NaiveDateTime,
) -> Result<Vec<CalendarEvent>> {
    let start_str = start.format("%Y-%m-%d %H:%M:%S").to_string();
    let end_str = end.format("%Y-%m-%d %H:%M:%S").to_string();
    let mut stmt = conn.prepare(
        r#"
        SELECT id, title, start_time, end_time, all_day, place, content, creator_name
        FROM calendar_events
        WHERE start_time <= ?2 AND end_time >= ?1
        ORDER BY start_time ASC, id ASC;
        "#,
    )?;

    let event_iter = stmt.query_map(params![start_str, end_str], row_to_calendar_event)?;
    let mut events = Vec::new();
    for event in event_iter {
        events.push(event?);
    }
    Ok(events)
}

fn row_to_calendar_event(row: &rusqlite::Row) -> rusqlite::Result<CalendarEvent> {
    let id: i64 = row.get(0)?;
    let title: String = row.get(1)?;
    let start_str: String = row.get(2)?;
    let end_str: String = row.get(3)?;
    let all_day_int: i32 = row.get(4)?;
    let place: Option<String> = row.get(5)?;
    let content: Option<String> = row.get(6)?;
    let creator_name: Option<String> = row.get(7)?;

    let start = parse_datetime(&start_str);
    let end = parse_datetime(&end_str);

    Ok(CalendarEvent {
        id,
        title,
        start,
        end,
        all_day: all_day_int != 0,
        place,
        content,
        creator_name,
    })
}

fn parse_datetime(s: &str) -> NaiveDateTime {
    NaiveDateTime::parse_from_str(s, "%Y-%m-%d %H:%M:%S")
        .or_else(|_| NaiveDateTime::parse_from_str(s, "%Y-%m-%dT%H:%M:%S"))
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::{NaiveDate, NaiveTime};

    fn dt(year: i32, month: u32, day: u32, hour: u32, min: u32) -> NaiveDateTime {
        NaiveDateTime::new(
            NaiveDate::from_ymd_opt(year, month, day).unwrap(),
            NaiveTime::from_hms_opt(hour, min, 0).unwrap(),
        )
    }

    #[test]
    fn test_create_table_and_empty_list() {
        let conn = Connection::open_in_memory().unwrap();
        create_table(&conn).unwrap();
        let events = list_all_calendar_events(&conn).unwrap();
        assert!(events.is_empty());
    }

    #[test]
    fn test_upsert_and_list_all() {
        let conn = Connection::open_in_memory().unwrap();
        create_table(&conn).unwrap();

        let event1 = CalendarEvent {
            id: 1,
            title: "開學日".to_string(),
            start: dt(2026, 9, 14, 8, 0),
            end: dt(2026, 9, 14, 17, 0),
            all_day: true,
            place: Some("綜合科館".to_string()),
            content: Some("新學期開始".to_string()),
            creator_name: Some("教務處".to_string()),
        };

        let event2 = CalendarEvent {
            id: 2,
            title: "加退選開始".to_string(),
            start: dt(2026, 9, 15, 9, 0),
            end: dt(2026, 9, 25, 17, 0),
            all_day: false,
            place: None,
            content: None,
            creator_name: Some("註冊組".to_string()),
        };

        upsert_calendar_events(&conn, &[event1.clone(), event2.clone()]).unwrap();

        let all = list_all_calendar_events(&conn).unwrap();
        assert_eq!(all.len(), 2);
        assert_eq!(all[0], event1);
        assert_eq!(all[1], event2);

        // Update on conflict
        let updated_event1 = CalendarEvent {
            title: "開學典禮暨始業式".to_string(),
            ..event1
        };
        upsert_calendar_events(&conn, &[updated_event1]).unwrap();
        let all_after_update = list_all_calendar_events(&conn).unwrap();
        assert_eq!(all_after_update.len(), 2);
        assert_eq!(all_after_update[0].title, "開學典禮暨始業式");
    }

    #[test]
    fn test_list_calendar_events_range() {
        let conn = Connection::open_in_memory().unwrap();
        create_table(&conn).unwrap();

        let e1 = CalendarEvent {
            id: 101,
            title: "活動A".to_string(),
            start: dt(2026, 9, 1, 0, 0),
            end: dt(2026, 9, 5, 0, 0),
            all_day: true,
            ..Default::default()
        };
        let e2 = CalendarEvent {
            id: 102,
            title: "活動B".to_string(),
            start: dt(2026, 9, 10, 0, 0),
            end: dt(2026, 9, 15, 0, 0),
            all_day: true,
            ..Default::default()
        };
        let e3 = CalendarEvent {
            id: 103,
            title: "活動C".to_string(),
            start: dt(2026, 9, 20, 0, 0),
            end: dt(2026, 9, 30, 0, 0),
            all_day: true,
            ..Default::default()
        };

        upsert_calendar_events(&conn, &[e1.clone(), e2.clone(), e3.clone()]).unwrap();

        // Range covering only e2
        let res =
            list_calendar_events_range(&conn, dt(2026, 9, 8, 0, 0), dt(2026, 9, 12, 0, 0)).unwrap();
        assert_eq!(res.len(), 1);
        assert_eq!(res[0].id, 102);

        // Range covering e2 and e3
        let res2 = list_calendar_events_range(&conn, dt(2026, 9, 14, 0, 0), dt(2026, 9, 21, 0, 0))
            .unwrap();
        assert_eq!(res2.len(), 2);
        assert_eq!(res2[0].id, 102);
        assert_eq!(res2[1].id, 103);

        // Out of range
        let res3 = list_calendar_events_range(&conn, dt(2026, 10, 1, 0, 0), dt(2026, 10, 5, 0, 0))
            .unwrap();
        assert!(res3.is_empty());
    }
}
