use crate::db::schema;
use rusqlite::Connection;

pub(crate) fn setup_memory_db() -> Connection {
    let conn = Connection::open_in_memory().expect("open in-memory db");
    conn.execute_batch("PRAGMA foreign_keys = ON;")
        .expect("enable foreign keys");
    schema::create_tables(&conn).expect("create tables");
    conn
}
