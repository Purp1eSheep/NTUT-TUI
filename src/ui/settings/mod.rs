use crossterm::event::{KeyCode, KeyEvent};
use ratatui::Frame;
use ratatui::layout::Rect;
use serde::{Deserialize, Serialize};

use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;

mod render;
#[cfg(test)]
mod tests;

pub use render::draw_settings;

/// Supported interface display languages.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum Language {
    #[default]
    #[serde(rename = "zh-TW")]
    ZhTw,
    #[serde(rename = "en-US")]
    EnUs,
}

impl Language {
    #[allow(dead_code)]
    pub const ALL: [Language; 2] = [Language::ZhTw, Language::EnUs];

    /// Returns the standard IETF BCP 47 language tag.
    pub fn code(&self) -> &'static str {
        match self {
            Language::ZhTw => "zh-TW",
            Language::EnUs => "en-US",
        }
    }

    /// Returns the detailed display name with bilingual explanation.
    #[allow(dead_code)]
    pub fn display_name(&self) -> &'static str {
        match self {
            Language::ZhTw => "繁體中文 (Traditional Chinese)",
            Language::EnUs => "English (英文)",
        }
    }

    /// Returns the short label for UI display.
    pub fn short_name(&self) -> &'static str {
        match self {
            Language::ZhTw => "繁體中文",
            Language::EnUs => "English",
        }
    }

    /// Cycles to the next language.
    pub fn next(&self) -> Self {
        match self {
            Language::ZhTw => Language::EnUs,
            Language::EnUs => Language::ZhTw,
        }
    }

    /// Cycles to the previous language.
    #[allow(dead_code)]
    pub fn prev(&self) -> Self {
        match self {
            Language::ZhTw => Language::EnUs,
            Language::EnUs => Language::ZhTw,
        }
    }

    /// Parses language code string, defaulting to `ZhTw` on unknown values.
    pub fn from_code(s: &str) -> Self {
        match s.trim().to_lowercase().as_str() {
            "en" | "en-us" | "en_us" | "english" => Language::EnUs,
            _ => Language::ZhTw,
        }
    }
}

/// Available items in the settings menu.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum SettingItem {
    #[default]
    Language,
    ClearData,
}

impl SettingItem {
    #[allow(dead_code)]
    pub const ALL: [SettingItem; 2] = [SettingItem::Language, SettingItem::ClearData];

    pub fn next(&self) -> Self {
        match self {
            SettingItem::Language => SettingItem::ClearData,
            SettingItem::ClearData => SettingItem::Language,
        }
    }

    pub fn prev(&self) -> Self {
        match self {
            SettingItem::Language => SettingItem::ClearData,
            SettingItem::ClearData => SettingItem::Language,
        }
    }
}

/// Action resulting from user input in the settings view.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SettingsAction {
    None,
    LanguageChanged(Language),
    ClearData,
}

/// Ratatui SubModel managing application settings and preferences.
#[derive(Clone, Debug, PartialEq)]
pub struct SettingsModel {
    pub language: Language,
    pub selected: SettingItem,
    pub confirm_clear: bool,
    pub account_id: Option<String>,
}

impl SettingsModel {
    /// Creates a new `SettingsModel` with the specified language.
    pub fn new(language: Language) -> Self {
        Self {
            language,
            selected: SettingItem::Language,
            confirm_clear: false,
            account_id: None,
        }
    }

    /// Cancels any pending clear-data confirmation prompt.
    pub fn cancel_confirm(&mut self) {
        self.confirm_clear = false;
    }

    /// Selects the previous setting option.
    pub fn select_prev(&mut self) {
        self.confirm_clear = false;
        self.selected = self.selected.prev();
    }

    /// Selects the next setting option.
    pub fn select_next(&mut self) {
        self.confirm_clear = false;
        self.selected = self.selected.next();
    }

    /// Toggles the current language setting.
    pub fn toggle_language(&mut self) -> SettingsAction {
        self.language = self.language.next();
        SettingsAction::LanguageChanged(self.language)
    }

    /// Handles keyboard input and returns any resulting application action.
    pub fn update(&mut self, key: KeyEvent) -> SettingsAction {
        match key.code {
            KeyCode::Up | KeyCode::Char('k' | 'K' | 'w' | 'W') => {
                self.select_prev();
                SettingsAction::None
            }
            KeyCode::Down | KeyCode::Char('j' | 'J' | 's' | 'S') => {
                self.select_next();
                SettingsAction::None
            }
            KeyCode::Left | KeyCode::Right | KeyCode::Char('h' | 'H' | 'l' | 'L' | ' ')
                if self.selected == SettingItem::Language =>
            {
                self.toggle_language()
            }
            KeyCode::Enter => match self.selected {
                SettingItem::Language => {
                    self.confirm_clear = false;
                    self.toggle_language()
                }
                SettingItem::ClearData => {
                    if self.confirm_clear {
                        self.confirm_clear = false;
                        SettingsAction::ClearData
                    } else {
                        self.confirm_clear = true;
                        SettingsAction::None
                    }
                }
            },
            KeyCode::Esc => {
                self.confirm_clear = false;
                SettingsAction::None
            }
            _ => {
                self.confirm_clear = false;
                SettingsAction::None
            }
        }
    }

    /// Draws the settings screen into the designated frame area.
    pub fn draw(&self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        draw_settings(self, f, area, cache);
    }
}

impl SubModel for SettingsModel {
    fn update(&mut self, key: KeyEvent, _cache: &LocalCache) {
        let _ = self.update(key);
    }

    fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        SettingsModel::draw(self, f, area, cache);
    }
}
