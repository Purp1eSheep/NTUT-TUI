use crate::api::models::{Course, CourseStudent, CourseSyllabus};
use ratatui::{
    Frame,
    layout::Rect,
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph, Wrap},
};

#[allow(clippy::too_many_arguments)]
pub(super) fn draw_course_info(
    f: &mut Frame,
    area: Rect,
    course: &Course,
    syllabuses: Option<&Vec<CourseSyllabus>>,
    students: Option<&Vec<CourseStudent>>,
    fetch_error: Option<&String>,
    active_tab: usize,
    scroll: usize,
) {
    let title = if course.id.is_empty() {
        format!(" 課程資訊 - {} ", course.name)
    } else {
        format!(" 課程資訊 - {} [{}] ", course.name, course.id)
    };

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .title(Span::styled(
            title,
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        ));
    let inner_area = block.inner(area);
    f.render_widget(block, area);

    let mut lines = Vec::new();

    // 1. Basic Info
    let b_style = Style::default()
        .fg(Color::Yellow)
        .add_modifier(Modifier::BOLD);
    let val_style = Style::default().fg(Color::White);

    lines.push(Line::from(vec![
        Span::styled("課名: ", b_style),
        Span::styled(
            &course.name,
            Style::default()
                .fg(Color::White)
                .add_modifier(Modifier::BOLD),
        ),
    ]));

    if !course.id.is_empty() {
        lines.push(Line::from(vec![
            Span::styled("代碼: ", b_style),
            Span::styled(&course.id, Style::default().fg(Color::Cyan)),
        ]));
    }

    if !course.day.is_empty() || !course.period.is_empty() {
        lines.push(Line::from(vec![
            Span::styled("時間: ", b_style),
            Span::styled(format!("{} {}", course.day, course.period), val_style),
        ]));
    }

    if !course.location.is_empty() {
        lines.push(Line::from(vec![
            Span::styled("教室: ", b_style),
            Span::styled(&course.location, Style::default().fg(Color::Green)),
        ]));
    }

    if !course.credit.is_empty() || !course.course_type.is_empty() {
        let cat_label = match course.course_type.as_str() {
            "▲" => "▲ 專業必修",
            "★" => "★ 專業選修",
            "△" => "△ 校訂必修",
            other => other,
        };
        let cat_color = match course.course_type.as_str() {
            "▲" => Color::Cyan,
            "★" => Color::Green,
            "△" => Color::Magenta,
            _ => Color::Yellow,
        };
        let credit_str = if !course.credit.is_empty() {
            format!("{} 學分", course.credit)
        } else {
            "--".to_string()
        };

        lines.push(Line::from(vec![
            Span::styled("學分: ", b_style),
            Span::styled(format!("{} (", credit_str), val_style),
            Span::styled(
                cat_label,
                Style::default().fg(cat_color).add_modifier(Modifier::BOLD),
            ),
            Span::styled(")", val_style),
        ]));
    }

    let instructor_display = if !course.instructor.is_empty() {
        course.instructor.clone()
    } else if let Some(syl_list) = syllabuses {
        syl_list
            .iter()
            .map(|s| s.name.as_str())
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>()
            .join(", ")
    } else {
        String::new()
    };

    if !instructor_display.is_empty() {
        lines.push(Line::from(vec![
            Span::styled("教師: ", b_style),
            Span::styled(instructor_display, val_style),
        ]));
    }

    lines.push(Line::from(""));

    // Sub-tabs: [ 課程大綱 | 修課名單 ]
    let tab0_style = if active_tab == 0 {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Cyan)
            .add_modifier(Modifier::BOLD)
    } else {
        Style::default().fg(Color::Cyan)
    };
    let tab1_style = if active_tab == 1 {
        Style::default()
            .fg(Color::Black)
            .bg(Color::Cyan)
            .add_modifier(Modifier::BOLD)
    } else {
        Style::default().fg(Color::Cyan)
    };

    lines.push(Line::from(vec![
        Span::raw("[ "),
        Span::styled("課程大綱", tab0_style),
        Span::raw(" | "),
        Span::styled("修課名單", tab1_style),
        Span::raw(" ]"),
    ]));
    lines.push(Line::from(""));

    if active_tab == 0 {
        // 2. Syllabus / Gnehs data
        if let Some(syl_list) = syllabuses {
            if syl_list.is_empty() {
                lines.push(Line::from(Span::styled(
                    "  [查無大綱詳細資料]",
                    Style::default().fg(Color::Yellow),
                )));
            } else {
                for (idx, syl) in syl_list.iter().enumerate() {
                    if syl_list.len() > 1 {
                        lines.push(Line::from(Span::styled(
                            format!(
                                "─── 授課教師 ({}/{}): {} ───",
                                idx + 1,
                                syl_list.len(),
                                syl.name
                            ),
                            Style::default()
                                .fg(Color::Cyan)
                                .add_modifier(Modifier::BOLD),
                        )));
                    }

                    if !syl.email.is_empty() {
                        lines.push(Line::from(vec![
                            Span::styled("聯絡信箱: ", b_style),
                            Span::styled(&syl.email, Style::default().fg(Color::Cyan)),
                        ]));
                        lines.push(Line::from(""));
                    }

                    // Score policy
                    if !syl.score_policy.trim().is_empty() {
                        lines.push(Line::from(Span::styled(
                            "【 評分標準與配分 (Score Policy) 】",
                            Style::default()
                                .fg(Color::Green)
                                .add_modifier(Modifier::BOLD),
                        )));
                        for l in syl.score_policy.lines() {
                            lines.push(Line::from(format!("  {}", l)));
                        }
                        lines.push(Line::from(""));
                    }

                    // Objectives
                    if !syl.objective.trim().is_empty() {
                        lines.push(Line::from(Span::styled(
                            "【 課程目標與概述 (Course Objective) 】",
                            Style::default()
                                .fg(Color::Yellow)
                                .add_modifier(Modifier::BOLD),
                        )));
                        for l in syl.objective.lines() {
                            lines.push(Line::from(format!("  {}", l)));
                        }
                        lines.push(Line::from(""));
                    }

                    // Materials
                    if !syl.materials.trim().is_empty() {
                        lines.push(Line::from(Span::styled(
                            "【 指定教材與參考書 (Textbooks & Materials) 】",
                            Style::default()
                                .fg(Color::Magenta)
                                .add_modifier(Modifier::BOLD),
                        )));
                        for l in syl.materials.lines() {
                            lines.push(Line::from(format!("  {}", l)));
                        }
                        lines.push(Line::from(""));
                    }

                    // Consultation
                    if !syl.consultation.trim().is_empty() {
                        lines.push(Line::from(Span::styled(
                            "【 諮詢與 Office Hours 】",
                            Style::default()
                                .fg(Color::Cyan)
                                .add_modifier(Modifier::BOLD),
                        )));
                        for l in syl.consultation.lines() {
                            lines.push(Line::from(format!("  {}", l)));
                        }
                        lines.push(Line::from(""));
                    }

                    // Schedule
                    if !syl.schedule.trim().is_empty() {
                        lines.push(Line::from(Span::styled(
                            "【 每週教學進度 (Weekly Schedule) 】",
                            Style::default()
                                .fg(Color::Blue)
                                .add_modifier(Modifier::BOLD),
                        )));
                        for l in syl.schedule.lines() {
                            lines.push(Line::from(format!("  {}", l)));
                        }
                        lines.push(Line::from(""));
                    }
                }
            }
        } else if !course.id.is_empty() {
            lines.push(Line::from(Span::styled(
                "  [ 正在自 Gnehs CDN 獲取課程大綱與配分標準... ]",
                Style::default().fg(Color::Yellow),
            )));
        } else {
            lines.push(Line::from(Span::styled(
                "  此課程無課號資訊，無法自開放資料集查詢大綱。",
                Style::default().fg(Color::Yellow),
            )));
        }
    } else {
        // 3. Student Roster (iStudy)
        if let Some(stu_list) = students {
            let valid_students: Vec<&CourseStudent> = stu_list
                .iter()
                .filter(|s| {
                    !s.id.is_empty()
                        && s.id != "學員"
                        && s.id != "istudyoaa"
                        && s.id.chars().any(|c| c.is_ascii_digit())
                })
                .collect();

            if valid_students.is_empty() {
                lines.push(Line::from(Span::styled(
                    "  [ 查無修課名單或尚未從 iStudy 同步 ]",
                    Style::default().fg(Color::Yellow),
                )));
            } else {
                lines.push(Line::from(vec![
                    Span::raw("  "),
                    Span::styled(
                        format!("─── 全班修課名單 (共 {} 人) ───", valid_students.len()),
                        Style::default()
                            .fg(Color::Green)
                            .add_modifier(Modifier::BOLD),
                    ),
                ]));
                lines.push(Line::from(""));

                lines.push(Line::from(vec![
                    Span::raw("   "),
                    Span::styled(
                        "序號   ",
                        Style::default()
                            .fg(Color::Yellow)
                            .add_modifier(Modifier::BOLD),
                    ),
                    Span::styled(
                        "學號          ",
                        Style::default()
                            .fg(Color::Cyan)
                            .add_modifier(Modifier::BOLD),
                    ),
                    Span::styled(
                        "姓名",
                        Style::default()
                            .fg(Color::White)
                            .add_modifier(Modifier::BOLD),
                    ),
                ]));
                lines.push(Line::from(vec![
                    Span::raw("   "),
                    Span::styled(
                        "──────────────────────────────────────",
                        Style::default().fg(Color::White),
                    ),
                ]));

                for (idx, s) in valid_students.iter().enumerate() {
                    lines.push(Line::from(vec![
                        Span::raw("   "),
                        Span::styled(
                            format!("{:>3}.   ", idx + 1),
                            Style::default().fg(Color::Yellow),
                        ),
                        Span::styled(format!("{:<13} ", s.id), Style::default().fg(Color::Cyan)),
                        Span::styled(
                            &s.name,
                            Style::default()
                                .fg(Color::White)
                                .add_modifier(Modifier::BOLD),
                        ),
                    ]));
                }
            }
        } else if let Some(err_msg) = fetch_error {
            lines.push(Line::from(Span::styled(
                format!("  [ 同步修課名單失敗: {} ]", err_msg),
                Style::default().fg(Color::LightRed),
            )));
            lines.push(Line::from(""));
            lines.push(Line::from(Span::styled(
                "  (可按 'r' 或 'u' 重新登入入口網站後更新資料)",
                Style::default().fg(Color::Cyan),
            )));
        } else if !course.id.is_empty() {
            lines.push(Line::from(Span::styled(
                "  [ 正在向 iStudy 同步修課名單中... ]",
                Style::default().fg(Color::Yellow),
            )));
            lines.push(Line::from(""));
            lines.push(Line::from(Span::styled(
                "  (若名單未即時更新，可按 'r' / 'u' 更新資料)",
                Style::default().fg(Color::Cyan),
            )));
        } else {
            lines.push(Line::from(Span::styled(
                "  此課程無課號資訊，無法自 iStudy 查詢修課名單。",
                Style::default().fg(Color::Yellow),
            )));
        }
    }

    // Navigation hints
    lines.push(Line::from(""));
    lines.push(Line::from(Span::styled(
        "操作: [Tab] 切換大綱/名單  |  [▲/▼ / j/k] 滾動內容  |  [Esc] 返回課表",
        Style::default().fg(Color::Cyan),
    )));

    let paragraph = Paragraph::new(lines)
        .scroll((scroll as u16, 0))
        .wrap(Wrap { trim: false });

    f.render_widget(paragraph, inner_area);
}
