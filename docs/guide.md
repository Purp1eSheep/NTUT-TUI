# ntut_tui 全方位開發指南與階段性實作規劃 (Guide)

本指南旨在為 `ntut_tui`（北科大終端機 TUI 工具）的後續架構演進、功能擴充與多代理（Subagents）協同開發提供最高指導原則。本文件整合了 `docs/` 資料夾下的全部調研成果，分析三大資料源體系，並將未來實作任務拆解為清晰的階段性分發藍圖。

---

## 一、 文檔地圖 (Documentation Index)

所有深入調研與技術剖析報告均存放於專案 [`docs/`](file:///home/purplesheep/Projects/ntut_tui/docs/) 目錄下：

| 文檔名稱 | 核心主題 | 關鍵技術要點 |
| :--- | :--- | :--- |
| [**`codebase_architecture_and_refactoring.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/codebase_architecture_and_refactoring.md) | **系統架構與程式碼重構報告** | 48 個源碼檔案分層架構、P1/P2 模組化成果、P3/P4 技術債盤點。 |
| [**`past_schedule_implementation_plan.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/past_schedule_implementation_plan.md) | **歷年課表三方解耦實作計畫** | API 爬蟲層、DB 快取層、UI 導航層的非衝突並行設計。 |
| [**`tattoo_past_schedule_research.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/tattoo_past_schedule_research.md) | **歷年課表抓取機制深度研究** | `aa_0010-oauth` SSO 流程、`Select.jsp` 參數與 Table 0/1 解析。 |
| [**`tattoo_calendar_research.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/tattoo_calendar_research.md) | **校園行事曆抓取機制深度研究** | `calModeApp.do` 官方原生 JSON API、時區轉換與全天事件校正。 |
| [**`tattoo_features_analysis.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/tattoo_features_analysis.md) | **Tattoo 專案全功能架構盤點** | 全校 50+ 子系統 SSO 瀏覽器外跳、教學大綱、三級排名、iSchool+。 |
| [**`course_web_integration_proposals.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/course_web_integration_proposals.md) | **ntut-course-web 選課生態發想** | 免登入公開靜態 JSON API、開課檢索、雙圖層模擬排課、ICS 匯出。 |
| [**`ntut_tui_feature_proposals.md`**](file:///home/purplesheep/Projects/ntut_tui/docs/ntut_tui_feature_proposals.md) | **ntut_tui 未來新功能發想報告** | 8 項高價值校務與生活提案矩陣、使用者痛點與優先級評估。 |

---

## 二、 核心技術架構與資料源體系分析

北科校園資料生態可歸納為四大體系，在分發實作任務時應採取相對應的通訊策略：

```
                           【北科資料來源架構矩陣】
                           
   公開資料 (無需登入)                    校務受保護資料 (需 UA-Bypass)
 ┌─────────────────────────┐          ┌─────────────────────────┐
 │ 體系 A: 公開靜態 JSON    │          │ 體系 B: Portal 原生 JSON │
 │ (GitHub Pages / TDX)    │          │ (calModeApp.do)         │
 │ • 全校 4000+ 門開課總表 │          │ • 官方校園行事曆        │
 │ • 各系所入學畢業學分標準│          │ • 登入即有，無需二次 SSO │
 │ • 歷年退選率與風險評估  │          └─────────────────────────┘
 └─────────────────────────┘                       │
                                                   ▼
 ┌─────────────────────────┐          ┌─────────────────────────┐
 │ 體系 D: 瀏覽器 SSO 外跳 │          │ 體系 C: 子系統 Web 爬蟲 │
 │ (Browser SSO Launcher)  │          │ (OAuth SSO Redirect)    │
 │ • 擷取 302 授權碼網址   │◀─────────│ • aa_0010: 歷年課表/大綱│
 │ • 瀏覽器免密開請假/選課 │          │ • sa_003: 成績/排名/學籍│
 └─────────────────────────┘          │ • ischool: 作業/教材清單│
                                      └─────────────────────────┘
```

1. **體系 A（公開靜態 JSON，穩定性 100%）**：
   - 來源：`gnehs.github.io/ntut-course-crawler-node` 與交通部 TDX。
   - 特色：無需帳密、不觸發防火牆、無連線次數限制，適合開課檢索、排課試算、畢業審查。
2. **體系 B（入口網站直接 JSON，低阻力）**：
   - 來源：`app.ntut.edu.tw/calModeApp.do`。
   - 特色：只需入口網站 Session Cookie，直接回傳乾淨的 JSON 陣列，無需跑 OAuth SSO 與 HTML 解析。
3. **體系 C（子系統 OAuth 授權與 HTML 爬蟲）**：
   - 來源：`aps.ntut.edu.tw`、`aps-stu.ntut.edu.tw`、`istudy.ntut.edu.tw`。
   - 特色：需透過 `ssoIndex.do` 表單提交換取各子系統獨立 Session，解析 JSP / PHP 頁面。
4. **體系 D（一次性授權外跳，降維打擊）**：
   - 來源：各子系統 SSO 授權回傳之重定向 URL（帶 `code` 參數）。
   - 特色：在終端機內免密碼直接喚醒外部瀏覽器打開複雜的校務功能。

---

## 三、 階段性實作任務藍圖與分發計畫 (Implementation Roadmap)

各階段任務均遵守 **「職責單一、邊界清楚、不互相撞檔」** 的原則，可直接分發給各 Subagent 獨立作業。

```
階段一：教務核心與時間基石 (v0.3.0) ── [已完成 100% Passed]
  ├── [Task 1.1] 歷年課表切換與快取完整貫通 (API + DB + UI 整合) [✓]
  ├── [Task 1.2] 校園行事曆 SubModel (Mini-Calendar + 事件時間軸) [✓]
  └── [Task 1.3] 課表匯出器 (iCalendar .ics + 終端 ASCII 課表) [✓]

階段二：選課革命與學業導航 (v0.4.0) ── [殺手級教務增強]
  ├── [Task 2.1] 全校開課即時模糊檢索 (SQLite 本機快取 + 拼音/教師過濾)
  ├── [Task 2.2] 雙圖層模擬排課與衝堂檢測器 (Ghost Block + 衝堂高亮)
  ├── [Task 2.3] 畢業學分與通識向度審查檢核器 (標準計畫比對 + Gauge)
  └── [Task 2.4] 課程大綱與教師資訊/修課名單檢視視窗 (CourseInfo SubModel) [✓]

階段三：校園生活生態圈 (v0.5.0+) ── [全能終端管家]
  ├── [Task 3.1] 全校 50+ 子系統免密碼外跳器 (Browser SSO Launcher)
  ├── [Task 3.2] i學園 PLUS 作業死線雷達與講義批次下載器
  ├── [Task 3.3] 全校空教室反向速查 (課表倒排索引，微秒級計算)
  └── [Task 3.4] 缺曠扣考警戒雷達 / 北科通勤即席看板 (TDX API)
```

---

## 四、 階段任務詳細規格與檔案分配

### 階段一：教務核心與時間基石 (v0.3.0)

#### 【Task 1.1】歷年課表切換與快取完整貫通
- **目標**：完成 `src/ui/app/mod.rs` 主迴圈與快取連動，使用者按下 `[` / `]` 時切換當前檢視學期，若該學期尚未快取則背景自動透過 `fetch_schedule_by_semester` 下載並寫入 SQLite。
- **負責範圍**：`src/ui/app/mod.rs`, `src/ui/app/cache.rs`。
- **驗收標準**：終端內無縫切換大一到大四各學期課表，離線下仍可秒開歷史學期。

#### 【Task 1.2】校園行事曆 SubModel (`calendar/`)
- **目標**：以全新 SubModel 形式實作行事曆視圖。
- **負責範圍**：
  - `src/api/client.rs`：實作 `fetch_calendar(start, end)` 呼叫 `calModeApp.do`。
  - `src/db/calendar.rs`：新增行事曆快取表與查詢函式。
  - `src/ui/calendar/`：子模組（`mod.rs`, `render.rs`, `tests.rs`），提供月曆網格與事件清單，頂部展示近期 Milestone 倒數徽章。
- **驗收標準**：展示當前月份行事曆，清晰標示加退選、期中考、放假日，支援鍵盤導航。

#### 【Task 1.3】課表匯出器 (Export Tool)
- **目標**：在課表按 `e` 彈出匯出對話框。
- **負責範圍**：`src/ui/schedule/export.rs`（新增純演算法模組）。
- **驗收標準**：支援匯出標準 RFC 5545 `.ics` 檔案至目前工作目錄，以及複製 ASCII 課表格子到剪貼簿。

---

### 階段二：選課革命與學業導航 (v0.4.0)

#### 【Task 2.1】全校開課檢索 (`course_search/`)
- **目標**：引入靜態公開資料庫，支援全校 4000+ 課程秒查。
- **負責範圍**：
  - `src/api/open_data.rs`：下載 `/{year}/{sem}/main.json`。
  - `src/db/catalog.rs`：SQLite `catalog_courses` 表與 FTS 全文索引。
  - `src/ui/course_search/`：雙欄 SubModel，左側即時輸入搜尋、右側顯示詳情。
- **驗收標準**：打字即時過濾，響應時間 < 10ms，支援熱鍵切換語言與通識向度。

#### 【Task 2.2】雙圖層模擬排課與衝堂檢測器 (`schedule_planner/`)
- **目標**：選課模擬器，支援暫選課程與衝堂判定。
- **負責範圍**：`src/ui/schedule/planner.rs`。
- **驗收標準**：按 `Space` 暫選課程，週課表即時呈現青色模擬區塊；時段重疊時亮紅底閃爍 `[!衝堂]`，即時試算總學分。

#### 【Task 2.3】畢業學分與通識向度審查檢核器 (`graduation_audit/`)
- **目標**：自動比對已修成績與系所畢業標準。
- **負責範圍**：`src/ui/academic/audit.rs`。
- **驗收標準**：進度條展示總學分與必選修達成率，檢查博雅四向度是否漏修。

#### 【Task 2.4】課程大綱與修課名單檢視視窗 (`course_info/`) [已完成]
- **目標**：按 `o` 或 `Enter` 彈出課程詳情，Tab 0 檢視 Gnehs CDN 大綱（評分政策、進度、教材、Office Hours），Tab 1 檢視 iStudy 全班修課名單。
- **負責範圍**：
  - `src/ui/course_info/`：已遵循 SubModel 規範解耦為 `mod.rs`, `render.rs`, `tests.rs`。
  - `src/api/client.rs`：Gnehs CDN 大綱抓取與 iStudy 名單非同步爬取。
  - `src/db/courses.rs`：大綱與名單 SQLite 本地快取。
- **驗收標準**：支援 `Tab` 切換分頁，`j`/`k` 或上下鍵平滑滾動，嚴格禁止使用 `Color::DarkGray`，離線優先自 SQLite 載入。

---

### 階段三：校園生活生態圈 (v0.5.0+)

#### 【Task 3.1】全校 50+ 子系統免密碼外跳器 (`quick_jump/`)
- **目標**：一鍵在預設瀏覽器打開已登入的子系統。
- **負責範圍**：`src/api/client.rs` (`get_sso_url`) 與 `src/ui/quick_jump/`。
- **驗收標準**：按快捷鍵喚起子系統清單，選中「線上請假系統」或「加退選」按 Enter，瀏覽器直接開啟免登入頁面。

#### 【Task 3.2】i學園 PLUS 作業死線雷達與講義下載 (`assignments/`)
- **目標**：聚合各科待交作業與投影片講義下載。
- **負責範圍**：`src/api/ischool.rs`, `src/ui/assignments/`。
- **驗收標準**：距離死線小於 24 小時紅色加粗，支援按 `d` 下載附件。

---

## 五、 Subagents 協同開發作業守則 (SOP)

所有參與實作與研發的 Subagent 必須嚴格遵守以下規範：

1. **檔案解耦防撞 (Zero File Conflict)**：
   - 每個 Subagent 的修改範圍僅限於指派的檔案路徑（如 `src/api/`、`src/db/`、或獨立的 `src/ui/{feature}/`）。
   - 嚴格禁止多個 Subagent 同時編輯同一檔案。
2. **模組長度與結構規範 (`AGENTS.md`)**：
   - 單一檔案程式碼嚴禁超過 500 行；超過即拆分子目錄（`mod.rs`, `render.rs`, `tests.rs`）。
3. **終端高對比色彩規範 (Pragmatic Styling)**：
   - 避免過度設計，**嚴格禁止使用 `Color::DarkGray`**。
   - 衝堂/死線警告使用 `Color::LightRed`，成功/通過使用 `Color::Green` 或 `Color::LightCyan`，高亮選取使用 `Color::Yellow`。
4. **離線優先 (Offline-First & LocalCache)**：
   - 介面啟動與渲染一律優先自本地 SQLite 讀取，零等待直接呈現畫面。
   - 網路抓取一律由背景非同步 Task 執行，更新完成後寫入資料庫並觸發 UI 刷新。
5. **完工驗收標準 (Done Condition)**：
   - 每次提交或結束前，必須執行 `cargo check` 與 `cargo test`，確保 0 error、0 warning（若有）、且所有單元測試全數綠燈通過。

---

## 六、 代碼庫模組化與重構狀態 (Codebase Health & Modularity)

為遵循專案開發規範（單檔不超過 500-600 行、高內聚低耦合），專案已完成核心模組的深度解耦：

1. **HTML 解析器解耦 (`src/api/parser/`)**：
   原 1,420 行之巨石檔案已拆解為 8 個專門子模組（`classify.rs`, `schedule.rs`, `grades.rs`, `student_info.rs`, `sso.rs`, `istudy.rs`, `tests.rs`, `mod.rs`），統一由 `mod.rs` 導出對外 API，維持 100% 呼叫端相容性。
2. **UI 詳情視圖解耦 (`src/ui/course_info/`)**：
   重構為標準 SubModel 目錄結構（`mod.rs`, `render.rs`, `tests.rs`），渲染函式與狀態邏輯徹底分離。
3. **編譯品質與測試覆蓋**：
   目前專案已清理全部 unused imports，達到 `cargo check` 0 警告、`cargo test` 74 測試全數通過之高可靠度基準。詳細重構指標與 P3/P4 技術債整合路徑請參閱 [`codebase_architecture_and_refactoring.md`](file:///home/purplesheep/Projects/ntut_tui/docs/codebase_architecture_and_refactoring.md)。

