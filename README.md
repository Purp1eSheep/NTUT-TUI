# ntut_tui

[![Rust](https://img.shields.io/badge/language-Rust-orange.svg)](https://www.rust-lang.org/)
[![Ratatui](https://img.shields.io/badge/tui-Ratatui-green.svg)](https://ratatui.rs/)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

> **國立臺北科技大學（北科大）學生專屬終端使用者介面 (Terminal User Interface)**  
> A blazing-fast, lightweight, and keyboard-driven TUI application for National Taipei University of Technology (NTUT) students.

`ntut_tui` 是一款為北科大學生設計的終端機應用程式，擺脫繁瑣卡頓的校務系統與驗證碼，在命令列中以離線優先、極致流暢的方式瀏覽個人課表、歷年成績與學分分類、GPA 趨勢與排名、校園行事曆，以及進行全校開課搜尋、模擬排課與教師退選率分析。

---

## ✨ Features / 核心特色

### 1. 📅 Course Schedule (課表查詢與匯出)
- **視覺化週課表與多學期切換**：直觀週課表網格（自動展開午休 `N` 節與週末），使用 `[ / ]` 或 `< / >` 切換歷年與下學期課表（附 `(下學期)` 標示）。
- **Smart Snapping 智慧導航**：方向鍵或 `WASD` / `hjkl` 在課表間平滑跳轉，自動略過無課程的空白時段；按 `t` 一鍵跳回進行中或下一堂課。
- **多節連堂合併與匯出**：跨節次課程自動合併呈現，支援未排定課程列表，並可按 `e` 匯出為 `.ics`（iCalendar）與 `.txt` 文字課表。
- **課程詳情與大綱彈窗**：按下 `Enter` 立即檢視詳細課程大綱與全班名單。

### 2. 📊 Grades & Credits (成績查詢與五大分類學分統計)
- **歷年與當期成績單**：完整列出各學期修課科目、學分、成績與通過狀態。
- **學分五分類統計**：自動識別校方代碼與修別，歸納為五大類：
  - `△` **校訂必修**
  - `◇` **博雅通識**
  - `▲` **專業必修**
  - `★` **專業選修**
  - `☆` **系外選修**
- **即時學分加權試算**：自動計算各學期及歷年累積之「修習學分」、「實得學分」與「加權平均分數」，支援 `PgUp`/`PgDn`/`Home`/`End`/`g`/`G` 快速捲動。

### 3. 🎓 Academic Overview & GPA (歷年總覽與趨勢圖表)
- **多維度班級／系所排名與趨勢圖**：整合歷年單學期／累計班排、系排與 GPA，並以 Ratatui `BarChart` 呈現歷年均分與 GPA 走勢。
- **All-Pass 學分預覽**：結合當期課表自動推算預覽學分變化，一目了然。

### 4. 📆 Campus Calendar (校園行事曆)
- **月曆網格與事件詳情**：支援跨月切換（`[ / ]`、`t` 回今日）、跨日／全天活動範圍解析、右側活動列表捲動與重要里程碑倒數。

### 5. 🔍 Course Explorer (全校課程探索與模擬排課)
- **全校開課檢索**：串接 Gnehs NTUT 開放課程資料集，支援關鍵字搜尋、中／英語授課篩選（`l`）與修別篩選（`t`）。
- **模擬排課與衝堂檢查**：將感興趣課程加入暫選清單（`Space` / `a`），即時在週課表網格視覺化預覽並偵測跨課程衝堂與累積學分（不重複計算）。
- **教師歷年退選率分析**：查看近三年各教師退選率統計與風險評級，支援排序（`s`）與教師姓名搜尋。

### 6. 📖 Course Details & Classmates Roster (課程大綱與 iStudy 修課名單)
- **大綱與評分標準**：顯示課程代碼、教師、教室、教學目標、週進度與配分比例。
- **iStudy 同班修課名單**：在課程詳情中按下 `Tab` 或 `←→`/`hl` 切換至修課名單，自動統計修課人數並列出同學學號與姓名。

### 7. ⚙️ Settings, Help & Offline-First Storage (設定、快捷鍵說明與離線儲存)
- **5 步驟互動同步與說明覆蓋層**：按 `u`/`r` 透過 `FetchTracker` 即時顯示登入、學期、課表、成績、行事曆同步進度；隨時按 `?` 開啟可捲動快捷鍵總覽。
- **UA-Bypass & 系統鑰匙圈保護**：模擬行動端協議免除網頁 CAPTCHA 驗證碼，帳號密碼安全保存在作業系統 `keyring`。
- **SQLite 離線快取與安全清除**：使用本機 SQLite 資料庫 (`ntut.db`) 支援離線秒開與雙語切換（繁體中文 / English），清除本機資料需二次 `Enter` 確認（`Esc` 取消）。

---

## ⌨️ Keybindings / 操作快捷鍵

| 按鍵 (Key) | 說明 (Description) |
| :--- | :--- |
| <kbd>1</kbd> – <kbd>6</kbd> / <kbd>Tab</kbd> / <kbd>Shift+Tab</kbd> | 切換主分頁（課程詳情頁中 <kbd>Tab</kbd> / <kbd>←</kbd> <kbd>→</kbd> / <kbd>h</kbd> <kbd>l</kbd> 切換大綱與修課名單） |
| <kbd>?</kbd> | 開啟或關閉可捲動快捷鍵總覽（視窗內支援 <kbd>↑</kbd> <kbd>↓</kbd> / <kbd>PgUp</kbd> <kbd>PgDn</kbd> 捲動） |
| <kbd>u</kbd> / <kbd>r</kbd> | 向北科大伺服器同步最新資料（探索頁同步全校開課與退選率） |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> / <kbd>hjkl</kbd> / <kbd>wasd</kbd> | 課表智慧吸附移動、行事曆日期移動或列表選取 |
| <kbd>PgUp</kbd> / <kbd>PgDn</kbd> / <kbd>g</kbd> / <kbd>G</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> | 成績、歷年總覽、行事曆事件、課程探索與詳情頁快速捲動 |
| <kbd>[</kbd> <kbd>]</kbd> / <kbd>&lt;</kbd> <kbd>&gt;</kbd> | 課表切換學期、行事曆切換月份、課程探索切換子分頁 |
| <kbd>t</kbd> | 課表跳回進行中／下一堂課；行事曆跳回今日 |
| <kbd>e</kbd> | （課表頁）匯出目前課表為 `.ics` 與 `.txt` |
| <kbd>/</kbd> / <kbd>i</kbd> / <kbd>Space</kbd> / <kbd>a</kbd> / <kbd>l</kbd> / <kbd>s</kbd> / <kbd>c</kbd> / <kbd>d</kbd> | （探索頁）搜尋輸入、加入／移除暫選、篩選、排序、清除條件或移除模擬課程 |
| <kbd>Enter</kbd> | 查看課程詳情與大綱，或在設定頁切換語言／二次確認清除資料 |
| <kbd>Esc</kbd> / <kbd>Backspace</kbd> | 返回來源分頁、退出搜尋輸入或取消清除資料確認 |
| <kbd>q</kbd> / <kbd>Ctrl+C</kbd> | 退出應用程式（探索搜尋輸入中僅 <kbd>Ctrl+C</kbd> 離開） |

---

## 🚀 Getting Started / 安裝與使用

### 必備環境 (Prerequisites)
- [Rust](https://www.rust-lang.org/) (建議最新穩定版，支援 2024 edition)
- 支援 ANSI / UTF-8 的現代終端機模擬器 (如 Alacritty, Kitty, WezTerm, iTerm2, Windows Terminal 等)

### 編譯與執行 (Build & Run)
```bash
git clone <repository-url>
cd ntut_tui

# 直接編譯並執行
cargo run --release
```

### 首次登入 (First Login)
1. 啟動後若本機尚無快取，將自動彈出登入對話框（亦可隨時按 <kbd>r</kbd> / <kbd>u</kbd> 觸發同步）。
2. 輸入您的北科大入口網站**學號**與**密碼**（可使用 <kbd>Tab</kbd> / <kbd>↑</kbd> <kbd>↓</kbd> 切換欄位，密碼輸入有隱碼保護）。
3. 登入成功後，憑證將安全保存於系統金鑰庫，課表、成績與行事曆會自動同步至本機 SQLite (`ntut.db`)。

---

## 🛠️ Architecture / 架構設計

- **UI 引擎**：以 [Ratatui](https://github.com/ratatui/ratatui) 與 [Crossterm](https://github.com/crossterm-rs/crossterm) 構建，遵循元件化 `SubModel` 架構，主狀態機拆分為 `mod.rs`、`events.rs`、`handler.rs` 與 `render.rs`。
- **網路通訊**：使用 [reqwest](https://github.com/seanmonstar/reqwest) 與 [tokio](https://tokio.rs/) 處理非同步背景爬取、SSO OAuth 換票與 Gnehs CDN 資料同步。
- **資料解析**：使用 [scraper](https://github.com/causal-agent/scraper) 與 `regex` 精確萃取 HTML 課表、成績、排名、GPA 與 iStudy 修課名單。
- **本地儲存與安全憑證**：使用 [rusqlite](https://github.com/rusqlite/rusqlite)（WAL 模式，`ntut.db` 含 12 張資料表）儲存離線快取，並以 [keyring](https://github.com/open-source-credentials/keyring-rs) 安全管理系統金鑰庫帳密。

---

## 💖 Acknowledgments / Credits (鳴謝)

本專案之開發深受北科大學生社群與開源先驅的啟發與協助，特別感謝以下開源專案與作者：

- **[Tattoo (NTUT TAT / NTUT-NPC)](https://github.com/NTUT-TAT)**  
  感謝其在北科大行動 App API、SSO 單一簽入流程以及繞過 CAPTCHA 驗證機制上的研究與先驅實作，為本系統的底層通訊架構提供了至關重要的參考。
- **Gnehs ([ntut-course-crawler-node](https://github.com/gnehs/ntut-course-crawler-node) / [ntut-course.gnehs.net](https://ntut-course.gnehs.net/))**  
  感謝 Gnehs 長期為北科大社群維護開放課程資料集、退選率統計與課綱工具，本專案之課程大綱、全校開課探索與退選率分析對接獲益良多。

---

## 📄 License

This project is licensed under the MIT License.
