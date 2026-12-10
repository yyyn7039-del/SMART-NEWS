import { openStore } from '../server/storage.mjs';
const login = process.argv[2]?.toLowerCase();
if (!login) {
  console.error('Register an account on this installation, then run: node scripts/admin.mjs <login>');
  process.exit(2);
}
const {
  raw
} = openStore();
raw.exec('BEGIN IMMEDIATE');
try {
  const user = raw.prepare('SELECT id FROM users WHERE login=?').get(login);
  if (!user) throw Error('Register this login first');
  raw.prepare("UPDATE users SET role='admin', active=1 WHERE id=?").run(user.id);
  raw.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);
  raw.prepare("INSERT INTO audit(actor,action,target,created) VALUES(NULL,'operator.promote',?,?)").run(user.id, new Date().toISOString());
  raw.exec('COMMIT');
  console.log('Administrator enabled. Sign in again.');
} catch (e) {
  raw.exec('ROLLBACK');
  console.error(e.message);
  process.exitCode = 1;
} finally {
  raw.close();
}
