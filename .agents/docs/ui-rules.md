# UI/UX Design Rules

This reference dictates the visual layout and interaction flow for `ntut_tui`. Follow these constraints when building or modifying any Ratatui `SubModel`.

## Offline-First Flow
- **Default Boot**: Start directly in a data view (Schedule or Grades) populated by `LocalCache`. Do not force a login screen at startup.
- **Modal Login**: Trigger login only when fetching data (pressing `u`) without valid credentials. Render this as a minimalist, centered modal layered over the current view, never as a full-screen replacement.

## Layout & Navigation
- **Top Header**: Left-align the tab navigation (`[ Schedule | Grades ]`). Right-align a cache freshness indicator (`Last updated: YYYY-MM-DD HH:MM`). Switch tabs using `Tab`.
- **Split Footer**: Reserve the bottom line for status and hints. Left-align system status (`Status: Ready`). Right-align explicit keybindings (`[Tab] Switch  [u] Update  [q] Quit`).

## Data Rendering (Pragmatic & Premium)
- **Schedule List**: Render cleanly. Grouping by day is recommended, but you may use well-designed Ratatui block borders or list highlights if it enhances readability and premium feel without becoming cluttered.
- **Grades Table**: Render as a Ratatui `Table`. You may use borders, headers, and moderate padding to create a structured, high-quality look. Preserve the API's native chronological ordering. Colorize scores semantically (green for pass, red for fail).

## Completion Criteria
- The layout runs entirely from `LocalCache` at startup.
- The design is high-quality ("有質感") and intuitive without being over-designed.
