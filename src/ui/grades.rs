use crate::api::models::{Grade, SemesterGrades};
use crate::ui::app::LocalCache;
use crate::ui::submodel::SubModel;
use crossterm::event::{KeyCode, KeyEvent};
use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Cell, Paragraph, Row, Table},
};

#[derive(Default, Debug, Clone, PartialEq)]
pub struct SemesterSummary {
    pub total_credits: f32,
    pub passed_credits: f32,
    pub weighted_avg: Option<f32>,
}

pub fn is_passed(grade: &Grade) -> bool {
    if grade.score.contains("通過") {
        return true;
    }
    if let Ok(score) = grade.score.parse::<f32>() {
        return score >= 60.0;
    }
    false
}

pub fn calculate_semester_summary(grades: &[Grade]) -> SemesterSummary {
    let mut total_credits = 0.0;
    let mut passed_credits = 0.0;
    let mut weighted_sum = 0.0;
    let mut scored_credits = 0.0;

    for g in grades {
        let cred = g.credits.parse::<f32>().unwrap_or(0.0);
        total_credits += cred;
        if is_passed(g) {
            passed_credits += cred;
        }

        if let Ok(score) = g.score.parse::<f32>() {
            weighted_sum += score * cred;
            scored_credits += cred;
        }
    }

    let weighted_avg = if scored_credits > 0.0 {
        Some(weighted_sum / scored_credits)
    } else {
        None
    };

    SemesterSummary {
        total_credits,
        passed_credits,
        weighted_avg,
    }
}

pub fn calculate_overall_summary(semesters: &[SemesterGrades]) -> (usize, f32, f32) {
    let total_semesters = semesters.len();
    let mut total_credits = 0.0;
    let mut passed_credits = 0.0;

    for s in semesters {
        for g in &s.grades {
            let cred = g.credits.parse::<f32>().unwrap_or(0.0);
            total_credits += cred;
            if is_passed(g) {
                passed_credits += cred;
            }
        }
    }

    (total_semesters, total_credits, passed_credits)
}

#[derive(Clone, Debug, PartialEq)]
pub struct SelectableGradeItem {
    pub semester_idx: usize,
    pub grade_idx: usize,
    pub semester_title: String,
    pub grade: Grade,
}

#[derive(Default)]
pub struct GradesModel {
    pub selected_index: usize,
    pub scroll: usize,
}

impl GradesModel {
    pub fn get_flattened_items(cache: &LocalCache) -> Vec<SelectableGradeItem> {
        let mut items = Vec::new();
        for (s_idx, s) in cache.grades.iter().enumerate() {
            for (g_idx, g) in s.grades.iter().enumerate() {
                items.push(SelectableGradeItem {
                    semester_idx: s_idx,
                    grade_idx: g_idx,
                    semester_title: s.semester.clone(),
                    grade: g.clone(),
                });
            }
        }
        items
    }

    pub fn select_previous(&mut self, total_items: usize) {
        if total_items == 0 {
            self.selected_index = 0;
            return;
        }
        if self.selected_index > 0 {
            self.selected_index -= 1;
        }
    }

    pub fn select_next(&mut self, total_items: usize) {
        if total_items == 0 {
            self.selected_index = 0;
            return;
        }
        if self.selected_index + 1 < total_items {
            self.selected_index += 1;
        }
    }

    pub fn update_scroll(&mut self, visible_lines: usize, item_row_indices: &[usize]) {
        if item_row_indices.is_empty() || visible_lines == 0 {
            self.scroll = 0;
            return;
        }

        let current_target = self.selected_index.min(item_row_indices.len().saturating_sub(1));
        let selected_row = item_row_indices[current_target];

        // Ensure selected row is within visible range [scroll, scroll + visible_lines)
        if selected_row < self.scroll {
            self.scroll = selected_row;
        } else if selected_row >= self.scroll + visible_lines {
            self.scroll = selected_row.saturating_sub(visible_lines.saturating_sub(1));
        }
    }
}

impl SubModel for GradesModel {
    fn update(&mut self, key: KeyEvent, cache: &LocalCache) {
        let items = Self::get_flattened_items(cache);
        let total_items = items.len();

        match key.code {
            KeyCode::Down
            | KeyCode::Char('j')
            | KeyCode::Char('J')
            | KeyCode::Char('s')
            | KeyCode::Char('S') => {
                self.select_next(total_items);
            }
            KeyCode::Up
            | KeyCode::Char('k')
            | KeyCode::Char('K')
            | KeyCode::Char('w')
            | KeyCode::Char('W') => {
                self.select_previous(total_items);
            }
            _ => {}
        }
    }

    fn draw(&mut self, f: &mut Frame, area: Rect, cache: &LocalCache) {
        let block = Block::default()
            .borders(Borders::ALL)
            .border_type(BorderType::Rounded)
            .border_style(Style::default().fg(Color::Cyan))
            .title(Span::styled(
                " Academic Grades ",
                Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
            ));

        let inner_area = block.inner(area);
        f.render_widget(block, area);

        if cache.grades.is_empty() {
            let msg = if cache.last_updated == "Never" {
                "No data cached. Press 'u' to fetch your academic grades."
            } else {
                "No academic grades data found."
            };
            let empty_para = Paragraph::new(msg)
                .style(Style::default().fg(Color::White))
                .alignment(Alignment::Center);

            let empty_chunks = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Length(inner_area.height.saturating_sub(1) / 2),
                    Constraint::Length(1),
                    Constraint::Min(0),
                ])
                .split(inner_area);

            f.render_widget(empty_para, empty_chunks[1]);
            return;
        }

        let items = Self::get_flattened_items(cache);
        if self.selected_index >= items.len() && !items.is_empty() {
            self.selected_index = items.len() - 1;
        }

        // Layout: Top Summary Bar (2 lines) and Body (min 0)
        let main_chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Length(2), Constraint::Min(0)])
            .split(inner_area);

        // 1. Top Summary Bar
        let (total_sems, total_credits, passed_credits) = calculate_overall_summary(&cache.grades);
        let summary_spans = vec![
            Span::raw(" "),
            Span::styled("總學期數: ", Style::default().fg(Color::White)),
            Span::styled(
                format!("{}  ", total_sems),
                Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
            ),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("總修學分: ", Style::default().fg(Color::White)),
            Span::styled(
                format!("{:.1}  ", total_credits),
                Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
            ),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("已通過學分: ", Style::default().fg(Color::White)),
            Span::styled(
                format!("{:.1}  ", passed_credits),
                Style::default().fg(Color::Green).add_modifier(Modifier::BOLD),
            ),
            Span::styled("│  ", Style::default().fg(Color::White)),
            Span::styled("通過率: ", Style::default().fg(Color::White)),
            Span::styled(
                if total_credits > 0.0 {
                    format!("{:.1}%", (passed_credits / total_credits) * 100.0)
                } else {
                    "--".to_string()
                },
                Style::default().fg(Color::Magenta).add_modifier(Modifier::BOLD),
            ),
        ];

        let summary_para = Paragraph::new(vec![
            Line::from(summary_spans),
            Line::from(Span::styled(
                "─".repeat(inner_area.width as usize),
                Style::default().fg(Color::Blue),
            )),
        ]);
        f.render_widget(summary_para, main_chunks[0]);

        // 2. Body Table
        let body_area = main_chunks[1];
        let header = Row::new(vec![
            "   課程名稱 (Course Name)",
            "修別 (Type)",
            "學分 (Credits)",
            "成績 (Score)",
            "狀態 (Status)",
        ])
        .style(
            Style::default()
                .add_modifier(Modifier::BOLD)
                .fg(Color::Cyan),
        )
        .bottom_margin(1);

        let mut rows = Vec::new();
        let mut item_row_indices = Vec::new();
        let mut current_item_idx = 0;

        for sg in &cache.grades {
            let sem_summary = calculate_semester_summary(&sg.grades);
            let avg_str = if let Some(avg) = sem_summary.weighted_avg {
                format!("  加權平均: {:.1}", avg)
            } else {
                String::new()
            };

            let header_text = format!(
                "◆ {} [修習: {:.1} / 及格: {:.1}{}]",
                sg.semester, sem_summary.total_credits, sem_summary.passed_credits, avg_str
            );

            rows.push(
                Row::new(vec![
                    Cell::from(header_text).style(
                        Style::default()
                            .add_modifier(Modifier::BOLD)
                            .fg(Color::Yellow),
                    ),
                    Cell::from(""),
                    Cell::from(""),
                    Cell::from(""),
                    Cell::from(""),
                ])
                .bottom_margin(0),
            );

            for g in &sg.grades {
                let is_selected = current_item_idx == self.selected_index;
                item_row_indices.push(rows.len());

                let prefix = if is_selected { "> " } else { "  " };
                let name_color = if is_selected {
                    Color::Yellow
                } else {
                    Color::White
                };
                let name_modifier = if is_selected {
                    Modifier::BOLD
                } else {
                    Modifier::empty()
                };

                let type_color = match g.required_elective.trim() {
                    "必" => Color::Cyan,
                    "選" => Color::Magenta,
                    "通" => Color::Blue,
                    _ => Color::White,
                };

                let (score_text, score_color, status_text, status_color) = if g.score.is_empty() {
                    (
                        "--".to_string(),
                        Color::Yellow,
                        "評分中".to_string(),
                        Color::Yellow,
                    )
                } else if g.score.contains("通過") {
                    (
                        g.score.clone(),
                        Color::Green,
                        "通過".to_string(),
                        Color::Green,
                    )
                } else if let Ok(score_val) = g.score.parse::<f32>() {
                    if score_val >= 60.0 {
                        (
                            format!("{:.0}", score_val),
                            Color::Green,
                            "及格".to_string(),
                            Color::Green,
                        )
                    } else {
                        (
                            format!("{:.0}", score_val),
                            Color::Red,
                            "不及格".to_string(),
                            Color::Red,
                        )
                    }
                } else {
                    (
                        g.score.clone(),
                        Color::White,
                        "--".to_string(),
                        Color::White,
                    )
                };

                let row_style = if is_selected {
                    Style::default().add_modifier(Modifier::BOLD)
                } else {
                    Style::default()
                };

                let row = Row::new(vec![
                    Cell::from(format!("{}{}", prefix, g.name)).style(
                        Style::default()
                            .fg(name_color)
                            .add_modifier(name_modifier),
                    ),
                    Cell::from(format!(" {}", g.required_elective)).style(
                        Style::default()
                            .fg(type_color)
                            .add_modifier(Modifier::BOLD),
                    ),
                    Cell::from(format!(" {}", g.credits)).style(Style::default().fg(Color::White)),
                    Cell::from(format!(" {}", score_text)).style(
                        Style::default()
                            .fg(score_color)
                            .add_modifier(Modifier::BOLD),
                    ),
                    Cell::from(format!(" {}", status_text)).style(
                        Style::default()
                            .fg(status_color)
                            .add_modifier(Modifier::BOLD),
                    ),
                ])
                .style(row_style);

                rows.push(row);
                current_item_idx += 1;
            }

            // Semester divider spacer row
            rows.push(Row::new(vec![
                Cell::from(""),
                Cell::from(""),
                Cell::from(""),
                Cell::from(""),
                Cell::from(""),
            ]));
        }

        // Available height for table data rows (area height minus header and bottom margin: 2 lines)
        let visible_lines = body_area.height.saturating_sub(2) as usize;
        self.update_scroll(visible_lines, &item_row_indices);

        let widths = [
            Constraint::Percentage(45),
            Constraint::Percentage(12),
            Constraint::Percentage(13),
            Constraint::Percentage(15),
            Constraint::Percentage(15),
        ];

        let display_rows: Vec<Row> = rows.into_iter().skip(self.scroll).collect();
        let table = Table::new(display_rows, widths).header(header);
        f.render_widget(table, body_area);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ratatui::backend::TestBackend;
    use ratatui::Terminal;

    fn make_test_cache() -> LocalCache {
        LocalCache {
            schedule: Vec::new(),
            last_updated: "2026-09-21 12:00".to_string(),
            grades: vec![
                SemesterGrades {
                    semester: "114 學年度 第 2 學期 (2026 - Spring)".to_string(),
                    grades: vec![
                        Grade {
                            name: "微算機系統".to_string(),
                            required_elective: "必".to_string(),
                            credits: "3.0".to_string(),
                            score: "91".to_string(),
                        },
                        Grade {
                            name: "軟體工程".to_string(),
                            required_elective: "選".to_string(),
                            credits: "3.0".to_string(),
                            score: "55".to_string(),
                        },
                        Grade {
                            name: "音樂概論".to_string(),
                            required_elective: "通".to_string(),
                            credits: "2.0".to_string(),
                            score: "".to_string(),
                        },
                    ],
                },
                SemesterGrades {
                    semester: "114 學年度 第 1 學期 (2025 - Fall)".to_string(),
                    grades: vec![Grade {
                        name: "體育".to_string(),
                        required_elective: "必".to_string(),
                        credits: "1.0".to_string(),
                        score: "通過".to_string(),
                    }],
                },
            ],
        }
    }

    #[test]
    fn test_calculate_semester_and_overall_summary() {
        let cache = make_test_cache();
        let sem0_summary = calculate_semester_summary(&cache.grades[0].grades);
        assert_eq!(sem0_summary.total_credits, 8.0);
        assert_eq!(sem0_summary.passed_credits, 3.0);
        // (91*3 + 55*3) / (3+3) = (273 + 165) / 6 = 438 / 6 = 73.0
        assert_eq!(sem0_summary.weighted_avg, Some(73.0));

        let (total_sems, total_credits, passed_credits) =
            calculate_overall_summary(&cache.grades);
        assert_eq!(total_sems, 2);
        assert_eq!(total_credits, 9.0);
        assert_eq!(passed_credits, 4.0);
    }

    #[test]
    fn test_selection_navigation() {
        let cache = make_test_cache();
        let mut model = GradesModel::default();
        let items = GradesModel::get_flattened_items(&cache);
        assert_eq!(items.len(), 4);

        // Initial selected is 0
        assert_eq!(model.selected_index, 0);

        // Down / j key
        model.update(
            KeyEvent::new(KeyCode::Down, crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 1);

        model.update(
            KeyEvent::new(KeyCode::Char('j'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 2);

        model.update(
            KeyEvent::new(KeyCode::Char('j'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 3);

        // Cannot go past end
        model.update(
            KeyEvent::new(KeyCode::Down, crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 3);

        // Up / k key
        model.update(
            KeyEvent::new(KeyCode::Up, crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 2);

        model.update(
            KeyEvent::new(KeyCode::Char('k'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 1);

        model.update(
            KeyEvent::new(KeyCode::Char('k'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 0);

        // Cannot go below 0
        model.update(
            KeyEvent::new(KeyCode::Up, crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 0);

        // s / w key
        model.update(
            KeyEvent::new(KeyCode::Char('s'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 1);

        model.update(
            KeyEvent::new(KeyCode::Char('w'), crossterm::event::KeyModifiers::NONE),
            &cache,
        );
        assert_eq!(model.selected_index, 0);
    }

    #[test]
    fn test_auto_scroll() {
        let mut model = GradesModel::default();
        let item_rows = vec![1, 2, 3, 5, 6, 7, 8, 10]; // Simulated row positions
        let visible_lines = 4;

        model.selected_index = 0;
        model.update_scroll(visible_lines, &item_rows);
        assert_eq!(model.scroll, 0);

        // Select item at row index 5 (which is item 3)
        model.selected_index = 3; // row 5
        model.update_scroll(visible_lines, &item_rows);
        // Row 5 with visible_lines=4 -> 5 - (4 - 1) = 2
        assert_eq!(model.scroll, 2);

        // Scroll back up
        model.selected_index = 0; // row 1
        model.update_scroll(visible_lines, &item_rows);
        assert_eq!(model.scroll, 1);
    }

    #[test]
    fn test_render_no_dark_gray_and_cursor_prefix() {
        let cache = make_test_cache();
        let mut model = GradesModel::default();
        let backend = TestBackend::new(80, 24);
        let mut terminal = Terminal::new(backend).unwrap();

        terminal
            .draw(|f| {
                model.draw(f, f.area(), &cache);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();

        // 1. Verify that Color::DarkGray is NOT present anywhere in buffer
        for cell in buffer.content() {
            assert_ne!(
                cell.fg,
                Color::DarkGray,
                "Found prohibited Color::DarkGray in fg"
            );
            assert_ne!(
                cell.bg,
                Color::DarkGray,
                "Found prohibited Color::DarkGray in bg"
            );
        }

        // 2. Verify cursor prefix "> " on selected item
        let mut text_output = String::new();
        for y in 0..buffer.area.height {
            for x in 0..buffer.area.width {
                let cell = &buffer[(x, y)];
                text_output.push_str(cell.symbol());
            }
            text_output.push('\n');
        }

        // In ratatui Buffer, double-width CJK characters may have empty spacer cells between them.
        let compact_text: String = text_output.chars().filter(|c| !c.is_whitespace()).collect();
        assert!(
            compact_text.contains(">微算機系統"),
            "Expected cursor prefix '>微算機系統' for selected index 0. Compact text:\n{}",
            compact_text
        );
        assert!(
            text_output.contains("Academic Grades"),
            "Expected title Academic Grades"
        );
        assert!(
            compact_text.contains("總學期數:2"),
            "Expected summary bar with 總學期數: 2"
        );
    }
}

