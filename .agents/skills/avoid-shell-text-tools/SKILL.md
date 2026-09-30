---
name: avoid-shell-text-tools
description: Use native file modification tools instead of shell text tools when creating, writing, or modifying files.
---

# Native Writing Tools Priority

Use native API tools exclusively when **creating, writing, or modifying** files.

## Writing Tool Mapping
- **Create / Overwrite files**: Use `write_to_file`. (Avoid `cat << 'EOF'`, `echo >`, etc., to eliminate quoting and escaping bugs).
- **Edit existing files**: Use `replace_file_content`. (Avoid `sed`, `awk`, or perl one-liners for code modifications).

## Reading & Inspection (Unrestricted)
This rule does **not** restrict reading, searching, or inspecting files and directories:
- Reading files via `view_file` or shell tools (`cat`, `head`, `tail`) is permitted.
- Searching and exploring via shell tools (`grep`, `rg`, `find`, `ls`) or analysis scripts is permitted.

## Rationale
Shell-based text generation and in-place editing tools fail predictably on complex escape characters, quotes, and multi-line syntax. Native file-writing APIs provide safe I/O transport, exact line targeting, and avoid shell expansion traps.

## Completion Criteria
Verify that all file creation, overwriting, and modifications are performed using native file tools (`write_to_file`, `replace_file_content`) rather than shell text-modification commands.
