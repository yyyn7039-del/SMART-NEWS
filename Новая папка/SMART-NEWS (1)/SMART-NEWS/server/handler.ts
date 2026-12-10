import { api, catalog, initialize, uploaded } from './core.ts';
const htmlEscape = (v: any) => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]!);
const dirs: Record<string, string> = {
  news: 'Мектеп жаңалықтары',
  contests: 'Байқаулар',
  olympiads: 'Олимпиадалар',
  clubs: 'Үйірмелер',
  calendar: 'Іс-шаралар күнтізбесі',
  about: 'Сайт туралы',
  contact: 'Байланыс',
  privacy: 'Құпиялылық',
  login: 'Жүйеге кіру',
  register: 'Тіркелу',
  admin: 'Әкімшілік панель',
  account: 'Жеке кабинет',
  setup: 'Әкімшіні тіркеу',
  search: 'Іздеу нәтижелері'
};
const kindDir: Record<string, string> = {
  news: 'news',
  contest: 'contests',
  olympiad: 'olympiads',
  club: 'clubs'
};
export async function handle(r: Request, env: any) {
  const url = new URL(r.url),
    p = url.pathname;
  let response;
  try {
    if (p.startsWith('/assets/') || p.startsWith('/vendor/') || p.startsWith('/media/') || ['/app.js', '/admin.js', '/ui.js', '/i18n.js', '/style.css', '/favicon.svg'].includes(p)) {
      response = await env.asset(p);
    } else {
      await initialize(env.DB, env.demo === true);
      if (p.startsWith('/api/')) response = await api(r, env);else if (/^\/uploads\/[a-f0-9-]{36}\.jpg$/.test(p)) response = await uploaded(r, env.DB, p.slice(9, -4));else if (!['HEAD', 'GET'].includes(r.method)) response = new Response('Method not allowed', {
        status: 405
      });else if (p === '/robots.txt') response = new Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /account\nDisallow: /setup\nSitemap: ' + url.origin + '/sitemap.xml', {
        headers: {
          'Content-Type': 'text/plain'
        }
      });else {
        const data = await catalog(env.DB),
          parts = p.split('/').filter(Boolean),
          section = parts[0],
          item = parts.length === 2 ? data.posts.find((x: any) => x.id === parts[1] && kindDir[x.kind] === section) : null;
        if (p === '/sitemap.xml') {
          const urls = ['/', '/news', '/contests', '/olympiads', '/clubs', '/calendar', '/about', '/contact', ...data.posts.map((x: any) => '/' + kindDir[x.kind] + '/' + x.id)];
          response = new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map(x => '<url><loc>' + htmlEscape(url.origin + x) + '</loc></url>').join('') + '</urlset>', {
            headers: {
              'Content-Type': 'application/xml'
            }
          });
        } else {
          const found = parts.length === 0 || parts.length === 1 && dirs[section] || item;
          const title = htmlEscape(item?.title || dirs[section] || (found ? 'Мектебіңдегі барлық жаңалық бір жерде!' : '404'));
          const description = htmlEscape(item?.summary || 'Мектеп жаңалықтары, байқаулар, олимпиадалар мен үйірмелер. Алдағы іс-шараны тауып, онлайн өтінім беріңіз.');
          const payload = JSON.stringify(data).replace(/</g, '\\u003c');
          const links = data.posts.filter((x: any) => !section || kindDir[x.kind] === section).map((x: any) => '<li><a href="/' + kindDir[x.kind] + '/' + htmlEscape(x.id) + '">' + htmlEscape(x.title) + '</a></li>').join('');
          const document = '<!doctype html><html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#102b50"><title>' + title + ' · SMART NEWS</title><meta name="description" content="' + description + '"><meta property="og:title" content="' + title + '"><meta property="og:description" content="' + description + '"><meta property="og:image" content="' + htmlEscape(url.origin + (item?.image || '/media/hero.webp')) + '"><link rel="canonical" href="' + htmlEscape(url.origin + p) + '"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css">' + (['account', 'admin', 'setup', 'login', 'register', 'search'].includes(section) ? '<meta name="robots" content="noindex">' : '') + '</head><body><div id="root"><main class="shell ssr"><strong>SMART NEWS</strong><h1>' + title + '</h1><p>' + description + '</p>' + (item ? '<p>' + htmlEscape(item.body) + '</p>' : '<ul>' + links + '</ul>') + '</main></div><script type="application/json" id="initial">' + payload + '</script><script src="/vendor/react.js"></script><script src="/vendor/react-dom.js"></script><script src="/vendor/qrcode.js"></script><script type="module" src="/app.js"></script></body></html>';
          response = new Response(document, {
            status: found ? 200 : 404,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'no-cache'
            }
          });
        }
      }
    }
  } catch (e: any) {
    if (!e.status) console.error('SMART NEWS request failed', e.name);
    response = new Response(JSON.stringify({
      error: e.status ? e.message : 'server'
    }), {
      status: e.status || 500,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    });
  }
  const h = new Headers(response.headers);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  h.set('X-Frame-Options', 'SAMEORIGIN');
  h.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'self'");
  if (url.protocol === 'https:') h.set('Strict-Transport-Security', 'max-age=31536000');
  return new Response(r.method === 'HEAD' ? null : response.body, {
    status: response.status,
    headers: h
  });
}
