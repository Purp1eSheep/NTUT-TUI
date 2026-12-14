use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Paragraph},
};

use crate::api::models::Course;
use crate::ui::explore::simulator::get_unique_courses;
use crate::ui::explore::{ExploreModel, ExploreSubTab};
use crate::ui::settings::Language;

mod search;
mod simulator;
mod withdrawal;

pub fn draw_explore(
    f: &mut Frame,
    area: Rect,
    model: &ExploreModel,
    enrolled: &[Course],
    lang: Language,
) {
    let main_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3), // Subtab switcher & quick stats
            Constraint::Min(0),    // Active subtab content
        ])
        .split(area);

    draw_subtab_bar(
        f,
        main_chunks[0],
        model.active_subtab,
        &model.planned_courses,
        lang,
    );

    match model.active_subtab {
        ExploreSubTab::Search => {
            search::draw_search_view(
                f,
                main_chunks[1],
                &model.search_state,
                &model.planned_courses,
                lang,
            );
        }
        ExploreSubTab::Simulator => {
            simulator::draw_simulator_view(
                f,
                main_chunks[1],
                &model.simulator_state,
                enrolled,
                &model.planned_courses,
                lang,
            );
        }
        ExploreSubTab::Withdrawal => {
            withdrawal::draw_withdrawal_view(f, main_chunks[1], &model.withdrawal_state, lang);
        }
    }
}

fn draw_subtab_bar(
    f: &mut Frame,
    area: Rect,
    active: ExploreSubTab,
    planned: &[Course],
    lang: Language,
) {
    let active_style = Style::default()
        .fg(Color::Black)
        .bg(Color::Cyan)
        .add_modifier(Modifier::BOLD);
    let inactive_style = Style::default().fg(Color::White);

    let (s1, s2, s3) = match active {
        ExploreSubTab::Search => (active_style, inactive_style, inactive_style),
        ExploreSubTab::Simulator => (inactive_style, active_style, inactive_style),
        ExploreSubTab::Withdrawal => (inactive_style, inactive_style, active_style),
    };

    let planned_count = get_unique_courses(planned).len();
    let (prefix, search_lbl, sim_lbl, with_lbl, title) = match lang {
        Language::ZhTw => {
            let sim = if planned_count > 0 {
                format!(" 模擬排課 ({}) ", planned_count)
            } else {
                " 模擬排課 ".to_string()
            };
            (
                "切換子分頁 [ / ] 或 ← / → :  ",
                " 全校開課檢索 ",
                sim,
                " 教師退選避雷針 ",
                " 🔍 北科課程探索中心 (Course Explorer) ",
            )
        }
        Language::EnUs => {
            let sim = if planned_count > 0 {
                format!(" Simulator ({}) ", planned_count)
            } else {
                " Simulator ".to_string()
            };
            (
                "Subtab [ / ] or ← / → :  ",
                " Course Search ",
                sim,
                " Withdrawal Analytics ",
                " 🔍 NTUT Course Explorer ",
            )
        }
    };

    let bar_line = Line::from(vec![
        Span::raw(prefix),
        Span::styled(search_lbl, s1),
        Span::raw("   "),
        Span::styled(sim_lbl, s2),
        Span::raw("   "),
        Span::styled(with_lbl, s3),
    ]);

    let block = Block::default()
        .borders(Borders::ALL)
        .title(title)
        .border_style(Style::default().fg(Color::Cyan));

    f.render_widget(Paragraph::new(bar_line).block(block), area);
}

pub(super) fn selected_row_style() -> Style {
    Style::default()
        .fg(Color::Black)
        .bg(Color::Cyan)
        .add_modifier(Modifier::BOLD)
}

pub(super) fn trim_str(s: &str, max_chars: usize) -> String {
    let chars: Vec<char> = s.chars().collect();
    if chars.len() > max_chars {
        format!(
            "{}…",
            chars[..max_chars.saturating_sub(1)]
                .iter()
                .collect::<String>()
        )
    } else {
        s.to_string()
    }
}
