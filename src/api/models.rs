use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct Course {
    pub day: String,
    pub period: String,
    pub name: String,
    pub instructor: String,
    pub location: String,
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub credit: String,
    #[serde(default)]
    pub course_type: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct CourseSyllabus {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub objective: String,
    #[serde(default)]
    pub schedule: String,
    #[serde(default, rename = "scorePolicy")]
    pub score_policy: String,
    #[serde(default)]
    pub materials: String,
    #[serde(default)]
    pub consultation: String,
    #[serde(default)]
    pub remarks: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct Grade {
    pub name: String,
    pub required_elective: String,
    pub credits: String,
    pub score: String,
    #[serde(default)]
    pub code: String,
    #[serde(default)]
    pub category_symbol: String,
    #[serde(default)]
    pub category_name: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct SemesterGrades {
    pub semester: String,
    pub grades: Vec<Grade>,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct SemesterRank {
    pub semester: String,
    /// "rank/total (pct%)" — this semester, class ranking
    pub class_sem: String,
    /// "rank/total (pct%)" — cumulative, class ranking
    pub class_cum: String,
    /// "rank/total (pct%)" — this semester, dept ranking
    pub dept_sem: String,
    /// "rank/total (pct%)" — cumulative, dept ranking
    pub dept_cum: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct StudentInfo {
    /// Per-semester rank entries, newest first
    pub ranks: Vec<SemesterRank>,
    /// Per-semester cumulative GPA, newest first: (semester_label, gpa)
    pub gpas: Vec<(String, String)>,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct CourseStudent {
    pub id: String,
    pub name: String,
}

#[allow(dead_code)]
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, Hash, Default)]
pub struct Semester {
    pub year: u32,
    pub term: u8,
}

#[allow(dead_code)]
impl Semester {
    pub fn to_key(&self) -> String {
        format!("{}-{}", self.year, self.term)
    }
}

/// Converts a Western calendar year and month into the corresponding Taiwan ROC academic year and semester.
///
/// Taiwan university semesters:
/// - Academic first semester ('1'): August to January (months 8..=12, and 1).
///   For month 1, it belongs to the 1st semester of (year - 1911 - 1).
/// - Academic second semester ('2'): February to July (months 2..=7), belonging to (year - 1911 - 1).
pub fn date_to_semester(year: i32, month: u32) -> (String, String) {
    let (roc_year, sem) = if (8..=12).contains(&month) {
        (year - 1911, 1)
    } else if month <= 1 {
        (year - 1911 - 1, 1)
    } else {
        (year - 1911 - 1, 2)
    };
    (roc_year.to_string(), sem.to_string())
}

/// Generates `n` candidate semesters in descending order starting from the given Western year and month.
pub fn candidate_sems_from_date(year: i32, month: u32, n: usize) -> Vec<(String, String)> {
    if n == 0 {
        return Vec::new();
    }
    let (cur_y_str, cur_s_str) = date_to_semester(year, month);
    let mut roc_year: i32 = cur_y_str.parse().unwrap_or(year - 1911);
    let mut sem: u32 = cur_s_str.parse().unwrap_or(1);
    let mut candidates = Vec::with_capacity(n);
    for _ in 0..n {
        candidates.push((roc_year.to_string(), sem.to_string()));
        if sem == 1 {
            roc_year -= 1;
            sem = 2;
        } else {
            sem = 1;
        }
    }
    candidates
}

/// Dynamically calculates the current semester and previous semesters using `chrono::Local::now()`.
pub fn get_candidate_sems(n: usize) -> Vec<(String, String)> {
    use chrono::Datelike;
    let now = chrono::Local::now();
    let year = now.year();
    let month = now.month();
    candidate_sems_from_date(year, month, n)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_date_to_semester() {
        assert_eq!(date_to_semester(2024, 9), ("113".to_string(), "1".to_string()));
        assert_eq!(date_to_semester(2025, 3), ("113".to_string(), "2".to_string()));
        assert_eq!(date_to_semester(2026, 10), ("115".to_string(), "1".to_string()));
        assert_eq!(date_to_semester(2025, 1), ("113".to_string(), "1".to_string()));
        assert_eq!(date_to_semester(2025, 2), ("113".to_string(), "2".to_string()));
        assert_eq!(date_to_semester(2025, 7), ("113".to_string(), "2".to_string()));
        assert_eq!(date_to_semester(2025, 8), ("114".to_string(), "1".to_string()));
        assert_eq!(date_to_semester(2025, 12), ("114".to_string(), "1".to_string()));
    }

    #[test]
    fn test_candidate_sems_generation() {
        let cands_2026 = candidate_sems_from_date(2026, 10, 5);
        assert_eq!(
            cands_2026,
            vec![
                ("115".to_string(), "1".to_string()),
                ("114".to_string(), "2".to_string()),
                ("114".to_string(), "1".to_string()),
                ("113".to_string(), "2".to_string()),
                ("113".to_string(), "1".to_string()),
            ]
        );

        let cands_mar = candidate_sems_from_date(2025, 3, 4);
        assert_eq!(
            cands_mar,
            vec![
                ("113".to_string(), "2".to_string()),
                ("113".to_string(), "1".to_string()),
                ("112".to_string(), "2".to_string()),
                ("112".to_string(), "1".to_string()),
            ]
        );

        assert_eq!(candidate_sems_from_date(2025, 3, 0), Vec::<(String, String)>::new());

        assert_eq!(
            candidate_sems_from_date(2025, 1, 1),
            vec![("113".to_string(), "1".to_string())]
        );
    }

    #[test]
    fn test_get_candidate_sems_live() {
        let cands = get_candidate_sems(5);
        assert_eq!(cands.len(), 5);

        for (year_str, sem_str) in &cands {
            let y: i32 = year_str.parse().expect("ROC year should be integer");
            assert!(y > 100);
            assert!(sem_str == "1" || sem_str == "2");
        }

        for pair in cands.windows(2) {
            let (prev_y, prev_s): (i32, u32) = (pair[0].0.parse().unwrap(), pair[0].1.parse().unwrap());
            let (next_y, next_s): (i32, u32) = (pair[1].0.parse().unwrap(), pair[1].1.parse().unwrap());

            if prev_s == 2 {
                assert_eq!(next_y, prev_y);
                assert_eq!(next_s, 1);
            } else {
                assert_eq!(next_y, prev_y - 1);
                assert_eq!(next_s, 2);
            }
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct CalendarEvent {
    pub id: i64,
    pub title: String,
    pub start: chrono::NaiveDateTime,
    pub end: chrono::NaiveDateTime,
    pub all_day: bool,
    pub place: Option<String>,
    pub content: Option<String>,
    pub creator_name: Option<String>,
}

#[allow(dead_code)]
#[derive(Debug, Clone, Deserialize)]
pub struct RawCalendarEvent {
    pub id: Option<i64>,
    #[serde(rename = "calStart")]
    pub cal_start: i64,
    #[serde(rename = "calEnd")]
    pub cal_end: i64,
    #[serde(rename = "allDay")]
    pub all_day: Option<String>,
    #[serde(rename = "isHoliday")]
    pub is_holiday: Option<String>,
    #[serde(rename = "calTitle")]
    pub cal_title: Option<String>,
    #[serde(rename = "calPlace")]
    pub cal_place: Option<String>,
    #[serde(rename = "calContent")]
    pub cal_content: Option<String>,
    #[serde(rename = "ownerName")]
    pub owner_name: Option<String>,
    #[serde(rename = "creatorName")]
    pub creator_name: Option<String>,
}

