use crossterm::event::{KeyCode, KeyEvent};
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Clear, Paragraph},
};

use super::App;

pub fn centered_rect(width: u16, height: u16, r: Rect) -> Rect {
    let popup_layout = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(r.height.saturating_sub(height) / 2),
            Constraint::Length(height),
            Constraint::Min(0),
        ])
        .split(r);

    Layout::default()
        .direction(Direction::Horizontal)
        .constraints([
            Constraint::Length(r.width.saturating_sub(width) / 2),
            Constraint::Length(width),
            Constraint::Min(0),
        ])
        .split(popup_layout[1])[1]
}

pub fn draw_login_modal(app: &App, f: &mut Frame) {
    let modal_height = if app.login_error.is_some() { 8 } else { 5 };
    let area = centered_rect(50, modal_height, f.area());
    f.render_widget(Clear, area);

    let id_prefix = if !app.focus_pass { "> " } else { "  " };
    let pass_prefix = if app.focus_pass { "> " } else { "  " };

    let id_display = format!("{:<15}", app.student_id);
    let pass_hidden = "*".repeat(app.password.len());
    let pass_display = format!("{:<15}", pass_hidden);

    let mut text = vec![
        Line::from(Span::styled(
            "NTUT LOGIN",
            Style::default().add_modifier(Modifier::BOLD),
        )),
        Line::from(""),
        Line::from(format!("{}ID: [{}]", id_prefix, id_display)),
        Line::from(format!("{}PW: [{}]", pass_prefix, pass_display)),
    ];

    if let Some(err) = &app.login_error {
        text.push(Line::from(""));
        text.push(Line::from(Span::styled(
            err.clone(),
            Style::default().fg(Color::Red),
        )));
    }

    f.render_widget(
        Paragraph::new(text)
            .alignment(ratatui::layout::Alignment::Center)
            .wrap(ratatui::widgets::Wrap { trim: true }),
        area,
    );
}

pub fn handle_login_key(app: &mut App, key: KeyEvent) {
    match key.code {
        KeyCode::Enter => {
            if !app.focus_pass {
                app.focus_pass = true;
            } else {
                app.status_msg = "Logging in...".to_string();
                app.trigger_login();
            }
        }
        KeyCode::Backspace => {
            app.login_error = None;
            if app.focus_pass {
                if app.password.is_empty() {
                    app.focus_pass = false;
                } else {
                    app.password.pop();
                }
            } else {
                app.student_id.pop();
            }
        }
        KeyCode::Char(c) => {
            app.login_error = None;
            if app.focus_pass {
                app.password.push(c);
            } else {
                app.student_id.push(c);
            }
        }
        _ => {}
    }
}

impl App {
    pub fn draw_login_modal(&self, f: &mut Frame) {
        draw_login_modal(self, f);
    }

    pub fn handle_login_key(&mut self, key: KeyEvent) {
        handle_login_key(self, key);
    }
}
