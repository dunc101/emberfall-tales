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
  window.addEventListener('blur', function () { keys = {}; });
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
    if (h.mon) g.setTarget(h.mon);
    else if (h.ground) { var x = Math.max(12, Math.min(ED.W - 12, h.ground.x * S)), y = Math.max(40, Math.min(ED.H - 12, h.ground.z * S)); g.p.dest = { x: x, y: y }; R3.mark(x / S, y / S); }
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
  $('resetbtn').onclick = function () { if (confirm('Erase your save and start over?')) { localStorage.removeItem('emberfall_save_v3'); localStorage.removeItem('emberfall_save_v2'); localStorage.removeItem('emberfall_save_v1'); g.persist = function () { }; location.reload(); } };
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

  /* ---------- panels ---------- */
  var jobOpts = Object.keys(ED.jobs).map(function (j) { return '<option value="' + j + '">' + ED.jobs[j].n + '</option>'; }).join('');
  $('mainsel').innerHTML = jobOpts; $('subsel').innerHTML = jobOpts;
  $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub;
  $('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); };
  ED.trusts.forEach(function (t) {
    var b = document.createElement('button'); b.textContent = t.role; b.title = 'Summon / dismiss ' + t.n; b.dataset.id = t.id;
    b.onclick = function () { g.summon(t.id); }; $('trusts').appendChild(b);
  });

  function buildHotbar() {
    var s = g.sv.main + g.sv.sub + g.main().lv + g.subLv(); if (s === sig) return; sig = s;
    hot = []; var bar = $('hotbar'); bar.innerHTML = '';
    /* st() returns { f: fill 0..1, txt: label, ready, short } each frame */
    function add(label, sub, fn, st) {
      var n = hot.length + 1, b = document.createElement('div'); b.className = 'hb';
      b.innerHTML = '<b>' + n + ' ' + label + '</b><small>' + sub + '</small><span class="cdn"></span><div class="cdbar"><i></i></div>';
      b.onclick = fn; b.title = sub; bar.appendChild(b); hot.push({ fn: fn, el: b, st: st, bar: b.querySelector('.cdbar i'), num: b.querySelector('.cdn') });
    }
    g.availWS().forEach(function (id) { add(ED.ws[id].n, 'WS [' + ED.ws[id].prop + '] needs 1000 TP', function () { g.useWS(g.p, id, g.p.tgt); }, function () { var tp = g.p.tp; return { f: Math.min(1, tp / 1000), txt: tp >= 1000 ? 'READY' : 'TP ' + Math.floor(tp), ready: tp >= 1000, tp: true }; }); });
    g.availAbils().forEach(function (id) {
      var a = ED.abil[id];
      add(a.n, (a.mp ? a.mp + ' MP, ' : '') + a.cd + 's recast', function () { g.useAbil(g.p, id, g.p.tgt); }, function () { var c = (g.p.cds[id] || 0) - g.t, cd = c > 0; return { f: cd ? 1 - c / a.cd : 1, txt: cd ? Math.ceil(c) + 's' : '', ready: !cd, short: g.p.mp < a.mp }; });
    });
  }
  function bar(cls, pct) { return '<div class="bar ' + cls + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; }
  function updatePanels() {
    buildHotbar();
    var html = '';
    g.party().forEach(function (e) {
      var sp = e.isPlayer ? ED.jobs[g.sv.main].n.split(' ').map(function (w) { return w[0]; }).join('') + g.main().lv + '/' + g.sv.sub + g.subLv() : e.name.split(' ')[0];
      html += '<div class="pm"><div class="nm"><span>' + (e.isPlayer ? 'You ' : e.name + ' ') + '<span class="sub">' + sp + '</span></span><span>' + Math.ceil(e.hp) + '/' + e.mhp + '</span></div>' + bar('hp', e.hp / e.mhp * 100) + (e.mmp ? bar('mp', e.mp / e.mmp * 100) : '') + bar('tp', e.tp / 30) + '</div>';
    });
    $('party').innerHTML = html;
    var t = g.p.tgt;
    if (t && !t.dead) { $('tname').textContent = t.name + ' (Lv ' + t.lvl + ')' + (g.p.engaged ? ' - ENGAGED' : ''); $('thp').style.width = (t.hp / t.mhp * 100) + '%'; $('tinfo').textContent = (t.asleep > g.t ? 'Asleep. ' : '') + 'Enmity on you: ' + enmity(t); }
    else { $('tname').textContent = 'No target'; $('thp').style.width = 0; $('tinfo').textContent = 'Click a monster or press Tab.'; }
    $('engbtn').textContent = g.p.engaged ? 'Disengage (F)' : 'Engage (F)';
    var tids = g.trusts.map(function (x) { return x.tid; });
    [].forEach.call($('trusts').children, function (b) { b.className = tids.indexOf(b.dataset.id) >= 0 ? 'on' : ''; });
    var camp = g.inCamp(); $('campstate').textContent = camp ? '(at camp: you can change)' : '(walk to the camp ring to change)'; $('jobbtn').disabled = !camp;
    var j = g.sv.jobs; $('joblv').textContent = Object.keys(j).map(function (k) { return ED.jobs[k].n + ' ' + j[k].lv + (j[k].lv < ED.maxLv ? ' (' + j[k].xp + '/' + ED.xpNeed(j[k].lv) + ')' : ' MAX'); }).join(' | ');
    var gr = g.sv.gear; $('gear').textContent = 'Gear: ' + (['weapon', 'body', 'charm', 'ring'].map(function (s) { return gr[s] ? ED.items[gr[s]].n : '-'; }).join(', ')) + ' | Tonics: ' + g.sv.tonics + ' | Orrath defeated: ' + g.sv.bossKills;
    hot.forEach(function (h) { var c = h.st(); h.el.classList.toggle('off', !c.ready); h.el.classList.toggle('ready', !!c.ready); h.el.classList.toggle('nomp', !!c.short); h.el.classList.toggle('tpb', !!c.tp); h.bar.style.width = Math.round(c.f * 100) + '%'; h.num.textContent = c.short && c.ready ? 'no MP' : c.txt; });
  }
  function enmity(m) {
    var top = 0, mine = m.hate[g.p.id] || 0, k; for (k in m.hate) top = Math.max(top, m.hate[k]);
    return !top ? 'none' : (mine >= top ? 'TOP (it hunts you)' : Math.round(mine / top * 100) + '% of top');
  }
  /* music follows the situation: field / camp / battle / boss; a fanfare plays after a win */
  var won = false, mCur = 'field', mCand = 'field', mT = 0;
  function musicTick(dt) {
    var fight = false, boss = false, p = g.p;
    g.mons.forEach(function (m) { if (!m.dead && Object.keys(m.hate).length) { fight = true; if (m.kind === 'boss') boss = true; } });
    if (p.engaged && p.tgt && !p.tgt.dead) { fight = true; if (p.tgt.kind === 'boss') boss = true; }
    var w = fight ? (boss ? 'boss' : 'battle') : (g.inCamp() ? 'camp' : 'field');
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
    arr.forEach(function (l) { if (l.type === 'win' && /defeated/.test(l.msg)) won = true; else if (/black out/.test(l.msg)) won = false; if (l.type === 'level' && /LEVEL UP/.test(l.msg)) Snd.play('level'); else if (l.type === 'win' && /defeated/.test(l.msg)) Snd.play('death'); var d = document.createElement('div'); d.className = l.type; d.textContent = '[' + Math.floor(l.t) + 's] ' + l.msg; el.appendChild(d); });
    rendered = g.logN; while (el.children.length > 250) el.removeChild(el.firstChild); el.scrollTop = el.scrollHeight;
  }

  /* ---------- HUD overlay: names, bars, numbers, banners ---------- */
  var BCOL = { ws: '#ffffff', chain: '#ffb040', burst: '#e0a0ff', monmove: '#ff7040', fire: '#ff9040', blizzard: '#90d8ff', cure: '#70ff90', protect: '#80d8ff', sleep: '#b0a0ff', provoke: '#ff6060', berserk: '#ff6040', sneak: '#c0c0d0', steal: '#ffd040' };
  function handleEvents() {
    g.ev.forEach(function (e) {
      try { R3.event(e); } catch (x) { }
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
    ox.fillText(e.isPlayer ? 'You' : e.name.split(' ')[0] + (e.team === 'm' ? ' L' + e.lvl : ''), x, y - 4);
    if (e.asleep > g.t) ox.fillText('asleep', x, y + 17);
    if (e.cast) { var pr = 1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast; ox.shadowBlur = 0; ox.fillStyle = '#000'; ox.fillRect(x - 24, y + 8, 48, 6); ox.fillStyle = BCOL[e.cast.id] || '#6af'; ox.fillRect(x - 24, y + 8, 48 * Math.max(0, Math.min(1, pr)), 6); ox.fillStyle = '#fff'; ox.shadowBlur = 3; ox.fillText(ED.abil[e.cast.id].n, x, y + 24); }
    ox.shadowBlur = 0; ox.textAlign = 'left';
  }
  function hud() {
    ox.clearRect(0, 0, VW, VH);
    g.mons.forEach(function (m) { if (!m.dead && Math.hypot(m.x - g.p.x, m.y - g.p.y) < 900) label(m); }); g.trusts.forEach(label); label(g.p);
    ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 4;
    g.fx.forEach(function (f) { var age = g.t - f.t, o = R3.project(f.x / S, 2.3 + age * 1.4, f.y / S); if (!o.vis) return; ox.globalAlpha = Math.max(0, 1 - age / 1.1); ox.fillStyle = f.col; ox.font = 'bold 18px sans-serif'; ox.fillText(f.txt, o.x, o.y); });
    banners = banners.filter(function (b) { return g.t - b.t < 1.8; });
    banners.forEach(function (b) {
      var age = g.t - b.t, o = R3.project(b.e.x / S, b.h + age * 0.6, b.e.y / S); if (!o.vis) return;
      ox.globalAlpha = age < 1.2 ? 1 : Math.max(0, 1 - (age - 1.2) / 0.6); ox.font = (b.big ? 'bold 26px' : 'bold 17px') + ' sans-serif'; ox.lineWidth = 4; ox.strokeStyle = '#000'; ox.strokeText(b.txt, o.x, o.y); ox.fillStyle = b.col; ox.fillText(b.txt, o.x, o.y);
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
      var kx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ky = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), yw = R3.yaw();
      if (keys.q) R3.rotate(-1.8 * dt); if (keys.e) R3.rotate(1.8 * dt);
      g.step(dt, { dx: Math.cos(yw) * kx - Math.sin(yw) * ky, dy: -Math.sin(yw) * kx - Math.cos(yw) * ky });
      if (at) autotest();
      if (shot) shotScript();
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
    musicTick(dt); sim(dt, true); hud(); updatePanels(); renderLog();
    requestAnimationFrame(frame);
  }  /* ?autotest : scripted melee fight used by the headless check */
  function autotest() {
    var p = g.p; if (atState === 0) { var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25; p.y = m.y; g.setTarget(m); g.engage(); atState = 1; }
    else if (atState === 1) { if (p.tp >= 1000) g.useWS(p, g.availWS()[0], p.tgt); if (p.tgt.dead) { atState = 2; document.title = 'AUTOTEST PASS logs=' + g.logN; } if (p.dead) document.title = 'AUTOTEST DEFEAT'; }
  }
  /* ?shot=fire|cure|chain : set up one spell, then freeze mid-effect for a screenshot */
  function shotScript() {
    var p = g.p;
    if (shotN === 0) {
      var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0]; g.sv.main = 'BLM'; g.sv.sub = 'WHM'; g.sv.jobs.BLM.lv = 8; g.recalc(true);
      m.hate = {}; m.hp = m.mhp; p.x = m.x - 110; p.y = m.y + 20; g.setTarget(m); R3.snap(); R3.rotate(2.2); R3.tilt(0.3); R3.zoom(-6); g.trusts = []; g.summon('tank'); g.summon('healer'); g.summon('mage'); g.trusts[0].x = m.x - 70; g.trusts[0].y = m.y - 30; if (params.indexOf('menu') >= 0) toggleMenu(true); shotN = 1;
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