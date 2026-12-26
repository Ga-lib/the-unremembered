// Plays the published game in real Edge, then reopens the same throwaway profile with every address blocked.
// Set BROWSER_PATH to use another Chromium browser, or to run it anywhere but Windows.
import { mkdtempSync, rmSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const BASE = 'https://ga-lib.github.io/the-unremembered/', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], check = (n, ok, extra = '') => { results.push(!!ok); console.log(ok ? 'PASS' : 'FAIL', n, extra); };
const profile = mkdtempSync(join(tmpdir(), 'unremembered-live-')); let edge;
const killer = setTimeout(() => { console.log('FAIL timed out'); edge?.kill(); process.exit(1); }, 75000);
async function browser(port, ...flags) {
  edge = spawn(process.env.BROWSER_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', ...flags, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60 && !t; i++) { try { t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await wait(250); } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const open = new Map(), bad = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { open.get(m.id)?.(m); open.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') bad.push(m.params.exceptionDetails.text); else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) bad.push(m.params.response.status + ' ' + m.params.response.url); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  for (const d of ['Page', 'Runtime', 'Network']) await send(d + '.enable');
  const run = async (x) => (await send('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true })).result?.result?.value;
  const until = async (x, n = 75) => { for (let i = 0; i < n; i++) { if ((await run(`return !!(${x})`)) === true) return true; await wait(200); } return false; };
  const click = async (n) => { const f = `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(n)}&&!b.disabled)`; const ok = await until(f); if (ok) await run(f + '.click()'); await wait(300); return ok; };
  return { send, run, until, click, bad, go: () => send('Page.navigate', { url: BASE }), close: async () => { await send('Browser.close').catch?.(() => {}); } };
}
const has = (t) => `document.body?.innerText.includes(${JSON.stringify(t)})`;
try {
  const a = await browser(9334); await a.go();
  check('live page opens', await a.until(has('You wake at 03:17')));
  check('game is stored for offline play', await a.until(has('You can play it offline.'), 150), await a.run('const n=await caches.keys();return n+" "+(await (await caches.open(n[0])).keys()).length+" files"'));
  const inst = await a.send('Page.getInstallabilityErrors'); check('browser says it can be installed', inst.result?.installabilityErrors?.length === 0, JSON.stringify(inst.result?.installabilityErrors));
  await a.click('New game'); await a.click('Phone'); check('the game plays', await a.until(has('Don’t turn around.')));
  await a.click('Saved games'); await a.click('Save here'); check('a slot saves', await a.until(has('Saved in slot 1.')));
  const l = await a.run(`const r=await fetch('licences.txt');return r.status+' '+(await r.text()).includes('Geswein')`); check('licences page', l === '200 true', l);
  check('no errors or missing files', a.bad.length === 0, a.bad.join(' | '));
  const gone = new Promise((r) => edge.once('exit', r)); a.send('Browser.close'); await Promise.race([gone, wait(6000)]); await wait(800);
  const b = await browser(9335, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'); await b.go();
  check('no connection: opens with the save', await b.until(has('Continue')));
  check('no connection: outside addresses really are blocked', (await b.run(`try{await fetch('https://api.github.com/');return 'reached'}catch{return 'blocked'}`)) === 'blocked');
  await b.click('Continue'); check('no connection: save continues', await b.until(has('Don’t turn around.')));
  const art = await b.run(`const c=await caches.open((await caches.keys())[0]);const l=(await c.keys()).map(r=>r.url).filter(u=>u.endsWith('.webp')&&u.includes('/art/'));let n=0;for(const u of l){const i=new Image();i.src=u;try{await i.decode();n++}catch{}}return n+'/'+l.length`);
  check('no connection: every picture loads', art === '47/47', art);
} finally { clearTimeout(killer); edge?.kill(); await wait(1500); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { console.log('profile left at', profile); } }
console.log(results.filter(Boolean).length + '/' + results.length); process.exit(results.every(Boolean) ? 0 : 1);
