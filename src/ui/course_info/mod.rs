mod render;
#[cfg(test)]
mod tests;

use crate::api::models::Course;
#[cfg(test)]
use crate::api::models::{CourseStudent, CourseSyllabus};
use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::{layout::Rect, Frame};

#[derive(Default, Clone, Debug, PartialEq)]
pub struct CourseInfoModel {
    pub course: Course,
    pub active_tab: usize,
    pub scroll: usize,
}

impl CourseInfoModel {
    pub fn new(course: Course) -> Self {
        Self {
            course,
            active_tab: 0,
            scroll: 0,
        }
    }

    #[allow(dead_code)]
    pub fn set_course(&mut self, course: Course) {
        self.course = course;
        self.active_tab = 0;
        self.scroll = 0;
    }

    pub fn update(&mut self, key: KeyEvent, _cache: &LocalCache) {
        match key.code {
            KeyCode::Tab | KeyCode::BackTab => {
                self.active_tab = (self.active_tab + 1) % 2;
                self.scroll = 0;
            }
            KeyCode::PageUp => {
                self.scroll = self.scroll.saturating_sub(10);
            }
            KeyCode::PageDown => {
                self.scroll = self.scroll.saturating_add(10);
            }
            KeyCode::Home => {
                self.scroll = 0;
            }
            KeyCode::Up | KeyCode::Char('k' | 'K' | 'w' | 'W') => {
                self.scroll = self.scroll.saturating_sub(1);
            }
            KeyCode::Down | KeyCode::Char('j' | 'J' | 's' | 'S') => {
                self.scroll = self.scroll.saturating_add(1);
            }
            _ => {}
        }
    }

    pub fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        let syls = cache.syllabuses.get(&self.course.id);
        let students = cache.course_students.get(&self.course.id);
        let fetch_err = cache.student_fetch_errors.get(&self.course.id);
        render::draw_course_info(
            f,
            area,
            &self.course,
            syls,
            students,
            fetch_err,
            self.active_tab,
            self.scroll,
        );
    }

    #[cfg(test)]
    pub fn draw_raw(
        f: &mut Frame,
        area: Rect,
        course: &Course,
        syllabuses: Option<&Vec<CourseSyllabus>>,
        students: Option<&Vec<CourseStudent>>,
        active_tab: usize,
        scroll: usize,
    ) {
        render::draw_course_info(f, area, course, syllabuses, students, None, active_tab, scroll);
    }
}

impl SubModel for CourseInfoModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        self.update(key, cache);
    }

    fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        self.draw(f, area, cache);
    }
}
