---
name: read-long-web
description: 當面對長篇網頁、龐大 HTML、API 文件或多欄位網頁表格時，強制使用 Python 腳本進行自動編碼偵測、DOM 去噪清洗、結構化萃取與分頁閱讀，杜絕終端碎步命令與 context 膨脹。
---

# 長網站讀取與結構化解析技能 (Read Long Web Skill)

當需要讀取長篇網頁、爬取複雜的入口網站（如校務系統、選課目錄、歷年課程或長篇技術文件）時，**嚴禁**使用 `curl | grep` 進行碎步盲猜，也**嚴禁**將數萬字的原始 HTML 整篇倒進 LLM context 造成截斷或注意力發散。

本技能規範採用「**Python 整合腳本先行**」的工作流：透過具備自動編碼識別（UTF-8 / Big5）、Cookie 管理、WAF/UA-Bypass 標頭、DOM 雜訊過濾與表格 Markdown 化的 Python 腳本，直接將目標網頁萃取為清晰精煉的結構化資料後再行閱讀。

---

## 1. 核心流程與工程原則

1. **零碎指令禁止 (No Fragmented Probing)**：
   - 嚴禁反覆在終端執行 `curl -s ... | grep -A 50`。
   - 凡涉及登入 Cookie、POST 表單、編碼轉換（如 Big5/CP950）、表格萃取，一律以單一 Python 腳本一次性執行到底。
2. **自動降噪 (Noise Elimination)**：
   - 自動剔除 `<script>`、`<style>`、`<nav>`、`<footer>`、`<noscript>` 與 CSS 樣式，只保留核心文章、層級標題與表格。
3. **表格結構化 (Table-to-Markdown)**：
   - 網頁表格（如課程清單、成績單、價目表）自動對齊轉為 Markdown Table，避免 HTML 標籤浪費 token。
4. **內建防禦繞過 (UA & WAF Bypass)**：
   - 對於 NTUT 系統，請求必須帶上 `User-Agent: Direk ios App` 繞過 CAPTCHA。
   - 對於具備 Session/Cookie 的表單系統（如 F5 WAF、`JSESSIONID`），使用 `http.cookiejar.CookieJar` 維護連線上下文。

---

## 2. 隨附工具與使用方式

本專案於 `.agents/skills/read-long-web/scripts/read_web.py` 提供零外部依賴（標準庫）之快速解析工具：

### 快速執行指令

```bash
# 1. 讀取長網頁並自動轉為乾淨文字（預設最多顯示 300 行）
python3 .agents/skills/read-long-web/scripts/read_web.py "https://example.com/long-page"

# 2. 僅萃取網頁中的所有表格為 Markdown（適合課程、成績、時程表）
python3 .agents/skills/read-long-web/scripts/read_web.py "https://example.com/page" --tables-only

# 3. 搜尋包含特定關鍵字的內容（不分大小寫）
python3 .agents/skills/read-long-web/scripts/read_web.py "https://example.com/page" -g "微算機"

# 4. 指定 User-Agent 偽裝（例如 NTUT 的 UA-Bypass）
python3 .agents/skills/read-long-web/scripts/read_web.py "https://aps.ntut.edu.tw/..." --ua "Direk ios App"

# 5. 解析本機 dump 下來的巨大 HTML 檔案並存成乾淨文字檔
python3 .agents/skills/read-long-web/scripts/read_web.py "scratch/huge.html" --tables-only -o "scratch/clean.md"
```

---

## 3. 自定義抓取腳本模板（複雜表單與查詢）

當網頁需要先造訪入口建立 Cookie Session，再發送 POST/GET 查詢（如校務系統查詢）時，在 `scratch/` 建立專屬 Python 腳本：

```python
#!/usr/bin/env python3
import urllib.request
import urllib.parse
import http.cookiejar
import ssl
from bs4 import BeautifulSoup  # 若環境有安裝，或使用標準庫 html.parser

# 1. 建立 Cookie 與 SSL 上下文
cj = http.cookiejar.CookieJar()
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

opener = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cj),
    urllib.request.HTTPSHandler(context=ctx)
)

UA = "Direk ios App"  # 或現代瀏覽器 User-Agent

# 2. 先行訪問前置頁取得 Session Cookie (必要時)
init_req = urllib.request.Request(
    "https://example.com/form_page.jsp",
    headers={"User-Agent": UA}
)
opener.open(init_req)

# 3. 發送正式查詢請求 (POST 或 GET)
params = {
    "year": "113",
    "sem": "2",
    "cname": "微積分"
}
# 注意編碼：部分老舊系統使用 Big5，多數使用 UTF-8
data = urllib.parse.urlencode(params).encode("utf-8")

query_req = urllib.request.Request(
    "https://example.com/query.jsp",
    data=data,
    headers={
        "User-Agent": UA,
        "Referer": "https://example.com/form_page.jsp",
        "Content-Type": "application/x-www-form-urlencoded"
    }
)

with opener.open(query_req) as resp:
    raw = resp.read()
    # 自動嘗試解碼
    for enc in ("utf-8", "big5", "cp950"):
        try:
            html = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue

# 4. 結構化萃取目標欄位
# 解析目標 table / div，過濾無效 tag，印出或寫入 markdown/json
```

---

## 4. 完成判準 (Done Condition)

1. **資訊無截斷**：LLM 取得的是去噪過後的 Markdown 摘要或純表格資料，避免觸發工具輸出長度上限（46KB）。
2. **零多餘雜訊**：不向 context 輸送原始 CSS、JS、base64 圖片或樣板式導航標籤。
3. **無碎步詢問**：在一個腳本生命週期內直接將結果抓取、清洗並存檔或印出。
