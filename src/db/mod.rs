#![allow(dead_code)]
#![allow(unused_imports)]

use std::path::{Path, PathBuf};
use anyhow::Result;
use rusqlite::Connection;

pub mod courses;
pub mod grades;
pub mod meta;
pub mod ranks;
pub mod schema;

#[cfg(test)]
mod tests;

pub use courses::*;
pub use grades::*;
pub use meta::*;
pub use ranks::*;
pub use schema::*;

/// Returns the default SQLite database path according to OS standard directories.
pub fn default_db_path() -> PathBuf {
    let dir = dirs::data_local_dir()
        .map(|p| p.join("ntut_tui"))
        .unwrap_or_else(|| PathBuf::from("."));
    dir.join("ntut.db")
}

/// Initializes a database connection at the given path, enabling WAL mode,
/// foreign key constraints, and applying all required schema tables.
pub fn init(path: &Path) -> Result<Connection> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            std::fs::create_dir_all(parent)?;
        }
    }

    let conn = Connection::open(path)?;
    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;",
    )?;
    schema::create_tables(&conn)?;
    Ok(conn)
}

/// Initializes a database connection using the default database path.
pub fn init_default() -> Result<Connection> {
    init(&default_db_path())
}
