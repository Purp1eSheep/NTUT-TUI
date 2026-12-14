use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Clear, Paragraph},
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
    Submit {
        student_id: String,
        password: String,
    },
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
            KeyCode::Tab | KeyCode::BackTab => {
                self.focus_pass = !self.focus_pass;
                LoginAction::None
            }
            KeyCode::Up => {
                self.focus_pass = false;
                LoginAction::None
            }
            KeyCode::Down => {
                self.focus_pass = true;
                LoginAction::None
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
            KeyCode::Char(c)
                if !key
                    .modifiers
                    .intersects(KeyModifiers::CONTROL | KeyModifiers::ALT) =>
            {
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
        let pass_hidden = "*".repeat(self.password.chars().count());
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

#[cfg(test)]
mod tests {
    use super::*;
    use ratatui::Terminal;
    use ratatui::backend::TestBackend;

    fn key(code: KeyCode) -> KeyEvent {
        KeyEvent::new(code, KeyModifiers::NONE)
    }

    #[test]
    fn test_login_navigation_utf8_masking_and_ctrl_rejection() {
        let mut model = LoginModel::new();
        model.open();
        assert!(!model.focus_pass);

        // Tab & Up/Down switch focus between ID and PW
        assert_eq!(model.handle_key(key(KeyCode::Tab)), LoginAction::None);
        assert!(model.focus_pass);
        assert_eq!(model.handle_key(key(KeyCode::Up)), LoginAction::None);
        assert!(!model.focus_pass);
        assert_eq!(model.handle_key(key(KeyCode::Down)), LoginAction::None);
        assert!(model.focus_pass);

        // Ctrl+char is ignored
        model.handle_key(KeyEvent::new(KeyCode::Char('u'), KeyModifiers::CONTROL));
        assert!(model.password.is_empty());

        // UTF-8 password masking counts chars, not bytes
        model.handle_key(key(KeyCode::Char('密')));
        model.handle_key(key(KeyCode::Char('碼')));
        assert_eq!(model.password, "密碼");

        let backend = TestBackend::new(80, 24);
        let mut terminal = Terminal::new(backend).unwrap();
        terminal.draw(|f| model.draw(f)).unwrap();

        let buf = terminal.backend().buffer();
        let rendered: String = buf.content().iter().map(|c| c.symbol()).collect();
        assert!(rendered.contains("PW: [** "));
        assert!(!rendered.contains("******"));
        for cell in buf.content() {
            assert_ne!(cell.fg, Color::DarkGray);
            assert_ne!(cell.bg, Color::DarkGray);
        }

        // Enter on PW submits, Esc closes
        assert_eq!(
            model.handle_key(key(KeyCode::Enter)),
            LoginAction::Submit {
                student_id: String::new(),
                password: "密碼".to_string(),
            }
        );
        assert_eq!(model.handle_key(key(KeyCode::Esc)), LoginAction::Close);
        assert!(!model.is_open);
    }
}
