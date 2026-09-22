use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct Course {
    pub day: String,
    pub period: String,
    pub name: String,
    pub instructor: String,
    pub location: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct Grade {
    pub name: String,
    pub required_elective: String,
    pub credits: String,
    pub score: String,
}

#[derive(Serialize, Deserialize, Default, Clone, Debug, PartialEq)]
pub struct SemesterGrades {
    pub semester: String,
    pub grades: Vec<Grade>,
}
