# ntut_tui 系統架構與程式碼重構報告 (Architecture & Refactoring Report)

> 最後更新日期：2026-09-25  
> 涵蓋範圍：專案核心架構、檔案清單、模組化重構成果（P1 / P2）、重複邏輯盤點與待辦技術債（P3 / P4）  
> 注意事項：本專案忽略外來 clone 倉庫 `tattoo/` 與 `ntut-course-web/`

---

## 一、 專案核心架構與目錄清單

專案採用嚴格分層架構（Layered Architecture）與 Ratatui 的 `SubModel` 組件化模型，目前共包含 48 個 `.rs` 原始碼檔案，總行數 11,091 行：

```text
/home/purplesheep/Projects/ntut_tui/
├── Cargo.toml                  # 套件定義與依賴 (ratatui, reqwest, rusqlite, scraper 等)
├── AGENTS.md                   # Agent 開發守則 (UA-Bypass, SubModel, LocalCache, 模組行數限制)
├── docs/                       # 系統規格、技術調研與實作指南
└── src/
    ├── main.rs                 # 終端機 Raw mode 初始化與 App 事件迴圈入口
    ├── api/                    # 北科校務 API 介面與爬蟲層
    │   ├── mod.rs              # API 模組導出
    │   ├── client.rs           # HTTP Client、SSO 登入與換票、非同步資料抓取
    │   ├── models.rs           # 資料模型 (Course, Grade, StudentInfo, Syllabus 等)
    │   └── parser/             # HTML/DOM 結構化解析子模組 (自單檔 parser.rs 重構)
    │       ├── mod.rs          # 統一 re-exports (維持外部 API 相容)
    │       ├── classify.rs     # 課程類別分類演算法 (▲★△◇☆)
    │       ├── schedule.rs     # 當期/歷年課表與學期清單解析
    │       ├── grades.rs       # 歷年成績與學期科目解析
    │       ├── student_info.rs # 班級/系級排名與歷年 GPA 解析
    │       ├── sso.rs          # OAuth SSO Form Token 解析
    │       ├── istudy.rs       # iStudy 課程與全班修課名單解析
    │       └── tests.rs        # API 解析層單元測試集
    ├── auth/                   # 憑證與 Keyring 安全儲存層
    │   ├── mod.rs              # 模組宣告
    │   └── keyring.rs          # 跨平台作業系統金鑰庫 (keyring crate) 存取
    ├── db/                     # SQLite 本地持久化資料庫層
    │   ├── mod.rs              # 資料庫連線工廠與 WAL 模式設定
    │   ├── schema.rs           # 9 張資料表 DDL 定義與資料清空
    │   ├── courses.rs          # 課表、教學大綱與修課名單 CRUD
    │   ├── calendar.rs         # 校園行事曆事件 CRUD 與區間查詢
    │   ├── grades.rs           # 歷年學期成績 CRUD
    │   ├── ranks.rs            # 學生三級排名與 GPA CRUD
    │   ├── meta.rs             # Key-Value 中繼資料與 cache.json 遷移
    │   └── tests.rs            # SQLite 記憶體資料庫隔離測試集
    └── ui/                     # Ratatui TUI 終端呈現層 (Offline-First)
        ├── mod.rs              # UI 模組根與全域樣式工具 (bold 等)
        ├── submodel.rs         # SubModel Trait 定義 (update, draw)
        ├── settings.rs         # 設定與快取清理視圖
        ├── app/                # App 主狀態機與全域事件分發
        │   ├── mod.rs          # App 主狀態機、鍵盤事件路由與焦點管理
        │   ├── cache.rs        # LocalCache 記憶體快取與 SQLite 雙向同步
        │   ├── login.rs        # 懸浮置中登入彈窗 Widget 與密碼遮罩
        │   ├── messages.rs     # 非同步通道訊息定義與背景任務排程
        │   └── render.rs       # 頂部導航分頁 (Tabs) 與底部狀態列 (Footer)
        ├── schedule/           # 週課表核心視圖 SubModel
        │   ├── mod.rs          # ScheduleModel 狀態管理與節次時段計算
        │   ├── nav.rs          # 智慧吸附 (Smart Snapping) 鍵盤導航演算法
        │   ├── render.rs       # 課表格線、連續節次合併與未排課程抽屜渲染
        │   ├── export.rs       # RFC 5545 iCalendar (.ics) 與 ASCII 課表匯出
        │   └── tests.rs        # 課表佈局、節次過濾與導航測試集
        ├── academic/           # 學業總覽與 GPA 視圖 SubModel
        │   ├── mod.rs          # AcademicModel 狀態與學期對齊計算
        │   ├── render.rs       # 歷年成績指標、All-Pass 試算列與匯總表格渲染
        │   └── tests.rs        # 學業模組導航與高對比色彩測試
        ├── calendar/           # 校園行事曆視圖 SubModel
        │   ├── mod.rs          # CalendarModel 狀態、月曆日期數學與里程碑倒數
        │   ├── render.rs       # 7 欄月曆網格、今日標記與右側事件清單渲染
        │   └── tests.rs        # 閏年計算、跨月跨年切換與事件過濾測試
        ├── grades/             # 學期成績與學分審查 SubModel
        │   ├── mod.rs          # GradesModel 狀態與滾動管理
        │   ├── render.rs       # 成績列表表格、通過/未通過語意顏色標記
        │   ├── summary.rs      # 加權平均計算、及格判定、系所代碼推斷
        │   └── tests.rs        # 成績計算與滾動定位測試集
        └── course_info/        # 課程詳細大綱與名單視圖 SubModel (自單檔重構)
            ├── mod.rs          # CourseInfoModel 狀態定義與委派入口
            ├── render.rs       # Tab 0 大綱 (評分/目標/進度) 與 Tab 1 全班名單渲染
            └── tests.rs        # 大綱反序列化與色彩對比度測試
```

---

## 二、 模組化重構執行成果 (Refactoring Milestones)

根據專案開發守則（`AGENTS.md`：避免單檔過長，超過 500-600 行須解耦為子目錄），本次已針對最龐大且職責混雜的模組進行 P1 與 P2 拆分：

### 1. 【P1 重構】`src/api/parser.rs` (1,420 行) ➔ `src/api/parser/` 子模組目錄

* **重構前狀態**：
  原單檔達 1,420 行，混合了 7 種完全相異的校務系統 HTML 解析器、正規表達式與 383 行測試程式碼，維護負擔沉重。
* **重構後架構**：
  拆分為職責單一的 8 個檔案：
  1. [`classify.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/classify.rs) (72 行)：專注於 `classify_course_category` 核心演算法。
  2. [`schedule.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/schedule.rs) (663 行)：解析當期課表、歷年課表與學期列表，共享連續節次合併邏輯。
  3. [`grades.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/grades.rs) (139 行)：解析歷年成績與系所代碼推斷。
  4. [`student_info.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/student_info.rs) (82 行)：解析三級排名與 GPA。
  5. [`sso.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/sso.rs) (31 行)：解析 OAuth SSO 授權表單。
  6. [`istudy.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/istudy.rs) (60 行)：解析 iStudy 課程列表與修課名單。
  7. [`tests.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/tests.rs) (379 行)：獨立解析測試集。
  8. [`mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/api/parser/mod.rs) (16 行)：提供統一的公用函式 re-exports，**外部呼叫端零改動，100% API 相容**。

### 2. 【P2 重構】`src/ui/course_info.rs` (446 行) ➔ `src/ui/course_info/` SubModel 目錄

* **重構前狀態**：
  為 UI 層中唯一尚未依循 `SubModel` 慣例（`mod.rs`, `render.rs`, `tests.rs`）解耦的獨立視圖，包含渲染邏輯、分頁切換與測試。
* **重構後架構**：
  1. [`mod.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/course_info/mod.rs) (25 行)：定義 `CourseInfoModel` 與 `draw` 委派入口。
  2. [`render.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/course_info/render.rs) (317 行)：包含課程基本資訊、Tab 0 課程大綱 (配分政策/進度) 與 Tab 1 修課名單排版渲染。
  3. [`tests.rs`](file:///home/purplesheep/Projects/ntut_tui/src/ui/course_info/tests.rs) (119 行)：包含 Gnehs 大綱 JSON 反序列化與無 `Color::DarkGray` 高對比檢測測試。

### 3. 重構品質指標驗收

| 指標項目 | 重構前 | 重構後 | 效益分析 |
| :--- | :---: | :---: | :--- |
| **超標檔案數 (>600 行)** | 2 檔 (parser 1420, render 594) | **1 檔** (schedule.rs 663) | 徹底消滅千行巨石檔案 |
| **超標檔案數 (>300 行非測試)** | 11 檔 | **9 檔** | 程式碼可讀性與 AI 導航效率大幅提升 |
| **最高單檔行數** | 1,420 行 | **663 行** | 單檔上限縮減達 53.3% |
| **編譯警告 (Compiler Warnings)** | 12 則 unused import | **0 則 (0 warnings)** | 徹底修整 import 依賴 |
| **單元與整合測試結果** | 73 passed | **74 passed (0 failed)** | 行為完全一致，測試 100% 綠燈 |

---

## 三、 重複邏輯與技術債盤點 (P3 / P4 待辦清單)

經全面靜態掃描，專案目前運作穩健，但存在以下可進一步整合優化的項目：

### 1. 【P3 優先級】重複邏輯整合

1. **課程修別分類符號與系所代碼推斷（散落於 4 處）**：
   - 符號體系（`▲` 專業必修, `★` 專業選修, `△` 校訂必修, `◇` 博雅通識, `☆` 系外選修）與系所代碼判斷出現在：
     - `src/api/parser/classify.rs`
     - `src/ui/grades/summary.rs` (`detect_department_code_from_grades`)
     - `src/api/client.rs` (Gnehs CDN fallback)
     - `src/ui/schedule/export.rs` (`normalize_category`)
   - **整合方案**：將分類與推斷規則統一提升至 `src/api/models.rs` 或 `src/api/classify.rs`，UI 層直接使用分類結果。

2. **節次常數與時段字串定義（散落於 3 處）**：
   - 節次 `1`~`D`、時間範圍（如 `"08:10-09:00"`）分別在 `ui/schedule/mod.rs`、`ui/schedule/export.rs` 與 `api/parser/schedule.rs` 重複定義。
   - **整合方案**：在 `api/models.rs` 或 `ui/schedule/mod.rs` 建立單一權威源。

3. **民國年與學期轉換運算（散落於 3 處）**：
   - `api/client.rs` (`date_to_semester`)、`ui/schedule/export.rs` (`parse_semester_label`) 與 `ui/academic/mod.rs` (`match_semester`) 各自實作正則與數值計算。
   - **整合方案**：統一至 `Semester` 結構方法中。

### 2. 【P4 優先級】架構深層優化與持久化一致性

1. **網路回傳資料之 SQLite 寫入路徑一致化**：
   - 目前在 `src/ui/app/messages.rs` 中：
     - `FetchPastScheduleSuccess` 直接寫入 SQLite，但未觸發 `cache.save()`。
     - `FetchCalendarSuccess` 直接寫入 SQLite，接著又呼叫 `cache.save()` 導致二次寫入。
   - **優化方案**：統一所有資料均透過 `cache.save()` 進行一次性原子同步。

2. **大型單模組進一步拆分**：
   - `src/api/client.rs` (592 行)：可拆分出 `gnehs.rs`、`istudy.rs`、`semester.rs`。
   - `src/ui/schedule/export.rs` (485 行)：可拆為 `ics.rs` 與 `ascii.rs`。
   - 清理未使用的測試用 helper 函式或補充正式標註。
