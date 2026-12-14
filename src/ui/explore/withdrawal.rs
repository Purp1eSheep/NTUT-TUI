use crate::api::models::WithdrawalStatItem;
use crate::ui::settings::Language;
use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum WithdrawalSortMode {
    #[default]
    RateDesc,
    RateAsc,
    WithdrawDesc,
    PeopleDesc,
}

impl WithdrawalSortMode {
    pub fn next(self) -> Self {
        match self {
            WithdrawalSortMode::RateDesc => WithdrawalSortMode::WithdrawDesc,
            WithdrawalSortMode::WithdrawDesc => WithdrawalSortMode::PeopleDesc,
            WithdrawalSortMode::PeopleDesc => WithdrawalSortMode::RateAsc,
            WithdrawalSortMode::RateAsc => WithdrawalSortMode::RateDesc,
        }
    }

    pub fn label(self, lang: Language) -> &'static str {
        match (self, lang) {
            (WithdrawalSortMode::RateDesc, Language::ZhTw) => "退選率 ↓",
            (WithdrawalSortMode::WithdrawDesc, Language::ZhTw) => "退選人數 ↓",
            (WithdrawalSortMode::PeopleDesc, Language::ZhTw) => "修課人數 ↓",
            (WithdrawalSortMode::RateAsc, Language::ZhTw) => "退選率 ↑",
            (WithdrawalSortMode::RateDesc, Language::EnUs) => "Rate ↓",
            (WithdrawalSortMode::WithdrawDesc, Language::EnUs) => "Withdraws ↓",
            (WithdrawalSortMode::PeopleDesc, Language::EnUs) => "Enrolled ↓",
            (WithdrawalSortMode::RateAsc, Language::EnUs) => "Rate ↑",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WithdrawalRisk {
    High,
    Normal,
    Low,
}

impl WithdrawalRisk {
    pub fn label(self, lang: Language) -> &'static str {
        match (self, lang) {
            (WithdrawalRisk::High, Language::ZhTw) => "高退選率",
            (WithdrawalRisk::Normal, Language::ZhTw) => "一般",
            (WithdrawalRisk::Low, Language::ZhTw) => "低退選率",
            (WithdrawalRisk::High, Language::EnUs) => "High Risk",
            (WithdrawalRisk::Normal, Language::EnUs) => "Normal",
            (WithdrawalRisk::Low, Language::EnUs) => "Low Risk",
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct WithdrawalDistribution {
    pub mean: f64,
    pub std_dev: f64,
    pub high_threshold: f64,
    pub low_threshold: f64,
    pub sample_size: usize,
}

#[derive(Debug, Clone, Default)]
pub struct WithdrawalState {
    pub all_stats: Vec<WithdrawalStatItem>,
    pub filtered_stats: Vec<WithdrawalStatItem>,
    pub selected_index: usize,
    pub sort_mode: WithdrawalSortMode,
    pub query: String,
    pub is_editing_query: bool,
    pub distribution: Option<WithdrawalDistribution>,
}

impl WithdrawalState {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set_stats(&mut self, stats: Vec<WithdrawalStatItem>) {
        self.distribution = calculate_distribution(&stats);
        self.all_stats = stats;
        self.refilter();
    }

    pub fn refilter(&mut self) {
        let q = self.query.trim().to_lowercase();
        let mut list: Vec<WithdrawalStatItem> = self
            .all_stats
            .iter()
            .filter(|item| {
                if q.is_empty() {
                    true
                } else {
                    item.name.to_lowercase().contains(&q)
                }
            })
            .cloned()
            .collect();

        match self.sort_mode {
            WithdrawalSortMode::RateDesc => {
                list.sort_by(|a, b| {
                    b.rate
                        .partial_cmp(&a.rate)
                        .unwrap_or(std::cmp::Ordering::Equal)
                        .then_with(|| b.withdraw.cmp(&a.withdraw))
                });
            }
            WithdrawalSortMode::RateAsc => {
                list.sort_by(|a, b| {
                    a.rate
                        .partial_cmp(&b.rate)
                        .unwrap_or(std::cmp::Ordering::Equal)
                        .then_with(|| a.withdraw.cmp(&b.withdraw))
                });
            }
            WithdrawalSortMode::WithdrawDesc => {
                list.sort_by(|a, b| {
                    b.withdraw.cmp(&a.withdraw).then_with(|| {
                        b.rate
                            .partial_cmp(&a.rate)
                            .unwrap_or(std::cmp::Ordering::Equal)
                    })
                });
            }
            WithdrawalSortMode::PeopleDesc => {
                list.sort_by(|a, b| {
                    b.people.cmp(&a.people).then_with(|| {
                        b.rate
                            .partial_cmp(&a.rate)
                            .unwrap_or(std::cmp::Ordering::Equal)
                    })
                });
            }
        }

        self.filtered_stats = list;
        if self.selected_index >= self.filtered_stats.len() {
            self.selected_index = self.filtered_stats.len().saturating_sub(1);
        }
    }

    pub fn classify_risk(&self, rate: f64) -> WithdrawalRisk {
        if let Some(ref dist) = self.distribution
            && dist.sample_size >= 2
            && dist.std_dev > 0.0
        {
            if rate >= dist.high_threshold {
                return WithdrawalRisk::High;
            }
            if rate <= dist.low_threshold {
                return WithdrawalRisk::Low;
            }
        }
        WithdrawalRisk::Normal
    }

    pub fn handle_key(&mut self, key: KeyEvent) {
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
            return;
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
                if !self.filtered_stats.is_empty()
                    && self.selected_index + 1 < self.filtered_stats.len()
                {
                    self.selected_index += 1;
                }
            }
            KeyCode::PageUp => {
                self.selected_index = self.selected_index.saturating_sub(10);
            }
            KeyCode::PageDown => {
                if !self.filtered_stats.is_empty() {
                    self.selected_index =
                        (self.selected_index + 10).min(self.filtered_stats.len().saturating_sub(1));
                }
            }
            KeyCode::Home | KeyCode::Char('g') => {
                self.selected_index = 0;
            }
            KeyCode::End | KeyCode::Char('G') => {
                if !self.filtered_stats.is_empty() {
                    self.selected_index = self.filtered_stats.len().saturating_sub(1);
                }
            }
            KeyCode::Char('s') | KeyCode::Char('S') => {
                self.sort_mode = self.sort_mode.next();
                self.refilter();
            }
            KeyCode::Char('c') | KeyCode::Char('C')
                if !key.modifiers.contains(KeyModifiers::CONTROL) =>
            {
                self.query.clear();
                self.refilter();
            }
            _ => {}
        }
    }
}

pub fn calculate_distribution(stats: &[WithdrawalStatItem]) -> Option<WithdrawalDistribution> {
    if stats.is_empty() {
        return None;
    }

    let count = stats.len() as f64;
    let sum: f64 = stats.iter().map(|s| s.rate).sum();
    let mean = sum / count;

    let variance: f64 = stats.iter().map(|s| (s.rate - mean).powi(2)).sum::<f64>() / count;
    let std_dev = variance.sqrt();

    Some(WithdrawalDistribution {
        mean,
        std_dev,
        high_threshold: mean + std_dev,
        low_threshold: (mean - std_dev).max(0.0),
        sample_size: stats.len(),
    })
}
