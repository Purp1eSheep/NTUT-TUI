use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::Paragraph,
};

use crate::ui::explore::ExploreSubTab;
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
            .constraints([Constraint::Percentage(70), Constraint::Percentage(30)])
            .split(chunks[0]);

        let highlight_state = if self.state == AppState::CourseInfo {
            self.prev_state
        } else {
            self.state
        };

        let (sched_style, grade_style, acad_style, cal_style, expl_style, set_style) =
            match highlight_state {
                AppState::Schedule | AppState::CourseInfo => (
                    active_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                ),
                AppState::Grades => (
                    inactive_style,
                    active_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                ),
                AppState::Academic => (
                    inactive_style,
                    inactive_style,
                    active_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                ),
                AppState::Calendar => (
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    active_style,
                    inactive_style,
                    inactive_style,
                ),
                AppState::Explore => (
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    active_style,
                    inactive_style,
                ),
                AppState::Settings => (
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    inactive_style,
                    active_style,
                ),
            };

        let (sched_label, grade_label, acad_label, cal_label, expl_label, set_label) =
            match self.cache.language {
                Language::ZhTw => (
                    " 1:課表 ",
                    " 2:成績 ",
                    " 3:歷年 ",
                    " 4:行事曆 ",
                    " 5:探索 ",
                    " 6:設定 ",
                ),
                Language::EnUs => (
                    " 1:Sched ",
                    " 2:Grades ",
                    " 3:Acad ",
                    " 4:Cal ",
                    " 5:Explore ",
                    " 6:Set ",
                ),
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
            Span::styled(expl_label, expl_style),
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
            self.fetch_tracker.draw(f, chunks[1], self.cache.language);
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
                AppState::Explore => {
                    self.explore_model.draw(f, chunks[1], &self.cache);
                }
                AppState::Settings => {
                    self.settings_model.draw(f, chunks[1], &self.cache);
                }
            }
        }

        let footer_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Percentage(36), Constraint::Percentage(64)])
            .split(chunks[2]);

        let status_prefix = match self.cache.language {
            Language::ZhTw => "狀態",
            Language::EnUs => "Status",
        };
        let status = Line::from(format!(" {}: {}", status_prefix, self.status_msg));
        f.render_widget(Paragraph::new(status).style(status_style), footer_chunks[0]);

        let hints_text = if self.state == AppState::Explore && self.explore_model.is_editing() {
            match self.cache.language {
                Language::ZhTw => "搜尋輸入中  Enter:鎖定  Esc:退出搜尋  Ctrl+C:離開 ",
                Language::EnUs => "Searching  Enter:Lock  Esc:Exit Search  Ctrl+C:Quit ",
            }
        } else {
            match (self.cache.language, &self.state) {
                (Language::ZhTw, AppState::Schedule) => {
                    "1-6/Tab:分頁 [ ]:學期 t:目前 e:匯出 ↵:詳情 u:更新 ?:說明 q:離開 "
                }
                (Language::ZhTw, AppState::Grades) => {
                    "1-6/Tab:分頁 ↑↓/PgUpDn:捲動 ↵:詳情 u:更新 ?:說明 q:離開 "
                }
                (Language::ZhTw, AppState::Academic) => {
                    "1-6/Tab:分頁 ↑↓/PgUpDn:捲動 u:更新 ?:說明 q:離開 "
                }
                (Language::ZhTw, AppState::Calendar) => {
                    "1-6/Tab:分頁 hjkl:移動 [ ]:切換月 t:今日 u:更新 ?:說明 q:離開 "
                }
                (Language::ZhTw, AppState::Explore) => match self.explore_model.active_subtab {
                    ExploreSubTab::Search => {
                        "[ ]/←→:子頁 /:搜尋 Space:暫選 ↵:詳情 u:同步 ?:說明 q:離開 "
                    }
                    ExploreSubTab::Simulator => {
                        "[ ]/←→:子頁 ↑↓:選擇 d:移除 c:清空 u:同步 ?:說明 q:離開 "
                    }
                    ExploreSubTab::Withdrawal => {
                        "[ ]/←→:子頁 /:搜尋 s:排序 c:清除 u:同步 ?:說明 q:離開 "
                    }
                },
                (Language::ZhTw, AppState::Settings) => {
                    if self.settings_model.confirm_clear {
                        "↵:確認清除全部資料  Esc:取消  ?:說明 q:離開 "
                    } else {
                        "1-6/Tab:分頁 ↑↓:選擇 ←→/↵:變更 ?:說明 q:離開 "
                    }
                }
                (Language::ZhTw, AppState::CourseInfo) => {
                    "Tab/←→:大綱/名單 ↑↓/PgUpDn:捲動 Esc:返回 ?:說明 q:離開 "
                }
                (Language::EnUs, AppState::Schedule) => {
                    "1-6/Tab:Tabs [ ]:Sem t:Now e:Export ↵:Detail u:Sync ?:Help q:Quit "
                }
                (Language::EnUs, AppState::Grades) => {
                    "1-6/Tab:Tabs ↑↓/PgUpDn:Scroll ↵:Detail u:Sync ?:Help q:Quit "
                }
                (Language::EnUs, AppState::Academic) => {
                    "1-6/Tab:Tabs ↑↓/PgUpDn:Scroll u:Sync ?:Help q:Quit "
                }
                (Language::EnUs, AppState::Calendar) => {
                    "1-6/Tab:Tabs hjkl:Move [ ]:Month t:Today u:Sync ?:Help q:Quit "
                }
                (Language::EnUs, AppState::Explore) => match self.explore_model.active_subtab {
                    ExploreSubTab::Search => {
                        "[ ]/←→:Subtab /:Search Space:Plan ↵:Detail u:Sync ?:Help q:Quit "
                    }
                    ExploreSubTab::Simulator => {
                        "[ ]/←→:Subtab ↑↓:Select d:Remove c:Clear u:Sync ?:Help q:Quit "
                    }
                    ExploreSubTab::Withdrawal => {
                        "[ ]/←→:Subtab /:Search s:Sort c:Clear u:Sync ?:Help q:Quit "
                    }
                },
                (Language::EnUs, AppState::Settings) => {
                    if self.settings_model.confirm_clear {
                        "↵:Confirm Clear All Data  Esc:Cancel  ?:Help q:Quit "
                    } else {
                        "1-6/Tab:Tabs ↑↓:Select ←→/↵:Change ?:Help q:Quit "
                    }
                }
                (Language::EnUs, AppState::CourseInfo) => {
                    "Tab/←→:Subtab ↑↓/PgUpDn:Scroll Esc:Back ?:Help q:Quit "
                }
            }
        };
        let hints = Line::from(hints_text).alignment(ratatui::layout::Alignment::Right);
        f.render_widget(Paragraph::new(hints).style(status_style), footer_chunks[1]);

        if self.show_help {
            super::help::draw_help_overlay(f, self.cache.language, self.help_scroll);
        }

        if self.login_model.is_open {
            self.login_model.draw(f);
        }
    }
}
