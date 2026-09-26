# ntut-course-web 深度研究與 ntut_tui 功能發想提案報告

## 一、專案研究與技術架構解析 (ntut-course-web)

`ntut-course-web` 是由北科校友 **gnehs** 開發並開源的現代化北科選課與課程工具（React + Vite + Tailwind CSS + TanStack Router），其背後資料源仰賴 `gnehs/ntut-course-crawler-node` 自動化爬蟲。

### 1.1 資料源與公開 API 盤點
與北科官方校務系統需要帳密及 CAPTCHA 驗證不同，`ntut-course-web` 使用的資料端點為**全公開、支援 CORS 的靜態 JSON API**（託管於 GitHub Pages）：
- **API Base**: `https://gnehs.github.io/ntut-course-crawler-node`
- **主要端點**：
  1. `/main.json`：取得所有支援學年學期列表（例如：`{"113": [1, 2], "114": [1, 2], ...}`）。
  2. `/{year}/{sem}/main.json`：該學期日間部所有課程完整資料（約 5MB，內含 ~4,000 門課程之完整時間、教師、教室、備註、語言、學分等）。
  3. `/{year}/{sem}/course/{id}.json`：單一課程之教學大綱（目標、配分、評量、進度等）。
  4. `/{year}/{sem}/department.json`：全校學制、學院、系所與班級樹狀結構。
  5. `/{year}/standard.json` & `standard-departments.json`：各入學年度、各系所之**官方畢業學分標準**（部訂必修、校訂必修、專業必修、專業選修、自由選修及各年級建議修課計畫表）。
  6. `/{year}/{sem}/syllabus-index.json`：該學期課程之 AI 導入標籤、SDGs 指標對照。
  7. `/analytics/withdrawal-recent-3-years.json` & `withdrawal-rate-recent-3-years.json`：全校各教師與課程之**近三年退選率統計**（退選人數、修課人數、退選百分比、風險分級）。
  8. `/calendar.json`：北科全校官方行事曆（註冊、加退選、期中考、期末考、放假等日程）。
  9. `/{year}/{sem}/mprogram.json` & `programs.json`：微學程與學程開課資訊。

### 1.2 核心資料結構與業務邏輯
1. **課程節次與時段**：
   - 節次：`1` (08:10), `2`, `3`, `4`, `N` (12:10 中午), `5`, `6`, `7`, `8`, `9`, `A` (18:30 夜間), `B`, `C`, `D`。
   - 時間表：`Record<WeekdayKey, string[]>`（例如 `{"mon": ["1", "2"], "wed": ["3"]}`）。
2. **衝堂判定演算法 (`hasTimeConflict`)**：
   - 比對兩門課程的星期索引，並求 slot 陣列交集，`slotsA.some(s => slotsB.includes(s))`。
3. **多欄位全文搜尋 (`searchCourseList`)**：
   - 關鍵字以空格分詞，對 `id`、`name.zh`、`name.en`、`teacher`、`class`、`classroom`、`notes` 進行全小寫含括比對。
4. **博雅通識向度解析**：
   - 從 `course.notes`（備註）以 Regex 萃取領域標籤（創創、人文藝術、自然向度、社會法治）。
5. **iCal 行事曆生成 (`buildCourseCalendar`)**：
   - 依學期起始日計算每週第一天，將節次映射至台北時區具體時間，建立 `RRULE:FREQ=WEEKLY` 重複性事件。

---

## 二、ntut_tui 創新功能設計提案

### 提案 1：【全校開課檢索與模糊搜尋 (Course Search & Filter)】
- **終端介面設計**：
  - 上方：即時搜尋輸入框（支援拼音/課名/教師/教室/時段）。
  - 左欄：搜尋結果清單（顯示課程代碼、名稱、授課教師、節次徽章、通識領域色標）。
  - 右欄：選中課程詳情視窗（即時預覽教學大綱、配分比重、授課語言、AI 導入、SDGs、修課限制）。
- **快速過濾熱鍵**：
  - `[F1]` 授課語言切換（全部 / 英語授課）
  - `[F2]` 博雅向度篩選（創創 / 人文 / 社法 / 自然）
  - `[F3]` 節次時段篩選（例如只找週二下午或空堂時間）
  - `[Space]`：一鍵將該課加入「模擬排課 / 願望清單」
- **極致效能架構**：
  - 首次查詢時透過背景非同步下載該學期 `main.json`，存入 SQLite 表 `courses_all` 並建構索引，敲擊鍵盤 0ms 延遲。

### 提案 2：【模擬排課與衝堂偵測 (Schedule Simulator & Conflict Checker)】
- **終端介面設計**：
  - **雙層圖層課表 (Layered Timetable Grid)**：
    - 結合原生的「已正式選上課程」（藍色實線）與「模擬暫選課程」（黃色/青色高亮）。
    - **衝突高亮**：若暫選課程與已有課程時段重疊，該節次區塊以高對比 `Color::LightRed` 警示，打上 `[!衝堂]` 標籤。
  - **即時學分與時段儀表板 (Budget Bar)**：
    - `已選: 16 學分 | 暫選: +6 學分 | 合計: 22 學分 (上限 25) | 衝突數: 1`
  - **衝突詳情窗格**：
    - 游標移至衝突節次按 `[Enter]`，彈出衝突對照視窗。

### 提案 3：【畢業與通識學分達成度分析 (Graduation & General Education Audit)】
- **終端介面設計**：
  - 自動比對學號入學年度與科系標準學分表 `standard.json`。
  - **儀表板進度條 (Ratatui Gauge)**：
    - 總畢業學分：`[████████████░░░░] 96 / 128 (75.0%)`
    - 專業必修：`[█████████████░░░] 45 / 51 (缺 6 學分)`
    - 專業選修：`[█████████░░░░░░░] 15 / 24 (缺 9 學分)`
  - **博雅通識四向度雷達矩陣**：各向度修課達成狀態（創創、人文、社法、自然）。
  - **未修/未過必修清單**：列出尚未修習的必修課與建議年級。

### 提案 4：【課表匯出與跨平台同步 (Export to iCal / ASCII / ntut-course-web Sync)】
- 快捷鍵 `[e]` 開啟匯出彈窗：
  1. **匯出 iCalendar (`.ics`)**：自動產生標準 `.ics` 檔案至目前目錄，可直接匯入 Apple 行事曆或 Google Calendar。
  2. **匯出終端美化文字 (ASCII Timetable)**：一鍵產生漂亮邊框之純文字課表，複製到剪貼簿或匯出為 Markdown。
  3. **雙向相容 ntut-course-web (`ntut-course-my-course-backup` v2)**：支援匯出/讀取 JSON 規格，終端排課、網頁同步！

### 提案 5：【空教室雷達 & 教師退選率避雷針 (Bonus Features)】
- **空教室雷達**：反轉全校課表，按大樓分類列出當前節次無排課之空教室。
- **退選率與選課情報**：查看該教師歷年退選率與全校平均值/標準差，避開地雷課程。

---

## 三、技術可行性與優先級評估

| 優先級 | 功能模組 | 資料來源 | 難度 |
| :--- | :--- | :--- | :---: |
| **P0** | **全校開課檢索 (Course Search)** | 靜態 JSON `/114/2/main.json`，無需登入驗證。 | 中 |
| **P0** | **模擬排課與衝堂檢查 (Schedule Simulator)** | 純本機狀態邏輯，比對 slot 與計算學分。 | 中低 |
| **P1** | **課表匯出 (.ics / ASCII)** | 純文字格式生成（RFC 5545）。 | 低 |
| **P1** | **畢業學分與通識審查 (Graduation Audit)** | 靜態 JSON `/{year}/standard.json`，比對本機 grades 資料庫。 | 中 |
| **P2** | **空教室查詢 (Empty Room Radar)** | 反轉全校課程 JSON。 | 中 |
| **P2** | **教師退選率統計 (Withdrawal Stats)** | 靜態 JSON `/analytics/withdrawal-recent-3-years.json`。 | 低 |
