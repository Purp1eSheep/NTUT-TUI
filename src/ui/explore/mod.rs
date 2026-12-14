use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Frame;

use crate::api::models::{CampusCourse, Course, WithdrawalStatItem};
use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;

pub mod render;
pub mod search;
pub mod simulator;
pub mod withdrawal;

#[cfg(test)]
mod tests;

use search::CourseSearchState;
use simulator::SimulatorState;
use withdrawal::WithdrawalState;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ExploreSubTab {
    #[default]
    Search,
    Simulator,
    Withdrawal,
}

impl ExploreSubTab {
    pub fn next(self) -> Self {
        match self {
            ExploreSubTab::Search => ExploreSubTab::Simulator,
            ExploreSubTab::Simulator => ExploreSubTab::Withdrawal,
            ExploreSubTab::Withdrawal => ExploreSubTab::Search,
        }
    }

    pub fn prev(self) -> Self {
        match self {
            ExploreSubTab::Search => ExploreSubTab::Withdrawal,
            ExploreSubTab::Simulator => ExploreSubTab::Search,
            ExploreSubTab::Withdrawal => ExploreSubTab::Simulator,
        }
    }
}

pub struct ExploreModel {
    pub active_subtab: ExploreSubTab,
    pub search_state: CourseSearchState,
    pub simulator_state: SimulatorState,
    pub withdrawal_state: WithdrawalState,
    pub planned_courses: Vec<Course>,
    pub pending_detail_course: Option<Course>,
    pub planned_changed: bool,
}

impl Default for ExploreModel {
    fn default() -> Self {
        Self {
            active_subtab: ExploreSubTab::Search,
            search_state: CourseSearchState::new(),
            simulator_state: SimulatorState::new(),
            withdrawal_state: WithdrawalState::new(),
            planned_courses: Vec::new(),
            pending_detail_course: None,
            planned_changed: false,
        }
    }
}

impl ExploreModel {
    pub fn new(cache: &LocalCache) -> Self {
        let mut model = Self {
            planned_courses: cache.planned_courses.clone(),
            ..Self::default()
        };
        if !cache.campus_courses.is_empty() {
            model.search_state.set_courses(cache.campus_courses.clone());
        }
        if !cache.withdrawal_stats.is_empty() {
            model
                .withdrawal_state
                .set_stats(cache.withdrawal_stats.clone());
        }
        model
    }

    pub fn is_editing(&self) -> bool {
        match self.active_subtab {
            ExploreSubTab::Search => self.search_state.is_editing_query,
            ExploreSubTab::Withdrawal => self.withdrawal_state.is_editing_query,
            ExploreSubTab::Simulator => false,
        }
    }

    pub fn set_campus_courses(&mut self, courses: Vec<CampusCourse>) {
        self.search_state.set_courses(courses);
    }

    pub fn set_withdrawal_stats(&mut self, stats: Vec<WithdrawalStatItem>) {
        self.withdrawal_state.set_stats(stats);
    }
}

impl SubModel for ExploreModel {
    fn update(&mut self, key: KeyEvent, _cache: &LocalCache) {
        let is_editing = self.is_editing();

        // Subtab switching when not in text input mode
        if !is_editing {
            match key.code {
                KeyCode::Char(']') | KeyCode::Right => {
                    self.active_subtab = self.active_subtab.next();
                    return;
                }
                KeyCode::Char('[') | KeyCode::Left => {
                    self.active_subtab = self.active_subtab.prev();
                    return;
                }
                _ => {}
            }
        }

        let before_count = self.planned_courses.len();

        match self.active_subtab {
            ExploreSubTab::Search => {
                if let Some(campus_course) =
                    self.search_state.handle_key(key, &mut self.planned_courses)
                {
                    self.pending_detail_course = Some(Course {
                        day: "".to_string(),
                        period: "".to_string(),
                        name: campus_course.name.zh.clone(),
                        instructor: campus_course.teachers_string(),
                        location: campus_course.classrooms_string(),
                        id: campus_course.id.clone(),
                        credit: campus_course.credit.clone(),
                        course_type: campus_course.course_type.clone(),
                    });
                }
            }
            ExploreSubTab::Simulator => {
                if let Some(course) = self
                    .simulator_state
                    .handle_key(key, &mut self.planned_courses)
                {
                    self.pending_detail_course = Some(course);
                }
            }
            ExploreSubTab::Withdrawal => {
                self.withdrawal_state.handle_key(key);
            }
        }

        if self.planned_courses.len() != before_count {
            self.planned_changed = true;
        }
    }

    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect, cache: &LocalCache) {
        render::draw_explore(f, area, self, &cache.schedule, cache.language);
    }
}
