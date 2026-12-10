import { DatabaseSync, backup } from 'node:sqlite';
import path from 'node:path';
import { existsSync, chmodSync } from 'node:fs';
import { root } from '../server/storage.mjs';
const target = process.argv[2];
if (!target || existsSync(target)) throw Error('Choose a new backup filename');
const file = path.join(process.env.DATA_DIR || path.join(root, 'data'), 'school.sqlite');
if (!existsSync(file)) throw Error('Database missing');
const db = new DatabaseSync(file, {
  readOnly: true
});
try {
  await backup(db, path.resolve(target));
  chmodSync(target, 0o600);
  console.log('Backup completed');
} finally {
  db.close();
}
