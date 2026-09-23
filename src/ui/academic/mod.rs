use crate::ui::app::LocalCache;
use crate::ui::grades::calculate_schedule_credits;
use crate::ui::submodel::SubModel;
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::layout::Rect;
use ratatui::Frame;

mod render;
#[cfg(test)]
mod tests;

#[derive(Default)]
pub struct AcademicModel {
    pub selected_index: usize,
    pub scroll: usize,
}

impl AcademicModel {
    #[allow(dead_code)]
    pub fn new() -> Self {
        Self::default()
    }

    pub fn row_count(cache: &LocalCache) -> usize {
        let has_preview = if calculate_schedule_credits(&cache.schedule).total > 0.0 {
            1
        } else {
            0
        };
        cache.grades.len().max(
            cache
                .student_info
                .as_ref()
                .map(|i| i.ranks.len().max(i.gpas.len()))
                .unwrap_or(0),
        ) + has_preview
    }

    pub fn select_next(&mut self, total: usize) {
        if total > 0 && self.selected_index + 1 < total {
            self.selected_index += 1;
        }
    }

    pub fn select_prev(&mut self, total: usize) {
        if total > 0 && self.selected_index > 0 {
            self.selected_index -= 1;
        }
    }

    pub fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        let total = Self::row_count(cache);
        match key.code {
            KeyCode::Down
            | KeyCode::Char('j')
            | KeyCode::Char('J')
            | KeyCode::Char('s')
            | KeyCode::Char('S') => self.select_next(total),
            KeyCode::Up
            | KeyCode::Char('k')
            | KeyCode::Char('K')
            | KeyCode::Char('w')
            | KeyCode::Char('W') => self.select_prev(total),
            _ => {}
        }
    }

    #[allow(dead_code)]
    pub fn match_semester(grade_sem: &str, rank_sem: &str) -> bool {
        match_semester(grade_sem, rank_sem)
    }

    pub fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        self.draw_academic(f, area, cache);
    }
}

/// Match a semester label from grades (e.g. "114 學年度 第 2 學期") to a
/// rank/gpa semester label (e.g. "114 - 2 2026 - Spring") by year+semester number.
pub fn match_semester(grade_sem: &str, rank_sem: &str) -> bool {
    // Extract first number sequence from each
    let nums = |s: &str| -> Vec<u32> {
        s.split(|c: char| !c.is_ascii_digit())
            .filter_map(|t| t.parse().ok())
            .collect()
    };
    let g = nums(grade_sem);
    let r = nums(rank_sem);
    // Match on year (e.g. 114) and semester (e.g. 2)
    g.len() >= 2 && r.len() >= 2 && g[0] == r[0] && g[1] == r[1]
}

impl SubModel for AcademicModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        self.update(key, cache);
    }

    fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        self.draw(f, area, cache);
    }
}
