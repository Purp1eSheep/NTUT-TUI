---
name: refactor-to-submodel
description: Guide for agents on how to decouple and refactor a large monolithic UI file into independent SubModels in Ratatui.
---

# Refactor to SubModel

When a UI file (like `app.rs`) becomes too large or when explicitly requested to decouple a feature, use this skill to extract the feature into an independent `SubModel`. 

This project uses the `SubModel` trait defined in `src/ui/submodel.rs` to manage decoupled UI components.

## Prerequisites
Ensure you understand the `SubModel` trait:
```rust
pub trait SubModel {
    fn update(&mut self, key: KeyEvent);
    fn draw(&mut self, f: &mut Frame, area: ratatui::layout::Rect);
}
```

## Step-by-Step Refactoring Guide

### 1. Identify Cohesive Logic
- Find the specific feature to extract (e.g., Schedule, Grades, Settings).
- Identify all state fields inside the main `App` struct that belong exclusively to this feature (e.g., cursors, scroll offsets).
- Locate the keyboard event handling for this feature inside the main `update` or event loop.
- Locate the rendering code for this feature inside the main `draw` method.

### 2. Create or Update the SubModel Struct
- Create a new file for the feature (e.g., `src/ui/my_feature.rs`) if it doesn't exist.
- Define a struct that encapsulates the identified state fields.
- (If applicable) Pass a reference to the global `LocalCache` or required data during the `draw` method, or store cloned data inside the SubModel if designed that way.

### 3. Implement the `SubModel` Trait
- Impl `SubModel` for your new struct.
- Move the specific keyboard event handling logic into `fn update(&mut self, key: KeyEvent)`.
- Move the specific rendering code into `fn draw(&mut self, f: &mut Frame, area: Rect)`.

### 4. Update the Main Application (`app.rs`)
- Remove the extracted fields from the `App` struct.
- Add an instance of the new `SubModel` to the `App` struct (e.g., `my_feature: MyFeatureModel`).
- In the main event loop, delegate the event to the SubModel when its corresponding view is active: `self.my_feature.update(key);`
- In the main rendering function, delegate to the SubModel's draw method: `self.my_feature.draw(f, area);`

### 5. Completion Criteria
- The original large file should be significantly reduced in size.
- The code MUST compile cleanly (`cargo check`).
- The tests MUST pass (`cargo test`).
- The UI behavior MUST remain identical to before the refactoring.
