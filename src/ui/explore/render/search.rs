use ratatui::{
    Frame,
    layout::{Alignment, Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, Paragraph, Row, Table, TableState, Wrap},
};

use crate::api::models::Course;
use crate::ui::explore::search::{CourseSearchState, is_course_planned};
use crate::ui::settings::Language;

use super::{selected_row_style, trim_str};

pub(super) fn draw_search_view(
    f: &mut Frame,
    area: Rect,
    state: &CourseSearchState,
    planned: &[Course],
    lang: Language,
) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3), // Search bar & filter status
            Constraint::Min(0),    // Results list & detail
        ])
        .split(area);

    let edit_indicator = match (state.is_editing_query, lang) {
        (true, Language::ZhTw) => Span::styled(
            " [輸入中 - Enter 鎖定 / Esc 退出] ",
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ),
        (false, Language::ZhTw) => Span::styled(
            " [按 / 或 i 開始搜尋 | c 清除] ",
            Style::default().fg(Color::Cyan),
        ),
        (true, Language::EnUs) => Span::styled(
            " [Editing - Enter Lock / Esc Exit] ",
            Style::default()
                .fg(Color::Yellow)
                .add_modifier(Modifier::BOLD),
        ),
        (false, Language::EnUs) => Span::styled(
            " [/ or i: Search | c: Clear] ",
            Style::default().fg(Color::Cyan),
        ),
    };

    let (title_prefix, kw_lbl, placeholder, lang_lbl, type_lbl, all_types, count_text) = match lang
    {
        Language::ZhTw => (
            " 搜尋課程 ",
            "關鍵字: ",
            "(按 / 輸入課名、代碼、教師、教室或向度...)",
            "  |  語言: ",
            "  |  類別: ",
            "全部",
            format!("  |  共計 {} 筆", state.filtered_courses.len()),
        ),
        Language::EnUs => (
            " Search Courses ",
            "Query: ",
            "(Press / to search by name, code, teacher, room...)",
            "  |  Lang: ",
            "  |  Type: ",
            "All",
            format!("  |  {} found", state.filtered_courses.len()),
        ),
    };

    let search_title = Line::from(vec![Span::raw(title_prefix), edit_indicator]);
    let query_display = if state.is_editing_query {
        format!("{}_", state.query)
    } else if state.query.is_empty() {
        placeholder.to_string()
    } else {
        state.query.clone()
    };

    let search_line = Line::from(vec![
        Span::styled(kw_lbl, Style::default().fg(Color::Cyan)),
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
        Span::raw(lang_lbl),
        Span::styled(
            format!("[{}] (l)", state.language_filter.label(lang)),
            Style::default().fg(Color::Green),
        ),
        Span::raw(type_lbl),
        Span::styled(
            format!(
                "[{}] (t)",
                state.type_filter.as_deref().unwrap_or(all_types)
            ),
            Style::default().fg(Color::Yellow),
        ),
        Span::raw(count_text),
    ]);

    let search_block = Block::default()
        .borders(Borders::ALL)
        .title(search_title)
        .border_style(if state.is_editing_query {
            Style::default().fg(Color::Yellow)
        } else {
            Style::default().fg(Color::White)
        });

    f.render_widget(Paragraph::new(search_line).block(search_block), chunks[0]);

    let view_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(60), Constraint::Percentage(40)])
        .split(chunks[1]);

    let headers = match lang {
        Language::ZhTw => vec![
            "代碼",
            "類別",
            "課程名稱",
            "授課教師",
            "時間",
            "教室",
            "學分",
            "暫選",
        ],
        Language::EnUs => vec![
            "Code", "Type", "Course", "Teacher", "Time", "Room", "Cr", "Plan",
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
    let planned_label = match lang {
        Language::ZhTw => "● 已暫選",
        Language::EnUs => "● Plan",
    };

    let rows: Vec<Row> = state
        .filtered_courses
        .iter()
        .enumerate()
        .map(|(idx, c)| {
            let is_selected = idx == state.selected_index;
            let row_style = if is_selected {
                sel_style
            } else {
                Style::default().fg(Color::White)
            };

            let type_span = if is_selected {
                Span::styled(&c.course_type, sel_style)
            } else {
                Span::styled(&c.course_type, Style::default().fg(Color::Yellow))
            };

            let planned_mark = if is_course_planned(&c.id, planned) {
                if is_selected {
                    Span::styled(planned_label, sel_style)
                } else {
                    Span::styled(
                        planned_label,
                        Style::default()
                            .fg(Color::Yellow)
                            .add_modifier(Modifier::BOLD),
                    )
                }
            } else {
                Span::raw("")
            };

            Row::new(vec![
                Span::raw(&c.code),
                type_span,
                Span::raw(trim_str(&c.name.zh, 16)),
                Span::raw(trim_str(&c.teachers_string(), 8)),
                Span::raw(c.formatted_time_slots()),
                Span::raw(trim_str(&c.classrooms_string(), 7)),
                Span::raw(&c.credit),
                planned_mark,
            ])
            .style(row_style)
        })
        .collect();

    let widths = [
        Constraint::Length(8),
        Constraint::Length(4),
        Constraint::Fill(3),
        Constraint::Fill(2),
        Constraint::Fill(2),
        Constraint::Fill(2),
        Constraint::Length(5),
        Constraint::Length(8),
    ];

    let list_title = if state.filtered_courses.is_empty() {
        match lang {
            Language::ZhTw => " 課程清單 (0 筆) ".to_string(),
            Language::EnUs => " Courses (0) ".to_string(),
        }
    } else {
        match lang {
            Language::ZhTw => format!(
                " 課程清單 ({}/{}) | ↑↓/jk 選擇 | Space 暫選 | ↵ 詳情 ",
                state.selected_index + 1,
                state.filtered_courses.len()
            ),
            Language::EnUs => format!(
                " Courses ({}/{}) | ↑↓/jk Move | Space Plan | ↵ Detail ",
                state.selected_index + 1,
                state.filtered_courses.len()
            ),
        }
    };

    let table = Table::new(rows, widths).header(header).block(
        Block::default()
            .borders(Borders::ALL)
            .title(list_title)
            .border_style(Style::default().fg(Color::White)),
    );

    let mut table_state = TableState::default();
    if !state.filtered_courses.is_empty() {
        table_state.select(Some(state.selected_index));
    }
    f.render_stateful_widget(table, view_chunks[0], &mut table_state);

    let detail_title = match lang {
        Language::ZhTw => " 課程詳細情報 ",
        Language::EnUs => " Course Details ",
    };

    if let Some(c) = state.selected_course() {
        let is_planned = is_course_planned(&c.id, planned);
        let toggle_action = match (is_planned, lang) {
            (true, Language::ZhTw) => "[Space/a] 從暫選移除",
            (false, Language::ZhTw) => "[Space/a] 加入模擬暫選",
            (true, Language::EnUs) => "[Space/a] Remove Plan",
            (false, Language::EnUs) => "[Space/a] Add to Plan",
        };
        let (
            name_lbl,
            en_lbl,
            code_lbl,
            id_lbl,
            cr_lbl,
            cr_unit,
            teacher_lbl,
            room_lbl,
            class_lbl,
            time_lbl,
            lang_field_lbl,
            default_lang,
            notes_lbl,
            no_notes,
            act_lbl,
            enter_lbl,
        ) = match lang {
            Language::ZhTw => (
                "課程名稱: ",
                "英文名稱: ",
                "課程代碼: ",
                "課號 ID: ",
                "學分: ",
                "學分",
                "授課教師: ",
                "上課教室: ",
                "開課班級: ",
                "排課節次: ",
                "授課語言: ",
                "中文",
                "備註說明 / 領域向度: ",
                "無備註",
                "⚡ 快捷操作: ",
                "[Enter] 查看完整大綱與評分",
            ),
            Language::EnUs => (
                "Course: ",
                "English: ",
                "Code: ",
                "ID: ",
                "Credits: ",
                "cr",
                "Teacher: ",
                "Classroom: ",
                "Class: ",
                "Time: ",
                "Language: ",
                "Chinese",
                "Notes / Category: ",
                "None",
                "⚡ Actions: ",
                "[Enter] View Syllabus & Roster",
            ),
        };

        let mut lines = vec![Line::from(vec![
            Span::styled(
                name_lbl,
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled(
                &c.name.zh,
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
        ])];

        if let Some(ref en) = c.name.en {
            lines.push(Line::from(vec![
                Span::styled(en_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(en),
            ]));
        }

        lines.extend(vec![
            Line::from(vec![
                Span::styled(code_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(&c.code),
                Span::raw("   "),
                Span::styled(id_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(&c.id),
                Span::raw("   "),
                Span::styled(cr_lbl, Style::default().fg(Color::Cyan)),
                Span::styled(
                    format!("{} {}", c.credit, cr_unit),
                    Style::default().fg(Color::Green),
                ),
            ]),
            Line::from(vec![
                Span::styled(teacher_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(c.teachers_string()),
            ]),
            Line::from(vec![
                Span::styled(room_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(c.classrooms_string()),
            ]),
            Line::from(vec![
                Span::styled(class_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(c.classes_string()),
            ]),
            Line::from(vec![
                Span::styled(time_lbl, Style::default().fg(Color::Cyan)),
                Span::styled(c.formatted_time_slots(), Style::default().fg(Color::Yellow)),
            ]),
            Line::from(vec![
                Span::styled(lang_field_lbl, Style::default().fg(Color::Cyan)),
                Span::raw(if c.language.is_empty() {
                    default_lang
                } else {
                    &c.language
                }),
            ]),
            Line::from(""),
            Line::from(vec![Span::styled(
                notes_lbl,
                Style::default().fg(Color::Cyan),
            )]),
            Line::from(if c.notes.is_empty() {
                no_notes
            } else {
                &c.notes
            }),
            Line::from(""),
            Line::from(vec![
                Span::styled(
                    act_lbl,
                    Style::default()
                        .fg(Color::Yellow)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    toggle_action,
                    Style::default()
                        .fg(Color::Green)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::raw("  |  "),
                Span::styled(enter_lbl, Style::default().fg(Color::Cyan)),
            ]),
        ]);

        let detail_block = Block::default()
            .borders(Borders::ALL)
            .title(detail_title)
            .border_style(Style::default().fg(Color::Cyan));

        f.render_widget(
            Paragraph::new(lines)
                .block(detail_block)
                .wrap(Wrap { trim: false }),
            view_chunks[1],
        );
    } else {
        let empty_text = match (state.all_courses.is_empty(), lang) {
            (true, Language::ZhTw) => "尚未同步全校開課資料\n請按 u 立即同步",
            (true, Language::EnUs) => "No campus courses synced\nPress u to sync",
            (false, Language::ZhTw) => "查無符合之課程資料\n請按 / 調整搜尋條件",
            (false, Language::EnUs) => "No matching courses found\nPress / to adjust query",
        };
        let empty_msg = Paragraph::new(empty_text)
            .alignment(Alignment::Center)
            .wrap(Wrap { trim: false })
            .block(Block::default().borders(Borders::ALL).title(detail_title));
        f.render_widget(empty_msg, view_chunks[1]);
    }
}
