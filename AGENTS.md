# ntut_tui Agent Guidelines

## 1. Leading Words
- **`UA-Bypass`**: Spoof a Mobile App User-Agent to bypass the NTUT portal's web CAPTCHA.
- **`SubModel`**: A self-contained Ratatui UI component managed and wired by the main `app.rs`.
- **`LocalCache`**: The local JSON data cache. Read from `LocalCache` by default. Fetch network updates only upon explicit user request.

## 2. Guardrails & Completion Criteria
- **Pragmatic Design**: Keep Ratatui styling clean and intuitive ("不要過度設計"). Use high-contrast colors (avoid `Color::DarkGray`).
- **File Length & Modularity**: Keep files modular and concise ("檔案不要太長", avoid monolithic files >500-600 lines). Decouple large UI SubModels or components into submodule directories (e.g. `mod.rs`, `render.rs`, `tests.rs` like `schedule/`).
- **Done Condition**: The task is done when `cargo build` and `cargo test` pass.

## 3. Context Pointers
- **Adding a new UI view/tab**: `.agents/skills/add-submodel/SKILL.md`
- **Decoupling a large UI file**: `.agents/skills/refactor-to-submodel/SKILL.md`
- **Modifying the UI or rendering data**: `.agents/docs/ui-rules.md`
- **Fetching a new NTUT portal endpoint**: `.agents/skills/scrape-endpoint/SKILL.md`
- **Reading long web pages or tables**: `.agents/skills/read-long-web/SKILL.md`
- **Orchestrating staged parallel tasks**: `.agents/skills/staged-parallel-dispatch/SKILL.md`
- **Navigating features and pages**: `.agents/docs/codebase-navigation.md`

