use crate::api::models::{CampusCourse, Course};
use crate::ui::settings::Language;
use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum LanguageFilter {
    #[default]
    All,
    EnglishOnly,
    ChineseOnly,
}

impl LanguageFilter {
    pub fn next(self) -> Self {
        match self {
            LanguageFilter::All => LanguageFilter::EnglishOnly,
            LanguageFilter::EnglishOnly => LanguageFilter::ChineseOnly,
            LanguageFilter::ChineseOnly => LanguageFilter::All,
        }
    }

    pub fn label(self, lang: Language) -> &'static str {
        match (self, lang) {
            (LanguageFilter::All, Language::ZhTw) => "全語言",
            (LanguageFilter::EnglishOnly, Language::ZhTw) => "英語授課",
            (LanguageFilter::ChineseOnly, Language::ZhTw) => "中文授課",
            (LanguageFilter::All, Language::EnUs) => "All",
            (LanguageFilter::EnglishOnly, Language::EnUs) => "English",
            (LanguageFilter::ChineseOnly, Language::EnUs) => "Chinese",
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct CourseSearchState {
    pub query: String,
    pub is_editing_query: bool,
    pub all_courses: Vec<CampusCourse>,
    pub filtered_courses: Vec<CampusCourse>,
    pub selected_index: usize,
    pub language_filter: LanguageFilter,
    pub type_filter: Option<String>,
}

impl CourseSearchState {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set_courses(&mut self, courses: Vec<CampusCourse>) {
        self.all_courses = courses;
        self.refilter();
    }

    pub fn refilter(&mut self) {
        let q = self.query.trim().to_lowercase();
        let keywords: Vec<&str> = q.split_whitespace().collect();

        self.filtered_courses = self
            .all_courses
            .iter()
            .filter(|c| {
                // Language filter
                match self.language_filter {
                    LanguageFilter::All => {}
                    LanguageFilter::EnglishOnly => {
                        let is_en = c.language.contains('英')
                            || c.notes.contains("英語授課")
                            || c.notes.to_lowercase().contains("english");
                        if !is_en {
                            return false;
                        }
                    }
                    LanguageFilter::ChineseOnly => {
                        let is_en = c.language.contains('英')
                            || c.notes.contains("英語授課")
                            || c.notes.to_lowercase().contains("english");
                        if is_en {
                            return false;
                        }
                    }
                }

                // Type filter
                if let Some(ref t) = self.type_filter
                    && &c.course_type != t
                {
                    return false;
                }

                // Keyword match
                if keywords.is_empty() {
                    return true;
                }

                let zh = c.name.zh.to_lowercase();
                let en = c.name.en.as_deref().unwrap_or("").to_lowercase();
                let id = c.id.to_lowercase();
                let code = c.code.to_lowercase();
                let teachers = c.teachers_string().to_lowercase();
                let classrooms = c.classrooms_string().to_lowercase();
                let classes = c.classes_string().to_lowercase();
                let notes = c.notes.to_lowercase();

                keywords.iter().all(|kw| {
                    zh.contains(kw)
                        || en.contains(kw)
                        || id.contains(kw)
                        || code.contains(kw)
                        || teachers.contains(kw)
                        || classrooms.contains(kw)
                        || classes.contains(kw)
                        || notes.contains(kw)
                })
            })
            .cloned()
            .collect();

        if self.selected_index >= self.filtered_courses.len() {
            self.selected_index = self.filtered_courses.len().saturating_sub(1);
        }
    }

    pub fn selected_course(&self) -> Option<&CampusCourse> {
        self.filtered_courses.get(self.selected_index)
    }

    pub fn cycle_language_filter(&mut self) {
        self.language_filter = self.language_filter.next();
        self.refilter();
    }

    pub fn handle_key(&mut self, key: KeyEvent, planned: &mut Vec<Course>) -> Option<CampusCourse> {
        if self.is_editing_query {
            match key.code {
                KeyCode::Enter | KeyCode::Esc => {
                    self.is_editing_query = false;
                }
                KeyCode::Backspace => {
                    self.query.pop();
                    self.refilter();
                }
                KeyCode::Char(ch)
                    if !key
                        .modifiers
                        .intersects(KeyModifiers::CONTROL | KeyModifiers::ALT) =>
                {
                    self.query.push(ch);
                    self.refilter();
                }
                _ => {}
            }
            return None;
        }

        match key.code {
            KeyCode::Char('/') | KeyCode::Char('i') => {
                self.is_editing_query = true;
            }
            KeyCode::Up | KeyCode::Char('k') => {
                if self.selected_index > 0 {
                    self.selected_index -= 1;
                }
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if !self.filtered_courses.is_empty()
                    && self.selected_index + 1 < self.filtered_courses.len()
                {
                    self.selected_index += 1;
                }
            }
            KeyCode::PageUp => {
                self.selected_index = self.selected_index.saturating_sub(10);
            }
            KeyCode::PageDown => {
                if !self.filtered_courses.is_empty() {
                    self.selected_index = (self.selected_index + 10)
                        .min(self.filtered_courses.len().saturating_sub(1));
                }
            }
            KeyCode::Home | KeyCode::Char('g') => {
                self.selected_index = 0;
            }
            KeyCode::End | KeyCode::Char('G') => {
                if !self.filtered_courses.is_empty() {
                    self.selected_index = self.filtered_courses.len().saturating_sub(1);
                }
            }
            KeyCode::Char('l') | KeyCode::Char('L') => {
                self.cycle_language_filter();
            }
            KeyCode::Char('t') | KeyCode::Char('T') => {
                let types = ["○", "△", "☆", "●", "▲", "★"];
                let next_type = match &self.type_filter {
                    None => Some(types[0].to_string()),
                    Some(curr) => {
                        if let Some(idx) = types.iter().position(|t| t == curr) {
                            if idx + 1 < types.len() {
                                Some(types[idx + 1].to_string())
                            } else {
                                None
                            }
                        } else {
                            None
                        }
                    }
                };
                self.type_filter = next_type;
                self.refilter();
            }
            KeyCode::Char('c') | KeyCode::Char('C')
                if !key.modifiers.contains(KeyModifiers::CONTROL) =>
            {
                self.query.clear();
                self.type_filter = None;
                self.language_filter = LanguageFilter::All;
                self.refilter();
            }
            KeyCode::Char(' ') | KeyCode::Char('a') | KeyCode::Char('A') => {
                if let Some(course) = self.selected_course() {
                    toggle_course_planned(course, planned);
                }
            }
            KeyCode::Enter => {
                return self.selected_course().cloned();
            }
            _ => {}
        }
        None
    }
}

pub fn is_course_planned(course_id: &str, planned: &[Course]) -> bool {
    planned.iter().any(|c| c.id == course_id)
}

pub fn toggle_course_planned(course: &CampusCourse, planned: &mut Vec<Course>) {
    if is_course_planned(&course.id, planned) {
        planned.retain(|c| c.id != course.id);
    } else {
        let schedule_slots = course.to_schedule_courses();
        if schedule_slots.is_empty() {
            planned.push(Course {
                day: "未排定".to_string(),
                period: "".to_string(),
                name: course.name.zh.clone(),
                instructor: course.teachers_string(),
                location: course.classrooms_string(),
                id: course.id.clone(),
                credit: course.credit.clone(),
                course_type: course.course_type.clone(),
            });
        } else {
            planned.extend(schedule_slots);
        }
    }
}
