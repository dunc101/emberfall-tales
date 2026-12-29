/* Emberfall Tales - browser front end: input, panels, HUD overlay. Rendering is in render3d.js. */
(function () {
  var ED = Emberfall.ED, Game = Emberfall.Game, S = 20;
  window.onerror = function (m, s, l) { var e = document.getElementById('err'); e.style.display = 'block'; e.textContent += m + ' (' + l + ')\n'; document.title = 'ERROR ' + m; };
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ov = $('ov'), ox = ov.getContext('2d'), VW = ov.width, VH = ov.height;
  var g = new Game(Game.load());
  window.__game = g;
  var keys = {}, last = performance.now(), rendered = 0, sig = '', hot = [], banners = [], frozen = false;
  var params = location.search, SCL = 2;
  function layout() { SCL = window.innerWidth >= 2400 ? 3 : 2; var w = window.innerWidth, h = window.innerHeight; cv.width = Math.ceil(w / SCL); cv.height = Math.ceil(h / SCL); cv.style.width = cv.width * SCL + 'px'; cv.style.height = cv.height * SCL + 'px'; ov.width = w; ov.height = h; VW = w; VH = h; R3.resize(cv.width, cv.height, SCL); }
  layout();
  try { R3.init(cv, g); R3.snap(); } catch (err) { var el = $('err'); el.style.display = 'block'; el.textContent = '3D view failed to start: ' + err.message; }

  /* ---------- input ---------- */
  window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'SELECT') return;
    var k = e.key.toLowerCase(); keys[k] = true;
    if (inDialog()) { if (k === 'enter' || k === ' ' || k === 'e') { e.preventDefault(); if (talk) talkNext(); } else if (k === 'escape') { closeTalk(); closeShop(); } return; }
    if (k === 't') { talkNearest(); return; }
    if (k === 'tab') { e.preventDefault(); g.tab(); }
    else if (k === 'f') g.engage();
    else if (k === 'escape') { if (menuOpen()) toggleMenu(false); else { g.p.engaged = false; g.p.dest = null; } }
    else if (k === 'c') toggleMenu();
    else if (k === 'h') g.useTonic();
    else if (k === 'm') { Snd.start(); $('mutebtn').textContent = Snd.toggleMute() ? 'Unmute (M)' : 'Mute (M)'; }
    else if (k === ' ') { e.preventDefault(); wsBest(); }
    else if (k >= '1' && k <= '9') { var h = hot[+k - 1]; if (h) h.fn(); }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { keys = {}; hideTip(); });
  /* sound: audio may only start after a user gesture */
  ['mousedown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { Snd.start(); }, true); });
  document.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') Snd.play('click'); });
  $('vol').value = Math.round(Snd.vol() * 100); $('vol').oninput = function () { Snd.start(); Snd.setVol(this.value / 100); };
  $('musvol').value = Math.round(Snd.mus() * 100); $('musvol').oninput = function () { Snd.start(); Snd.setMus(this.value / 100); };
  $('fxvol').value = Math.round(Snd.fx() * 100); $('fxvol').oninput = function () { Snd.start(); Snd.setFx(this.value / 100); Snd.play('hit'); }; $('mutebtn').textContent = Snd.muted() ? 'Unmute (M)' : 'Mute (M)';
  var md = null, stepT = 0, lastX = 0, lastY = 0;
  function cpos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('mousedown', function (e) { md = { x: e.clientX, y: e.clientY, b: e.button, drag: false }; });
  window.addEventListener('mousemove', function (e) {
    if (!md) return; var dx = e.clientX - md.x, dy = e.clientY - md.y;
    if (!md.drag && Math.hypot(dx, dy) > 5) md.drag = true;
    if (md.drag) { R3.rotate(-dx * 0.008); R3.tilt(dy * 0.004); md.x = e.clientX; md.y = e.clientY; }
  });
  window.addEventListener('mouseup', function (e) {
    var m = md; md = null; if (!m || m.drag || m.b !== 0 || e.target !== cv) return;
    var c = cpos(e), h = R3.pick(c.x, c.y);
    if (h.npc) { goTalk(h.npc); return; }
    if (h.mon) g.setTarget(h.mon);
    else if (h.ground) { var x = Math.max(12, Math.min(g.Z.W - 12, h.ground.x * S)), y = Math.max(40, Math.min(g.Z.H - 12, h.ground.z * S)); g.p.dest = { x: x, y: y }; R3.mark(x / S, y / S); }
  });
  cv.addEventListener('dblclick', function (e) {
    var c = cpos(e), h = R3.pick(c.x, c.y);
    if (h.mon) { g.setTarget(h.mon); if (!g.p.engaged) g.engage(); g.p.dest = { x: h.mon.x, y: h.mon.y }; }
  });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); R3.zoom(e.deltaY > 0 ? 2 : -2); }, { passive: false });
  function wsBest() { var w = g.availWS(); if (w.length) g.useWS(g.p, w[w.length - 1], g.p.tgt); }
  $('engbtn').onclick = function () { g.engage(); };
  $('tabbtn').onclick = function () { g.tab(); };
  $('tonbtn').onclick = function () { g.useTonic(); };
  $('resetbtn').onclick = function () { if (confirm('Erase your save and start over?')) { localStorage.removeItem('emberfall_save_v4'); localStorage.removeItem('emberfall_save_v3'); localStorage.removeItem('emberfall_save_v2'); localStorage.removeItem('emberfall_save_v1'); g.persist = function () { }; location.reload(); } };
  window.addEventListener('beforeunload', function () { g.persist(); });

  /* ---------- windows: drag, log size, menu ---------- */
  var ui = {}; try { ui = JSON.parse(localStorage.getItem('emberfall_ui') || '{}'); } catch (e) { }
  function saveUI() { try { localStorage.setItem('emberfall_ui', JSON.stringify(ui)); } catch (e) { } }
  function free(w, x, y) { w.style.left = x + 'px'; w.style.top = y + 'px'; w.style.right = w.style.bottom = 'auto'; w.style.transform = 'none'; }
  function clampWins() { [].forEach.call(document.querySelectorAll('.win'), function (w) { if (!(ui.pos && ui.pos[w.id])) return; var r = w.getBoundingClientRect(); free(w, Math.max(0, Math.min(window.innerWidth - 80, r.left)), Math.max(0, Math.min(window.innerHeight - 30, r.top))); }); }
  [].forEach.call(document.querySelectorAll('.win'), function (w) {
    if (ui.pos && ui.pos[w.id]) free(w, ui.pos[w.id][0], ui.pos[w.id][1]);
    var t = w.querySelector('.wt'); if (!t) return;
    t.addEventListener('mousedown', function (e) {
      if (e.target.tagName === 'BUTTON') return; var r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; free(w, r.left, r.top);
      function mv(ev) { free(w, Math.max(0, Math.min(window.innerWidth - 80, ev.clientX - dx)), Math.max(0, Math.min(window.innerHeight - 30, ev.clientY - dy))); }
      function up() { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); ui.pos = ui.pos || {}; ui.pos[w.id] = [parseInt(w.style.left, 10), parseInt(w.style.top, 10)]; saveUI(); }
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); e.preventDefault();
    });
  });
  var LOGH = [80, 150, 260, 400]; if (typeof ui.log !== 'number') ui.log = 1;
  function logSize(d) { ui.log = Math.max(0, Math.min(LOGH.length - 1, ui.log + d)); $('log').style.height = LOGH[ui.log] + 'px'; $('log').scrollTop = $('log').scrollHeight; saveUI(); }
  $('logsm').onclick = function () { logSize(-1); }; $('logbg').onclick = function () { logSize(1); }; logSize(0);
  function menuOpen() { return $('w-menu').style.display !== 'none'; }
  function toggleMenu(show) { $('w-menu').style.display = (show === undefined ? !menuOpen() : show) ? 'block' : 'none'; }
  $('menubtn').onclick = function () { toggleMenu(); }; $('menuclose').onclick = function () { toggleMenu(false); };
  window.addEventListener('resize', function () { layout(); clampWins(); });

  /* ---------- skill tooltips ---------- */
  var tipEl = $('tip'), tipKey = null, ELC = { fire: '#ff9a50', blizzard: '#8fd8ff', cure: '#7fffa0', protect: '#9fe0ff', sleep: '#c0b0ff' };
  function showTip(key, fn, ev) {
    if (tipKey !== key) { tipEl.innerHTML = fn(); tipKey = key; }
    tipEl.style.display = 'block'; var w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = ev.clientX + 16, y = ev.clientY + 18;
    if (x + w > window.innerWidth - 6) x = ev.clientX - w - 12; if (y + h > window.innerHeight - 6) y = ev.clientY - h - 14;
    tipEl.style.left = Math.max(4, x) + 'px'; tipEl.style.top = Math.max(4, y) + 'px';
  }
  function hideTip() { tipEl.style.display = 'none'; tipKey = null; }
  function bindTip(el, key, fn) { el.addEventListener('mouseenter', function (e) { showTip(key, fn, e); }); el.addEventListener('mousemove', function (e) { showTip(key, fn, e); }); el.addEventListener('mouseleave', hideTip); }
  function row(l, v) { return '<div class="tt-l"><span>' + l + '</span><b>' + v + '</b></div>'; }
  function skillTip(kind, id) {
    var p = g.p, h, lines = '', locked = false, subTag = '', need = 0, col = '#e6ecff', tag, name, blurb, lv;
    if (kind === 'ws') {
      var w = ED.ws[id]; name = w.n; tag = 'Weapon Skill'; blurb = w.blurb; need = w.lvl; locked = g.main().lv < w.lvl; lv = g.main().lv;
      var base = Math.round((p.wdmg + g.ea(p)) * w.mod), combos = Object.keys(ED.chain).filter(function (k) { return k.split('+').indexOf(w.prop) >= 0; }).slice(0, 3).map(function (k) { return ED.chain[k]; });
      lines = row('Cost', '1000+ TP (all of it is used)') + row('Range', 'Melee') + row('Damage', 'about ' + base + ' at 1000 TP') + row('TP scaling', 'x1.0 at 1000, x1.5 at 2000, x2.0 at 3000') + row('Skillchain property', w.prop) + row('Can chain into', combos.join(', ')) + row('Enmity', 'Medium');
    } else {
      var a = ED.abil[id]; name = a.n; tag = a.ty || 'Ability'; blurb = a.blurb; need = a.lvl; col = ELC[id] || (ED.jobs[a.job] ? ED.jobs[a.job].col : '#e6ecff');
      var main = a.job === g.sv.main, sub = a.job === g.sv.sub; locked = !g.abilLv(id); var learned = !!g.sv.known[id]; lv = locked ? a.lvl : g.abilLv(id);
      if (sub) subTag = '<div class="tt-sub">Sub job skill: ' + ED.jobName(a.job) + ' at half level</div>';
      var fx = a.fx; if (fx === 'heal') fx = 'Heals about ' + Math.round(a.heal[0] + a.heal[1] * lv) + ' HP'; else if (fx === 'nuke') fx = 'About ' + Math.round((12 + 3.5 * lv) * a.nuke) + ' damage (x1.5 vs weak, x1.7 on a burst)';
      lines = row('Cost', a.mp ? a.mp + ' MP' : 'None') + row('Cast time', a.cast ? a.cast + 's' : 'Instant') + row('Recast', a.cd + 's') + row('Range', a.rng) + row('Enmity', a.enm) + (fx ? row('Effect', fx) : '');
    }
    var a0 = ED.abil[id]; if (kind === 'ws' && !g.sv.known[id]) { locked = true; } if (locked) { var j = kind === 'ws' ? g.sv.main : (ED.abil[id].job); var sj = ED.abil[id] && ED.abil[id].job === g.sv.sub; h = '<div class="tt-lock">' + (!g.sv.known[id] ? 'Not learned: buy the ' + (a0 && a0.kind === 'spell' ? 'scroll' : 'manual') + ' in town. ' : '') + 'Use at Lv ' + need + (sj ? ' of your sub job (your main level must be ' + need * 2 + ')' : '') + '</div>'; } else h = '';
    return '<div class="tt-h"><b style="color:' + col + '">' + name + '</b><span>' + tag + '</span></div><div class="tt-b' + (locked ? ' tt-lock' : '') + '">' + blurb + '</div>' + subTag + h + lines;
  }
  function trustTip(tid) {
    var d = g.tdef(tid), list = d.skills.map(function (k) { var o = ED.abil[k] || ED.ws[k]; return row(o.n, (ED.abil[k] ? '' : 'WS: ') + o.blurb.replace(/\.$/, '')); }).join('');
    return '<div class="tt-h"><b>' + d.n + '</b><span>' + ED.jobName(d.job) + ' - ' + d.role + '</span></div><div class="tt-b">' + d.tip + '</div>' + list + row('Summon time', '5 seconds (stand still)');
  }
  $('party').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.pm') : null, tid = r && r.dataset.tid; if (!tid) hideTip(); else showTip('t:' + tid, function () { return trustTip(tid); }, e); });
  $('party').addEventListener('mouseleave', hideTip);
  var skSig = ''; function renderSkillListNow() { skSig = ''; renderSkillList(); }
  function renderSkillList() {
    var sig = g.sv.main + g.sv.sub + g.main().lv + g.subLv() + Object.keys(g.sv.known).length; if (sig === skSig) return; skSig = sig; var out = '';
    function item(kind, id, name, lvNeed, sub, ok, buy) { return '<span class="sk' + (ok ? '' : ' locked') + (sub ? ' sub' : '') + '" data-kind="' + kind + '" data-id="' + id + '">' + name + ' <i>' + (ok ? '' : buy ? 'buy' : 'Lv ' + lvNeed) + '</i></span>'; }
    ED.jobs[g.sv.main].ws.forEach(function (k) { out += item('ws', k, ED.ws[k].n, ED.ws[k].lvl, false, g.main().lv >= ED.ws[k].lvl && !!g.sv.known[k], !g.sv.known[k]); });
    Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === g.sv.main) out += item('abil', k, a.n, a.lvl, false, !!g.abilLv(k), !g.sv.known[k]); else if (a.job === g.sv.sub) out += item('abil', k, a.n, a.lvl, true, !!g.abilLv(k), !g.sv.known[k]); });
    $('skilllist').innerHTML = out;
  }
  $('skilllist').addEventListener('mousemove', function (e) { var t = e.target.closest ? e.target.closest('.sk') : null; if (!t) hideTip(); else showTip('sk:' + t.dataset.kind + t.dataset.id + skSig, function () { return skillTip(t.dataset.kind, t.dataset.id); }, e); });
  $('skilllist').addEventListener('mouseleave', hideTip);

  /* ---------- town: dialog, shops, zone changes ---------- */
  var talk = null, pendingTalk = null, shopId = null;
  function inDialog() { return !!talk || !!shopId; }
  function zoneIn(name) {
    var f = $('fade'), z = $('zonename'); f.style.transition = 'none'; f.style.opacity = 1; closeTalk(); closeShop(); pendingTalk = null; hideTip();
    setTimeout(function () { f.style.transition = 'opacity .7s'; f.style.opacity = 0; z.textContent = name; z.style.opacity = 1; setTimeout(function () { z.style.opacity = 0; }, 2400); }, 260);
  }
  function openTalk(n) { if (talk) return; var conv = g.talk(n); talk = { n: n, conv: conv, page: 0 }; closeShop(); g.p.dest = null; Snd.play('click'); renderTalk(); }
  function renderTalk() {
    var w = $('w-talk'); if (!talk) { w.style.display = 'none'; return; } var c = talk.conv, last = talk.page >= c.pages.length - 1;
    $('talkname').textContent = c.name; $('talktext').textContent = c.pages[talk.page]; $('talkchoices').innerHTML = last ? c.choices.map(function (ch, i) { return '<button data-i="' + i + '">' + ch.t + '</button>'; }).join('') : '';
    $('talkhint').style.display = last && c.choices.length ? 'none' : 'block'; w.style.display = 'block';
  }
  function talkNext() { if (!talk) return; var c = talk.conv; if (talk.page < c.pages.length - 1) { talk.page++; renderTalk(); Snd.play('click'); } else if (!c.choices.length) closeTalk(); }
  function closeTalk() { talk = null; renderTalk(); }
  $('w-talk').addEventListener('click', function (e) { var i = e.target.dataset && e.target.dataset.i; if (i != null && talk) { Snd.play('click'); doChoice(talk.conv.choices[+i]); } else if (talk && e.target.tagName !== 'BUTTON') talkNext(); });
  function doChoice(ch) {
    if (ch.run) { var nx = ch.run(); if (nx) { talk.conv = nx; talk.page = 0; renderTalk(); } else closeTalk(); return; }
    if (ch.act === 'shop') { var id = ch.arg; closeTalk(); openShop(id); }
    else if (ch.act === 'rest') { var ok = g.rest(); talk.conv = { name: talk.conv.name, pages: [ok ? 'Sleep well. You wake up rested, and your game is saved.' : 'Sorry, a bed costs Embers and you are short.'], choices: [] }; talk.page = 0; renderTalk(); }
    else if (ch.act === 'chat') { var keep = talk.conv.choices; talk.conv = { name: talk.conv.name, pages: [g.chat(talk.n.npc)], choices: keep }; talk.page = 0; renderTalk(); }
    else closeTalk();
  }
  function goTalk(n) { if (Math.hypot(g.p.x - n.x, g.p.y - n.y) < 64) { openTalk(n); return; } g.p.dest = { x: n.x, y: n.y + 34 }; R3.mark(n.x / S, (n.y + 34) / S); pendingTalk = n; }
  function talkNearest() { var best = null, bd = 90; g.npcs.forEach(function (n) { var d = Math.hypot(g.p.x - n.x, g.p.y - n.y); if (d < bd) { bd = d; best = n; } }); if (best) openTalk(best); }
  function itemTip(id) {
    var it = ED.items[id]; if (it.learn) return skillTip(ED.abil[it.learn] ? 'abil' : 'ws', it.learn);
    var lines = ['dmg', 'def', 'atk', 'hp', 'mp'].filter(function (k) { return it[k]; }).map(function (k) { return row({ dmg: 'Weapon damage', def: 'Defense', atk: 'Attack', hp: 'Max HP', mp: 'Max MP' }[k], '+' + it[k]); }).join('');
    return '<div class="tt-h"><b>' + it.n + '</b><span>' + (it.slot ? it.slot : 'Item') + '</span></div><div class="tt-b">' + (it.d || (it.slot ? 'Equip it to raise your stats. A better piece replaces the old one.' : '')) + '</div>' + lines;
  }
  function openShop(id) { shopId = id; g.p.dest = null; renderShop(); $('w-shop').style.display = 'flex'; }
  function closeShop() { shopId = null; $('w-shop').style.display = 'none'; hideTip(); }
  function renderShop() {
    if (!shopId) return; var sh = ED.shops[shopId], ids = Object.keys(sh.items).sort(function (a, b) { return sh.items[a] - sh.items[b]; }), out = '';
    $('shopname').textContent = sh.n; $('shophead').innerHTML = 'Your Embers: ' + COIN + g.sv.embers;
    ids.forEach(function (id) { var it = ED.items[id], pr = sh.items[id], why = g.cantBuy(id, pr); out += '<div class="shoprow" data-id="' + id + '"><span>' + it.n + (why && why !== 'Not enough Embers' ? ' <span class="why">' + why + '</span>' : '') + '</span><span class="sp">' + COIN + pr + '</span><button data-id="' + id + '" data-p="' + pr + '"' + (why ? ' disabled' : '') + '>' + (why === 'Already known' ? 'Known' : why === 'No better than yours' ? 'Owned' : 'Buy') + '</button></div>'; });
    var sc = $('shoplist').scrollTop; $('shoplist').innerHTML = out; $('shoplist').scrollTop = sc;
  }
  $('shoplist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.id; if (id && e.target.tagName === 'BUTTON') { if (g.buy(id, +e.target.dataset.p)) { Snd.play('learn'); } renderShop(); invSig = ''; skSig = ''; sig = ''; } });
  $('shoplist').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.shoprow') : null; if (!r) hideTip(); else showTip('shop:' + r.dataset.id, function () { return itemTip(r.dataset.id); }, e); });
  $('shoplist').addEventListener('mouseleave', hideTip); $('shopclose').onclick = closeShop;

  /* ---------- panels ---------- */
  var jobOpts = Object.keys(ED.jobs).map(function (j) { return '<option value="' + j + '">' + ED.jobs[j].n + '</option>'; }).join('');
  $('mainsel').innerHTML = jobOpts; $('subsel').innerHTML = jobOpts;
  $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub;
  $('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); };
  ED.trusts.forEach(function (t) {
    var b = document.createElement('button'); b.textContent = t.n.split(' ')[0] + ' - ' + ED.jobName(t.job);  b.dataset.id = t.id; bindTip(b, 't:' + t.id, function () { return trustTip(t.id); });
    b.onclick = function () { g.summon(t.id); }; $('trusts').appendChild(b);
  });

  function buildHotbar() {
    var s = g.sv.main + g.sv.sub + g.main().lv + g.subLv() + Object.keys(g.sv.known).length; if (s === sig) return; sig = s;
    hideTip(); hot = []; var bar = $('hotbar'); bar.innerHTML = '';
    /* st() returns { f: fill 0..1, txt: label, ready, short } each frame */
    function add(label, sub, fn, st, tkind, tid) {
      var n = hot.length + 1, b = document.createElement('div'); b.className = 'hb';
      b.innerHTML = '<b>' + n + ' ' + label + '</b><small>' + sub + '</small><span class="cdn"></span><div class="cdbar"><i></i></div>';
      b.onclick = fn; bindTip(b, 'hb:' + tid, function () { return skillTip(tkind, tid); }); bar.appendChild(b); hot.push({ fn: fn, el: b, st: st, bar: b.querySelector('.cdbar i'), num: b.querySelector('.cdn') });
    }
    g.availWS().forEach(function (id) { add(ED.ws[id].n, 'WS [' + ED.ws[id].prop + '] needs 1000 TP', function () { g.useWS(g.p, id, g.p.tgt); }, function () { var tp = g.p.tp; return { f: Math.min(1, tp / 1000), txt: tp >= 1000 ? 'READY' : 'TP ' + Math.floor(tp), ready: tp >= 1000, tp: true }; }, 'ws', id); });
    g.availAbils().forEach(function (id) {
      var a = ED.abil[id];
      add(a.n, (a.mp ? a.mp + ' MP, ' : '') + a.cd + 's recast', function () { g.useAbil(g.p, id, g.p.tgt); }, function () { var c = (g.p.cds[id] || 0) - g.t, cd = c > 0; return { f: cd ? 1 - c / a.cd : 1, txt: cd ? Math.ceil(c) + 's' : '', ready: !cd, short: g.p.mp < a.mp }; }, 'abil', id);
    });
  }
  function bar(cls, pct) { return '<div class="bar ' + cls + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; }
  var disp = {}, lastDt = 0.016, prevEng = false;
  /* bars fall at once and fill up smoothly (level-up refill) */
  function smooth(id, k, v) { var d = disp[id] || (disp[id] = {}); if (d[k] == null || v < d[k]) d[k] = v; else d[k] += (v - d[k]) * Math.min(1, lastDt * 3.2); return d[k]; }
  function xpRow() {
    var j = g.main(), need = ED.xpNeed(j.lv), max = j.lv >= ED.maxLv;
    return '<div class="bar xp" title="' + (max ? 'Max level' : 'Experience ' + j.xp + ' / ' + need) + '"><i style="width:' + (max ? 100 : Math.min(100, j.xp / need * 100)) + '%"></i></div><div class="xpt">' + (max ? 'XP: MAX LEVEL' : 'XP ' + j.xp + ' / ' + need + '  to level ' + (j.lv + 1)) + '</div>';
  }
  var COIN = '<svg width="13" height="13" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.5" fill="#ffb040" stroke="#a83008"/><path d="M6 2.2c.8 1.3 2.2 2 2.2 3.6A2.2 2.2 0 0 1 6 8.2 2.2 2.2 0 0 1 3.8 5.8C3.8 5 4.3 4.5 4.7 4 4.9 4.8 5.4 5 5.6 5 5.4 4 5.5 3.2 6 2.2z" fill="#fff0a0"/></svg>';
  var invSig = '';
  function renderInv() {
    var sig = JSON.stringify(g.sv.inv) + g.sv.tonics + g.sv.main + g.sv.sub + Object.keys(g.sv.known).length; if (sig === invSig) return; invSig = sig; var out = '';
    var ids = ['tonic'].concat(Object.keys(g.sv.inv)); ids.forEach(function (id) { var it = ED.items[id], n = g.count(id); if (!it || n < 1) return; out += '<div class="inv"><span>' + it.n + ' x' + n + '</span><button data-id="' + id + '">' + (it.learn ? 'Read' : 'Use') + '</button></div>'; });
    $('invlist').innerHTML = out || '<span class="sub">Nothing yet.</span>';
  }
  $('invlist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.id; if (id) { g.useItem(id); invSig = ''; skSig = ''; sig = ''; } });
  function updatePanels() {
    buildHotbar(); $('wallet').innerHTML = COIN + g.sv.embers + ' Embers'; if (shopId) $('shophead').innerHTML = 'Your Embers: ' + COIN + g.sv.embers; if (talk && Math.hypot(g.p.x - talk.n.x, g.p.y - talk.n.y) > 140) closeTalk(); if (shopId && Math.hypot(g.p.x - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].x, g.p.y - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].y) > 160) closeShop(); if (menuOpen()) { renderSkillList(); renderInv(); }
    var html = '';
    g.party().forEach(function (e) {
      var hp = smooth(e.id, 'hp', e.hp), mp = smooth(e.id, 'mp', e.mp), eng = e.isPlayer ? e.engaged : !!e.tgtv;
      var sp = e.isPlayer ? ED.jobs[g.sv.main].n.split(' ').map(function (w) { return w[0]; }).join('') + g.main().lv + '/' + g.sv.sub + g.subLv() : (e.job || '') + ' ' + e.lvl;
      html += '<div class="pm' + (eng ? ' eng' : '') + '" data-tid="' + (e.tid || '') + '"><div class="nm"><span>' + (e.isPlayer ? 'You ' : e.name + ' ') + '<span class="sub">' + sp + '</span>' + (eng ? ' <span class="engtag">&#9876; Engaged</span>' : '') + '</span><span>' + Math.ceil(e.hp) + '/' + e.mhp + '</span></div>' + bar('hp', hp / e.mhp * 100) + (e.mmp ? bar('mp', mp / e.mmp * 100) : '') + bar('tp', e.tp / 30) + (e.isPlayer ? xpRow() : '') + '</div>';
    });
    $('party').innerHTML = html;
    var t = g.p.tgt;
    if (t && !t.dead) { $('tname').textContent = t.name + ' (Lv ' + t.lvl + ')' + (g.p.engaged ? ' - ENGAGED' : ''); $('thp').style.width = (t.hp / t.mhp * 100) + '%'; $('tinfo').textContent = (t.asleep > g.t ? 'Asleep. ' : '') + 'Enmity on you: ' + enmity(t); }
    else { $('tname').textContent = 'No target'; $('thp').style.width = 0; $('tinfo').textContent = 'Click a monster or press Tab.'; }
    $('engbtn').textContent = g.p.engaged ? 'Disengage (F)' : 'Engage (F)'; $('engbtn').classList.toggle('on', !!g.p.engaged);
    var tids = g.trusts.map(function (x) { return x.tid; });
    [].forEach.call($('trusts').children, function (b) { b.className = tids.indexOf(b.dataset.id) >= 0 ? 'on' : ''; });
    var camp = g.inCamp(); $('campstate').textContent = camp ? '(in town: you can change)' : '(only inside the town)'; $('jobbtn').disabled = !camp;
    var j = g.sv.jobs; $('joblv').textContent = Object.keys(j).map(function (k) { return ED.jobs[k].n + ' ' + j[k].lv + (j[k].lv < ED.maxLv ? ' (' + j[k].xp + '/' + ED.xpNeed(j[k].lv) + ')' : ' MAX'); }).join(' | ');
    var gr = g.sv.gear; $('gear').textContent = 'Gear: ' + (['weapon', 'body', 'charm', 'ring'].map(function (s) { return gr[s] ? ED.items[gr[s]].n : '-'; }).join(', ')) + ' | Tonics: ' + g.sv.tonics + ' | Orrath defeated: ' + g.sv.bossKills;
    hot.forEach(function (h) { var c = h.st(); h.el.classList.toggle('off', !c.ready); h.el.classList.toggle('ready', !!c.ready); h.el.classList.toggle('nomp', !!c.short); h.el.classList.toggle('tpb', !!c.tp); h.bar.style.width = Math.round(c.f * 100) + '%'; h.num.textContent = c.short && c.ready ? 'no MP' : c.txt; });
  }
  function enmity(m) {
    var top = 0, holder = null, mine = g.eh(m, g.p.id);
    g.party().forEach(function (e) { var h = g.eh(m, e.id); if (h > top) { top = h; holder = e; } });
    if (!top) return 'none';
    if (holder === g.p) return 'TOP (it hunts you)';
    return Math.round(mine / top * 100) + '% of top (' + holder.name.split(' ')[0] + ' has it)';
  }
  /* music follows the situation: field / camp / battle / boss; a fanfare plays after a win */
  var won = false, mCur = 'field', mCand = 'field', mT = 0;
  function musicTick(dt) {
    var fight = false, boss = false, p = g.p;
    g.mons.forEach(function (m) { if (!m.dead && Object.keys(m.hate).length) { fight = true; if (m.kind === 'boss') boss = true; } });
    if (p.engaged && p.tgt && !p.tgt.dead) { fight = true; if (p.tgt.kind === 'boss') boss = true; }
    var w = fight ? (boss ? 'boss' : 'battle') : (g.Z.music === 'camp' ? 'camp' : 'field');
    if (w !== mCand) { mCand = w; mT = 0; } else mT += dt;
    var leaving = (mCur === 'battle' || mCur === 'boss') && (w === 'field' || w === 'camp');
    if (mCand !== mCur && mT >= (leaving ? 1.4 : (w === 'battle' || w === 'boss') ? 0.1 : 0.8)) {
      if (leaving && won) { Snd.victory(); won = false; }
      if (w === 'battle' || w === 'boss') won = false;
      Snd.music(w); mCur = w;
    }
  }
  function renderLog() {
    var n = g.logN - rendered; if (n <= 0) return; var el = $('log'), arr = g.logs.slice(-Math.min(n, g.logs.length));
    arr.forEach(function (l) { if (l.type === 'win' && /defeated/.test(l.msg)) won = true; else if (/black out/.test(l.msg)) won = false; if (l.type === 'win' && /defeated/.test(l.msg)) Snd.play('death'); var d = document.createElement('div'); d.className = 'l-' + l.type; d.textContent = '[' + Math.floor(l.t) + 's] ' + l.msg; el.appendChild(d); });
    rendered = g.logN; while (el.children.length > 250) el.removeChild(el.firstChild); el.scrollTop = el.scrollHeight;
  }

  /* ---------- HUD overlay: names, bars, numbers, banners ---------- */
  var BCOL = { ws: '#ffffff', chain: '#ffb040', burst: '#e0a0ff', monmove: '#ff7040', fire: '#ff9040', blizzard: '#90d8ff', cure: '#70ff90', protect: '#80d8ff', sleep: '#b0a0ff', summonstart: '#ffd890', summon: '#ffe8a8', provoke: '#ff6060', berserk: '#ff6040', sneak: '#c0c0d0', steal: '#ffd040' };
  function handleEvents() {
    g.ev.forEach(function (e) {
      try { R3.event(e); } catch (x) { }
      if (e.k === 'zone') { zoneIn(e.name); return; }
      if (e.k === 'levelup') { if (e.s.isPlayer) { Snd.play('level'); Snd.duck(2.6); banners.push({ e: e.s, txt: 'LEVEL UP!', col: '#ffe060', big: 2, t: g.t, h: 3.9, life: 2.6 }); banners.push({ e: e.s, txt: 'Lv ' + e.x.lv, col: '#fff4b0', big: 1.5, t: g.t + 0.5, h: 3.1, life: 2.2 }); } return; }
      Snd.play(e.k);
      if (e.k === 'hit' || e.k === 'miss' || !e.name) return;
      if (e.k === 'chain') banners.push({ e: e.d, txt: 'Skillchain: ' + e.name, col: BCOL.chain, big: true, t: g.t, h: 3.4 });
      else if (e.k === 'burst') banners.push({ e: e.d, txt: 'Magic Burst!', col: BCOL.burst, big: true, t: g.t, h: 4.2 });
      else banners.push({ e: e.s, txt: e.name, col: BCOL[e.k] || '#fff', t: g.t, h: 2.7 });
    });
    g.ev.length = 0;
  }
  function label(e) {
    var o = R3.project(e.x / S, (R3.headH(e) + 6) / S, e.y / S); if (!o.vis) return;
    var w = Math.max(30, e.r * 2.4), x = o.x, y = o.y;
    ox.fillStyle = '#000'; ox.fillRect(x - w / 2, y, w, 5); ox.fillStyle = e.team === 'm' ? '#d44' : '#4c4'; ox.fillRect(x - w / 2, y, w * Math.max(0, e.hp / e.mhp), 5);
    ox.fillStyle = '#fff'; ox.font = '11px sans-serif'; ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 3;
    var nm = e.isPlayer ? 'You' : e.name.split(' ')[0] + (e.team === 'm' ? ' L' + e.lvl : ''), eng = e.team !== 'm' && (e.isPlayer ? e.engaged : !!e.tgtv);
    if (eng) { var wd = ox.measureText(nm).width, ix = x - wd / 2 - 6; ox.fillStyle = '#ff9a60'; ox.fillText(nm, x + 8, y - 4); ox.shadowBlur = 0; ox.strokeStyle = '#ffb080'; ox.lineWidth = 2; ox.beginPath(); ox.moveTo(ix - 5, y - 1); ox.lineTo(ix + 3, y - 10); ox.moveTo(ix + 3, y - 1); ox.lineTo(ix - 5, y - 10); ox.stroke(); ox.shadowBlur = 3; }
    else ox.fillText(nm, x, y - 4);
    if (e.asleep > g.t) ox.fillText('asleep', x, y + 17);
    if (e.cast) { var pr = 1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast; ox.shadowBlur = 0; ox.fillStyle = '#000'; ox.fillRect(x - 24, y + 8, 48, 6); ox.fillStyle = BCOL[e.cast.id] || '#6af'; ox.fillRect(x - 24, y + 8, 48 * Math.max(0, Math.min(1, pr)), 6); ox.fillStyle = '#fff'; ox.shadowBlur = 3; ox.fillText(e.cast.label || ED.abil[e.cast.id].n, x, y + 24); }
    ox.shadowBlur = 0; ox.textAlign = 'left';
  }
  function hud() {
    ox.clearRect(0, 0, VW, VH);
    g.mons.forEach(function (m) { if (!m.dead && Math.hypot(m.x - g.p.x, m.y - g.p.y) < 900) label(m); });
    ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 3; ox.font = '11px sans-serif';
    g.npcs.forEach(function (n) { var d = Math.hypot(n.x - g.p.x, n.y - g.p.y); if (d > 280) return; var o = R3.project(n.x / S, 62 / S, n.y / S); ox.fillStyle = '#9fe8a0'; ox.fillText(n.name, o.x, o.y); if (g.questMarker) { var mk = g.questMarker(n); if (mk) { ox.font = 'bold 26px sans-serif'; ox.fillStyle = mk === '!' ? '#ffe040' : '#7fd0ff'; ox.strokeStyle = '#000'; ox.lineWidth = 4; var by = o.y - 16 - Math.abs(Math.sin(g.t * 4)) * 5; ox.strokeText(mk, o.x, by); ox.fillText(mk, o.x, by); ox.font = '11px sans-serif'; } } });
    (g.Z.buildings || []).forEach(function (b) { var d = Math.hypot(b.x + b.w / 2 - g.p.x, b.y - g.p.y); if (d > 420) return; var o = R3.project((b.x + b.w / 2) / S, (b.h + 10) / S, b.y / S); ox.fillStyle = '#ffe8b0'; ox.fillText(b.name, o.x, o.y); });
    ox.shadowBlur = 0; ox.textAlign = 'left'; g.trusts.forEach(label); label(g.p);
    ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 4;
    g.fx.forEach(function (f) { var age = g.t - f.t, o = R3.project(f.x / S, 2.3 + age * 1.4, f.y / S); if (!o.vis) return; ox.globalAlpha = Math.max(0, 1 - age / 1.1); ox.fillStyle = f.col; ox.font = 'bold 18px sans-serif'; ox.fillText(f.txt, o.x, o.y); });
    banners = banners.filter(function (b) { return g.t - b.t < (b.life || 1.8); });
    banners.forEach(function (b) {
      var age = g.t - b.t, life = b.life || 1.8, o = R3.project(b.e.x / S, b.h + Math.max(0, age) * 0.6, b.e.y / S); if (!o.vis || age < 0) return;
      ox.globalAlpha = age < life - 0.6 ? 1 : Math.max(0, 1 - (age - (life - 0.6)) / 0.6); ox.font = (b.big === 2 ? 'bold 40px' : b.big === 1.5 ? 'bold 30px' : b.big ? 'bold 26px' : 'bold 17px') + ' sans-serif'; ox.lineWidth = 4; ox.strokeStyle = '#000'; ox.strokeText(b.txt, o.x, o.y); ox.fillStyle = b.col; ox.fillText(b.txt, o.x, o.y);
    });
    ox.globalAlpha = 1; ox.shadowBlur = 0;
    var msg = ''; if (g.burst) msg = 'MAGIC BURST WINDOW: cast Fire or Blizzard now! (' + Math.max(0, g.burst.until - g.t).toFixed(1) + 's)'; else if (g.chain && g.t - g.chain.t < 5) msg = 'Skillchain window (' + g.chain.prop + '): use a weapon skill now (' + Math.max(0, 5 - (g.t - g.chain.t)).toFixed(1) + 's)';
    if (msg) { ox.fillStyle = 'rgba(0,0,0,.6)'; ox.fillRect(VW / 2 - 230, 84, 460, 24); ox.fillStyle = '#ffb060'; ox.font = 'bold 13px sans-serif'; ox.fillText(msg, VW / 2, 101); }
    ox.textAlign = 'left';
  }

  /* ---------- main loop ---------- */
  var shot = (params.match(/shot=(\w+)/) || [])[1], at = params.indexOf('autotest') >= 0, atState = 0, shotN = 0;
  function sim(dt, render) {
    if (!frozen) {
      var dlg = inDialog(); if (dlg) g.p.dest = null; if (pendingTalk) { if (Math.hypot(g.p.x - pendingTalk.x, g.p.y - pendingTalk.y) < 58) { var pn = pendingTalk; pendingTalk = null; g.p.dest = null; openTalk(pn); } else if (!g.p.dest) pendingTalk = null; }
      var kx = dlg ? 0 : (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ky = dlg ? 0 : (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), yw = R3.yaw();
      if (keys.q) R3.rotate(-1.8 * dt); if (keys.e) R3.rotate(1.8 * dt);
      g.step(dt, { dx: Math.cos(yw) * kx - Math.sin(yw) * ky, dy: -Math.sin(yw) * kx - Math.cos(yw) * ky });
      if (at) autotest();
      if (shot === 'party' || shot === 'levelup' || shot === 'provoke' || shot === 'tip' || shot === 'town' || shot === 'shop') shotScript2(); else if (shot) shotScript();
    }
    stepT -= dt; if (Math.hypot(g.p.x - lastX, g.p.y - lastY) > 0.5) { if (stepT <= 0) { Snd.play('step'); stepT = 0.38; } } lastX = g.p.x; lastY = g.p.y;
    handleEvents(); R3.frame(dt, frozen, !render);
  }
  function frame(now) { try { frame2(now); } catch (err) { var el = $('err'); el.style.display = 'block'; el.textContent += (err.stack || err.message) + '\n'; document.title = 'ERROR ' + err.message; } }
  function frame2(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!R3.ready) { R3.frame(dt, true, false); requestAnimationFrame(frame); return; }
    if (shot) { dt = 1 / 60; for (var i = 0; i < 600 && !frozen; i++) sim(dt, false); }
    if (at) for (var j = 0; j < 100 && atState < 2 && !g.p.dead; j++) sim(0.1, false);
    lastDt = dt; musicTick(dt); sim(dt, true);
    if (shot === 'tip' && frozen) { var hb = document.querySelectorAll('.hb')[2], rc = hb ? hb.getBoundingClientRect() : { left: 600, top: 840 }; showTip('x', function () { return skillTip('abil', 'provoke'); }, { clientX: rc.left + 40, clientY: rc.top + 10 }); }
    if (g.p.engaged !== prevEng) { prevEng = g.p.engaged; banners.push({ e: g.p, txt: prevEng ? 'Engaged' : 'Disengaged', col: prevEng ? '#ff8a50' : '#aab8d8', t: g.t, h: 3.1, life: 1.4 }); } hud(); updatePanels(); renderLog();
    requestAnimationFrame(frame);
  }  /* ?autotest : scripted melee fight used by the headless check */
  function autotest() {
    var p = g.p; if (atState === 0) { if (g.zoneId !== 'ashfield') g.setZone('ashfield'); var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25; p.y = m.y; g.setTarget(m); g.engage(); atState = 1; }
    else if (atState === 1) { if (p.tp >= 1000) g.useWS(p, g.availWS()[0], p.tgt); if (p.tgt.dead) { atState = 2; document.title = 'AUTOTEST PASS logs=' + g.logN; } if (p.dead) document.title = 'AUTOTEST DEFEAT'; }
  }
  /* ?shot=party|levelup : party spread around a monster, or a level-up mid-effect */
  function shotScript2() {
    var p = g.p; shotN++;
    if (shot === 'town' || shot === 'shop') { if (shotN === 1) { p.x = 700; p.y = 650; g.sv.embers = 640; if (shot === 'shop') { g.p.x = 480; g.p.y = 400; } R3.setZone(); } if (shotN === 6 && shot === 'shop') openShop('magic'); if (shotN === 40) { frozen = true; document.title = 'SHOT READY'; } return; }
    if (shotN === 1) {
      if (g.zoneId !== 'ashfield') g.setZone('ashfield'); g.learnAll(); var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], j = g.sv.jobs.WAR; g.sv.main = 'WAR'; g.sv.sub = 'WHM'; j.lv = 5; j.xp = shot === 'levelup' ? ED.xpNeed(5) - 1 : 120; g.recalc(true);
      m.hate = {}; m.hp = m.mhp; p.x = m.x - 70; p.y = m.y + 40; g.setTarget(m); R3.snap(); g.trusts = []; g.unlockAll(); g.summon('tank', true); g.summon('healer', true); g.summon('ranger', true);
      g.trusts.forEach(function (tr, i) { tr.x = p.x - 36 - i * 8; tr.y = p.y + 14; });
      if (shot === 'party') { g.engage(); p.dest = { x: m.x - 34, y: m.y + 12 }; } else if (shot === 'tip') { g.engage(); } else if (shot === 'provoke') { g.trusts = []; p.x = m.x - 120; p.y = m.y + 10; g.setTarget(m); g.engage(); p.engaged = false; g.useAbil(p, 'provoke', m); } else { g.monDied(m); }
    }
    if (shot === 'tip' && shotN === 30) { g.p.engaged = false; renderSkillListNow(); }
    if ((shot === 'party' && shotN === 360) || (shot === 'levelup' && shotN === 30) || (shot === 'provoke' && shotN === 62) || (shot === 'tip' && shotN === 40)) { frozen = true; document.title = 'SHOT READY'; }
  }
  /* ?shot=fire|cure|chain : set up one spell, then freeze mid-effect for a screenshot */
  function shotScript() {
    var p = g.p;
    if (shotN === 0) {
      if (g.zoneId !== 'ashfield') g.setZone('ashfield'); var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0]; g.sv.main = 'BLM'; g.sv.sub = 'WHM'; g.sv.jobs.BLM.lv = 8; g.recalc(true);
      m.hate = {}; m.hp = m.mhp; p.x = m.x - 110; p.y = m.y + 20; g.setTarget(m); R3.snap(); R3.rotate(2.2); R3.tilt(0.3); R3.zoom(-6); g.trusts = []; g.unlockAll(); g.summon('tank', true); g.summon('healer', true); g.summon('mage', true); g.trusts[0].x = m.x - 70; g.trusts[0].y = m.y - 30; if (params.indexOf('menu') >= 0) toggleMenu(true); shotN = 1;
      if (shot === 'slash') { g.sv.main = 'WAR'; g.recalc(true); g.trusts = []; p.x = m.x - 26; p.y = m.y; }
      if (shot === 'chain') { p.tp = 3000; g.chain = { t: g.t, prop: 'ember', dmg: 20, mon: m.id }; p.x = m.x - 25; p.y = m.y; }
    } else if (shotN === 1) {
      var t = p.tgt; if (shot === 'fire') g.useAbil(p, 'fire', t); else if (shot === 'cure') { p.hp = 10; g.useAbil(p, 'cure', null); } else if (shot === 'slash') { g.engage(); }
      if (shot === 'chain') { g.t += 0.5; g.useWS(p, 'spark', t); }
      shotN = 2;
    } else if (shotN > 1) {
      shotN++; var done = g.logs.some(function (o) { return shot === 'fire' ? /casts? Fire on the/.test(o.msg) : shot === 'cure' ? /Cure on/.test(o.msg) : shot === 'slash' ? /You hit the/.test(o.msg) : /SKILLCHAIN/.test(o.msg); });
      if (done && !g.doneAt) g.doneAt = shotN; if (g.doneAt && shotN - g.doneAt > (shot === 'slash' ? 8 : 24)) { frozen = true; document.title = 'SHOT READY'; }
      if (shotN > 400) { frozen = true; document.title = 'SHOT TIMEOUT'; }
    }
  }
  requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
})();