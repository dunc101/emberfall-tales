/* v4 phase 2 UI: dialog window, shops, zone fade, clicking NPCs, town labels */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('index.html', function (s) {
  s = must(s, '<div class="win" id="tip"', '<div class="win" id="w-talk" style="display:none"><div id="talkname"></div><div id="talktext"></div><div id="talkchoices"></div><div id="talkhint">&#9660; Enter or click</div></div>\n  <div class="win" id="w-shop" style="display:none"><div class="wt"><span id="shopname">Shop</span> <span class="wb"><button id="shopclose" title="Close">x</button></span></div><div id="shophead"></div><div id="shoplist"></div></div>\n  <div id="zonename"></div>\n  <div class="win" id="tip"');
  s = must(s, '<script src="data.js"></script>', '<script src="data.js"></script>\n<script src="world.js"></script>');
  s = must(s, '<script src="assets/manifest.js"></script>', '<script src="town.js"></script>\n<script src="assets/manifest.js"></script>');
  s = must(s, '</body>', '<div id="fade"></div>\n</body>');
  return s;
});
ed('style.css', function (s) {
  return s + "\n#fade { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; z-index: 30; }\n" +
"#zonename { position: fixed; left: 50%; top: 22%; transform: translateX(-50%); z-index: 9; pointer-events: none; font: 600 30px Georgia, 'Times New Roman', serif; color: #ffe8b0; text-shadow: 0 2px 6px #000, 0 0 14px #ff9a3c; letter-spacing: 2px; opacity: 0; transition: opacity .8s; }\n" +
"#w-talk { left: 50%; bottom: 150px; transform: translateX(-50%); width: min(680px, 94vw); padding: 10px 14px 8px; z-index: 6; }\n" +
"#talkname { position: absolute; left: 12px; top: -13px; padding: 1px 12px; background: linear-gradient(180deg, #2a3c8a, #121c50); border: 1px solid #a9bcf0; border-radius: 5px; font-weight: 600; color: #ffe8b0; }\n" +
"#talktext { min-height: 54px; font-size: 14px; line-height: 1.5; padding-top: 4px; } #talkhint { text-align: right; color: #9fb4e8; font-size: 11px; animation: blink 1.2s infinite; } @keyframes blink { 50% { opacity: .3; } }\n" +
"#talkchoices { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } #talkchoices button { padding: 3px 14px; }\n" +
"#w-shop { left: 50%; top: 50%; transform: translate(-50%, -50%); width: 520px; max-height: 70vh; z-index: 6; display: flex; flex-direction: column; }\n" +
"#shophead { margin: 2px 0 6px; color: #ffd890; } #shoplist { overflow-y: auto; }\n" +
".shoprow { display: grid; grid-template-columns: 1fr 90px 100px; gap: 8px; align-items: center; padding: 2px 4px; border-bottom: 1px solid rgba(169, 188, 240, .15); } .shoprow:hover { background: rgba(80, 100, 200, .2); }\n" +
".shoprow .why { color: #8a93b0; font-size: 11px; } .shoprow .sp { text-align: right; color: #ffd890; } .shoprow button { width: 100%; }\n";
});

ed('game.js', function (s) {
  /* shots and autotest need the field zone */
  s = must(s, "var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25;", "if (g.zoneId !== 'ashfield') g.setZone('ashfield'); var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25;");
  s = must(s, "      var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0]; g.sv.main = 'BLM';", "      if (g.zoneId !== 'ashfield') g.setZone('ashfield'); var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0]; g.sv.main = 'BLM';");
  s = must(s, "      var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], j = g.sv.jobs.WAR;", "      if (g.zoneId !== 'ashfield') g.setZone('ashfield'); g.learnAll(); var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], j = g.sv.jobs.WAR;");
  s = must(s, "Math.max(12, Math.min(ED.W - 12, h.ground.x * S)), y = Math.max(40, Math.min(ED.H - 12, h.ground.z * S));", "Math.max(12, Math.min(g.Z.W - 12, h.ground.x * S)), y = Math.max(40, Math.min(g.Z.H - 12, h.ground.z * S));");
  s = must(s, "(g.inCamp() ? 'camp' : 'field')", "(g.Z.music === 'camp' ? 'camp' : 'field')");
  s = must(s, "(at camp: you can change)", "(in town: you can change)"); s = must(s, "(walk to the camp ring to change)", "(only inside the town)");
  s = must(s, "'You can only change jobs at the home camp.'", "'You can only change jobs inside the town.'");
  /* input: dialog first */
  s = must(s, "    var k = e.key.toLowerCase(); keys[k] = true;\n", "    var k = e.key.toLowerCase(); keys[k] = true;\n    if (inDialog()) { if (k === 'enter' || k === ' ' || k === 'e') { e.preventDefault(); if (talk) talkNext(); } else if (k === 'escape') { closeTalk(); closeShop(); } return; }\n    if (k === 't') { talkNearest(); return; }\n");
  s = must(s, "    if (h.mon) g.setTarget(h.mon);", "    if (h.npc) { goTalk(h.npc); return; }\n    if (h.mon) g.setTarget(h.mon);");
  s = must(s, "      var kx = (keys.d || keys.arrowright ? 1 : 0)", "      var dlg = inDialog(); if (dlg) g.p.dest = null; if (pendingTalk) { if (Math.hypot(g.p.x - pendingTalk.x, g.p.y - pendingTalk.y) < 58) { var pn = pendingTalk; pendingTalk = null; g.p.dest = null; openTalk(pn); } else if (!g.p.dest) pendingTalk = null; }\n      var kx = dlg ? 0 : (keys.d || keys.arrowright ? 1 : 0)");
  s = must(s, "ky = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), yw = R3.yaw();", "ky = dlg ? 0 : (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), yw = R3.yaw();");
  s = must(s, "var kx = dlg ? 0 : (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),", "var kx = dlg ? 0 : (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),");
  /* zone events: black fade + name */
  s = must(s, "      if (e.k === 'levelup') {", "      if (e.k === 'zone') { zoneIn(e.name); return; }\n      if (e.k === 'levelup') {");
  var i = s.indexOf("  /* ---------- panels");
  var T = "  /* ---------- town: dialog, shops, zone changes ---------- */\n" +
"  var talk = null, pendingTalk = null, shopId = null;\n" +
"  function inDialog() { return !!talk || !!shopId; }\n" +
"  function zoneIn(name) {\n" +
"    var f = $('fade'), z = $('zonename'); f.style.transition = 'none'; f.style.opacity = 1; closeTalk(); closeShop(); pendingTalk = null; hideTip();\n" +
"    setTimeout(function () { f.style.transition = 'opacity .7s'; f.style.opacity = 0; z.textContent = name; z.style.opacity = 1; setTimeout(function () { z.style.opacity = 0; }, 2400); }, 260);\n" +
"  }\n" +
"  function openTalk(n) { if (talk) return; var conv = g.talk(n); talk = { n: n, conv: conv, page: 0 }; closeShop(); g.p.dest = null; Snd.play('click'); renderTalk(); }\n" +
"  function renderTalk() {\n" +
"    var w = $('w-talk'); if (!talk) { w.style.display = 'none'; return; } var c = talk.conv, last = talk.page >= c.pages.length - 1;\n" +
"    $('talkname').textContent = c.name; $('talktext').textContent = c.pages[talk.page]; $('talkchoices').innerHTML = last ? c.choices.map(function (ch, i) { return '<button data-i=\"' + i + '\">' + ch.t + '</button>'; }).join('') : '';\n" +
"    $('talkhint').style.display = last && c.choices.length ? 'none' : 'block'; w.style.display = 'block';\n" +
"  }\n" +
"  function talkNext() { if (!talk) return; var c = talk.conv; if (talk.page < c.pages.length - 1) { talk.page++; renderTalk(); Snd.play('click'); } else if (!c.choices.length) closeTalk(); }\n" +
"  function closeTalk() { talk = null; renderTalk(); }\n" +
"  $('w-talk').addEventListener('click', function (e) { var i = e.target.dataset && e.target.dataset.i; if (i != null && talk) { Snd.play('click'); doChoice(talk.conv.choices[+i]); } else if (talk && e.target.tagName !== 'BUTTON') talkNext(); });\n" +
"  function doChoice(ch) {\n" +
"    if (ch.run) { var nx = ch.run(); if (nx) { talk.conv = nx; talk.page = 0; renderTalk(); } else closeTalk(); return; }\n" +
"    if (ch.act === 'shop') { var id = ch.arg; closeTalk(); openShop(id); }\n" +
"    else if (ch.act === 'rest') { var ok = g.rest(); talk.conv = { name: talk.conv.name, pages: [ok ? 'Sleep well. You wake up rested, and your game is saved.' : 'Sorry, a bed costs Embers and you are short.'], choices: [] }; talk.page = 0; renderTalk(); }\n" +
"    else if (ch.act === 'chat') { var keep = talk.conv.choices; talk.conv = { name: talk.conv.name, pages: [g.chat(talk.n.npc)], choices: keep }; talk.page = 0; renderTalk(); }\n" +
"    else closeTalk();\n" +
"  }\n" +
"  function goTalk(n) { if (Math.hypot(g.p.x - n.x, g.p.y - n.y) < 64) { openTalk(n); return; } g.p.dest = { x: n.x, y: n.y + 34 }; R3.mark(n.x / S, (n.y + 34) / S); pendingTalk = n; }\n" +
"  function talkNearest() { var best = null, bd = 90; g.npcs.forEach(function (n) { var d = Math.hypot(g.p.x - n.x, g.p.y - n.y); if (d < bd) { bd = d; best = n; } }); if (best) openTalk(best); }\n" +
"  function itemTip(id) {\n" +
"    var it = ED.items[id]; if (it.learn) return skillTip(ED.abil[it.learn] ? 'abil' : 'ws', it.learn);\n" +
"    var lines = ['dmg', 'def', 'atk', 'hp', 'mp'].filter(function (k) { return it[k]; }).map(function (k) { return row({ dmg: 'Weapon damage', def: 'Defense', atk: 'Attack', hp: 'Max HP', mp: 'Max MP' }[k], '+' + it[k]); }).join('');\n" +
"    return '<div class=\"tt-h\"><b>' + it.n + '</b><span>' + (it.slot ? it.slot : 'Item') + '</span></div><div class=\"tt-b\">' + (it.d || (it.slot ? 'Equip it to raise your stats. A better piece replaces the old one.' : '')) + '</div>' + lines;\n" +
"  }\n" +
"  function openShop(id) { shopId = id; g.p.dest = null; renderShop(); $('w-shop').style.display = 'flex'; }\n" +
"  function closeShop() { shopId = null; $('w-shop').style.display = 'none'; hideTip(); }\n" +
"  function renderShop() {\n" +
"    if (!shopId) return; var sh = ED.shops[shopId], ids = Object.keys(sh.items).sort(function (a, b) { return sh.items[a] - sh.items[b]; }), out = '';\n" +
"    $('shopname').textContent = sh.n; $('shophead').innerHTML = 'Your Embers: ' + COIN + g.sv.embers;\n" +
"    ids.forEach(function (id) { var it = ED.items[id], pr = sh.items[id], why = g.cantBuy(id, pr); out += '<div class=\"shoprow\" data-id=\"' + id + '\"><span>' + it.n + (why && why !== 'Not enough Embers' ? ' <span class=\"why\">' + why + '</span>' : '') + '</span><span class=\"sp\">' + COIN + pr + '</span><button data-id=\"' + id + '\" data-p=\"' + pr + '\"' + (why ? ' disabled' : '') + '>' + (why === 'Already known' ? 'Known' : why === 'No better than yours' ? 'Owned' : 'Buy') + '</button></div>'; });\n" +
"    var sc = $('shoplist').scrollTop; $('shoplist').innerHTML = out; $('shoplist').scrollTop = sc;\n" +
"  }\n" +
"  $('shoplist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.id; if (id && e.target.tagName === 'BUTTON') { if (g.buy(id, +e.target.dataset.p)) { Snd.play('learn'); } renderShop(); invSig = ''; skSig = ''; sig = ''; } });\n" +
"  $('shoplist').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.shoprow') : null; if (!r) hideTip(); else showTip('shop:' + r.dataset.id, function () { return itemTip(r.dataset.id); }, e); });\n" +
"  $('shoplist').addEventListener('mouseleave', hideTip); $('shopclose').onclick = closeShop;\n\n";
  s = s.slice(0, i) + T + s.slice(i);
  s = must(s, "buildHotbar(); $('wallet').innerHTML = COIN + g.sv.embers + ' Embers';", "buildHotbar(); $('wallet').innerHTML = COIN + g.sv.embers + ' Embers'; if (shopId) $('shophead').innerHTML = 'Your Embers: ' + COIN + g.sv.embers; if (talk && Math.hypot(g.p.x - talk.n.x, g.p.y - talk.n.y) > 140) closeTalk(); if (shopId && Math.hypot(g.p.x - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].x, g.p.y - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].y) > 160) closeShop();");
  /* HUD: names of townsfolk and buildings */
  s = must(s, "    g.mons.forEach(function (m) { if (!m.dead && Math.hypot(m.x - g.p.x, m.y - g.p.y) < 900) label(m); });", "    g.mons.forEach(function (m) { if (!m.dead && Math.hypot(m.x - g.p.x, m.y - g.p.y) < 900) label(m); });\n    ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 3; ox.font = '11px sans-serif';\n    g.npcs.forEach(function (n) { var d = Math.hypot(n.x - g.p.x, n.y - g.p.y); if (d > 280) return; var o = R3.project(n.x / S, 62 / S, n.y / S); ox.fillStyle = '#9fe8a0'; ox.fillText(n.name, o.x, o.y); if (g.questMarker) { var mk = g.questMarker(n); if (mk) { ox.font = 'bold 26px sans-serif'; ox.fillStyle = mk === '!' ? '#ffe040' : '#7fd0ff'; ox.strokeStyle = '#000'; ox.lineWidth = 4; var by = o.y - 16 - Math.abs(Math.sin(g.t * 4)) * 5; ox.strokeText(mk, o.x, by); ox.fillText(mk, o.x, by); ox.font = '11px sans-serif'; } } });\n    (g.Z.buildings || []).forEach(function (b) { var d = Math.hypot(b.x + b.w / 2 - g.p.x, b.y - g.p.y); if (d > 420) return; var o = R3.project((b.x + b.w / 2) / S, (b.h + 10) / S, b.y / S); ox.fillStyle = '#ffe8b0'; ox.fillText(b.name, o.x, o.y); });\n    ox.shadowBlur = 0; ox.textAlign = 'left';");
  return s;
});
console.log('phase 2 ui patched');
