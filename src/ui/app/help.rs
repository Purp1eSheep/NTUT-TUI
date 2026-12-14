use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Clear, Paragraph, Wrap},
};

use crate::ui::settings::Language;

fn centered_rect(percent_x: u16, percent_y: u16, r: Rect) -> Rect {
    let vertical = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Percentage((100 - percent_y) / 2),
            Constraint::Percentage(percent_y),
            Constraint::Percentage((100 - percent_y) / 2),
        ])
        .split(r);

    Layout::default()
        .direction(Direction::Horizontal)
        .constraints([
            Constraint::Percentage((100 - percent_x) / 2),
            Constraint::Percentage(percent_x),
            Constraint::Percentage((100 - percent_x) / 2),
        ])
        .split(vertical[1])[1]
}

fn section_header(title: &'static str) -> Line<'static> {
    Line::from(Span::styled(
        title,
        Style::default()
            .fg(Color::Yellow)
            .add_modifier(Modifier::BOLD),
    ))
}

fn key_row(key: &'static str, desc: &'static str) -> Line<'static> {
    Line::from(vec![
        Span::styled(
            format!("  {:<20}", key),
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        ),
        Span::styled(desc, Style::default().fg(Color::White)),
    ])
}

pub fn max_help_scroll() -> u16 {
    32
}

pub fn draw_help_overlay(f: &mut Frame, lang: Language, scroll: u16) {
    let area = centered_rect(76, 82, f.area());
    f.render_widget(Clear, area);

    let (title, footer_hint, lines) = match lang {
        Language::ZhTw => (
            " 快捷鍵總覽 (Keybindings) ",
            " ↑↓ 捲動 | 按 ? / Esc / Enter 關閉 ",
            vec![
                section_header("▸ 全域操作"),
                key_row(
                    "1 - 6",
                    "直接切換主分頁（課表 / 成績 / 歷年 / 行事曆 / 探索 / 設定）",
                ),
                key_row(
                    "Tab / Shift+Tab",
                    "依序切換主分頁（課程詳情頁中切換大綱與修課名單）",
                ),
                key_row("u / r", "同步更新目前資料（探索頁同步全校開課與退選率）"),
                key_row("?", "開啟或關閉此快捷鍵說明視窗"),
                key_row("q / Ctrl+C", "離開程式（搜尋輸入中僅 Ctrl+C 離開）"),
                Line::from(""),
                section_header("▸ 課表 (1)"),
                key_row("↑↓←→ / hjkl / wasd", "智慧吸附移動課程游標"),
                key_row("[ / ] 或 < / >", "切換不同學期課表"),
                key_row("t", "跳回目前上課中或下一堂課"),
                key_row("e", "匯出目前課表為 .ics 與 .txt"),
                key_row("Enter", "查看選取課程之大綱與修課名單"),
                Line::from(""),
                section_header("▸ 成績 (2) 與 歷年總覽 (3)"),
                key_row("↑↓ / jk / ws", "上下選擇項目"),
                key_row("PgUp / PgDn / g / G", "快速捲動 10 筆 / 跳至最頂或最底"),
                key_row("Enter (成績頁)", "查看選取課程之大綱與詳情"),
                Line::from(""),
                section_header("▸ 行事曆 (4)"),
                key_row("↑↓←→ / hjkl", "按日 / 週移動日期游標"),
                key_row("[ / ] 或 < / >", "切換上個月 / 下個月"),
                key_row("t / PgUp / PgDn", "跳回今日 / 捲動活動列表"),
                Line::from(""),
                section_header("▸ 課程探索 (5)"),
                key_row(
                    "[ / ] 或 ← / →",
                    "切換子分頁（開課檢索 / 模擬排課 / 教師退選率）",
                ),
                key_row("/ 或 i", "進入關鍵字搜尋模式（Enter 鎖定、Esc 退出輸入）"),
                key_row("Space / a", "加入或移除模擬暫選課程（檢索頁）"),
                key_row("l / t / s", "切換語言篩選 / 修別篩選 / 排序方式"),
                key_row("c", "清除搜尋篩選（檢索/退選率）或清空暫選清單（模擬）"),
                key_row("d / Delete / Backspace", "從暫選清單移除課程（模擬排課頁）"),
                key_row("Enter", "查看選取課程大綱與詳情（檢索 / 模擬）"),
                Line::from(""),
                section_header("▸ 課程詳情 與 系統設定 (6)"),
                key_row("Tab / ←→ / hl", "課程詳情：切換大綱進度與修課名單"),
                key_row("Esc / Backspace", "課程詳情：返回原本來源分頁"),
                key_row(
                    "←→ / Space / Enter",
                    "系統設定：切換語言或確認清除快取（需二次 Enter）",
                ),
            ],
        ),
        Language::EnUs => (
            " Keybindings Help ",
            " ↑↓ Scroll | Press ? / Esc / Enter to close ",
            vec![
                section_header("▸ Global"),
                key_row("1 - 6", "Jump directly to main tabs"),
                key_row(
                    "Tab / Shift+Tab",
                    "Cycle tabs (toggles sub-tabs in Course Detail)",
                ),
                key_row(
                    "u / r",
                    "Sync data (campus courses & withdrawal stats in Explore)",
                ),
                key_row("?", "Toggle this help overlay"),
                key_row(
                    "q / Ctrl+C",
                    "Quit (only Ctrl+C quits while typing in search)",
                ),
                Line::from(""),
                section_header("▸ Schedule (1)"),
                key_row("Arrows / hjkl / wasd", "Smart-snap move across courses"),
                key_row("[ / ] or < / >", "Switch semester"),
                key_row("t", "Jump to current or upcoming course"),
                key_row("e", "Export schedule to .ics and .txt"),
                key_row("Enter", "Open selected course detail"),
                Line::from(""),
                section_header("▸ Grades (2) & Academic (3)"),
                key_row("↑↓ / jk / ws", "Move selection"),
                key_row("PgUp / PgDn / g / G", "Jump 10 rows / top / bottom"),
                key_row("Enter (Grades)", "Open selected course detail"),
                Line::from(""),
                section_header("▸ Calendar (4)"),
                key_row("Arrows / hjkl", "Move by day / week"),
                key_row("[ / ] or < / >", "Previous / next month"),
                key_row("t / PgUp / PgDn", "Jump to today / scroll event list"),
                Line::from(""),
                section_header("▸ Explore (5)"),
                key_row(
                    "[ / ] or ← / →",
                    "Switch sub-tab (Search / Simulator / Withdrawal)",
                ),
                key_row("/ or i", "Start search input (Enter lock, Esc exit)"),
                key_row("Space / a", "Toggle course in planned simulator"),
                key_row("l / t / s", "Language filter / type filter / sort"),
                key_row(
                    "c",
                    "Clear filters (Search/Withdrawal) or planned list (Simulator)",
                ),
                key_row(
                    "d / Delete / Backspace",
                    "Remove selected planned course (Simulator)",
                ),
                key_row("Enter", "Open selected course detail (Search / Simulator)"),
                Line::from(""),
                section_header("▸ Course Detail & Settings (6)"),
                key_row("Tab / ←→ / hl", "Course Detail: toggle Syllabus / Roster"),
                key_row("Esc / Backspace", "Course Detail: return to previous tab"),
                key_row(
                    "←→ / Space / Enter",
                    "Settings: toggle language / clear cache (2x Enter)",
                ),
            ],
        ),
    };

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(Color::Cyan))
        .title(Span::styled(
            title,
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ))
        .title_bottom(
            Line::from(Span::styled(
                footer_hint,
                Style::default()
                    .fg(Color::Green)
                    .add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        );

    let paragraph = Paragraph::new(lines)
        .block(block)
        .scroll((scroll, 0))
        .wrap(Wrap { trim: false });
    f.render_widget(paragraph, area);
}

#[cfg(test)]
mod tests {
    use super::*;
    use ratatui::Terminal;
    use ratatui::backend::TestBackend;

    #[test]
    fn test_help_overlay_renders_high_contrast() {
        for lang in [Language::ZhTw, Language::EnUs] {
            let backend = TestBackend::new(120, 40);
            let mut terminal = Terminal::new(backend).unwrap();
            terminal
                .draw(|f| {
                    draw_help_overlay(f, lang, 0);
                })
                .unwrap();

            let buffer = terminal.backend().buffer();
            for y in 0..buffer.area.height {
                for x in 0..buffer.area.width {
                    let cell = buffer.cell((x, y)).unwrap();
                    assert_ne!(cell.fg, Color::DarkGray);
                    assert_ne!(cell.bg, Color::DarkGray);
                }
            }
        }
    }

    #[test]
    fn test_help_overlay_scroll_reveals_bottom_sections_on_small_terminal() {
        let backend = TestBackend::new(80, 24);
        let mut terminal = Terminal::new(backend).unwrap();

        terminal
            .draw(|f| {
                draw_help_overlay(f, Language::EnUs, 0);
            })
            .unwrap();
        let top_text: String = terminal
            .backend()
            .buffer()
            .content()
            .iter()
            .map(|c| c.symbol())
            .collect();
        assert!(top_text.contains("Global"));

        terminal
            .draw(|f| {
                draw_help_overlay(f, Language::EnUs, max_help_scroll().min(26));
            })
            .unwrap();
        let buf = terminal.backend().buffer();
        let bottom_text: String = buf.content().iter().map(|c| c.symbol()).collect();
        assert!(bottom_text.contains("Course Detail & Settings"));
        for cell in buf.content() {
            assert_ne!(cell.fg, Color::DarkGray);
            assert_ne!(cell.bg, Color::DarkGray);
        }
    }
}
