/* one-off patch used while building v3.3 (skill tooltips); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('data.js', function (s) {
  var i = s.indexOf('if (typeof module');
  var B = "/* ---- skill blurbs for the hover tooltips (ty = tag, rng = range, enm = enmity, fx = effect; damage and heal numbers are worked out in the game) ---- */\n" +
"(function () {\n" +
"  var A = {\n" +
"    provoke: { ty: 'Ability', rng: 'Ranged', enm: 'High: big burst that fades, small part stays', fx: 'You jump to the top of its hate list at once', blurb: 'Taunts the enemy so it attacks you. Big burst of enmity.' },\n" +
"    berserk: { ty: 'Ability', rng: 'Self', enm: 'None', fx: '+30% attack, -20% defense for 30s', blurb: 'Fly into a rage: you hit harder but take more damage for a short time.' },\n" +
"    cure: { ty: 'White Magic', rng: 'Party member with the lowest HP%', enm: 'Medium (healing adds enmity)', fx: 'heal', blurb: 'Restores HP to the party member who needs it most.' },\n" +
"    protect: { ty: 'White Magic', rng: 'Whole party', enm: 'Low', fx: '+25% defense (+6) for 3 min', blurb: 'Wraps the whole party in a ward that raises defense.' },\n" +
"    fire: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', el: 'fire', blurb: 'Hurls a ball of fire. Hits fire-weak monsters hard, and can magic burst right after a skillchain.' },\n" +
"    blizzard: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', el: 'blizzard', blurb: 'Hurls ice shards. Cheaper than Fire. Hits ice-weak monsters hard, and can magic burst after a skillchain.' },\n" +
"    sleep: { ty: 'Black Magic', rng: 'Ranged', enm: 'Low', fx: 'Sleeps the target for 20s. Any damage wakes it', el: 'sleep', blurb: 'Puts the target to sleep so you can rest, run or pick another fight.' },\n" +
"    sneak: { ty: 'Ability', rng: 'Self', enm: 'Medium, on the hit', fx: 'Next hit or weapon skill: double-damage critical', blurb: 'Slip into the shadows. Your next strike hits for double and adds enmity.' },\n" +
"    steal: { ty: 'Ability', rng: 'Melee', enm: 'Low', fx: '65% to take a Herb Tonic, once per monster', blurb: 'Try to lift an item from the enemy.' },\n" +
"    flash: { ty: 'Ability', rng: 'Ranged', enm: 'High: big burst that fades, small part stays', fx: 'Blinds the target with light', blurb: \"A dazzling flash from the shield. Pulls the monster's attention onto the Paladin.\" },\n" +
"    shieldbash: { ty: 'Ability', rng: 'Melee', enm: 'Medium', fx: 'Stuns for 3s', blurb: 'Slams the shield into the target and stuns it.' },\n" +
"    sentinel: { ty: 'Ability', rng: 'Self', enm: 'None', fx: 'Damage taken is halved for 10s', blurb: 'Braces behind the shield and takes half damage.' }\n" +
"  }, W = {\n" +
"    cleave: 'A wide sweeping axe cut.', skull: 'A crushing overhead smash.', crack: 'A sharp staff strike to the head.', spark: 'A crackling rap with the rod.',\n" +
"    flurry: 'A quick flurry of dagger stabs.', shade: 'A slash out of the shadows.', bash: 'A heavy shield strike (Paladin Trust).', pierce: 'An arrow that punches through armor (Ranger Trust).'\n" +
"  };\n" +
"  Object.keys(A).forEach(function (k) { for (var f in A[k]) ED.abil[k][f] = A[k][f]; });\n" +
"  Object.keys(W).forEach(function (k) { ED.ws[k].blurb = W[k]; });\n" +
"  var SK = { tank: ['flash', 'shieldbash', 'sentinel', 'cure', 'bash'], healer: ['cure', 'protect'], mage: ['fire', 'blizzard'], ranger: ['pierce'] };\n" +
"  ED.trusts.forEach(function (t) { t.skills = SK[t.id]; });\n" +
"})();\n";
  return s.slice(0, i) + B + s.slice(i);
});

ed('index.html', function (s) {
  s = must(s, '<button class="win" id="menubtn">', '<div class="win" id="tip" style="display:none"></div>\n  <button class="win" id="menubtn">');
  s = must(s, '<div class="mrow"><b>Gear</b>', '<div class="mrow"><b>Skills</b> <span class="sub">(hover for details)</span><div id="skilllist"></div></div>\n    <div class="mrow"><b>Gear</b>');
  return s;
});
ed('style.css', function (s) {
  return s + "\n#tip { position: fixed; z-index: 20; pointer-events: none; max-width: 310px; padding: 6px 10px 8px; }\n" +
".tt-h { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; border-bottom: 1px solid rgba(169, 188, 240, .35); margin-bottom: 4px; padding-bottom: 2px; }\n" +
".tt-h b { font-size: 14px; } .tt-h span { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: #9fb4e8; }\n" +
".tt-b { margin: 3px 0 5px; color: #dfe6ff; } .tt-l { display: flex; justify-content: space-between; gap: 14px; font-size: 11px; color: #9aa6c8; } .tt-l b { color: #e6ecff; font-weight: 600; text-align: right; }\n" +
".tt-lock { color: #8a93b0; } .tt-sub { color: #ffd27a; font-size: 10px; }\n" +
"#skilllist { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 3px; } .sk { padding: 1px 7px; border: 1px solid #5a6aa8; border-radius: 3px; background: rgba(20, 28, 70, .8); cursor: help; font-size: 11px; }\n" +
".sk.locked { opacity: .5; } .sk.sub { border-color: #b08a40; } .sk i { color: #8d9bc4; font-style: normal; font-size: 10px; }\n" +
".pm[data-tid] { cursor: help; }\n";
});

ed('game.js', function (s) {
  s = must(s, "<div class=\"pm' + (eng ? ' eng' : '') + '\">", "<div class=\"pm' + (eng ? ' eng' : '') + '\" data-tid=\"' + (e.tid || '') + '\">");
  /* hotbar: tooltip per button */
  s = must(s, "    function add(label, sub, fn, st) {", "    function add(label, sub, fn, st, tkind, tid) {");
  s = must(s, "b.onclick = fn; b.title = sub; bar.appendChild(b);", "b.onclick = fn; bindTip(b, 'hb:' + tid, function () { return skillTip(tkind, tid); }); bar.appendChild(b);");
  s = must(s, "return { f: Math.min(1, tp / 1000), txt: tp >= 1000 ? 'READY' : 'TP ' + Math.floor(tp), ready: tp >= 1000, tp: true }; }); });", "return { f: Math.min(1, tp / 1000), txt: tp >= 1000 ? 'READY' : 'TP ' + Math.floor(tp), ready: tp >= 1000, tp: true }; }, 'ws', id); });");
  s = must(s, "txt: cd ? Math.ceil(c) + 's' : '', ready: !cd, short: g.p.mp < a.mp }; });", "txt: cd ? Math.ceil(c) + 's' : '', ready: !cd, short: g.p.mp < a.mp }; }, 'abil', id);");
  s = must(s, "hot = []; var bar = $('hotbar'); bar.innerHTML = '';", "hideTip(); hot = []; var bar = $('hotbar'); bar.innerHTML = '';");
  /* trust buttons: role tooltip */
  s = must(s, "b.dataset.id = t.id;", "b.dataset.id = t.id; bindTip(b, 't:' + t.id, function () { return trustTip(t.id); });");
  s = must(s, "b.title = t.n + ' (' + ED.jobName(t.job) + '). ' + t.tip + ' Click to summon or dismiss.';", "");
  var i = s.indexOf("  /* ---------- panels");
  var T = "  /* ---------- skill tooltips ---------- */\n" +
"  var tipEl = $('tip'), tipKey = null, ELC = { fire: '#ff9a50', blizzard: '#8fd8ff', cure: '#7fffa0', protect: '#9fe0ff', sleep: '#c0b0ff' };\n" +
"  function showTip(key, fn, ev) {\n" +
"    if (tipKey !== key) { tipEl.innerHTML = fn(); tipKey = key; }\n" +
"    tipEl.style.display = 'block'; var w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = ev.clientX + 16, y = ev.clientY + 18;\n" +
"    if (x + w > window.innerWidth - 6) x = ev.clientX - w - 12; if (y + h > window.innerHeight - 6) y = ev.clientY - h - 14;\n" +
"    tipEl.style.left = Math.max(4, x) + 'px'; tipEl.style.top = Math.max(4, y) + 'px';\n" +
"  }\n" +
"  function hideTip() { tipEl.style.display = 'none'; tipKey = null; }\n" +
"  function bindTip(el, key, fn) { el.addEventListener('mouseenter', function (e) { showTip(key, fn, e); }); el.addEventListener('mousemove', function (e) { showTip(key, fn, e); }); el.addEventListener('mouseleave', hideTip); }\n" +
"  function row(l, v) { return '<div class=\"tt-l\"><span>' + l + '</span><b>' + v + '</b></div>'; }\n" +
"  function skillTip(kind, id) {\n" +
"    var p = g.p, h, lines = '', locked = false, subTag = '', need = 0, col = '#e6ecff', tag, name, blurb, lv;\n" +
"    if (kind === 'ws') {\n" +
"      var w = ED.ws[id]; name = w.n; tag = 'Weapon Skill'; blurb = w.blurb; need = w.lvl; locked = g.main().lv < w.lvl; lv = g.main().lv;\n" +
"      var base = Math.round((p.wdmg + g.ea(p)) * w.mod), combos = Object.keys(ED.chain).filter(function (k) { return k.split('+').indexOf(w.prop) >= 0; }).slice(0, 3).map(function (k) { return ED.chain[k]; });\n" +
"      lines = row('Cost', '1000+ TP (all of it is used)') + row('Range', 'Melee') + row('Damage', 'about ' + base + ' at 1000 TP') + row('TP scaling', 'x1.0 at 1000, x1.5 at 2000, x2.0 at 3000') + row('Skillchain property', w.prop) + row('Can chain into', combos.join(', ')) + row('Enmity', 'Medium');\n" +
"    } else {\n" +
"      var a = ED.abil[id]; name = a.n; tag = a.ty || 'Ability'; blurb = a.blurb; need = a.lvl; col = ELC[id] || (ED.jobs[a.job] ? ED.jobs[a.job].col : '#e6ecff');\n" +
"      var main = a.job === g.sv.main, sub = a.job === g.sv.sub; locked = !g.abilLv(id); lv = locked ? a.lvl : g.abilLv(id);\n" +
"      if (sub) subTag = '<div class=\"tt-sub\">Sub job skill: ' + ED.jobName(a.job) + ' at half level</div>';\n" +
"      var fx = a.fx; if (fx === 'heal') fx = 'Heals about ' + Math.round(20 + 7 * lv) + ' HP'; else if (fx === 'nuke') fx = 'About ' + Math.round((12 + 3.5 * lv) * (id === 'blizzard' ? 0.85 : 1)) + ' damage (x1.5 vs weak, x1.7 on a burst)';\n" +
"      lines = row('Cost', a.mp ? a.mp + ' MP' : 'None') + row('Cast time', a.cast ? a.cast + 's' : 'Instant') + row('Recast', a.cd + 's') + row('Range', a.rng) + row('Enmity', a.enm) + (fx ? row('Effect', fx) : '');\n" +
"    }\n" +
"    if (locked) { var j = kind === 'ws' ? g.sv.main : (ED.abil[id].job); var sj = ED.abil[id] && ED.abil[id].job === g.sv.sub; h = '<div class=\"tt-lock\">Learn at Lv ' + need + (sj ? ' of your sub job (your main level must be ' + need * 2 + ')' : '') + '</div>'; } else h = '';\n" +
"    return '<div class=\"tt-h\"><b style=\"color:' + col + '\">' + name + '</b><span>' + tag + '</span></div><div class=\"tt-b' + (locked ? ' tt-lock' : '') + '\">' + blurb + '</div>' + subTag + h + lines;\n" +
"  }\n" +
"  function trustTip(tid) {\n" +
"    var d = g.tdef(tid), list = d.skills.map(function (k) { var o = ED.abil[k] || ED.ws[k]; return row(o.n, (ED.abil[k] ? '' : 'WS: ') + o.blurb.replace(/\\.$/, '')); }).join('');\n" +
"    return '<div class=\"tt-h\"><b>' + d.n + '</b><span>' + ED.jobName(d.job) + ' - ' + d.role + '</span></div><div class=\"tt-b\">' + d.tip + '</div>' + list;\n" +
"  }\n" +
"  $('party').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.pm') : null, tid = r && r.dataset.tid; if (!tid) hideTip(); else showTip('t:' + tid, function () { return trustTip(tid); }, e); });\n" +
"  $('party').addEventListener('mouseleave', hideTip);\n" +
"  var skSig = '';\n" +
"  function renderSkillList() {\n" +
"    var sig = g.sv.main + g.sv.sub + g.main().lv + g.subLv(); if (sig === skSig) return; skSig = sig; var out = '';\n" +
"    function item(kind, id, name, lvNeed, sub, ok) { return '<span class=\"sk' + (ok ? '' : ' locked') + (sub ? ' sub' : '') + '\" data-kind=\"' + kind + '\" data-id=\"' + id + '\">' + name + ' <i>' + (ok ? '' : 'Lv ' + lvNeed) + '</i></span>'; }\n" +
"    ED.jobs[g.sv.main].ws.forEach(function (k) { out += item('ws', k, ED.ws[k].n, ED.ws[k].lvl, false, g.main().lv >= ED.ws[k].lvl); });\n" +
"    Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === g.sv.main) out += item('abil', k, a.n, a.lvl, false, !!g.abilLv(k)); else if (a.job === g.sv.sub) out += item('abil', k, a.n, a.lvl, true, !!g.abilLv(k)); });\n" +
"    $('skilllist').innerHTML = out;\n" +
"  }\n" +
"  $('skilllist').addEventListener('mousemove', function (e) { var t = e.target.closest ? e.target.closest('.sk') : null; if (!t) hideTip(); else showTip('sk:' + t.dataset.kind + t.dataset.id + skSig, function () { return skillTip(t.dataset.kind, t.dataset.id); }, e); });\n" +
"  $('skilllist').addEventListener('mouseleave', hideTip);\n\n";
  s = s.slice(0, i) + T + s.slice(i);
  s = must(s, "  function updatePanels() {\n    buildHotbar();", "  function updatePanels() {\n    buildHotbar(); if (menuOpen()) renderSkillList();");
  s = must(s, "window.addEventListener('blur', function () { keys = {}; });", "window.addEventListener('blur', function () { keys = {}; hideTip(); });");
  return s;
});
console.log('tips patched');
