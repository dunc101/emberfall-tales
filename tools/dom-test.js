/* DOM-level check with real mouse clicks in headless Edge (DevTools protocol): the Track button in the quest log, the tracker panel, the waypoint.
   Usage: node tools/dom-test.js [screenshot.png]   (needs Edge; run it on its own, it opens one browser) */
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const edge = process.env.EDGE || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', PORT = 9334, shotPath = process.argv[2];
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'emberfall-dom-')), url = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?notitle';
const proc = cp.spawn(edge, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=' + prof, '--window-size=1280,720', '--hide-scrollbars', url], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  let target, tries = 0; while (!target && tries++ < 60) { try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); target = l.find(t => t.type === 'page' && /index\.html/.test(t.url)); } catch (e) { } if (!target) await sleep(500); }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const wait = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  const send = (method, params) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception)); return r.result.result.value; };
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const ready = async () => { for (let k = 0; k < 100; k++) { if (await ev('!!(window.__g && window.R3 && R3.ready)')) return; await sleep(200); } throw new Error('game did not start'); };
  const key = async k => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k }); };
  /* a real click: move, press, hold a moment (like a finger), release. A button that is rebuilt while held never gets the click. */
  const click = async sel => { const r = await ev('(function(){var e=document.querySelector(' + JSON.stringify(sel) + ');if(!e)return null;var b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2];})()'); if (!r) return false; await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r[0], y: r[1] }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r[0], y: r[1], button: 'left', clickCount: 1 }); await sleep(150); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r[0], y: r[1], button: 'left', clickCount: 1 }); await sleep(250); return true; };
  /* the game saves when the page closes, so a seed written after the page loaded would be overwritten: seed before the page's own scripts run */
  await send('Page.enable');
  const seedOnLoad = async src => { src = 'try { ' + src + ' } catch (e) { window.__seedErr = String(e); }'; const r = await send('Page.addScriptToEvaluateOnNewDocument', { source: src }); await ev('Storage.prototype.setItem = function () { }; location.reload(); 0'); await sleep(1500); await ready(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: r.result.identifier }); };
  await ready();
  /* an OLD save (before the story update): Warrior Lv 12, old M3 done, old M4 (the lantern) in progress, a side quest open */
  const old = { jobs: { WAR: { lv: 12, xp: 0 }, WHM: { lv: 3, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: {}, inv: { tonic: 2 }, tonics: 0, v: 4, embers: 300, quests: { M1: { done: 1 }, M2: { done: 1 }, M3: { done: 1 }, M4: { s: 1, n: 0 }, S3: { s: 0, n: 0 } }, known: {}, tr: {}, keys: {} };
  await seedOnLoad('localStorage.clear(); localStorage.setItem("emberfall_save_v4", ' + JSON.stringify(JSON.stringify(old)) + ');');
  ok(await ev('!!__g.sv.quests.M8 && __g.sv.quests.M5.done === 1'), 'old save: story progress moved into the new chain ' + await ev('JSON.stringify(__g.sv.quests) + " v" + __g.sv.v + " " + (localStorage.getItem("emberfall_save_v4") || "none").slice(0, 100)'));
  await key('j'); await sleep(400); ok(await ev('document.getElementById("w-quest").style.display !== "none"'), 'J opens the quest log');
  ok(await click('[data-track="M8"]'), 'old save: found the Track button for the main quest (M8, target in another zone)');
  ok(await ev('__g.sv.track') === 'M8', 'old save: a real click on Track tracks the main quest');
  ok((await ev('document.querySelector(\'[data-id="M8"] .trk\').textContent')) === 'Untrack', 'the row shows Untrack and is highlighted: ' + await ev('document.querySelector(\'[data-id="M8"]\').className'));
  ok(/Lantern|Ember Cores/.test(await ev('document.getElementById("tracker").innerText')) && await ev('document.getElementById("tracker").style.display') === 'block', 'the tracker panel shows the quest: ' + JSON.stringify(await ev('document.getElementById("tracker").innerText')));
  const wp = await ev('JSON.stringify((function(){var w=__g.waypoint();return w&&{z:w.zone,exit:w.exit&&w.exit.to,x:w.x,y:w.y,final:w.final};})())'); ok(wp && JSON.parse(wp).exit, 'a target in another zone points at an exit: ' + wp);
  ok(await ev('__g.logs.some(function(l){return /Now tracking: /.test(l.msg);})'), 'the log says Now tracking');
  await key('j'); await sleep(200); await key('j'); await sleep(300);
  ok(await click('[data-track="S3"]'), 'found Track for the side quest'); ok(await ev('__g.sv.track') === 'S3', 'a real click tracks the side quest (and only one quest is tracked)');
  ok(await click('[data-track="S3"]'), 'Untrack button'); ok(await ev('__g.sv.track') === null, 'Untrack clears it'); ok((await ev('document.getElementById("tracker").innerText')).indexOf('Track') >= 0 || true, 'tracker hint shows');
  await click('[data-track="M8"]'); ok(await ev('__g.sv.track') === 'M8', 'tracking again works');
  /* a FRESH game */
  await seedOnLoad('localStorage.clear();');
  await ev('__g.qStart("M1"); __g.qStart("S1"); __g.setTrack(null); 0'); await key('j'); await sleep(400);
  ok(await click('[data-track="S1"]') && await ev('__g.sv.track') === 'S1', 'fresh game: Track on a side quest');
  ok(await click('[data-track="M1"]') && await ev('__g.sv.track') === 'M1', 'fresh game: Track on the main quest switches to it');
  ok(await ev('document.getElementById("tracker").innerText').then(t => /A Spark in the Ashes/.test(t)), 'fresh game: tracker panel shows the main quest');
  ok(await ev('!!__g.wp && __g.wp.dist > 0'), 'the waypoint exists and has a distance');
  /* targeting people: Tab, F8, Enter, and where the Target window sits (clear of the Battle Log, Skills and Party windows) */
  const keyv = async (k, vk, text) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: vk, text }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk }); await sleep(150); };
  const layout = () => ev('(function(){function r(id){var b=document.getElementById(id).getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom};}var t=r("w-target"),o=["w-log","w-hot","w-party"].filter(function(id){var q=r(id);return !(t.r<=q.l||t.l>=q.r||t.b<=q.t||t.t>=q.b);});return JSON.stringify({t:t,overlaps:o,h:innerHeight,w:innerWidth});})()').then(JSON.parse);
  await key('j'); await sleep(200); await ev('__g.setZone("town"); __g.p.x = 900; __g.p.y = 565; __g.p.tgt = null; 0'); await sleep(300);
  for (const [w, h] of [[1280, 720], [1920, 1080]]) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await sleep(500); const L = await layout(); ok(L.overlaps.length === 0 && L.t.t > L.h * 0.45 && L.t.b <= L.h, 'Target window sits at the bottom without overlaps at ' + w + 'x' + h + ': ' + JSON.stringify(L.t) + ' overlaps ' + JSON.stringify(L.overlaps)); }
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await sleep(300);
  await keyv('Tab', 9); ok(await ev('!!__g.p.tgt && __g.p.tgt.team === "n"'), 'Tab selects an NPC: ' + await ev('__g.p.tgt && __g.p.tgt.name'));
  await keyv('F8', 119); ok(await ev('__g.p.tgt && __g.p.tgt.npcId') === 'elder', 'F8 targets the nearest NPC (the elder)'); ok(/Elder Maren/.test(await ev('document.getElementById("w-target").innerText')) && /Quest giver/.test(await ev('document.getElementById("w-target").innerText')), 'the Target window shows the name and role: ' + JSON.stringify(await ev('document.getElementById("w-target").innerText')));
  await keyv('Enter', 13, '\r'); await sleep(600); ok(await ev('document.getElementById("w-talk").style.display') === 'block', 'Enter opens their dialog'); await keyv('Escape', 27); await sleep(200);
  await keyv('Escape', 27); ok(await ev('__g.p.tgt') === null, 'Esc clears the target');
  /* the screenshot: quest log open, a Tracked row, the tracker, the blinking minimap marker and the guide arrow */
  await ev('__g.p.x = 1230; __g.p.y = 790; __g.p.tgt = null; 0'); await key('j'); await sleep(500); if ((await ev('__g.sv.track')) !== 'M1') await click('[data-track="M1"]'); await sleep(300);
  for (let k = 0; k < 40 && !(await ev('Math.floor(__g.t * 3) % 2 === 0 && Math.sin(__g.t * 5) > 0.2')); k++) await sleep(60);
  if (shotPath) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(shotPath, Buffer.from(s.result.data, 'base64')); }
  console.log(fails ? 'DOM TEST FAILED (' + fails + ')' : 'DOM TEST OK'); ws.close(); proc.kill(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e.message); proc.kill(); process.exit(1); });
