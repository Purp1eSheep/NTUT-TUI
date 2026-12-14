use super::{ScheduleModel, ScheduledBlock, Slot, period_includes};
use crate::api::models::Course;
use crate::ui::app::LocalCache;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph},
};

impl ScheduleModel {
    pub fn build_status_line(
        ongoing: &Option<ScheduledBlock>,
        upcoming: &Option<(ScheduledBlock, usize)>,
        active_periods: &[&str],
    ) -> Line<'static> {
        let mut spans = Vec::new();
        spans.push(Span::raw(" "));

        // Ongoing
        if let Some(b) = ongoing {
            spans.push(Span::styled(
                "● 進行中 ",
                Style::default()
                    .fg(Color::Green)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                format!("{} ", b.course.name.trim()),
                Style::default()
                    .fg(Color::White)
                    .add_modifier(Modifier::BOLD),
            ));
            let period_str = format!("第{}節", b.course.period.trim());
            let detail = if !b.course.location.trim().is_empty() {
                format!("({} / {})", b.course.location.trim(), period_str)
            } else {
                format!("({})", period_str)
            };
            spans.push(Span::styled(detail, Style::default().fg(Color::Cyan)));
        } else {
            spans.push(Span::styled(
                "● 目前無課",
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ));
        }

        spans.push(Span::styled("  │  ", Style::default().fg(Color::White)));

        // Upcoming
        if let Some((b, days_ahead)) = upcoming {
            spans.push(Span::styled(
                "○ 下一堂 ",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                format!("{} ", b.course.name.trim()),
                Style::default()
                    .fg(Color::White)
                    .add_modifier(Modifier::BOLD),
            ));

            let time_str = if let Some((start_t, _)) = b.time_range(active_periods) {
                let start_fmt = start_t.format("%H:%M").to_string();
                if *days_ahead == 0 {
                    start_fmt
                } else {
                    let day_short = b.course.day.replace("星期", "週");
                    format!("{} {}", day_short, start_fmt)
                }
            } else {
                b.course.day.replace("星期", "週")
            };

            let detail = if !b.course.location.trim().is_empty() {
                format!("({} / {})", time_str, b.course.location.trim())
            } else {
                format!("({})", time_str)
            };
            spans.push(Span::styled(detail, Style::default().fg(Color::Cyan)));
        } else {
            spans.push(Span::styled(
                "○ 無後續課程",
                Style::default().fg(Color::Yellow),
            ));
        }

        Line::from(spans)
    }

    pub fn get_time_slot_constraints(
        active_periods: &[&str],
        n_has_course: bool,
    ) -> Vec<Constraint> {
        active_periods
            .iter()
            .map(|&p| {
                if !n_has_course && p == "N" {
                    Constraint::Length(1)
                } else {
                    Constraint::Fill(1)
                }
            })
            .collect()
    }

    pub fn get_day_slots(
        cache: &LocalCache,
        day_full_name: &str,
        active_periods: &[&str],
    ) -> Vec<Slot> {
        let mut slots: Vec<Slot> = Vec::new();
        let mut i = 0;
        while i < active_periods.len() {
            let p = active_periods[i];
            let mut found_course = None;
            for c in &cache.schedule {
                if c.day == day_full_name && period_includes(&c.period, p) {
                    found_course = Some(c.clone());
                    break;
                }
            }

            if let Some(c) = found_course {
                let mut span = 1;
                while i + (span as usize) < active_periods.len() {
                    let next_p = active_periods[i + (span as usize)];
                    if period_includes(&c.period, next_p) {
                        span += 1;
                    } else {
                        break;
                    }
                }
                slots.push(Slot {
                    span,
                    course: Some(c),
                    is_empty_n: false,
                });
                i += span as usize;
            } else {
                let is_empty_n = p == "N";
                slots.push(Slot {
                    span: 1,
                    course: None,
                    is_empty_n,
                });
                i += 1;
            }
        }
        slots
    }

    pub fn get_day_slot_constraints(slots: &[Slot], n_has_course: bool) -> Vec<Constraint> {
        slots
            .iter()
            .map(|s| {
                if !n_has_course && s.is_empty_n {
                    Constraint::Length(1)
                } else {
                    Constraint::Fill(s.span)
                }
            })
            .collect()
    }

    pub fn build_title(&self, schedule: &[Course]) -> Line<'static> {
        let schedule_preview = crate::ui::grades::calculate_schedule_credits(schedule);
        let mut spans = vec![Span::styled(
            " 課表",
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        )];

        if let Some(sem) = self.selected_semester() {
            spans.push(Span::styled(" [ ", Style::default().fg(Color::White)));
            spans.push(Span::styled(
                "◀",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                format!(" {} ", sem),
                Style::default()
                    .fg(Color::White)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                "▶",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(" ]", Style::default().fg(Color::White)));
            if let Some(parsed) = crate::api::models::parse_semester_key(sem)
                && parsed > crate::api::models::current_semester_struct()
            {
                spans.push(Span::styled(
                    " (下學期)",
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD),
                ));
            }
        }

        if schedule_preview.total > 0.0 {
            spans.push(Span::styled(
                format!(
                    " [{:.0} 門 / {:.0} 學分 (△{:.0} ◇{:.0} ▲{:.0} ★{:.0} ☆{:.0})]",
                    schedule_preview.courses_count,
                    schedule_preview.total,
                    schedule_preview.general_required,
                    schedule_preview.general_education,
                    schedule_preview.major_required,
                    schedule_preview.major_elective,
                    schedule_preview.outside_elective,
                ),
                Style::default().fg(Color::Cyan),
            ));
        }
        spans.push(Span::raw(" "));

        Line::from(spans)
    }

    pub(super) fn draw_schedule(
        &mut self,
        f: &mut Frame,
        area: ratatui::layout::Rect,
        cache: &LocalCache,
    ) {
        self.ensure_cursor_initialized(cache);

        if cache.schedule.is_empty() {
            let schedule_block = Block::default()
                .borders(Borders::TOP | Borders::BOTTOM)
                .title(self.build_title(&cache.schedule));
            let inner_area = schedule_block.inner(area);
            f.render_widget(schedule_block, area);

            let msg = if cache.last_updated == "Never" {
                "無快取資料，按 'u' 下載"
            } else {
                "查無課表資料"
            };
            f.render_widget(
                Paragraph::new(msg).alignment(ratatui::layout::Alignment::Center),
                inner_area,
            );
            return;
        }

        self.ensure_valid_cursor(cache);
        let (active_days, full_active_periods) = Self::get_grid_dims(cache);
        let n_has_course = cache
            .schedule
            .iter()
            .any(|c| period_includes(&c.period, "N"));

        let schedule_block = Block::default()
            .borders(Borders::TOP | Borders::BOTTOM)
            .title(self.build_title(&cache.schedule));
        let inner_area = schedule_block.inner(area);

        let content_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(1), Constraint::Min(0)])
            .split(inner_area);
        let status_area = content_chunks[0];
        let body_area = content_chunks[1];

        let unscheduled = Self::get_unscheduled_courses(cache);

        let (grid_area, unsched_area) = if !unscheduled.is_empty() {
            let split = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Min(0),
                    Constraint::Length((unscheduled.len() + 2) as u16),
                ])
                .split(body_area);
            (split[0], Some(split[1]))
        } else {
            (body_area, None)
        };

        let v_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(2), Constraint::Min(0)])
            .split(grid_area);

        let min_period_height = 4;
        let full_height_needed = if !n_has_course {
            full_active_periods.len().saturating_sub(1) * min_period_height + 1
        } else {
            full_active_periods.len() * min_period_height
        };
        let visible_periods = if (v_chunks[1].height as usize) >= full_height_needed {
            full_active_periods.len()
        } else {
            std::cmp::max(1, v_chunks[1].height as usize / min_period_height)
        };

        // Find end_period_idx if on a scheduled course to ensure complete visibility
        let all_blocks = Self::get_scheduled_blocks(cache);
        let selected_end_idx = if self.cursor.1 < full_active_periods.len() {
            all_blocks
                .iter()
                .find(|b| {
                    b.day_idx == self.cursor.0
                        && self.cursor.1 >= b.start_period_idx
                        && self.cursor.1 <= b.end_period_idx
                })
                .map(|b| b.end_period_idx)
                .unwrap_or(self.cursor.1)
        } else {
            self.cursor.1
        };

        if self.cursor.1 < self.offset_y {
            self.offset_y = self.cursor.1;
        } else if selected_end_idx >= self.offset_y + visible_periods {
            self.offset_y = selected_end_idx
                .saturating_sub(visible_periods)
                .saturating_add(1);
        }
        if self.offset_y + visible_periods > full_active_periods.len() {
            self.offset_y = full_active_periods.len().saturating_sub(visible_periods);
        }

        let active_periods = full_active_periods[self.offset_y
            ..std::cmp::min(self.offset_y + visible_periods, full_active_periods.len())]
            .to_vec();

        f.render_widget(schedule_block, area);

        // Render top status bar
        let (ongoing, upcoming) = Self::get_current_and_upcoming_courses(cache);
        let status_line = Self::build_status_line(&ongoing, &upcoming, &full_active_periods);
        f.render_widget(Paragraph::new(status_line), status_area);

        let mut h_constraints = vec![Constraint::Length(4)];
        let pct = 100 / active_days.len() as u16;
        for _ in 0..active_days.len() {
            h_constraints.push(Constraint::Percentage(pct));
        }

        let v_center = |height: u16, area: ratatui::layout::Rect| -> ratatui::layout::Rect {
            Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Min(0),
                    Constraint::Length(height),
                    Constraint::Min(0),
                ])
                .split(area)[1]
        };

        let header_cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(h_constraints.clone())
            .split(v_chunks[0]);
        f.render_widget(
            Paragraph::new("")
                .alignment(ratatui::layout::Alignment::Center)
                .style(
                    Style::default()
                        .add_modifier(Modifier::BOLD)
                        .fg(Color::Cyan),
                ),
            v_center(1, header_cols[0]),
        );
        for (col_idx, (d_short, _)) in active_days.iter().enumerate() {
            f.render_widget(
                Paragraph::new(*d_short)
                    .alignment(ratatui::layout::Alignment::Center)
                    .style(
                        Style::default()
                            .add_modifier(Modifier::BOLD)
                            .fg(Color::Cyan),
                    ),
                v_center(1, header_cols[col_idx + 1]),
            );
        }

        let cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(h_constraints)
            .split(v_chunks[1]);

        let time_constraints = Self::get_time_slot_constraints(&active_periods, n_has_course);
        let time_slots = Layout::default()
            .direction(Direction::Vertical)
            .constraints(time_constraints)
            .split(cols[0]);
        for (idx, p) in active_periods.iter().enumerate() {
            f.render_widget(
                Paragraph::new(*p)
                    .alignment(ratatui::layout::Alignment::Center)
                    .style(
                        Style::default()
                            .add_modifier(Modifier::BOLD)
                            .fg(Color::Cyan),
                    ),
                v_center(1, time_slots[idx]),
            );
        }

        let selected_course = self.get_selected_course(cache);
        for (col_idx, (_, fd)) in active_days.iter().enumerate() {
            let slots = Self::get_day_slots(cache, fd, &active_periods);
            let slot_constraints = Self::get_day_slot_constraints(&slots, n_has_course);
            let slot_areas = Layout::default()
                .direction(Direction::Vertical)
                .constraints(slot_constraints)
                .split(cols[col_idx + 1]);

            for (idx, slot) in slots.iter().enumerate() {
                let is_selected = self.cursor.0 == col_idx
                    && self.cursor.1 < full_active_periods.len()
                    && slot.course.as_ref().is_some_and(|c| {
                        if let Some(selected_c) = &selected_course {
                            c.name == selected_c.name
                                && c.day == selected_c.day
                                && c.period == selected_c.period
                        } else {
                            false
                        }
                    });

                let border_color = if is_selected {
                    Color::Yellow
                } else {
                    Color::White
                };
                let border_type = if is_selected {
                    BorderType::Double
                } else {
                    BorderType::Rounded
                };
                let block_style = Style::default().fg(border_color);

                if let Some(c) = &slot.course {
                    let block = Block::default()
                        .borders(Borders::ALL)
                        .border_type(border_type)
                        .border_style(block_style);
                    let inner_area = block.inner(slot_areas[idx]);
                    f.render_widget(block, slot_areas[idx]);

                    let text = vec![
                        Line::from(c.name.trim()).style(
                            Style::default()
                                .add_modifier(Modifier::BOLD)
                                .fg(if is_selected {
                                    Color::Yellow
                                } else {
                                    Color::Reset
                                }),
                        ),
                        Line::from(c.location.trim()).style(Style::default().fg(Color::Cyan)),
                    ];
                    f.render_widget(
                        Paragraph::new(text).alignment(ratatui::layout::Alignment::Center),
                        v_center(2, inner_area),
                    );
                }
            }
        }
        if let Some(u_area) = unsched_area {
            let mut lines = vec![Line::from(Span::styled(
                "--- Unscheduled / TBA Courses ---",
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ))];
            for (i, c) in unscheduled.iter().enumerate() {
                let is_selected = self.cursor.1 == full_active_periods.len() + i;
                let style = if is_selected {
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD)
                } else {
                    Style::default()
                };
                let instructor = if c.instructor.is_empty() {
                    "N/A"
                } else {
                    &c.instructor
                };
                let location = if c.location.is_empty() {
                    "N/A"
                } else {
                    &c.location
                };
                lines.push(
                    Line::from(format!(
                        " {} - {} ({})",
                        c.name.trim(),
                        location,
                        instructor
                    ))
                    .style(style),
                );
            }
            f.render_widget(Paragraph::new(lines), u_area);
        }
    }
}
