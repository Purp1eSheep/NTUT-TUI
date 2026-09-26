# NTUT 歷年課表功能設計與多代理實作架構

本報告針對 `ntut_tui` 新增「**歷年課表切換與查詢功能**」，將實作細節拆解為三塊完全獨立、互不衝突的模組，並分配給獨立 Subagent 平行實作。

---

## 模組邊界與職責劃分（完全解耦、不撞檔）

```
+-------------------------------------------------------------------------------+
|                         Subagent A: API 爬蟲層 [已完成]                        |
| 檔案範圍: src/api/models.rs, src/api/parser/schedule.rs, src/api/client.rs    |
| 職責: 實作 Select.jsp 歷年學期清單抓取、課表 HTML 解析、SSO 換票與 API Client 方法 |
+-------------------------------------------------------------------------------+
                                      │
                                      ▼ 提供純粹的資料模型與查詢介面
+-------------------------------------------------------------------------------+
|                          Subagent B: 資料庫與快取層                           |
| 檔案範圍: src/db/courses.rs, src/ui/app/cache.rs                              |
| 職責: 擴充 SQLite course_schedules 歷年學期查詢、LocalCache 多學期快取支援    |
+-------------------------------------------------------------------------------+
                                      │
                                      ▼ 提供多學期資料存取與狀態綁定
+-------------------------------------------------------------------------------+
|                            Subagent C: UI 與互動層                            |
| 檔案範圍: src/ui/schedule/mod.rs, render.rs, nav.rs                           |
| 職責: 支援學期切換快捷鍵（[ / ]）、學期標籤導航列、歷史課表狀態渲染與展示     |
+-------------------------------------------------------------------------------+
```

---

## 模組一：Subagent A - API 爬蟲與解析層

### 1. 目標檔案
* `src/api/models.rs`
* `src/api/parser/schedule.rs` (由原 `parser.rs` 解耦而成)
* `src/api/client.rs`

### 2. 實作細節
1. **資料模型 (`models.rs`)**：
   * 定義 `Semester` 結構：
     ```rust
     #[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, Hash)]
     pub struct Semester {
         pub year: u32,
         pub term: u8,
     }
     impl Semester {
         pub fn to_key(&self) -> String { format!("{}-{}", self.year, self.term) }
     }
     ```
2. **HTML 解析 (`parser.rs`)**：
   * `parse_semester_list(html: &str) -> Vec<Semester>`：
     從 `Select.jsp` 抓取所有 `<a>` 標籤中帶有 `year=\d+&sem=\d+` 的連結，排序後去重（最新學期排最前）。
   * `parse_past_schedule_html(html: &str) -> Vec<Course>`：
     解析 `Select.jsp?format=-2...`：
     - Table 0: 解析各節次（`1`~`9`, `N`, `A`~`D`）、星期（一至日）、課程名稱與教室。
     - Table 1: 解析課號、課程名稱、學分、時數、修別、教師姓名、地點等完整屬性。
     - 整合兩者輸出標準 `Vec<Course>`（每個時段一個 Slot）。
   * 包含單元測試（使用 mock HTML 確保解析無誤）。
3. **客戶端請求 (`client.rs`)**：
   * 新增 SSO 代碼 `aa_0010-oauth` 支援。
   * 新增 `fetch_semester_list(&self) -> Result<Vec<Semester>>`。
   * 新增 `fetch_schedule_by_semester(&self, student_id: &str, year: u32, term: u8) -> Result<Vec<Course>>`。

---

## 模組二：Subagent B - 資料庫與快取層

### 1. 目標檔案
* `src/db/courses.rs`
* `src/ui/app/cache.rs`

### 2. 實作細節
1. **SQLite 支援 (`courses.rs`)**：
   * 目前 `courses` 與 `course_schedules` 表結構本來就具備 `semester TEXT` 欄位。
   * 新增查詢函式：
     ```rust
     pub fn list_cached_semesters(conn: &Connection) -> Result<Vec<String>>
     ```
     執行 `SELECT DISTINCT semester FROM course_schedules ORDER BY semester DESC;`
   * 確保 `upsert_courses` 與 `list_schedule` 對指定學期完整有效。
   * 新增單元測試驗證多學期寫入與分別讀取。
2. **LocalCache 擴充 (`cache.rs`)**：
   * 擴充 `LocalCache`：
     ```rust
     pub struct LocalCache {
         pub schedule: Vec<crate::api::models::Course>, // 相容既有代碼（當前學期）
         #[serde(default)]
         pub past_schedules: std::collections::HashMap<String, Vec<crate::api::models::Course>>, // key: "113-2"
         #[serde(default)]
         pub available_semesters: Vec<String>,
         // ...其餘欄位保持原樣
     }
     ```
   * 在 `load_from_db` 時讀取所有已知學期的課表填入 `past_schedules`。
   * 在 `save` 時確保遍歷 `past_schedules` 存入 SQLite。

---

## 模組三：Subagent C - UI 與互動層

### 1. 目標檔案
* `src/ui/schedule/mod.rs`
* `src/ui/schedule/render.rs`
* `src/ui/schedule/nav.rs`

### 2. 實作細節
1. **模型狀態擴充 (`mod.rs`)**：
   * 在 `ScheduleModel` 加入：
     - `available_semesters: Vec<String>`
     - `selected_semester_idx: usize`
   * 提供方法：
     - `pub fn selected_semester(&self) -> Option<&str>`
     - `pub fn prev_semester(&mut self)`
     - `pub fn next_semester(&mut self)`
     - `pub fn set_semesters(&mut self, sems: Vec<String>)`
2. **快捷鍵導航 (`nav.rs` & `handle_key`)**：
   * 按鍵 `[` 或 `<`: 切換至前一個歷史學期。
   * 按鍵 `]` 或 `>`: 切換至後一個學期。
   * 切換學期時重設游標或維持平滑導航。
3. **渲染更新 (`render.rs`)**：
   * 在課表頂部或標題列渲染學期選擇指示器：
     `課表 [ ◀ 113-2 ▶ ] (使用 [ / ] 切換學期)`。
   * 若為非當前學期（歷史學期），給予視覺辨識標記（如黃色/青色高對比標籤，遵循高對比規範）。

---

## 驗收條件 (Done Condition)
1. `cargo check` 與 `cargo build` 順利編譯通過，無錯誤。
2. `cargo test` 全數通過，各模組單元測試綠燈。
3. 程式碼模組化，單一檔案不超過 500-600 行。
