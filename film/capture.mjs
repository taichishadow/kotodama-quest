// 用法：node capture.mjs 片名 輸出.mp4 ；只看某幾秒：node capture.mjs 片名 資料夾 1 5 9
// 用電腦裡的 Chrome 逐格截圖，不需要安裝套件。CHROME 可以指定瀏覽器位置。
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn } from 'node:child_process'; import { once } from 'node:events';
const [name, out, ...ts] = process.argv.slice(2), FPS = 30, ROOT = path.resolve(import.meta.dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const clock = '<script>' + fs.readFileSync(path.join(ROOT, 'film/clock.js'), 'utf8') + '</script>';
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
  r.setHeader('Content-Type', (TYPE[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8');
  r.end(u === '/index.html' ? fs.readFileSync(f, 'utf8').replace('<head>', () => '<head>' + clock) : fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await once(srv, 'listening');
const [W, H, S] = name === 'og' ? [1200, 630, 1] : [360, 640, 2];
const exe = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(f => fs.existsSync(f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + tmp, '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise(ok => { let s = ''; chrome.stderr.on('data', d => { const m = (s += d).match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); }); });
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(ok => { ws.onopen = ok; });
let id = 0; const wait = new Map();
const die = e => { console.error(e); chrome.kill(); process.exit(1); };
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') die(JSON.stringify(m.params.exceptionDetails).slice(0, 900)); wait.get(m.id)?.(m); wait.delete(m.id); };
const cdp = (method, params = {}) => new Promise(ok => { wait.set(++id, m => m.error ? die(method + JSON.stringify(m.error)) : ok(m.result)); ws.send(JSON.stringify({ id, method, params })); });
const ev = async x => { const r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) die(JSON.stringify(r.exceptionDetails).slice(0, 900)); return r.result.value; };
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: S, mobile: false });
await cdp('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/film/film.html?${name}` });
for (let i = 0; !await ev('window.ready||0'); i++) { if (i > 200) die('film.js 沒有準備好'); await new Promise(r => setTimeout(r, 100)); }
const N = Math.round(await ev('window.ready') * FPS), list = ts.length ? ts.map(t => Math.round(t * FPS)) : Array.from({ length: N }, (_, i) => i);
if (ts.length) fs.mkdirSync(out, { recursive: true });
const color = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
const ff = ts.length ? null : spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '14', ...color, out], { stdio: ['pipe', 'inherit', 'inherit'] });
const end = ff && once(ff, 'close');
for (const [i, n] of list.entries()) {
  await ev(`draw(${n / FPS})`);
  const img = Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 96 })).data, 'base64');
  if (!ff) fs.writeFileSync(path.join(out, `f${String(i + 1).padStart(2, '0')}.jpg`), img);
  else if (!ff.stdin.write(img)) await once(ff.stdin, 'drain');
  if ((i + 1) % 180 === 0) console.error(`${name} ${i + 1}/${list.length}`);
}
const log = await ev('JSON.stringify(window.logs)');
if (ff) fs.writeFileSync(out.replace(/mp4$/, 'json'), log);
ff?.stdin.end(); const code = ff ? (await end)[0] : 0;
ws.close(); chrome.kill(); await once(chrome, 'exit'); srv.close();
try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
process.exit(code);
