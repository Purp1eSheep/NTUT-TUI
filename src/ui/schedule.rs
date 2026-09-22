use crate::api::models::Course;
use crate::ui::app::LocalCache;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph},
};

use crate::ui::submodel::SubModel;
use chrono::{Datelike, NaiveTime, Weekday};
use crossterm::event::{KeyCode, KeyEvent};

#[derive(Default)]
pub struct ScheduleModel {
    pub cursor: (usize, usize),
    pub offset_y: usize,
    pub cursor_initialized: bool,
}

#[derive(Clone, Debug, PartialEq)]
pub struct ScheduledBlock {
    pub day_idx: usize,
    pub start_period_idx: usize,
    pub end_period_idx: usize,
    pub course: Course,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Slot {
    pub span: u16,
    pub course: Option<Course>,
    pub is_empty_n: bool,
}

impl ScheduledBlock {
    pub fn center_period(&self) -> f64 {
        (self.start_period_idx + self.end_period_idx) as f64 / 2.0
    }

    pub fn time_range(
        &self,
        active_periods: &[&str],
    ) -> Option<(NaiveTime, NaiveTime)> {
        if self.start_period_idx >= active_periods.len()
            || self.end_period_idx >= active_periods.len()
        {
            return None;
        }
        let start_time = period_time_range(active_periods[self.start_period_idx])?.0;
        let end_time = period_time_range(active_periods[self.end_period_idx])?.1;
        Some((start_time, end_time))
    }
}

pub fn period_time_range(period: &str) -> Option<(NaiveTime, NaiveTime)> {
    let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
    match period {
        "1" => Some((t(8, 10), t(9, 0))),
        "2" => Some((t(9, 10), t(10, 0))),
        "3" => Some((t(10, 10), t(11, 0))),
        "4" => Some((t(11, 10), t(12, 0))),
        "N" => Some((t(12, 10), t(13, 0))),
        "5" => Some((t(13, 10), t(14, 0))),
        "6" => Some((t(14, 10), t(15, 0))),
        "7" => Some((t(15, 10), t(16, 0))),
        "8" => Some((t(16, 10), t(17, 0))),
        "9" => Some((t(17, 10), t(18, 0))),
        "A" => Some((t(18, 25), t(19, 15))),
        "B" => Some((t(19, 20), t(20, 10))),
        "C" => Some((t(20, 15), t(21, 5))),
        "D" => Some((t(21, 10), t(22, 0))),
        _ => None,
    }
}

pub fn weekday_to_str(w: Weekday) -> &'static str {
    match w {
        Weekday::Mon => "星期一",
        Weekday::Tue => "星期二",
        Weekday::Wed => "星期三",
        Weekday::Thu => "星期四",
        Weekday::Fri => "星期五",
        Weekday::Sat => "星期六",
        Weekday::Sun => "星期日",
    }
}

pub fn period_includes(course_period: &str, p: &str) -> bool {
    let periods_all = [
        "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D",
    ];
    if course_period == p {
        return true;
    }
    for sub in course_period.split(&[',', ' '][..]) {
        let sub = sub.trim();
        if sub.is_empty() {
            continue;
        }
        if sub == p {
            return true;
        }
        if sub.contains('~') {
            let parts: Vec<&str> = sub.split('~').collect();
            if parts.len() == 2 {
                let start_idx = periods_all.iter().position(|&x| x == parts[0]);
                let end_idx = periods_all.iter().position(|&x| x == parts[1]);
                let p_idx = periods_all.iter().position(|&x| x == p);
                if let (Some(s), Some(e), Some(pi)) = (start_idx, end_idx, p_idx) {
                    if pi >= s && pi <= e {
                        return true;
                    }
                }
            }
        }
    }
    false
}

impl ScheduleModel {
    pub fn get_grid_dims(
        cache: &LocalCache,
    ) -> (Vec<(&'static str, &'static str)>, Vec<&'static str>) {
        let mut has_sat = false;
        let mut has_sun = false;
        for c in &cache.schedule {
            if c.day == "星期六" {
                has_sat = true;
            } else if c.day == "星期日" {
                has_sun = true;
            }
        }
        let mut active_days = vec![
            ("一", "星期一"),
            ("二", "星期二"),
            ("三", "星期三"),
            ("四", "星期四"),
            ("五", "星期五"),
        ];
        if has_sat {
            active_days.push(("六", "星期六"));
        }
        if has_sun {
            active_days.push(("日", "星期日"));
        }

        // Periods 1-9 (and N) MUST always be displayed regardless of whether there are courses.
        let mut active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];

        // Periods A, B, C, D are dynamically hidden when there are no courses.
        // If night courses exist, only show up to the highest night period scheduled.
        let night_periods = ["A", "B", "C", "D"];
        let max_night_idx = night_periods.iter().rposition(|&p| {
            cache.schedule.iter().any(|c| period_includes(&c.period, p))
        });
        if let Some(idx) = max_night_idx {
            for &p in &night_periods[..=idx] {
                active_periods.push(p);
            }
        }

        (active_days, active_periods)
    }

    pub fn get_scheduled_blocks(cache: &LocalCache) -> Vec<ScheduledBlock> {
        let (active_days, active_periods) = Self::get_grid_dims(cache);
        let mut blocks = Vec::new();

        for (day_idx, (_, full_day)) in active_days.iter().enumerate() {
            for c in &cache.schedule {
                if c.day != *full_day {
                    continue;
                }
                let mut start = None;
                let mut end = None;
                for (p_idx, &p) in active_periods.iter().enumerate() {
                    if period_includes(&c.period, p) {
                        if start.is_none() {
                            start = Some(p_idx);
                        }
                        end = Some(p_idx);
                    }
                }
                if let (Some(s), Some(e)) = (start, end) {
                    if !blocks.iter().any(|b: &ScheduledBlock| {
                        b.day_idx == day_idx
                            && b.course.name == c.name
                            && b.start_period_idx == s
                            && b.end_period_idx == e
                    }) {
                        blocks.push(ScheduledBlock {
                            day_idx,
                            start_period_idx: s,
                            end_period_idx: e,
                            course: c.clone(),
                        });
                    }
                }
            }
        }

        blocks.sort_by(|a, b| {
            a.day_idx
                .cmp(&b.day_idx)
                .then(a.start_period_idx.cmp(&b.start_period_idx))
        });
        blocks
    }

    pub fn get_day_blocks(cache: &LocalCache, day_idx: usize) -> Vec<ScheduledBlock> {
        Self::get_scheduled_blocks(cache)
            .into_iter()
            .filter(|b| b.day_idx == day_idx)
            .collect()
    }

    pub fn ensure_valid_cursor(&mut self, cache: &LocalCache) {
        if cache.schedule.is_empty() {
            self.cursor = (0, 0);
            return;
        }

        let (_, active_periods) = Self::get_grid_dims(cache);
        let unscheduled = Self::get_unscheduled_courses(cache);

        // Check if cursor currently points to an unscheduled course
        if self.cursor.1 >= active_periods.len() {
            let u_idx = self.cursor.1 - active_periods.len();
            if u_idx < unscheduled.len() {
                return;
            } else if !unscheduled.is_empty() {
                self.cursor.1 = active_periods.len();
                return;
            }
        }

        let all_blocks = Self::get_scheduled_blocks(cache);
        if all_blocks.is_empty() {
            if !unscheduled.is_empty() {
                self.cursor = (0, active_periods.len());
            } else {
                self.cursor = (0, 0);
            }
            return;
        }

        // Check if cursor is on an existing block
        let current_block = all_blocks.iter().find(|b| {
            b.day_idx == self.cursor.0
                && self.cursor.1 >= b.start_period_idx
                && self.cursor.1 <= b.end_period_idx
        });

        if let Some(b) = current_block {
            self.cursor.1 = b.start_period_idx;
        } else {
            // Smartly snap to the closest block on the same day or nearest day
            let day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| b.day_idx == self.cursor.0)
                .collect();

            if let Some(best) = day_blocks.iter().min_by(|a, b| {
                let dist_a = (a.center_period() - self.cursor.1 as f64).abs();
                let dist_b = (b.center_period() - self.cursor.1 as f64).abs();
                dist_a
                    .partial_cmp(&dist_b)
                    .unwrap_or(std::cmp::Ordering::Equal)
            }) {
                self.cursor = (best.day_idx, best.start_period_idx);
            } else if let Some(first) = all_blocks.first() {
                self.cursor = (first.day_idx, first.start_period_idx);
            }
        }
    }

    pub fn get_course_at(cache: &LocalCache, day: &str, period: &str) -> Option<Course> {
        for c in &cache.schedule {
            if c.day == day && period_includes(&c.period, period) {
                return Some(c.clone());
            }
        }
        None
    }

    pub fn get_unscheduled_courses(cache: &LocalCache) -> Vec<Course> {
        let (active_days, active_periods) = Self::get_grid_dims(cache);
        cache
            .schedule
            .iter()
            .filter(|c| {
                let has_day = active_days.iter().any(|&(_, d)| d == c.day);
                let has_period = active_periods
                    .iter()
                    .any(|&p| period_includes(&c.period, p));
                !(has_day && has_period)
            })
            .cloned()
            .collect()
    }

    pub fn get_course_at_cursor(cache: &LocalCache, x: usize, y: usize) -> Option<Course> {
        let (days, periods) = Self::get_grid_dims(cache);
        if y < periods.len() {
            if x < days.len() {
                Self::get_course_at(cache, days[x].1, periods[y])
            } else {
                None
            }
        } else {
            let unscheduled = Self::get_unscheduled_courses(cache);
            let u_idx = y - periods.len();
            if u_idx < unscheduled.len() {
                Some(unscheduled[u_idx].clone())
            } else {
                None
            }
        }
    }

    pub fn get_selected_course(&self, cache: &LocalCache) -> Option<Course> {
        Self::get_course_at_cursor(cache, self.cursor.0, self.cursor.1)
    }

    pub fn new(cache: &LocalCache) -> Self {
        let mut model = Self::default();
        model.select_current_or_upcoming(cache);
        model.cursor_initialized = true;
        model
    }

    pub fn ensure_cursor_initialized(&mut self, cache: &LocalCache) {
        if !self.cursor_initialized && !cache.schedule.is_empty() {
            self.select_current_or_upcoming(cache);
            self.cursor_initialized = true;
        }
    }

    pub fn get_current_and_upcoming_courses_at(
        cache: &LocalCache,
        now_weekday: Weekday,
        now_time: NaiveTime,
    ) -> (Option<ScheduledBlock>, Option<(ScheduledBlock, usize)>) {
        let (active_days, active_periods) = Self::get_grid_dims(cache);
        let all_blocks = Self::get_scheduled_blocks(cache);

        if all_blocks.is_empty() {
            return (None, None);
        }

        let today_str = weekday_to_str(now_weekday);

        // 1. Ongoing course today
        let ongoing = all_blocks
            .iter()
            .find(|b| {
                if active_days[b.day_idx].1 != today_str {
                    return false;
                }
                if let Some((start_time, end_time)) = b.time_range(&active_periods) {
                    start_time <= now_time && now_time < end_time
                } else {
                    false
                }
            })
            .cloned();

        // 2. Upcoming course:
        // First, check today for any course starting after now_time
        let today_upcoming = all_blocks
            .iter()
            .filter(|b| {
                if active_days[b.day_idx].1 != today_str {
                    return false;
                }
                if let Some((start_time, _)) = b.time_range(&active_periods) {
                    start_time > now_time
                } else {
                    false
                }
            })
            .min_by_key(|b| b.start_period_idx);

        if let Some(b) = today_upcoming {
            return (ongoing, Some((b.clone(), 0)));
        }

        // If no more courses today, search upcoming days (1 to 7 days ahead)
        for days_ahead in 1..=7 {
            let target_weekday =
                match (now_weekday.num_days_from_monday() + days_ahead as u32) % 7 {
                    0 => Weekday::Mon,
                    1 => Weekday::Tue,
                    2 => Weekday::Wed,
                    3 => Weekday::Thu,
                    4 => Weekday::Fri,
                    5 => Weekday::Sat,
                    _ => Weekday::Sun,
                };
            let target_day_str = weekday_to_str(target_weekday);

            let day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| active_days[b.day_idx].1 == target_day_str)
                .collect();

            if !day_blocks.is_empty() {
                let first_block = day_blocks.iter().min_by_key(|b| b.start_period_idx).unwrap();
                return (ongoing, Some(((*first_block).clone(), days_ahead)));
            }
        }

        (ongoing, None)
    }

    pub fn get_current_and_upcoming_courses(
        cache: &LocalCache,
    ) -> (Option<ScheduledBlock>, Option<(ScheduledBlock, usize)>) {
        let now = chrono::Local::now();
        Self::get_current_and_upcoming_courses_at(cache, now.weekday(), now.time())
    }

    pub fn select_current_or_upcoming_at(
        &mut self,
        cache: &LocalCache,
        now_weekday: Weekday,
        now_time: NaiveTime,
    ) {
        if cache.schedule.is_empty() {
            self.cursor = (0, 0);
            return;
        }

        let (ongoing, upcoming) =
            Self::get_current_and_upcoming_courses_at(cache, now_weekday, now_time);

        if let Some(b) = ongoing {
            self.cursor = (b.day_idx, b.start_period_idx);
        } else if let Some((b, _)) = upcoming {
            self.cursor = (b.day_idx, b.start_period_idx);
        } else {
            let all_blocks = Self::get_scheduled_blocks(cache);
            let (_, active_periods) = Self::get_grid_dims(cache);
            let unscheduled = Self::get_unscheduled_courses(cache);

            if let Some(first) = all_blocks.first() {
                self.cursor = (first.day_idx, first.start_period_idx);
            } else if !unscheduled.is_empty() {
                self.cursor = (0, active_periods.len());
            } else {
                self.cursor = (0, 0);
            }
        }
    }

    pub fn select_current_or_upcoming(&mut self, cache: &LocalCache) {
        let now = chrono::Local::now();
        self.select_current_or_upcoming_at(cache, now.weekday(), now.time());
    }

    pub fn build_status_line(
        ongoing: &Option<ScheduledBlock>,
        upcoming: &Option<(ScheduledBlock, usize)>,
        active_periods: &[&str],
    ) -> Line<'static> {
        let mut spans = Vec::new();
        spans.push(Span::raw(" "));

        // Ongoing
        if let Some(b) = ongoing {
            spans.push(Span::styled(
                "[現正進行] ",
                Style::default().fg(Color::Green).add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                format!("{} ", b.course.name.trim()),
                Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
            ));
            let period_str = format!("第{}節", b.course.period.trim());
            let detail = if !b.course.location.trim().is_empty() {
                format!("({} / {})", b.course.location.trim(), period_str)
            } else {
                format!("({})", period_str)
            };
            spans.push(Span::styled(detail, Style::default().fg(Color::Cyan)));
        } else {
            spans.push(Span::styled(
                "[目前無課]",
                Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
            ));
        }

        spans.push(Span::styled("  │  ", Style::default().fg(Color::White)));

        // Upcoming
        if let Some((b, days_ahead)) = upcoming {
            let label = if ongoing.is_some() {
                "[即將開始] "
            } else {
                "[下一堂課] "
            };
            spans.push(Span::styled(
                label,
                Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                format!("{} ", b.course.name.trim()),
                Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
            ));

            let time_str = if let Some((start_t, _)) = b.time_range(active_periods) {
                let start_fmt = start_t.format("%H:%M").to_string();
                if *days_ahead == 0 {
                    start_fmt
                } else {
                    let day_short = b.course.day.replace("星期", "週");
                    format!("{} {}", day_short, start_fmt)
                }
            } else {
                b.course.day.replace("星期", "週")
            };

            let detail = if !b.course.location.trim().is_empty() {
                format!("({} / {})", time_str, b.course.location.trim())
            } else {
                format!("({})", time_str)
            };
            spans.push(Span::styled(detail, Style::default().fg(Color::Cyan)));
        } else {
            spans.push(Span::styled(
                "[無後續課程]",
                Style::default().fg(Color::Yellow),
            ));
        }

        Line::from(spans)
    }

    pub fn get_time_slot_constraints(
        active_periods: &[&str],
        n_has_course: bool,
    ) -> Vec<Constraint> {
        active_periods
            .iter()
            .map(|&p| {
                if !n_has_course && p == "N" {
                    Constraint::Length(1)
                } else {
                    Constraint::Fill(1)
                }
            })
            .collect()
    }

    pub fn get_day_slots(
        cache: &LocalCache,
        day_full_name: &str,
        active_periods: &[&str],
    ) -> Vec<Slot> {
        let mut slots: Vec<Slot> = Vec::new();
        let mut i = 0;
        while i < active_periods.len() {
            let p = active_periods[i];
            let mut found_course = None;
            for c in &cache.schedule {
                if c.day == day_full_name && period_includes(&c.period, p) {
                    found_course = Some(c.clone());
                    break;
                }
            }

            if let Some(c) = found_course {
                let mut span = 1;
                while i + (span as usize) < active_periods.len() {
                    let next_p = active_periods[i + (span as usize)];
                    if period_includes(&c.period, next_p) {
                        span += 1;
                    } else {
                        break;
                    }
                }
                slots.push(Slot {
                    span,
                    course: Some(c),
                    is_empty_n: false,
                });
                i += span as usize;
            } else {
                let is_empty_n = p == "N";
                slots.push(Slot {
                    span: 1,
                    course: None,
                    is_empty_n,
                });
                i += 1;
            }
        }
        slots
    }

    pub fn get_day_slot_constraints(
        slots: &[Slot],
        n_has_course: bool,
    ) -> Vec<Constraint> {
        slots
            .iter()
            .map(|s| {
                if !n_has_course && s.is_empty_n {
                    Constraint::Length(1)
                } else {
                    Constraint::Fill(s.span)
                }
            })
            .collect()
    }
}

impl SubModel for ScheduleModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        if cache.schedule.is_empty() {
            return;
        }

        self.ensure_valid_cursor(cache);
        let (active_days, active_periods) = Self::get_grid_dims(cache);
        let all_blocks = Self::get_scheduled_blocks(cache);
        let unscheduled = Self::get_unscheduled_courses(cache);

        match key.code {
            KeyCode::Down
            | KeyCode::Char('j')
            | KeyCode::Char('J')
            | KeyCode::Char('s')
            | KeyCode::Char('S') => {
                if self.cursor.1 >= active_periods.len() {
                    let u_idx = self.cursor.1 - active_periods.len();
                    if u_idx + 1 < unscheduled.len() {
                        self.cursor.1 += 1;
                    } else if let Some(first) = all_blocks.first() {
                        // Loop back to the first course of the first day with courses
                        self.cursor = (first.day_idx, first.start_period_idx);
                    } else if !unscheduled.is_empty() {
                        self.cursor.1 = active_periods.len();
                    }
                } else if all_blocks.is_empty() {
                    if !unscheduled.is_empty() {
                        self.cursor = (0, active_periods.len());
                    }
                } else {
                    let cur_day = self.cursor.0;
                    let day_blocks = Self::get_day_blocks(cache, cur_day);

                    let next_block = day_blocks
                        .iter()
                        .filter(|b| b.start_period_idx > self.cursor.1)
                        .min_by_key(|b| b.start_period_idx);

                    if let Some(b) = next_block {
                        self.cursor.1 = b.start_period_idx;
                    } else {
                        // At the bottom of today's courses:
                        // Check if later days have courses
                        let next_day_block = all_blocks
                            .iter()
                            .filter(|b| b.day_idx > cur_day)
                            .min_by_key(|b| (b.day_idx, b.start_period_idx));

                        if let Some(b) = next_day_block {
                            self.cursor = (b.day_idx, b.start_period_idx);
                        } else if !unscheduled.is_empty() {
                            // At the bottom of the last day: jump to first unscheduled course
                            self.cursor.1 = active_periods.len();
                        } else if let Some(first) = all_blocks.first() {
                            // No unscheduled courses: loop back to first day's first course
                            self.cursor = (first.day_idx, first.start_period_idx);
                        }
                    }
                }
            }
            KeyCode::Up
            | KeyCode::Char('k')
            | KeyCode::Char('K')
            | KeyCode::Char('w')
            | KeyCode::Char('W') => {
                if self.cursor.1 >= active_periods.len() {
                    let u_idx = self.cursor.1 - active_periods.len();
                    if u_idx > 0 {
                        self.cursor.1 -= 1;
                    } else if let Some(last) = all_blocks.last() {
                        // Jump to the last course of the last day with courses
                        self.cursor = (last.day_idx, last.start_period_idx);
                    } else if !unscheduled.is_empty() {
                        self.cursor.1 = active_periods.len() + unscheduled.len() - 1;
                    }
                } else if all_blocks.is_empty() {
                    if !unscheduled.is_empty() {
                        self.cursor = (0, active_periods.len() + unscheduled.len() - 1);
                    }
                } else {
                    let cur_day = self.cursor.0;
                    let day_blocks = Self::get_day_blocks(cache, cur_day);

                    let prev_block = day_blocks
                        .iter()
                        .filter(|b| b.start_period_idx < self.cursor.1)
                        .max_by_key(|b| b.start_period_idx);

                    if let Some(b) = prev_block {
                        self.cursor.1 = b.start_period_idx;
                    } else {
                        // At the top of today's courses:
                        // Check if earlier days have courses
                        let prev_day_block = all_blocks
                            .iter()
                            .filter(|b| b.day_idx < cur_day)
                            .max_by_key(|b| (b.day_idx, b.start_period_idx));

                        if let Some(b) = prev_day_block {
                            self.cursor = (b.day_idx, b.start_period_idx);
                        } else if !unscheduled.is_empty() {
                            // At the top of the first day: jump to last unscheduled course
                            self.cursor.1 = active_periods.len() + unscheduled.len() - 1;
                        } else if let Some(last) = all_blocks.last() {
                            // No unscheduled courses: loop jump to last day's last course
                            self.cursor = (last.day_idx, last.start_period_idx);
                        }
                    }
                }
            }
            KeyCode::Left
            | KeyCode::Char('h')
            | KeyCode::Char('H')
            | KeyCode::Char('a')
            | KeyCode::Char('A') => {
                if all_blocks.is_empty() {
                    return;
                }

                if self.cursor.1 >= active_periods.len() {
                    let cur_day = self.cursor.0.min(active_days.len().saturating_sub(1));
                    if let Some(b) = all_blocks
                        .iter()
                        .min_by_key(|b| (b.day_idx as isize - cur_day as isize).abs())
                        .and_then(|b| Self::get_day_blocks(cache, b.day_idx).pop())
                    {
                        self.cursor = (b.day_idx, b.start_period_idx);
                    }
                    return;
                }

                let cur_day = self.cursor.0;
                let cur_center = if let Some(b) = all_blocks.iter().find(|b| {
                    b.day_idx == cur_day
                        && self.cursor.1 >= b.start_period_idx
                        && self.cursor.1 <= b.end_period_idx
                }) {
                    b.center_period()
                } else {
                    self.cursor.1 as f64
                };

                // Smart snapping: find nearest day to the left that has courses,
                // then snap to the course closest in time to cur_center
                for target_day in (0..cur_day).rev() {
                    let day_blocks = Self::get_day_blocks(cache, target_day);
                    if !day_blocks.is_empty() {
                        if let Some(best) = day_blocks.iter().min_by(|a, b| {
                            let dist_a = (a.center_period() - cur_center).abs();
                            let dist_b = (b.center_period() - cur_center).abs();
                            dist_a
                                .partial_cmp(&dist_b)
                                .unwrap_or(std::cmp::Ordering::Equal)
                                .then_with(|| a.start_period_idx.cmp(&b.start_period_idx))
                        }) {
                            self.cursor = (best.day_idx, best.start_period_idx);
                            break;
                        }
                    }
                }
            }
            KeyCode::Right
            | KeyCode::Char('l')
            | KeyCode::Char('L')
            | KeyCode::Char('d')
            | KeyCode::Char('D') => {
                if all_blocks.is_empty() {
                    return;
                }

                if self.cursor.1 >= active_periods.len() {
                    let cur_day = self.cursor.0.min(active_days.len().saturating_sub(1));
                    if let Some(b) = all_blocks
                        .iter()
                        .min_by_key(|b| (b.day_idx as isize - cur_day as isize).abs())
                        .and_then(|b| Self::get_day_blocks(cache, b.day_idx).pop())
                    {
                        self.cursor = (b.day_idx, b.start_period_idx);
                    }
                    return;
                }

                let cur_day = self.cursor.0;
                let cur_center = if let Some(b) = all_blocks.iter().find(|b| {
                    b.day_idx == cur_day
                        && self.cursor.1 >= b.start_period_idx
                        && self.cursor.1 <= b.end_period_idx
                }) {
                    b.center_period()
                } else {
                    self.cursor.1 as f64
                };

                // Smart snapping: find nearest day to the right that has courses,
                // then snap to the course closest in time to cur_center
                for target_day in (cur_day + 1)..active_days.len() {
                    let day_blocks = Self::get_day_blocks(cache, target_day);
                    if !day_blocks.is_empty() {
                        if let Some(best) = day_blocks.iter().min_by(|a, b| {
                            let dist_a = (a.center_period() - cur_center).abs();
                            let dist_b = (b.center_period() - cur_center).abs();
                            dist_a
                                .partial_cmp(&dist_b)
                                .unwrap_or(std::cmp::Ordering::Equal)
                                .then_with(|| a.start_period_idx.cmp(&b.start_period_idx))
                        }) {
                            self.cursor = (best.day_idx, best.start_period_idx);
                            break;
                        }
                    }
                }
            }
            _ => {}
        }
    }

    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect, cache: &LocalCache) {
        if cache.schedule.is_empty() {
            let msg = if cache.last_updated == "Never" {
                " No data. Press 'u' to fetch."
            } else {
                " No schedule data found."
            };
            f.render_widget(
                Paragraph::new(msg).alignment(ratatui::layout::Alignment::Center),
                area,
            );
            return;
        }

        self.ensure_cursor_initialized(cache);
        self.ensure_valid_cursor(cache);
        let (active_days, full_active_periods) = Self::get_grid_dims(cache);
        let n_has_course = cache
            .schedule
            .iter()
            .any(|c| period_includes(&c.period, "N"));

        let schedule_block = Block::default()
            .borders(Borders::TOP | Borders::BOTTOM)
            .title(" Schedule ");
        let inner_area = schedule_block.inner(area);

        let content_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(1), Constraint::Min(0)])
            .split(inner_area);
        let status_area = content_chunks[0];
        let body_area = content_chunks[1];

        let unscheduled = Self::get_unscheduled_courses(cache);

        let (grid_area, unsched_area) = if !unscheduled.is_empty() {
            let split = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Min(0),
                    Constraint::Length((unscheduled.len() + 2) as u16),
                ])
                .split(body_area);
            (split[0], Some(split[1]))
        } else {
            (body_area, None)
        };

        let v_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(2), Constraint::Min(0)])
            .split(grid_area);

        let min_period_height = 4;
        let full_height_needed = if !n_has_course {
            full_active_periods.len().saturating_sub(1) * min_period_height + 1
        } else {
            full_active_periods.len() * min_period_height
        };
        let visible_periods = if (v_chunks[1].height as usize) >= full_height_needed {
            full_active_periods.len()
        } else {
            std::cmp::max(1, v_chunks[1].height as usize / min_period_height)
        };

        // Find end_period_idx if on a scheduled course to ensure complete visibility
        let selected_end_idx = if self.cursor.1 < full_active_periods.len() {
            let day_blocks = Self::get_day_blocks(cache, self.cursor.0);
            day_blocks
                .iter()
                .find(|b| self.cursor.1 >= b.start_period_idx && self.cursor.1 <= b.end_period_idx)
                .map(|b| b.end_period_idx)
                .unwrap_or(self.cursor.1)
        } else {
            self.cursor.1
        };

        if self.cursor.1 < self.offset_y {
            self.offset_y = self.cursor.1;
        } else if selected_end_idx >= self.offset_y + visible_periods {
            self.offset_y = selected_end_idx.saturating_sub(visible_periods).saturating_add(1);
        }
        if self.offset_y + visible_periods > full_active_periods.len() {
            self.offset_y = full_active_periods.len().saturating_sub(visible_periods);
        }

        let active_periods = if visible_periods >= full_active_periods.len() {
            full_active_periods.clone()
        } else {
            full_active_periods
                [self.offset_y..std::cmp::min(self.offset_y + visible_periods, full_active_periods.len())]
                .to_vec()
        };

        f.render_widget(schedule_block, area);

        // Render top status bar
        let (ongoing, upcoming) = Self::get_current_and_upcoming_courses(cache);
        let status_line = Self::build_status_line(&ongoing, &upcoming, &full_active_periods);
        f.render_widget(Paragraph::new(status_line), status_area);

        let mut h_constraints = vec![Constraint::Length(4)];
        let pct = 100 / active_days.len() as u16;
        for _ in 0..active_days.len() {
            h_constraints.push(Constraint::Percentage(pct));
        }

        let v_center = |height: u16, area: ratatui::layout::Rect| -> ratatui::layout::Rect {
            Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Min(0),
                    Constraint::Length(height),
                    Constraint::Min(0),
                ])
                .split(area)[1]
        };

        let header_cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(h_constraints.clone())
            .split(v_chunks[0]);
        f.render_widget(
            Paragraph::new("")
                .alignment(ratatui::layout::Alignment::Center)
                .style(
                    Style::default()
                        .add_modifier(Modifier::BOLD)
                        .fg(Color::Cyan),
                ),
            v_center(1, header_cols[0]),
        );
        for (col_idx, (d_short, _)) in active_days.iter().enumerate() {
            f.render_widget(
                Paragraph::new(*d_short)
                    .alignment(ratatui::layout::Alignment::Center)
                    .style(
                        Style::default()
                            .add_modifier(Modifier::BOLD)
                            .fg(Color::Cyan),
                    ),
                v_center(1, header_cols[col_idx + 1]),
            );
        }

        let cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(h_constraints)
            .split(v_chunks[1]);

        let time_constraints = Self::get_time_slot_constraints(&active_periods, n_has_course);
        let time_slots = Layout::default()
            .direction(Direction::Vertical)
            .constraints(time_constraints)
            .split(cols[0]);
        for (idx, p) in active_periods.iter().enumerate() {
            f.render_widget(
                Paragraph::new(*p)
                    .alignment(ratatui::layout::Alignment::Center)
                    .style(
                        Style::default()
                            .add_modifier(Modifier::BOLD)
                            .fg(Color::Cyan),
                    ),
                v_center(1, time_slots[idx]),
            );
        }

        for (col_idx, (_, fd)) in active_days.iter().enumerate() {
            let slots = Self::get_day_slots(cache, fd, &active_periods);
            let slot_constraints = Self::get_day_slot_constraints(&slots, n_has_course);
            let slot_areas = Layout::default()
                .direction(Direction::Vertical)
                .constraints(slot_constraints)
                .split(cols[col_idx + 1]);

            let selected_course = self.get_selected_course(cache);
            for (idx, slot) in slots.iter().enumerate() {
                let is_selected = self.cursor.0 == col_idx
                    && self.cursor.1 < full_active_periods.len()
                    && slot.course.as_ref().map_or(false, |c| {
                        if let Some(selected_c) = &selected_course {
                            c.name == selected_c.name
                                && c.day == selected_c.day
                                && c.period == selected_c.period
                        } else {
                            false
                        }
                    });

                let border_color = if is_selected {
                    Color::Yellow
                } else {
                    Color::White
                };
                let border_type = if is_selected {
                    BorderType::Double
                } else {
                    BorderType::Rounded
                };
                let block_style = Style::default().fg(border_color);

                if let Some(c) = &slot.course {
                    let block = Block::default()
                        .borders(Borders::ALL)
                        .border_type(border_type)
                        .border_style(block_style);
                    let inner_area = block.inner(slot_areas[idx]);
                    f.render_widget(block, slot_areas[idx]);

                    let text = vec![
                        Line::from(c.name.clone().trim().to_string()).style(
                            Style::default()
                                .add_modifier(Modifier::BOLD)
                                .fg(if is_selected {
                                    Color::Yellow
                                } else {
                                    Color::Reset
                                }),
                        ),
                        Line::from(c.location.clone().trim().to_string())
                            .style(Style::default().fg(Color::Cyan)),
                    ];
                    f.render_widget(
                        Paragraph::new(text).alignment(ratatui::layout::Alignment::Center),
                        v_center(2, inner_area),
                    );
                }
            }
        }
        if let Some(u_area) = unsched_area {
            let mut lines = vec![Line::from(Span::styled(
                "--- Unscheduled / TBA Courses ---",
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ))];
            for (i, c) in unscheduled.iter().enumerate() {
                let is_selected = self.cursor.1 == full_active_periods.len() + i;
                let style = if is_selected {
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD)
                } else {
                    Style::default()
                };
                let instructor = if c.instructor.is_empty() {
                    "N/A"
                } else {
                    &c.instructor
                };
                let location = if c.location.is_empty() {
                    "N/A"
                } else {
                    &c.location
                };
                lines.push(
                    Line::from(format!(
                        " {} - {} ({})",
                        c.name.trim(),
                        location,
                        instructor
                    ))
                    .style(style),
                );
            }
            f.render_widget(Paragraph::new(lines), u_area);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crossterm::event::{KeyEventKind, KeyEventState, KeyModifiers};

    fn make_key(code: KeyCode) -> KeyEvent {
        KeyEvent {
            code,
            modifiers: KeyModifiers::empty(),
            kind: KeyEventKind::Press,
            state: KeyEventState::empty(),
        }
    }

    fn sample_course(day: &str, period: &str, name: &str) -> Course {
        Course {
            day: day.to_string(),
            period: period.to_string(),
            name: name.to_string(),
            instructor: "教師".to_string(),
            location: "教室".to_string(),
        }
    }

    #[test]
    fn test_period_includes() {
        assert!(period_includes("2", "2"));
        assert!(!period_includes("2", "3"));
        assert!(period_includes("5~6", "5"));
        assert!(period_includes("5~6", "6"));
        assert!(!period_includes("5~6", "4"));
        assert!(!period_includes("5~6", "7"));
        assert!(period_includes("7~9", "7"));
        assert!(period_includes("7~9", "8"));
        assert!(period_includes("7~9", "9"));
        assert!(!period_includes("7~9", "N"));
        assert!(period_includes("A~C", "A"));
        assert!(period_includes("A~C", "B"));
        assert!(period_includes("A~C", "C"));
        assert!(!period_includes("A~C", "9"));
        assert!(!period_includes("A~C", "D"));
    }

    #[test]
    fn test_requirement_1_period_filtering() {
        // 1. Empty schedule: 1-9 (and N) MUST always be displayed, ABCD must NOT be displayed
        let cache_empty = LocalCache::default();
        let (_, periods) = ScheduleModel::get_grid_dims(&cache_empty);
        assert_eq!(
            periods,
            vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"],
            "Empty schedule must show 1-9 and N, with ABCD hidden"
        );

        // 2. Schedule with only daytime courses: ABCD must NOT be displayed
        let mut cache_daytime = LocalCache::default();
        cache_daytime
            .schedule
            .push(sample_course("星期一", "5~6", "資訊安全"));
        cache_daytime
            .schedule
            .push(sample_course("星期三", "1~2", "創業概論"));
        let (_, periods) = ScheduleModel::get_grid_dims(&cache_daytime);
        assert_eq!(
            periods,
            vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"],
            "Daytime-only courses must keep ABCD hidden"
        );

        // 3. Schedule with night course in period A: show A, but hide B, C, D
        let mut cache_a = LocalCache::default();
        cache_a
            .schedule
            .push(sample_course("星期一", "A", "夜間演講"));
        let (_, periods) = ScheduleModel::get_grid_dims(&cache_a);
        assert_eq!(
            periods,
            vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A"],
            "Night course in A must show A while hiding B, C, D"
        );

        // 4. Schedule with night course spanning A~B: show A, B, but hide C, D
        let mut cache_ab = LocalCache::default();
        cache_ab
            .schedule
            .push(sample_course("星期二", "A~B", "專題研討"));
        let (_, periods) = ScheduleModel::get_grid_dims(&cache_ab);
        assert_eq!(
            periods,
            vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B"],
            "Night course spanning A~B must show A, B while hiding C, D"
        );

        // 5. Schedule with night course in D: show all A, B, C, D
        let mut cache_d = LocalCache::default();
        cache_d
            .schedule
            .push(sample_course("星期五", "D", "夜間自習"));
        let (_, periods) = ScheduleModel::get_grid_dims(&cache_d);
        assert_eq!(
            periods,
            vec![
                "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D"
            ],
            "Night course in D must show up to D"
        );
    }

    #[test]
    fn test_requirement_2_smart_snapping_navigation() {
        let mut cache = LocalCache::default();
        // Monday: 5~6, 7~8
        cache
            .schedule
            .push(sample_course("星期一", "5~6", "資訊安全"));
        cache
            .schedule
            .push(sample_course("星期一", "7~8", "藝術概論"));
        // Tuesday: 2, 6
        cache
            .schedule
            .push(sample_course("星期二", "2", "物聯網安全技術"));
        cache
            .schedule
            .push(sample_course("星期二", "6", "資訊安全2"));
        // Wednesday: 1~2, 3~4, 5, 7~9
        cache
            .schedule
            .push(sample_course("星期三", "1~2", "創業概論"));
        cache
            .schedule
            .push(sample_course("星期三", "3~4", "資料庫系統"));
        cache
            .schedule
            .push(sample_course("星期三", "5", "編譯器原理"));
        cache
            .schedule
            .push(sample_course("星期三", "7~9", "微算機系統實習"));
        // Thursday: 3~4, 5~6
        cache
            .schedule
            .push(sample_course("星期四", "3~4", "物聯網安全技術2"));
        cache
            .schedule
            .push(sample_course("星期四", "5~6", "工程數學"));
        // Friday: 2, 3~4, 5
        cache
            .schedule
            .push(sample_course("星期五", "2", "資料庫系統2"));
        cache
            .schedule
            .push(sample_course("星期五", "3~4", "編譯器原理2"));
        cache
            .schedule
            .push(sample_course("星期五", "5", "工程數學2"));
        // Unscheduled: 1 course
        cache
            .schedule
            .push(sample_course("", "", "未排定時間課程"));

        let mut model = ScheduleModel::default();

        // 1. Initial cursor validation: cursor at (0, 0) should automatically snap to Monday 5~6 (idx 5)
        model.ensure_valid_cursor(&cache);
        assert_eq!(model.cursor, (0, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "資訊安全"
        );

        // 2. Down key on Monday: moves to next course on Monday (7~8, idx 7)
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (0, 7));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "藝術概論"
        );

        // 3. Down key on Monday 7~8: no more courses on Monday, smartly jumps to next day (Tuesday 2, idx 1)
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (1, 1));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "物聯網安全技術"
        );

        // 4. Up key from Tuesday 2: smartly jumps back to Monday 7~8 (idx 7)
        model.update(make_key(KeyCode::Up), &cache);
        assert_eq!(model.cursor, (0, 7));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "藝術概論"
        );

        // 5. Up key on Monday: returns to Monday 5~6 (idx 5)
        model.update(make_key(KeyCode::Up), &cache);
        assert_eq!(model.cursor, (0, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "資訊安全"
        );

        // 6. Right key from Monday 5~6 (center 5.5):
        // Tuesday has [2 (center 1.0), 6 (center 6.0)].
        // Smart snapping picks Tuesday 6 (idx 6, dist 0.5 vs 4.5)!
        model.update(make_key(KeyCode::Right), &cache);
        assert_eq!(model.cursor, (1, 6));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "資訊安全2"
        );

        // 7. Right key from Tuesday 6 (center 6.0):
        // Wednesday has [1~2 (0.5), 3~4 (2.5), 5 (5.0), 7~9 (8.0)].
        // Closest is Wednesday 5 (dist 1.0). Smart snapping picks Wednesday 5!
        model.update(make_key(KeyCode::Right), &cache);
        assert_eq!(model.cursor, (2, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "編譯器原理"
        );

        // 8. Down key on Wednesday 5: moves to Wednesday 7~9 (idx 7)
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (2, 7));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "微算機系統實習"
        );

        // 9. Right key from Wednesday 7~9 (center 8.0):
        // Thursday has [3~4 (center 2.5), 5~6 (center 5.5)].
        // Closest is Thursday 5~6 (dist 2.5 vs 5.5). Smart snapping picks Thursday 5~6!
        model.update(make_key(KeyCode::Right), &cache);
        assert_eq!(model.cursor, (3, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "工程數學"
        );

        // 10. Left key from Thursday 5~6 (center 5.5):
        // Smartly snaps back to Wednesday 5 (center 5.0, dist 0.5)!
        model.update(make_key(KeyCode::Left), &cache);
        assert_eq!(model.cursor, (2, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "編譯器原理"
        );
    }

    #[test]
    fn test_smart_snapping_skips_empty_days() {
        let mut cache = LocalCache::default();
        // Monday has course, Tuesday is empty, Wednesday has course
        cache
            .schedule
            .push(sample_course("星期一", "2", "週一課程"));
        cache
            .schedule
            .push(sample_course("星期三", "3", "週三課程"));

        let mut model = ScheduleModel::default();
        model.ensure_valid_cursor(&cache);
        assert_eq!(model.cursor, (0, 1)); // Monday period 2

        // Moving Right skips Tuesday (empty) and snaps directly to Wednesday period 3 (idx 2)
        model.update(make_key(KeyCode::Right), &cache);
        assert_eq!(model.cursor, (2, 2));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "週三課程"
        );

        // Moving Left skips Tuesday and snaps directly back to Monday period 2 (idx 1)
        model.update(make_key(KeyCode::Left), &cache);
        assert_eq!(model.cursor, (0, 1));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "週一課程"
        );
    }

    #[test]
    fn test_period_time_ranges() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();

        assert_eq!(period_time_range("1"), Some((t(8, 10), t(9, 0))));
        assert_eq!(period_time_range("2"), Some((t(9, 10), t(10, 0))));
        assert_eq!(period_time_range("3"), Some((t(10, 10), t(11, 0))));
        assert_eq!(period_time_range("4"), Some((t(11, 10), t(12, 0))));
        assert_eq!(period_time_range("N"), Some((t(12, 10), t(13, 0))));
        assert_eq!(period_time_range("5"), Some((t(13, 10), t(14, 0))));
        assert_eq!(period_time_range("6"), Some((t(14, 10), t(15, 0))));
        assert_eq!(period_time_range("7"), Some((t(15, 10), t(16, 0))));
        assert_eq!(period_time_range("8"), Some((t(16, 10), t(17, 0))));
        assert_eq!(period_time_range("9"), Some((t(17, 10), t(18, 0))));
        assert_eq!(period_time_range("A"), Some((t(18, 25), t(19, 15))));
        assert_eq!(period_time_range("B"), Some((t(19, 20), t(20, 10))));
        assert_eq!(period_time_range("C"), Some((t(20, 15), t(21, 5))));
        assert_eq!(period_time_range("D"), Some((t(21, 10), t(22, 0))));
        assert_eq!(period_time_range("Invalid"), None);
    }

    #[test]
    fn test_scheduled_block_time_range() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "5~6", "資料結構"));
        cache
            .schedule
            .push(sample_course("星期二", "A~C", "夜間專案"));

        let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
        let blocks = ScheduleModel::get_scheduled_blocks(&cache);

        // Block 0: 資料結構 on Monday, period 5~6
        let block_ds = &blocks[0];
        assert_eq!(
            block_ds.time_range(&active_periods),
            Some((t(13, 10), t(15, 0)))
        );

        // Block 1: 夜間專案 on Tuesday, period A~C
        let block_proj = &blocks[1];
        assert_eq!(
            block_proj.time_range(&active_periods),
            Some((t(18, 25), t(21, 5)))
        );
    }

    #[test]
    fn test_ongoing_and_upcoming_courses_same_day() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1", "微積分"));
        cache
            .schedule
            .push(sample_course("星期一", "5~6", "資料結構"));
        cache
            .schedule
            .push(sample_course("星期二", "2", "英文"));

        // 1. Monday 07:30 - Before any classes
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(7, 30),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
        assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

        // 2. Monday 08:30 - During period 1 (08:10 - 09:00)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(8, 30),
        );
        assert_eq!(ongoing.as_ref().unwrap().course.name, "微積分");
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
        assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

        // 3. Monday 09:05 - Class break between 09:00 and 09:10
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(9, 5),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "資料結構");
        assert_eq!(upcoming.as_ref().unwrap().1, 0); // today

        // 4. Monday 14:00 - During multi-period class 5~6 (13:10 - 15:00)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(14, 0),
        );
        assert_eq!(ongoing.as_ref().unwrap().course.name, "資料結構");
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "英文");
        assert_eq!(upcoming.as_ref().unwrap().1, 1); // tomorrow (Tuesday)

        // 5. Monday 17:00 - After all classes today
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(17, 0),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "英文");
        assert_eq!(upcoming.as_ref().unwrap().1, 1); // tomorrow (Tuesday)
    }

    #[test]
    fn test_upcoming_course_weekend_and_future_wrapping() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1~2", "微積分"));
        cache
            .schedule
            .push(sample_course("星期五", "7~8", "作業系統"));

        // 1. Friday 17:30 - After all classes on Friday, next class is Monday (3 days ahead)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Fri,
            t(17, 30),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
        assert_eq!(upcoming.as_ref().unwrap().1, 3); // Monday is 3 days ahead

        // 2. Saturday 12:00 - Weekend, next class is Monday (2 days ahead)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Sat,
            t(12, 0),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
        assert_eq!(upcoming.as_ref().unwrap().1, 2);

        // 3. Sunday 18:00 - Weekend, next class is Monday (1 day ahead)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Sun,
            t(18, 0),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "微積分");
        assert_eq!(upcoming.as_ref().unwrap().1, 1);
    }

    #[test]
    fn test_upcoming_course_wraps_around_single_course_in_week() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期三", "3~4", "編譯器原理"));

        // Wednesday 13:00 - After the only class in the week, wraps to next Wednesday (7 days ahead)
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Wed,
            t(13, 0),
        );
        assert_eq!(ongoing, None);
        assert_eq!(upcoming.as_ref().unwrap().0.course.name, "編譯器原理");
        assert_eq!(upcoming.as_ref().unwrap().1, 7);
    }

    #[test]
    fn test_cursor_initial_focus_behavior() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        // Monday 1 (08:10-09:00), Monday 5 (13:10-14:00)
        cache
            .schedule
            .push(sample_course("星期一", "1", "微積分"));
        cache
            .schedule
            .push(sample_course("星期一", "5", "資料結構"));
        cache
            .schedule
            .push(sample_course("星期二", "2", "英文"));

        let mut model = ScheduleModel::default();

        // 1. During Monday 1 (08:30) -> auto-focuses on ongoing course: Monday 1 (0, 0)
        model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(8, 30));
        assert_eq!(model.cursor, (0, 0));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "微積分"
        );

        // 2. Break time Monday 10:00 -> auto-focuses on upcoming course: Monday 5 (0, 5)
        model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(10, 0));
        assert_eq!(model.cursor, (0, 5));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "資料結構"
        );

        // 3. Monday evening 19:00 -> auto-focuses on next day's course: Tuesday 2 (1, 1)
        model.select_current_or_upcoming_at(&cache, Weekday::Mon, t(19, 0));
        assert_eq!(model.cursor, (1, 1));
        assert_eq!(
            model.get_selected_course(&cache).unwrap().name,
            "英文"
        );

        // 4. Empty cache -> falls back to (0, 0)
        let empty_cache = LocalCache::default();
        model.select_current_or_upcoming_at(&empty_cache, Weekday::Mon, t(10, 0));
        assert_eq!(model.cursor, (0, 0));

        // 5. Unscheduled only -> falls back to unscheduled position
        let mut unsched_cache = LocalCache::default();
        unsched_cache
            .schedule
            .push(sample_course("", "", "實習課"));
        let (_, active_periods) = ScheduleModel::get_grid_dims(&unsched_cache);
        model.select_current_or_upcoming_at(&unsched_cache, Weekday::Mon, t(10, 0));
        assert_eq!(model.cursor, (0, active_periods.len()));
        assert_eq!(
            model.get_selected_course(&unsched_cache).unwrap().name,
            "實習課"
        );
    }

    #[test]
    fn test_build_status_line() {
        let t = |h, m| NaiveTime::from_hms_opt(h, m, 0).unwrap();
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1", "微積分"));
        cache
            .schedule
            .push(sample_course("星期二", "2", "英文"));

        let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);

        // 1. Ongoing and upcoming
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(8, 30),
        );
        let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
        let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
        assert!(text.contains("[現正進行]"));
        assert!(text.contains("微積分"));
        assert!(text.contains("[即將開始]"));
        assert!(text.contains("英文"));

        // 2. Currently no class, upcoming exists
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &cache,
            Weekday::Mon,
            t(10, 0),
        );
        let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
        let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
        assert!(text.contains("[目前無課]"));
        assert!(text.contains("[下一堂課]"));
        assert!(text.contains("英文"));

        // 3. Empty schedule
        let empty_cache = LocalCache::default();
        let (ongoing, upcoming) = ScheduleModel::get_current_and_upcoming_courses_at(
            &empty_cache,
            Weekday::Mon,
            t(10, 0),
        );
        let line = ScheduleModel::build_status_line(&ongoing, &upcoming, &active_periods);
        let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
        assert!(text.contains("[目前無課]"));
        assert!(text.contains("[無後續課程]"));
    }

    #[test]
    fn test_time_slot_constraints_when_no_n_course() {
        let active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];
        let constraints = ScheduleModel::get_time_slot_constraints(&active_periods, false);

        assert_eq!(constraints.len(), active_periods.len());
        for (i, &p) in active_periods.iter().enumerate() {
            if p == "N" {
                assert_eq!(
                    constraints[i],
                    Constraint::Length(1),
                    "Period N must have Constraint::Length(1) when no N course"
                );
            } else {
                assert_eq!(
                    constraints[i],
                    Constraint::Fill(1),
                    "Period {} must have Constraint::Fill(1) when no N course",
                    p
                );
            }
        }
    }

    #[test]
    fn test_time_slot_constraints_when_has_n_course() {
        let active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];
        let constraints = ScheduleModel::get_time_slot_constraints(&active_periods, true);

        assert_eq!(constraints.len(), active_periods.len());
        for (i, &p) in active_periods.iter().enumerate() {
            assert_eq!(
                constraints[i],
                Constraint::Fill(1),
                "Period {} must have Constraint::Fill(1) when N has courses",
                p
            );
        }
    }

    #[test]
    fn test_day_slot_constraints_when_no_n_course() {
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1~2", "微積分"));
        cache
            .schedule
            .push(sample_course("星期一", "5~6", "資料結構"));

        let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
        let n_has_course = cache
            .schedule
            .iter()
            .any(|c| period_includes(&c.period, "N"));
        assert!(!n_has_course, "Schedule should have no courses in period N");

        let slots = ScheduleModel::get_day_slots(&cache, "星期一", &active_periods);
        let constraints = ScheduleModel::get_day_slot_constraints(&slots, n_has_course);

        assert_eq!(slots.len(), constraints.len());

        // Locate empty N slot
        let n_slot_idx = slots
            .iter()
            .position(|s| s.is_empty_n)
            .expect("Must have an empty N slot");

        assert_eq!(
            constraints[n_slot_idx],
            Constraint::Length(1),
            "Empty N slot must have Constraint::Length(1)"
        );

        for (i, s) in slots.iter().enumerate() {
            if i == n_slot_idx {
                continue;
            }
            assert_eq!(
                constraints[i],
                Constraint::Fill(s.span),
                "Slot {} (span {}) must have Constraint::Fill({})",
                i,
                s.span,
                s.span
            );
        }
    }

    #[test]
    fn test_day_slot_constraints_when_has_n_course() {
        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "N", "午間討論"));

        let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
        let n_has_course = cache
            .schedule
            .iter()
            .any(|c| period_includes(&c.period, "N"));
        assert!(n_has_course, "Schedule should have course in period N");

        let slots = ScheduleModel::get_day_slots(&cache, "星期一", &active_periods);
        let constraints = ScheduleModel::get_day_slot_constraints(&slots, n_has_course);

        assert_eq!(slots.len(), constraints.len());
        for (i, s) in slots.iter().enumerate() {
            assert_eq!(
                constraints[i],
                Constraint::Fill(s.span),
                "Slot {} with N course must have Constraint::Fill({})",
                i,
                s.span
            );
        }
    }

    #[test]
    fn test_render_with_no_n_course_terminal() {
        use ratatui::{Terminal, backend::TestBackend};

        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1~2", "微積分"));
        cache
            .schedule
            .push(sample_course("星期三", "5~6", "計算機網路"));

        let backend = TestBackend::new(100, 45);
        let mut terminal = Terminal::new(backend).unwrap();
        let mut model = ScheduleModel::new(&cache);

        terminal
            .draw(|f| {
                model.draw(f, f.area(), &cache);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();
        // Check that 'N' appears in the rendered buffer
        let mut found_n = false;
        for y in 0..buffer.area.height {
            for x in 0..buffer.area.width {
                if let Some(cell) = buffer.cell((x, y)) {
                    if cell.symbol() == "N" {
                        found_n = true;
                        break;
                    }
                }
            }
            if found_n {
                break;
            }
        }
        assert!(found_n, "Period 'N' label must be rendered on screen");
    }

    #[test]
    fn test_selected_course_has_no_background_color() {
        use ratatui::{Terminal, backend::TestBackend};

        let mut cache = LocalCache::default();
        cache
            .schedule
            .push(sample_course("星期一", "1~2", "演算法"));
        cache
            .schedule
            .push(sample_course("未排定", "未排定", "專題研究"));

        let backend = TestBackend::new(100, 45);
        let mut terminal = Terminal::new(backend).unwrap();
        let mut model = ScheduleModel::new(&cache);

        // 1. Scheduled course selected
        model.cursor = (0, 0);
        terminal
            .draw(|f| {
                model.draw(f, f.area(), &cache);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();
        for y in 0..buffer.area.height {
            for x in 0..buffer.area.width {
                if let Some(cell) = buffer.cell((x, y)) {
                    assert_ne!(
                        cell.bg,
                        Color::Rgb(40, 40, 40),
                        "Cell ({x}, {y}) should not have dark gray background"
                    );
                }
            }
        }

        // 2. Unscheduled course selected
        let (_, active_periods) = ScheduleModel::get_grid_dims(&cache);
        model.cursor = (0, active_periods.len());
        terminal
            .draw(|f| {
                model.draw(f, f.area(), &cache);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();
        for y in 0..buffer.area.height {
            for x in 0..buffer.area.width {
                if let Some(cell) = buffer.cell((x, y)) {
                    assert_ne!(
                        cell.bg,
                        Color::Rgb(40, 40, 40),
                        "Unscheduled cell ({x}, {y}) should not have dark gray background"
                    );
                }
            }
        }
    }

    #[test]
    fn test_continuous_loop_navigation() {
        let mut cache = LocalCache::default();
        cache.schedule.push(sample_course("星期一", "1", "週一課"));
        cache.schedule.push(sample_course("星期二", "5", "週二課"));
        cache.schedule.push(sample_course("星期五", "8", "週五課"));
        cache.schedule.push(sample_course("", "", "無時間課1"));
        cache.schedule.push(sample_course("", "", "無時間課2"));

        let (_, periods) = ScheduleModel::get_grid_dims(&cache);
        let mut model = ScheduleModel::default();
        model.ensure_valid_cursor(&cache);
        assert_eq!(model.cursor, (0, 0)); // Monday period 1
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "週一課");

        // 1. Moving Down advances from Monday -> Tuesday -> Friday
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (1, 5)); // Tuesday period 5 (idx 5, because N is idx 4)
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "週二課");

        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (4, 8)); // Friday period 8 (idx 8)
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "週五課");

        // 2. Moving Down from Friday (last day) -> jumps to first unscheduled course
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor.1, periods.len());
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課1");

        // 3. Moving Down in unscheduled -> second unscheduled course
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor.1, periods.len() + 1);
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課2");

        // 4. Moving Down from last unscheduled -> loops back to Monday (first course)
        model.update(make_key(KeyCode::Down), &cache);
        assert_eq!(model.cursor, (0, 0));
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "週一課");

        // 5. Moving Up from Monday (top of week) -> jumps to last unscheduled course
        model.update(make_key(KeyCode::Up), &cache);
        assert_eq!(model.cursor.1, periods.len() + 1);
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課2");

        // 6. Moving Up in unscheduled -> first unscheduled course
        model.update(make_key(KeyCode::Up), &cache);
        assert_eq!(model.cursor.1, periods.len());
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "無時間課1");

        // 7. Moving Up from first unscheduled -> jumps to Friday (last day's last course)
        model.update(make_key(KeyCode::Up), &cache);
        assert_eq!(model.cursor, (4, 8));
        assert_eq!(model.get_selected_course(&cache).unwrap().name, "週五課");
    }

    #[test]
    fn test_wasd_navigation() {
        let mut cache = LocalCache::default();
        cache.schedule.push(sample_course("星期一", "1", "週一課1"));
        cache.schedule.push(sample_course("星期一", "3", "週一課2"));
        cache.schedule.push(sample_course("星期二", "3", "週二課"));

        let mut model = ScheduleModel::default();
        model.ensure_valid_cursor(&cache);
        assert_eq!(model.cursor, (0, 0));

        // 's' moves down
        model.update(make_key(KeyCode::Char('s')), &cache);
        assert_eq!(model.cursor, (0, 2));

        // 'w' moves up
        model.update(make_key(KeyCode::Char('w')), &cache);
        assert_eq!(model.cursor, (0, 0));

        // 'd' moves right
        model.update(make_key(KeyCode::Char('d')), &cache);
        assert_eq!(model.cursor, (1, 2));

        // 'a' moves left
        model.update(make_key(KeyCode::Char('a')), &cache);
        assert_eq!(model.cursor, (0, 2));
    }
}

