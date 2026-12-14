use super::Client;
use crate::api::models::{CalendarEvent, RawCalendarEvent};
use anyhow::Result;

impl Client {
    /// Fetches campus calendar events from Portal API (calModeApp.do).
    pub async fn fetch_calendar(
        &self,
        start_date: chrono::NaiveDate,
        end_date: chrono::NaiveDate,
    ) -> Result<Vec<CalendarEvent>> {
        let url = format!(
            "https://app.ntut.edu.tw/calModeApp.do?startDate={}&endDate={}",
            start_date.format("%Y/%m/%d"),
            end_date.format("%Y/%m/%d")
        );
        let taipei_offset = chrono::FixedOffset::east_opt(8 * 3600).unwrap();

        let res = self
            .http_client
            .get(&url)
            .header("Connection", "close")
            .send()
            .await?;

        let raw_events: Vec<RawCalendarEvent> = res.json().await?;

        let events = raw_events
            .into_iter()
            .filter(|e| e.is_holiday.as_deref() != Some("1"))
            .filter_map(|e| {
                let id = e.id?;
                let start_utc = chrono::DateTime::from_timestamp_millis(e.cal_start)?;
                let end_utc = chrono::DateTime::from_timestamp_millis(e.cal_end)?;
                let start_taipei = start_utc.with_timezone(&taipei_offset).naive_local();
                let mut end_taipei = end_utc.with_timezone(&taipei_offset).naive_local();

                let all_day = e.all_day.as_deref() == Some("1");
                if all_day && end_taipei > start_taipei {
                    end_taipei -= chrono::Duration::seconds(1);
                }

                let title = e.cal_title.unwrap_or_default().trim().to_string();
                if title.is_empty() {
                    return None;
                }

                Some(CalendarEvent {
                    id,
                    title,
                    start: start_taipei,
                    end: end_taipei,
                    all_day,
                    place: e.cal_place.filter(|s| !s.trim().is_empty()),
                    content: e.cal_content.filter(|s| !s.trim().is_empty()),
                    creator_name: e.creator_name.filter(|s| !s.trim().is_empty()),
                })
            })
            .collect();

        Ok(events)
    }
}
