/* v4 phase 3: quest log window, tracker, locked trusts, gated zone lines, quest tests */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('quests.js', function (s) { return must(s, "self.main().lv >= q.lv - 0 &&", "self.topLv() >= q.lv &&").replace("  G.qDone = function", "  G.topLv = function () { var j = this.sv.jobs; return Math.max.apply(null, Object.keys(j).map(function (k) { return j[k].lv; })); };\n  G.qDone = function"); });
ed('core.js', function (s) { return must(s, "require('./items.js'); }", "require('./items.js'); require('./quests.js'); }"); });
ed('town.js', function (s) {
  return must(s, "if (p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) { this.setZone(l.to, l.sx, l.sy); break; } } }",
    "if (p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) { if (l.req && !this.qDone(l.req)) { if (!(this.blockCd > 0)) { this.log(l.block || 'The way is blocked.', 'sys'); this.blockCd = 5; } p.dest = null; var Z = this.Z, dx = Z.W / 2 - p.x, dy = Z.H / 2 - p.y, dl = Math.hypot(dx, dy) || 1; p.x += dx / dl * 70; p.y += dy / dl * 70; this.lineCd = 0.6; break; } this.setZone(l.to, l.sx, l.sy); break; } } }\n    if (this.blockCd > 0) this.blockCd -= dt;");
});
ed('index.html', function (s) {
  s = must(s, '<div class="win" id="w-talk"', '<div class="win" id="w-quest" style="display:none"><div class="wt">Quest Log <span class="wb"><button id="questclose" title="Close">x</button></span></div><div id="questlist"></div></div>\n  <div class="win" id="tracker" style="display:none"></div>\n  <div class="win" id="w-talk"');
  s = must(s, '<script src="items.js"></script>', '<script src="items.js"></script>\n<script src="quests.js"></script>');
  s = must(s, '<button id="questbtn" style="display:none">Quests (J)</button>', '<button id="questbtn">Quests (J)</button>');
  return s;
});
ed('style.css', function (s) {
  return s + "\n#w-quest { left: 50%; top: 46%; transform: translate(-50%, -50%); width: 560px; max-height: 70vh; overflow-y: auto; z-index: 6; }\n.qq { margin: 6px 0 10px; padding-bottom: 6px; border-bottom: 1px solid rgba(169, 188, 240, .2); } .qq h4 { margin: 0 0 3px; color: #ffe8b0; font-size: 13px; } .qq .tag { font-size: 10px; letter-spacing: 1px; color: #9fb4e8; margin-left: 6px; text-transform: uppercase; }\n.qs { font-size: 12px; padding-left: 12px; color: #8d9bc4; } .qs.done { color: #7fd09a; text-decoration: line-through; } .qs.cur { color: #ffffff; font-weight: 600; }\n#tracker { left: 10px; top: 10px; max-width: 300px; font-size: 12px; pointer-events: none; padding: 4px 8px; } #tracker b { color: #ffe8b0; } #tracker div { color: #cfd8f8; }\n#trusts button.locked { opacity: .55; filter: grayscale(.7); }\n";
});
ed('game.js', function (s) {
  var i = s.indexOf("  /* ---------- panels");
  s = s.slice(0, i) +
"  /* ---------- quest log (J) and tracker ---------- */\n" +
"  function questOpen() { return $('w-quest').style.display !== 'none'; }\n" +
"  function toggleQuest(show) { var on = show === undefined ? !questOpen() : show; $('w-quest').style.display = on ? 'block' : 'none'; qSig = ''; if (on) renderQuest(); }\n" +
"  var qSig = '';\n" +
"  function renderQuest() {\n" +
"    var sig = JSON.stringify(g.sv.quests) + g.count('hot_pie') + Object.keys(g.sv.inv).length + g.zoneId; if (sig === qSig && !questOpen()) { return; } qSig = sig; var act = g.qActiveIds(), out = '';\n" +
"    act.forEach(function (id) { var q = ED.quests[id], s = g.sv.quests[id]; out += '<div class=\"qq\"><h4>' + q.n + '<span class=\"tag\">' + q.kind + '</span></h4>'; q.steps.forEach(function (st, i) { out += '<div class=\"qs ' + (i < s.s ? 'done' : i === s.s ? 'cur' : '') + '\">' + (i < s.s ? '&#10003; ' : i === s.s ? '&#9654; ' : '&#9675; ') + (i === s.s ? g.qText(id) : st.txt) + '</div>'; }); out += '<div class=\"sub\" style=\"padding-left:12px;margin-top:2px\">' + q.hint + '</div></div>'; });\n" +
"    if (!act.length) out += '<div class=\"sub\">No active quests. Look for people with a yellow ! over their heads in town.</div>';\n" +
"    var done = Object.keys(g.sv.quests).filter(function (k) { return g.sv.quests[k].done && ED.quests[k]; }); out += '<div class=\"qq\"><h4>Completed (' + done.length + ')</h4>' + (done.map(function (k) { return '<div class=\"qs done\">' + ED.quests[k].n + '</div>'; }).join('') || '<div class=\"sub\">None yet.</div>') + '</div>';\n" +
"    $('questlist').innerHTML = out;\n" +
"    var tr = act.slice(0, 3).map(function (id) { return '<b>' + ED.quests[id].n + '</b><div>' + g.qText(id) + '</div>'; }).join(''); $('tracker').innerHTML = tr; $('tracker').style.display = tr && !inDialog() ? 'block' : 'none';\n" +
"  }\n" +
"  $('questclose').onclick = function () { toggleQuest(false); }; $('questbtn').onclick = function () { toggleQuest(); };\n\n" + s.slice(i);
  s = must(s, "    else if (k === 'i') toggleInv();", "    else if (k === 'i') toggleInv();\n    else if (k === 'j') toggleQuest();");
  s = must(s, "else if (k === 'escape') { if (invOpen()) toggleInv(false);", "else if (k === 'escape') { if (questOpen()) toggleQuest(false); else if (invOpen()) toggleInv(false);");
  s = must(s, "buildHotbar(); $('wallet').innerHTML", "buildHotbar(); renderQuest(); $('wallet').innerHTML");
  /* locked trusts are greyed */
  s = must(s, "    [].forEach.call($('trusts').children, function (b) { b.className = tids.indexOf(b.dataset.id) >= 0 ? 'on' : ''; });", "    [].forEach.call($('trusts').children, function (b) { var lk = !g.sv.tr[b.dataset.id], d = g.tdef(b.dataset.id); b.className = (tids.indexOf(b.dataset.id) >= 0 ? 'on' : '') + (lk ? ' locked' : ''); var tx = lk ? d.n.split(' ')[0] + ': locked, see quest' : d.n.split(' ')[0] + ' - ' + ED.jobName(d.job); if (b.textContent !== tx) b.textContent = tx; });");
  s = must(s, "+ list + row('Summon time', '5 seconds (stand still)');", "+ list + row('Summon time', '5 seconds (stand still)') + (g.sv.tr[tid] ? '' : '<div class=\"tt-lock\">Locked. Finish \"' + ED.quests[ED.trustQuest[tid]].n + '\" in town (' + d.questHint + ').</div>');");
  return s;
});
ed('render2d.js', function (s) {
  return must(s, "    else if (k === 'arrow')", "    else if (k === 'wardlight') { var wx = e.x.x, wy = e.x.y; ring(wx, wy, 0, 6, 120, 1.1, '#60e0ff'); ring(wx, wy, 0, 4, 80, 0.9, '#ffffff'); blob(wx, wy, 30, 44, 0.9, ['#ffffff', '#a0f0ff', '#40c0ff']); burst(wx, wy, 20, 44, ['#60e0ff', '#ffffff', '#a0f0ff'], { sp: 150, up: 150, life: 1.1, s: 2, sh: 'star' }); lvs.push({ e: { x: wx, y: wy }, t: 0, life: 2, small: false, ring: true }); shake = Math.max(shake, 4); }\n    else if (k === 'arrow')");
});
ed('audio.js', function (s) {
  return must(s, "  S.learn = function (t) {", "  S.quest = function (t) { [659, 784, 988].forEach(function (f, i) { tone(f, t + i * 0.1, 0.6, 'triangle', 0.09); }); tone(1319, t + 0.35, 0.8, 'sine', 0.06); };\n  S.wardlight = function (t) { [523, 784, 1047, 1568].forEach(function (f, i) { tone(f, t + i * 0.12, 1.2, 'sine', 0.09); }); noise(t, 0.8, 0.18, 'bandpass', 400, 5000); tone(80, t, 0.8, 'sine', 0.3, 40); };\n  S.learn = function (t) {");
});
ed('test.js', function (s) {
  var i = s.indexOf("console.log('bodies closer than");
  return s.slice(0, i) +
"/* quests: offer, kills, hand-in, trust unlock; items; zone gates */\n" +
"(function () {\n" +
"  var C4 = require('./core.js'), g = new C4.Game(null), E = C4.ED; g.log = function () { }; g.setZone('town');\n" +
"  function npc(id) { return g.npcs.filter(function (n) { return n.npcId === id; })[0]; }\n" +
"  assert(!g.sv.tr.tank, 'Orsa starts locked'); g.summon('tank', true); assert.strictEqual(g.trusts.length, 0, 'a locked trust cannot be summoned');\n" +
"  assert.strictEqual(g.questMarker(npc('hale')), '!', 'quest giver shows a !'); var conv = g.talk(npc('hale')); assert(conv.choices[0].t === 'Accept quest', 'offer'); conv.choices[0].run(); assert(g.sv.quests.tr_orsa && !g.sv.quests.tr_orsa.done, 'quest started');\n" +
"  g.setZone('ashfield'); var emb0 = g.sv.embers; for (var i = 0; i < 3; i++) { var m = g.mons.filter(function (x) { return x.kind === 'hare' && !x.dead; })[0]; g.monDied(m); m.dead = true; }\n" +
"  assert.strictEqual(g.qStep('tr_orsa').t, 'talk', 'three kills moved to the report step'); g.setZone('town'); assert.strictEqual(g.questMarker(npc('hale')), '?', 'report marker');\n" +
"  g.talk(npc('hale')); assert(g.qDone('tr_orsa') && g.sv.tr.tank, 'turn-in finishes the quest and unlocks Orsa'); assert(g.sv.embers >= emb0 + 60, 'quest pays Embers'); g.summon('tank', true); assert.strictEqual(g.trusts.length, 1, 'unlocked trust can be summoned');\n" +
"  /* an item quest: buy, hand in; a key item used at a place */\n" +
"  g.sv.embers = 500; var c2 = g.talk(npc('wynn')); c2.choices.filter(function (c) { return c.run; })[0].run(); assert(g.sv.quests.S1, 'S1 accepted'); g.buy('hot_pie', 18); g.buy('hot_pie', 18); g.questTick(); assert.strictEqual(g.qStep('S1').t, 'deliver', 'collecting 2 pies advances'); g.talk(npc('lio')); assert(g.qDone('S1') && g.count('hot_pie') === 0, 'giving the pies completes S1');\n" +
"  g.sv.jobs.WAR.lv = 5; g.talk(npc('elder')).choices[0].run(); g.talk(npc('brenn')); assert.strictEqual(g.sv.quests.M1.s, 1, 'letter delivered to Brenn'); assert.strictEqual(g.count('elder_letter'), 0);\n" +
"  g.setZone('ashfield'); for (i = 0; i < 4; i++) { var j = g.mons.filter(function (x) { return x.kind === 'jackal' && !x.dead; })[0]; g.monDied(j); j.dead = true; } g.setZone('town'); g.talk(npc('elder')); assert(g.qDone('M1'), 'M1 done');\n" +
"  g.talk(npc('elder')).choices[0].run(); assert.strictEqual(g.count('ward_stone'), 1, 'M2 gives the Warding Stone'); g.setZone('ashfield'); g.p.x = 100; g.p.y = 100; assert(g.useItem('ward_stone') === true && g.count('ward_stone') === 1, 'cannot use the stone away from the shrine'); g.p.x = 1900; g.p.y = 760; assert(g.useItem('ward_stone') && g.sv.quests.M2.s === 1, 'using the stone at the shrine advances M2');\n" +
"  /* zone gates and every zone loads */\n" +
"  g.setZone('town'); g.p.x = 700; g.p.y = 20; g.lineCd = 0; g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.zoneId, 'town', 'the north gate is sealed until Light the Ward is done'); g.sv.quests.M2 = { done: 1 }; g.p.x = 700; g.p.y = 20; g.lineCd = 0; g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.zoneId, 'whisper', 'north gate opens after M2');\n" +
"  ['town', 'ashfield', 'whisper', 'scorch'].forEach(function (z) { g.setZone(z); assert(g.Z.name && g.p.x > 0 && g.p.y > 0 && g.Z.lines.length, z + ' loads'); g.step(0.1, { dx: 0, dy: 0 }); });\n" +
"  g.setZone('scorch'); assert(g.mons.some(function (m) { return m.kind === 'boss'; }), 'the boss lives in Scorched Pass');\n" +
"  Object.keys(E.quests).forEach(function (id) { var q = E.quests[id]; assert(q.steps.length && q.rw && q.offer, id + ' is complete'); q.steps.forEach(function (st) { if (st.kind) assert(E.mons[st.kind], id + ': unknown monster ' + st.kind); if (st.item) assert(E.items[st.item], id + ': unknown item ' + st.item); }); Object.keys(q.rw.items || {}).forEach(function (k) { assert(E.items[k], id + ': unknown reward ' + k); }); });\n" +
"  assert(Object.keys(E.quests).length >= 12, 'at least 12 quests');\n" +
"  console.log('quest, zone and gate tests OK');\n" +
"})();\n" + s.slice(i);
});
console.log('phase 3 patched');
