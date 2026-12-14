use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Paragraph, Row, Table, TableState},
};

use crate::ui::explore::withdrawal::{WithdrawalRisk, WithdrawalState};
use crate::ui::settings::Language;

use super::selected_row_style;

pub(super) fn draw_withdrawal_view(
    f: &mut Frame,
    area: Rect,
    state: &WithdrawalState,
    lang: Language,
) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3), // Search & Sort info
            Constraint::Min(0),    // Table
        ])
        .split(area);

    let dist_str = if let Some(ref dist) = state.distribution {
        match lang {
            Language::ZhTw => format!(
                "全校平均: {:.2}%  |  高退選門檻: >={:.1}%",
                dist.mean, dist.high_threshold
            ),
            Language::EnUs => format!(
                "Mean: {:.2}%  |  High Risk: >={:.1}%",
                dist.mean, dist.high_threshold
            ),
        }
    } else {
        match lang {
            Language::ZhTw => "尚未同步 (按 u 同步)".to_string(),
            Language::EnUs => "Not synced (press u)".to_string(),
        }
    };

    let (title_prefix, edit_badge, teacher_lbl, placeholder, sort_lbl, count_str) = match lang {
        Language::ZhTw => (
            " 📊 教師歷年退選率統計與選課避雷針 ",
            if state.is_editing_query {
                " [輸入中 - Enter 鎖定 / Esc 退出] "
            } else {
                " [/ 搜尋 | s 排序 | c 清除] "
            },
            "教師搜尋: ",
            "(按 / 輸入教師姓名搜尋...)",
            "  |  排序: ",
            format!("  |  {}  |  共 {} 筆", dist_str, state.filtered_stats.len()),
        ),
        Language::EnUs => (
            " 📊 Withdrawal Analytics ",
            if state.is_editing_query {
                " [Editing - Enter Lock / Esc Exit] "
            } else {
                " [/ Search | s Sort | c Clear] "
            },
            "Teacher: ",
            "(Press / to filter by teacher name...)",
            "  |  Sort: ",
            format!("  |  {}  |  {} rows", dist_str, state.filtered_stats.len()),
        ),
    };

    let query_display = if state.is_editing_query {
        format!("{}_", state.query)
    } else if state.query.is_empty() {
        placeholder.to_string()
    } else {
        state.query.clone()
    };

    let top_line = Line::from(vec![
        Span::styled(teacher_lbl, Style::default().fg(Color::Cyan)),
        Span::styled(
            query_display,
            if state.query.is_empty() && !state.is_editing_query {
                Style::default().fg(Color::White)
            } else {
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD)
            },
        ),
        Span::raw(sort_lbl),
        Span::styled(
            format!("[{}] (s)", state.sort_mode.label(lang)),
            Style::default().fg(Color::Green),
        ),
        Span::raw(count_str),
    ]);

    let title_line = Line::from(vec![
        Span::raw(title_prefix),
        Span::styled(
            edit_badge,
            if state.is_editing_query {
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD)
            } else {
                Style::default().fg(Color::Cyan)
            },
        ),
    ]);

    let block = Block::default()
        .borders(Borders::ALL)
        .title(title_line)
        .border_style(if state.is_editing_query {
            Style::default().fg(Color::Yellow)
        } else {
            Style::default().fg(Color::Cyan)
        });

    f.render_widget(Paragraph::new(top_line).block(block), chunks[0]);

    let headers = match lang {
        Language::ZhTw => vec![
            "排名",
            "教師姓名",
            "退選率 (%)",
            "退選人數",
            "修課總人數",
            "風險評級",
        ],
        Language::EnUs => vec![
            "Rank",
            "Teacher",
            "Rate (%)",
            "Withdrawn",
            "Enrolled",
            "Risk",
        ],
    };
    let header = Row::new(headers)
        .style(
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        )
        .bottom_margin(1);

    let sel_style = selected_row_style();
    let unit_people = match lang {
        Language::ZhTw => " 人",
        Language::EnUs => "",
    };

    let rows: Vec<Row> = state
        .filtered_stats
        .iter()
        .enumerate()
        .map(|(idx, item)| {
            let is_selected = idx == state.selected_index;
            let risk = state.classify_risk(item.rate);
            let risk_label = format!(" [{}] ", risk.label(lang));

            let risk_span = if is_selected {
                Span::styled(risk_label, sel_style)
            } else {
                let (risk_color, risk_bold) = match risk {
                    WithdrawalRisk::High => (Color::LightRed, true),
                    WithdrawalRisk::Normal => (Color::Yellow, false),
                    WithdrawalRisk::Low => (Color::Green, false),
                };
                let mut risk_style = Style::default().fg(risk_color);
                if risk_bold {
                    risk_style = risk_style.add_modifier(Modifier::BOLD);
                }
                Span::styled(risk_label, risk_style)
            };

            let row_style = if is_selected {
                sel_style
            } else {
                Style::default().fg(Color::White)
            };

            Row::new(vec![
                Span::raw(format!("#{}", idx + 1)),
                Span::raw(&item.name),
                Span::styled(
                    format!("{:.2}%", item.rate),
                    Style::default().add_modifier(Modifier::BOLD),
                ),
                Span::raw(format!("{}{}", item.withdraw, unit_people)),
                Span::raw(format!("{}{}", item.people, unit_people)),
                risk_span,
            ])
            .style(row_style)
        })
        .collect();

    let widths = [
        Constraint::Length(8),
        Constraint::Percentage(24),
        Constraint::Percentage(18),
        Constraint::Percentage(16),
        Constraint::Percentage(16),
        Constraint::Percentage(18),
    ];

    let withdrawal_title = if state.filtered_stats.is_empty() {
        match lang {
            Language::ZhTw => " 退選率排行列表 (0 筆) ".to_string(),
            Language::EnUs => " Withdrawal Ranking (0) ".to_string(),
        }
    } else {
        match lang {
            Language::ZhTw => format!(
                " 退選率排行列表 ({}/{}) | ↑↓/jk 瀏覽 | s 排序 | / 搜尋 ",
                state.selected_index + 1,
                state.filtered_stats.len()
            ),
            Language::EnUs => format!(
                " Withdrawal Ranking ({}/{}) | ↑↓/jk Move | s Sort | / Search ",
                state.selected_index + 1,
                state.filtered_stats.len()
            ),
        }
    };

    let table = Table::new(rows, widths).header(header).block(
        Block::default()
            .borders(Borders::ALL)
            .title(withdrawal_title)
            .border_style(Style::default().fg(Color::White)),
    );

    let mut table_state = TableState::default();
    if !state.filtered_stats.is_empty() {
        table_state.select(Some(state.selected_index));
    }
    f.render_stateful_widget(table, chunks[1], &mut table_state);
}
