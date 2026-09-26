# NTUT 歷年課表抓取機制深度研究報告（基於 tattoo 專案）

在 `tattoo` 專案中，歷年課表（包含學期清單、當學期及過往歷史學期課表、上課時段與教室等）是透過 **NTUT 教務選課系統（Course Service）** 的 Web 介面爬取與解析。

相較於目前 `ntut_tui` 使用的 `oads` 系統（`aa_030_oauth`，僅能顯示單一當前學期），`tattoo` 採用的系統能夠完整支援「**查詢歷年所有學期清單**」與「**依指定學年度／學期抓取完整課表**」。

---

## 1. 相關檔案位置與代碼參考

| 功能模組 | 檔案路徑 | 重點行號 | 說明 |
| :--- | :--- | :--- | :--- |
| **SSO 代碼定義** | `tattoo/lib/services/portal/portal_service.dart` | L99-110 | 定義 `PortalServiceCode.courseService = 'aa_0010-oauth'` |
| **Portal 登入與 SSO** | `tattoo/lib/services/portal/ntut_portal_service.dart` | L55-97<br>L176-194<br>L235-256 | Portal 登入 (`login.do`) 與取得 SSO 票證重定向 (`ssoIndex.do` + 表單送出) |
| **HTTP Client 與 Session** | `tattoo/lib/utils/http.dart` | L183-186<br>L224-250 | 全域共享 CookieJar、偽裝 `X-Client`、Session 過期處理 |
| **課表介面定義 (DTO)** | `tattoo/lib/services/course/course_service.dart` | L8-54<br>L186-213 | 定義 `ScheduleDto` 及 `getCourseSemesterList`、`getCourseTable` 規格 |
| **課表爬蟲與解析實作** | `tattoo/lib/services/course/ntut_course_service.dart` | L26-52<br>L55-146<br>L447-622<br>L1034-1047 | 歷年學期清單與課表抓取、HTML 解析網格與課程明細、過期 Session 攔截 |
| **節次與時間映射** | `tattoo/lib/utils/course_schedule.dart` | L44-79 | 定義 NTUT 官方 14 個節次（1~9, N, A~D）起訖時間 |
| **資料儲存與快取調度** | `tattoo/lib/repositories/course_repository.dart` | L250-280<br>L398-450 | 先取學期列表寫入 DB，再依 `semesterId` 抓取課表更新本機資料庫 |

---

## 2. 目標 URL、Endpoint 與 HTTP Method

教務選課系統 Base URL：`https://aps.ntut.edu.tw/course/`

### (1) 取得「歷年有修課的學期清單」
- **URL**: `https://aps.ntut.edu.tw/course/tw/Select.jsp`
- **HTTP Method**: `GET`
- **目的**: 取得該學生所有修過課的學年與學期列表（例如 114-1, 113-2, 113-1 等）。

### (2) 取得「指定學期之完整課表」（中文）
- **URL**: `https://aps.ntut.edu.tw/course/tw/Select.jsp`
- **HTTP Method**: `GET`
- **Query Parameters**:
  - `format`: `-2`
  - `code`: 學生學號（如 `111360109`）
  - `year`: 民國學年度（如 `113`）
  - `sem`: 學期代碼（`1` 上學期、`2` 下學期、`0` 先修、`3` 暑修）

### (3) 取得「指定學期之完整課表」（英文，可選）
- **URL**: `https://aps.ntut.edu.tw/course/en/Select.jsp`
- **HTTP Method**: `GET`
- **Query Parameters**: 與中文相同（`format=-2`, `code`, `year`, `sem`）

---

## 3. 請求參數與構造方式

1. **學期清單動態取得**：
   - 當以已認證的 Cookie 發送 `GET https://aps.ntut.edu.tw/course/tw/Select.jsp`（無 Query 參數）時，伺服器會依照該學生歷史紀錄產生首頁，內含多個 `<a>` 連結。
   - 連結格式為：`Select.jsp?format=-2&code=111360109&year=114&sem=1`。
   - 透過解析這些連結的 Query Parameters，即可取得該學生所有有效的 `(year, sem)` 組合。
2. **抓取特定學期課表**：
   - 構造 Query: `{"format": "-2", "code": username, "year": semester.year, "sem": semester.term}`。
   - 不需要任何 CSRF Token 或加密驗證碼，完全由 Cookie（Session ID）識別身份。

---

## 4. 認證流程與 Session / Cookie 管理

整個驗證流程遵循 NTUT Portal OAuth / SSO 機制：

```
[使用者帳密] 
    │
    ▼ (1) POST https://app.ntut.edu.tw/login.do
    │     Header: User-Agent = "Direk ios App" (UA-Bypass)
    │     Body: muid=學號, mpassword=密碼, thetime=毫秒時間戳
    │     => 取得 app.ntut.edu.tw 之 JSESSIONID
    │
    ▼ (2) GET https://app.ntut.edu.tw/ssoIndex.do?apOu=aa_0010-oauth
    │     => 回傳 HTML，內含 <form name="ssoForm" action="..."> 與 hidden inputs
    │
    ▼ (3) POST {actionUrl} (表單內容)
    │     => 自動跟隨 Redirect 進入 https://aps.ntut.edu.tw/course/...
    │     => 取得 aps.ntut.edu.tw 網域的 Session Cookie (JSESSIONID)
    │
    ▼ (4) GET https://aps.ntut.edu.tw/course/tw/Select.jsp
          帶有 aps.ntut.edu.tw 的 Session Cookie 即可合法存取
```

### Session 過期偵測（`_SessionCheckInterceptor`）：
- NTUT 伺服器在 Session 過期或未登入時，**不會** 回傳 HTTP 401 或 403，而是回傳 **HTTP 200** 夾帶錯誤提示頁面。
- 需檢測回應內文是否包含：
  - `尚未登錄入口網站`
  - `應用系統連線已逾時`
- 一旦匹配，代表需重新呼叫 `sso("aa_0010-oauth")` 刷新 Session。

---

## 5. 回傳資料格式與 HTML 解析規則

回傳均為 HTML 網頁。`tw/Select.jsp` 包含兩大主要表格（`<table>`）：

### Table 0: 週課表矩陣（Timetable Grid）
用於解析每個時段的上課地點與節次：
1. **星期對應**：讀取 `tr[1]`（表頭列）的 `<td>` 文字，尋找「一」至「日」，建立欄位索引至星期（`Monday` ~ `Sunday`）的映射。
2. **節次對應**：從 `tr[2]` 開始逐列遍歷，每列第 0 欄（`cell[0]`）透過正則 `RegExp(r'第 (\S) 節')` 擷取節次代碼（`1`~`9`, `N`, `A`~`D`）。
3. **單元格課程**：遍歷各星期對應欄位，尋找 `<a>` 標籤：
   - 課程名稱：取第一個 `<a>.text.trim()`。
   - 教室：若 `<a>` 數量 $\ge 3$，最後一個 `<a>` 即為教室（例：`二教205(e)`），移除 `(e)` 標記。
4. **輸出**：建立以「課程名稱」為鍵的映射表 `Map<String, List<Slot>>`，每個 Slot 包含 `(day, period, classroom)`。

### Table 1: 選課清單明細（Course List Table）
包含課程的完整屬性，資料列為 `rows.sublist(2, rows.length - 1)`（排除表頭兩列與底部合計列）：
- `cells[0]`: **課號**（Course Offering Number，如 `347778`）。
- `cells[1]`: **課程名稱與代碼**，由其子標籤 `a[href]` 的 query parameter `code` 提取出 Course ID（如 `3603004`），文字為中文課名。
- `cells[2]`: **階段**（Phase，如 `1`、`2`）。
- `cells[3]`: **學分**（Credits，浮點數，如 `1.0`、`3.0`）。
- `cells[4]`: **時數**（Hours，整數，如 `2`、`3`）。
- `cells[5]`: **修別**（Type，如 `必`、`選`、`通`、`輔`）。
- `cells[6]`: **教師名單**，每個教師包含 `a[href]`，由 query `code` 取得 Teacher ID，文字為教師姓名。
- `cells[7]`: **班級名單**，包含班級 ID 與班級名稱。
- `cells[16]`: **選課狀態**（Status，如 `撤選`，正常則為 null）。
- `cells[17]`: **授課語言**（Language，如 `中文`、`英語`）。
- `cells[19]`: **備註**（Remarks）。
- **關聯排程**：以 `cells[1]` 的課名從 Table 0 查出的 `scheduleMap` 中掛載時間與教室清單。

---

## 6. NTUT 節次時間表標準對應

`tattoo/lib/utils/course_schedule.dart` 內建的官方節次時間定義：

| 節次代碼 | 節次名稱 | 開始時間 | 結束時間 |
| :---: | :---: | :---: | :---: |
| `1` | 第一節 | 08:10 | 09:00 |
| `2` | 第二節 | 09:10 | 10:00 |
| `3` | 第三節 | 10:10 | 11:00 |
| `4` | 第四節 | 11:10 | 12:00 |
| `N` | 中午 (N) | 12:10 | 13:00 |
| `5` | 第五節 | 13:10 | 14:00 |
| `6` | 第六節 | 14:10 | 15:00 |
| `7` | 第七節 | 15:10 | 16:00 |
| `8` | 第八節 | 16:10 | 17:00 |
| `9` | 第九節 | 17:10 | 18:00 |
| `A` | 第 A 節 | 18:30 | 19:20 |
| `B` | 第 B 節 | 19:20 | 20:10 |
| `C` | 第 C 節 | 20:20 | 21:10 |
| `D` | 第 D 節 | 21:10 | 22:00 |
