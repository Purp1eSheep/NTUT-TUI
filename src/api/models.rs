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
