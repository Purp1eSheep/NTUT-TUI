pub mod classify;
pub mod grades;
pub mod istudy;
pub mod past_schedule;
pub mod schedule;
pub mod sso;
pub mod student_info;

#[cfg(test)]
mod tests;

pub use classify::{classify_course_category, classify_course_category_with_dept};
pub use grades::parse_grades_html;
pub use istudy::{parse_istudy_courses, parse_istudy_students};
pub use past_schedule::parse_past_schedule_html;
pub use schedule::{parse_schedule_html, parse_schedule_semester, parse_semester_list};
pub use sso::parse_sso_html;
pub use student_info::parse_student_info_html;
