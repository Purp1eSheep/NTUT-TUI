use std::collections::{HashMap, HashSet};

use crate::api::models::{Course, Grade, SemesterGrades};
use crate::api::parser::classify_course_category_with_dept;

#[derive(Default, Debug, Clone, PartialEq)]
pub struct SemesterSummary {
    pub total_credits: f32,
    pub passed_credits: f32,
    pub weighted_avg: Option<f32>,
}

pub fn is_passed(grade: &Grade) -> bool {
    if grade.score.contains("通過") {
        return true;
    }
    if let Ok(score) = grade.score.parse::<f32>() {
        return score >= 60.0;
    }
    false
}

pub fn calculate_semester_summary(grades: &[Grade]) -> SemesterSummary {
    let mut total_credits = 0.0;
    let mut passed_credits = 0.0;
    let mut weighted_sum = 0.0;
    let mut scored_credits = 0.0;

    for g in grades {
        let cred = g.credits.parse::<f32>().unwrap_or(0.0);
        total_credits += cred;
        if is_passed(g) {
            passed_credits += cred;
        }

        if let Ok(score) = g.score.parse::<f32>() {
            weighted_sum += score * cred;
            scored_credits += cred;
        }
    }

    let weighted_avg = if scored_credits > 0.0 {
        Some(weighted_sum / scored_credits)
    } else {
        None
    };

    SemesterSummary {
        total_credits,
        passed_credits,
        weighted_avg,
    }
}

pub fn calculate_overall_summary(semesters: &[SemesterGrades]) -> (usize, f32, f32) {
    let total_semesters = semesters.len();
    let mut total_credits = 0.0;
    let mut passed_credits = 0.0;

    for s in semesters {
        for g in &s.grades {
            let cred = g.credits.parse::<f32>().unwrap_or(0.0);
            total_credits += cred;
            if is_passed(g) {
                passed_credits += cred;
            }
        }
    }

    (total_semesters, total_credits, passed_credits)
}

#[derive(Default, Debug, Clone, PartialEq)]
pub struct CategorizedCredits {
    /// △ 校訂必修 (passed, total)
    pub general_required: (f32, f32),
    /// ◇ 博雅通識 (passed, total)
    pub general_education: (f32, f32),
    /// ▲ 專業必修 (passed, total)
    pub major_required: (f32, f32),
    /// ★ 專業選修 (本系專業選修) (passed, total)
    pub major_elective: (f32, f32),
    /// ☆ 系外選修 (外系學分) (passed, total)
    pub outside_elective: (f32, f32),
}

impl CategorizedCredits {
    pub fn total_passed(&self) -> f32 {
        self.general_required.0
            + self.general_education.0
            + self.major_required.0
            + self.major_elective.0
            + self.outside_elective.0
    }

    pub fn total_taken(&self) -> f32 {
        self.general_required.1
            + self.general_education.1
            + self.major_required.1
            + self.major_elective.1
            + self.outside_elective.1
    }
}

pub fn detect_department_code_from_grades(grades: &[Grade]) -> Option<String> {
    let mut counts = HashMap::new();
    for g in grades {
        if g.required_elective == "必" && g.code.len() >= 3 {
            let p = &g.code[0..3];
            if !matches!(p, "100" | "110" | "140" | "141" | "142" | "14E") {
                *counts.entry(p.to_string()).or_insert(0) += 1;
            }
        }
    }
    counts.into_iter().max_by_key(|&(_, c)| c).map(|(k, _)| k)
}

pub fn detect_department_code_from_semesters(semesters: &[SemesterGrades]) -> Option<String> {
    let mut counts = HashMap::new();
    for s in semesters {
        for g in &s.grades {
            if g.required_elective == "必" && g.code.len() >= 3 {
                let p = &g.code[0..3];
                if !matches!(p, "100" | "110" | "140" | "141" | "142" | "14E") {
                    *counts.entry(p.to_string()).or_insert(0) += 1;
                }
            }
        }
    }
    counts.into_iter().max_by_key(|&(_, c)| c).map(|(k, _)| k)
}

pub fn calculate_categorized_credits(grades: &[Grade]) -> CategorizedCredits {
    let dept = detect_department_code_from_grades(grades);
    calculate_categorized_credits_with_dept(grades, dept.as_deref())
}

pub fn calculate_categorized_credits_with_dept(
    grades: &[Grade],
    dept: Option<&str>,
) -> CategorizedCredits {
    let mut cat = CategorizedCredits::default();

    for g in grades {
        let cred = g.credits.parse::<f32>().unwrap_or(0.0);
        let passed = is_passed(g);

        let sym = if !g.category_symbol.is_empty() {
            if g.category_symbol == "△"
                && (g.required_elective == "通"
                    || g.code.starts_with("141")
                    || g.code.starts_with("142")
                    || g.name.contains("博雅"))
            {
                "◇"
            } else if g.category_symbol == "★"
                && dept.is_some()
                && !g.code.is_empty()
                && g.code.len() >= 3
                && !g.code.starts_with("14")
                && !g.code.starts_with(dept.unwrap())
            {
                "☆"
            } else {
                g.category_symbol.as_str()
            }
        } else {
            let (s, _) = classify_course_category_with_dept(
                &g.name,
                &g.code,
                &g.required_elective,
                "",
                dept,
            );
            s
        };

        match sym {
            "▲" => {
                cat.major_required.1 += cred;
                if passed {
                    cat.major_required.0 += cred;
                }
            }
            "★" => {
                cat.major_elective.1 += cred;
                if passed {
                    cat.major_elective.0 += cred;
                }
            }
            "☆" => {
                cat.outside_elective.1 += cred;
                if passed {
                    cat.outside_elective.0 += cred;
                }
            }
            "◇" => {
                cat.general_education.1 += cred;
                if passed {
                    cat.general_education.0 += cred;
                }
            }
            _ => {
                cat.general_required.1 += cred;
                if passed {
                    cat.general_required.0 += cred;
                }
            }
        }
    }

    cat
}

pub fn calculate_overall_categorized_credits(semesters: &[SemesterGrades]) -> CategorizedCredits {
    let dept = detect_department_code_from_semesters(semesters);
    let mut total = CategorizedCredits::default();
    for s in semesters {
        let sub = calculate_categorized_credits_with_dept(&s.grades, dept.as_deref());
        total.general_required.0 += sub.general_required.0;
        total.general_required.1 += sub.general_required.1;
        total.general_education.0 += sub.general_education.0;
        total.general_education.1 += sub.general_education.1;
        total.major_required.0 += sub.major_required.0;
        total.major_required.1 += sub.major_required.1;
        total.major_elective.0 += sub.major_elective.0;
        total.major_elective.1 += sub.major_elective.1;
        total.outside_elective.0 += sub.outside_elective.0;
        total.outside_elective.1 += sub.outside_elective.1;
    }
    total
}

#[derive(Default, Debug, Clone, PartialEq)]
pub struct SemesterPreviewCredits {
    pub total: f32,
    pub general_required: f32,
    pub general_education: f32,
    pub major_required: f32,
    pub major_elective: f32,
    pub outside_elective: f32,
    pub courses_count: usize,
}

pub fn calculate_schedule_credits(
    courses: &[Course],
) -> SemesterPreviewCredits {
    calculate_schedule_credits_with_dept(courses, None)
}

pub fn calculate_schedule_credits_with_dept(
    courses: &[Course],
    dept: Option<&str>,
) -> SemesterPreviewCredits {
    let mut seen = HashSet::new();
    let mut preview = SemesterPreviewCredits::default();

    for c in courses {
        let key = if !c.id.is_empty() {
            c.id.clone()
        } else if !c.name.is_empty() {
            c.name.clone()
        } else {
            continue;
        };

        if !seen.insert(key) {
            continue;
        }

        let cred = c.credit.parse::<f32>().unwrap_or(0.0);
        let cat_symbol = if !c.course_type.is_empty() {
            c.course_type.as_str()
        } else {
            let (sym, _) = classify_course_category_with_dept(
                &c.name, &c.id, "", "", dept,
            );
            sym
        };

        preview.total += cred;
        preview.courses_count += 1;
        if cat_symbol.contains('◇') || cat_symbol.contains("博雅") || cat_symbol.contains("通識") {
            preview.general_education += cred;
        } else if cat_symbol.contains('▲') || cat_symbol.contains("專業必修") {
            preview.major_required += cred;
        } else if cat_symbol.contains('☆') || cat_symbol.contains("系外") {
            preview.outside_elective += cred;
        } else if cat_symbol.contains('★') || cat_symbol.contains("專業選修") {
            preview.major_elective += cred;
        } else {
            preview.general_required += cred;
        }
    }

    preview
}
