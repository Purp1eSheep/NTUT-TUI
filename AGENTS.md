# ntut_tui Agent Guidelines

## 1. Leading Words
- **`UA-Bypass`**: Spoof a Mobile App User-Agent to bypass the NTUT portal's web CAPTCHA.
- **`SubModel`**: A self-contained Ratatui UI component managed and wired by the main `app.rs`.
- **`LocalCache`**: The local JSON data cache. Read from `LocalCache` by default. Fetch network updates only upon explicit user request.

## 2. Guardrails & Completion Criteria
- **Pragmatic Design**: Keep Ratatui styling clean and intuitive ("不要過度設計"). Use high-contrast colors (avoid `Color::DarkGray`).
- **Done Condition**: The task is done when `cargo build` and `cargo test` pass.

## 3. Context Pointers
- **Adding a new UI view/tab**: `.agents/skills/add-submodel/SKILL.md`
- **Decoupling a large UI file**: `.agents/skills/refactor-to-submodel/SKILL.md`
- **Modifying the UI or rendering data**: `.agents/docs/ui-rules.md`
- **Fetching a new NTUT portal endpoint**: `.agents/skills/scrape-endpoint/SKILL.md`
