/* Records the scripted demo (index.html?demo) into JPEG frames with headless Edge over the DevTools protocol.
   Usage: node tools/record-gif.js [frames-dir] [seconds]
   Then:  ffmpeg -framerate 12 -i <frames-dir>/f%04d.jpg -vf "scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=3" docs/gameplay.gif
   Frames go to the temp folder by default and are never committed. */
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const edge = process.env.EDGE || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const out = process.argv[2] || path.join(os.tmpdir(), 'emberfall-frames'), secs = +process.argv[3] || 31, FPS = 12, PORT = 9333;
fs.mkdirSync(out, { recursive: true }); fs.readdirSync(out).forEach(f => { if (/^f\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(out, f)); });
const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?demo';
const proc = cp.spawn(edge, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=' + path.join(os.tmpdir(), 'emberfall-edge-profile'), '--window-size=1280,720', '--hide-scrollbars', url], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws, tries = 0, target;
  while (!target && tries++ < 60) { try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); target = l.find(t => t.type === 'page' && /index\.html/.test(t.url)); } catch (e) { } if (!target) await sleep(500); }
  if (!target) { proc.kill(); throw new Error('could not reach the browser'); }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  const send = (method, params) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  for (let k = 0; k < 120; k++) { const r = await send('Runtime.evaluate', { expression: 'window.__demoReady && window.__demoReady()', returnByValue: true }); if (r.result && r.result.result && r.result.result.value) break; await sleep(250); }
  const n = Math.round(secs * FPS);
  for (let i = 0; i < n; i++) {
    const rs = await send('Runtime.evaluate', { expression: '__demoStep(' + (1000 / FPS) + ')' }); if (rs.result && rs.result.exceptionDetails && !global.warned) { global.warned = 1; console.error('page error:', JSON.stringify(rs.result.exceptionDetails.exception && rs.result.exceptionDetails.exception.description || rs.result.exceptionDetails.text)); }
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    fs.writeFileSync(path.join(out, 'f' + String(i).padStart(4, '0') + '.jpg'), Buffer.from(s.result.data, 'base64'));
  }
  const info = await send('Runtime.evaluate', { expression: 'JSON.stringify(__demoInfo())', returnByValue: true }); console.log('frames:', n, 'state:', info.result.result.value);
  ws.close(); proc.kill();
})().catch(e => { console.error(e.message); proc.kill(); process.exit(1); });
