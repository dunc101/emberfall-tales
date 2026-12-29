/* v4 phase 2b: items, equipment, per-job levels, job change fix, drops, gathering, inventory window */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('items.js', function (s) {
  var i = s.indexOf("  G.hasRoom = function"), j = s.indexOf("  G.removeItem = function");
  return s.slice(0, i) +
"  G.addItem = function (id, n) {\n" +
"    n = n || 1; var it = I[id]; if (!it) return false; if (it.key) { this.sv.keys[id] = (this.sv.keys[id] || 0) + n; return true; }\n" +
"    var cur = this.sv.inv[id] || 0, after = this.slotsUsed() - Math.ceil(cur / ED.stackMax) + Math.ceil((cur + n) / ED.stackMax); if (after > ED.bagSize) return false;\n" +
"    this.sv.inv[id] = cur + n; return true;\n" +
"  };\n" + s.slice(j);
});

ed('core.js', function (s) {
  s = must(s, "this.sv = Game.migrate(save || { jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, tonics: 1, bossKills: 0, fresh: true });", "this.sv = Game.migrate(save || { jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: { tonic: 1 }, bossKills: 0, fresh: true });");
  s = must(s, "sv.tr = sv.tr || {}; sv.known = sv.known || {};", "sv.tr = sv.tr || {}; sv.known = sv.known || {}; sv.keys = sv.keys || {};\n    if (sv.tonics) { sv.inv.tonic = (sv.inv.tonic || 0) + sv.tonics; } delete sv.tonics; if (!sv.v && !fresh && !sv.inv.tonic) sv.inv.tonic = 1;");
  s = must(s, "['weapon', 'body', 'charm', 'ring'].forEach(function (s) {", "ED.slots.forEach(function (s) {");
  s = must(s, "G.subLv = function () { return Math.floor(this.sv.jobs[this.sv.sub].lv / 2); };", "/* sub job level: half the main level, but never above the sub job's own level */\n  G.subLv = function () { return Math.min(Math.floor(this.main().lv / 2), this.sv.jobs[this.sv.sub].lv); };");
  s = must(s, "if (this.sv.jobs[this.sv.sub])", "if (this.sv.jobs[this.sv.sub])");
  s = must(s, "this.sv.tonics++; this.log('You steal a Herb Tonic from the '", "this.addItem('tonic'); this.log('You steal a Herb Tonic from the '");
  s = must(s, "G.ea = function (e) { var a = e.atk; if (e.buffs.berserk > this.t) a *= 1.3; return a; };", "G.ea = function (e) { var a = e.atk; if (e.buffs.berserk > this.t) a *= 1.3; if (e.buffs.pie > this.t) a += 3; return a; };");
  /* job change: pick a sub job if main would equal sub; the whole kit follows the new jobs */
  s = must(s, "    if (main === sub) { this.log('Main and sub job must differ.', 'sys'); return false; }", "    if (main === sub) { sub = this.sv.main !== main ? this.sv.main : Object.keys(ED.jobs).filter(function (j) { return j !== main; })[0]; }");
  s = must(s, "this.recalc(true);\n    this.log('Job set: '", "this.recalc(true); this.trusts.forEach(function (t) { var d = this.tdef(t.tid); this.setTrustLevel(t, d, this.main().lv); }, this);\n    this.log('Job set: '");
  s = must(s, "if (this.inCombat()) { this.log('Not while enemies are chasing you.', 'sys'); return false; }", "if (this.inCombat()) { this.log('Not while enemies are chasing you.', 'sys'); return false; }\n    if (main === this.sv.main && sub === this.sv.sub) return true;");
  s = must(s, "var emb = Math.max(1,", "if (d.mats) d.mats.forEach(function (dr) { if (Math.random() < dr[1]) self.give(dr[0]); });\n    var emb = Math.max(1,");
  s = must(s, "if (typeof module !== 'undefined') { module.exports = out; require('./world.js'); require('./town.js'); }", "if (typeof module !== 'undefined') { module.exports = out; require('./world.js'); require('./town.js'); require('./items.js'); }");
  return s;
});

ed('data.js', function (s) {
  s = must(s, "drops: [['tonic', 0.25], ['pelt', 0.1]], n2: 8 }", "drops: [['tonic', 0.12], ['pelt', 0.05], ['leather_cap', 0.04]], mats: [['hare_pelt', 0.55], ['sun_petal', 0.12]], n2: 8 }");
  s = must(s, "drops: [['tonic', 0.25], ['fang', 0.12], ['charm', 0.12]], n2: 5 }", "drops: [['tonic', 0.1], ['fang', 0.08], ['charm', 0.08], ['leather_boots', 0.04]], mats: [['gnasher_fang', 0.5], ['ember_shard', 0.14]], n2: 5 }");
  return s;
});

ed('world.js', function (s) {
  /* herbs to gather in Ashfield */
  s = must(s, "    lines: [{ x: 0, y: 600, w: 40, h: 150, to: 'town',", "    gather: [{ id: 'ash_petal1', x: Math.round(300 * K), y: Math.round(260 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }, { id: 'ash_petal2', x: Math.round(560 * K), y: Math.round(780 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }, { id: 'ash_petal3', x: Math.round(820 * K), y: Math.round(180 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }],\n    lines: [{ x: 0, y: 600, w: 40, h: 150, to: 'town',");
  return s;
});

ed('sprites.js', function (s) {
  var i = s.indexOf("  SP.fountain = function (f) {");
  var T = "  /* ---------- 16x16 item icons, drawn in code ---------- */\n" +
"  var IC = {};\n" +
"  SP.icon = function (id, it) {\n" +
"    if (IC[id]) return IC[id]; var c = cv(16, 16), g = c.getContext('2d'), R = function (x, y, w, h, col) { rect(g, x, y, w, h, col); }, tier = /bronze/.test(id) ? ['#c88a4a', '#e8b070'] : /steel|plate/.test(id) ? ['#c8d0e0', '#f0f4ff'] : /gold/.test(id) ? ['#e8c040', '#fff0a0'] : /silver/.test(id) ? ['#c0c8d4', '#ffffff'] : /iron|chain/.test(id) ? ['#9aa0b0', '#d0d6e4'] : ['#a07850', '#c8a070'];\n" +
"    var sl = it && it.slot;\n" +
"    if (sl === 'weapon') { R(7, 1, 2, 10, tier[0]); R(7, 1, 1, 10, tier[1]); R(4, 11, 8, 2, '#6a4a2a'); R(7, 13, 2, 3, '#4a3018'); }\n" +
"    else if (sl === 'sub') { R(3, 2, 10, 8, tier[0]); R(4, 10, 8, 2, tier[0]); R(6, 12, 4, 2, tier[0]); R(3, 2, 10, 2, tier[1]); R(7, 4, 2, 8, '#a83a2a'); }\n" +
"    else if (sl === 'head') { R(3, 4, 10, 7, tier[0]); R(3, 4, 10, 2, tier[1]); R(3, 9, 3, 4, tier[0]); R(10, 9, 3, 4, tier[0]); R(5, 8, 6, 2, '#1a1018'); }\n" +
"    else if (sl === 'body') { R(3, 3, 10, 11, tier[0]); R(1, 3, 3, 6, tier[0]); R(12, 3, 3, 6, tier[0]); R(6, 3, 4, 2, '#1a1018'); R(3, 3, 10, 2, tier[1]); R(3, 10, 10, 1, '#4a3a2a'); }\n" +
"    else if (sl === 'hands') { R(4, 3, 8, 8, tier[0]); R(3, 5, 2, 4, tier[0]); R(4, 11, 8, 3, tier[1]); R(5, 1, 1, 3, tier[0]); R(7, 1, 1, 3, tier[0]); R(9, 1, 1, 3, tier[0]); }\n" +
"    else if (sl === 'legs') { R(3, 2, 10, 4, tier[0]); R(3, 6, 4, 8, tier[0]); R(9, 6, 4, 8, tier[0]); R(3, 2, 10, 1, tier[1]); R(3, 13, 4, 1, tier[1]); R(9, 13, 4, 1, tier[1]); }\n" +
"    else if (sl === 'feet') { R(3, 3, 5, 9, tier[0]); R(3, 11, 10, 3, tier[0]); R(3, 3, 5, 1, tier[1]); R(3, 13, 10, 1, '#2a1a10'); }\n" +
"    else if (sl === 'ring') { R(5, 5, 6, 6, '#e8c040'); R(7, 7, 2, 2, '#00000000'); g.clearRect(7, 7, 2, 2); R(6, 2, 4, 3, '#ff6a30'); R(7, 2, 2, 1, '#ffe090'); }\n" +
"    else if (sl === 'charm') { R(7, 1, 2, 5, '#6a4a2a'); R(4, 6, 8, 8, '#c8a050'); R(5, 7, 6, 6, tier[1] === '#c8a070' ? '#e8d090' : tier[1]); R(7, 9, 2, 2, '#a83a2a'); }\n" +
"    else if (it && it.learn) { var sp = ED.abil[it.learn] && ED.abil[it.learn].kind === 'spell'; if (sp) { R(3, 2, 10, 12, '#e8d8a8'); R(3, 2, 10, 1, '#c8b078'); R(3, 13, 10, 1, '#c8b078'); R(5, 4, 6, 1, '#6a5a3a'); R(5, 6, 6, 1, '#6a5a3a'); R(5, 8, 4, 1, '#6a5a3a'); var el = (ED.abil[it.learn].el || it.learn); R(9, 9, 4, 4, /fire/.test(el) ? '#e04a20' : /blizz/.test(el) ? '#4a9ae0' : /stone/.test(el) ? '#a08050' : /gale/.test(el) ? '#40c080' : /thunder/.test(el) ? '#e0c020' : /cure|protect|smite/.test(el) ? '#f0f0d0' : '#9a7ae0'); } else { R(3, 2, 10, 12, '#6a3a2a'); R(3, 2, 2, 12, '#4a2a1a'); R(5, 4, 7, 1, '#e8d890'); R(5, 6, 7, 1, '#e8d890'); R(6, 9, 5, 4, '#c8a040'); } }\n" +
"    else if (id === 'tonic') { R(6, 1, 4, 3, '#a07850'); R(5, 4, 6, 2, '#d8d8e0'); R(3, 6, 10, 8, '#40b060'); R(4, 7, 3, 5, '#80e090'); }\n" +
"    else if (id === 'ether') { R(6, 1, 4, 3, '#a07850'); R(5, 4, 6, 2, '#d8d8e0'); R(3, 6, 10, 8, '#4a7ae0'); R(4, 7, 3, 5, '#90b8ff'); }\n" +
"    else if (id === 'hot_pie') { R(2, 6, 12, 7, '#c88a3a'); R(2, 5, 12, 2, '#e8aa5a'); R(4, 8, 2, 2, '#8a5a20'); R(9, 9, 2, 2, '#8a5a20'); R(2, 12, 12, 1, '#8a5a20'); }\n" +
"    else if (id === 'hare_pelt') { R(2, 4, 12, 9, '#e8883a'); R(3, 3, 10, 1, '#e8883a'); R(4, 6, 8, 5, '#f7b878'); R(2, 12, 3, 2, '#e8883a'); R(11, 12, 3, 2, '#e8883a'); }\n" +
"    else if (id === 'gnasher_fang') { R(5, 2, 6, 3, '#f4f0e0'); R(6, 5, 4, 4, '#f4f0e0'); R(7, 9, 2, 4, '#f4f0e0'); R(8, 13, 1, 2, '#f4f0e0'); R(5, 2, 1, 3, '#b8b4a0'); }\n" +
"    else if (id === 'sun_petal') { R(7, 8, 2, 7, '#3a8a3a'); R(5, 3, 6, 6, '#ffd040'); R(3, 5, 10, 2, '#ffd040'); R(7, 5, 2, 2, '#c07020'); }\n" +
"    else if (id === 'ember_shard') { R(7, 1, 2, 3, '#ffb040'); R(5, 4, 6, 4, '#ff7a20'); R(6, 8, 4, 4, '#d84a10'); R(7, 12, 2, 2, '#a83008'); R(6, 4, 2, 3, '#ffe090'); }\n" +
"    else if (it && it.key) { if (/lantern/.test(id)) { R(6, 1, 4, 2, '#6a5a3a'); R(4, 3, 8, 9, '#3a3a44'); R(5, 4, 6, 7, '#ffe090'); R(7, 5, 2, 4, '#ffffff'); R(4, 12, 8, 2, '#3a3a44'); } else if (/ward|stone|sigil/.test(id)) { R(4, 2, 8, 12, '#8a8a9a'); R(4, 2, 8, 2, '#b0b0c0'); R(6, 5, 4, 1, '#60e0ff'); R(7, 5, 2, 6, '#60e0ff'); R(5, 8, 6, 1, '#60e0ff'); } else if (/letter|note|seal|token/.test(id)) { R(2, 4, 12, 9, '#e8dcc0'); R(2, 4, 12, 1, '#b8a880'); R(7, 7, 2, 2, '#c03030'); } else if (/book/.test(id)) { R(3, 2, 10, 12, '#4a3a8a'); R(3, 2, 2, 12, '#2a1a5a'); R(6, 5, 5, 1, '#e8d890'); R(6, 8, 5, 3, '#c8a040'); } else { R(6, 2, 4, 4, '#e8c040'); R(7, 6, 2, 8, '#e8c040'); R(9, 10, 3, 2, '#e8c040'); R(9, 13, 2, 1, '#e8c040'); } }\n" +
"    else { R(3, 3, 10, 10, '#8a8a9a'); R(4, 4, 8, 8, '#b0b0c0'); }\n" +
"    IC[id] = outline(c, '#1a0f14').toDataURL(); return IC[id];\n" +
"  };\n";
  return s.slice(0, i) + T + s.slice(i);
});

ed('index.html', function (s) {
  s = must(s, '<div id="wallet"></div>', '<div id="wallet"></div>');
  s = must(s, '<div class="win" id="w-talk"', '<div class="win" id="w-inv" style="display:none"><div class="wt">Inventory <span class="wb"><button id="invclose" title="Close">x</button></span></div>\n    <div class="invwrap"><div class="invleft"><div class="invtabs"><button id="tab-items" class="on">Items</button><button id="tab-keys">Key Items</button> <span id="invcap"></span> <button id="invsort">Sort</button></div><div id="invgrid"></div><div id="invdetail"></div></div>\n    <div class="invright"><b>Equipment</b><div id="equip"></div><div class="sub" id="equipstats"></div></div></div></div>\n  <div class="win" id="w-talk"');
  s = must(s, '<div class="mrow"><b>Items</b> <span class="sub">(scrolls and manuals teach skills)</span><div id="invlist"></div></div>', '<div class="mrow"><button id="invbtn">Inventory (I)</button> <button id="questbtn" style="display:none">Quests (J)</button></div>');
  s = must(s, '<script src="town.js"></script>', '<script src="town.js"></script>\n<script src="items.js"></script>');
  return s;
});
ed('style.css', function (s) {
  return s + "\n#w-inv { left: 50%; top: 46%; transform: translate(-50%, -50%); width: 700px; z-index: 6; }\n.invwrap { display: flex; gap: 12px; } .invleft { flex: 1; } .invright { width: 220px; }\n.invtabs { display: flex; gap: 4px; align-items: center; margin-bottom: 4px; } .invtabs button.on { background: rgba(110, 130, 220, .9); } #invcap { margin-left: auto; color: #ffd890; }\n#invgrid { display: grid; grid-template-columns: repeat(6, 56px); gap: 3px; } .cell { position: relative; width: 56px; height: 52px; background: rgba(8, 12, 40, .8); border: 1px solid #3a4a88; border-radius: 3px; cursor: pointer; display: flex; align-items: center; justify-content: center; } .cell:hover { border-color: #a9bcf0; } .cell.sel { border-color: #ffd890; box-shadow: 0 0 6px #ffd890; }\n.cell img { width: 32px; height: 32px; image-rendering: pixelated; } .cell i { position: absolute; right: 3px; bottom: 1px; font-size: 11px; font-style: normal; color: #fff; text-shadow: 1px 1px #000; }\n#invdetail { margin-top: 6px; min-height: 70px; } #invdetail .btns { display: flex; gap: 6px; margin-top: 4px; }\n.eqrow { display: flex; align-items: center; gap: 6px; padding: 2px 3px; border-bottom: 1px solid rgba(169, 188, 240, .15); cursor: pointer; } .eqrow:hover { background: rgba(80, 100, 200, .25); } .eqrow img { width: 24px; height: 24px; image-rendering: pixelated; } .eqrow span.sl { width: 44px; color: #8d9bc4; font-size: 11px; }\n";
});
console.log('phase 2b data patched');
