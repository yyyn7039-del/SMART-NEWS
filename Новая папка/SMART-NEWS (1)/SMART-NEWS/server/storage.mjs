import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function openStore(directory = process.env.DATA_DIR || path.join(root, 'data')) {
  mkdirSync(directory, {
    recursive: true,
    mode: 0o700
  });
  const raw = new DatabaseSync(path.join(directory, 'school.sqlite'));
  raw.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000');
  const version = raw.prepare('PRAGMA user_version').get().user_version;
  if (version === 0) {
    raw.exec('BEGIN IMMEDIATE');
    try {
      if (raw.prepare('PRAGMA user_version').get().user_version === 0) {
        raw.exec(readFileSync(path.join(root, 'drizzle/0000_school.sql'), 'utf8'));
        raw.exec('PRAGMA user_version=1');
      }
      raw.exec('COMMIT');
    } catch (e) {
      raw.exec('ROLLBACK');
      throw e;
    }
  } else if (version !== 1) throw Error('Unknown database version');
  function prepare(sql, values = []) {
    const stmt = () => raw.prepare(sql);
    return {
      bind: (...v) => prepare(sql, v),
      first: async () => stmt().get(...values) ?? null,
      all: async () => ({
        results: stmt().all(...values)
      }),
      execute: () => ({
        meta: {
          changes: Number(stmt().run(...values).changes)
        }
      }),
      run: async () => ({
        meta: {
          changes: Number(stmt().run(...values).changes)
        }
      })
    };
  }
  return {
    raw,
    prepare,
    batch: async statements => {
      raw.exec('BEGIN IMMEDIATE');
      try {
        const out = statements.map(s => s.execute());
        raw.exec('COMMIT');
        return out;
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    }
  };
}
