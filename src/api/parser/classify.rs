pub fn classify_course_category(
    name: &str,
    code: &str,
    required_elective: &str,
    remark: &str,
) -> (&'static str, &'static str) {
    classify_course_category_with_dept(name, code, required_elective, remark, None)
}

pub fn classify_course_category_with_dept(
    name: &str,
    code: &str,
    required_elective: &str,
    remark: &str,
    dept: Option<&str>,
) -> (&'static str, &'static str) {
    let req = required_elective.trim();
    let code_upper = code.trim().to_uppercase();

    // 1. 博雅通識課程
    if req == "通"
        || code_upper.starts_with("141")
        || code_upper.starts_with("142")
        || remark.contains("博雅")
        || remark.contains("向度")
        || name.contains("博雅")
    {
        return ("◇", "博雅通識");
    }

    // 2. 微積分在理工/電資學院為專業必修
    if code_upper == "1401032" || name.contains("微積分") {
        return ("▲", "專業必修");
    }

    // 3. 校訂共同必修課程（國文、英文、體育、國防、勞作教育、大學入門等）
    if code_upper.starts_with("140")
        || code_upper.starts_with("14E")
        || code_upper.starts_with("100")
        || code_upper.starts_with("110")
        || name.contains("體育")
        || name.contains("國防")
        || name.contains("服務學習")
        || name.contains("勞作教育")
        || name.contains("大學入門")
    {
        return ("△", "校訂必修");
    }

    // 4. 選修課程：區分專業選修與外系選修
    if req == "選" {
        if remark.contains("外系") || remark.contains("系外") || name.contains("系外") {
            return ("☆", "系外選修");
        }
        if let Some(d) = dept
            && !code_upper.is_empty()
                && code_upper.len() >= 3
                && !code_upper.starts_with("14")
                && !code_upper.starts_with(d)
            {
                return ("☆", "系外選修");
            }
        return ("★", "專業選修");
    }

    // 5. 其他必修課程（系所專業課程）均為專業必修
    if req == "必" {
        ("▲", "專業必修")
    } else {
        ("△", "校訂必修")
    }
}
