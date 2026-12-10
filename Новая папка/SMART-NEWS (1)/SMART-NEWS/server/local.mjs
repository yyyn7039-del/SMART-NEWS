import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { openStore, root } from './storage.mjs';
import { handle } from './handler.ts';
export const mime = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};
export async function asset(name) {
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(name) || name.includes('..')) return new Response('Missing', {
    status: 404
  });
  try {
    let bytes;
    if (['/app.js', '/admin.js', '/ui.js'].includes(name)) {
      bytes = stripTypeScriptTypes(await readFile(path.join(root, 'client', name.slice(1, -3) + '.ts'), 'utf8'), {
        mode: 'transform'
      });
    } else bytes = await readFile(path.join(root, 'public', name));
    return new Response(bytes, {
      headers: {
        'Content-Type': mime[path.extname(name)] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      }
    });
  } catch {
    return new Response('Missing', {
      status: 404
    });
  }
}
export function serve({
  db = openStore(),
  demo = false,
  token = process.env.SETUP_TOKEN,
  origin = process.env.PUBLIC_ORIGIN
} = {}) {
  return http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || 'localhost';
      if (!origin && !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) {
        res.writeHead(400);
        res.end('Set PUBLIC_ORIGIN for this hostname');
        return;
      }
      const url = new URL((origin || 'http://' + host) + (req.url?.startsWith('/') ? req.url : '/'));
      const init = {
        method: req.method,
        headers: req.headers
      };
      if (!['GET', 'HEAD'].includes(req.method)) {
        init.body = Readable.toWeb(req);
        init.duplex = 'half';
      }
      const out = await handle(new Request(url, init), {
        DB: db,
        demo,
        asset,
        SETUP_TOKEN: token,
        clientIP: req.socket.remoteAddress || 'local'
      });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      if (!out.body) res.end();else Readable.fromWeb(out.body).pipe(res);
    } catch {
      res.writeHead(400);
      res.end('Bad request');
    }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.join(root, 'server', 'local.mjs')) {
  const port = Number(process.env.PORT || 4173),
    host = process.env.HOST || '127.0.0.1';
  serve({
    demo: process.argv.includes('--demo')
  }).listen(port, host, () => console.log('SMART NEWS  ' + (process.env.PUBLIC_ORIGIN || 'http://' + host + ':' + port)));
}
