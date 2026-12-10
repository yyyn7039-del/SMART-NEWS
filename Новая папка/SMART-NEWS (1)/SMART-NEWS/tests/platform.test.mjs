import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openStore, root } from '../server/storage.mjs';
import { handle } from '../server/handler.ts';
import { asset } from '../server/local.mjs';
import { randomUUID } from 'node:crypto';
const base = 'https://school.example';
const temporary = () => mkdtempSync(path.join(os.tmpdir(), 'smart-news-test-'));
function browser(env) {
  let cookie = '';
  return async function request(route, method = 'GET', body, expected = 200) {
    const headers = {
      cookie
    };
    if (method !== 'GET') Object.assign(headers, {
      'Content-Type': 'application/json',
      'Origin': base,
      'X-Smart-Request': '1'
    });
    const response = await handle(new Request(base + route, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    }), env);
    if (response.headers.has('Set-Cookie')) cookie = response.headers.get('Set-Cookie').split(';')[0];
    if (response.headers.get('Content-Type')?.includes('application/json')) {
      const value = await response.json();
      assert.equal(response.status, expected, route + ' ' + JSON.stringify(value).slice(0, 180));
      return value;
    }
    assert.equal(response.status, expected, route);
    return response;
  };
}
test('School workflow, separate reviewer, grade eligibility, persistence, uploads and access boundaries', async () => {
  const dir = temporary(),
    db = openStore(dir),
    env = {
      DB: db,
      SETUP_TOKEN: randomUUID(),
      clientIP: 'fixture',
      demo: true,
      asset
    };
  const guest = browser(env),
    admin = browser(env),
    teacher = browser(env),
    student = browser(env),
    other = browser(env);
  const password = randomUUID();
  const creds = login => ({
    login,
    password,
    consent: true
  });
  try {
    assert.equal((await guest('/api/public')).posts.length, 15);
    const a = await admin('/api/setup', 'POST', {
      ...creds('principal'),
      token: env.SETUP_TOKEN
    });
    assert.equal(a.user.role, 'admin');
    await guest('/api/setup', 'POST', {
      ...creds('second.root'),
      token: env.SETUP_TOKEN
    }, 409);
    const t = await teacher('/api/register', 'POST', creds('editor1')),
      s = await student('/api/register', 'POST', creds('learner1'));
    await other('/api/register', 'POST', creds('learner2'));
    await guest('/api/register', 'POST', creds('learner2'), 409);
    await guest('/api/login', 'POST', {
      login: 'principal',
      password: randomUUID()
    }, 401);
    await guest('/api/admin/users', 'GET', undefined, 401);
    await student('/api/admin/users', 'GET', undefined, 403);
    await student('/api/admin/posts', 'POST', {}, 403);
    const users = await admin('/api/admin/users');
    assert(!JSON.stringify(users).includes('password'));
    assert(users.some(x => x.id === s.user.id));
    await admin('/api/admin/users/' + t.user.id, 'PATCH', {
      role: 'editor',
      scopes: ['olympiad'],
      reviewer: true,
      active: true
    });
    assert.equal((await teacher('/api/me')).user, null);
    await teacher('/api/login', 'POST', creds('editor1'));
    await teacher('/api/admin/posts', 'POST', {
      kind: 'club'
    }, 403);
    const draft = {
      kind: 'olympiad',
      title: 'School mathematics',
      summary: 'Mathematics event.',
      body: 'School mathematics registration details.',
      date: '2099-01-08',
      deadline: '2099-01-05',
      grades: '7-9',
      tag: 'Math',
      details: {
        subject: 'Mathematics',
        place: 'Room 10'
      }
    };
    await teacher('/api/admin/posts', 'POST', {
      ...draft,
      deadline: '2099-02-01'
    }, 400);
    const {
      id
    } = await teacher('/api/admin/posts', 'POST', draft, 201);
    const route = '/api/admin/posts/' + id;
    assert(!(await guest('/api/public')).posts.some(p => p.id === id));
    await teacher(route, 'PATCH', {
      revision: 1,
      action: 'approve'
    }, 403);
    await admin(route, 'PATCH', {
      revision: 1,
      action: 'approve'
    });
    assert((await guest('/api/public')).posts.some(p => p.id === id));
    await teacher(route, 'PATCH', {
      ...draft,
      title: 'Revised competition',
      revision: 2,
      action: 'save'
    });
    assert.equal((await guest('/api/public')).posts.find(p => p.id === id).title, draft.title);
    await admin(route, 'PATCH', {
      action: 'approve',
      revision: 1
    }, 409);
    await admin(route, 'PATCH', {
      action: 'approve',
      revision: 3
    });
    const form = {
      post: id,
      name: 'Test Learner',
      grade: 8,
      contact: 'test@example.invalid',
      consent: true
    };
    await student('/api/applications', 'POST', {
      ...form,
      consent: false
    }, 400);
    await student('/api/applications', 'POST', {
      ...form,
      grade: 3
    }, 400);
    const application = await student('/api/applications', 'POST', form, 201);
    await student('/api/applications', 'POST', form, 409);
    assert.equal((await other('/api/mine')).length, 0);
    assert.equal((await teacher('/api/admin/applications')).length, 1);
    for (const status of ['review', 'accepted', 'declined']) {
      await teacher('/api/admin/applications/' + application.id, 'PATCH', {
        status
      });
      assert.equal((await student('/api/mine'))[0].status, status);
    }
    assert(!JSON.stringify(await guest('/api/public')).includes(form.contact));
    await other('/api/mine/' + application.id, 'DELETE', {}, 404);
    await student('/api/mine/' + application.id, 'DELETE', {});
    assert.equal((await student('/api/mine')).length, 0);
    await teacher('/api/admin/image', 'POST', {
      data: 'aGVsbG8='
    }, 400);
    const jpeg = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDGooor2jzj/9k=';
    const pic = await teacher('/api/admin/image', 'POST', {
      data: jpeg
    }, 201);
    assert.equal((await teacher(pic.url)).headers.get('Content-Type'), 'image/jpeg');
    await guest(pic.url, 'GET', undefined, 404);
    await admin('/api/admin/settings', 'PATCH', {
      name: 'Test school',
      logo: pic.url
    });
    assert((await (await guest(pic.url)).arrayBuffer()).byteLength > 100);
    await admin('/api/admin/settings', 'PATCH', {
      name: 'Test school',
      instagram: 'https://example.invalid/school'
    });
    assert.equal((await guest('/api/public')).school.name, 'Test school');
    await teacher('/api/admin/settings', 'PATCH', {
      name: 'Test'
    }, 403);
    await teacher(route, 'PATCH', {
      action: 'archive',
      revision: 4
    });
    assert(!(await guest('/api/public')).posts.some(p => p.id === id));
    await teacher(route, 'DELETE', {
      revision: 5
    });
    await teacher(route, 'DELETE', {
      revision: 6
    }, 404);
    const changes = await admin('/api/admin/audit');
    for (const name of ['post.submit', 'post.approve', 'post.save', 'post.archive', 'post.delete', 'application.accepted', 'school.update', 'user.update']) assert(changes.some(v => v.action === name), name);
    assert(!JSON.stringify(changes).includes(form.contact));
    await teacher('/api/admin/audit', 'GET', undefined, 403);
    const bad = await handle(new Request(base + '/api/logout', {
      method: 'POST',
      headers: {
        Origin: 'https://example.invalid'
      }
    }), env);
    assert.equal(bad.status, 403);
    await student('/api/logout', 'POST', {});
    assert.equal((await student('/api/me')).user, null);
    const restart = openStore(dir);
    assert.equal((await browser({
      ...env,
      DB: restart
    })('/api/public')).school.name, 'Test school');
    restart.raw.close();
  } finally {
    db.raw.close();
    rmSync(dir, {
      recursive: true,
      force: true
    });
  }
});
test('Clean installation, SSR pages, sitemap and local asset responses', async () => {
  const dir = temporary(),
    db = openStore(dir),
    env = {
      DB: db,
      demo: false,
      asset,
      clientIP: 'fixture'
    };
  try {
    const client = browser(env);
    assert.deepEqual((await client('/api/public')).posts, []);
    for (const p of ['/', '/news', '/contests', '/clubs', '/olympiads', '/calendar', '/login', '/register', '/admin', '/contact', '/about', '/privacy', '/setup', '/search', '/account']) {
      const r = await client(p);
      assert((await r.text()).includes('SMART NEWS'));
      assert(r.headers.has('Content-Security-Policy'));
    }
    for (const p of ['/app.js', '/ui.js', '/admin.js', '/i18n.js', '/vendor/react.js', '/style.css', '/media/hero.webp', '/robots.txt', '/sitemap.xml']) await client(p);
    await client('/absent', 'GET', undefined, 404);
    await client('/clubs/absent', 'GET', undefined, 404);
  } finally {
    db.raw.close();
    rmSync(dir, {
      recursive: true,
      force: true
    });
  }
});
test('Original samples: all six clubs, active/ended events, each local image and three languages', async () => {
  const dir = temporary(),
    db = openStore(dir),
    env = {
      DB: db,
      demo: true,
      asset,
      clientIP: 'fixture'
    };
  try {
    const client = browser(env),
      {
        posts,
        today
      } = await client('/api/public');
    assert.equal(posts.filter(p => p.kind === 'club').length, 6);
    assert(posts.some(p => p.kind === 'contest' && p.deadline < today && p.details.result));
    assert(posts.some(p => p.deadline > today));
    assert(posts.some(p => p.details.important));
    for (const p of posts) {
      assert(p.demo);
      assert(p.title && p.translations.en.title && p.translations.ru.title);
      assert(readFileSync(path.join(root, 'public', p.image)).length > 1000);
      const d = {
        news: 'news',
        club: 'clubs',
        contest: 'contests',
        olympiad: 'olympiads'
      }[p.kind];
      assert((await (await client('/' + d + '/' + p.id)).text()).includes(p.title));
    }
  } finally {
    db.raw.close();
    rmSync(dir, {
      recursive: true,
      force: true
    });
  }
});
