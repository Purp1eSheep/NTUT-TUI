use crate::api::models::{Course, CourseSyllabus};
use ratatui::{
    Frame,
    layout::Rect,
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, BorderType, Borders, Paragraph, Wrap},
};

pub struct CourseInfoModel;

impl CourseInfoModel {
    pub fn draw(
        f: &mut Frame,
        area: Rect,
        course: &Course,
        syllabuses: Option<&Vec<CourseSyllabus>>,
        scroll: usize,
    ) {
        let title = if course.id.is_empty() {
            format!(" 課程資訊 - {} ", course.name)
        } else {
            format!(" 課程資訊 - {} [{}] (資料來源: Gnehs) ", course.name, course.id)
        };

        let block = Block::default()
            .borders(Borders::ALL)
            .border_type(BorderType::Rounded)
            .title(Span::styled(
                title,
                Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
            ));
        let inner_area = block.inner(area);
        f.render_widget(block, area);

        let mut lines = Vec::new();

        // 1. Basic Info
        let b_style = Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD);
        let val_style = Style::default().fg(Color::White);

        lines.push(Line::from(vec![
            Span::styled("課程名稱: ", b_style),
            Span::styled(
                &course.name,
                Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
            ),
        ]));

        if !course.id.is_empty() {
            lines.push(Line::from(vec![
                Span::styled("課程編號: ", b_style),
                Span::styled(&course.id, Style::default().fg(Color::Cyan)),
            ]));
        }

        if !course.day.is_empty() || !course.period.is_empty() {
            lines.push(Line::from(vec![
                Span::styled("上課時間: ", b_style),
                Span::styled(format!("{} {}", course.day, course.period), val_style),
            ]));
        }

        if !course.location.is_empty() {
            lines.push(Line::from(vec![
                Span::styled("上課教室: ", b_style),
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
                Span::styled("學分/修別: ", b_style),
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
                Span::styled("授課教師: ", b_style),
                Span::styled(instructor_display, val_style),
            ]));
        }

        lines.push(Line::from(""));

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
                            Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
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
                            Style::default().fg(Color::Green).add_modifier(Modifier::BOLD),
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
                            Style::default().fg(Color::Yellow).add_modifier(Modifier::BOLD),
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
                            Style::default().fg(Color::Magenta).add_modifier(Modifier::BOLD),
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
                            Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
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
                            Style::default().fg(Color::Blue).add_modifier(Modifier::BOLD),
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

        // Navigation hints
        lines.push(Line::from(""));
        lines.push(Line::from(Span::styled(
            "操作: [▲/▼ / j/k] 滾動大綱  |  [Esc] 返回課表",
            Style::default().fg(Color::Cyan),
        )));

        let paragraph = Paragraph::new(lines)
            .scroll((scroll as u16, 0))
            .wrap(Wrap { trim: false });

        f.render_widget(paragraph, inner_area);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ratatui::backend::TestBackend;
    use ratatui::Terminal;

    #[test]
    fn test_course_syllabus_deserialization() {
        let json_str = r#"[
            {
                "name": "劉建宏",
                "email": "cliu@ntut.edu.tw",
                "objective": "Introduce database concepts.",
                "schedule": "Week 1: Intro",
                "scorePolicy": "Midterm: 30%, Final: 30%, Homework: 40%",
                "materials": "Fundamentals of Database Systems",
                "consultation": "Mon 14:00-16:00",
                "remarks": "Online link will be provided"
            }
        ]"#;

        let list: Vec<CourseSyllabus> = serde_json::from_str(json_str).expect("deserialize syllabus");
        assert_eq!(list.len(), 1);
        assert_eq!(list[0].name, "劉建宏");
        assert_eq!(list[0].email, "cliu@ntut.edu.tw");
        assert_eq!(list[0].score_policy, "Midterm: 30%, Final: 30%, Homework: 40%");
    }

    #[test]
    fn test_course_info_render_no_dark_gray() {
        let backend = TestBackend::new(100, 30);
        let mut terminal = Terminal::new(backend).unwrap();

        let course = Course {
            day: "週三".to_string(),
            period: "2~4".to_string(),
            name: "資料庫系統".to_string(),
            instructor: "劉建宏".to_string(),
            location: "六教327(e)".to_string(),
            id: "362048".to_string(),
            credit: "3.0".to_string(),
            course_type: "▲".to_string(),
        };

        let syllabuses = vec![CourseSyllabus {
            name: "劉建宏".to_string(),
            email: "cliu@ntut.edu.tw".to_string(),
            objective: "Introduce database concepts.".to_string(),
            schedule: "Week 1: Intro".to_string(),
            score_policy: "Midterm: 30%, Final: 30%, Homework: 40%".to_string(),
            materials: "Fundamentals of Database Systems".to_string(),
            consultation: "Mon 14:00-16:00".to_string(),
            remarks: "".to_string(),
        }];

        terminal
            .draw(|f| {
                CourseInfoModel::draw(f, f.area(), &course, Some(&syllabuses), 0);
            })
            .unwrap();

        let buffer = terminal.backend().buffer();
        for y in 0..buffer.area.height {
            for x in 0..buffer.area.width {
                let cell = buffer.cell((x, y)).unwrap();
                assert_ne!(
                    cell.fg,
                    Color::DarkGray,
                    "Cell ({}, {}) used forbidden Color::DarkGray as fg",
                    x,
                    y
                );
                assert_ne!(
                    cell.bg,
                    Color::DarkGray,
                    "Cell ({}, {}) used forbidden Color::DarkGray as bg",
                    x,
                    y
                );
            }
        }
    }
}

