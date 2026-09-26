# NTUT 校園行事曆（Calendar）抓取與處理機制深度研究報告

本報告深入調研 `/home/purplesheep/Projects/ntut_tui/tattoo` 專案中的原始碼，剖析北科大「校園行事曆（Calendar）」的抓取、認證、時區處理與資料庫快取機制。

---

## 一、 相關檔案位置與代碼參考

| 分層 | 檔案路徑 | 行號 | 職責說明 |
| :--- | :--- | :--- | :--- |
| **Service 介面與 DTO** | `tattoo/lib/services/portal/portal_service.dart` | L27-L63<br>L205-L214 | 定義 `CalendarEventDto` 記錄型別與 `getCalendar` 介面。 |
| **Service 實作** | `tattoo/lib/services/portal/ntut_portal_service.dart` | L44-L52<br>L258-L319 | 設定 Portal Dio（BaseUrl, UA-Bypass Headers）及發送 `calModeApp.do` 請求與解析、過濾假日時區轉換。 |
| **Service Mock** | `tattoo/lib/services/portal/mock_portal_service.dart` | L55-L103 | Demo 模式下的模擬日曆資料。 |
| **Repository 層** | `tattoo/lib/repositories/calendar_repository.dart` | L9-L17<br>L56-L125<br>L132-L191<br>L199-L252 | 計算學期抓取滑動窗口（Window）、過期判斷（TTL=1天）、與 DB 同步（Delete + Insert 交易寫入）。 |
| **Database Schema** | `tattoo/lib/database/schema.dart` | L102-L103<br>L845-L875 | `Users.calendarFetchedAt`（快取時間戳記）與 `CalendarEvents` 資料表欄位。 |
| **UI Provider / 轉接** | `tattoo/lib/screens/main/calendar/calendar_providers.dart` | L6-L20<br>L22-L56 | `displayEndDate` 全天事件跨日修正，以及依日期做 Bucket 分組提供月曆元件。 |
| **UI 畫面** | `tattoo/lib/screens/main/calendar/calendar_screen.dart` | L19-L24<br>L101-L168 | 月曆 View（TableCalendar）與當日事件列表。 |

---

## 二、 目標 URL、Endpoint 與 HTTP Method

- **Base URL**: `https://app.ntut.edu.tw/`
- **Endpoint**: `calModeApp.do`
- **完整 URL**: `https://app.ntut.edu.tw/calModeApp.do`
- **HTTP Method**: `GET`

---

## 三、 請求參數與標頭（Headers）

### 1. Query Parameters
| 參數名稱 | 型態 | 格式範例 | 說明 |
| :--- | :--- | :--- | :--- |
| `startDate` | string | `2025/08/01` | 開始日期，格式固定為 `yyyy/MM/dd` |
| `endDate` | string | `2026/02/01` | 結束日期，格式固定為 `yyyy/MM/dd` |

### 2. Request Headers
| Header 名稱 | 值 | 說明 |
| :--- | :--- | :--- |
| `User-Agent` | `Direk ios App` | **UA-Bypass**，模擬北科官方 iOS App，免除 Captcha 與防爬機制 |
| `Connection` | `close` | 避免 keep-alive 連線重用（北科伺服器容易斷線導致 stale connection 錯誤） |
| `Cookie` | Session Cookie (如 `JSESSIONID`) | 入口網站登入後的 Cookie 憑證 |

---

## 四、 認證與登入需求

- **需要登入認證！**
- **實測驗證**：若未帶登入 Session Cookie 發送 GET 請求，伺服器會回傳 JSON 錯誤：
  ```json
  {
    "success": false,
    "returnMsg": "SESSION_TIMEOUT",
    "extraInfo": null
  }
  ```
- **憑證取得方式**：
  1. 向 `POST https://app.ntut.edu.tw/login.do` 提交 Form（`muid`, `mpassword`, `thetime`）。
  2. 登入成功後，由伺服器派發 Cookie（儲存在 client 的 CookieJar）。
  3. **重要優勢**：行事曆屬於入口網站主機端點（`app.ntut.edu.tw`），**不需要**再跑教務課程系統或 iSchool+ 的 SSO OAuth 轉跳，直接使用 Portal 的 Session Cookie 即可存取！

---

## 五、 回傳資料格式與解析規則

### 1. 回傳格式
伺服器回傳一組 **JSON Array**（`List<Map<String, dynamic>>`）。

### 2. 欄位定義對照表
| 原始 JSON 欄位 | 型態 | DTO / DB 對應 | 意義與說明 |
| :--- | :--- | :--- | :--- |
| `id` | `int?` | `portalId` | 行事曆活動 ID（可為 null） |
| `calStart` | `int` | `start` | Unix Epoch 毫秒時間戳記（例如 `1753977600000`） |
| `calEnd` | `int` | `end` | Unix Epoch 毫秒時間戳記（例如 `1754064000000`） |
| `allDay` | `string` | `allDay` (`bool`) | 字串 `"1"` 代表全天事件，`"0"` 代表指定時間段 |
| `isHoliday` | `string` | (過濾條件) | 字串 `"1"` 代表週末/放假標記 |
| `calTitle` | `string?` | `title` | 活動標題（如 `"114學年度第1學期開始"`） |
| `calPlace` | `string?` | `place` | 活動地點（常為空字串或 null） |
| `calContent` | `string?` | `content` | 詳細說明/內容（常為空字串或 null） |
| `ownerName` | `string?` | `ownerName` | 擁有者（通常為 `"學校行事曆"`） |
| `creatorName`| `string?` | `creatorName` | 建立單位（如 `"教務處"`、`"學務處"`） |

### 3. 核心處理與業務邏輯規則
1. **過濾假日標記 (`isHoliday == '1'`)**：
   - 北科日曆會把一般週末標註為 holiday，Tattoo 採用 `where((e) => e['isHoliday'] != '1')` 過濾，只保留行事曆活動。
2. **過濾無 ID 事件**：
   - 部分 portal 事件 `id` 為 null，需過濾掉保證以唯一 `portalId` 進行 deduplication。
3. **時區處理（Taipei Time）**：
   - 伺服器回傳的 epoch ms 為 UTC+8。為避免在非台灣時區的設備產生日期位移，需先將 epoch ms 加上 8 小時轉換為本地日期時間。
4. **全天事件結束時間修正 (`displayEndDate`)**：
   - 北科系統對「全天事件」的 `calEnd` 會設定為隔天凌晨 00:00:00（半開區間 `[start, end)`）。若直接拿 `calEnd` 當作活動截止日，8/1 一整天的活動會被誤算為 8/1~8/2。
   - 處理方式：全天事件且 `end > start` 時，顯示與分組時間取 `end - 1毫秒`（或 `end - 1秒`）。

---

## 六、 ntut_tui 實作指南與 Rust 範例

### 1. 資料結構（Rust Serde Model）
```rust
use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct RawCalendarEvent {
    pub id: Option<i64>,
    #[serde(rename = "calStart")]
    pub cal_start: i64,
    #[serde(rename = "calEnd")]
    pub cal_end: i64,
    #[serde(rename = "allDay")]
    pub all_day: Option<String>,
    #[serde(rename = "isHoliday")]
    pub is_holiday: Option<String>,
    #[serde(rename = "calTitle")]
    pub cal_title: Option<String>,
    #[serde(rename = "calPlace")]
    pub cal_place: Option<String>,
    #[serde(rename = "calContent")]
    pub cal_content: Option<String>,
    #[serde(rename = "ownerName")]
    pub owner_name: Option<String>,
    #[serde(rename = "creatorName")]
    pub creator_name: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CalendarEvent {
    pub id: i64,
    pub title: String,
    pub start: chrono::NaiveDateTime,
    pub end: chrono::NaiveDateTime,
    pub all_day: bool,
    pub place: Option<String>,
    pub content: Option<String>,
    pub creator_name: Option<String>,
}
```

### 2. Client 請求實作（`src/api/client.rs`）
```rust
use chrono::{FixedOffset, NaiveDate};

impl Client {
    pub async fn fetch_calendar(
        &self,
        start_date: NaiveDate,
        end_date: NaiveDate,
    ) -> Result<Vec<CalendarEvent>> {
        let url = "https://app.ntut.edu.tw/calModeApp.do";
        let taipei_offset = FixedOffset::east_opt(8 * 3600).unwrap();

        let res = self
            .http_client
            .get(url)
            .query(&[
                ("startDate", start_date.format("%Y/%m/%d").to_string()),
                ("endDate", end_date.format("%Y/%m/%d").to_string()),
            ])
            .header("Connection", "close")
            .send()
            .await?;

        let raw_events: Vec<RawCalendarEvent> = res.json().await?;

        let events = raw_events
            .into_iter()
            .filter(|e| e.is_holiday.as_deref() != Some("1"))
            .filter_map(|e| {
                let id = e.id?;
                let start_utc = chrono::DateTime::from_timestamp_millis(e.cal_start)?;
                let end_utc = chrono::DateTime::from_timestamp_millis(e.cal_end)?;
                let start_taipei = start_utc.with_timezone(&taipei_offset).naive_local();
                let end_taipei = end_utc.with_timezone(&taipei_offset).naive_local();

                let all_day = e.all_day.as_deref() == Some("1");
                let title = e.cal_title.unwrap_or_default().trim().to_string();
                if title.is_empty() {
                    return None;
                }

                Some(CalendarEvent {
                    id,
                    title,
                    start: start_taipei,
                    end: end_taipei,
                    all_day,
                    place: e.cal_place.filter(|s| !s.trim().is_empty()),
                    content: e.cal_content.filter(|s| !s.trim().is_empty()),
                    creator_name: e.creator_name.filter(|s| !s.trim().is_empty()),
                })
            })
            .collect();

        Ok(events)
    }
}
```
