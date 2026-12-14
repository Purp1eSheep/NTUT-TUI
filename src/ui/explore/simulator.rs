use crate::api::models::Course;
use crate::ui::schedule::period_includes;
use crossterm::event::{KeyCode, KeyEvent};
use std::collections::HashSet;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ConflictInfo {
    pub course_a_id: String,
    pub course_a_name: String,
    pub course_b_id: String,
    pub course_b_name: String,
    pub day: String,
    pub period: String,
    pub is_with_enrolled: bool,
}

#[derive(Debug, Clone, Default)]
pub struct SimulatorState {
    pub selected_index: usize,
}

impl SimulatorState {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn handle_key(&mut self, key: KeyEvent, planned: &mut Vec<Course>) -> Option<Course> {
        let unique_planned = get_unique_courses(planned);
        if unique_planned.is_empty() {
            self.selected_index = 0;
            return None;
        }
        self.selected_index = self.selected_index.min(unique_planned.len() - 1);

        match key.code {
            KeyCode::Up | KeyCode::Char('k') => {
                if self.selected_index > 0 {
                    self.selected_index -= 1;
                }
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if self.selected_index + 1 < unique_planned.len() {
                    self.selected_index += 1;
                }
            }
            KeyCode::Char('d') | KeyCode::Char('D') | KeyCode::Delete | KeyCode::Backspace => {
                if let Some(target) = unique_planned.get(self.selected_index) {
                    let target_key = course_dedup_key(target).to_string();
                    planned.retain(|c| course_dedup_key(c) != target_key);
                    let new_len = get_unique_courses(planned).len();
                    if self.selected_index >= new_len {
                        self.selected_index = new_len.saturating_sub(1);
                    }
                }
            }
            KeyCode::Char('c') | KeyCode::Char('C') => {
                planned.clear();
                self.selected_index = 0;
            }
            KeyCode::Enter => {
                return unique_planned.get(self.selected_index).cloned();
            }
            _ => {}
        }
        None
    }
}

pub(crate) fn course_dedup_key(c: &Course) -> &str {
    if c.id.is_empty() { &c.name } else { &c.id }
}

pub fn get_unique_courses(courses: &[Course]) -> Vec<Course> {
    let mut seen = HashSet::new();
    let mut result = Vec::new();
    for c in courses {
        let key = course_dedup_key(c).to_string();
        if seen.insert(key) {
            result.push(c.clone());
        }
    }
    result
}

pub fn calculate_unique_credits(courses: &[Course]) -> f64 {
    get_unique_courses(courses)
        .iter()
        .filter_map(|c| c.credit.parse::<f64>().ok())
        .sum()
}

pub fn calculate_combined_credits(enrolled: &[Course], planned: &[Course]) -> f64 {
    let mut seen = HashSet::new();
    enrolled
        .iter()
        .chain(planned.iter())
        .filter(|c| seen.insert(course_dedup_key(c).to_string()))
        .filter_map(|c| c.credit.parse::<f64>().ok())
        .sum()
}

pub fn check_conflicts(enrolled: &[Course], planned: &[Course]) -> Vec<ConflictInfo> {
    let mut conflicts = Vec::new();
    let all_periods = [
        "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D",
    ];

    // 1. Conflicts between enrolled and planned
    for p in planned {
        if p.day == "未排定" || p.day.is_empty() {
            continue;
        }
        for e in enrolled {
            if e.day == p.day && course_dedup_key(e) != course_dedup_key(p) {
                for &slot in &all_periods {
                    if period_includes(&e.period, slot) && period_includes(&p.period, slot) {
                        conflicts.push(ConflictInfo {
                            course_a_id: e.id.clone(),
                            course_a_name: e.name.clone(),
                            course_b_id: p.id.clone(),
                            course_b_name: p.name.clone(),
                            day: e.day.clone(),
                            period: slot.to_string(),
                            is_with_enrolled: true,
                        });
                    }
                }
            }
        }
    }

    // 2. Conflicts between different planned courses
    for i in 0..planned.len() {
        for j in (i + 1)..planned.len() {
            let p1 = &planned[i];
            let p2 = &planned[j];
            if course_dedup_key(p1) != course_dedup_key(p2)
                && p1.day == p2.day
                && p1.day != "未排定"
                && !p1.day.is_empty()
            {
                for &slot in &all_periods {
                    if period_includes(&p1.period, slot) && period_includes(&p2.period, slot) {
                        conflicts.push(ConflictInfo {
                            course_a_id: p1.id.clone(),
                            course_a_name: p1.name.clone(),
                            course_b_id: p2.id.clone(),
                            course_b_name: p2.name.clone(),
                            day: p1.day.clone(),
                            period: slot.to_string(),
                            is_with_enrolled: false,
                        });
                    }
                }
            }
        }
    }

    conflicts
}
