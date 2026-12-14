use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph},
};

use super::{Language, SettingItem, SettingsModel};
use crate::ui::app::LocalCache;
use crate::ui::bold;

pub fn draw_settings(model: &SettingsModel, f: &mut Frame, area: Rect, cache: &LocalCache) {
    let title = match model.language {
        Language::ZhTw => " 系統設定 ",
        Language::EnUs => " System Settings ",
    };

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(Color::Cyan))
        .title(Span::styled(title, bold(Color::Yellow)));

    let inner = block.inner(area);
    f.render_widget(block, area);

    if inner.height < 6 {
        return;
    }

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(4), // Setting items
            Constraint::Min(0),    // Local cache & status
        ])
        .split(inner);

    // 1. Settings Items
    let is_lang_selected = model.selected == SettingItem::Language;
    let is_clear_selected = model.selected == SettingItem::ClearData;

    let cursor_active = "▶ ";
    let cursor_inactive = "  ";

    let lang_cursor = if is_lang_selected {
        cursor_active
    } else {
        cursor_inactive
    };
    let lang_style = if is_lang_selected {
        bold(Color::Cyan)
    } else {
        Style::default().fg(Color::White)
    };

    let (lang_label, clear_label, clear_btn) = match (model.language, model.confirm_clear) {
        (Language::ZhTw, false) => ("介面語言: ", "資料快取: ", "清空快取資料"),
        (Language::ZhTw, true) => ("介面語言: ", "資料快取: ", "再按 Enter 確認清除 | Esc 取消"),
        (Language::EnUs, false) => ("Language:  ", "Cache:     ", "Clear Cache Data"),
        (Language::EnUs, true) => (
            "Language:  ",
            "Cache:     ",
            "Press Enter again to confirm | Esc cancel",
        ),
    };

    let (zh_bullet, en_bullet) = match model.language {
        Language::ZhTw => ("●", "○"),
        Language::EnUs => ("○", "●"),
    };

    let zh_style = if model.language == Language::ZhTw {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Cyan)
            .add_modifier(Modifier::BOLD)
    } else {
        Style::default().fg(Color::White)
    };

    let en_style = if model.language == Language::EnUs {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Cyan)
            .add_modifier(Modifier::BOLD)
    } else {
        Style::default().fg(Color::White)
    };

    let lang_row = Line::from(vec![
        Span::styled(lang_cursor, bold(Color::Cyan)),
        Span::styled(lang_label, lang_style),
        Span::raw(" [ "),
        Span::styled(
            format!("{} {}", zh_bullet, Language::ZhTw.short_name()),
            zh_style,
        ),
        Span::raw(" ]   [ "),
        Span::styled(
            format!("{} {}", en_bullet, Language::EnUs.short_name()),
            en_style,
        ),
        Span::raw(" ]"),
    ]);

    let clear_cursor = if is_clear_selected {
        cursor_active
    } else {
        cursor_inactive
    };
    let clear_style = if is_clear_selected {
        bold(Color::Red)
    } else {
        Style::default().fg(Color::White)
    };

    let clear_btn_style = if model.confirm_clear {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Yellow)
            .add_modifier(Modifier::BOLD)
    } else if is_clear_selected {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Red)
            .add_modifier(Modifier::BOLD)
    } else {
        Style::default().fg(Color::Red)
    };

    let clear_row = Line::from(vec![
        Span::styled(clear_cursor, bold(Color::Cyan)),
        Span::styled(clear_label, clear_style),
        Span::raw(" [ "),
        Span::styled(clear_btn, clear_btn_style),
        Span::raw(" ]"),
    ]);

    let settings_lines = vec![Line::from(""), lang_row, Line::from(""), clear_row];
    f.render_widget(Paragraph::new(settings_lines), chunks[0]);

    // 2. Status / Cache Information
    let status_title = match model.language {
        Language::ZhTw => "─ 本機資料狀態 (Local Status) ",
        Language::EnUs => "─ Local Data Status ",
    };

    let student_name = model
        .account_id
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| match model.language {
            Language::ZhTw => "無 (尚未登入或無快取)".to_string(),
            Language::EnUs => "None (Not logged in or no cache)".to_string(),
        });

    let (user_lbl, updated_lbl, sems_lbl, db_lbl) = match model.language {
        Language::ZhTw => ("目前帳號", "最後更新", "快取學期", "儲存庫"),
        Language::EnUs => ("Account", "Last Updated", "Cached Semesters", "Storage"),
    };

    let count = if !cache.available_semesters.is_empty() {
        cache.available_semesters.len()
    } else {
        cache.past_schedules.len()
    };
    let sems_count = if count > 0 {
        match model.language {
            Language::ZhTw => format!("{} 個學期", count),
            Language::EnUs => format!("{} semesters", count),
        }
    } else {
        match model.language {
            Language::ZhTw => "無資料".to_string(),
            Language::EnUs => "No data".to_string(),
        }
    };

    let status_lines = vec![
        Line::from(""),
        Line::from(Span::styled(
            format!("  {:<50}", status_title),
            bold(Color::White),
        )),
        Line::from(vec![
            Span::styled(
                format!("    {:<16}: ", user_lbl),
                Style::default().fg(Color::Cyan),
            ),
            Span::styled(student_name, Style::default().fg(Color::White)),
        ]),
        Line::from(vec![
            Span::styled(
                format!("    {:<16}: ", updated_lbl),
                Style::default().fg(Color::Cyan),
            ),
            Span::styled(&cache.last_updated, Style::default().fg(Color::White)),
        ]),
        Line::from(vec![
            Span::styled(
                format!("    {:<16}: ", sems_lbl),
                Style::default().fg(Color::Cyan),
            ),
            Span::styled(sems_count, Style::default().fg(Color::White)),
        ]),
        Line::from(vec![
            Span::styled(
                format!("    {:<16}: ", db_lbl),
                Style::default().fg(Color::Cyan),
            ),
            Span::styled("SQLite (ntut.db)", Style::default().fg(Color::Green)),
        ]),
    ];
    f.render_widget(Paragraph::new(status_lines), chunks[1]);
}
