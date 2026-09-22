use crate::api::models::Course;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Paragraph},
};

pub struct CourseInfoModel;

impl CourseInfoModel {
    pub fn draw(f: &mut Frame, area: ratatui::layout::Rect, course: &Course) {
        let block = Block::default()
            .borders(Borders::ALL)
            .title(" Course Details ");
        let inner_area = block.inner(area);
        f.render_widget(block, area);

        let details = vec![
            Line::from(vec![
                Span::styled("Name: ", Style::default().add_modifier(Modifier::BOLD)),
                Span::raw(&course.name),
            ]),
            Line::from(vec![
                Span::styled(
                    "Instructor: ",
                    Style::default().add_modifier(Modifier::BOLD),
                ),
                Span::raw(&course.instructor),
            ]),
            Line::from(vec![
                Span::styled("Time: ", Style::default().add_modifier(Modifier::BOLD)),
                Span::raw(format!("{} {}", course.day, course.period)),
            ]),
            Line::from(vec![
                Span::styled("Location: ", Style::default().add_modifier(Modifier::BOLD)),
                Span::raw(&course.location),
            ]),
            Line::from(""),
            Line::from(Span::styled(
                "Press [Esc] to return to Schedule",
                Style::default().fg(Color::Cyan),
            )),
        ];

        let layout = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Min(0)])
            .margin(2)
            .split(inner_area);

        f.render_widget(Paragraph::new(details), layout[0]);
    }
}
