import { mkdir, readFile, writeFile, readdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFile(path.join(root, name), 'utf8');
const assets = {};
const mime = {
  '.webp': 'image/webp',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};
async function collect(dir, prefix = '') {
  for (const f of await readdir(dir, {
    withFileTypes: true
  })) {
    const file = path.join(dir, f.name),
      name = prefix + '/' + f.name;
    if (f.isDirectory()) await collect(file, name);else assets[name] = [mime[path.extname(f.name)] || 'application/octet-stream', (await readFile(file)).toString('base64')];
  }
}
await collect(path.join(root, 'public'));
for (const name of ['app', 'ui', 'admin']) assets['/' + name + '.js'] = [mime['.js'], Buffer.from(stripTypeScriptTypes(await read('client/' + name + '.ts'), {
  mode: 'transform'
})).toString('base64')];
// Keep the small, explicit module graph in source order. Wrappers isolate module-local names.
const modules = [['Bcrypt', 'server/vendor/bcrypt.mjs', '', 'bcrypt'], ['Demo', 'db/demo.mjs', '', '{demoPosts}'], ['Security', 'server/security.ts', 'const bcrypt=Bcrypt;', '{problem,id,now,today,digest,str,loginName,passwordText,passwordHash,matches,safeUser,readBody,cleanJPEG}'], ['Core', 'server/core.ts', 'const {demoPosts}=Demo;const {problem,id,now,today,digest,str,loginName,passwordText,passwordHash,matches,safeUser,readBody,cleanJPEG}=Security;', '{api,catalog,initialize,uploaded}'], ['Handler', 'server/handler.ts', 'const {api,catalog,initialize,uploaded}=Core;', '{handle}']];
const chunks = [];
for (const [name, file, deps, ret] of modules) {
  let src = await read(file);
  if (file.endsWith('.ts')) src = stripTypeScriptTypes(src, {
    mode: 'transform'
  });
  src = src.replace(/^import [\s\S]*?;[ \t]*$/gm, '').replace(/export default bcrypt;/g, '').replace(/^export (?=(async )?(function|const|class))/gm, '');
  chunks.push('const ' + name + '=(()=>{' + deps + '\n' + src + '\nreturn ' + ret + ';})();');
}
chunks.push('const files=' + JSON.stringify(assets) + ';');
chunks.push(`async function asset(name){const f=files[name];if(!f)return new Response("Missing",{status:404});return new Response(Uint8Array.from(atob(f[1]),c=>c.charCodeAt(0)),{headers:{"Content-Type":f[0],"Cache-Control":"public,max-age=0,must-revalidate"}})}
export default {fetch(request,env){return Handler.handle(request,{DB:env.DB,SETUP_TOKEN:env.SETUP_TOKEN,demo:env.DEMO_CONTENT==='1',clientIP:request.headers.get('CF-Connecting-IP')||'edge',asset})}};`);
const outDir = path.join(root, 'dist/server');
await mkdir(outDir, {
  recursive: true
});
await writeFile(path.join(outDir, 'index.js'), chunks.join('\n'));
await mkdir(path.join(root, 'dist/.openai'), {
  recursive: true
});
await cp(path.join(root, '.openai/hosting.json'), path.join(root, 'dist/.openai/hosting.json'));
console.log('Worker built with ' + Object.keys(assets).length + ' local assets.');
