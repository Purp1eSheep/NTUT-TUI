use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::Paragraph,
};

use crate::ui::settings::Language;
use crate::ui::submodel::SubModel;

use super::{App, AppState};

impl App {
    pub fn draw(&mut self, f: &mut Frame) {
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .margin(0)
            .constraints([
                Constraint::Length(1),
                Constraint::Min(0),
                Constraint::Length(1),
            ])
            .split(f.area());

        let active_style = Style::default()
            .fg(Color::Black)
            .bg(Color::White)
            .add_modifier(Modifier::BOLD);
        let inactive_style = Style::default();
        let status_style = Style::default().fg(Color::Cyan);

        let header_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(60), Constraint::Percentage(40)])
            .split(chunks[0]);

        let (sched_style, grade_style, acad_style, cal_style, set_style) = match self.state {
            AppState::Schedule | AppState::CourseInfo => {
                (active_style, inactive_style, inactive_style, inactive_style, inactive_style)
            }
            AppState::Grades => (inactive_style, active_style, inactive_style, inactive_style, inactive_style),
            AppState::Academic => (inactive_style, inactive_style, active_style, inactive_style, inactive_style),
            AppState::Calendar => (inactive_style, inactive_style, inactive_style, active_style, inactive_style),
            AppState::Settings => (inactive_style, inactive_style, inactive_style, inactive_style, active_style),
        };

        let (sched_label, grade_label, acad_label, cal_label, set_label) = match self.cache.language {
            Language::ZhTw => (" 課表 ", " 成績 ", " 歷年 ", " 行事曆 ", " 設定 "),
            Language::EnUs => (" Schedule ", " Grades ", " Academic ", " Calendar ", " Settings "),
        };

        let tabs = Line::from(vec![
            Span::raw("[ "),
            Span::styled(sched_label, sched_style),
            Span::raw(" | "),
            Span::styled(grade_label, grade_style),
            Span::raw(" | "),
            Span::styled(acad_label, acad_style),
            Span::raw(" | "),
            Span::styled(cal_label, cal_style),
            Span::raw(" | "),
            Span::styled(set_label, set_style),
            Span::raw(" ]"),
        ]);
        f.render_widget(Paragraph::new(tabs), header_chunks[0]);

        let updated_prefix = match self.cache.language {
            Language::ZhTw => "更新",
            Language::EnUs => "Updated",
        };
        let last_updated_text = format!("{}: {} ", updated_prefix, self.cache.last_updated);
        let last_updated =
            Line::from(last_updated_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(
            Paragraph::new(last_updated).style(status_style),
            header_chunks[1],
        );

        if self.is_fetching {
            let loading_text = match self.cache.language {
                Language::ZhTw => " 資料載入中...",
                Language::EnUs => " Loading data...",
            };
            let body_content = format!(" {}\n\n{}", loading_text, self.fetch_logs.join("\n "));
            f.render_widget(Paragraph::new(body_content), chunks[1]);
        } else {
            match self.state {
                AppState::Schedule => {
                    self.schedule_model.draw(f, chunks[1], &self.cache);
                }
                AppState::CourseInfo => {
                    self.course_info_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Grades => {
                    self.grades_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Academic => {
                    self.academic_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Calendar => {
                    self.calendar_model.draw(f, chunks[1]);
                }
                AppState::Settings => {
                    self.settings_model.draw(f, chunks[1], &self.cache);
                }
            }
        }

        let footer_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(50), Constraint::Percentage(50)])
            .split(chunks[2]);

        let status_prefix = match self.cache.language {
            Language::ZhTw => "狀態",
            Language::EnUs => "Status",
        };
        let status = Line::from(format!(" {}: {}", status_prefix, self.status_msg));
        f.render_widget(Paragraph::new(status).style(status_style), footer_chunks[0]);

        let hints_text = match (self.cache.language, &self.state) {
            (Language::ZhTw, AppState::Schedule) => {
                "Tab:切換 [ ]:學期 e:匯出 ↵:詳情 u:更新 q:離開 "
            }
            (Language::ZhTw, AppState::Grades) => {
                "Tab:切換 ↵:詳情 u:更新 q:離開 "
            }
            (Language::ZhTw, AppState::Academic) => {
                "Tab:切換 u:更新 q:離開 "
            }
            (Language::ZhTw, AppState::Calendar) => {
                "Tab:切換 hjkl:移動 [ ]:切換月 t:今日 u:更新 q:離開 "
            }
            (Language::ZhTw, AppState::Settings) => {
                "Tab:切換 ↑↓:選擇 ←→/↵:變更 d:清空 q:離開 "
            }
            (Language::ZhTw, AppState::CourseInfo) => {
                "Tab:切換 ↑↓/jk:捲動 Esc:返回 q:離開 "
            }
            (Language::EnUs, AppState::Schedule) => {
                "Tab:Switch [ ]:Sem e:Export ↵:Detail u:Update q:Quit "
            }
            (Language::EnUs, AppState::Grades) => {
                "Tab:Switch ↵:Detail u:Update q:Quit "
            }
            (Language::EnUs, AppState::Academic) => {
                "Tab:Switch u:Update q:Quit "
            }
            (Language::EnUs, AppState::Calendar) => {
                "Tab:Switch hjkl:Navigate [ ]:Month t:Today u:Update q:Quit "
            }
            (Language::EnUs, AppState::Settings) => {
                "Tab:Switch ↑↓:Select ←→/↵:Change d:Clear q:Quit "
            }
            (Language::EnUs, AppState::CourseInfo) => {
                "Tab:Switch ↑↓/jk:Scroll Esc:Back q:Quit "
            }
        };
        let hints = Line::from(hints_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(Paragraph::new(hints).style(status_style), footer_chunks[1]);

        if self.login_model.is_open {
            self.login_model.draw(f);
        }
    }
}
