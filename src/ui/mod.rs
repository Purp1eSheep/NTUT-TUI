use ratatui::style::{Color, Modifier, Style};

pub mod academic;
pub mod app;
pub mod calendar;
pub mod course_info;
pub mod grades;
pub mod schedule;
pub mod settings;

pub use app::App;
pub mod explore;
pub mod submodel;

#[inline]
pub(crate) fn bold(fg: Color) -> Style {
    Style::default().fg(fg).add_modifier(Modifier::BOLD)
}
