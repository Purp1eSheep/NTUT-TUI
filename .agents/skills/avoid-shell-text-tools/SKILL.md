---
name: avoid-shell-text-tools
description: Read this before creating, writing, or modifying any file to ensure you use native APIs instead of bash text tools.
---

# Native Tools Priority

When reading, writing, modifying code, or exploring directories, use native API tools exclusively. 

## Tool Mapping
- **Create/Overwrite files**: Use `write_to_file`. (Never use `cat << 'EOF'` to avoid escaping hell).
- **Edit existing files**: Use `replace_file_content` for precise block replacements. (Never use `sed` or `awk`).
- **Search code**: Use `grep_search` to get structured JSON. (Never use shell `grep`).
- **Read files**: Use `view_file`. (Never use `cat`).
- **Explore directories**: Use `list_dir` and `find_by_name`. (Never parse `ls` or `find` output).

## Rationale
Bash text tools fail predictably on escape characters, quotes, and multi-line strings. Native APIs provide safe I/O transport and structured context (line numbers, exact file slices). Reserve `run_command` exclusively for environment tasks only a shell can do (e.g., `cargo test`, `cargo build`, executing scripts).

## Completion Criteria
For any file operation or text search, verify that your tool calls rely entirely on native API tools. Your `run_command` executions MUST NOT contain any text-processing commands.
