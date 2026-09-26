use super::{ScheduleModel, ScheduledBlock};
use crate::api::models::Course;
use crate::ui::app::LocalCache;
use crossterm::event::{KeyCode, KeyEvent};

impl ScheduleModel {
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

    /// Returns the center period of the course under the cursor, or the raw cursor Y as fallback.
    pub(super) fn cursor_center(&self, all_blocks: &[ScheduledBlock]) -> f64 {
        all_blocks
            .iter()
            .find(|b| {
                b.day_idx == self.cursor.0
                    && self.cursor.1 >= b.start_period_idx
                    && self.cursor.1 <= b.end_period_idx
            })
            .map(|b| b.center_period())
            .unwrap_or(self.cursor.1 as f64)
    }

    /// When cursor is in the unscheduled section, snap to the closest day's last block in the grid.
    pub(super) fn snap_from_unscheduled(
        &mut self,
        all_blocks: &[ScheduledBlock],
        active_days_len: usize,
    ) {
        let cur_day = self.cursor.0.min(active_days_len.saturating_sub(1));
        if let Some(b) = all_blocks
            .iter()
            .min_by_key(|b| (b.day_idx as isize - cur_day as isize).abs())
            .and_then(|closest| {
                all_blocks
                    .iter().rfind(|x| x.day_idx == closest.day_idx)
            })
        {
            self.cursor = (b.day_idx, b.start_period_idx);
        }
    }

    /// Snap cursor horizontally to the nearest course in the given day iterator direction.
    pub(super) fn snap_horizontal<I: Iterator<Item = usize>>(
        &mut self,
        days: I,
        cur_center: f64,
        all_blocks: &[ScheduledBlock],
    ) {
        for target_day in days {
            let mut day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| b.day_idx == target_day)
                .collect();
            if day_blocks.is_empty() {
                continue;
            }
            day_blocks.sort_by_key(|a| a.start_period_idx);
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

    pub(super) fn move_down(
        &mut self,
        _cache: &LocalCache,
        all_blocks: &[ScheduledBlock],
        active_periods: &[&str],
        unscheduled: &[Course],
    ) {
        if self.cursor.1 >= active_periods.len() {
            let u_idx = self.cursor.1 - active_periods.len();
            if u_idx + 1 < unscheduled.len() {
                self.cursor.1 += 1;
            } else if let Some(first) = all_blocks.first() {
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
            let day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| b.day_idx == cur_day)
                .collect();

            let next_block = day_blocks
                .iter()
                .filter(|b| b.start_period_idx > self.cursor.1)
                .min_by_key(|b| b.start_period_idx);

            if let Some(b) = next_block {
                self.cursor.1 = b.start_period_idx;
            } else {
                let next_day_block = all_blocks
                    .iter()
                    .filter(|b| b.day_idx > cur_day)
                    .min_by_key(|b| (b.day_idx, b.start_period_idx));

                if let Some(b) = next_day_block {
                    self.cursor = (b.day_idx, b.start_period_idx);
                } else if !unscheduled.is_empty() {
                    self.cursor.1 = active_periods.len();
                } else if let Some(first) = all_blocks.first() {
                    self.cursor = (first.day_idx, first.start_period_idx);
                }
            }
        }
    }

    pub(super) fn move_up(
        &mut self,
        _cache: &LocalCache,
        all_blocks: &[ScheduledBlock],
        active_periods: &[&str],
        unscheduled: &[Course],
    ) {
        if self.cursor.1 >= active_periods.len() {
            let u_idx = self.cursor.1 - active_periods.len();
            if u_idx > 0 {
                self.cursor.1 -= 1;
            } else if let Some(last) = all_blocks.last() {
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
            let day_blocks: Vec<&ScheduledBlock> = all_blocks
                .iter()
                .filter(|b| b.day_idx == cur_day)
                .collect();

            let prev_block = day_blocks
                .iter()
                .filter(|b| b.start_period_idx < self.cursor.1)
                .max_by_key(|b| b.start_period_idx);

            if let Some(b) = prev_block {
                self.cursor.1 = b.start_period_idx;
            } else {
                let prev_day_block = all_blocks
                    .iter()
                    .filter(|b| b.day_idx < cur_day)
                    .max_by_key(|b| (b.day_idx, b.start_period_idx));

                if let Some(b) = prev_day_block {
                    self.cursor = (b.day_idx, b.start_period_idx);
                } else if !unscheduled.is_empty() {
                    self.cursor.1 = active_periods.len() + unscheduled.len() - 1;
                } else if let Some(last) = all_blocks.last() {
                    self.cursor = (last.day_idx, last.start_period_idx);
                }
            }
        }
    }

    pub(super) fn move_left(
        &mut self,
        _cache: &LocalCache,
        all_blocks: &[ScheduledBlock],
        active_periods: &[&str],
        active_days_len: usize,
    ) {
        if all_blocks.is_empty() {
            return;
        }
        if self.cursor.1 >= active_periods.len() {
            self.snap_from_unscheduled(all_blocks, active_days_len);
            return;
        }
        let cur_center = self.cursor_center(all_blocks);
        self.snap_horizontal((0..self.cursor.0).rev(), cur_center, all_blocks);
    }

    pub(super) fn move_right(
        &mut self,
        _cache: &LocalCache,
        all_blocks: &[ScheduledBlock],
        active_periods: &[&str],
        active_days_len: usize,
    ) {
        if all_blocks.is_empty() {
            return;
        }
        if self.cursor.1 >= active_periods.len() {
            self.snap_from_unscheduled(all_blocks, active_days_len);
            return;
        }
        let cur_center = self.cursor_center(all_blocks);
        self.snap_horizontal((self.cursor.0 + 1)..active_days_len, cur_center, all_blocks);
    }

    pub(super) fn handle_key(&mut self, key: KeyEvent, cache: &LocalCache) {
        let code = match key.code {
            KeyCode::Char(c) => KeyCode::Char(c.to_ascii_lowercase()),
            other => other,
        };
        match code {
            KeyCode::Char('[') | KeyCode::Char('<') => {
                self.prev_semester();
                return;
            }
            KeyCode::Char(']') | KeyCode::Char('>') => {
                self.next_semester();
                return;
            }
            _ => {}
        }

        if cache.schedule.is_empty() {
            return;
        }

        self.ensure_valid_cursor(cache);
        let (active_days, active_periods) = Self::get_grid_dims(cache);
        let all_blocks = Self::get_scheduled_blocks(cache);
        let unscheduled = Self::get_unscheduled_courses(cache);

        match code {
            KeyCode::Down | KeyCode::Char('j') | KeyCode::Char('s') => {
                self.move_down(cache, &all_blocks, &active_periods, &unscheduled);
            }
            KeyCode::Up | KeyCode::Char('k') | KeyCode::Char('w') => {
                self.move_up(cache, &all_blocks, &active_periods, &unscheduled);
            }
            KeyCode::Left | KeyCode::Char('h') | KeyCode::Char('a') => {
                self.move_left(cache, &all_blocks, &active_periods, active_days.len());
            }
            KeyCode::Right | KeyCode::Char('l') | KeyCode::Char('d') => {
                self.move_right(cache, &all_blocks, &active_periods, active_days.len());
            }
            _ => {}
        }
    }
}
