use chrono::{Datelike, NaiveDate, NaiveDateTime};
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Frame;

pub use crate::api::models::CalendarEvent;
use crate::ui::submodel::SubModel;

mod render;
#[cfg(test)]
mod tests;

pub use render::draw_calendar;

/// Returns the number of days in the specified year and month.
pub fn days_in_month(year: i32, month: u32) -> u32 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0) {
                29
            } else {
                28
            }
        }
        _ => 30,
    }
}

/// Computes the effective inclusive end time for display and range checks.
///
/// NTUT portal sets all-day and multi-day event end times to midnight (00:00:00)
/// of the day after. If an event ends at midnight and has positive duration,
/// subtracting 1 second keeps it within the intended calendar day.
pub fn event_effective_end(event: &CalendarEvent) -> NaiveDateTime {
    if event.end > event.start
        && event.end.time() == chrono::NaiveTime::from_hms_opt(0, 0, 0).unwrap()
    {
        event.end - chrono::Duration::seconds(1)
    } else {
        event.end
    }
}

/// Checks if an event covers the given calendar date.
pub fn event_covers_date(event: &CalendarEvent, date: NaiveDate) -> bool {
    let start_date = event.start.date();
    let end_date = event_effective_end(event).date();
    date >= start_date && date <= end_date
}

/// Ratatui SubModel managing interactive calendar navigation and event rendering.
#[derive(Clone, Debug, PartialEq)]
pub struct CalendarModel {
    pub selected_date: NaiveDate,
    pub view_year: i32,
    pub view_month: u32,
    pub event_scroll: usize,
    pub events: Vec<CalendarEvent>,
}

impl CalendarModel {
    /// Creates a new `CalendarModel` defaulting to today's date.
    pub fn new(events: Vec<CalendarEvent>) -> Self {
        let today = chrono::Local::now().date_naive();
        Self {
            selected_date: today,
            view_year: today.year(),
            view_month: today.month(),
            event_scroll: 0,
            events,
        }
    }

    /// Replaces the event dataset.
    pub fn set_events(&mut self, events: Vec<CalendarEvent>) {
        self.events = events;
    }

    /// Moves the view to the previous month.
    pub fn prev_month(&mut self) {
        if self.view_month == 1 {
            self.view_year -= 1;
            self.view_month = 12;
        } else {
            self.view_month -= 1;
        }
        let max_day = days_in_month(self.view_year, self.view_month);
        let day = self.selected_date.day().min(max_day);
        if let Some(d) = NaiveDate::from_ymd_opt(self.view_year, self.view_month, day) {
            self.selected_date = d;
        }
        self.event_scroll = 0;
    }

    /// Moves the view to the next month.
    pub fn next_month(&mut self) {
        if self.view_month == 12 {
            self.view_year += 1;
            self.view_month = 1;
        } else {
            self.view_month += 1;
        }
        let max_day = days_in_month(self.view_year, self.view_month);
        let day = self.selected_date.day().min(max_day);
        if let Some(d) = NaiveDate::from_ymd_opt(self.view_year, self.view_month, day) {
            self.selected_date = d;
        }
        self.event_scroll = 0;
    }

    /// Handles keyboard input for navigation and scrolling.
    pub fn update(&mut self, key: KeyEvent) {
        match key.code {
            KeyCode::Left | KeyCode::Char('h' | 'H') => {
                if let Some(prev) = self.selected_date.pred_opt() {
                    self.selected_date = prev;
                    self.view_year = prev.year();
                    self.view_month = prev.month();
                    self.event_scroll = 0;
                }
            }
            KeyCode::Right | KeyCode::Char('l' | 'L') => {
                if let Some(next) = self.selected_date.succ_opt() {
                    self.selected_date = next;
                    self.view_year = next.year();
                    self.view_month = next.month();
                    self.event_scroll = 0;
                }
            }
            KeyCode::Up | KeyCode::Char('k' | 'K') => {
                if let Some(prev_w) = self
                    .selected_date
                    .checked_sub_signed(chrono::Duration::days(7))
                {
                    self.selected_date = prev_w;
                    self.view_year = prev_w.year();
                    self.view_month = prev_w.month();
                    self.event_scroll = 0;
                }
            }
            KeyCode::Down | KeyCode::Char('j' | 'J') => {
                if let Some(next_w) = self
                    .selected_date
                    .checked_add_signed(chrono::Duration::days(7))
                {
                    self.selected_date = next_w;
                    self.view_year = next_w.year();
                    self.view_month = next_w.month();
                    self.event_scroll = 0;
                }
            }
            KeyCode::Char('[') | KeyCode::Char('<') => {
                self.prev_month();
            }
            KeyCode::Char(']') | KeyCode::Char('>') => {
                self.next_month();
            }
            KeyCode::Char('t' | 'T') => {
                let today = chrono::Local::now().date_naive();
                self.selected_date = today;
                self.view_year = today.year();
                self.view_month = today.month();
                self.event_scroll = 0;
            }
            KeyCode::PageUp => {
                self.event_scroll = self.event_scroll.saturating_sub(5);
            }
            KeyCode::PageDown => {
                self.event_scroll = self.event_scroll.saturating_add(5);
            }
            _ => {}
        }
    }

    /// Filters and returns all events occurring on `date`.
    pub fn events_for_date(&self, date: NaiveDate) -> Vec<&CalendarEvent> {
        let mut result: Vec<&CalendarEvent> = self
            .events
            .iter()
            .filter(|e| event_covers_date(e, date))
            .collect();
        result.sort_by(|a, b| a.start.cmp(&b.start).then_with(|| a.id.cmp(&b.id)));
        result
    }

    /// Filters and returns all events active in the given month.
    pub fn events_for_month(&self, year: i32, month: u32) -> Vec<&CalendarEvent> {
        let max_day = days_in_month(year, month);
        let start_date = match NaiveDate::from_ymd_opt(year, month, 1) {
            Some(d) => d,
            None => return Vec::new(),
        };
        let end_date = match NaiveDate::from_ymd_opt(year, month, max_day) {
            Some(d) => d,
            None => return Vec::new(),
        };

        let mut result: Vec<&CalendarEvent> = self
            .events
            .iter()
            .filter(|e| {
                let ev_start = e.start.date();
                let ev_end = event_effective_end(e).date();
                ev_start <= end_date && ev_end >= start_date
            })
            .collect();
        result.sort_by(|a, b| a.start.cmp(&b.start).then_with(|| a.id.cmp(&b.id)));
        result
    }

    /// Returns the next upcoming or ongoing event relative to `from_date`.
    pub fn next_upcoming_event(&self, from_date: NaiveDate) -> Option<&CalendarEvent> {
        if let Some(ev) = self
            .events
            .iter()
            .filter(|e| e.start.date() >= from_date)
            .min_by(|a, b| a.start.cmp(&b.start).then_with(|| a.id.cmp(&b.id)))
        {
            return Some(ev);
        }

        self.events
            .iter()
            .filter(|e| event_effective_end(e).date() >= from_date)
            .min_by(|a, b| a.start.cmp(&b.start).then_with(|| a.id.cmp(&b.id)))
    }

    /// Draws the calendar view into the specified frame area.
    pub fn draw(&self, f: &mut Frame, area: ratatui::layout::Rect) {
        draw_calendar(self, f, area);
    }
}

impl SubModel for CalendarModel {
    fn update(&mut self, key: KeyEvent, _cache: &crate::ui::app::LocalCache) {
        self.update(key);
    }

    fn draw(
        &mut self,
        f: &mut Frame,
        area: ratatui::layout::Rect,
        _cache: &crate::ui::app::LocalCache,
    ) {
        CalendarModel::draw(self, f, area);
    }
}
