use super::{CalendarModel, days_in_month};
use chrono::{Datelike, NaiveDate};
use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph},
};

/// Renders the complete Calendar SubModel UI into the provided frame area.
pub fn draw_calendar(model: &CalendarModel, f: &mut Frame, area: Rect) {
    if area.width < 10 || area.height < 6 {
        return;
    }

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Length(3), Constraint::Min(0)])
        .split(area);

    let top_area = chunks[0];
    let body_area = chunks[1];

    draw_top_bar(model, f, top_area);

    let h_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(60), Constraint::Percentage(40)])
        .split(body_area);

    let left_area = h_chunks[0];
    let right_area = h_chunks[1];

    draw_calendar_grid(model, f, left_area);
    draw_event_details(model, f, right_area);
}

fn draw_top_bar(model: &CalendarModel, f: &mut Frame, area: Rect) {
    let top_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(Color::Cyan));
    let inner = top_block.inner(area);
    f.render_widget(top_block, area);

    let top_cols = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(55), Constraint::Percentage(45)])
        .split(inner);

    let title_line = Line::from(vec![
        Span::styled(
            format!("{} 年 {} 月 行事曆 ", model.view_year, model.view_month),
            Style::default()
                .fg(Color::White)
                .add_modifier(Modifier::BOLD),
        ),
        Span::styled(
            format!("[ ◀ {:02} ▶ ]", model.view_month),
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ),
    ]);
    f.render_widget(Paragraph::new(title_line), top_cols[0]);

    let today = chrono::Local::now().date_naive();
    let milestone_spans = if let Some(ev) = model.next_upcoming_event(today) {
        let ev_start = ev.start.date();
        if ev_start > today {
            let days = (ev_start - today).num_days();
            vec![
                Span::styled(
                    "◆ 倒數: ",
                    Style::default()
                        .fg(Color::Cyan)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    format!("[{}] 還有 {} 天", ev.title, days),
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD),
                ),
            ]
        } else {
            vec![
                Span::styled(
                    "◆ 今日: ",
                    Style::default()
                        .fg(Color::Green)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    format!("[{}]", ev.title),
                    Style::default()
                        .fg(Color::Green)
                        .add_modifier(Modifier::BOLD),
                ),
            ]
        }
    } else {
        vec![Span::styled(
            "近期無重大校務行程",
            Style::default().fg(Color::Cyan),
        )]
    };

    let milestone_line = Line::from(milestone_spans).alignment(Alignment::Right);
    f.render_widget(Paragraph::new(milestone_line), top_cols[1]);
}

fn draw_calendar_grid(model: &CalendarModel, f: &mut Frame, area: Rect) {
    let grid_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(Color::Cyan))
        .title(Span::styled(
            " 月曆網格 ",
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        ));
    let inner = grid_block.inner(area);
    f.render_widget(grid_block, area);

    if inner.width < 14 || inner.height < 4 {
        return;
    }

    let first_date = match NaiveDate::from_ymd_opt(model.view_year, model.view_month, 1) {
        Some(d) => d,
        None => return,
    };
    let start_col = first_date.weekday().num_days_from_sunday() as usize;
    let total_days = days_in_month(model.view_year, model.view_month);
    let num_weeks = (start_col + total_days as usize).div_ceil(7).max(1);

    let mut row_constraints = vec![Constraint::Length(1)];
    for _ in 0..num_weeks {
        row_constraints.push(Constraint::Ratio(1, num_weeks as u32));
    }

    let rows = Layout::default()
        .direction(Direction::Vertical)
        .constraints(row_constraints)
        .split(inner);

    // Weekday headers
    let col_constraints = [Constraint::Ratio(1, 7); 7];
    let header_cols = Layout::default()
        .direction(Direction::Horizontal)
        .constraints(col_constraints)
        .split(rows[0]);

    let weekday_labels = [
        ("日", Color::LightRed),
        ("一", Color::Cyan),
        ("二", Color::Cyan),
        ("三", Color::Cyan),
        ("四", Color::Cyan),
        ("五", Color::Cyan),
        ("六", Color::LightRed),
    ];

    for (i, (label, color)) in weekday_labels.iter().enumerate() {
        f.render_widget(
            Paragraph::new(*label)
                .alignment(Alignment::Center)
                .style(Style::default().fg(*color).add_modifier(Modifier::BOLD)),
            header_cols[i],
        );
    }

    let today = chrono::Local::now().date_naive();

    // Day cells
    for week_idx in 0..num_weeks {
        let week_area = rows[week_idx + 1];
        let day_cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(col_constraints)
            .split(week_area);

        for col_idx in 0..7 {
            let cell_index = week_idx * 7 + col_idx;
            if cell_index >= start_col && cell_index < start_col + total_days as usize {
                let day = (cell_index - start_col + 1) as u32;
                if let Some(cell_date) =
                    NaiveDate::from_ymd_opt(model.view_year, model.view_month, day)
                {
                    let is_selected = cell_date == model.selected_date;
                    let is_today = cell_date == today;
                    let day_events = model.events_for_date(cell_date);
                    let has_events = !day_events.is_empty();

                    let indicator = if has_events { "*" } else { " " };
                    let day_text = format!("{:>2}{}", day, indicator);

                    let style = if is_selected {
                        Style::default()
                            .bg(Color::Yellow)
                            .fg(Color::Black)
                            .add_modifier(Modifier::BOLD)
                    } else if is_today {
                        Style::default()
                            .fg(Color::Green)
                            .add_modifier(Modifier::BOLD | Modifier::UNDERLINED)
                    } else if has_events {
                        Style::default()
                            .fg(Color::Cyan)
                            .add_modifier(Modifier::BOLD)
                    } else if col_idx == 0 || col_idx == 6 {
                        Style::default().fg(Color::LightRed)
                    } else {
                        Style::default().fg(Color::White)
                    };

                    let p = Paragraph::new(day_text)
                        .alignment(Alignment::Center)
                        .style(style);
                    f.render_widget(p, day_cols[col_idx]);
                }
            }
        }
    }
}

fn draw_event_details(model: &CalendarModel, f: &mut Frame, area: Rect) {
    let list_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(Color::White))
        .title(Span::styled(
            " 活動詳情 ",
            Style::default()
                .fg(Color::White)
                .add_modifier(Modifier::BOLD),
        ));
    let inner = list_block.inner(area);
    f.render_widget(list_block, area);

    let selected_events = model.events_for_date(model.selected_date);
    let mut lines = Vec::new();

    // Header
    lines.push(Line::from(vec![
        Span::styled(
            format!("{} ", model.selected_date.format("%Y/%m/%d")),
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ),
        Span::styled(
            format!("行事曆活動 (共 {} 項)", selected_events.len()),
            Style::default()
                .fg(Color::White)
                .add_modifier(Modifier::BOLD),
        ),
    ]));
    lines.push(Line::raw(""));

    if selected_events.is_empty() {
        lines.push(Line::from(Span::styled(
            "今日無重大校務行程，可查看全月活動",
            Style::default().fg(Color::Cyan),
        )));
        lines.push(Line::raw(""));

        let month_events = model.events_for_month(model.view_year, model.view_month);
        lines.push(Line::from(Span::styled(
            format!(
                "── {} 月活動 ({} 項) ──",
                model.view_month,
                month_events.len()
            ),
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        )));
        lines.push(Line::raw(""));

        if month_events.is_empty() {
            lines.push(Line::from(Span::styled(
                "本月無校務活動",
                Style::default().fg(Color::White),
            )));
        } else {
            for ev in month_events {
                let time_badge = if ev.all_day {
                    Span::styled(
                        "[全天]",
                        Style::default()
                            .fg(Color::Green)
                            .add_modifier(Modifier::BOLD),
                    )
                } else {
                    Span::styled(
                        format!("[{}~{}]", ev.start.format("%H:%M"), ev.end.format("%H:%M")),
                        Style::default()
                            .fg(Color::Yellow)
                            .add_modifier(Modifier::BOLD),
                    )
                };

                lines.push(Line::from(vec![
                    Span::styled(
                        format!("{} ", ev.start.format("%m/%d")),
                        Style::default()
                            .fg(Color::Cyan)
                            .add_modifier(Modifier::BOLD),
                    ),
                    time_badge,
                    Span::styled(
                        format!(" {}", ev.title),
                        Style::default()
                            .fg(Color::White)
                            .add_modifier(Modifier::BOLD),
                    ),
                ]));
            }
        }
    } else {
        for ev in selected_events {
            lines.push(Line::from(vec![
                Span::styled(
                    "• ",
                    Style::default()
                        .fg(Color::Cyan)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    ev.title.clone(),
                    Style::default()
                        .fg(Color::White)
                        .add_modifier(Modifier::BOLD),
                ),
            ]));

            let time_badge = if ev.all_day {
                Span::styled(
                    "[全天]",
                    Style::default()
                        .fg(Color::Green)
                        .add_modifier(Modifier::BOLD),
                )
            } else {
                Span::styled(
                    format!(
                        "[{} ~ {}]",
                        ev.start.format("%H:%M"),
                        ev.end.format("%H:%M")
                    ),
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD),
                )
            };

            let eff_end = super::event_effective_end(ev);
            let date_text = if ev.start.date() == eff_end.date() {
                format!(" 日期: {}", ev.start.format("%m/%d"))
            } else {
                format!(
                    " 日期: {} ~ {}",
                    ev.start.format("%m/%d"),
                    eff_end.format("%m/%d")
                )
            };

            lines.push(Line::from(vec![
                Span::raw("  "),
                time_badge,
                Span::styled(date_text, Style::default().fg(Color::White)),
            ]));

            if ev.creator_name.is_some() || ev.place.is_some() {
                let mut info_spans = vec![Span::raw("  ")];
                if let Some(ref c) = ev.creator_name {
                    info_spans.push(Span::styled(
                        format!("主辦: {} ", c),
                        Style::default().fg(Color::Cyan),
                    ));
                }
                if let Some(ref p) = ev.place {
                    info_spans.push(Span::styled(
                        format!("地點: {}", p),
                        Style::default().fg(Color::LightCyan),
                    ));
                }
                lines.push(Line::from(info_spans));
            }

            if let Some(ref content) = ev.content
                && !content.trim().is_empty()
            {
                lines.push(Line::from(vec![
                    Span::raw("  "),
                    Span::styled(
                        format!("說明: {}", content.trim()),
                        Style::default().fg(Color::White),
                    ),
                ]));
            }

            lines.push(Line::from(Span::styled(
                "  ──────────────────────────────",
                Style::default().fg(Color::Cyan),
            )));
        }
    }

    let p = Paragraph::new(lines).scroll((model.event_scroll as u16, 0));
    f.render_widget(p, inner);
}
