use crate::api::models::Course;
use crate::ui::schedule::{period_includes, period_time_range};
use chrono::{Datelike, NaiveDate, NaiveDateTime, NaiveTime, Weekday};
use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};

/// Parses a semester label (e.g. "113-1", "113-2", "1131", "113下")
/// into Gregorian academic year and semester (1 or 2).
pub fn parse_semester_label(label: &str) -> (i32, u32) {
    let re = regex::Regex::new(r"(\d{2,4})[^\d]*?([12上下])").unwrap();
    if let Some(caps) = re.captures(label) {
        let yr: i32 = caps[1].parse().unwrap_or(113);
        let sem = if &caps[2] == "2" || &caps[2] == "下" {
            2
        } else {
            1
        };
        return (if yr < 1000 { yr + 1911 } else { yr }, sem);
    }
    let digits: String = label.chars().filter(|c| c.is_ascii_digit()).collect();
    if digits.len() == 4 {
        let yr: i32 = digits[..3].parse().unwrap_or(113);
        let sem: u32 = digits[3..].parse().unwrap_or(1);
        return (
            if yr < 1000 { yr + 1911 } else { yr },
            if sem == 2 { 2 } else { 1 },
        );
    }
    if digits.len() == 3 {
        let yr: i32 = digits.parse().unwrap_or(113);
        return (yr + 1911, 1);
    }
    (2024, 1)
}

/// Resolves the starting Monday for the given semester label, or uses the provided date.
pub fn resolve_semester_start(semester_label: &str, sem_start: Option<NaiveDate>) -> NaiveDate {
    if let Some(date) = sem_start {
        return date;
    }
    let (greg_year, sem) = parse_semester_label(semester_label);
    let target = if sem == 1 {
        NaiveDate::from_ymd_opt(greg_year, 9, 11)
            .unwrap_or(NaiveDate::from_ymd_opt(2024, 9, 11).unwrap())
    } else {
        NaiveDate::from_ymd_opt(greg_year + 1, 2, 16)
            .unwrap_or(NaiveDate::from_ymd_opt(2025, 2, 16).unwrap())
    };
    target - chrono::Duration::days(target.weekday().num_days_from_monday() as i64)
}

/// Parses weekday string (e.g. "星期一", "週一", "一", "Mon") into a Chrono Weekday.
pub fn parse_weekday(day: &str) -> Option<Weekday> {
    let d = day.trim();
    if d.contains('一') || d.eq_ignore_ascii_case("mon") {
        Some(Weekday::Mon)
    } else if d.contains('二') || d.eq_ignore_ascii_case("tue") {
        Some(Weekday::Tue)
    } else if d.contains('三') || d.eq_ignore_ascii_case("wed") {
        Some(Weekday::Wed)
    } else if d.contains('四') || d.eq_ignore_ascii_case("thu") {
        Some(Weekday::Thu)
    } else if d.contains('五') || d.eq_ignore_ascii_case("fri") {
        Some(Weekday::Fri)
    } else if d.contains('六') || d.eq_ignore_ascii_case("sat") {
        Some(Weekday::Sat)
    } else if d.contains('日') || d.contains('天') || d.eq_ignore_ascii_case("sun") {
        Some(Weekday::Sun)
    } else {
        None
    }
}

/// Parses period string like "5~6", "2", "1, 2" into (start_time, end_time) pairs.
pub fn parse_course_time_ranges(period_str: &str) -> Vec<(NaiveTime, NaiveTime)> {
    let mut ranges = Vec::new();
    for part in period_str.split(&[',', ' ', ';'][..]) {
        let part = part.trim();
        if part.is_empty() {
            continue;
        }
        if let Some((start_p, end_p)) = part.split_once('~') {
            if let (Some((start_time, _)), Some((_, end_time))) = (
                period_time_range(start_p.trim()),
                period_time_range(end_p.trim()),
            ) {
                ranges.push((start_time, end_time));
            }
        } else if let Some((start_time, end_time)) = period_time_range(part) {
            ranges.push((start_time, end_time));
        }
    }
    ranges
}

/// Escapes RFC 5545 text characters: \, ;, ,, \n
pub fn ics_escape(s: &str) -> String {
    s.replace('\\', "\\\\")
        .replace(';', "\\;")
        .replace(',', "\\,")
        .replace('\r', "")
        .replace('\n', "\\n")
}

/// Generates standard RFC 5545 iCalendar (.ics) format from schedule courses.
pub fn export_ics(
    schedule: &[Course],
    semester_label: &str,
    sem_start: Option<NaiveDate>,
) -> String {
    let mut ics = String::from(
        "BEGIN:VCALENDAR\r\n\
         VERSION:2.0\r\n\
         PRODID:-//ntut_tui//Schedule Export//EN\r\n\
         CALSCALE:GREGORIAN\r\n\
         METHOD:PUBLISH\r\n",
    );

    let sem_monday = resolve_semester_start(semester_label, sem_start);
    let dtstamp = chrono::Utc::now().format("%Y%m%dT%H%M%SZ").to_string();
    let sem_clean: String = semester_label
        .chars()
        .filter(|c| c.is_alphanumeric() || *c == '-')
        .collect();

    for (c_idx, c) in schedule.iter().enumerate() {
        if c.name.trim().is_empty() {
            continue;
        }
        let Some(weekday) = parse_weekday(&c.day) else {
            continue;
        };
        let ranges = parse_course_time_ranges(&c.period);
        if ranges.is_empty() {
            continue;
        }

        let day_offset = weekday.num_days_from_monday();
        let event_date = sem_monday + chrono::Duration::days(day_offset as i64);

        let id_clean: String = if !c.id.trim().is_empty() {
            c.id.chars().filter(|ch| ch.is_alphanumeric()).collect()
        } else {
            format!("c{}", c_idx)
        };

        for (r_idx, (start_time, end_time)) in ranges.into_iter().enumerate() {
            let dtstart = NaiveDateTime::new(event_date, start_time);
            let dtend = NaiveDateTime::new(event_date, end_time);
            let uid = format!(
                "ntut-{}-{}-{}-{}-{}@ntut-tui",
                sem_clean,
                id_clean,
                day_offset,
                start_time.format("%H%M"),
                r_idx
            );

            let desc = format!(
                "課號: {}\\n教師: {}\\n學分: {}\\n修別: {}",
                ics_escape(&c.id),
                ics_escape(&c.instructor),
                ics_escape(&c.credit),
                ics_escape(&c.course_type),
            );

            ics.push_str(&format!(
                "BEGIN:VEVENT\r\nUID:{uid}\r\nDTSTAMP:{dtstamp}\r\nDTSTART:{}\r\nDTEND:{}\r\nRRULE:FREQ=WEEKLY;COUNT=18\r\nSUMMARY:{}\r\nLOCATION:{}\r\nDESCRIPTION:{desc}\r\nEND:VEVENT\r\n",
                dtstart.format("%Y%m%dT%H%M%S"),
                dtend.format("%Y%m%dT%H%M%S"),
                ics_escape(&c.name),
                ics_escape(&c.location),
            ));
        }
    }

    ics.push_str("END:VCALENDAR\r\n");
    ics
}

/// East Asian Width character width calculator.
fn char_width(c: char) -> usize {
    let u = c as u32;
    if u < 0x20 || (0x7F..=0x9F).contains(&u) {
        0
    } else if (0x20..=0x7E).contains(&u) {
        1
    } else if (0x1100..=0x115F).contains(&u)
        || (0x2E80..=0xA4CF).contains(&u)
        || (0xAC00..=0xD7A3).contains(&u)
        || (0xF900..=0xFAFF).contains(&u)
        || (0xFE10..=0xFE6F).contains(&u)
        || (0xFF00..=0xFF60).contains(&u)
        || (0xFFE0..=0xFFE6).contains(&u)
        || (0x20000..=0x3FFFD).contains(&u)
    {
        2
    } else {
        1
    }
}

fn str_width(s: &str) -> usize {
    s.chars().map(char_width).sum()
}

fn truncate_to_width(s: &str, max_w: usize) -> String {
    let mut res = String::new();
    let (mut w, limit) = (
        0,
        if str_width(s) > max_w {
            max_w.saturating_sub(2)
        } else {
            max_w
        },
    );
    for c in s.chars() {
        let cw = char_width(c);
        if w + cw > limit {
            break;
        }
        res.push(c);
        w += cw;
    }
    if str_width(s) > max_w {
        res.push_str("..");
    }
    res
}

fn pad_center(s: &str, target_width: usize) -> String {
    let truncated = truncate_to_width(s, target_width);
    let w = str_width(&truncated);
    if w >= target_width {
        return truncated;
    }
    let total_pad = target_width - w;
    let left_pad = total_pad / 2;
    let right_pad = total_pad - left_pad;
    format!(
        "{}{}{}",
        " ".repeat(left_pad),
        truncated,
        " ".repeat(right_pad)
    )
}

fn period_time_str(period: &str) -> &'static str {
    match period {
        "1" => "08:10-09:00",
        "2" => "09:10-10:00",
        "3" => "10:10-11:00",
        "4" => "11:10-12:00",
        "N" => "12:10-13:00",
        "5" => "13:10-14:00",
        "6" => "14:10-15:00",
        "7" => "15:10-16:00",
        "8" => "16:10-17:00",
        "9" => "17:10-18:00",
        "A" => "18:25-19:15",
        "B" => "19:20-20:10",
        "C" => "20:15-21:05",
        "D" => "21:10-22:00",
        _ => "",
    }
}

fn normalize_category(raw: &str) -> String {
    let t = raw.trim();
    if t.contains('▲') || t.contains("專業必修") {
        "▲ 專業必修".into()
    } else if t.contains('★') || t.contains("專業選修") {
        "★ 專業選修".into()
    } else if t.contains('△') || t.contains("校訂必修") {
        "△ 校訂必修".into()
    } else if t.contains('◇') || t.contains("博雅") || t.contains("通識") {
        "◇ 博雅通識".into()
    } else if t.contains('☆') || t.contains("系外") {
        "☆ 系外選修".into()
    } else if t.contains('○') {
        "○ 必修".into()
    } else if t.is_empty() {
        "未分類".into()
    } else {
        t.to_string()
    }
}

fn push_border(
    out: &mut String,
    left: char,
    cross: char,
    right: char,
    col0_w: usize,
    day_col_w: usize,
    day_count: usize,
) {
    out.push(left);
    out.push_str(&"─".repeat(col0_w));
    for _ in 0..day_count {
        out.push(cross);
        out.push_str(&"─".repeat(day_col_w));
    }
    out.push(right);
    out.push('\n');
}

/// Builds a clean ASCII / Unicode table representation of the weekly schedule.
pub fn export_ascii(schedule: &[Course], semester_label: &str) -> String {
    let mut out = String::new();
    out.push_str(&format!("=== NTUT 課表 ({}) ===\n\n", semester_label));

    let has_sat = schedule.iter().any(|c| c.day == "星期六" || c.day == "六");
    let has_sun = schedule.iter().any(|c| c.day == "星期日" || c.day == "日");

    let mut active_days = vec![
        ("一", "星期一"),
        ("二", "星期二"),
        ("三", "星期三"),
        ("四", "星期四"),
        ("五", "星期五"),
    ];
    if has_sat {
        active_days.push(("六", "星期六"));
    }
    if has_sun {
        active_days.push(("日", "星期日"));
    }

    let mut active_periods = vec!["1", "2", "3", "4", "N", "5", "6", "7", "8", "9"];
    let night_periods = ["A", "B", "C", "D"];
    let max_night_idx = night_periods
        .iter()
        .rposition(|&p| schedule.iter().any(|c| period_includes(&c.period, p)));
    if let Some(idx) = max_night_idx {
        for &p in &night_periods[..=idx] {
            active_periods.push(p);
        }
    }

    let (col0_w, day_col_w) = (13, 14);

    push_border(
        &mut out,
        '┌',
        '┬',
        '┐',
        col0_w,
        day_col_w,
        active_days.len(),
    );

    // Header row
    out.push('│');
    out.push_str(&pad_center("節次/時間", col0_w));
    for (d_short, _) in &active_days {
        out.push('│');
        out.push_str(&pad_center(d_short, day_col_w));
    }
    out.push_str("│\n");

    push_border(
        &mut out,
        '├',
        '┼',
        '┤',
        col0_w,
        day_col_w,
        active_days.len(),
    );

    // Body rows
    for (p_idx, &period) in active_periods.iter().enumerate() {
        let time_str = period_time_str(period);

        // Line 1: Period number + Course name
        out.push('│');
        out.push_str(&pad_center(period, col0_w));
        for (d_short, d_full) in &active_days {
            out.push('│');
            let course = schedule.iter().find(|c| {
                (c.day == *d_full || c.day == *d_short) && period_includes(&c.period, period)
            });
            out.push_str(&pad_center(
                course.map(|c| c.name.trim()).unwrap_or(""),
                day_col_w,
            ));
        }
        out.push_str("│\n");

        // Line 2: Time range + Course location
        out.push('│');
        out.push_str(&pad_center(time_str, col0_w));
        for (d_short, d_full) in &active_days {
            out.push('│');
            let course = schedule.iter().find(|c| {
                (c.day == *d_full || c.day == *d_short) && period_includes(&c.period, period)
            });
            out.push_str(&pad_center(
                course.map(|c| c.location.trim()).unwrap_or(""),
                day_col_w,
            ));
        }
        out.push_str("│\n");

        if p_idx + 1 < active_periods.len() {
            push_border(
                &mut out,
                '├',
                '┼',
                '┤',
                col0_w,
                day_col_w,
                active_days.len(),
            );
        } else {
            push_border(
                &mut out,
                '└',
                '┴',
                '┘',
                col0_w,
                day_col_w,
                active_days.len(),
            );
        }
    }

    // Unscheduled courses
    let unscheduled: Vec<&Course> = schedule
        .iter()
        .filter(|c| {
            c.day.is_empty() || c.day == "未排定" || c.period.is_empty() || c.period == "未排定"
        })
        .collect();

    if !unscheduled.is_empty() {
        out.push_str("\n【未排定時間課程】\n");
        for c in unscheduled {
            let cred_str = if c.credit.is_empty() { "--" } else { &c.credit };
            out.push_str(&format!(
                "- {} ({} 學分 / {}) 教師: {}\n",
                c.name.trim(),
                cred_str,
                normalize_category(&c.course_type),
                c.instructor.trim()
            ));
        }
    }

    // Summary calculation (deduplicated by course ID + name)
    let mut seen = HashSet::new();
    let mut unique_courses = Vec::new();
    for c in schedule {
        let key = if !c.id.trim().is_empty() && !c.name.trim().is_empty() {
            format!("{}:{}", c.id.trim(), c.name.trim())
        } else if !c.id.trim().is_empty() {
            c.id.trim().to_string()
        } else if !c.name.trim().is_empty() {
            c.name.trim().to_string()
        } else {
            continue;
        };
        if seen.insert(key) {
            unique_courses.push(c);
        }
    }

    let total_courses = unique_courses.len();
    let mut total_credits = 0.0f32;
    let mut cat_breakdown: BTreeMap<String, (usize, f32)> = BTreeMap::new();

    for c in &unique_courses {
        let cred = c.credit.parse::<f32>().unwrap_or(0.0);
        total_credits += cred;
        let cat = normalize_category(&c.course_type);
        let entry = cat_breakdown.entry(cat).or_insert((0, 0.0));
        entry.0 += 1;
        entry.1 += cred;
    }

    out.push_str("\n【學期學分統計】\n");
    out.push_str(&format!("- 總課程數: {} 門\n", total_courses));
    out.push_str(&format!("- 總學分數: {:.1} 學分\n", total_credits));
    if !cat_breakdown.is_empty() {
        out.push_str("- 分類統計:\n");
        for (cat, (cnt, creds)) in cat_breakdown {
            out.push_str(&format!("  * {}: {} 門 ({:.1} 學分)\n", cat, cnt, creds));
        }
    }

    out
}

/// Saves export files: `ntut_schedule_{semester_label}.ics` and `ntut_schedule_{semester_label}.txt`.
pub fn save_export_files(
    schedule: &[Course],
    semester_label: &str,
    target_dir: &Path,
) -> anyhow::Result<(PathBuf, PathBuf)> {
    std::fs::create_dir_all(target_dir)?;
    let trimmed = semester_label.replace(['/', '\\'], "-").trim().to_string();
    let safe_label = if trimmed.is_empty() {
        "current"
    } else {
        &trimmed
    };

    let ics_path = target_dir.join(format!("ntut_schedule_{safe_label}.ics"));
    let txt_path = target_dir.join(format!("ntut_schedule_{safe_label}.txt"));

    let ics_content = export_ics(schedule, semester_label, None);
    let txt_content = export_ascii(schedule, semester_label);

    std::fs::write(&ics_path, ics_content)?;
    std::fs::write(&txt_path, txt_content)?;

    Ok((ics_path, txt_path))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample(id: &str, day: &str, period: &str, name: &str, cred: &str, c_type: &str) -> Course {
        Course {
            day: day.to_string(),
            period: period.to_string(),
            name: name.to_string(),
            instructor: "王教授".to_string(),
            location: "宏裕科技321".to_string(),
            id: id.to_string(),
            credit: cred.to_string(),
            course_type: c_type.to_string(),
        }
    }

    #[test]
    fn test_export_ics_basic() {
        let schedule = vec![
            sample("310001", "星期一", "1~2", "微積分(一)", "3.0", "▲"),
            sample("310002", "星期三", "5~7", "資訊安全概論", "3.0", "★"),
        ];

        let ics = export_ics(&schedule, "113-1", None);

        assert!(ics.starts_with("BEGIN:VCALENDAR\r\n"));
        assert!(ics.ends_with("END:VCALENDAR\r\n"));
        assert!(ics.contains("VERSION:2.0\r\n"));
        assert!(ics.contains("PRODID:-//ntut_tui//Schedule Export//EN\r\n"));
        assert!(ics.contains("BEGIN:VEVENT\r\n"));
        assert!(ics.contains("SUMMARY:微積分(一)\r\n"));
        assert!(ics.contains("SUMMARY:資訊安全概論\r\n"));
        assert!(ics.contains("RRULE:FREQ=WEEKLY;COUNT=18\r\n"));
        assert!(ics.contains("DTSTART:20240909T081000\r\n"));
        assert!(ics.contains("DTEND:20240909T100000\r\n"));
        assert!(ics.contains("LOCATION:宏裕科技321\r\n"));
        assert!(ics.contains("DESCRIPTION:課號: 310001\\n教師: 王教授\\n學分: 3.0\\n修別: ▲\r\n"));
        assert!(ics.contains("END:VEVENT\r\n"));
    }

    #[test]
    fn test_export_ics_multi_period_and_custom_start() {
        let schedule = vec![sample("310003", "星期五", "A~B", "夜間專題", "2.0", "★")];
        let custom_start = NaiveDate::from_ymd_opt(2025, 2, 17).unwrap();
        let ics = export_ics(&schedule, "113-2", Some(custom_start));

        assert!(ics.contains("SUMMARY:夜間專題\r\n"));
        // Friday is 4 days after Monday 2025-02-17 -> 2025-02-21
        assert!(ics.contains("DTSTART:20250221T182500\r\n"));
        assert!(ics.contains("DTEND:20250221T201000\r\n"));
    }

    #[test]
    fn test_export_ascii_basic() {
        let schedule = vec![
            sample("310001", "星期一", "1~2", "微積分", "3.0", "▲"),
            sample("310002", "星期二", "5", "程式設計", "2.0", "★"),
            Course {
                day: "".to_string(),
                period: "".to_string(),
                name: "企業實習".to_string(),
                instructor: "張主任".to_string(),
                location: "".to_string(),
                id: "310999".to_string(),
                credit: "2.0".to_string(),
                course_type: "★".to_string(),
            },
        ];

        let ascii = export_ascii(&schedule, "113-1");
        for expected in [
            "=== NTUT 課表 (113-1) ===",
            "節次/時間",
            "一",
            "二",
            "三",
            "四",
            "五",
            "微積分",
            "程式設計",
            "【未排定時間課程】",
            "企業實習",
            "【學期學分統計】",
            "總課程數: 3 門",
            "總學分數: 7.0 學分",
            "▲ 專業必修: 1 門 (3.0 學分)",
            "★ 專業選修: 2 門 (4.0 學分)",
        ] {
            assert!(
                ascii.contains(expected),
                "Missing expected string: {}",
                expected
            );
        }
    }

    #[test]
    fn test_export_ascii_weekend_and_night() {
        let schedule = vec![
            sample("310004", "星期六", "1", "週六課", "1.0", "△"),
            sample("310005", "星期日", "2", "週日課", "1.0", "△"),
            sample("310006", "星期一", "A", "夜間課", "1.0", "▲"),
        ];

        let ascii = export_ascii(&schedule, "113-1");

        assert!(ascii.contains("六"));
        assert!(ascii.contains("日"));
        assert!(ascii.contains("週六課"));
        assert!(ascii.contains("週日課"));
        assert!(ascii.contains("夜間課"));
        assert!(ascii.contains("18:25-19:15"));
    }

    #[test]
    fn test_save_export_files() {
        let temp_dir = std::env::temp_dir().join("ntut_export_test");
        let schedule = vec![sample("310007", "星期一", "1", "軟體工程", "3.0", "▲")];

        let res = save_export_files(&schedule, "113-1", &temp_dir);
        assert!(res.is_ok());

        let (ics_path, txt_path) = res.unwrap();
        assert!(ics_path.exists());
        assert!(txt_path.exists());

        let ics_text = std::fs::read_to_string(&ics_path).unwrap();
        let txt_text = std::fs::read_to_string(&txt_path).unwrap();

        assert!(ics_text.contains("軟體工程"));
        assert!(txt_text.contains("軟體工程"));

        let _ = std::fs::remove_dir_all(&temp_dir);
    }
}
