# ntut_tui

[![Rust](https://img.shields.io/badge/language-Rust-orange.svg)](https://www.rust-lang.org/)
[![Ratatui](https://img.shields.io/badge/tui-Ratatui-green.svg)](https://ratatui.rs/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **國立臺北科技大學（北科大）學生專屬終端使用者介面 (Terminal User Interface)**  
> A blazing-fast, lightweight, and keyboard-driven TUI application for National Taipei University of Technology (NTUT) students.

`ntut_tui` 是一款為北科大學生設計的終端機應用程式，擺脫繁瑣卡頓的校務系統與驗證碼，在命令列中以極致流暢的方式瀏覽個人課表、歷年成績與學分計算、學業排名、GPA 趨勢以及課程教學大綱。

---

## ✨ Features / 核心特色

### 1. 📅 Course Schedule (課表查詢)
- **視覺化週課表**：直觀的週一至週五／週六時間網格，自動根據當學期修課分佈智能展開或收合午休（N 節）與週末。
- **Smart Snapping 智慧導航**：方向鍵或 `WASD` / `hjkl` 在課表間平滑跳轉，自動略過無課程的空白時段。
- **即時課程狀態指標**：依當前時間自動高亮「進行中課程」與「下一堂課程」，並顯示距離上課剩餘倒數。
- **多節連堂合併區塊**：跨節次課程自動合併呈現，並支援非同步與未排定節次課程列表。
- **課程詳情與大綱彈窗**：按下 `Enter` 立即呼叫詳細課程資料。

### 2. 📊 Grades & Credits (成績查詢與學分計算)
- **歷年與當期成績單**：完整列出各學期修課科目、學分、成績與通過狀態。
- **學分三分類統計**：科目自動歸納為：
  - 🏫 **核心必修 / 校共同必修**
  - 🎓 **專業必修 / 系所必修**
  - 📚 **選修 / 通識選修**
- **即時學分加權試算**：自動計算各學期及歷年累積之「修習學分」、「實得學分」與「加權平均分數」。
- **流暢滾動檢視**：高對比色彩風格，鍵盤上下捲動不卡頓。

### 3. 🏆 Academic Overview & GPA (學業排名與累計 GPA)
- **多維度班級／系所排名**：整合「單學期」與「歷年累計」之班排名、系排名及 PR 百分比。
- **歷年累計 GPA 追蹤**：掌握每學期累積 GPA 走勢與整體學業表現。
- **學期智能配對**：自動結合修課數據、排名與 GPA，一目了然。

### 4. 📖 Course Details & Classmates Roster (課程資訊、教學大綱與 iStudy 修課名單)
- **詳細課程資訊**：顯示課號、課程名稱、授課教師、上課教室與時間。
- **大綱與評分標準**：快速調閱教學目標、進度安排與配分比例。
- **iStudy 同班修課名單**：在課程詳情中按下 <kbd>Tab</kbd> 即時切換至修課名單，自動統計全班修課人數並列出同學學號與姓名。

### 5. ⚡ Local Cache & UA-Bypass (離線快取與驗證碼繞過)
- **LocalCache 離線秒開**：本機 SQLite 資料庫 (`ntut_tui.db`) 與快取檔案，開機零等待，僅在使用者手動觸發或按需時更新。
- **UA-Bypass 快速登入**：模擬官方 App 簽章與 User-Agent 協定，免除每次登入網頁時辨識 CAPTCHA 驗證碼的困擾。
- **系統鑰匙圈加密保護**：帳號密碼安全保存在作業系統憑證庫 (`keyring`)。

### 6. ⚙️ Settings & Localization (設定與多國語言)
- **介面語言切換**：在設定分頁中提供「繁體中文」與「English」雙語切換，即時更新頂部分頁、狀態列與操作指引。
- **本機資料管理**：即時檢視目前快取學期數、更新時間與帳號狀態，並支援快速一鍵清空本機快取與登入憑證。

---

## ⌨️ Keybindings / 操作快捷鍵

| 按鍵 (Key) | 說明 (Description) |
| :--- | :--- |
| <kbd>Tab</kbd> | 切換功能標籤頁（在課程詳情中切換「大綱」與「修課名單」分頁） |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd><br><kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd><br><kbd>w</kbd> <kbd>a</kbd> <kbd>s</kbd> <kbd>d</kbd> | 在課表網格、成績列表或設定選單中移動選取項目 |
| <kbd>←</kbd> <kbd>→</kbd> / <kbd>Space</kbd> / <kbd>Enter</kbd> | （在設定頁面中選取語言時）切換介面語言（繁體中文 / English） |
| <kbd>Enter</kbd> | 查看所選課程的詳細資訊與大綱 (`Course Details`)，或在設定中執行選定項目 |
| <kbd>Esc</kbd> | 返回前一畫面（關閉課程詳情彈窗等） |
| <kbd>r</kbd> / <kbd>u</kbd> | 從北科大伺服器更新最新資料 (`Refresh` / `Update`) |
| <kbd>d</kbd> | （在設定頁面 `Settings` 中）清除本機快取與儲存的登入憑證 |
| <kbd>q</kbd> / <kbd>Ctrl+C</kbd> | 退出應用程式 (`Quit`) |

---

## 🚀 Getting Started / 安裝與使用

### 必備環境 (Prerequisites)
- [Rust](https://www.rust-lang.org/) (建議最新穩定版，支援 2024 edition)
- 支援 ANSI / UTF-8 的現代終端機模擬器 (如 Alacritty, Kitty, WezTerm, iTerm2, Windows Terminal 等)

### 編譯與執行 (Build & Run)
```bash
# 複製專案
git clone https://github.com/your-username/ntut_tui.git
cd ntut_tui

# 直接編譯並執行
cargo run --release
```

### 首次登入 (First Login)
1. 啟動後若本機無快取，按下 <kbd>r</kbd> 即可開啟登入對話框。
2. 輸入您的北科大入口網站**學號**與**密碼**（密碼輸入有隱碼保護）。
3. 登入成功後，帳號資訊將安全記錄於系統安全儲存區，課表與學業資料會自動同步至本機。

---

## 🛠️ Architecture / 架構設計

- **UI 引擎**：以 [Ratatui](https://github.com/ratatui/ratatui) 構建，遵循 Elm-like 狀態驅動的 `SubModel` 架構，保持模組高度解耦。
- **網路通訊**：使用 [reqwest](https://github.com/seanmonstar/reqwest) 與 [tokio](https://tokio.rs/) 處理非同步背景爬取與 SSO Token 轉發。
- **資料解析**：使用 [scraper](https://github.com/causal-agent/scraper) 精確萃取 HTML 課表與成績資訊。

---

## 💖 Acknowledgments / Credits (鳴謝)

本專案之開發深受北科大學生社群與開源先驅的啟發與協助，特別感謝以下開源專案與作者：

- **[Tattoo (NTUT TAT / NTUT-NPC)](https://github.com/NTUT-TAT)**  
  感謝其在北科大行動 App API、SSO 單一簽入流程以及繞過 CAPTCHA 驗證機制上的研究與先驅實作，為本系統的底層通訊架構提供了至關重要的參考。
- **Gnehs ([ntut-course-crawler-node](https://github.com/gnehs/ntut-course-crawler-node) / [ntut-course.gnehs.net](https://ntut-course.gnehs.net/))**  
  感謝 Gnehs 長期為北科大社群維護開放課程資料集與爬蟲工具，本專案之課程大綱、課程代碼與配分資料對接獲益良多。

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
