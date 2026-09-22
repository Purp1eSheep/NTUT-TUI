use ratatui::{Frame, widgets::Paragraph};

pub struct SettingsModel;

impl SettingsModel {
    pub fn draw(f: &mut Frame, area: ratatui::layout::Rect) {
        let body_content =
            " Settings\n\n Press 'd' to delete all local cache and credentials.".to_string();
        f.render_widget(Paragraph::new(body_content), area);
    }
}
