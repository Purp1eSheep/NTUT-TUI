use crate::api::models::Course;
use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;
use chrono::{Datelike, NaiveTime, Weekday};
use crossterm::event::KeyEvent;
use ratatui::Frame;

pub mod export;
mod nav;
mod render;
#[cfg(test)]
mod tests;

#[derive(Default)]
pub struct ScheduleModel {
    pub cursor: (usize, usize),
    pub offset_y: usize,
    pub cursor_initialized: bool,
    pub available_semesters: Vec<String>,
    pub selected_semester_idx: usize,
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

    pub fn time_range(&self, active_periods: &[&str]) -> Option<(NaiveTime, NaiveTime)> {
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
        if let Some((start, end)) = sub.split_once('~') {
            let start_idx = periods_all.iter().position(|&x| x == start);
            let end_idx = periods_all.iter().position(|&x| x == end);
            let p_idx = periods_all.iter().position(|&x| x == p);
            if let (Some(s), Some(e), Some(pi)) = (start_idx, end_idx, p_idx)
                && pi >= s
                && pi <= e
            {
                return true;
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
        let max_night_idx = night_periods
            .iter()
            .rposition(|&p| cache.schedule.iter().any(|c| period_includes(&c.period, p)));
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
                if let (Some(s), Some(e)) = (start, end)
                    && !blocks.iter().any(|b: &ScheduledBlock| {
                        b.day_idx == day_idx
                            && b.course.name == c.name
                            && b.start_period_idx == s
                            && b.end_period_idx == e
                    })
                {
                    blocks.push(ScheduledBlock {
                        day_idx,
                        start_period_idx: s,
                        end_period_idx: e,
                        course: c.clone(),
                    });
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

    pub fn selected_semester(&self) -> Option<&str> {
        self.available_semesters
            .get(self.selected_semester_idx)
            .map(|s| s.as_str())
    }

    pub fn prev_semester(&mut self) {
        if self.available_semesters.is_empty() {
            self.selected_semester_idx = 0;
            return;
        }
        if self.selected_semester_idx >= self.available_semesters.len() {
            self.selected_semester_idx = self.available_semesters.len() - 1;
        } else if self.selected_semester_idx > 0 {
            self.selected_semester_idx -= 1;
        }
    }

    pub fn next_semester(&mut self) {
        if self.available_semesters.is_empty() {
            self.selected_semester_idx = 0;
            return;
        }
        if self.selected_semester_idx + 1 < self.available_semesters.len() {
            self.selected_semester_idx += 1;
        } else if self.selected_semester_idx >= self.available_semesters.len() {
            self.selected_semester_idx = self.available_semesters.len() - 1;
        }
    }

    pub fn set_semesters(&mut self, sems: Vec<String>) {
        self.available_semesters = sems;
        if self.available_semesters.is_empty() {
            self.selected_semester_idx = 0;
        } else if self.selected_semester_idx >= self.available_semesters.len() {
            self.selected_semester_idx = self.available_semesters.len() - 1;
        }
    }

    pub fn select_semester(&mut self, sem: &str) -> bool {
        if let Some(idx) = self.available_semesters.iter().position(|s| s == sem) {
            self.selected_semester_idx = idx;
            true
        } else {
            false
        }
    }

    pub fn new(cache: &LocalCache) -> Self {
        let mut model = Self::default();
        if !cache.available_semesters.is_empty() {
            model.set_semesters(cache.available_semesters.clone());
            if let Some(init_sem) = cache.initial_semester() {
                model.select_semester(&init_sem);
            }
        }
        model.select_current_or_upcoming(cache);
        model.cursor_initialized = true;
        model
    }

    pub fn ensure_cursor_initialized(&mut self, cache: &LocalCache) {
        if self.available_semesters.is_empty() && !cache.available_semesters.is_empty() {
            self.set_semesters(cache.available_semesters.clone());
        }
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
            let target_weekday = {
                const WEEKDAYS: [Weekday; 7] = [
                    Weekday::Mon,
                    Weekday::Tue,
                    Weekday::Wed,
                    Weekday::Thu,
                    Weekday::Fri,
                    Weekday::Sat,
                    Weekday::Sun,
                ];
                WEEKDAYS[((now_weekday.num_days_from_monday() + days_ahead as u32) % 7) as usize]
            };
            let target_day_str = weekday_to_str(target_weekday);

            let day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| active_days[b.day_idx].1 == target_day_str)
                .collect();

            if !day_blocks.is_empty() {
                let first_block = day_blocks
                    .iter()
                    .min_by_key(|b| b.start_period_idx)
                    .unwrap();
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
}

impl SubModel for ScheduleModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        self.handle_key(key, cache);
    }

    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect, cache: &LocalCache) {
        self.draw_schedule(f, area, cache);
    }
}
