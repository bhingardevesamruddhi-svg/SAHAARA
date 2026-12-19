import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function openDatabase(filename = 'data/sahaara.db') {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK(role IN ('older_adult','caregiver')),
      password_hash TEXT NOT NULL, timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
      checkin_deadline TEXT NOT NULL DEFAULT '19:00', created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invitations (
      code_hash TEXT PRIMARY KEY, adult_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL, consumed_at TEXT
    );
    CREATE TABLE IF NOT EXISTS connections (
      id INTEGER PRIMARY KEY, adult_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      caregiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      active INTEGER NOT NULL DEFAULT 1, started_at TEXT NOT NULL, revoked_at TEXT,
      UNIQUE(adult_id,caregiver_id)
    );
    CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY, adult_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      day TEXT NOT NULL, mood TEXT NOT NULL CHECK(mood IN ('good','okay','not_well')),
      routine TEXT NOT NULL CHECK(routine IN ('done','partly','not_done','not_applicable')),
      needs_help TEXT NOT NULL CHECK(needs_help IN ('no','yes','urgent')),
      note TEXT NOT NULL DEFAULT '', submitted_at TEXT NOT NULL,
      UNIQUE(adult_id,day)
    );
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY, adult_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('medicine','appointment','task')),
      time TEXT NOT NULL, day TEXT, active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS reminder_completions (
      reminder_id INTEGER NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
      day TEXT NOT NULL, completed_at TEXT NOT NULL, PRIMARY KEY(reminder_id,day)
    );
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY, connection_id INTEGER NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
      day TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('missed_checkin','reported_concern','urgent_concern')),
      created_at TEXT NOT NULL, acknowledged_at TEXT, resolved_at TEXT,
      UNIQUE(connection_id,day,kind)
    );
  `);
  return db;
}
