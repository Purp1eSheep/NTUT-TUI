use super::{AcademicModel, match_semester};
use crate::api::models::{SemesterGrades, SemesterRank};
use crate::ui::app::LocalCache;
use crate::ui::grades::{
    calculate_categorized_credits, calculate_overall_categorized_credits,
    calculate_overall_summary, calculate_schedule_credits, calculate_semester_summary,
    CategorizedCredits,
};
use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Cell, Paragraph, Row, Table},
};

#[inline]
pub(crate) fn bold(fg: Color) -> Style {
    Style::default().fg(fg).add_modifier(Modifier::BOLD)
}

impl AcademicModel {
    pub fn draw_academic(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        let block = Block::default()
            .borders(Borders::ALL)
            .border_type(BorderType::Rounded)
            .border_style(Style::default().fg(Color::Cyan))
            .title(Span::styled(" Academic Overview ", bold(Color::Yellow)));

        let inner = block.inner(area);
        f.render_widget(block, area);

        let has_data = !cache.grades.is_empty()
            || !cache.schedule.is_empty()
            || cache
                .student_info
                .as_ref()
                .map(|i| !i.ranks.is_empty())
                .unwrap_or(false);

        if !has_data {
            let msg = if cache.last_updated == "Never" {
                "No data cached. Press 'u' to fetch."
            } else {
                "No academic data found."
            };
            let chunks = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Length(inner.height.saturating_sub(1) / 2),
                    Constraint::Length(1),
                    Constraint::Min(0),
                ])
                .split(inner);
            f.render_widget(
                Paragraph::new(msg)
                    .style(Style::default().fg(Color::White))
                    .alignment(Alignment::Center),
                chunks[1],
            );
            return;
        }

        let schedule_preview = calculate_schedule_credits(&cache.schedule);
        let has_preview = schedule_preview.total > 0.0;
        let summary_height = if has_preview { 3 } else { 2 };

        let footer_lines = if has_preview { 2 } else { 1 };
        let footer_height = if inner.height >= summary_height + footer_lines + 3 {
            footer_lines + 1
        } else {
            0
        };

        let constraints = if footer_height > 0 {
            vec![
                Constraint::Length(summary_height),
                Constraint::Min(0),
                Constraint::Length(footer_height),
            ]
        } else {
            vec![
                Constraint::Length(summary_height),
                Constraint::Min(0),
            ]
        };

        // Layout: top summary + body table (+ bottom footer)
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints(constraints)
            .split(inner);

        // ── Top summary ──────────────────────────────────────────────────────
        let (total_sems, total_credits, passed_credits) =
            calculate_overall_summary(&cache.grades);

        // Latest GPA
        let latest_gpa = cache
            .student_info
            .as_ref()
            .and_then(|i| i.gpas.first())
            .map(|(_, g)| g.as_str())
            .unwrap_or("--");

        // Latest cumulative class rank
        let latest_class_cum = cache
            .student_info
            .as_ref()
            .and_then(|i| i.ranks.first())
            .map(|r| r.class_cum.as_str())
            .unwrap_or("--");

        let latest_dept_cum = cache
            .student_info
            .as_ref()
            .and_then(|i| i.ranks.first())
            .map(|r| r.dept_cum.as_str())
            .unwrap_or("--");

        let pass_rate = if total_credits > 0.0 {
            format!("{:.1}%", (passed_credits / total_credits) * 100.0)
        } else {
            "--".to_string()
        };

        let cat_total = calculate_overall_categorized_credits(&cache.grades);

        let fmt_c_val = |passed: f32, total: f32| -> String {
            if passed == total {
                if passed.fract() == 0.0 {
                    format!("{:.0}", passed)
                } else {
                    format!("{:.1}", passed)
                }
            } else if passed.fract() == 0.0 && total.fract() == 0.0 {
                format!("{:.0}/{:.0}", passed, total)
            } else {
                format!("{:.1}/{:.1}", passed, total)
            }
        };

        let summary_line1 = Line::from(vec![
            Span::raw(" "),
            Span::styled("總學期: ", Style::default().fg(Color::White)),
            Span::styled(format!("{}  ", total_sems), bold(Color::Cyan)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("通過率: ", Style::default().fg(Color::White)),
            Span::styled(format!("{}  ", pass_rate), bold(Color::Magenta)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("歷年 GPA: ", Style::default().fg(Color::White)),
            Span::styled(format!("{}  ", latest_gpa), bold(Color::Cyan)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("班排(歷年): ", Style::default().fg(Color::White)),
            Span::styled(format!("{}  ", latest_class_cum), bold(Color::Yellow)),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("系排(歷年): ", Style::default().fg(Color::White)),
            Span::styled(latest_dept_cum, bold(Color::Green)),
        ]);

        let divider = Line::from(Span::styled(
            "─".repeat(inner.width as usize),
            Style::default().fg(Color::Blue),
        ));

        let mut summary_lines = vec![summary_line1];
        if has_preview {
            let preview_line = Line::from(vec![
                Span::raw(" "),
                Span::styled("預覽若 All Pass: ", bold(Color::Yellow)),
                Span::styled(
                    format!(
                        "+{:.0} 學分 (△ 校必 +{:.0} │ ◇ 通識 +{:.0} │ ▲ 專必 +{:.0} │ ★ 專選 +{:.0} │ ☆ 系外 +{:.0})  ",
                        schedule_preview.total,
                        schedule_preview.general_required,
                        schedule_preview.general_education,
                        schedule_preview.major_required,
                        schedule_preview.major_elective,
                        schedule_preview.outside_elective,
                    ),
                    bold(Color::White),
                ),
                Span::styled("│  預計累計總實得: ", Style::default().fg(Color::White)),
                Span::styled(
                    format!("{:.1} 學分", passed_credits + schedule_preview.total),
                    bold(Color::Green),
                ),
            ]);
            summary_lines.push(preview_line);
        }
        summary_lines.push(divider);

        f.render_widget(Paragraph::new(summary_lines), chunks[0]);

        // ── Body table ───────────────────────────────────────────────────────
        let body = chunks[1];

        let header = Row::new(vec![
            "   學期 (Semester)",
            "均分",
            "歷年GPA",
            "△校必",
            "◇通識",
            "▲專必",
            "★專選",
            "☆系外",
            "實得/修習",
            "班排(學期)",
            "班排(歷年)",
            "系排(歷年)",
        ])
        .style(bold(Color::Cyan))
        .bottom_margin(1);

        // Build rows by iterating over grades semesters (authoritative order)
        let total = Self::row_count(cache);
        if total == 0 {
            return;
        }
        if self.selected_index >= total {
            self.selected_index = total - 1;
        }

        let empty_rank = SemesterRank::default();
        let empty_grades = SemesterGrades::default();

        let mut rows: Vec<Row> = Vec::new();

        // Collect all semester labels from grades + ranks (union, de-duped)
        // Use grades as primary ordering; append rank-only semesters after.
        let grade_sems: Vec<&SemesterGrades> = cache.grades.iter().collect();
        let rank_list: &[SemesterRank] = cache
            .student_info
            .as_ref()
            .map(|i| i.ranks.as_slice())
            .unwrap_or(&[]);
        let gpa_list: &[(String, String)] = cache
            .student_info
            .as_ref()
            .map(|i| i.gpas.as_slice())
            .unwrap_or(&[]);

        // Build index: for each grade semester find matching rank + gpa
        let paired: Vec<(&SemesterGrades, Option<&SemesterRank>, Option<&str>)> = grade_sems
            .iter()
            .map(|sg| {
                let rank = rank_list
                    .iter()
                    .find(|r| match_semester(&sg.semester, &r.semester));
                let gpa = gpa_list
                    .iter()
                    .find(|(sem, _)| match_semester(&sg.semester, sem))
                    .map(|(_, g)| g.as_str());
                (*sg, rank, gpa)
            })
            .collect();

        // Append rank entries not covered by grades
        let extra_ranks: Vec<_> = rank_list
            .iter()
            .filter(|r| {
                !grade_sems
                    .iter()
                    .any(|sg| match_semester(&sg.semester, &r.semester))
            })
            .collect();
        let extra_pairs: Vec<(&SemesterGrades, Option<&SemesterRank>, Option<&str>)> = extra_ranks
            .iter()
            .map(|r| {
                let gpa = gpa_list
                    .iter()
                    .find(|(sem, _)| match_semester(sem, &r.semester))
                    .map(|(_, g)| g.as_str());
                (&empty_grades as &SemesterGrades, Some(*r), gpa)
            })
            .collect();

        let all_rows: Vec<_> = paired.into_iter().chain(extra_pairs.into_iter()).collect();
        let display_total = all_rows.len() + if has_preview { 1 } else { 0 };

        if self.selected_index >= display_total && display_total > 0 {
            self.selected_index = display_total - 1;
        }

        if has_preview {
            let is_sel = self.selected_index == 0;
            let prefix = if is_sel { "> " } else { "  " };
            let preview_row = Row::new(vec![
                Cell::from(format!("{}本學期 (預覽)", prefix))
                    .style(bold(Color::Yellow)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(format!(" +{:.0}", schedule_preview.general_required))
                    .style(bold(Color::Magenta)),
                Cell::from(format!(" +{:.0}", schedule_preview.general_education))
                    .style(bold(Color::LightBlue)),
                Cell::from(format!(" +{:.0}", schedule_preview.major_required))
                    .style(bold(Color::Cyan)),
                Cell::from(format!(" +{:.0}", schedule_preview.major_elective))
                    .style(bold(Color::Green)),
                Cell::from(format!(" +{:.0}", schedule_preview.outside_elective))
                    .style(bold(Color::Yellow)),
                Cell::from(format!(" +{:.0}", schedule_preview.total))
                    .style(bold(Color::Yellow)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
            ])
            .style(if is_sel {
                Style::default().add_modifier(Modifier::BOLD)
            } else {
                Style::default()
            });

            rows.push(preview_row);
        }

        let offset = if has_preview { 1 } else { 0 };
        for (i, (sg, rank, gpa)) in all_rows.into_iter().enumerate() {
            let is_sel = (i + offset) == self.selected_index;
            let prefix = if is_sel { "> " } else { "  " };
            let name_style = if is_sel {
                bold(Color::Yellow)
            } else {
                Style::default().fg(Color::White)
            };

            // Semester label: prefer grades semester name, fall back to rank semester
            let sem_label = if !sg.semester.is_empty() {
                sg.semester.clone()
            } else {
                rank.map(|r| r.semester.clone()).unwrap_or_default()
            };

            // Weighted avg & categorized credits from grades
            let (avg_str, sem_cat_opt) = if sg.grades.is_empty() {
                ("--".to_string(), None)
            } else {
                let s = calculate_semester_summary(&sg.grades);
                let cat = calculate_categorized_credits(&sg.grades);
                (
                    s.weighted_avg
                        .map(|a| format!("{:.1}", a))
                        .unwrap_or_else(|| "--".to_string()),
                    Some(cat),
                )
            };

            let r = rank.unwrap_or(&empty_rank);
            let cum_gpa = gpa.unwrap_or("--");

            let fmt_c = |c: Option<&CategorizedCredits>,
                         field: fn(&CategorizedCredits) -> (f32, f32)|
             -> String {
                match c {
                    Some(cat) => {
                        let (passed, total) = field(cat);
                        if total == 0.0 {
                            "--".to_string()
                        } else if passed == total {
                            if passed.fract() == 0.0 {
                                format!("{:.0}", passed)
                            } else {
                                format!("{:.1}", passed)
                            }
                        } else if passed.fract() == 0.0 && total.fract() == 0.0 {
                            format!("{:.0}/{:.0}", passed, total)
                        } else {
                            format!("{:.1}/{:.1}", passed, total)
                        }
                    }
                    None => "--".to_string(),
                }
            };

            let gen_req_str = fmt_c(sem_cat_opt.as_ref(), |c| c.general_required);
            let gen_edu_str = fmt_c(sem_cat_opt.as_ref(), |c| c.general_education);
            let maj_req_str = fmt_c(sem_cat_opt.as_ref(), |c| c.major_required);
            let maj_ele_str = fmt_c(sem_cat_opt.as_ref(), |c| c.major_elective);
            let out_ele_str = fmt_c(sem_cat_opt.as_ref(), |c| c.outside_elective);
            let tot_cred_str = fmt_c(sem_cat_opt.as_ref(), |c| {
                (c.total_passed(), c.total_taken())
            });

            let row_style = if is_sel {
                Style::default().add_modifier(Modifier::BOLD)
            } else {
                Style::default()
            };

            rows.push(
                Row::new(vec![
                    Cell::from(format!("{}{}", prefix, sem_label)).style(name_style),
                    Cell::from(format!(" {}", avg_str)).style(Style::default().fg(Color::White)),
                    Cell::from(format!(" {}", cum_gpa)).style(bold(Color::White)),
                    Cell::from(format!(" {}", gen_req_str)).style(bold(Color::Magenta)),
                    Cell::from(format!(" {}", gen_edu_str)).style(bold(Color::LightBlue)),
                    Cell::from(format!(" {}", maj_req_str)).style(bold(Color::Cyan)),
                    Cell::from(format!(" {}", maj_ele_str)).style(bold(Color::Green)),
                    Cell::from(format!(" {}", out_ele_str)).style(bold(Color::Yellow)),
                    Cell::from(format!(" {}", tot_cred_str)).style(bold(Color::Yellow)),
                    Cell::from(format!(
                        " {}",
                        if r.class_sem.is_empty() {
                            "--"
                        } else {
                            &r.class_sem
                        }
                    ))
                    .style(bold(Color::Yellow)),
                    Cell::from(format!(
                        " {}",
                        if r.class_cum.is_empty() {
                            "--"
                        } else {
                            &r.class_cum
                        }
                    ))
                    .style(bold(Color::Green)),
                    Cell::from(format!(
                        " {}",
                        if r.dept_cum.is_empty() {
                            "--"
                        } else {
                            &r.dept_cum
                        }
                    ))
                    .style(bold(Color::Magenta)),
                ])
                .style(row_style),
            );
        }

        // Scroll
        let visible = body.height.saturating_sub(2) as usize;
        if self.selected_index < self.scroll {
            self.scroll = self.selected_index;
        } else if self.selected_index >= self.scroll + visible {
            self.scroll = self.selected_index.saturating_sub(visible.saturating_sub(1));
        }

        let widths = [
            Constraint::Percentage(24),
            Constraint::Percentage(5),
            Constraint::Percentage(8),
            Constraint::Percentage(5),
            Constraint::Percentage(5),
            Constraint::Percentage(5),
            Constraint::Percentage(5),
            Constraint::Percentage(5),
            Constraint::Percentage(9),
            Constraint::Percentage(10),
            Constraint::Percentage(10),
            Constraint::Percentage(9),
        ];

        let display_rows: Vec<Row> = rows.into_iter().skip(self.scroll).collect();
        let table = Table::new(display_rows, widths).header(header);
        f.render_widget(table, body);

        if footer_height > 0 && chunks.len() > 2 {
            let footer_chunks = Layout::default()
                .direction(Direction::Vertical)
                .constraints([Constraint::Length(1), Constraint::Length(footer_lines)])
                .split(chunks[2]);

            let bottom_divider = Paragraph::new(Line::from(Span::styled(
                "─".repeat(inner.width as usize),
                Style::default().fg(Color::Blue),
            )));
            f.render_widget(bottom_divider, footer_chunks[0]);

            let earned_label = if has_preview {
                "   總計 (已得)"
            } else {
                "   總計 (Total)"
            };

            let mut footer_rows = vec![Row::new(vec![
                Cell::from(earned_label).style(bold(Color::Yellow)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(format!(" {}", latest_gpa)).style(bold(Color::Cyan)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(cat_total.general_required.0, cat_total.general_required.1)
                ))
                .style(bold(Color::Magenta)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(cat_total.general_education.0, cat_total.general_education.1)
                ))
                .style(bold(Color::LightBlue)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(cat_total.major_required.0, cat_total.major_required.1)
                ))
                .style(bold(Color::Cyan)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(cat_total.major_elective.0, cat_total.major_elective.1)
                ))
                .style(bold(Color::Green)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(cat_total.outside_elective.0, cat_total.outside_elective.1)
                ))
                .style(bold(Color::Yellow)),
                Cell::from(format!(
                    " {}",
                    fmt_c_val(passed_credits, total_credits)
                ))
                .style(bold(Color::Yellow)),
                Cell::from(" --").style(Style::default().fg(Color::White)),
                Cell::from(format!(
                    " {}",
                    if latest_class_cum.is_empty() {
                        "--"
                    } else {
                        latest_class_cum
                    }
                ))
                .style(bold(Color::Yellow)),
                Cell::from(format!(
                    " {}",
                    if latest_dept_cum.is_empty() {
                        "--"
                    } else {
                        latest_dept_cum
                    }
                ))
                .style(bold(Color::Green)),
            ])];

            if has_preview {
                footer_rows.push(Row::new(vec![
                    Cell::from("   預計 (All Pass)").style(bold(Color::Green)),
                    Cell::from(" --").style(Style::default().fg(Color::White)),
                    Cell::from(" --").style(Style::default().fg(Color::White)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            cat_total.general_required.0 + schedule_preview.general_required,
                            cat_total.general_required.1 + schedule_preview.general_required,
                        )
                    ))
                    .style(bold(Color::Magenta)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            cat_total.general_education.0 + schedule_preview.general_education,
                            cat_total.general_education.1 + schedule_preview.general_education,
                        )
                    ))
                    .style(bold(Color::LightBlue)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            cat_total.major_required.0 + schedule_preview.major_required,
                            cat_total.major_required.1 + schedule_preview.major_required,
                        )
                    ))
                    .style(bold(Color::Cyan)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            cat_total.major_elective.0 + schedule_preview.major_elective,
                            cat_total.major_elective.1 + schedule_preview.major_elective,
                        )
                    ))
                    .style(bold(Color::Green)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            cat_total.outside_elective.0 + schedule_preview.outside_elective,
                            cat_total.outside_elective.1 + schedule_preview.outside_elective,
                        )
                    ))
                    .style(bold(Color::Yellow)),
                    Cell::from(format!(
                        " {}",
                        fmt_c_val(
                            passed_credits + schedule_preview.total,
                            total_credits + schedule_preview.total,
                        )
                    ))
                    .style(bold(Color::Yellow)),
                    Cell::from(" --").style(Style::default().fg(Color::White)),
                    Cell::from(" --").style(Style::default().fg(Color::White)),
                    Cell::from(" --").style(Style::default().fg(Color::White)),
                ]));
            }

            let footer_table = Table::new(footer_rows, widths);
            f.render_widget(footer_table, footer_chunks[1]);
        }
    }
}
