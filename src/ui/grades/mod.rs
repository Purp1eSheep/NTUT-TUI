mod render;
pub mod summary;
#[cfg(test)]
mod tests;

pub use summary::{
    CategorizedCredits, calculate_categorized_credits, calculate_overall_categorized_credits,
    calculate_overall_summary, calculate_schedule_credits, calculate_semester_summary,
};

use crate::api::models::Grade;
use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Frame;
use ratatui::layout::Rect;

#[cfg(test)]
#[derive(Clone, Debug, PartialEq)]
pub struct SelectableGradeItem {
    pub semester_idx: usize,
    pub grade_idx: usize,
    pub semester_title: String,
    pub grade: Grade,
}

#[derive(Default)]
pub struct GradesModel {
    pub selected_index: usize,
    pub scroll: usize,
}

impl GradesModel {
    pub fn total_grades(cache: &LocalCache) -> usize {
        cache.grades.iter().map(|s| s.grades.len()).sum()
    }

    #[cfg(test)]
    pub fn get_flattened_items(cache: &LocalCache) -> Vec<SelectableGradeItem> {
        let mut items = Vec::new();
        for (s_idx, s) in cache.grades.iter().enumerate() {
            for (g_idx, g) in s.grades.iter().enumerate() {
                items.push(SelectableGradeItem {
                    semester_idx: s_idx,
                    grade_idx: g_idx,
                    semester_title: s.semester.clone(),
                    grade: g.clone(),
                });
            }
        }
        items
    }

    pub fn select_previous(&mut self, total_items: usize) {
        if total_items == 0 {
            self.selected_index = 0;
            return;
        }
        if self.selected_index > 0 {
            self.selected_index -= 1;
        }
    }

    pub fn select_next(&mut self, total_items: usize) {
        if total_items == 0 {
            self.selected_index = 0;
            return;
        }
        if self.selected_index + 1 < total_items {
            self.selected_index += 1;
        }
    }

    pub fn update_scroll(&mut self, visible_lines: usize, item_row_indices: &[usize]) {
        if item_row_indices.is_empty() || visible_lines == 0 {
            self.scroll = 0;
            return;
        }

        let current_target = self
            .selected_index
            .min(item_row_indices.len().saturating_sub(1));
        let selected_row = item_row_indices[current_target];

        // Ensure selected row is within visible range [scroll, scroll + visible_lines)
        if selected_row < self.scroll {
            self.scroll = selected_row;
        } else if selected_row >= self.scroll + visible_lines {
            self.scroll = selected_row.saturating_sub(visible_lines.saturating_sub(1));
        }
    }

    pub fn get_selected_grade<'a>(&self, cache: &'a LocalCache) -> Option<&'a Grade> {
        let mut idx = 0;
        for s in &cache.grades {
            for g in &s.grades {
                if idx == self.selected_index {
                    return Some(g);
                }
                idx += 1;
            }
        }
        None
    }

    pub fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        let total_items = Self::total_grades(cache);

        match key.code {
            KeyCode::Down
            | KeyCode::Char('j')
            | KeyCode::Char('J')
            | KeyCode::Char('s')
            | KeyCode::Char('S') => {
                self.select_next(total_items);
            }
            KeyCode::Up
            | KeyCode::Char('k')
            | KeyCode::Char('K')
            | KeyCode::Char('w')
            | KeyCode::Char('W') => {
                self.select_previous(total_items);
            }
            KeyCode::PageDown => {
                if total_items > 0 {
                    self.selected_index = (self.selected_index + 10).min(total_items - 1);
                }
            }
            KeyCode::PageUp => {
                self.selected_index = self.selected_index.saturating_sub(10);
            }
            KeyCode::Home | KeyCode::Char('g') => {
                self.selected_index = 0;
            }
            KeyCode::End | KeyCode::Char('G') if total_items > 0 => {
                self.selected_index = total_items - 1;
            }
            _ => {}
        }
    }

    pub fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        self.draw_grades(f, area, cache);
    }
}

impl SubModel for GradesModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        self.update(key, cache);
    }

    fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        self.draw(f, area, cache);
    }
}
