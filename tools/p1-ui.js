/* v4 phase 1 UI: wallet, item list, unlearned skills, visuals and sounds for the new spells */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('index.html', function (s) {
  s = must(s, '<div id="party"></div>', '<div id="party"></div><div id="wallet"></div>');
  s = must(s, '<div class="mrow"><b>Skills</b>', '<div class="mrow"><b>Items</b> <span class="sub">(scrolls and manuals teach skills)</span><div id="invlist"></div></div>\n    <div class="mrow"><b>Skills</b>');
  return s;
});
ed('style.css', function (s) {
  return s + "\n#wallet { margin-top: 3px; padding-top: 3px; border-top: 1px solid rgba(169, 188, 240, .25); color: #ffd890; font-weight: 600; }\n#wallet svg { vertical-align: -2px; margin-right: 4px; }\n" +
"#invlist { display: flex; flex-direction: column; gap: 2px; margin-top: 3px; max-height: 150px; overflow-y: auto; } .inv { display: flex; justify-content: space-between; align-items: center; gap: 8px; } .inv button { padding: 0 8px; }\n";
});
ed('game.js', function (s) {
  s = must(s, "  function updatePanels() {\n    buildHotbar();", "  var COIN = '<svg width=\"13\" height=\"13\" viewBox=\"0 0 12 12\"><circle cx=\"6\" cy=\"6\" r=\"5.5\" fill=\"#ffb040\" stroke=\"#a83008\"/><path d=\"M6 2.2c.8 1.3 2.2 2 2.2 3.6A2.2 2.2 0 0 1 6 8.2 2.2 2.2 0 0 1 3.8 5.8C3.8 5 4.3 4.5 4.7 4 4.9 4.8 5.4 5 5.6 5 5.4 4 5.5 3.2 6 2.2z\" fill=\"#fff0a0\"/></svg>';\n" +
"  var invSig = '';\n" +
"  function renderInv() {\n" +
"    var sig = JSON.stringify(g.sv.inv) + g.sv.tonics + g.sv.main + g.sv.sub + Object.keys(g.sv.known).length; if (sig === invSig) return; invSig = sig; var out = '';\n" +
"    var ids = ['tonic'].concat(Object.keys(g.sv.inv)); ids.forEach(function (id) { var it = ED.items[id], n = g.count(id); if (!it || n < 1) return; out += '<div class=\"inv\"><span>' + it.n + ' x' + n + '</span><button data-id=\"' + id + '\">' + (it.learn ? 'Read' : 'Use') + '</button></div>'; });\n" +
"    $('invlist').innerHTML = out || '<span class=\"sub\">Nothing yet.</span>';\n" +
"  }\n" +
"  $('invlist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.id; if (id) { g.useItem(id); invSig = ''; skSig = ''; sig = ''; } });\n" +
"  function updatePanels() {\n    buildHotbar();");
  s = must(s, "    buildHotbar(); if (menuOpen()) renderSkillList();", "    buildHotbar(); $('wallet').innerHTML = COIN + g.sv.embers + ' Embers'; if (menuOpen()) { renderSkillList(); renderInv(); }");
  s = must(s, "var s = g.sv.main + g.sv.sub + g.main().lv + g.subLv(); if (s === sig) return; sig = s;", "var s = g.sv.main + g.sv.sub + g.main().lv + g.subLv() + Object.keys(g.sv.known).length; if (s === sig) return; sig = s;");
  s = must(s, "var sig = g.sv.main + g.sv.sub + g.main().lv + g.subLv(); if (sig === skSig) return; skSig = sig;", "var sig = g.sv.main + g.sv.sub + g.main().lv + g.subLv() + Object.keys(g.sv.known).length; if (sig === skSig) return; skSig = sig;");
  s = must(s, "localStorage.removeItem('emberfall_save_v3');", "localStorage.removeItem('emberfall_save_v4'); localStorage.removeItem('emberfall_save_v3');");
  /* tooltips: heal / nuke numbers and the 'not learned' state */
  s = must(s, "if (fx === 'heal') fx = 'Heals about ' + Math.round(20 + 7 * lv) + ' HP'; else if (fx === 'nuke') fx = 'About ' + Math.round((12 + 3.5 * lv) * (id === 'blizzard' ? 0.85 : 1)) + ' damage (x1.5 vs weak, x1.7 on a burst)';", "if (fx === 'heal') fx = 'Heals about ' + Math.round(a.heal[0] + a.heal[1] * lv) + ' HP'; else if (fx === 'nuke') fx = 'About ' + Math.round((12 + 3.5 * lv) * a.nuke) + ' damage (x1.5 vs weak, x1.7 on a burst)';");
  s = must(s, "locked = !g.abilLv(id); lv = locked ? a.lvl : g.abilLv(id);", "locked = !g.abilLv(id); var learned = !!g.sv.known[id]; lv = locked ? a.lvl : g.abilLv(id);");
  s = must(s, "h = '<div class=\"tt-lock\">Learn at Lv ' + need + (sj ?", "h = '<div class=\"tt-lock\">' + (!g.sv.known[id] ? 'Not learned: buy the ' + (a0 && a0.kind === 'spell' ? 'scroll' : 'manual') + ' in town. ' : '') + 'Use at Lv ' + need + (sj ?");
  s = must(s, "if (locked) { var j = kind === 'ws' ?", "var a0 = ED.abil[id]; if (kind === 'ws' && !g.sv.known[id]) { locked = true; } if (locked) { var j = kind === 'ws' ?");
  s = must(s, "item('abil', k, a.n, a.lvl, false, !!g.abilLv(k))", "item('abil', k, a.n, a.lvl, false, !!g.abilLv(k), !g.sv.known[k])");
  s = must(s, "item('abil', k, a.n, a.lvl, true, !!g.abilLv(k))", "item('abil', k, a.n, a.lvl, true, !!g.abilLv(k), !g.sv.known[k])");
  s = must(s, "function item(kind, id, name, lvNeed, sub, ok) {", "function item(kind, id, name, lvNeed, sub, ok, buy) {");
  s = must(s, "' <i>' + (ok ? '' : 'Lv ' + lvNeed) + '</i></span>'; }", "' <i>' + (ok ? '' : buy ? 'buy' : 'Lv ' + lvNeed) + '</i></span>'; }");
  s = must(s, "out += item('ws', k, ED.ws[k].n, ED.ws[k].lvl, false, g.main().lv >= ED.ws[k].lvl);", "out += item('ws', k, ED.ws[k].n, ED.ws[k].lvl, false, g.main().lv >= ED.ws[k].lvl && !!g.sv.known[k], !g.sv.known[k]);");
  return s;
});
ed('render2d.js', function (s) {
  s = must(s, "var CAST_COL = { summon: '#ffd890',", "var CAST_COL = { stone: '#c0a060', gale: '#a0ffc0', thunder: '#ffe040', smite: '#fff0b0', fire2: '#ff8a30', cure2: '#70ff90', cure3: '#70ff90', summon: '#ffd890',");
  s = must(s, "if (k !== 'fire' && k !== 'blizzard' && k !== 'cure' && k !== 'protect' && k !== 'sleep' && k !== 'provoke' && k !== 'flash') {", "if (!(ED.abil[e.k] && ED.abil[e.k].kind === 'spell') && k !== 'provoke' && k !== 'flash') {");
  s = must(s, "    var s = e.s, d = e.d || e.s, k = e.k, os = ent(s), od = ent(d);", "    var s = e.s, d = e.d || e.s, k = e.k, os = ent(s), od = ent(d);\n    if (k === 'fire2') k = 'fire'; else if (k === 'cure2' || k === 'cure3') k = 'cure';");
  s = must(s, "    else if (k === 'fire') proj(", "    else if (NUKE[k]) { var nk = NUKE[k]; proj(pos(s, 26), pos(d, 18), nk.c, 0.3, function () { blob(d.x, d.y, 16, 16, 0.4, nk.c.slice().reverse()); burst(d.x, d.y, 16, 24, nk.p, { sp: 90, up: 100, life: 0.7, s: 3, sh: nk.sh, g: 140 }); ring(d.x, d.y, 0, 6, 32, 0.5, nk.c[1]); }); }\n    else if (k === 'learn') { burst(s.x, s.y, 30, 18, ['#ffe060', '#ffffff', '#9fd0ff'], { sp: 70, up: 90, life: 0.8, s: 2, sh: 'star' }); ring(s.x, s.y, 0, 6, 34, 0.7, '#ffe060'); }\n    else if (k === 'fire') proj(");
  s = must(s, "  var PC = {", "  var NUKE = { stone: { c: ['#6a4a2a', '#a08050', '#e8d8a0'], p: ['#8a6a3a', '#c0a060', '#e8d8a0'], sh: 'sq' }, gale: { c: ['#40a070', '#a0ffc0', '#ffffff'], p: ['#80ffb0', '#ffffff'], sh: 'dia' }, thunder: { c: ['#a08000', '#ffe040', '#ffffff'], p: ['#ffe040', '#ffffff', '#fff8a0'], sh: 'star' }, smite: { c: ['#d8b040', '#fff0b0', '#ffffff'], p: ['#fff0b0', '#ffffff'], sh: 'plus' } };\n  var PC = {");
  return s;
});
ed('audio.js', function (s) {
  return must(s, "  S.sentinel = S.protect;", "  S.sentinel = S.protect; S.fire2 = S.fire; S.cure2 = S.cure; S.cure3 = S.cure;\n" +
"  S.stone = function (t) { tone(120, t, 0.25, 'sine', 0.35, 55); noise(t, 0.2, 0.25, 'lowpass', 900, 200); };\n" +
"  S.gale = function (t) { noise(t, 0.5, 0.3, 'bandpass', 600, 3500); tone(500, t, 0.4, 'sine', 0.05, 1200); };\n" +
"  S.thunder = function (t) { noise(t, 0.12, 0.4, 'highpass', 3000, 8000); noise(t + 0.1, 0.5, 0.25, 'lowpass', 1200, 150); tone(80, t + 0.1, 0.4, 'sine', 0.3, 40); };\n" +
"  S.smite = function (t) { [1175, 1568, 2093].forEach(function (f, i) { tone(f, t + i * 0.05, 0.6, 'sine', 0.1); }); noise(t, 0.2, 0.12, 'highpass', 5000); };\n" +
"  S.learn = function (t) { [784, 988, 1319, 1568].forEach(function (f, i) { tone(f, t + i * 0.09, 0.5, 'triangle', 0.09); }); };");
});
console.log('phase 1 ui patched');
