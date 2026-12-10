import bcrypt from './vendor/bcrypt.mjs';
const encoder = new TextEncoder();
export function problem(status: number, message: string): never {
  throw Object.assign(new Error(message), {
    status
  });
}
export const id = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export const today = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
export async function digest(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}
export function str(v: unknown, max: number, min = 0) {
  if (typeof v !== 'string' || v.trim().length < min || v.trim().length > max) problem(400, 'invalid');
  return v.trim();
}
export function loginName(v: unknown) {
  const x = str(v, 40, 3).toLowerCase();
  if (!/^[a-z0-9][a-z0-9_.-]{2,39}$/.test(x)) problem(400, 'login');
  return x;
}
export function passwordText(v: unknown) {
  if (typeof v !== 'string' || v.length < 12 || encoder.encode(v).length > 72 || v.includes('\0')) problem(400, 'password');
  return v;
}
export const passwordHash = (v: string) => bcrypt.hash(v, 12);
export const matches = (v: string, h: string) => bcrypt.compare(v, h);
export function safeUser(u: any) {
  return {
    id: u.id,
    login: u.login,
    role: u.role,
    scopes: JSON.parse(u.scopes),
    reviewer: Boolean(u.reviewer)
  };
}
export async function readBody(request: Request, max = 60000) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) problem(415, 'invalid');
  if (Number(request.headers.get('content-length')) > max) problem(413, 'large');
  const reader = request.body?.getReader();
  if (!reader) problem(400, 'invalid');
  const chunks = [];
  let total = 0;
  while (true) {
    const {
      done,
      value
    } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      problem(413, 'large');
    }
    chunks.push(value);
  }
  try {
    const b = JSON.parse(await new Blob(chunks).text());
    if (!b || Array.isArray(b) || typeof b !== 'object') throw Error();
    return b;
  } catch {
    problem(400, 'invalid');
  }
}
export function cleanJPEG(encoded: string) {
  if (typeof encoded !== 'string' || encoded.length > 1100000) problem(413, 'large');
  let bytes;
  try {
    bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  } catch {
    problem(400, 'image');
  }
  if (bytes[0] !== 255 || bytes[1] !== 216 || bytes.at(-2) !== 255 || bytes.at(-1) !== 217) problem(400, 'image');
  let i = 2,
    frame = false;
  const parts = [bytes.subarray(0, 2)];
  while (i < bytes.length - 2) {
    const start = i;
    if (bytes[i++] !== 255) problem(400, 'image');
    while (bytes[i] === 255) i++;
    const mark = bytes[i++];
    const size = bytes[i] << 8 | bytes[i + 1];
    if (size < 2 || i + size > bytes.length) problem(400, 'image');
    if (mark === 192 || mark === 194) {
      if (size < 11) problem(400, 'image');
      const h = bytes[i + 3] << 8 | bytes[i + 4],
        w = bytes[i + 5] << 8 | bytes[i + 6];
      if (!w || !h || w > 3000 || h > 3000) problem(400, 'image');
      frame = true;
    }
    if (mark === 218) {
      if (!frame) problem(400, 'image');
      parts.push(bytes.subarray(start));
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let pos = 0;
      for (const p of parts) {
        out.set(p, pos);
        pos += p.length;
      }
      return out;
    }
    i += size;
    if (!(mark >= 224 && mark <= 239) && mark !== 254) parts.push(bytes.subarray(start, i));
  }
  problem(400, 'image');
}
