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

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Default)]
pub struct Semester {
    pub year: u32,
    pub term: u8,
}

impl Semester {
    pub fn to_key(&self) -> String {
        format!("{}-{}", self.year, self.term)
    }
}

/// Returns the semester immediately following `(year, term)`.
pub fn next_semester(year: u32, term: u8) -> Semester {
    if term == 1 {
        Semester { year, term: 2 }
    } else {
        Semester {
            year: year + 1,
            term: 1,
        }
    }
}

/// Returns the current ROC semester calculated from `chrono::Local::now()`.
pub fn current_semester_struct() -> Semester {
    use chrono::Datelike;
    let now = chrono::Local::now();
    let (y_str, t_str) = date_to_semester(now.year(), now.month());
    Semester {
        year: y_str.parse().unwrap_or(115),
        term: t_str.parse().unwrap_or(1),
    }
}

/// Returns the current semester key (e.g. `"115-1"`).
pub fn current_semester_key() -> String {
    current_semester_struct().to_key()
}

/// Returns the next semester key (e.g. `"115-2"`).
#[cfg_attr(not(test), allow(dead_code))]
pub fn next_semester_key() -> String {
    let c = current_semester_struct();
    next_semester(c.year, c.term).to_key()
}

/// Parses a semester key string such as `"115-2"` into a `Semester`.
pub fn parse_semester_key(key: &str) -> Option<Semester> {
    let (y, t) = key.trim().split_once('-')?;
    let year = y.trim().parse::<u32>().ok()?;
    let term = t.trim().parse::<u8>().ok()?;
    Some(Semester { year, term })
}

/// Deduplicates and sorts semester keys in descending chronological order.
pub fn sort_semester_keys_desc(sems: &mut Vec<String>) {
    let mut seen = std::collections::HashSet::new();
    sems.retain(|s| seen.insert(s.clone()));
    sems.sort_by(
        |a, b| match (parse_semester_key(a), parse_semester_key(b)) {
            (Some(sa), Some(sb)) => (sb.year, sb.term).cmp(&(sa.year, sa.term)),
            (Some(_), None) => std::cmp::Ordering::Less,
            (None, Some(_)) => std::cmp::Ordering::Greater,
            (None, None) => b.cmp(a),
        },
    );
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
#[cfg(test)]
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
#[cfg(test)]
pub fn get_candidate_sems(n: usize) -> Vec<(String, String)> {
    use chrono::Datelike;
    let now = chrono::Local::now();
    let year = now.year();
    let month = now.month();
    candidate_sems_from_date(year, month, n)
}

/// Generates `n` candidate semesters starting from the next semester of `(year, month)` and stepping backward.
pub fn candidate_sems_with_next_from_date(
    year: i32,
    month: u32,
    n: usize,
) -> Vec<(String, String)> {
    if n == 0 {
        return Vec::new();
    }
    let (cur_y_str, cur_s_str) = date_to_semester(year, month);
    let cur_y: u32 = cur_y_str.parse().unwrap_or((year - 1911).max(0) as u32);
    let cur_s: u8 = cur_s_str.parse().unwrap_or(1);
    let nxt = next_semester(cur_y, cur_s);
    let mut roc_year = nxt.year as i32;
    let mut sem = nxt.term;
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

/// Dynamically calculates candidate semesters starting from the next semester using `chrono::Local::now()`.
pub fn get_candidate_sems_with_next(n: usize) -> Vec<(String, String)> {
    use chrono::Datelike;
    let now = chrono::Local::now();
    candidate_sems_with_next_from_date(now.year(), now.month(), n)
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
    #[allow(dead_code)]
    pub owner_name: Option<String>,
    #[serde(rename = "creatorName")]
    pub creator_name: Option<String>,
}

// ── Campus Course (Gnehs CDN full-catalog) ──────────────────────────────

/// A named item with optional link/code (used for teacher, class, classroom arrays).
#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct CampusNamedItem {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    #[allow(dead_code)]
    pub link: Option<String>,
    #[serde(default)]
    #[allow(dead_code)]
    pub code: Option<String>,
}

/// Bilingual course name (zh required, en optional).
#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct CampusCourseName {
    #[serde(default)]
    pub zh: String,
    #[serde(default)]
    pub en: Option<String>,
}

/// A course entry from the Gnehs CDN main.json campus catalog.
#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct CampusCourse {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub code: String,
    #[serde(default)]
    pub name: CampusCourseName,
    #[serde(default)]
    pub credit: String,
    #[serde(default)]
    pub hours: String,
    #[serde(default, rename = "courseType")]
    pub course_type: String,
    #[serde(default)]
    pub stage: String,
    #[serde(default)]
    pub class: Vec<CampusNamedItem>,
    #[serde(default)]
    pub teacher: Vec<CampusNamedItem>,
    #[serde(default)]
    pub time: std::collections::HashMap<String, Vec<String>>,
    #[serde(default)]
    pub classroom: Vec<CampusNamedItem>,
    #[serde(default)]
    pub notes: String,
    #[serde(default)]
    pub language: String,
}

impl CampusCourse {
    /// Comma-joined teacher names.
    pub fn teachers_string(&self) -> String {
        self.teacher
            .iter()
            .map(|t| t.name.as_str())
            .collect::<Vec<_>>()
            .join(", ")
    }

    /// Comma-joined classroom names.
    pub fn classrooms_string(&self) -> String {
        self.classroom
            .iter()
            .map(|c| c.name.as_str())
            .collect::<Vec<_>>()
            .join(", ")
    }

    /// Comma-joined class names.
    pub fn classes_string(&self) -> String {
        self.class
            .iter()
            .map(|c| c.name.as_str())
            .collect::<Vec<_>>()
            .join(", ")
    }

    fn map_weekday_key(day: &str) -> (usize, &str, &str) {
        match day {
            "mon" | "1" => (0, "一", "星期一"),
            "tue" | "2" => (1, "二", "星期二"),
            "wed" | "3" => (2, "三", "星期三"),
            "thu" | "4" => (3, "四", "星期四"),
            "fri" | "5" => (4, "五", "星期五"),
            "sat" | "6" => (5, "六", "星期六"),
            "sun" | "7" => (6, "日", "星期日"),
            other => (7, other, other),
        }
    }

    fn ordered_time_entries(&self) -> Vec<(&str, &str, Vec<&str>)> {
        let mut entries: Vec<(usize, &str, &str, &str, Vec<&str>)> = self
            .time
            .iter()
            .filter_map(|(day, periods)| {
                let clean: Vec<&str> = periods
                    .iter()
                    .map(|p| p.trim())
                    .filter(|p| !p.is_empty())
                    .collect();
                if clean.is_empty() {
                    return None;
                }
                let (rank, short_day, full_day) = Self::map_weekday_key(day.as_str());
                Some((rank, day.as_str(), short_day, full_day, clean))
            })
            .collect();
        entries.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(b.1)));
        entries
            .into_iter()
            .map(|(_, _, short_day, full_day, clean)| (short_day, full_day, clean))
            .collect()
    }

    pub fn formatted_time_slots(&self) -> String {
        self.ordered_time_entries()
            .into_iter()
            .map(|(short_day, _, periods)| format!("{}:{}", short_day, periods.join(",")))
            .collect::<Vec<_>>()
            .join(";")
    }

    pub fn to_schedule_courses(&self) -> Vec<Course> {
        self.ordered_time_entries()
            .into_iter()
            .map(|(_, full_day, periods)| Course {
                day: full_day.to_string(),
                period: periods.join(", "),
                name: self.name.zh.clone(),
                instructor: self.teachers_string(),
                location: self.classrooms_string(),
                id: self.id.clone(),
                credit: self.credit.clone(),
                course_type: self.course_type.clone(),
            })
            .collect()
    }
}

// ── Withdrawal Statistics (Gnehs CDN analytics) ─────────────────────────

/// A single teacher's withdrawal statistics from the Gnehs CDN analytics endpoint.
#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct WithdrawalStatItem {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub withdraw: u32,
    #[serde(default)]
    pub people: u32,
    #[serde(default)]
    pub rate: f64,
    #[serde(default)]
    pub rate_percent: String,
}

/// Wrapper for the `{ "data": [...] }` response shape from the withdrawal endpoint.
#[derive(Deserialize, Debug)]
pub struct WithdrawalResponse {
    #[serde(default)]
    pub data: Vec<WithdrawalStatItem>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_date_to_semester() {
        assert_eq!(
            date_to_semester(2024, 9),
            ("113".to_string(), "1".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 3),
            ("113".to_string(), "2".to_string())
        );
        assert_eq!(
            date_to_semester(2026, 10),
            ("115".to_string(), "1".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 1),
            ("113".to_string(), "1".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 2),
            ("113".to_string(), "2".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 7),
            ("113".to_string(), "2".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 8),
            ("114".to_string(), "1".to_string())
        );
        assert_eq!(
            date_to_semester(2025, 12),
            ("114".to_string(), "1".to_string())
        );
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

        assert_eq!(
            candidate_sems_from_date(2025, 3, 0),
            Vec::<(String, String)>::new()
        );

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
            let (prev_y, prev_s): (i32, u32) =
                (pair[0].0.parse().unwrap(), pair[0].1.parse().unwrap());
            let (next_y, next_s): (i32, u32) =
                (pair[1].0.parse().unwrap(), pair[1].1.parse().unwrap());

            if prev_s == 2 {
                assert_eq!(next_y, prev_y);
                assert_eq!(next_s, 1);
            } else {
                assert_eq!(next_y, prev_y - 1);
                assert_eq!(next_s, 2);
            }
        }
    }

    #[test]
    fn test_next_semester_and_sorting_helpers() {
        assert_eq!(next_semester(115, 1), Semester { year: 115, term: 2 });
        assert_eq!(next_semester(115, 2), Semester { year: 116, term: 1 });

        assert_eq!(
            parse_semester_key("115-2"),
            Some(Semester { year: 115, term: 2 })
        );
        assert_eq!(parse_semester_key("invalid"), None);

        let mut keys = vec![
            "114-1".to_string(),
            "115-2".to_string(),
            "114-2".to_string(),
            "115-2".to_string(),
            "115-1".to_string(),
            "99-2".to_string(),
        ];
        sort_semester_keys_desc(&mut keys);
        assert_eq!(keys, vec!["115-2", "115-1", "114-2", "114-1", "99-2"]);

        assert_eq!(
            candidate_sems_with_next_from_date(2026, 12, 4),
            vec![
                ("115".to_string(), "2".to_string()),
                ("115".to_string(), "1".to_string()),
                ("114".to_string(), "2".to_string()),
                ("114".to_string(), "1".to_string()),
            ]
        );
    }

    #[test]
    fn test_campus_course_time_slots_ordering_and_empty_days() {
        let mut time = std::collections::HashMap::new();
        time.insert("sun".to_string(), vec!["1".to_string()]);
        time.insert("mon".to_string(), vec![]);
        time.insert("tue".to_string(), vec!["3".to_string(), "4".to_string()]);
        time.insert("wed".to_string(), vec!["".to_string(), " ".to_string()]);
        time.insert("thu".to_string(), vec!["5".to_string()]);

        let course = CampusCourse {
            id: "12345".to_string(),
            name: CampusCourseName {
                zh: "跨週課程".to_string(),
                en: None,
            },
            credit: "3.0".to_string(),
            time,
            ..Default::default()
        };

        assert_eq!(course.formatted_time_slots(), "二:3,4;四:5;日:1");
        let slots = course.to_schedule_courses();
        assert_eq!(slots.len(), 3);
        assert_eq!(slots[0].day, "星期二");
        assert_eq!(slots[0].period, "3, 4");
        assert_eq!(slots[1].day, "星期四");
        assert_eq!(slots[1].period, "5");
        assert_eq!(slots[2].day, "星期日");
        assert_eq!(slots[2].period, "1");

        let mut all_empty = std::collections::HashMap::new();
        all_empty.insert("mon".to_string(), vec![]);
        let tba_course = CampusCourse {
            id: "99999".to_string(),
            time: all_empty,
            ..Default::default()
        };
        assert_eq!(tba_course.formatted_time_slots(), "");
        assert!(tba_course.to_schedule_courses().is_empty());
    }
}
