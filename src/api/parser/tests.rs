use super::*;
use std::fs;

#[test]
fn test_parse_grades_html() {
    let html = fs::read_to_string("web/學生查詢專區_files/Blank.html").unwrap();
    let grades = parse_grades_html(&html).unwrap();
    println!("Parsed {} semesters", grades.len());
    for g in &grades {
        println!("{}: {} courses", g.semester, g.grades.len());
    }
    assert_eq!(grades.len(), 1);
    assert_eq!(grades[0].semester, "114 學年度 第 2 學期 (2026 - Spring)");
    assert_eq!(grades[0].grades.len(), 10);
    assert_eq!(grades[0].grades[0].name, "微算機系統");
    assert_eq!(grades[0].grades[0].score, "91");
}

#[test]
fn test_parse_historical_grades_html() {
    let html = fs::read_to_string("web/查詢歷年紀錄_files/Blank.html").unwrap();
    let grades = parse_grades_html(&html).unwrap();
    println!("Historical parsed {} semesters", grades.len());
    for g in &grades {
        println!("{}: {} courses", g.semester, g.grades.len());
    }
    assert_eq!(grades.len(), 4);

    // Check 114-2
    assert_eq!(grades[0].semester, "114 學年度 第 2 學期 (2026 - Spring)");
    assert_eq!(grades[0].grades.len(), 10);
    assert_eq!(grades[0].grades[0].name, "微算機系統");
    assert_eq!(grades[0].grades[0].required_elective, "必");
    assert_eq!(grades[0].grades[0].category_symbol, "▲");
    assert_eq!(grades[0].grades[0].code, "5902207");
    assert_eq!(grades[0].grades[0].credits, "3.0");
    assert_eq!(grades[0].grades[0].score, "91");
    assert_eq!(grades[0].grades[9].name, "音樂概論");
    assert_eq!(grades[0].grades[9].required_elective, "通");
    assert_eq!(grades[0].grades[9].category_symbol, "◇");
    assert_eq!(grades[0].grades[9].code, "1411022");
    assert_eq!(grades[0].grades[9].credits, "2.0");
    assert_eq!(grades[0].grades[9].score, "99");

    // Check 113-1
    assert_eq!(grades[3].semester, "113 學年度 第 1 學期 (2024 - Fall)");
    assert_eq!(grades[3].grades.len(), 12);
    assert_eq!(grades[3].grades[0].name, "全民國防教育");
    assert_eq!(grades[3].grades[0].category_symbol, "△");
    assert_eq!(grades[3].grades[0].code, "1101007");
    assert_eq!(grades[3].grades[0].score, "78");
}

#[test]
fn test_parse_schedule_html() {
    let html = fs::read_to_string("web/網路加退選系統2.html").unwrap();
    let courses = parse_schedule_html(&html).unwrap();
    println!("Parsed {} courses from schedule HTML", courses.len());

    let tba = courses.iter().find(|c| c.name == "實務專題(一)");
    assert!(
        tba.is_some(),
        "Should find '實務專題(一)' in parsed courses"
    );
    let tba = tba.unwrap();
    assert_eq!(tba.day, "");
    assert_eq!(tba.period, "");

    // Also check regular grid course parsed
    let grid_course = courses.iter().find(|c| c.name == "創業概論");
    assert!(grid_course.is_some());
    let grid_course = grid_course.unwrap();
    assert_eq!(grid_course.day, "星期三");
    assert_eq!(grid_course.period, "1~2");
}

#[test]
fn test_parse_schedule_semester() {
    let html = fs::read_to_string("web/網路加退選系統2.html").unwrap();
    assert_eq!(
        parse_schedule_semester(&html),
        Some(crate::api::models::Semester { year: 115, term: 1 })
    );

    let mock_next = "<div>115學年度 第2學期</div>";
    assert_eq!(
        parse_schedule_semester(mock_next),
        Some(crate::api::models::Semester { year: 115, term: 2 })
    );
}

#[test]
fn test_parse_student_info_html() {
    let rank_html = fs::read_to_string("scratch/rank_dump.html").unwrap();
    let gpa_html = fs::read_to_string("scratch/gpa_dump.html").unwrap();
    let info = parse_student_info_html(&rank_html, &gpa_html).unwrap();

    // Ranks: should have 4 semesters
    assert_eq!(info.ranks.len(), 4, "Expected 4 semester rank entries");

    // Latest semester (114-2)
    let r0 = &info.ranks[0];
    assert!(r0.semester.contains("114"), "Semester should contain 114");
    assert_eq!(r0.class_sem, "31/60 (51.7%)");
    assert_eq!(r0.class_cum, "23/60 (38.3%)");
    assert_eq!(r0.dept_sem, "31/60 (51.7%)");
    assert_eq!(r0.dept_cum, "23/60 (38.3%)");

    // GPAs: should have 4 entries
    assert_eq!(info.gpas.len(), 4, "Expected 4 GPA entries");
    assert!(info.gpas[0].0.contains("114"));
    assert_eq!(info.gpas[0].1, "3.57");
    assert_eq!(info.gpas[3].1, "3.91");
}

#[test]
fn test_classify_course_category() {
    // 專業必修
    assert_eq!(
        classify_course_category("微算機系統", "5902207", "必", "資工二"),
        ("▲", "專業必修")
    );
    assert_eq!(
        classify_course_category("微積分", "1401032", "必", "資工一"),
        ("▲", "專業必修")
    );
    assert_eq!(
        classify_course_category("離散數學", "5901201", "必", "資工一"),
        ("▲", "專業必修")
    );

    // 專業選修
    assert_eq!(
        classify_course_category("資料科學導論", "5902312", "選", "資工二"),
        ("★", "專業選修")
    );
    assert_eq!(
        classify_course_category("生成式人工智慧導論", "5902320", "選", "資工二"),
        ("★", "專業選修")
    );
    assert_eq!(
        classify_course_category("駭客攻防概論", "5902314", "選", "資工二"),
        ("★", "專業選修")
    );

    // 博雅通識
    assert_eq!(
        classify_course_category("創新思考", "1418002", "通", "博雅課程(十一)"),
        ("◇", "博雅通識")
    );
    assert_eq!(
        classify_course_category("音樂概論", "1411022", "通", "博雅課程(十二)"),
        ("◇", "博雅通識")
    );

    // 校訂必修
    assert_eq!(
        classify_course_category("體育", "1001002", "必", "羽球H"),
        ("△", "校訂必修")
    );
    assert_eq!(
        classify_course_category("進階專業英文-電資(二)", "14E3073", "必", "大二專業英文"),
        ("△", "校訂必修")
    );
    assert_eq!(
        classify_course_category("全民國防教育", "1101007", "必", "資工一"),
        ("△", "校訂必修")
    );

    // 系外選修
    assert_eq!(
        classify_course_category_with_dept("總體經濟學", "7102301", "選", "", Some("590")),
        ("☆", "系外選修")
    );
    assert_eq!(
        classify_course_category("企業管理概論", "7101001", "選", "外系課程"),
        ("☆", "系外選修")
    );
}

#[test]
fn test_parse_istudy_courses() {
    let html = r#"
            <html>
            <body>
                <select id="selcourse">
                    <option value="">請選擇課程</option>
                    <option value="10099386">1141_智慧財產權_352902</option>
                    <option value="10099400">1141_作業系統_352905</option>
                </select>
            </body>
            </html>
        "#;
    let courses = parse_istudy_courses(html);
    assert_eq!(courses.len(), 2);
    assert_eq!(courses[0], ("10099386".to_string(), "352902".to_string()));
    assert_eq!(courses[1], ("10099400".to_string(), "352905".to_string()));
}

#[test]
fn test_parse_istudy_students() {
    let html = r#"
            <div class="content">
                <table class="data2">
                    <tbody>
                        <tr><th>名次</th><th>學號 (姓名)</th><th>成績</th></tr>
                        <tr><td>1</td><td><span>111360109 (何承軒)</span></td><td>95</td></tr>
                        <tr><td>2</td><td><span>111592347 (王大同)</span></td><td>90</td></tr>
                        <tr><td>3</td><td><span>istudyoaa (系統管理員)</span></td><td>0</td></tr>
                    </tbody>
                </table>
            </div>
        "#;
    let students = parse_istudy_students(html).unwrap();
    assert_eq!(students.len(), 2);
    assert_eq!(students[0].id, "111360109");
    assert_eq!(students[0].name, "何承軒");
    assert_eq!(students[1].id, "111592347");
    assert_eq!(students[1].name, "王大同");
}

#[test]
fn test_parse_semester_list() {
    let html = r#"
            <html>
            <body>
                <table width="100%">
                    <tr>
                        <td>
                            <a href="Select.jsp?format=-2&code=111360109&year=113&sem=1">113學年度第1學期</a>
                        </td>
                        <td>
                            <a href="Select.jsp?format=-2&code=111360109&year=114&sem=2">114學年度第2學期</a>
                        </td>
                        <td>
                            <a href="Select.jsp?format=-2&code=111360109&year=114&sem=1">114學年度第1學期</a>
                        </td>
                        <td>
                            <!-- duplicate link -->
                            <a href="Select.jsp?format=-2&code=111360109&year=113&sem=1">113學年度第1學期重複</a>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        "#;
    let sems = parse_semester_list(html);
    assert_eq!(sems.len(), 3);
    assert_eq!(sems[0].year, 114);
    assert_eq!(sems[0].term, 2);
    assert_eq!(sems[0].to_key(), "114-2");

    assert_eq!(sems[1].year, 114);
    assert_eq!(sems[1].term, 1);
    assert_eq!(sems[1].to_key(), "114-1");

    assert_eq!(sems[2].year, 113);
    assert_eq!(sems[2].term, 1);
    assert_eq!(sems[2].to_key(), "113-1");
}

#[test]
fn test_parse_past_schedule_html() {
    let html = r#"
            <html>
            <body>
                <!-- Table 0: Timetable grid -->
                <table border="1">
                    <tr><th colspan="8">課表查詢</th></tr>
                    <tr>
                        <td>節次</td>
                        <td>星期一</td>
                        <td>星期二</td>
                        <td>星期三</td>
                        <td>星期四</td>
                        <td>星期五</td>
                        <td>星期六</td>
                        <td>星期日</td>
                    </tr>
                    <tr>
                        <td>第 1 節<br>08:10-09:00</td>
                        <td>
                            <a href="Curr.jsp?format=-2&code=310001">資料結構</a><br>
                            <a href="Teach.jsp?format=-3&code=12345">林宏彥</a><br>
                            <a href="Croom.jsp?format=-3&code=TR201">TR-201(e)</a>
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>第 2 節<br>09:10-10:00</td>
                        <td>
                            <a href="Curr.jsp?format=-2&code=310001">資料結構</a><br>
                            <a href="Teach.jsp?format=-3&code=12345">林宏彥</a><br>
                            <a href="Croom.jsp?format=-3&code=TR201">TR-201(e)</a>
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>第 3 節<br>10:10-11:00</td>
                        <td>
                            <a href="Curr.jsp?format=-2&code=310001">資料結構</a><br>
                            <a href="Teach.jsp?format=-3&code=12345">林宏彥</a><br>
                            <a href="Croom.jsp?format=-3&code=TR201">TR-201(e)</a>
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>第 5 節<br>13:10-14:00</td>
                        <td></td>
                        <td>
                            <span>班週會及導師時間</span>
                        </td>
                        <td>
                            <a href="Curr.jsp?format=-2&code=310002">演算法</a><br>
                            <a href="Teach.jsp?format=-3&code=54321">張教授</a><br>
                            <a href="Croom.jsp?format=-3&code=CB101">綜科101</a>
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                </table>

                <!-- Table 1: Course list -->
                <table border="1">
                    <tr><th colspan="10">選課結果清單</th></tr>
                    <tr>
                        <td>課號</td>
                        <td>課程名稱</td>
                        <td>階段</td>
                        <td>學分</td>
                        <td>時數</td>
                        <td>修</td>
                        <td>教師</td>
                        <td>班級</td>
                        <td>備註</td>
                    </tr>
                    <tr>
                        <td>310001</td>
                        <td><a href="Curr.jsp?format=-2&code=310001">資料結構</a></td>
                        <td>1</td>
                        <td>3.0</td>
                        <td>3</td>
                        <td>必</td>
                        <td><a href="Teach.jsp?format=-3&code=12345">林宏彥</a></td>
                        <td>資工二</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>310002</td>
                        <td><a href="Curr.jsp?format=-2&code=310002">演算法</a></td>
                        <td>1</td>
                        <td>3.0</td>
                        <td>3</td>
                        <td>選</td>
                        <td><a href="Teach.jsp?format=-3&code=54321">張教授</a></td>
                        <td>資工二</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>310099</td>
                        <td><a href="Curr.jsp?format=-2&code=310099">校外實習</a></td>
                        <td>1</td>
                        <td>2.0</td>
                        <td>2</td>
                        <td>選</td>
                        <td><a href="Teach.jsp?format=-3&code=99999">陳主任</a></td>
                        <td>資工二</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td colspan="10">選課學分： 8.00 學分</td>
                    </tr>
                </table>
            </body>
            </html>
        "#;
    let courses = parse_past_schedule_html(html);
    assert_eq!(courses.len(), 4);

    // 1. 資料結構 (Mon 1~3, merged, TR-201 stripped (e), id: 310001, credit: 3.0, type: ▲, instructor: 林宏彥)
    let ds = courses.iter().find(|c| c.name == "資料結構").unwrap();
    assert_eq!(ds.day, "星期一");
    assert_eq!(ds.period, "1~3");
    assert_eq!(ds.location, "TR-201");
    assert_eq!(ds.id, "310001");
    assert_eq!(ds.credit, "3.0");
    assert_eq!(ds.instructor, "林宏彥");
    assert_eq!(ds.course_type, "▲");

    // 2. 班週會 (Tue 5, plain text from Table 0)
    let meeting = courses
        .iter()
        .find(|c| c.name == "班週會及導師時間")
        .unwrap();
    assert_eq!(meeting.day, "星期二");
    assert_eq!(meeting.period, "5");

    // 3. 演算法 (Wed 5, location: 綜科101, id: 310002, credit: 3.0, type: ★, instructor: 張教授)
    let algo = courses.iter().find(|c| c.name == "演算法").unwrap();
    assert_eq!(algo.day, "星期三");
    assert_eq!(algo.period, "5");
    assert_eq!(algo.location, "綜科101");
    assert_eq!(algo.id, "310002");
    assert_eq!(algo.credit, "3.0");
    assert_eq!(algo.instructor, "張教授");
    assert_eq!(algo.course_type, "★");

    // 4. 校外實習 (unscheduled from Table 1)
    let intern = courses.iter().find(|c| c.name == "校外實習").unwrap();
    assert_eq!(intern.day, "");
    assert_eq!(intern.period, "");
    assert_eq!(intern.id, "310099");
    assert_eq!(intern.credit, "2.0");
    assert_eq!(intern.instructor, "陳主任");
    assert_eq!(intern.course_type, "★");
}

#[test]
fn test_parse_sso_html_https_enforcement() {
    let html = r#"
            <html>
            <body>
                <form name="ssoForm" action="http://istudy.ntut.edu.tw/learn/login.php" method="POST">
                    <input type="hidden" name="token" value="xyz123" />
                </form>
            </body>
            </html>
        "#;
    let (url, form_data) = parse_sso_html(
        html,
        "https://app.ntut.edu.tw/ssoIndex.do?apOu=ischool_plus_oauth",
    )
    .unwrap();
    assert_eq!(url.scheme(), "https");
    assert_eq!(url.as_str(), "https://istudy.ntut.edu.tw/learn/login.php");
    assert_eq!(form_data, vec![("token".to_string(), "xyz123".to_string())]);
}

#[test]
fn test_parse_istudy_students_resilient() {
    let html = r#"
            <table class="data2">
                <tbody>
                    <tr><td>1</td><td>111360109 何承軒</td><td>90</td></tr>
                    <tr><td>2</td><td>111592347 (王大同)</td><td>85</td></tr>
                    <tr><td>3</td><td>istudyoaa (系統管理員)</td><td>0</td></tr>
                </tbody>
            </table>
        "#;
    let students = parse_istudy_students(html).unwrap();
    assert_eq!(students.len(), 2);
    assert_eq!(students[0].id, "111360109");
    assert_eq!(students[0].name, "何承軒");
    assert_eq!(students[1].id, "111592347");
    assert_eq!(students[1].name, "王大同");
}

#[test]
fn test_parse_istudy_students_filters_header_row() {
    let html = r#"
            <table class="data2">
                <tbody>
                    <tr><td>名次</td><td>學員</td><td>成績</td></tr>
                    <tr><td>1</td><td>111360109 (何承軒)</td><td>90</td></tr>
                    <tr><td>2</td><td>111592347 (王大同)</td><td>85</td></tr>
                    <tr><td>序號</td><td>學員 (姓名)</td><td>成績</td></tr>
                </tbody>
            </table>
        "#;
    let students = parse_istudy_students(html).unwrap();
    assert_eq!(students.len(), 2);
    assert_eq!(students[0].id, "111360109");
    assert_eq!(students[0].name, "何承軒");
    assert_eq!(students[1].id, "111592347");
    assert_eq!(students[1].name, "王大同");
}

#[test]
fn test_parse_schedule_html_non_consecutive_and_non_numeric_cell() {
    let html = r#"
        <table>
            <tr><th>節次</th><th>星期一</th><th>星期二</th></tr>
            <tr><td>2</td><td>123456 系統程式 王教授 綜科101</td><td>班週會 導師 操場</td></tr>
            <tr><td>5</td><td>123456 系統程式 王教授 綜科101</td><td></td></tr>
        </table>
    "#;
    let courses = parse_schedule_html(html).unwrap();
    let sys_slots: Vec<_> = courses.iter().filter(|c| c.name == "系統程式").collect();
    assert_eq!(sys_slots.len(), 2);
    assert_eq!(sys_slots[0].period, "2");
    assert_eq!(sys_slots[1].period, "5");

    let meeting = courses.iter().find(|c| c.name == "班週會").unwrap();
    assert_eq!(meeting.instructor, "導師");
    assert_eq!(meeting.location, "操場");
}

#[test]
fn test_parse_grades_html_non_ascii_code_does_not_panic() {
    let html = r#"
        <input type="submit" value="114 學年度 第 1 學期" />
        <table>
            <tr><td>課號</td><td>選</td><td>課程名稱</td><td>階段</td><td>代碼</td><td>時</td><td>學分</td><td>成績</td></tr>
            <tr><td>1</td><td>必</td><td>資料結構導論</td><td>1</td><td>a課b</td><td>2</td><td>2.0</td><td>88</td></tr>
        </table>
    "#;
    let res = parse_grades_html(html).unwrap();
    assert_eq!(res.len(), 1);
    assert_eq!(res[0].grades[0].code, "a課b");
}
