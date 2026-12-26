// Real-browser check of the built game: offline play, installing, updating. Uses its own server and a throwaway Edge profile.
// Set BROWSER_PATH to use another Chromium browser, or to run it anywhere but Windows.
import { createServer } from 'node:http'; import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const PORT = 5331, BASE = `http://localhost:${PORT}/the-unremembered/`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', txt: 'text/plain' };
let updated = false, server;
const start = () => new Promise((r) => { server = createServer((q, s) => {
  let p = new URL(q.url, BASE).pathname.replace('/the-unremembered/', '') || 'index.html';
  if (!existsSync('dist/' + p)) { s.writeHead(404); return s.end(); }
  let body = readFileSync('dist/' + p);
  if (updated && p === 'index.html') body = String(body).replace('<body>', '<body data-new="yes">');
  if (updated && p === 'sw.js') body = String(body).replace(/PREFIX \+ '\w+/, "PREFIX + 'newversion");
  s.writeHead(200, { 'content-type': types[p.split('.').pop()] ?? 'application/octet-stream' }); s.end(body);
}).listen(PORT, r); });
const stop = () => new Promise((r) => { server.close(r); server.closeAllConnections(); });
const results = []; const check = (name, ok, extra = '') => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, extra); };
const profile = mkdtempSync(join(tmpdir(), 'unremembered-')); await start();
const edge = spawn(process.env.BROWSER_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const killer = setTimeout(() => { console.log('FAIL timed out'); edge.kill(); process.exit(1); }, 55000);
const api = async (p, m = 'GET') => { for (let i = 0; i < 40; i++) { try { return await (await fetch('http://127.0.0.1:9333/json/' + p, { method: m })).json(); } catch { await wait(250); } } throw Error('no browser'); };
async function tab() {
  const t = await api('new?about:blank', 'PUT'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const open = new Map(), errors = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { open.get(m.id)(m); open.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  const run = async (expression) => { const m = await send('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true }); return m.result?.exceptionDetails ? 'ERROR ' + m.result.exceptionDetails.exception?.description : m.result?.result?.value; };
  const until = async (e) => { for (let i = 0; i < 50; i++) { if ((await run('return !!(' + e + ')')) === true) return true; await wait(200); } return false; };
  const click = async (n) => { await until(`[...document.querySelectorAll('button')].some(b=>b.textContent.trim()===${JSON.stringify(n)}&&!b.disabled)`); await run(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(n)}).click()`); await wait(300); };
  return { send, run, until, click, errors, go: (u) => send('Page.navigate', { url: u }) };
}
const has = (t) => `document.body?.innerText.includes(${JSON.stringify(t)})`;
try {
  const a = await tab(); await a.go(BASE);
  check('first visit stores the game', await a.until(has('You can play it offline.')), await a.run('const n=await caches.keys();return n+" "+(await (await caches.open(n[0])).keys()).length+" files"'));
  await a.click('New game'); await a.click('Phone');
  check('no surprise reload on first visit', await a.until(has('Don’t turn around.')));
  const inst = await a.send('Page.getInstallabilityErrors'); check('browser says it can be installed', inst.result?.installabilityErrors?.length === 0, JSON.stringify(inst.result?.installabilityErrors));
  const man = await a.send('Page.getAppManifest'); check('manifest has no errors', man.result?.errors?.length === 0 && !!man.result?.data, JSON.stringify(man.result?.errors));
  await wait(500); await stop(); await a.go('about:blank'); await a.go(BASE);
  check('server off: opens and offers the save', await a.until(has('Continue')));
  await a.click('Continue'); check('server off: save continues', await a.until(has('Don’t turn around.')));
  const art = readFileSync('dist/sw.js', 'utf8').match(/art\/[\w-]+\.webp/g);
  check('server off: every picture loads', (await a.run(`const l=${JSON.stringify(art)};let n=0;for(const f of l){const i=new Image();i.src=f;try{await i.decode();n++}catch{}}return n`)) === art.length, art.length + ' pictures');
  check('server off: lettering loads', (await a.run(`await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='error').length`)) === 0);
  updated = true; await start(); await a.run(`await caches.open('another-site')`);
  await a.go('about:blank'); await a.go(BASE);
  check('update is offered, not forced', (await a.until(has('A new version is ready'))) && (await a.run('return document.body.dataset.new')) === undefined);
  const b = await tab(); await b.go(BASE); await b.until(has('Continue'));
  await a.click('Update now');
  check('updating reloads into the new version', await a.until(`document.body.dataset.new==='yes'&&${has('Continue')}`));
  check('the other open window moves too', await b.until(`document.body.dataset.new==='yes'`));
  check('old files removed, other sites left alone', (await a.run('return (await caches.keys()).sort().join()')) === 'another-site,the-unremembered:newversion', await a.run('return (await caches.keys()).join()'));
  await a.click('Continue'); check('save survives the update', await a.until(has('Don’t turn around.')));
  check('no script errors', a.errors.length + b.errors.length === 0, [...a.errors, ...b.errors].join());
} finally { clearTimeout(killer); edge.kill(); server.closeAllConnections(); server.close(); await wait(1500); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { console.log('profile left at', profile); } }
console.log(results.filter(Boolean).length + '/' + results.length); process.exit(results.every(Boolean) ? 0 : 1);
