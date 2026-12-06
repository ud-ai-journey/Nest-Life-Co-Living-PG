import { run } from './db.js';

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS rooms (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     branch TEXT NOT NULL,
     number TEXT NOT NULL,
     capacity INTEGER NOT NULL,
     UNIQUE (branch, number)
   )`,
  `CREATE TABLE IF NOT EXISTS residents (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     branch TEXT NOT NULL,
     room_id INTEGER NOT NULL REFERENCES rooms(id),
     name TEXT NOT NULL,
     phone TEXT NOT NULL,
     aadhaar TEXT NOT NULL,
     check_in TEXT NOT NULL,
     days INTEGER NOT NULL,
     amount INTEGER NOT NULL,
     status TEXT NOT NULL DEFAULT 'active',
     checked_out_on TEXT,
     notes TEXT,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE INDEX IF NOT EXISTS idx_residents_room ON residents (room_id, status)`,
  `CREATE TABLE IF NOT EXISTS invoices (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     number TEXT NOT NULL UNIQUE,
     token TEXT NOT NULL UNIQUE,
     resident_id INTEGER NOT NULL REFERENCES residents(id),
     branch TEXT NOT NULL,
     bill_name TEXT NOT NULL,
     bill_phone TEXT NOT NULL,
     room_number TEXT NOT NULL,
     period_from TEXT NOT NULL,
     period_to TEXT NOT NULL,
     description TEXT NOT NULL,
     amount INTEGER NOT NULL,
     status TEXT NOT NULL DEFAULT 'unpaid',
     paid_on TEXT,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_resident ON invoices (resident_id)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
];

// Columns added after the first release. SQLite has no "ADD COLUMN IF NOT EXISTS",
// so each one is tried on every cold start and a "duplicate column" error is ignored.
const MIGRATIONS = [
  `ALTER TABLE rooms ADD COLUMN ac INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE residents ADD COLUMN diet TEXT NOT NULL DEFAULT ''`,
];

let ready;
/** Creates the tables on first use (safe to run every cold start). */
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      for (const sql of STATEMENTS) await run(sql);
      for (const sql of MIGRATIONS) {
        try {
          await run(sql);
        } catch (e) {
          if (!/duplicate column/i.test(String(e && e.message))) throw e;
        }
      }
    })().catch((e) => {
      ready = undefined;
      throw e;
    });
  }
  return ready;
}
