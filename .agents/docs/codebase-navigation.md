# ntut_tui 功能與頁面導航指南 (Codebase Navigation Guidelines)

> **Single Source of Truth（即時導航地圖）**  
> 本文件為 AI Agent 進入本專案時的第一手架構索引，旨在避免每次新對話重頭掃描整個 codebase。  
> **即時維護規範**：依據 [`AGENTS.md`](../../AGENTS.md)，凡新增、重新命名、拆分、搬移或刪除任何 `src/` 檔案、模組、UI 分頁（`SubModel`）、API Client／Parser 端點、SQLite 資料表／DB 模組、全域快速鍵或 `Message` 事件，**必須於同一任務結束前同步更新本文件**。

---

## 1. 專案目錄速覽 (Source Layout Overview)

```text
src/
├── main.rs                             # 終端機 Raw mode 初始化與 App 事件迴圈入口
├── api/
│   ├── mod.rs                          # API 模組導出
│   ├── models.rs                       # 資料模型與學期工具 (Course, Grade, StudentInfo, CampusCourse, WithdrawalStatItem, Semester)
│   ├── client/                         # HTTP Client 層 (依功能拆分子模組)
│   │   ├── mod.rs                      # Client 定義、UA-Bypass Header 與基本設定
│   │   ├── auth.rs                     # login、sso OAuth 換票與自動重新驗證
│   │   ├── schedule.rs                 # fetch_oads_schedule、fetch_student_info、fetch_semester_list、fetch_schedule_by_semester
│   │   ├── grades.rs                   # fetch_grades
│   │   ├── calendar.rs                 # fetch_calendar
│   │   ├── course.rs                   # fetch_gnehs_syllabus、fetch_course_students
│   │   └── explore.rs                  # fetch_campus_courses、fetch_withdrawal_stats (Gnehs CDN) + parse_withdrawal_stats_json
│   └── parser/                         # HTML / DOM 解析層
│       ├── mod.rs                      # 統一 re-exports
│       ├── sso.rs                      # OAuth SSO 表單解析
│       ├── schedule.rs                 # 當期課表、學期標題與學期清單解析
│       ├── past_schedule.rs            # 歷年課表 HTML 解析
│       ├── grades.rs                   # 歷年成績解析
│       ├── student_info.rs             # 班級/系級排名與 GPA 解析
│       ├── classify.rs                 # 課程修別分類演算法 (▲★△◇☆)
│       ├── istudy.rs                   # iStudy 課程列表與修課名單解析
│       └── tests.rs                    # 解析器單元測試
├── auth/
│   ├── mod.rs                          # 驗證模組導出
│   └── keyring.rs                      # 系統金鑰庫 (keyring) 帳密存取與清除
├── db/
│   ├── mod.rs                          # SQLite 連線工廠、default_db_path (ntut.db) 與 WAL/FK/busy_timeout 初始化
│   ├── schema.rs                       # 12 張核心資料表 DDL 定義與 drop_all_data
│   ├── courses.rs                      # 課表、大綱、修課名單 CRUD
│   ├── grades.rs                       # 歷年成績 CRUD
│   ├── ranks.rs                        # 學生排名與 GPA CRUD
│   ├── calendar.rs                     # 校園行事曆事件 CRUD
│   ├── explore.rs                      # 全校開課、預排課程與退選率 CRUD
│   ├── meta.rs                         # 中繼資料 (last_updated, language, available_semesters, explore_semester) 與 cache.json 遷移
│   └── tests/                          # SQLite 隔離單元測試目錄 (含 explore.rs、schema.rs、drop_data.rs 等)
└── ui/
    ├── mod.rs                          # UI 模組導出與全域樣式輔助 (bold 等)
    ├── submodel.rs                     # SubModel Trait 定義
    ├── app/
    │   ├── mod.rs                      # App 主狀態機 (AppState, App 結構, App::new, App::run)
    │   ├── events.rs                   # 鍵盤路由 (App::handle_key), 視圖切換, 清除快取與學期切換
    │   ├── handler.rs                  # 非同步訊息處理 (App::handle_message)
    │   ├── render.rs                   # 頂部編號 Tab 列、頁面路由與情境感知 Footer
    │   ├── help.rs                     # 可捲動懸浮快捷鍵說明視窗 (? 鍵切換)
    │   ├── cache.rs                    # LocalCache 記憶體快取與 SQLite 雙向同步
    │   ├── login.rs                    # 懸浮登入視窗 (LoginModel)
    │   ├── messages.rs                 # Message 列舉與背景 tokio::spawn 任務觸發器
    │   ├── tests.rs                    # App 鍵盤路由、訊息狀態機與高對比渲染測試
    │   └── fetching/                   # 同步進度追蹤與進度視窗
    │       ├── mod.rs                  # FetchStepId、StepStatus、FetchTracker
    │       └── render.rs               # 同步進度覆蓋視窗渲染
    ├── schedule/                       # 週課表 SubModel
    │   ├── mod.rs, render.rs, nav.rs, export.rs, tests/
    ├── grades/                         # 成績單 SubModel
    │   ├── mod.rs, render.rs, summary.rs, tests/
    ├── academic/                       # 歷年總覽與 GPA SubModel
    │   ├── mod.rs, render.rs, summary.rs, tests/
    ├── calendar/                       # 校園行事曆 SubModel
    │   ├── mod.rs, render.rs, tests.rs
    ├── explore/                        # 課程探索與模擬排課 SubModel
    │   ├── mod.rs, search.rs, simulator.rs, withdrawal.rs, tests.rs
    │   └── render/                     # 課程探索渲染子模組 (mod.rs, search.rs, simulator.rs, withdrawal.rs)
    ├── course_info/                    # 課程大綱與修課名單 SubModel
    │   ├── mod.rs, render.rs, tests.rs
    └── settings/                       # 系統設定 SubModel
        ├── mod.rs, render.rs, tests.rs
tests/
└── test_scrape.rs                      # 本地 HTML 夾具解析煙霧測試 (讀取 web/網路加退選系統2.html)
```

---

## 2. 功能與頁面速查矩陣 (Quick Feature-to-File Matrix)

| 頁面 / 功能項目 | UI 顯示與互動層 (`src/ui/`) | 領域資料與快取層 (`src/db/`, `cache.rs`) | 網路端點與爬蟲層 (`src/api/`) | 對應測試 |
| :--- | :--- | :--- | :--- | :--- |
| 📅 **課表分頁 (`Schedule`)**<br>當週排課、智慧吸附游標、學期切換 | [`src/ui/schedule/mod.rs`](../../src/ui/schedule/mod.rs)<br>[`src/ui/schedule/render.rs`](../../src/ui/schedule/render.rs)<br>[`src/ui/schedule/nav.rs`](../../src/ui/schedule/nav.rs) | [`src/db/courses.rs`](../../src/db/courses.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`schedule`, `past_schedules`, `available_semesters`) | [`src/api/client/schedule.rs`](../../src/api/client/schedule.rs) (`fetch_semester_list`, `fetch_schedule_by_semester`, `fetch_oads_schedule`)<br>[`src/api/parser/schedule.rs`](../../src/api/parser/schedule.rs)<br>[`src/api/parser/past_schedule.rs`](../../src/api/parser/past_schedule.rs)<br>[`src/api/models.rs`](../../src/api/models.rs) (`Course`, `Semester`) | [`src/ui/schedule/tests/`](../../src/ui/schedule/tests/)<br>[`src/api/parser/tests.rs`](../../src/api/parser/tests.rs)<br>[`src/api/models.rs`](../../src/api/models.rs) |
| 📤 **課表匯出 (`Export`)**<br>匯出 `.ics` 與 `.txt` ASCII 課表 | [`src/ui/schedule/export.rs`](../../src/ui/schedule/export.rs)<br>(`e`/`E` 觸發於 [`src/ui/app/events.rs`](../../src/ui/app/events.rs)) | `cache.schedule` | 無（純本地運算） | [`src/ui/schedule/export.rs`](../../src/ui/schedule/export.rs) (inline tests)<br>[`src/ui/schedule/tests/`](../../src/ui/schedule/tests/) |
| 📊 **成績分頁 (`Grades`)**<br>歷年各學期成績表、五大分類學分與加權平均 | [`src/ui/grades/mod.rs`](../../src/ui/grades/mod.rs)<br>[`src/ui/grades/render.rs`](../../src/ui/grades/render.rs)<br>[`src/ui/grades/summary.rs`](../../src/ui/grades/summary.rs) | [`src/db/grades.rs`](../../src/db/grades.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`grades`) | [`src/api/client/grades.rs`](../../src/api/client/grades.rs) (`fetch_grades`)<br>[`src/api/parser/grades.rs`](../../src/api/parser/grades.rs)<br>[`src/api/parser/classify.rs`](../../src/api/parser/classify.rs)<br>[`src/api/models.rs`](../../src/api/models.rs) (`SemesterGrades`, `Grade`) | [`src/ui/grades/tests/`](../../src/ui/grades/tests/)<br>[`src/api/parser/tests.rs`](../../src/api/parser/tests.rs) |
| 🎓 **歷年總覽 (`Academic`)**<br>GPA/均分趨勢 BarChart、班系排、五大分類學分、All-Pass 試算 | [`src/ui/academic/mod.rs`](../../src/ui/academic/mod.rs)<br>[`src/ui/academic/render.rs`](../../src/ui/academic/render.rs)<br>[`src/ui/academic/summary.rs`](../../src/ui/academic/summary.rs) (`draw_dashboard` BarChart) | [`src/db/ranks.rs`](../../src/db/ranks.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`student_info`) | [`src/api/client/schedule.rs`](../../src/api/client/schedule.rs) (`fetch_student_info`)<br>[`src/api/parser/student_info.rs`](../../src/api/parser/student_info.rs)<br>[`src/api/parser/classify.rs`](../../src/api/parser/classify.rs)<br>[`src/api/models.rs`](../../src/api/models.rs) (`StudentInfo`) | [`src/ui/academic/tests/`](../../src/ui/academic/tests/)<br>[`src/api/parser/tests.rs`](../../src/api/parser/tests.rs) |
| 📆 **校園行事曆 (`Calendar`)**<br>月曆網格、活動列表、里程碑倒數 | [`src/ui/calendar/mod.rs`](../../src/ui/calendar/mod.rs)<br>[`src/ui/calendar/render.rs`](../../src/ui/calendar/render.rs) | [`src/db/calendar.rs`](../../src/db/calendar.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`calendar_events`) | [`src/api/client/calendar.rs`](../../src/api/client/calendar.rs) (`fetch_calendar`)<br>[`src/api/models.rs`](../../src/api/models.rs) (`CalendarEvent`) | [`src/ui/calendar/tests.rs`](../../src/ui/calendar/tests.rs)<br>[`src/db/calendar.rs`](../../src/db/calendar.rs) (inline tests) |
| 🔍 **課程探索 (`Explore`)**<br>全校開課搜尋、排課模擬與衝堂檢查、退選率 | [`src/ui/explore/mod.rs`](../../src/ui/explore/mod.rs)<br>[`src/ui/explore/render/`](../../src/ui/explore/render/)<br>[`src/ui/explore/search.rs`](../../src/ui/explore/search.rs)<br>[`src/ui/explore/simulator.rs`](../../src/ui/explore/simulator.rs)<br>[`src/ui/explore/withdrawal.rs`](../../src/ui/explore/withdrawal.rs) | [`src/db/explore.rs`](../../src/db/explore.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`campus_courses`, `planned_courses`, `withdrawal_stats`) | [`src/api/client/explore.rs`](../../src/api/client/explore.rs) (`fetch_campus_courses`, `fetch_withdrawal_stats`, Gnehs CDN)<br>[`src/api/models.rs`](../../src/api/models.rs) (`CampusCourse`, `WithdrawalStatItem`) | [`src/ui/explore/tests.rs`](../../src/ui/explore/tests.rs)<br>[`src/db/tests/explore.rs`](../../src/db/tests/explore.rs)<br>[`src/api/client/explore.rs`](../../src/api/client/explore.rs) (inline tests) |
| 📖 **課程大綱與名單 (`CourseInfo`)**<br>大綱進度、配分標準、iStudy 同學清單 | [`src/ui/course_info/mod.rs`](../../src/ui/course_info/mod.rs)<br>[`src/ui/course_info/render.rs`](../../src/ui/course_info/render.rs) | [`src/db/courses.rs`](../../src/db/courses.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`syllabuses`, `course_students`, `student_fetch_errors`) | [`src/api/client/course.rs`](../../src/api/client/course.rs) (`fetch_gnehs_syllabus`, `fetch_course_students`)<br>[`src/api/parser/istudy.rs`](../../src/api/parser/istudy.rs) | [`src/ui/course_info/tests.rs`](../../src/ui/course_info/tests.rs) |
| 🔐 **登入視窗與同步進度 (`Login` / `Fetching`)**<br>帳密輸入、Keyring 載入、步驟進度條 | [`src/ui/app/login.rs`](../../src/ui/app/login.rs)<br>[`src/ui/app/fetching/mod.rs`](../../src/ui/app/fetching/mod.rs)<br>[`src/ui/app/fetching/render.rs`](../../src/ui/app/fetching/render.rs)<br>[`src/ui/app/events.rs`](../../src/ui/app/events.rs)<br>[`src/ui/app/handler.rs`](../../src/ui/app/handler.rs) | [`src/auth/keyring.rs`](../../src/auth/keyring.rs)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) | [`src/api/client/auth.rs`](../../src/api/client/auth.rs) (`login`, `sso`, `UA-Bypass` `"Direk ios App"`)<br>[`src/api/parser/sso.rs`](../../src/api/parser/sso.rs) | [`src/ui/app/fetching/mod.rs`](../../src/ui/app/fetching/mod.rs) (inline)<br>[`src/ui/app/fetching/render.rs`](../../src/ui/app/fetching/render.rs) (inline)<br>[`src/ui/app/login.rs`](../../src/ui/app/login.rs) (inline)<br>[`src/ui/app/tests.rs`](../../src/ui/app/tests.rs) |
| ⚙️ **系統設定 (`Settings`)**<br>切換語言、清除本機資料與金鑰 | [`src/ui/settings/mod.rs`](../../src/ui/settings/mod.rs)<br>[`src/ui/settings/render.rs`](../../src/ui/settings/render.rs)<br>[`src/ui/app/events.rs`](../../src/ui/app/events.rs) (`handle_settings_action`) | [`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (`clear`)<br>[`src/auth/keyring.rs`](../../src/auth/keyring.rs) (`clear_credentials`)<br>[`src/db/schema.rs`](../../src/db/schema.rs) (`drop_all_data`)<br>[`src/db/meta.rs`](../../src/db/meta.rs) (`language`) | 無 | [`src/ui/settings/tests.rs`](../../src/ui/settings/tests.rs)<br>[`src/db/tests/drop_data.rs`](../../src/db/tests/drop_data.rs)<br>[`src/ui/app/tests.rs`](../../src/ui/app/tests.rs) |
| 💾 **本地儲存 (`LocalCache` / SQLite)**<br>離線優先載入、舊版 `cache.json` 遷移 | [`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) | [`src/db/mod.rs`](../../src/db/mod.rs)<br>[`src/db/schema.rs`](../../src/db/schema.rs)<br>[`src/db/meta.rs`](../../src/db/meta.rs)<br>[`src/db/courses.rs`](../../src/db/courses.rs)<br>[`src/db/grades.rs`](../../src/db/grades.rs)<br>[`src/db/ranks.rs`](../../src/db/ranks.rs)<br>[`src/db/calendar.rs`](../../src/db/calendar.rs)<br>[`src/db/explore.rs`](../../src/db/explore.rs) | 無 | [`src/db/tests/`](../../src/db/tests/)<br>[`src/ui/app/cache.rs`](../../src/ui/app/cache.rs) (inline tests) |
| ❔ **快捷鍵說明 (`Help`)** 與主視窗框架 | [`src/ui/app/help.rs`](../../src/ui/app/help.rs)<br>[`src/ui/app/render.rs`](../../src/ui/app/render.rs) | 無 | 無 | [`src/ui/app/help.rs`](../../src/ui/app/help.rs) (inline tests)<br>[`src/ui/app/tests.rs`](../../src/ui/app/tests.rs) |

---

## 3. 依功能修改之導向手冊 (How-To Navigation by Intent)

### 場景 A：使用者要求「修改或調整某頁面的外觀／排版／文字樣式」
1. **查閱 UI 規範**：先參閱 [`.agents/docs/ui-rules.md`](./ui-rules.md)（嚴禁使用 `Color::DarkGray`，保持高對比度與質感）。
2. **定位至渲染檔案**：
   - 課表樣式 ➜ [`src/ui/schedule/render.rs`](../../src/ui/schedule/render.rs)
   - 成績樣式 ➜ [`src/ui/grades/render.rs`](../../src/ui/grades/render.rs)
   - 歷年總覽樣式 ➜ [`src/ui/academic/render.rs`](../../src/ui/academic/render.rs), [`src/ui/academic/summary.rs`](../../src/ui/academic/summary.rs)
   - 行事曆樣式 ➜ [`src/ui/calendar/render.rs`](../../src/ui/calendar/render.rs)
   - 課程探索與模擬排課樣式 ➜ [`src/ui/explore/render/`](../../src/ui/explore/render/) (`mod.rs`, `search.rs`, `simulator.rs`, `withdrawal.rs`)
   - 課程詳情樣式 ➜ [`src/ui/course_info/render.rs`](../../src/ui/course_info/render.rs)
   - 系統設定樣式 ➜ [`src/ui/settings/render.rs`](../../src/ui/settings/render.rs)
   - 主視窗框架 (Tabs / Footer) ➜ [`src/ui/app/render.rs`](../../src/ui/app/render.rs)
   - 快捷鍵說明視窗 ➜ [`src/ui/app/help.rs`](../../src/ui/app/help.rs)
   - 登入彈窗 ➜ [`src/ui/app/login.rs`](../../src/ui/app/login.rs)
   - 同步進度覆蓋視窗 ➜ [`src/ui/app/fetching/render.rs`](../../src/ui/app/fetching/render.rs)

### 場景 B：使用者要求「調整操作按鍵、焦點切換、或新增快速鍵」
1. **全域與分頁切換按鍵與優先順序**：
   - 輸入攔截優先順序：`Ctrl+C` (一律退出) ➜ `LoginModel` 彈窗（含 `Tab`/`Up`/`Down` 切換欄位）➜ `show_help` 說明視窗（支援 `↑↓`/`jk`/`ws`/`PgUp`/`PgDn`/`Home`/`g` 捲動與 `?`/`Esc`/`Enter`/`q` 關閉）➜ `is_fetching` 同步鎖定（僅允許 `?` 與 `q`/`Q`，阻擋隱藏分頁誤觸）➜ `Explore` 搜尋輸入中停用全域快捷鍵。
   - 一般全域鍵：`1`–`6` 直達分頁、`Tab`/`BackTab`、`?`、`r`/`u`（探索頁同步全校開課與退選率）、`q`/`Q`、`Enter`、`Esc`（返回來源頁、取消設定確認或退出探索搜尋）、`Backspace`（課程詳情返回來源頁）、課表 `e`/`E` 匯出。
   - 導向 [`src/ui/app/events.rs`](../../src/ui/app/events.rs) 中的 `App::handle_key` 與 [`src/ui/app/help.rs`](../../src/ui/app/help.rs)。
2. **個別頁面內部游標導航與子狀態更新**：
   - 課表吸附、跨日游標、`[`/`]`/`<`/`>` 換學期與 `t` 回目前課程 ➜ [`src/ui/schedule/nav.rs`](../../src/ui/schedule/nav.rs)、[`src/ui/schedule/mod.rs`](../../src/ui/schedule/mod.rs)
   - 成績列表上下與 `PgUp`/`PgDn`/`Home`/`End`/`g`/`G` 快速滾動 ➜ [`src/ui/grades/mod.rs`](../../src/ui/grades/mod.rs) 中的 `update()`
   - 總覽表格選擇與 `PgUp`/`PgDn`/`Home`/`End`/`g`/`G` 快速滾動 ➜ [`src/ui/academic/mod.rs`](../../src/ui/academic/mod.rs) 中的 `update()`
   - 行事曆按日/週移動、`[`/`]`/`<`/`>` 換月、`t` 今日、`PgUp`/`PgDn` 捲動 ➜ [`src/ui/calendar/mod.rs`](../../src/ui/calendar/mod.rs) 中的 `update()`
   - 課程探索子分頁（`[`/`]`/`←`/`→`）與搜尋/排課/退選互動 ➜ [`src/ui/explore/mod.rs`](../../src/ui/explore/mod.rs)、[`src/ui/explore/search.rs`](../../src/ui/explore/search.rs)、[`src/ui/explore/simulator.rs`](../../src/ui/explore/simulator.rs)、[`src/ui/explore/withdrawal.rs`](../../src/ui/explore/withdrawal.rs)
   - 課程大綱/名冊滾動（`↑↓`/`PgUp`/`PgDn`/`Home`/`g`）與 `Tab`/`←→`/`hl` 切換 ➜ [`src/ui/course_info/mod.rs`](../../src/ui/course_info/mod.rs)
   - 系統設定項目操作與清除資料二次 `Enter` 確認（`Esc` 取消）➜ [`src/ui/settings/mod.rs`](../../src/ui/settings/mod.rs)

### 場景 C：使用者要求「抓取 NTUT 新端點或修復校務系統爬蟲」
1. **遵守爬蟲規範**：先閱讀 [`.agents/skills/scrape-endpoint/SKILL.md`](../skills/scrape-endpoint/SKILL.md)。
2. **網路請求與 SSO 跳轉**：
   - Client 結構與 `UA-Bypass` (`"Direk ios App"`) ➜ [`src/api/client/mod.rs`](../../src/api/client/mod.rs)
   - 登入與 `sso(ap_ou)` 授權換票 ➜ [`src/api/client/auth.rs`](../../src/api/client/auth.rs)
   - 課表與學期清單 ➜ [`src/api/client/schedule.rs`](../../src/api/client/schedule.rs)
   - 成績查詢 ➜ [`src/api/client/grades.rs`](../../src/api/client/grades.rs)
   - 行事曆 API ➜ [`src/api/client/calendar.rs`](../../src/api/client/calendar.rs)
   - Gnehs 大綱 / 修課名單 (iStudy) ➜ [`src/api/client/course.rs`](../../src/api/client/course.rs)
   - 全校開課與退選率 (Gnehs CDN) ➜ [`src/api/client/explore.rs`](../../src/api/client/explore.rs)
3. **HTML / JSON 資料模型定義**：
   - 導向 [`src/api/models.rs`](../../src/api/models.rs)。
4. **DOM 解析器撰寫**：
   - SSO 表單 ➜ [`src/api/parser/sso.rs`](../../src/api/parser/sso.rs)
   - 當期/歷年課表 ➜ [`src/api/parser/schedule.rs`](../../src/api/parser/schedule.rs), [`src/api/parser/past_schedule.rs`](../../src/api/parser/past_schedule.rs)
   - 成績與排名/GPA ➜ [`src/api/parser/grades.rs`](../../src/api/parser/grades.rs), [`src/api/parser/student_info.rs`](../../src/api/parser/student_info.rs)
   - 通識/選修類別分類 ➜ [`src/api/parser/classify.rs`](../../src/api/parser/classify.rs)
   - iStudy 系統 ➜ [`src/api/parser/istudy.rs`](../../src/api/parser/istudy.rs)

### 場景 D：使用者要求「新增儲存欄位、更新快取或擴充 SQLite」
1. **資料庫 Schema 調整**：
   - 導向 [`src/db/schema.rs`](../../src/db/schema.rs)，目前定義 **12 張核心資料表**：`courses`、`course_schedules`、`course_syllabuses`、`grades`、`student_ranks`、`student_gpas`、`course_students`、`meta`、`calendar_events`、`campus_courses`、`planned_courses`、`withdrawal_stats`。
2. **資料庫 CRUD 操作**：
   - 課程/大綱/學生名冊 ➜ [`src/db/courses.rs`](../../src/db/courses.rs)
   - 成績資料 ➜ [`src/db/grades.rs`](../../src/db/grades.rs)
   - 排名與 GPA ➜ [`src/db/ranks.rs`](../../src/db/ranks.rs)
   - 行事曆事件 ➜ [`src/db/calendar.rs`](../../src/db/calendar.rs)
   - 課程探索資料（操作 `campus_courses`、`planned_courses`、`withdrawal_stats`）➜ [`src/db/explore.rs`](../../src/db/explore.rs)
   - 中繼資料 (`last_updated`, `language`, `available_semesters`, `explore_semester`) 與遷移 ➜ [`src/db/meta.rs`](../../src/db/meta.rs)
3. **記憶體快取與 Offline-First 整合**：
   - 導向 [`src/ui/app/cache.rs`](../../src/ui/app/cache.rs)，同步擴充 `LocalCache` struct、`load()` / `load_from_db()` 與對應細粒度持久化方法（`save_available_semesters`、`save_past_schedule`、`save_grades`、`save_student_info`、`save_syllabus`、`save_students`、`save_calendar`、`save_meta`、`save_planned_courses(semester)`、`save_campus_courses(semester)`、`save_withdrawal_stats`、`clear_in_memory`、`clear_with_conn`、`clear`），並提供 `initial_semester()` 確保啟動選取學期與快取課表一致。

### 場景 E：使用者要求「新增一個全新的 UI 分頁或 SubModel」
1. **依循規範**：參閱 [`.agents/skills/add-submodel/SKILL.md`](../skills/add-submodel/SKILL.md)。
2. **實作標準結構**：建立新目錄 `src/ui/<feature>/`，包含 `mod.rs`（實作 `SubModel` trait）、`render.rs`（或 `render/`）、`tests.rs`（或 `tests/`），並於 [`src/ui/mod.rs`](../../src/ui/mod.rs) 宣告模組。
3. **掛載至主控制器**：
   - 在 [`src/ui/app/mod.rs`](../../src/ui/app/mod.rs) 註冊 `AppState` 與 `App` 欄位；在 [`src/ui/app/events.rs`](../../src/ui/app/events.rs) 註冊按鍵路由。
   - 在 [`src/ui/app/render.rs`](../../src/ui/app/render.rs) 加入頁籤標題與繪製分派。
4. **同步導航文件**：更新本文件（`.agents/docs/codebase-navigation.md`）的目錄樹、速查矩陣與場景指引。

---

## 4. 全域訊息與非同步事件流 (`src/ui/app/messages.rs` & `handler.rs`)

主應用透過 `tokio::select!` 協調鍵盤事件與背景 `tokio::spawn` 任務（定義於 [`src/ui/app/messages.rs`](../../src/ui/app/messages.rs)，並於 [`src/ui/app/mod.rs`](../../src/ui/app/mod.rs) 的 `App::run` 接收後委派至 [`src/ui/app/handler.rs`](../../src/ui/app/handler.rs) 的 `App::handle_message`）：

```text
[啟動 / 按下 r/u / 切換學期 / 開啟課程 / Explore 同步]
        │
        ├─► App::trigger_login()                 ──► LoginSuccess / LoginFailed (亦支援 pending_student_fetch 接續同步)
        ├─► App::trigger_fetch() (5-step FetchTracker: Login, Semesters, Schedule, Grades, Calendar)
        │       ├─ FetchStepId::Semesters        ──► FetchStepStart(Semesters) / FetchSemesterListSuccess / Error
        │       ├─ FetchStepId::Schedule         ──► FetchStepStart(Schedule) / FetchScheduleSuccess / FetchStudentInfoSuccess / Error
        │       ├─ FetchStepId::Grades           ──► FetchStepStart(Grades) / FetchGradesSuccess / Error
        │       └─ FetchStepId::Calendar         ──► FetchStepStart(Calendar) / FetchCalendarSuccess / FetchCalendarFailed ──► FetchComplete
        ├─► App::trigger_fetch_past_schedule()   ──► Message::FetchPastScheduleSuccess / Error
        ├─► App::trigger_fetch_syllabus()        ──► Message::FetchSyllabusSuccess
        ├─► App::trigger_fetch_students()        ──► Message::FetchStudentsSuccess / FetchStudentsFailed
        ├─► App::trigger_fetch_campus_courses()  ──► Message::FetchCampusCoursesSuccess / FetchCampusCoursesFailed
        ├─► App::trigger_fetch_withdrawal_stats()──► Message::FetchWithdrawalStatsSuccess / FetchWithdrawalStatsFailed
        └─► 通用訊息                             ──► Message::Log / Message::Error
                                                        │
                                                        ▼ (mpsc::UnboundedReceiver<Message> @ App::run -> App::handle_message)
                                        更新 LocalCache & SubModel ──► 寫入 SQLite ──► 更新 FetchTracker / status_msg
```

---

## 5. 完成度檢驗與即時維護標準 (Verification & Sync Gate)

每次修改程式碼或新增功能後，必須確認：
1. `cargo build` 與 `cargo test` 全綠通過（涵蓋 [`src/ui/schedule/tests/`](../../src/ui/schedule/tests/)、[`src/ui/grades/tests/`](../../src/ui/grades/tests/)、[`src/ui/academic/tests/`](../../src/ui/academic/tests/)、[`src/ui/app/tests.rs`](../../src/ui/app/tests.rs)、[`src/db/tests/`](../../src/db/tests/) 等）。
2. 遵循高對比配色（禁用 `Color::DarkGray`）與離線優先原則。
3. **即時更新檢查**：若本次改動涉及檔案新增／刪除／移動／拆分、新頁面、新端點、新 DB 表／欄位、全域快速鍵或新 `Message`，已完成本文件（`.agents/docs/codebase-navigation.md`）之同步更新。
