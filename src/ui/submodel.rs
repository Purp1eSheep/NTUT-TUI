use crate::ui::app::LocalCache;
use crossterm::event::KeyEvent;
use ratatui::Frame;

pub trait SubModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache);
    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect, cache: &LocalCache);
}
