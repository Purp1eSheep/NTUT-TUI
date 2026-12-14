use crate::api::models::Course;
use crossterm::event::{KeyCode, KeyEvent, KeyEventKind, KeyEventState, KeyModifiers};

mod nav;
mod render;
mod state;

pub(crate) fn make_key(code: KeyCode) -> KeyEvent {
    KeyEvent {
        code,
        modifiers: KeyModifiers::empty(),
        kind: KeyEventKind::Press,
        state: KeyEventState::empty(),
    }
}

pub(crate) fn sample_course(day: &str, period: &str, name: &str) -> Course {
    Course {
        day: day.to_string(),
        period: period.to_string(),
        name: name.to_string(),
        instructor: "教師".to_string(),
        location: "教室".to_string(),
        id: "123456".to_string(),
        credit: "3.0".to_string(),
        course_type: "▲".to_string(),
    }
}
