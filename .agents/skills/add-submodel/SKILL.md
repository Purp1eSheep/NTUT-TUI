---
name: add-submodel
description: Guide for agents on how to add a new Ratatui SubModel to the ntut_tui project.
---

# Adding a New SubModel

This skill defines the process for adding a new UI view (SubModel) to the main Ratatui application in `ntut_tui`.

## Architecture Rules
- `ntut_tui` uses a flat component-based model within `src/ui/app.rs`. 
- Each distinct view (e.g., schedule, grades) is represented by a `state` constant and its corresponding data fields inside the main `Model` struct.

## Implementation Steps

1. **Define State**: Add a new `state` constant in `src/ui/app.rs` (e.g., `stateNewFeature`).
2. **Extend Model**: Add any necessary data fields to the `Model` struct to hold the state for this SubModel.
3. **Handle Navigation**: Update the `tab` key handler in the `Update` method to include the new state in the rotation.
4. **Update Shortcuts**: If the view requires fetching data, update the `r` and `u` shortcut handlers to dispatch the necessary fetch commands.
5. **Render View**: Update the `View` method to render the tab in the header and the content in the body switch statement.

## Completion Criteria
- The code must compile (`cargo check`).
- The new SubModel MUST be reachable via the `tab` key in the TUI navigation.
