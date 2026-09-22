use ratatui::Frame;
use crossterm::event::KeyEvent;
use crate::ui::app::LocalCache;

pub trait SubModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache);
    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect, cache: &LocalCache);
}
