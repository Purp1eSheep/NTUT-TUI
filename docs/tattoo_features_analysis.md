# Tattoo 專案深入研究與完整功能清單分析報告

本報告深入分析 `/home/purplesheep/Projects/ntut_tui/tattoo`（臺北科技大學學生助手 Flutter 重構專案，TAT 現代化版本），特別聚焦在**除了「課表 (Schedule)」與「行事曆 (Calendar)」之外**的所有功能模組、底層端點、認證機制以及移植至 `ntut_tui` 的評估建議。

---

## 1. 專案整體架構、主要模組與技術棧

### 1.1 技術棧 (Technology Stack)
- **開發語言與框架**：Dart 3.x、Flutter（相容 Flutter 3.38+），採用 [mise](https://mise.jdx.dev/) 統一工具版本（Flutter, Java, Ruby）。
- **狀態管理與依賴注入 (DI)**：**Riverpod**（採純手寫 manual providers，不依賴 code generation），透過 constructor injection 注入服務。
- **本地持久化與響應式資料庫**：**Drift**（SQLite ORM，搭配 `build_runner` 生成 `.g.dart`）。全域採用 Offline-First、Reactive Database 模式（Drift `.watch()` Stream）。
- **網路通訊**：**Dio** 搭配 `dio_cookie_manager` / `CookieJar`，在所有 NTUT 子系統間共享同一 Cookie Jar 維護 Session。自訂 Interceptor 處理特殊邊界情況：
  - `RedirectInterceptor`：攔截或控制 HTTP 重定向。
  - `NullHeaderInterceptor`：過濾 Dio 空 Cookie Header（避免觸發北科 F5 BIG-IP ASM 防火牆 403 阻擋）。
  - `InvalidCookieFilter`：修復 iSchool+ 格式不合規的 Set-Cookie 標頭。
  - `_SessionCheckInterceptor`：識別北科系統在 Session 過期時回傳 HTTP 200 錯誤網頁（例如「應用系統已中斷連線」）並拋出 `SessionExpiredException`。
- **HTML / XML 解析**：`package:html`（解析 JSP 回傳的 DOM）、XML 解析器（解析 SCORM 教材 Manifest）。
- **路由導航**：`go_router`，具備 4-Tab `StatefulShellRoute` 與 `AnimatedShellContainer` 保存各 Tab 狀態。

---

## 2. 完整功能總覽（特別聚焦課表與行事曆以外之功能）

### ① 學業成績與排名查詢 (Academic Scores & Rankings)
- **歷年學期成績清單**：按學期列出所有修習課程、課號、課程代碼、中英文名稱、成績分數、特殊狀態標記（W 撤選、P 通過、F 不及格、抵免、未送等）。
- **學期學業摘要指標 (Academic Summary)**：
  - 學期學業平均 (Average)
  - 操行成績 (Conduct)
  - 實得學分 (Credits Passed) 與修習學分 (Total Credits)
  - 歷年累積 GPA (Cumulative GPA，從 QryGPA 整合而來)
- **多維度排名資料 (Rankings)**：
  - **班排名 (Class Ranking)**：學期名次/總人數、歷年累積名次/總人數。
  - **組排名 (Group Ranking)**：學期名次/總人數、歷年累積名次/總人數。
  - **系排名 (Department Ranking)**：學期名次/總人數、歷年累積名次/總人數。

### ② 學籍基本資料與註冊歷程 (Student Profile & Registration History)
- **學籍資料**：中英文姓名、西元出生年月日、修讀學制（四技日間/二技/碩士等雙語）、所屬系所中英文名稱。
- **註冊歷程**：各學期就讀班級（如「電子四甲」）、在學/休學/退學狀態、是否完成註冊標記（`※`）、是否畢業標記（`◎`）。
- **班級導師與幹部資訊**：列出該學期班級導師姓名與導師編號、列出擔任的班級幹部職務（如「學輔股長」、「服務股長」等）。

### ③ 課程大綱與教學進度 (Course Syllabus & Sections)
- **課程修業基本資料**：修別代號（○必修、△選修、☆通識、●必修、▲選修、★抵免等精準修業屬性）、修課學生總人數、撤選學生人數。
- **教學進度與大綱段落**：授課教師 Email、教學大綱最後更新時間，以及展開式的大綱段落（課程目標、評量配比、教科書、每週進度表等文字段落）。

### ④ 教師詳細檔案與諮詢時間 (Teacher Profile & Office Hours)
- **教師基本資料**：中英文姓名、所屬系所、教職職稱。
- **授課時數**：該學期總授課時數 (Teaching Hours)。
- **諮詢時間 (Office Hours)**：每週特定星期的時段（起訖時分）、諮詢地點/研究室及預約備註需求。

### ⑤ 北科 i 學園 PLUS (iSchool+ / iStudy) 深度整合
- **課程列表同步**：抓取 iStudy 內部課程 ID (`internalId`) 與選課課號匹配。
- **修課名單 (Course Roster)**：查詢同一門課所有修課同學名單（學號、姓名）。
- **教材清單與檔案下載 (Course Materials & Downloader)**：
  - 解析課程 SCORM manifest XML (`SCORM_loadCA.php`) 取得教材檔案節點。
  - 支援解析多種下載方式：一般檔案直接下載 URL、需帶 `Referer` 標頭的 PDF 檢視器檔案，以及線上數位課程的錄影串流網址（iStream）。

### ⑥ 入口網站子系統導覽與瀏覽器 SSO 免密碼開啟 (Portal Catalog & SSO Handoff)
- **全校 50+ 子系統目錄爬取**：自動將入口網站所有子系統（教務處、學務處、總務處、研發處、圖書館、各類線上申請）按分類組織，支援中英文雙語抓取與圖示。
- **一鍵外部瀏覽器免密碼跳轉 (SSO Browser Handoff)**：
  - 透過北科 OAuth2 SSO 機制，在後台取得目標系統的一次性授權跳轉 URL（帶 `code` 參數，例如：加退選、預選、請假系統、宿舍抽籤、圖書館入口）。
  - 呼叫系統瀏覽器打開該 URL，**瀏覽器將直接建立登入狀態**，無需使用者在瀏覽器再次登入或解 CAPTCHA。

---

## 3. 功能對應程式碼檔案位置矩陣

| 功能類別 | 介面 / DTO 檔案路徑 | 核心實作類別 / 函數 | Repository / 業務層 |
| :--- | :--- | :--- | :--- |
| **成績與排名查詢** | `lib/services/student_query/student_query_service.dart` | `NtutStudentQueryService`<br>• `getAcademicPerformance()`<br>• `getGpa()`<br>• `getGradeRanking()` | `lib/repositories/student_repository.dart` |
| **學籍與註冊歷程** | `lib/services/student_query/student_query_service.dart` | `NtutStudentQueryService`<br>• `getStudentProfile()`<br>• `getRegistrationRecords()` | `StudentRepository` |
| **課程大綱與修別** | `lib/services/course/course_service.dart` | `NtutCourseService`<br>• `getSyllabus()`<br>• `getCourseOffering()`<br>• `getCourse()` | `lib/repositories/course_repository.dart` |
| **教師檔案與諮詢** | `lib/services/course/course_service.dart` | `NtutCourseService`<br>• `getTeacher()` (時數與 Office Hours) | `lib/repositories/course_repository.dart` |
| **iSchool+ 教材/名單**| `lib/services/i_school_plus/i_school_plus_service.dart` | `NtutISchoolPlusService`<br>• `getCourseList()`<br>• `getStudents()`<br>• `getMaterials()` | `CourseRepository` |
| **全校系統目錄與 SSO**| `lib/services/portal/portal_service.dart` | `NtutPortalService`<br>• `getApplicationCatalog()`<br>• `getSsoUrl(serviceCode)` | `lib/repositories/portal_repository.dart` |

---

## 4. 評估移植或整合進 ntut_tui 之建議與優先級

### 推薦極高（★★★★★，強烈建議優先移植）
1. **外部子系統免密碼開啟器 (Browser SSO Launcher)**：
   - 藉由擷取 302 重定向帶 `code` 的跳轉網址，終端以 `open::that(url)` 打開預設瀏覽器，免打帳密直達「加退選、預選、請假系統、宿舍申請」等複雜 Web 介面。
2. **課程大綱與評量進度檢視 (Course Syllabus & Sections)**：
   - 在 TUI 以結構化文字呈現課程目標、評分權重配比與每週主題。
3. **完整成績指標與多維度排名 (Cumulative GPA & Class/Group/Dept Ranking)**：
   - 整合歷年累積 GPA、班排名、組排名、系排名（學期與歷年累積雙指標）。
4. **學籍資料與註冊歷程 (Student Profile & Registration Records)**：
   - 展示歷年就讀班級、導師姓名代碼與班級幹部職務。

### 推薦次高（★★★★☆）
1. **iSchool+ 課程教材批次下載器 (Course Materials Downloader)**：
   - 選中課程一鍵下載該課所有教授講義投影片至本機目錄。
2. **教師詳細資訊與 Office Hours 諮詢時段**。
3. **今日/下一堂課倒數提示 (Next Course Countdown Widget)**。
