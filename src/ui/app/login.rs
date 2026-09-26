use crossterm::event::{KeyCode, KeyEvent};
use ratatui::{
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Clear, Paragraph},
    Frame,
};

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

#[derive(Default, Clone, Debug, PartialEq)]
pub struct LoginModel {
    pub student_id: String,
    pub password: String,
    pub focus_pass: bool,
    pub is_open: bool,
    pub error: Option<String>,
}

#[derive(Debug, PartialEq)]
pub enum LoginAction {
    None,
    Submit { student_id: String, password: String },
    Close,
}

impl LoginModel {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set_credentials(&mut self, student_id: String, password: String) {
        self.student_id = student_id;
        self.password = password;
    }

    pub fn open(&mut self) {
        self.is_open = true;
        self.error = None;
        if !self.student_id.is_empty() {
            self.focus_pass = true;
        }
    }

    pub fn close(&mut self) {
        self.is_open = false;
        self.error = None;
    }

    pub fn clear_error(&mut self) {
        self.error = None;
    }

    pub fn handle_key(&mut self, key: KeyEvent) -> LoginAction {
        match key.code {
            KeyCode::Esc => {
                self.close();
                LoginAction::Close
            }
            KeyCode::Enter => {
                if !self.focus_pass {
                    self.focus_pass = true;
                    LoginAction::None
                } else {
                    LoginAction::Submit {
                        student_id: self.student_id.clone(),
                        password: self.password.clone(),
                    }
                }
            }
            KeyCode::Backspace => {
                self.error = None;
                if self.focus_pass {
                    if self.password.is_empty() {
                        self.focus_pass = false;
                    } else {
                        self.password.pop();
                    }
                } else {
                    self.student_id.pop();
                }
                LoginAction::None
            }
            KeyCode::Char(c) => {
                self.error = None;
                if self.focus_pass {
                    self.password.push(c);
                } else {
                    self.student_id.push(c);
                }
                LoginAction::None
            }
            _ => LoginAction::None,
        }
    }

    pub fn draw(&self, f: &mut Frame) {
        let modal_height = if self.error.is_some() { 8 } else { 5 };
        let area = centered_rect(50, modal_height, f.area());
        f.render_widget(Clear, area);

        let id_prefix = if !self.focus_pass { "> " } else { "  " };
        let pass_prefix = if self.focus_pass { "> " } else { "  " };

        let id_display = format!("{:<15}", self.student_id);
        let pass_hidden = "*".repeat(self.password.len());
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

        if let Some(err) = &self.error {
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
}
