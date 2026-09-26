# ntut_tui 功能與頁面導航指南 (Codebase Navigation Guidelines)

本指南旨在為所有 AI Agent 提供清晰的索引地圖：當使用者提出**某項功能需求**或需要修改**某個 UI 頁面**時，Agent 應直覺且精確地導向對應的架構層級與原始碼檔案。

---

## 1. 功能與頁面速查矩陣 (Quick Feature-to-File Matrix)

| 頁面 / 功能項目 | UI 顯示與互動層 (`src/ui/`) | 領域資料與快取層 (`src/db/`, `cache.rs`) | 網路端點與爬蟲層 (`src/api/`) | 對應單元測試 (`tests.rs`) |
| :--- | :--- | :--- | :--- | :--- |
| 📅 **課表分頁 (Schedule)**<br>當週排課、時間條、未排定課程 | `src/ui/schedule/mod.rs`<br>`src/ui/schedule/render.rs`<br>`src/ui/schedule/nav.rs` | `src/db/courses.rs`<br>`src/ui/app/cache.rs` (`schedule`, `past_schedules`) | `src/api/client.rs` (`fetch_schedule`)<br>`src/api/parser/schedule.rs`<br>`src/api/parser/past_schedule.rs`<br>`src/api/models.rs` (`Course`) | `src/ui/schedule/tests.rs`<br>`src/api/parser/tests.rs` |
| 📤 **課表匯出 (Export)**<br>匯出 `.ics` 與 `.txt` ASCII 課表 | `src/ui/schedule/export.rs` | `cache.schedule` | 無（純本地運算） | `src/ui/schedule/tests.rs` |
| 📊 **成績分頁 (Grades)**<br>歷年各學期成績表、加權平均 | `src/ui/grades/mod.rs`<br>`src/ui/grades/render.rs`<br>`src/ui/grades/summary.rs` | `src/db/grades.rs`<br>`src/ui/app/cache.rs` (`grades`) | `src/api/client.rs` (`fetch_grades`)<br>`src/api/parser/grades.rs`<br>`src/api/models.rs` (`SemesterGrades`) | `src/ui/grades/tests.rs`<br>`src/api/parser/tests.rs` |
| 🎓 **歷年總覽 (Academic)**<br>GPA、班系排、五大分類學分、All Pass 試算 | `src/ui/academic/mod.rs`<br>`src/ui/academic/render.rs`<br>`src/ui/academic/summary.rs` | `src/db/ranks.rs`<br>`src/ui/app/cache.rs` (`student_info`) | `src/api/client.rs` (`fetch_student_info`)<br>`src/api/parser/student_info.rs`<br>`src/api/parser/classify.rs` | `src/ui/academic/tests.rs`<br>`src/api/parser/tests.rs` |
| 📆 **校園行事曆 (Calendar)**<br>月曆網格、活動列表、天數倒數 | `src/ui/calendar/mod.rs`<br>`src/ui/calendar/render.rs` | `src/db/calendar.rs`<br>`src/ui/app/cache.rs` (`calendar_events`) | `src/api/client.rs` (`fetch_calendar`)<br>`src/api/models.rs` (`CalendarEvent`) | `src/ui/calendar/tests.rs` |
| 📖 **課程大綱與名單 (Course Info)**<br>大綱進度、配分標準、iStudy 同學清單 | `src/ui/course_info/mod.rs`<br>`src/ui/course_info/render.rs` | `src/db/courses.rs`<br>`src/ui/app/cache.rs` (`syllabuses`, `course_students`) | `src/api/client.rs` (`fetch_syllabus`, `fetch_course_students`)<br>`src/api/parser/istudy.rs` | `src/ui/course_info/tests.rs` |
| 🔐 **登入視窗 (Login Modal)**<br>帳密輸入、Keyring 載入、錯誤回饋 | `src/ui/app/login.rs`<br>`src/ui/app/mod.rs` | Keyring 憑證管理<br>`src/ui/app/cache.rs` | `src/api/client.rs` (`login`)<br>`UA-Bypass` ("Direk ios App") | `src/api/client.rs` (整合測試) |
| ⚙️ **系統設定 (Settings)**<br>清除快取、重置帳號金鑰、切換語言 | `src/ui/settings/mod.rs`<br>`src/ui/settings/render.rs`<br>`src/ui/app/mod.rs` (`handle_key`) | `src/ui/app/cache.rs` (`clear`)<br>`src/db/schema.rs` (`drop_all_data`) | 無 | `src/ui/settings/tests.rs`<br>`src/db/tests.rs` |
| 💾 **本地儲存 (LocalCache / SQLite)**<br>離線優先載入、自動遷移 | `src/ui/app/cache.rs` | `src/db/mod.rs`<br>`src/db/schema.rs`<br>`src/db/meta.rs` | 無 | `src/db/tests.rs` |

---

## 2. 依功能修改之導向手冊 (How-To Navigation by Intent)

### 場景 A：使用者要求「修改或調整某頁面的外觀／排版／文字樣式」
1. **查閱 UI 規範**：先參閱 [`.agents/docs/ui-rules.md`](file:///home/purplesheep/Projects/ntut_tui/.agents/docs/ui-rules.md)（嚴禁使用 `Color::DarkGray`，保持高對比度與質感）。
2. **定位至渲染檔案**：
   - 課表樣式 ➜ [`src/ui/schedule/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/schedule/render.rs)
   - 成績樣式 ➜ [`src/ui/grades/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/grades/render.rs)
   - 歷年總覽樣式 ➜ [`src/ui/academic/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/academic/render.rs), [`src/ui/academic/summary.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/academic/summary.rs)
   - 行事曆樣式 ➜ [`src/ui/calendar/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/calendar/render.rs)
   - 課程詳情樣式 ➜ [`src/ui/course_info/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/course_info/render.rs)
   - 主視窗框架 (Header/Footer/Tab列) ➜ [`src/ui/app/render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/render.rs)
   - 登入浮動彈窗 ➜ [`src/ui/app/login.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/login.rs)

### 場景 B：使用者要求「調整操作按鍵、焦點切換、或新增快速鍵」
1. **全域與分頁切換按鍵**（`Tab`, `r`, `u`, `d`, `q`）：
   - 導向 [`src/ui/app/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/mod.rs) 中的 `handle_key`。
2. **個別頁面內部游標導航**：
   - 課表吸附與跨日游標 ➜ [`src/ui/schedule/nav.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/schedule/nav.rs)
   - 成績列表上下滾動 ➜ [`src/ui/grades/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/grades/mod.rs) 中的 `update()`
   - 總覽表格選擇 ➜ [`src/ui/academic/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/academic/mod.rs) 中的 `update()`
   - 行事曆按日/週移動 ➜ [`src/ui/calendar/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/calendar/mod.rs) 中的 `update()`
   - 課程大綱/名冊滾動 ➜ [`src/ui/course_info/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/course_info/mod.rs)

### 場景 C：使用者要求「抓取 NTUT 新端點或修復校務系統爬蟲」
1. **遵守爬蟲規範**：先閱讀 [`.agents/skills/scrape-endpoint/SKILL.md`](file:///home/purplesheep/Projects/ntut_tui/.agents/skills/scrape-endpoint/SKILL.md)。
2. **網路請求與 SSO 跳轉**：
   - 導向 [`src/api/client.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/client.rs)。注意客戶端透過 `Direk ios App` 繞過 CAPTCHA，以及各端點的 `sso("...")` 授權。
3. **HTML / JSON 資料模型定義**：
   - 導向 [`src/api/models.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/models.rs)（新增 Serde 結構體）。
4. **DOM 解析器撰寫**：
   - 課表相關 ➜ [`src/api/parser/schedule.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/schedule.rs), [`src/api/parser/past_schedule.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/past_schedule.rs)
   - 成績相關 ➜ [`src/api/parser/grades.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/grades.rs)
   - 學程與排名 ➜ [`src/api/parser/student_info.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/student_info.rs)
   - 通識/選修類別分類 ➜ [`src/api/parser/classify.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/classify.rs)
   - iStudy 系統 ➜ [`src/api/parser/istudy.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/istudy.rs)

### 場景 D：使用者要求「新增儲存欄位、更新快取或擴充 SQLite」
1. **資料庫 Schema 調整**：
   - 導向 [`src/db/schema.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/schema.rs)，新增或修改表格定義（8 張表：`courses`, `grades`, `student_ranks`, `calendar_events` 等）。
2. **資料庫 CRUD 操作**：
   - 課程/大綱/學生名冊 ➜ [`src/db/courses.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/courses.rs)
   - 成績資料 ➜ [`src/db/grades.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/grades.rs)
   - 排名與 GPA ➜ [`src/db/ranks.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/ranks.rs)
   - 行事曆事件 ➜ [`src/db/calendar.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/calendar.rs)
   - 系統時間戳記與遷移 ➜ [`src/db/meta.rs`](file:///home/purplesheep/Projects/ntut_tui/src/db/meta.rs)
3. **記憶體快取與 Offline-First 整合**：
   - 導向 [`src/ui/app/cache.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/cache.rs)，確保 `LocalCache` struct 同步擴充，且 `load()` 與 `save()` 正確將 SQLite 資料同步至記憶體。

### 場景 E：使用者要求「新增一個全新的 UI 分頁或 SubModel」
1. **依循規範**：參閱 [`.agents/skills/add-submodel/SKILL.md`](file:///home/purplesheep/Projects/ntut_tui/.agents/skills/add-submodel/SKILL.md)。
2. **實作標準結構**：建立新目錄 `src/ui/<feature>/`，包含 `mod.rs` (實作 `SubModel` trait)、`render.rs`、`tests.rs`。
3. **掛載至主控制器**：
   - 在 [`src/ui/app/mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/mod.rs) 的 `AppState` 列舉加入新視圖。
   - 在 `App::render` 與 `App::handle_key` 註冊該 SubModel。

---

## 3. 全域訊息與非同步事件流 (`messages.rs`)

主應用透過 `tokio::select!` 協調鍵盤與背景非同步任務：

```
[鍵盤觸發 r/u 更新] ──> App::trigger_fetch() ──> tokio::spawn 背景連線 (UA-Bypass)
                                                        │
                                                        ▼
                                       mpsc::UnboundedSender<Message>
                                                        │
                                                        ▼
[App::run 迴圈接收] <── tokio::select! <────────────────┘
        │
        ├─► Message::FetchScheduleSuccess ──► 寫入 LocalCache (SQLite) ──► 刷新 ScheduleModel
        ├─► Message::FetchGradesSuccess   ──► 寫入 LocalCache (SQLite) ──► 刷新 GradesModel
        ├─► Message::FetchCalendarSuccess ──► 寫入 LocalCache (SQLite) ──► 刷新 CalendarModel
        └─► Message::Error / Log          ──► 更新 status_message ──► Footer 狀態列顯示
```

- 若要新增非同步背景任務或事件通知，請至 [`src/ui/app/messages.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/app/messages.rs) 定義新 `Message` 列舉。

---

## 4. 完成度檢驗標準 (Verification Gate)
每次修改任何模組或文件導引後，必須確保：
1. `cargo check` 無警告或錯誤。
2. `cargo test` 全綠通過（特別是包含 `src/ui/schedule/tests.rs`、`src/ui/grades/tests.rs` 與 `src/db/tests.rs`）。
3. 遵循高對比與離線優先原則（不依賴開機即聯網）。
