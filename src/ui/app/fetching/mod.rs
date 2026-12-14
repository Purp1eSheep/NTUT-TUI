use chrono::Local;

use crate::ui::settings::Language;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum FetchStepId {
    Login,
    Schedule,
    Grades,
    Semesters,
    Calendar,
}

#[derive(Debug, Clone, PartialEq)]
pub enum StepStatus {
    Pending,
    InProgress,
    Success(String),
    Failed(String),
}

#[derive(Debug, Clone)]
pub struct FetchStep {
    pub id: FetchStepId,
    pub status: StepStatus,
}

#[derive(Debug, Clone)]
pub struct FetchTracker {
    pub steps: Vec<FetchStep>,
    pub current_step: Option<FetchStepId>,
    pub logs: Vec<String>,
    pub spinner_tick: usize,
    pub step_started_at: Option<std::time::Instant>,
}

impl Default for FetchTracker {
    fn default() -> Self {
        Self::new()
    }
}

impl FetchTracker {
    pub fn new() -> Self {
        let step_ids = [
            FetchStepId::Login,
            FetchStepId::Semesters,
            FetchStepId::Schedule,
            FetchStepId::Grades,
            FetchStepId::Calendar,
        ];

        let steps = step_ids
            .into_iter()
            .map(|id| FetchStep {
                id,
                status: StepStatus::Pending,
            })
            .collect();

        Self {
            steps,
            current_step: None,
            logs: Vec::new(),
            spinner_tick: 0,
            step_started_at: None,
        }
    }

    pub fn reset(&mut self) {
        for step in &mut self.steps {
            step.status = StepStatus::Pending;
        }
        self.current_step = None;
        self.logs.clear();
        self.spinner_tick = 0;
        self.step_started_at = None;
    }

    pub fn start_step(&mut self, id: FetchStepId) {
        self.current_step = Some(id);
        self.step_started_at = Some(std::time::Instant::now());
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::InProgress;
        }
    }

    pub fn complete_step(&mut self, id: FetchStepId, summary: impl Into<String>) {
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::Success(summary.into());
        }
        if self.current_step == Some(id) {
            self.current_step = None;
            self.step_started_at = None;
        }
    }

    pub fn fail_step(&mut self, id: FetchStepId, error: impl Into<String>) {
        let err_str = error.into();
        if let Some(step) = self.steps.iter_mut().find(|s| s.id == id) {
            step.status = StepStatus::Failed(err_str);
        }
        if self.current_step == Some(id) {
            self.current_step = None;
            self.step_started_at = None;
        }
    }

    pub fn tick(&mut self) {
        self.spinner_tick = self.spinner_tick.wrapping_add(1);
    }

    pub fn current_spinner_frame(&self) -> &'static str {
        const FRAMES: [&str; 10] = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
        FRAMES[self.spinner_tick % FRAMES.len()]
    }

    pub fn step_elapsed_secs(&self) -> Option<u64> {
        self.step_started_at.map(|t| t.elapsed().as_secs())
    }

    pub fn log(&mut self, message: impl Into<String>) {
        let time_str = Local::now().format("%H:%M:%S");
        self.logs.push(format!("[{}] {}", time_str, message.into()));
    }

    pub fn progress_percent(&self) -> u16 {
        let total = self.steps.len() as u16;
        if total == 0 {
            return 100;
        }

        let completed = self
            .steps
            .iter()
            .filter(|s| matches!(s.status, StepStatus::Success(_) | StepStatus::Failed(_)))
            .count() as u16;

        let has_in_progress = self
            .steps
            .iter()
            .any(|s| matches!(s.status, StepStatus::InProgress));

        let base_percent = (completed * 100) / total;
        if has_in_progress {
            (base_percent + (100 / total / 2)).min(99)
        } else {
            base_percent.min(100)
        }
    }

    pub fn completed_count(&self) -> (usize, usize) {
        let completed = self
            .steps
            .iter()
            .filter(|s| matches!(s.status, StepStatus::Success(_) | StepStatus::Failed(_)))
            .count();
        (completed, self.steps.len())
    }

    pub fn step_names(id: FetchStepId, lang: Language) -> (&'static str, &'static str) {
        match (id, lang) {
            (FetchStepId::Login, Language::ZhTw) => ("登入入口網站", "Portal Login"),
            (FetchStepId::Login, Language::EnUs) => ("Portal Login", "登入入口網站"),
            (FetchStepId::Schedule, Language::ZhTw) => ("課表、排名與 GPA", "Schedule, Rank & GPA"),
            (FetchStepId::Schedule, Language::EnUs) => ("Schedule, Rank & GPA", "課表、排名與 GPA"),
            (FetchStepId::Grades, Language::ZhTw) => ("歷年與學期成績", "Grades & Transcripts"),
            (FetchStepId::Grades, Language::EnUs) => ("Grades & Transcripts", "歷年與學期成績"),
            (FetchStepId::Semesters, Language::ZhTw) => ("可用學期清單", "Semester List"),
            (FetchStepId::Semesters, Language::EnUs) => ("Semester List", "可用學期清單"),
            (FetchStepId::Calendar, Language::ZhTw) => ("全校行事曆", "Campus Calendar"),
            (FetchStepId::Calendar, Language::EnUs) => ("Campus Calendar", "全校行事曆"),
        }
    }

    pub fn current_step_description(&self, lang: Language) -> String {
        if let Some(id) = self.current_step {
            let (name, _) = Self::step_names(id, lang);
            match lang {
                Language::ZhTw => format!("正在同步：{}...", name),
                Language::EnUs => format!("Fetching: {}...", name),
            }
        } else {
            let (done, total) = self.completed_count();
            if done >= total {
                match lang {
                    Language::ZhTw => "所有資料同步完成！".to_string(),
                    Language::EnUs => "All data synchronized!".to_string(),
                }
            } else {
                match lang {
                    Language::ZhTw => "準備同步中...".to_string(),
                    Language::EnUs => "Preparing to sync...".to_string(),
                }
            }
        }
    }
}

pub mod render;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fetch_tracker_initial_state() {
        let tracker = FetchTracker::new();
        assert_eq!(tracker.steps.len(), 5);
        assert_eq!(tracker.progress_percent(), 0);
        assert_eq!(tracker.completed_count(), (0, 5));
        assert!(tracker.current_step.is_none());
    }

    #[test]
    fn test_fetch_tracker_progression() {
        let mut tracker = FetchTracker::new();

        tracker.start_step(FetchStepId::Login);
        assert_eq!(tracker.current_step, Some(FetchStepId::Login));
        assert!(tracker.progress_percent() > 0 && tracker.progress_percent() < 20);

        tracker.complete_step(FetchStepId::Login, "登入成功");
        assert_eq!(tracker.progress_percent(), 20);
        assert_eq!(tracker.completed_count(), (1, 5));

        tracker.start_step(FetchStepId::Schedule);
        assert!(tracker.progress_percent() > 20 && tracker.progress_percent() < 40);

        tracker.complete_step(FetchStepId::Schedule, "12 門課程");
        assert_eq!(tracker.progress_percent(), 40);
        assert_eq!(tracker.completed_count(), (2, 5));

        tracker.complete_step(FetchStepId::Grades, "8 學期");
        tracker.complete_step(FetchStepId::Semesters, "10 學期");
        tracker.complete_step(FetchStepId::Calendar, "40 筆活動");
        assert_eq!(tracker.progress_percent(), 100);
        assert_eq!(tracker.completed_count(), (5, 5));
    }

    #[test]
    fn test_fetch_tracker_failure() {
        let mut tracker = FetchTracker::new();
        tracker.start_step(FetchStepId::Login);
        tracker.fail_step(FetchStepId::Login, "帳號密碼錯誤");
        assert_eq!(tracker.completed_count(), (1, 5));
        match &tracker.steps[0].status {
            StepStatus::Failed(err) => assert_eq!(err, "帳號密碼錯誤"),
            _ => panic!("Expected Failed status"),
        }
    }

    #[test]
    fn test_fetch_tracker_spinner_and_elapsed() {
        let mut tracker = FetchTracker::new();
        assert_eq!(tracker.step_elapsed_secs(), None);
        let f0 = tracker.current_spinner_frame();
        tracker.tick();
        let f1 = tracker.current_spinner_frame();
        assert_ne!(f0, f1);

        tracker.start_step(FetchStepId::Schedule);
        assert!(tracker.step_elapsed_secs().is_some());

        tracker.complete_step(FetchStepId::Schedule, "OK");
        assert_eq!(tracker.step_elapsed_secs(), None);

        tracker.start_step(FetchStepId::Grades);
        assert!(tracker.step_elapsed_secs().is_some());
        tracker.reset();
        assert_eq!(tracker.step_elapsed_secs(), None);
        assert_eq!(tracker.spinner_tick, 0);
    }
}
