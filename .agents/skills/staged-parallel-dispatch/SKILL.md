---
name: staged-parallel-dispatch
description: 當接收複雜或大規模的使用者目標時，分析目標並解構成階段性有向無環圖 (DAG) 平行任務，建立階段閘門，並批次委派分發至多個 subagents 或背景 tasks 協同執行與聚合成果。
---

# 階段性平行任務分發與編排規範 (Staged Parallel Dispatch Skill)

本技能規範了主代理人（Orchestrator）在面對高複雜度、多模組、大規模或長時間執行的目標時，如何進行**目標解構、階段性拓撲排程 (DAG)、安全並行派發 (Fan-Out) 與結果聚合 (Fan-In)** 的完整工作流程。

---

## 1. 核心引導詞與工程準則 (Leading Words & Principles)

- **`Stage-Gate` (階段閘門)**：
  - 將整體目標拆解為依賴遞進的階段（Stage 1 → Stage 2 → Stage 3）。
  - **嚴格閘門機制**：前置階段未完全滿足驗收標準（Acceptance Criteria）前，嚴禁啟動後續階段任務。
- **`Fan-Out / Fan-In` (扇出並行與收斂聚合)**：
  - **Fan-Out**：在同一 Stage 內部，所有相互獨立的子任務必須在單一工具呼叫中一次性批次發布（如 `invoke_subagent` 傳入陣列），最大化並行處理效率。
  - **Fan-In**：各子任務完成後，主代理人負責收集各子任務回傳的產物、測試報告與摘要，彙整後進行整體評估。
- **`Workspace-Isolation` (工作區隔離)**：
  - 若多個 subagents 需要同時修改程式碼，必須指定 `Workspace: "branch"` 進行工作區隔離，或依循嚴格的模組目錄邊界指派，杜絕檔案寫入衝突（Race Conditions）。
- **`Reactive-Wakeup` (反應式喚醒，拒絕輪詢)**：
  - 當 subagents 或背景 tasks 啟動後，**立刻結束當前工具呼叫並停止動作**。
  - 系統會在任務完成或發送訊息時自動喚醒主代理人。**嚴禁使用迴圈、反覆 `status` 或 `sleep` 進行主動輪詢**。
- **`Right-Sized Model` (模型規格適配)**：
  - 資料檢索、單檔格式轉換、文檔搜尋：指派 `Model: "flash"` 或 `Model: "flash_lite"`。
  - 複雜架構重構、核心演算法設計、除錯修復：指派 `Model: "inherit"` 或 `Model: "pro"`。

---

## 2. 觸發時機 (Trigger Conditions)

符合以下任一條件時，主代理人應主動啟用此技能：

1. **多模組並行重構**：涉及多個彼此獨立的檔案、目錄或套件，可平行修改且互不干擾。
2. **多源廣泛調查**：需要同時搜尋多個獨立主題、技術文件、或審查多個子系統。
3. **異質管線協同**：需要結合背景長程任務（如大規模爬蟲、效能基準測試、Docker 建置）與 LLM 代理人（如分析程式碼、撰寫測試案例）。
4. **複雜垂直切片**：任務包含多層架構（資料庫結構、API 端點、前端 UI），需依序分階段分發。

---

## 3. 五步標準執行工作流 (Standard Workflow)

```text
[使用者目標輸入]
       │
       ▼ Step 1. 目標剖析與邊界定義 (Goal Analysis & Boundary Definition)
[梳理核心產物、明確驗收標準、排除模糊假設]
       │
       ▼ Step 2. 建立階段性 DAG 拓撲 (Staged DAG Formulation)
[切分 Stage 1..N，標記 Blocked By 關係，確保同 Stage 內零依賴]
       │
       ▼ Step 3. 資源與代理人角色配置 (Workload & Role Mapping)
[選擇 invoke_subagent / define_subagent / run_command，配置 Model 與 Workspace]
       │
       ▼ Step 4. 批次扇出分發與反應式等待 (Batch Fan-Out & Reactive Wait)
[單次呼叫分發同階所有任務 -> 結束當前回合等待自動喚醒]
       │
       ▼ Step 5. 階段閘門檢核與最終聚合 (Stage Gating & Final Fan-In)
[檢查子任務產出 -> 通過閘門驗證 -> 推進下一階段或交付最終報告]
```

### Step 1: 目標剖析與邊界定義 (Goal Analysis)
- 提取「最終交付物」（如：通過測試的 PR、結構化研究報告、重構完成的目錄）。
- 設定**客觀完成條件（Completion Criteria）**：例如「`cargo test` 全綠」、「所有指定端點產出測試檔」、「符合 ui-rules.md 規範」。
- 識別不可跨越的限制（如：不可修改共用 schema、保持向下相容性）。

### Step 2: 建立階段性 DAG 拓撲 (Staged DAG Formulation)
將工作拆分為階段矩陣。以 Markdown 表格明確展示相依性，並可附帶 Mermaid 流程圖供使用者檢閱：

| Stage | Task ID | 任務名稱 | 依賴前置 (Blocked by) | 執行載體 (Subagent / Task) | 目標檔案/範疇 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Stage 1** | T1.1 | API 規格探測與型別定義 | 無 (立即開始) | Subagent (flash) | `src/api/models.rs` |
| **Stage 1** | T1.2 | 本地快取機制規劃 | 無 (立即開始) | Subagent (flash) | `src/db/cache.rs` |
| **Stage 2** | T2.1 | API 客戶端實作 | T1.1 | Subagent (inherit) | `src/api/client.rs` |
| **Stage 2** | T2.2 | 資料庫查詢層實作 | T1.2 | Subagent (inherit) | `src/db/queries.rs` |
| **Stage 3** | T3.1 | UI 元件整合與測試驗證 | T2.1, T2.2 | Subagent (inherit) | `src/ui/` |

> [!IMPORTANT]
> **同一個 Stage 內的 Tasks 必須保證彼此互不依賴，且檔案修改範圍嚴格不重疊。**

### Step 3: 資源與載體配置 (Workload Mapping)

1. **需要程式碼寫入/推理決策**：
   - 使用 `invoke_subagent`。
   - 若會修改到共享程式碼或需要獨立實驗：設置 `Workspace: "branch"`。
   - 若任務單純（如單一函式重構、特定檔案測試）：設置 `Workspace: "inherit"`，但需限制每個 subagent 各自指派唯一的檔案列表。
2. **需要大量網路探測或自動化腳本**：
   - 遵循 `batch-script-first`，撰寫單一 Python 腳本並以 `run_command`（設置足夠的 `WaitMsBeforeAsync`）投入背景執行。
3. **需要特製工具組或嚴格系統提示詞**：
   - 先透過 `define_subagent` 註冊新型態，再使用 `invoke_subagent` 調用。

### Step 4: 批次扇出分發與反應式等待 (Batch Fan-Out & Reactive Wait)

- **單次工具呼叫原則**：將同一個 Stage 內的所有 subagents 包裝於單一 `invoke_subagent` 陣列中發出，切勿分成多次工具呼叫。
- **派發指令清單標準化**：
  每個 Subagent 的 Prompt 必須包含四要素：
  1. **Role Context**：明確賦予的角色與專業領域。
  2. **Strict Scope**：明確限定可讀寫的檔案路徑，禁止越界編輯。
  3. **Actionable Steps**：具體步驟與操作方式。
  4. **Done Condition**：驗收條件（如特定測試通過、輸出指定 JSON 結構）。
- **呼叫後立即靜默**：發出工具調用後，**不要呼叫多餘工具，停止產生動作**。等待系統通知喚醒。

### Step 5: 階段閘門檢核與最終聚合 (Stage Gating & Fan-In)

- 當收到子任務或 background task 完成通知：
  1. **驗證產出**：檢查產物是否存在、內容是否完整、單元測試是否通過。
  2. **異常處理**：若某個子任務報錯或未達標，評估是「單獨重試該任務」還是「指派微調任務修復」，切勿盲目推展至下一 Stage。
  3. **閘門放行**：當 Stage 內所有子任務均驗收通過，解鎖下一 Stage 並重複 Step 4。
  4. **總結報告**：全階段完成後，聚合產出結構化清單、修改檔案摘要與測試結果，呈現給使用者。

---

## 4. 實戰工具調用範本 (Practical Invocation Templates)

### 範本 A：單次批次派發多個獨立子代理人 (`invoke_subagent`)

當處於 Stage 1，需同時由多個 subagents 分頭研究或修改獨立模組：

```json
{
  "Subagents": [
    {
      "TypeName": "self",
      "Role": "API Client Implementer",
      "Model": "inherit",
      "Workspace": "inherit",
      "Prompt": "專注於 src/api/client.rs 的實作。\n- 目標：實作 FetchCourses 與 FetchGrades 函式。\n- 約束：只能修改 src/api/client.rs，不要更動其他目錄。\n- 完成標準：完成後使用 cargo check 驗證編譯通過，並回報結果。"
    },
    {
      "TypeName": "self",
      "Role": "Database Schema Migrator",
      "Model": "inherit",
      "Workspace": "inherit",
      "Prompt": "專注於 src/db/schema.rs 的更新。\n- 目標：增加 grades 與 schedules 資料表欄位定義與相應的 serde 衍生標註。\n- 約束：只能修改 src/db/schema.rs 與其單元測試。\n- 完成標準：執行 cargo test --lib db::schema 通過。"
    },
    {
      "TypeName": "research",
      "Role": "UI Layout Researcher",
      "Model": "flash",
      "Workspace": "inherit",
      "Prompt": "調查 ratatui 最新版本的 Table 與 Tabs 元件的最佳實踐寫法。\n- 目標：彙整 3 個最簡潔的高對比樣式範例。\n- 完成標準：輸出 200 字以內的 Markdown 程式碼範例摘要。"
    }
  ]
}
```

### 範本 B：動態定義特化 Subagent (`define_subagent`)

若需要限定只具備唯讀權限、或需要特殊 System Prompt 的審查型代理人：

```json
{
  "name": "strict-code-reviewer",
  "description": "專業程式碼品質與架構審查員，不具備寫入權限，專門提供精確的改進建議。",
  "enable_write_tools": false,
  "enable_subagent_tools": false,
  "enable_mcp_tools": false,
  "system_prompt": "你是一位頂尖的 Rust 架構審查專家。你只負責審查傳入檔案的架構模組化、高對比 UI 設計原則（依據 AGENTS.md 避開 Color::DarkGray）、以及單元測試覆蓋率。請直指問題並附帶行號。"
}
```

### 範本 C：背景非同步任務結合 (`run_command` + 批次腳本)

若有需要跑 2 分鐘以上的耗時建置或測試作業：

```json
{
  "CommandLine": "cargo test --all-targets -- --nocapture",
  "Cwd": "/home/purplesheep/Projects/ntut_tui",
  "WaitMsBeforeAsync": 2000,
  "RunPersistent": false
}
```
*提示：設定合適的 `WaitMsBeforeAsync`，若指令超時會自動轉入背景執行，並於完成時以訊息回呼主代理人。*

---

## 5. 防錯守則與常見反模式 (Guardrails & Anti-Patterns)

| 違規反模式 (嚴格禁止) | 正確做法 | 原因與機制 |
| :--- | :--- | :--- |
| **反覆輪詢 (Busy-Wait Polling)**<br>啟動 subagent 後連續呼叫 `manage_subagents(Action='list')` 或 `sleep` | 啟動任務後立刻**結束該回合 (Stop Calling Tools)**，等待系統自動通知 | 系統具備 Reactive Wakeup 機制，輪詢浪費 Context 且徒增延遲與費用。 |
| **檔案並行衝突 (Write Conflict)**<br>讓兩個 subagent 在同一工作區同時編輯同一檔案 | 依賴切分檔案範疇；若必須更動同一模組，改用 `Workspace: "branch"` 或排入前後不同 Stage | 避免平行覆蓋或 git merge 衝突導致程式碼遺失。 |
| **階段未清即行 (Bypassing Stage Gates)**<br>在 Stage 1 尚未通過編譯測試時就啟動 Stage 2 | Stage 1 驗證全數通過後才發布 Stage 2 | 防止錯誤層層疊加，導致排錯成本指數上升。 |
| **大任務一鍋端 (Monolithic Prompting)**<br>給 subagent 一個「重構整個系統」的龐大指令 | 垂直切片成單次上下文（Single Context Window）可解決的具體任務 | 降低模型幻覺，確保單一任務產出高度精確與可被測試。 |
| **大砲打小鳥 (Model Misallocation)**<br>用 `pro` 模型去做單純字串搜尋或目錄清點 | 探索與輕量分析使用 `flash`，核心複雜邏輯使用 `inherit`/`pro` | 節省推論時間與 Token 預算，大幅加快整體管線執行速度。 |
