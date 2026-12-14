# ntut_tui Agent Guidelines

## 1. Leading Words
- **`UA-Bypass`**: Spoof a Mobile App User-Agent (`"Direk ios App"`) to bypass the NTUT portal's web CAPTCHA.
- **`SubModel`**: A self-contained Ratatui UI component managed and wired by [`src/ui/app/mod.rs`](src/ui/app/mod.rs).
- **`LocalCache`**: The SQLite-backed local cache ([`src/db/`](src/db/), [`src/ui/app/cache.rs`](src/ui/app/cache.rs), with legacy `cache.json` migration). Read from `LocalCache` by default; fetch network updates only upon explicit user request.

## 2. Guardrails & Completion Criteria
- **Codebase Map First**: Before exploring or broadly searching the repository in a new conversation, read [`.agents/docs/codebase-navigation.md`](.agents/docs/codebase-navigation.md) to locate modules, files, DB tables, and async flows.
- **Real-Time Codebase Map Sync (Mandatory)**: Whenever you add, rename, split, move, or delete any source file, module, UI tab/`SubModel`, API client/parser endpoint, SQLite table/DB module, global keybinding, or `Message` variant, you MUST update [`.agents/docs/codebase-navigation.md`](.agents/docs/codebase-navigation.md) in the same task before completing work. Keep entries concise and strictly matched to actual paths under `src/`.
- **Pragmatic Design**: Keep Ratatui styling clean and intuitive ("不要過度設計"). Use high-contrast colors (avoid `Color::DarkGray`).
- **File Length & Modularity**: Keep files modular and concise ("檔案不要太長", avoid monolithic files >500-600 lines). Decouple large UI SubModels or components into submodule directories (e.g. `mod.rs`, `render.rs`, `tests/` like `schedule/`).
- **Done Condition**: The task is done when `cargo build` and `cargo test` pass, and [`.agents/docs/codebase-navigation.md`](.agents/docs/codebase-navigation.md) reflects any structural or feature changes made.

## 3. Context Pointers
- **Navigating features and pages (Live Single Source of Truth)**: `.agents/docs/codebase-navigation.md`
- **Adding a new UI view/tab**: `.agents/skills/add-submodel/SKILL.md`
- **Decoupling a large UI file**: `.agents/skills/refactor-to-submodel/SKILL.md`
- **Modifying the UI or rendering data**: `.agents/docs/ui-rules.md`
- **Fetching a new NTUT portal endpoint**: `.agents/skills/scrape-endpoint/SKILL.md`
- **Reading long web pages or tables**: `.agents/skills/read-long-web/SKILL.md`
- **Orchestrating staged parallel tasks**: `.agents/skills/staged-parallel-dispatch/SKILL.md`
