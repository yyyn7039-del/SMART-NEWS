import { demoPosts } from '../db/demo.mjs';
import type { SchoolDB, SchoolUser, Kind } from './model.ts';
import { problem, id, now, today, digest, str, loginName, passwordText, passwordHash, matches, safeUser, readBody, cleanJPEG } from './security.ts';
export const kinds = ['news', 'contest', 'olympiad', 'club'];
const roles = ['student', 'editor', 'admin'];
const statusList = ['new', 'review', 'accepted', 'declined'];
const detailKeys = ['organizer', 'requirements', 'result', 'subject', 'place', 'schedule', 'time', 'leader'];
const media = /^\/(media\/(hero|art|science|robotics|sport|chess|library)\.webp|uploads\/[a-f0-9-]{36}\.jpg)$/;
const json = (v: any, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(v), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers
  }
});
const stmt = (db: SchoolDB, sql: string, ...values: any[]) => db.prepare(sql).bind(...values);
const rows = async (db: SchoolDB, sql: string, ...values: any[]) => (await stmt(db, sql, ...values).all()).results;
const one = (db: SchoolDB, sql: string, ...values: any[]) => stmt(db, sql, ...values).first();
const run = (db: SchoolDB, sql: string, ...values: any[]) => stmt(db, sql, ...values).run();
const audit = (db: SchoolDB, actor: string, action: string, target: string) => stmt(db, 'INSERT INTO audit(actor,action,target,created) VALUES(?,?,?,?)', actor, action, target, now());
const guard = (x: any) => {
  if (!x) problem(403, 'forbidden');
};
const hasScope = (u: SchoolUser, k: string) => u.role === 'admin' || u.role === 'editor' && u.scopes.includes(k as Kind);
const canManage = (u: SchoolUser, p: any) => hasScope(u, p.kind) && (u.role === 'admin' || u.id === p.author);
const canReview = (u: SchoolUser, p: any) => hasScope(u, p.kind) && (u.role === 'admin' || u.reviewer);
const canSeeApplications = (u: SchoolUser, p: any) => canManage(u, p) || canReview(u, p);
function parseDate(s: any) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s) || !Number.isFinite(Date.parse(s)) || new Date(s).toISOString().slice(0, 10) !== s) problem(400, 'date');
  return s;
}
function requiredDetails(k: string) {
  return k === 'contest' ? ['requirements', 'organizer'] : k === 'olympiad' ? ['subject', 'place'] : k === 'club' ? ['place', 'schedule', 'time', 'leader'] : [];
}
function cleanText(b: any, k: string) {
  const details: any = {};
  for (const key of detailKeys) {
    if (b.details?.[key]) details[key] = str(b.details[key], 600, 1);
  }
  return {
    title: str(b.title, 160, 2),
    summary: str(b.summary, 600, 5),
    body: str(b.body, 12000, 5),
    tag: str(b.tag || '', 80),
    details: {
      ...details,
      important: k === 'news' && b.details?.important === true
    }
  };
}
function cleanPost(b: any, existing: any) {
  const k = b.kind;
  if (!kinds.includes(k) || existing && existing.kind !== k) problem(400, 'invalid');
  const t = cleanText(b, k);
  for (const key of requiredDetails(k)) if (!t.details[key]) problem(400, 'fields');
  const date = parseDate(b.date),
    deadline = k === 'news' ? '' : b.deadline ? parseDate(b.deadline) : '';
  if ((k === 'contest' || k === 'olympiad') && (!deadline || deadline > date)) problem(400, 'date');
  const grades = k === 'news' ? '' : str(b.grades, 5, 1);
  if (grades) {
    const range = grades.split('-').map(Number);
    if (!/^(?:[1-9]|1[01])(?:-(?:[1-9]|1[01]))?$/.test(grades) || range[0] > range.at(-1)!) problem(400, 'grade');
  }
  const image = b.image || '/media/' + {
    news: 'library',
    contest: 'art',
    olympiad: 'science',
    club: 'robotics'
  }[k] + '.webp';
  if (!media.test(image)) problem(400, 'image');
  const translations: any = {};
  for (const l of ['ru', 'en']) if (b.translations?.[l]?.title) translations[l] = cleanText(b.translations[l], k);
  return {
    ...t,
    kind: k,
    date,
    deadline,
    grades,
    image,
    translations,
    demo: Boolean(existing && JSON.parse(existing.draft).demo)
  };
}
export async function initialize(db: SchoolDB, withDemo: boolean) {
  if (await one(db, "SELECT key FROM settings WHERE key='initialized'")) return;
  const ops = [];
  if (withDemo) {
    for (const p of demoPosts(new Date(Date.now() + 18000000))) {
      const data = JSON.stringify(p);
      ops.push(stmt(db, "INSERT OR IGNORE INTO posts(id,kind,state,draft,live,updated,published) VALUES(?,?,'published',?,?,?,?)", p.slug, p.kind, data, data, now(), p.kind === 'news' ? p.date + 'T07:00:00Z' : now()));
    }
  }
  ops.push(stmt(db, "INSERT OR IGNORE INTO settings(key,value) VALUES('initialized','1')"));
  await db.batch(ops);
}
export async function catalog(db: SchoolDB) {
  const list = await rows(db, 'SELECT p.id,p.live,p.published,(SELECT count(*) FROM applications a WHERE a.post_id=p.id) AS popularity FROM posts p WHERE p.live IS NOT NULL ORDER BY p.published DESC,p.id');
  const school = await one(db, "SELECT value FROM settings WHERE key='school'");
  return {
    school: school ? JSON.parse(school.value) : {},
    posts: list.map(p => ({
      ...JSON.parse(p.live),
      id: p.id,
      published: p.published,
      popularity: p.popularity
    })),
    today: today()
  };
}
async function current(db: SchoolDB, r: Request) {
  const token = r.headers.get('cookie')?.match(/(?:^|;\s*)__smart_sid=([a-f0-9-]{72})(?:;|$)/)?.[1];
  if (!token) return null;
  const u = await one(db, 'SELECT u.* FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.active=1', await digest(token), Date.now());
  return u ? safeUser(u) : null;
}
function cookie(r: Request, token: string, seconds: number) {
  return '__smart_sid=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + seconds + (new URL(r.url).protocol === 'https:' ? '; Secure' : '');
}
async function newSession(db: SchoolDB, r: Request, u: any) {
  const t = id() + id();
  await run(db, 'INSERT INTO sessions VALUES(?,?,?)', await digest(t), u.id, Date.now() + 8 * 3600000);
  return json({
    user: safeUser(u)
  }, 200, {
    'Set-Cookie': cookie(r, t, 28800)
  });
}
async function limit(db: SchoolDB, key: string, max: number, seconds: number) {
  const bucket = Math.floor(Date.now() / (seconds * 1000));
  const k = await digest(key + ':' + bucket);
  const hits = await one(db, 'INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count', k, (bucket + 1) * seconds * 1000);
  if (hits.count > max) problem(429, 'limit');
}
function visibleApp(a: any) {
  return {
    id: a.id,
    post: a.post_id,
    title: JSON.parse(a.live || a.draft).title,
    name: a.name,
    grade: a.grade,
    contact: a.contact,
    status: a.status,
    created: a.created
  };
}
export async function api(r: Request, env: any) {
  const db: SchoolDB = env.DB,
    url = new URL(r.url),
    path = url.pathname.replace(/^\/api\/?/, ''),
    method = r.method;
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(method)) problem(405, 'invalid');
  if (method !== 'GET' && (r.headers.get('origin') !== url.origin || r.headers.get('x-smart-request') !== '1')) problem(403, 'origin');
  const u = await current(db, r);
  if (method === 'GET' && path === 'public') return json(await catalog(db));
  if (method === 'GET' && path === 'me') return json({
    user: u
  });
  if (method === 'POST' && ['login', 'register', 'setup'].includes(path)) {
    await limit(db, 'auth:' + env.clientIP, 35, 900);
    const b = await readBody(r),
      login = loginName(b.login),
      pw = passwordText(b.password);
    await limit(db, 'login:' + login, 15, 900);
    if (path === 'login') {
      const record = await one(db, 'SELECT * FROM users WHERE login=?', login);
      const hash = record?.password || '$2a$12$1uSaJvtxRFGtAKnS8Q82sue0QyGQJzYY0nfKxQgOfLS9jw2uQ5VB.';
      if (!(await matches(pw, hash)) || !record?.active) problem(401, 'credentials');
      return newSession(db, r, record);
    }
    if (path === 'setup') {
      if (!env.SETUP_TOKEN || !b.token || (await digest(String(b.token))) !== (await digest(env.SETUP_TOKEN))) problem(403, 'setup');
      if (await one(db, "SELECT id FROM users WHERE role='admin' LIMIT 1")) problem(409, 'setup');
    } else if (b.consent !== true) problem(400, 'consent');
    const uid = id(),
      hash = await passwordHash(pw);
    const reg = stmt(db, `INSERT OR IGNORE INTO users(id,login,password,role,created) SELECT ?,?,?,?,? WHERE ?='student' OR NOT EXISTS(SELECT id FROM users WHERE role='admin')`, uid, login, hash, path === 'setup' ? 'admin' : 'student', now(), path === 'setup' ? 'admin' : 'student');
    await reg.run();
    const record = await one(db, 'SELECT * FROM users WHERE id=?', uid);
    if (!record) problem(409, 'unavailable');
    if (path === 'setup') await audit(db, uid, 'setup', uid).run();
    return newSession(db, r, record);
  }
  if (!u) problem(401, 'auth');
  if (method === 'POST' && path === 'logout') {
    const token = r.headers.get('cookie')?.match(/(?:^|;\s*)__smart_sid=([a-f0-9-]{72})/)?.[1] || '';
    await run(db, 'DELETE FROM sessions WHERE token=?', await digest(token));
    return json({
      ok: true
    }, 200, {
      'Set-Cookie': cookie(r, '', 0)
    });
  }
  if (path === 'applications' && method === 'POST') {
    guard(u.role === 'student');
    await limit(db, 'apply:' + u.id, 20, 3600);
    const b = await readBody(r);
    const p = await one(db, 'SELECT * FROM posts WHERE id=? AND live IS NOT NULL', str(b.post, 100, 1));
    if (!p || p.kind === 'news') problem(404, 'missing');
    const v = JSON.parse(p.live);
    if (v.deadline && v.deadline < today() || v.kind !== 'club' && v.date < today()) problem(409, 'closed');
    const [lo, hi = lo] = v.grades.split('-').map(Number);
    if (!Number.isInteger(b.grade) || b.grade < lo || b.grade > hi) problem(400, 'grade');
    const name = str(b.name, 90, 2),
      contact = str(b.contact, 150, 3);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !/^\+?[\d() -]{7,22}$/.test(contact)) problem(400, 'contact');
    if (b.consent !== true) problem(400, 'consent');
    const aid = id(),
      ts = now();
    const res = await run(db, "INSERT OR IGNORE INTO applications(id,post_id,user_id,name,grade,contact,consent,created,updated) SELECT ?,?,?,?,?,?,'guardian-or-adult-v1',?,? FROM posts WHERE id=? AND revision=? AND live IS NOT NULL", aid, p.id, u.id, name, b.grade, contact, ts, ts, p.id, p.revision);
    if (!res.meta.changes) problem(409, 'duplicate');
    return json({
      id: aid,
      status: 'new'
    }, 201);
  }
  if (path === 'mine' && method === 'GET') return json((await rows(db, 'SELECT a.*,p.live,p.draft FROM applications a JOIN posts p ON p.id=a.post_id WHERE user_id=? ORDER BY a.created DESC', u.id)).map(visibleApp));
  if (path.startsWith('mine/') && method === 'DELETE') {
    const res = await run(db, 'DELETE FROM applications WHERE id=? AND user_id=?', path.slice(5), u.id);
    if (!res.meta.changes) problem(404, 'missing');
    return json({
      ok: true
    });
  }
  guard(u.role !== 'student');
  if (path === 'admin/posts' && method === 'GET') return json((await rows(db, 'SELECT * FROM posts ORDER BY updated DESC')).filter(p => canManage(u, p) || canReview(u, p)).map(p => ({
    ...JSON.parse(p.draft),
    id: p.id,
    revision: p.revision,
    state: p.state,
    author: p.author,
    edited_by: p.edited_by,
    canEdit: canManage(u, p),
    canApprove: canReview(u, p) && p.edited_by !== u.id && p.state === 'pending'
  })));
  if (path === 'admin/image' && method === 'POST') {
    guard(u.role === 'admin' || u.scopes.length > 0);
    await limit(db, 'image:' + u.id, 60, 3600);
    const b = await readBody(r, 1150000),
      bytes = cleanJPEG(b.data),
      key = id();
    await db.batch([stmt(db, 'INSERT INTO images VALUES(?,?,?,?)', key, u.id, bytes.buffer, now()), audit(db, u.id, 'image.upload', key)]);
    return json({
      url: '/uploads/' + key + '.jpg'
    }, 201);
  }
  if (path === 'admin/posts' && method === 'POST') {
    const b = await readBody(r);
    guard(hasScope(u, b.kind));
    const data = cleanPost(b, null),
      key = id();
    await db.batch([stmt(db, "INSERT INTO posts(id,kind,author,edited_by,state,draft,updated) VALUES(?,?,?,?,'pending',?,?)", key, data.kind, u.id, u.id, JSON.stringify(data), now()), audit(db, u.id, 'post.submit', key)]);
    return json({
      id: key
    }, 201);
  }
  if (path.startsWith('admin/posts/') && ['PATCH', 'DELETE'].includes(method)) {
    const key = path.slice(12),
      p = await one(db, 'SELECT * FROM posts WHERE id=?', key);
    if (!p) problem(404, 'missing');
    const b = await readBody(r);
    if (b.revision !== p.revision) problem(409, 'stale');
    let command,
      action = b.action;
    if (action === 'approve' && method === 'PATCH') {
      guard(canReview(u, p) && p.edited_by !== u.id && p.state === 'pending');
      command = stmt(db, "UPDATE posts SET live=draft,approved_by=?,state='published',published=?,updated=?,revision=revision+1 WHERE id=? AND revision=?", u.id, now(), now(), key, p.revision);
    } else {
      guard(canManage(u, p));
      if (method === 'DELETE') {
        action = 'delete';
        command = stmt(db, 'DELETE FROM posts WHERE id=? AND revision=?', key, p.revision);
      } else if (action === 'archive') {
        command = stmt(db, "UPDATE posts SET live=NULL,state='archived',revision=revision+1,updated=? WHERE id=? AND revision=?", now(), key, p.revision);
      } else if (action === 'save') {
        const data = cleanPost(b, p);
        command = stmt(db, "UPDATE posts SET draft=?,edited_by=?,state='pending',revision=revision+1,updated=? WHERE id=? AND revision=?", JSON.stringify(data), u.id, now(), key, p.revision);
      } else problem(400, 'invalid');
    }
    const result = await db.batch([command, stmt(db, 'INSERT INTO audit(actor,action,target,created) SELECT ?,?,?,? WHERE changes()>0', u.id, 'post.' + action, key, now())]);
    if (!result[0].meta.changes) problem(409, 'stale');
    return json({
      ok: true
    });
  }
  if (path === 'admin/applications' && method === 'GET') {
    const a = await rows(db, 'SELECT a.*,p.kind,p.author,p.draft,p.live FROM applications a JOIN posts p ON p.id=a.post_id ORDER BY a.created DESC');
    return json(a.filter(row => canSeeApplications(u, row)).map(visibleApp));
  }
  if (path.startsWith('admin/applications/') && method === 'PATCH') {
    const aid = path.slice(19),
      p = await one(db, 'SELECT p.* FROM posts p JOIN applications a ON a.post_id=p.id WHERE a.id=?', aid);
    if (!p) problem(404, 'missing');
    guard(canSeeApplications(u, p));
    const b = await readBody(r);
    if (!statusList.includes(b.status)) problem(400, 'invalid');
    await db.batch([stmt(db, 'UPDATE applications SET status=?,updated=? WHERE id=?', b.status, now(), aid), audit(db, u.id, 'application.' + b.status, aid)]);
    return json({
      ok: true
    });
  }
  guard(u.role === 'admin');
  if (path === 'admin/users' && method === 'GET') return json((await rows(db, 'SELECT * FROM users ORDER BY created DESC')).map(x => ({
    ...safeUser(x),
    active: !!x.active
  })));
  if (path.startsWith('admin/users/') && method === 'PATCH') {
    const uid = path.slice(12);
    if (uid === u.id) problem(400, 'self');
    if (!(await one(db, 'SELECT id FROM users WHERE id=?', uid))) problem(404, 'missing');
    const b = await readBody(r);
    if (!roles.includes(b.role) || !Array.isArray(b.scopes) || !b.scopes.every((k: any) => kinds.includes(k)) || typeof b.active !== 'boolean') problem(400, 'invalid');
    const result = await db.batch([stmt(db, "UPDATE users SET role=?,scopes=?,reviewer=?,active=? WHERE id=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND role='admin' AND active=1)", b.role, JSON.stringify(b.role === 'editor' ? [...new Set(b.scopes)] : []), Number(b.role === 'editor' && b.reviewer === true), Number(b.active), uid, u.id), stmt(db, 'DELETE FROM sessions WHERE user_id=?', uid), audit(db, u.id, 'user.update', uid)]);
    if (!result[0].meta.changes) problem(403, 'forbidden');
    return json({
      ok: true
    });
  }
  if (path === 'admin/settings' && method === 'PATCH') {
    const b = await readBody(r),
      s: any = {};
    for (const key of ['name', 'address', 'phone', 'email', 'about', 'instagram', 'youtube', 'logo']) s[key] = str(b[key] || '', key === 'about' ? 2500 : 240);
    if (s.logo && !media.test(s.logo)) problem(400, 'image');
    if (s.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) problem(400, 'contact');
    for (const key of ['instagram', 'youtube']) if (s[key]) {
      let v;
      try {
        v = new URL(s[key]);
      } catch {
        problem(400, 'url');
      }
      if (v.protocol !== 'https:') problem(400, 'url');
    }
    await db.batch([stmt(db, "INSERT INTO settings VALUES('school',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(s)), audit(db, u.id, 'school.update', 'school')]);
    return json({
      ok: true
    });
  }
  if (path === 'admin/audit' && method === 'GET') return json(await rows(db, 'SELECT a.id,a.action,a.target,a.created,u.login AS actor FROM audit a LEFT JOIN users u ON u.id=a.actor ORDER BY a.id DESC LIMIT 300'));
  problem(404, 'missing');
}
export async function uploaded(r: Request, db: SchoolDB, key: string) {
  const url = '/uploads/' + key + '.jpg';
  const publicRef = await one(db, "SELECT 1 AS ok FROM posts WHERE json_extract(live,'$.image')=? UNION ALL SELECT 1 FROM settings WHERE key='school' AND json_extract(value,'$.logo')=? LIMIT 1", url, url);
  if (!publicRef) {
    const user = await current(db, r);
    if (!user || user.role === 'student') problem(404, 'missing');
    const img = await one(db, 'SELECT owner FROM images WHERE id=?', key);
    if (!img || img.owner !== user.id && user.role !== 'admin' && !(await rows(db, "SELECT kind FROM posts WHERE json_extract(draft,'$.image')=?", url)).some(p => canReview(user, p))) problem(404, 'missing');
  }
  const img = await one(db, 'SELECT bytes FROM images WHERE id=?', key);
  if (!img) problem(404, 'missing');
  return new Response(new Uint8Array(img.bytes), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'private, no-store'
    }
  });
}
