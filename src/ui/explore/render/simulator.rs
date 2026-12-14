use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Paragraph, Row, Table, TableState, Wrap},
};

use crate::api::models::Course;
use crate::ui::explore::simulator::{
    ConflictInfo, SimulatorState, calculate_combined_credits, calculate_unique_credits,
    check_conflicts, course_dedup_key, get_unique_courses,
};
use crate::ui::schedule::period_includes;
use crate::ui::settings::Language;

use super::trim_str;

pub(super) fn draw_simulator_view(
    f: &mut Frame,
    area: Rect,
    state: &SimulatorState,
    enrolled: &[Course],
    planned: &[Course],
    lang: Language,
) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3), // Dashboard
            Constraint::Min(0),    // Grid & planned list
        ])
        .split(area);

    let conflicts = check_conflicts(enrolled, planned);
    let enrolled_credits = calculate_unique_credits(enrolled);
    let planned_credits = calculate_unique_credits(planned);
    let total_credits = calculate_combined_credits(enrolled, planned);

    let conflict_badge = if conflicts.is_empty() {
        Span::styled(
            match lang {
                Language::ZhTw => " ✔ 零衝堂無衝突",
                Language::EnUs => " ✔ No Conflicts",
            },
            Style::default()
                .fg(Color::Green)
                .add_modifier(Modifier::BOLD),
        )
    } else {
        Span::styled(
            match lang {
                Language::ZhTw => format!(" ✘ 發現 {} 處衝堂衝突！", conflicts.len()),
                Language::EnUs => format!(" ✘ {} conflict(s)!", conflicts.len()),
            },
            Style::default()
                .fg(Color::LightRed)
                .add_modifier(Modifier::BOLD),
        )
    };

    let (enr_lbl, plan_lbl, tot_lbl, cf_lbl, dash_title, cr_unit) = match lang {
        Language::ZhTw => (
            "正式修課: ",
            "  +  模擬暫選: ",
            "  =  總計: ",
            "  |  衝堂偵測: ",
            " 模擬排課儀表板 (Schedule Simulator) ",
            "學分",
        ),
        Language::EnUs => (
            "Enrolled: ",
            "  +  Planned: ",
            "  =  Total: ",
            "  |  Conflicts: ",
            " Schedule Simulator ",
            "cr",
        ),
    };

    let dash_line = Line::from(vec![
        Span::raw(enr_lbl),
        Span::styled(
            format!("{:.1} {}", enrolled_credits, cr_unit),
            Style::default().fg(Color::Cyan),
        ),
        Span::raw(plan_lbl),
        Span::styled(
            format!("+{:.1} {}", planned_credits, cr_unit),
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ),
        Span::raw(tot_lbl),
        Span::styled(
            format!("{:.1} {}", total_credits, cr_unit),
            Style::default()
                .fg(Color::White)
                .add_modifier(Modifier::BOLD),
        ),
        Span::raw(cf_lbl),
        conflict_badge,
    ]);

    let dash_block = Block::default()
        .borders(Borders::ALL)
        .title(dash_title)
        .border_style(if conflicts.is_empty() {
            Style::default().fg(Color::Cyan)
        } else {
            Style::default().fg(Color::LightRed)
        });

    f.render_widget(Paragraph::new(dash_line).block(dash_block), chunks[0]);

    let view_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(68), Constraint::Percentage(32)])
        .split(chunks[1]);

    draw_simulator_grid(f, view_chunks[0], enrolled, planned, &conflicts, lang);

    let unique_planned = get_unique_courses(planned);
    let list_title = match lang {
        Language::ZhTw => format!(
            " 暫選清單 ({} 門 | d移除 c清空 ↵詳情) ",
            unique_planned.len()
        ),
        Language::EnUs => format!(
            " Planned ({} | d:Del c:Clear ↵:Info) ",
            unique_planned.len()
        ),
    };

    let list_block = Block::default()
        .borders(Borders::ALL)
        .title(list_title)
        .border_style(Style::default().fg(Color::Yellow));

    if unique_planned.is_empty() {
        let empty_hint = match lang {
            Language::ZhTw => "尚無暫選課程\n請至「檢索」分頁按 Space 加入",
            Language::EnUs => "No planned courses yet\nPress Space in Search tab to add",
        };
        f.render_widget(
            Paragraph::new(empty_hint)
                .alignment(Alignment::Center)
                .wrap(Wrap { trim: false })
                .block(list_block),
            view_chunks[1],
        );
        return;
    }

    let mut list_rows = Vec::new();
    for (idx, c) in unique_planned.iter().enumerate() {
        let is_selected = idx == state.selected_index;
        let c_key = course_dedup_key(c);
        let is_conflicted = conflicts.iter().any(|cf| {
            cf.course_a_id == c_key
                || cf.course_b_id == c_key
                || (!c.id.is_empty() && (cf.course_a_id == c.id || cf.course_b_id == c.id))
        });

        let style = if is_selected {
            Style::default()
                .fg(Color::Black)
                .bg(Color::Yellow)
                .add_modifier(Modifier::BOLD)
        } else if is_conflicted {
            Style::default().fg(Color::LightRed)
        } else {
            Style::default().fg(Color::White)
        };

        let tag = match (is_conflicted, lang) {
            (true, Language::ZhTw) => "[!衝堂] ",
            (true, Language::EnUs) => "[!CONF] ",
            (false, _) => "",
        };
        let label_id = if c.id.is_empty() { "-" } else { &c.id };
        let text = format!(
            "{}{}: {} ({}{})",
            tag,
            label_id,
            trim_str(&c.name, 14),
            c.credit,
            cr_unit
        );
        list_rows.push(Row::new(vec![Span::raw(text)]).style(style));
    }

    let list_table = Table::new(list_rows, [Constraint::Percentage(100)]).block(list_block);

    let mut list_state = TableState::default();
    list_state.select(Some(state.selected_index.min(unique_planned.len() - 1)));
    f.render_stateful_widget(list_table, view_chunks[1], &mut list_state);
}

fn draw_simulator_grid(
    f: &mut Frame,
    area: Rect,
    enrolled: &[Course],
    planned: &[Course],
    conflicts: &[ConflictInfo],
    lang: Language,
) {
    let has_sunday = enrolled
        .iter()
        .chain(planned.iter())
        .any(|c| c.day == "星期日");

    let mut days: Vec<(&str, &str, &str)> = vec![
        ("週一", "Mon", "星期一"),
        ("週二", "Tue", "星期二"),
        ("週三", "Wed", "星期三"),
        ("週四", "Thu", "星期四"),
        ("週五", "Fri", "星期五"),
        ("週六", "Sat", "星期六"),
    ];
    if has_sunday {
        days.push(("週日", "Sun", "星期日"));
    }

    let periods = [
        "1", "2", "3", "4", "N", "5", "6", "7", "8", "9", "A", "B", "C", "D",
    ];

    let period_hdr = match lang {
        Language::ZhTw => "節",
        Language::EnUs => "Pd",
    };
    let header_cells = std::iter::once(Span::styled(period_hdr, Style::default().fg(Color::Cyan)))
        .chain(days.iter().map(|(zh, en, _)| {
            let label = match lang {
                Language::ZhTw => *zh,
                Language::EnUs => *en,
            };
            Span::styled(label, Style::default().fg(Color::Cyan))
        }));
    let header = Row::new(header_cells).style(Style::default().add_modifier(Modifier::BOLD));

    let (cf_tag, plan_prefix) = match lang {
        Language::ZhTw => ("[!衝堂衝突]", "[暫]"),
        Language::EnUs => ("[!CONFLICT]", "[P]"),
    };

    let mut rows = Vec::new();
    for p in periods {
        let mut cells = Vec::new();
        cells.push(Span::styled(p, Style::default().fg(Color::Yellow)));

        for &(_, _, d_zh) in &days {
            let enrolled_in_slot: Vec<&Course> = enrolled
                .iter()
                .filter(|c| c.day == d_zh && period_includes(&c.period, p))
                .collect();

            let planned_in_slot: Vec<&Course> = planned
                .iter()
                .filter(|c| c.day == d_zh && period_includes(&c.period, p))
                .collect();

            let is_conflict = conflicts.iter().any(|cf| cf.day == d_zh && cf.period == p);

            if is_conflict {
                cells.push(Span::styled(
                    cf_tag,
                    Style::default()
                        .fg(Color::White)
                        .bg(Color::LightRed)
                        .add_modifier(Modifier::BOLD),
                ));
            } else if let Some(pc) = planned_in_slot.first() {
                cells.push(Span::styled(
                    format!("{}{}", plan_prefix, trim_str(&pc.name, 6)),
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD),
                ));
            } else if let Some(ec) = enrolled_in_slot.first() {
                cells.push(Span::styled(
                    trim_str(&ec.name, 7),
                    Style::default().fg(Color::White),
                ));
            } else {
                cells.push(Span::raw(""));
            }
        }

        rows.push(Row::new(cells));
    }

    let mut widths = vec![Constraint::Length(4)];
    for _ in 0..days.len() {
        widths.push(Constraint::Fill(1));
    }

    let grid_title = match lang {
        Language::ZhTw => " 整合週課表網格 (白: 正式選上 | 黃: 暫選 | 紅: 衝堂) ",
        Language::EnUs => " Weekly Grid (White: Enrolled | Yellow: Planned | Red: Conflict) ",
    };

    let grid_table = Table::new(rows, widths).header(header).block(
        Block::default()
            .borders(Borders::ALL)
            .title(grid_title)
            .border_style(Style::default().fg(Color::White)),
    );

    f.render_widget(grid_table, area);
}
