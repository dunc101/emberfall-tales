/* v4 phase 6: scripted demo mode (?demo) used to record docs/gameplay.gif. The page is stepped by tools/record-gif.js, one fixed time step per captured frame. */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }
ed('game.js', function (s) {
  s = must(s, "      if (e.k === 'zone') { zoneIn(e.name); return; }", "      if (e.k === 'zone') { if (!shot || demoMode) zoneIn(e.name); return; }");
  s = must(s, "  function frame2(now) {", "  function frame2(now) {\n    if (demoMode) return;");
  var i = s.indexOf("  requestAnimationFrame(function (n) { last = n;");
  var D = "  /* ---------- demo mode: a fixed script (town, shop, scroll, field fight, level up) for the README clip ---------- */\n" +
"  var demoMode = params.indexOf('demo') >= 0, demoT = 0, demoDone = {};\n" +
"  function npcById(id) { return g.npcs.filter(function (n) { return n.npcId === id; })[0]; }\n" +
"  function at(t, name, fn) { if (demoT >= t && !demoDone[name]) { demoDone[name] = 1; fn(); } }\n" +
"  function demoScript() {\n" +
"    at(0, 'setup', function () { var j = g.sv.jobs.BLM; g.sv.main = 'BLM'; g.sv.sub = 'WHM'; j.lv = 5; j.xp = ED.xpNeed(5) - 6; g.recalc(true); g.sv.embers = 260; g.setZone('town'); g.p.x = 700; g.p.y = 640; R3.setZone(); });\n" +
"    at(0.4, 'walk1', function () { g.p.dest = { x: 482, y: 396 }; });\n" +
"    at(3.6, 'talk', function () { openTalk(npcById('orlo')); });\n" +
"    at(5.6, 'shop', function () { doChoice(talk.conv.choices[0]); });\n" +
"    at(7.6, 'buy', function () { g.buy('scroll_stone', 110); Snd.play('learn'); renderShop(); });\n" +
"    at(9.2, 'read', function () { closeShop(); toggleInv(true); invSel = 'scroll_stone'; invSig = ''; renderInv(); });\n" +
"    at(10.6, 'learn', function () { g.useItem('scroll_stone'); invSig = ''; renderInv(); });\n" +
"    at(11.8, 'walk2', function () { toggleInv(false); g.p.dest = { x: 690, y: 990 }; });\n" +
"    at(17.2, 'field', function () { if (g.zoneId === 'town') { g.p.x = 690; g.p.y = 975; } });\n" +
"    at(18.0, 'walk3', function () { g.p.dest = { x: 520, y: 330 }; });\n" +
"    at(22.0, 'target', function () { var best = null, bd = 1e9; g.mons.forEach(function (m) { if (!m.dead && m.kind === 'hare') { var d = Math.hypot(m.x - g.p.x, m.y - g.p.y); if (d < bd) { bd = d; best = m; } } }); demoMon = best; if (best) g.setTarget(best); });\n" +
"    at(22.4, 'stone1', function () { if (demoMon) { g.p.dest = null; g.useAbil(g.p, 'stone', demoMon); } });\n" +
"    at(26.6, 'stone2', function () { if (demoMon && !demoMon.dead) g.useAbil(g.p, 'stone', demoMon); });\n" +
"    at(29.2, 'fire', function () { if (demoMon && !demoMon.dead) g.useAbil(g.p, 'fire', demoMon); });\n" +
"  }\n" +
"  var demoMon = null;\n" +
"  /* the recorder calls this once per frame; it also keeps the UI in sync */\n" +
"  window.__demoReady = function () { return !!R3.ready; };\n" +
"  window.__demoStep = function (ms) { var dt = ms / 1000; demoT += dt; demoScript(); lastDt = dt; var dlg = inDialog(); sim(dt, true); hud(); updatePanels(); renderLog(); if (pendingTalk) pendingTalk = null; return +demoT.toFixed(2); };\n" +
"  window.__demoInfo = function () { return { t: demoT, zone: g.zoneId, lv: g.main().lv, embers: g.sv.embers, mons: g.mons.filter(function (m) { return !m.dead; }).length }; };\n";
  s = s.slice(0, i) + D + s.slice(i);
  return s;
});
console.log('demo mode patched');
