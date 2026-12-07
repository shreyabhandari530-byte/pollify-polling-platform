const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('../config/env');

// Ensure database directory exists
const dbDir = path.dirname(config.dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(config.dbPath);

// Enable foreign key constraints and WAL journal mode for concurrency
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

/**
 * Initialize SQLite schema for polls, options, and votes.
 */
function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS polls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'General',
      created_by TEXT NOT NULL DEFAULT 'anonymous',
      creator_name TEXT NOT NULL DEFAULT 'Pollify User',
      created_at TEXT NOT NULL,
      expires_at TEXT DEFAULT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed'))
    );

    CREATE TABLE IF NOT EXISTS options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poll_id INTEGER NOT NULL,
      option_text TEXT NOT NULL,
      FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poll_id INTEGER NOT NULL,
      option_id INTEGER NOT NULL,
      voter_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE (poll_id, voter_id),
      FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE,
      FOREIGN KEY (option_id) REFERENCES options(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_polls_category ON polls(category);
    CREATE INDEX IF NOT EXISTS idx_polls_created_by ON polls(created_by);
    CREATE INDEX IF NOT EXISTS idx_polls_status ON polls(status);
    CREATE INDEX IF NOT EXISTS idx_options_poll_id ON options(poll_id);
    CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON votes(poll_id);
    CREATE INDEX IF NOT EXISTS idx_votes_created_at ON votes(created_at);
  `);
}

initializeDatabase();

module.exports = db;
