use anyhow::Result;
use rusqlite::Connection;
use std::path::{Path, PathBuf};

pub mod calendar;
pub mod courses;
pub mod explore;
pub mod grades;
pub mod meta;
pub mod ranks;
pub mod schema;

#[cfg(test)]
mod tests;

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
    if let Some(parent) = path.parent()
        && !parent.as_os_str().is_empty()
    {
        std::fs::create_dir_all(parent)?;
    }

    let conn = Connection::open(path)?;
    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;
         PRAGMA busy_timeout = 5000;",
    )?;
    schema::create_tables(&conn)?;
    Ok(conn)
}

/// Initializes a database connection using the default database path.
pub fn init_default() -> Result<Connection> {
    init(&default_db_path())
}
