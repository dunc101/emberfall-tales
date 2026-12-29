/* Emberfall Tales - browser front end: canvas, input, panels. */
(function () {
  var ED = Emberfall.ED, Game = Emberfall.Game;
  window.onerror = function (m, s, l) { var e = document.getElementById('err'); e.style.display = 'block'; e.textContent += m + ' (' + l + ')\n'; document.title = 'ERROR ' + m; };
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), cx = cv.getContext('2d'), VW = cv.width, VH = cv.height;
  var g = new Game(Game.load());
  window.__game = g;
  var keys = {}, cam = { x: 0, y: 0 }, last = performance.now(), rendered = 0, sig = '';

  /* decorative trees, fixed layout */
  var trees = [], seed = 7; function rr() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for (var i = 0; i < 90; i++) { var tx = rr() * ED.W, ty = rr() * ED.H; if (Math.hypot(tx - ED.camp.x, ty - ED.camp.y) > 120) trees.push([tx, ty, 10 + rr() * 10]); }

  /* ---------- input ---------- */
  var hot = [];
  window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'SELECT') return;
    var k = e.key.toLowerCase(); keys[k] = true;
    if (k === 'tab') { e.preventDefault(); g.tab(); }
    else if (k === 'f') g.engage();
    else if (k === 'escape') { g.p.engaged = false; }
    else if (k === 'h') g.useTonic();
    else if (k === ' ') { e.preventDefault(); wsBest(); }
    else if (k >= '1' && k <= '9') { var h = hot[+k - 1]; if (h) h.fn(); }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { keys = {}; });
  cv.addEventListener('mousedown', function (e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width + cam.x, y = (e.clientY - r.top) * VH / r.height + cam.y, best = null, bd = 1e9;
    g.mons.forEach(function (m) { var d = Math.hypot(m.x - x, m.y - y); if (!m.dead && d < m.r + 12 && d < bd) { best = m; bd = d; } });
    if (best) g.setTarget(best);
  });
  function wsBest() { var w = g.availWS(); if (w.length) g.useWS(g.p, w[w.length - 1], g.p.tgt); }
  $('engbtn').onclick = function () { g.engage(); };
  $('tabbtn').onclick = function () { g.tab(); };
  $('tonbtn').onclick = function () { g.useTonic(); };
  $('resetbtn').onclick = function () { if (confirm('Erase your save and start over?')) { localStorage.removeItem('emberfall_save_v1'); g.persist = function () { }; location.reload(); } };
  window.addEventListener('beforeunload', function () { g.persist(); });

  /* ---------- panels ---------- */
  var jobOpts = Object.keys(ED.jobs).map(function (j) { return '<option value="' + j + '">' + ED.jobs[j].n + '</option>'; }).join('');
  $('mainsel').innerHTML = jobOpts; $('subsel').innerHTML = jobOpts;
  $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub;
  $('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); };
  ED.trusts.forEach(function (t) {
    var b = document.createElement('button'); b.textContent = t.n + ' (' + t.role + ')'; b.dataset.id = t.id; b.style.display = 'block'; b.style.margin = '3px 0'; b.style.width = '100%';
    b.onclick = function () { g.summon(t.id); }; $('trusts').appendChild(b);
  });

  function buildHotbar() {
    var s = g.sv.main + g.sv.sub + g.main().lv + g.subLv(); if (s === sig) return; sig = s;
    hot = []; var bar = $('hotbar'); bar.innerHTML = '';
    function add(label, sub, fn, cdf) {
      var n = hot.length + 1, b = document.createElement('div'); b.className = 'hb'; b.innerHTML = '<div class="cd"></div><b>' + n + ' ' + label + '</b><small>' + sub + '</small>';
      b.onclick = fn; b.title = sub; bar.appendChild(b); hot.push({ fn: fn, el: b, cdf: cdf });
    }
    g.availWS().forEach(function (id) { add(ED.ws[id].n, 'WS 1000 TP+ [' + ED.ws[id].prop + ']', function () { g.useWS(g.p, id, g.p.tgt); }, function () { return g.p.tp >= 1000 ? 0 : 1; }); });
    g.availAbils().forEach(function (id) {
      var a = ED.abil[id];
      add(a.n, (a.mp ? a.mp + ' MP, ' : '') + a.cd + 's', function () { g.useAbil(g.p, id, g.p.tgt); }, function () { var c = (g.p.cds[id] || 0) - g.t; return c > 0 ? c / a.cd : (g.p.mp < a.mp ? 1 : 0); });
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
    hot.forEach(function (h) { var c = h.cdf(); h.el.classList.toggle('off', c > 0); h.el.firstChild.style.width = Math.min(100, c * 100) + '%'; });
  }
  function enmity(m) {
    var top = 0, mine = m.hate[g.p.id] || 0, k; for (k in m.hate) top = Math.max(top, m.hate[k]);
    return !top ? 'none' : (mine >= top ? 'TOP (it hunts you)' : Math.round(mine / top * 100) + '% of top');
  }
  function renderLog() {
    var n = g.logN - rendered; if (n <= 0) return; var el = $('log'), arr = g.logs.slice(-Math.min(n, g.logs.length));
    arr.forEach(function (l) { var d = document.createElement('div'); d.className = l.type; d.textContent = '[' + Math.floor(l.t) + 's] ' + l.msg; el.appendChild(d); });
    rendered = g.logN; while (el.children.length > 250) el.removeChild(el.firstChild); el.scrollTop = el.scrollHeight;
  }

  /* ---------- drawing ---------- */
  function shape(e) {
    var x = e.x - cam.x, y = e.y - cam.y, r = e.r;
    cx.save(); cx.translate(x, y);
    if (e.team === 'm') {
      var d = ED.mons[e.kind]; cx.fillStyle = d.col; cx.strokeStyle = '#000'; cx.lineWidth = 2;
      if (e.kind === 'hare') { cx.beginPath(); cx.ellipse(0, 0, r, r * 0.8, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillRect(-r * 0.6, -r * 1.5, 4, r * 0.8); cx.fillRect(r * 0.2, -r * 1.5, 4, r * 0.8); cx.fillStyle = '#ffd060'; cx.fillRect(-4, -3, 3, 3); cx.fillRect(3, -3, 3, 3); }
      else if (e.kind === 'gnasher') { cx.beginPath(); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283, rad = i % 2 ? r * 0.75 : r * 1.2; cx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.fillRect(-5, 2, 3, 5); cx.fillRect(3, 2, 3, 5); cx.fillStyle = '#f33'; cx.fillRect(-6, -4, 4, 3); cx.fillRect(3, -4, 4, 3); }
      else { cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#ff9a3c'; for (var j = 0; j < 7; j++) { var b = j / 7 * 6.283 + g.t * 0.5; cx.beginPath(); cx.moveTo(Math.cos(b) * r, Math.sin(b) * r); cx.lineTo(Math.cos(b + 0.2) * r, Math.sin(b + 0.2) * r); cx.lineTo(Math.cos(b + 0.1) * (r + 14), Math.sin(b + 0.1) * (r + 14)); cx.fill(); } cx.fillStyle = '#ffe060'; cx.fillRect(-9, -6, 6, 5); cx.fillRect(4, -6, 6, 5); }
    } else {
      var col = e.isPlayer ? ED.jobs[g.sv.main].col : (ED.trusts.filter(function (t) { return t.id === e.tid; })[0].col);
      cx.fillStyle = col; cx.strokeStyle = e.isPlayer ? '#fff' : '#000'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.stroke();
      cx.fillStyle = '#000'; cx.fillRect(Math.cos(e.face) * 4 - 2, Math.sin(e.face) * 4 - 2, 4, 4);
      if (e.buffs.protect > g.t) { cx.strokeStyle = '#6cf'; cx.beginPath(); cx.arc(0, 0, r + 4, 0, 7); cx.stroke(); }
      if (e.buffs.berserk > g.t) { cx.strokeStyle = '#f64'; cx.beginPath(); cx.arc(0, 0, r + 7, 0, 7); cx.stroke(); }
    }
    cx.restore();
    if (e.asleep > g.t) { cx.fillStyle = '#9cf'; cx.font = 'bold 14px sans-serif'; cx.fillText('Zzz', x + 8, y - r - 12); }
    var w = Math.max(26, r * 2); cx.fillStyle = '#000'; cx.fillRect(x - w / 2, y - r - 10, w, 4); cx.fillStyle = e.team === 'm' ? '#d44' : '#4c4'; cx.fillRect(x - w / 2, y - r - 10, w * Math.max(0, e.hp / e.mhp), 4);
    cx.fillStyle = '#fff'; cx.font = '11px sans-serif'; cx.textAlign = 'center';
    cx.fillText(e.isPlayer ? 'You' : e.name.split(' ')[0] + (e.team === 'm' ? ' L' + e.lvl : ''), x, y + r + 12); cx.textAlign = 'left';
    if (e.cast) { var ca = e.cast, pr = 1 - (ca.end - g.t) / ED.abil[ca.id].cast; cx.fillStyle = '#000'; cx.fillRect(x - 20, y + r + 16, 40, 5); cx.fillStyle = '#6af'; cx.fillRect(x - 20, y + r + 16, 40 * pr, 5); cx.fillStyle = '#fff'; cx.fillText(ED.abil[ca.id].n, x - 20, y + r + 31); }
  }
  function draw() {
    var p = g.p; cam.x = Math.max(0, Math.min(ED.W - VW, p.x - VW / 2)); cam.y = Math.max(0, Math.min(ED.H - VH, p.y - VH / 2));
    cx.fillStyle = '#2b3b24'; cx.fillRect(0, 0, VW, VH);
    cx.fillStyle = '#334629'; for (var gx = -(cam.x % 60); gx < VW; gx += 60) for (var gy = -(cam.y % 60); gy < VH; gy += 60) if (((gx + gy) / 60 | 0) % 2) cx.fillRect(gx, gy, 60, 60);
    var bx = 1000 - cam.x, by = 0 - cam.y; cx.fillStyle = '#4a2e1c'; cx.fillRect(1170 - cam.x, 250 - cam.y, 330, 400); /* scorched ground around boss */
    cx.fillStyle = '#6b3a1e'; for (var s = 0; s < 14; s++) cx.fillRect(1200 + (s * 53 % 260) - cam.x, 270 + (s * 97 % 340) - cam.y, 12, 6);
    trees.forEach(function (t) { var x = t[0] - cam.x, y = t[1] - cam.y; if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) return; cx.fillStyle = '#4a3020'; cx.fillRect(x - 2, y, 4, t[2] * 0.6); cx.fillStyle = '#1f5a2a'; cx.beginPath(); cx.arc(x, y, t[2], 0, 7); cx.fill(); });
    /* camp */
    var c = ED.camp, ccx = c.x - cam.x, ccy = c.y - cam.y; cx.strokeStyle = '#ffb060'; cx.lineWidth = 2; cx.setLineDash([8, 6]); cx.beginPath(); cx.arc(ccx, ccy, c.r, 0, 7); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = '#8a5a30'; cx.beginPath(); cx.moveTo(ccx - 18, ccy + 14); cx.lineTo(ccx, ccy - 22); cx.lineTo(ccx + 18, ccy + 14); cx.fill();
    var fl = 4 + Math.sin(g.t * 9) * 2; cx.fillStyle = '#ff7a20'; cx.beginPath(); cx.arc(ccx + 30, ccy + 8, fl, 0, 7); cx.fill(); cx.fillStyle = '#ffd060'; cx.fillStyle = '#ffd060'; cx.font = '11px sans-serif'; cx.fillText('Home Camp', ccx - 28, ccy - c.r - 6);
    /* target ring */
    var t = p.tgt; if (t && !t.dead) { cx.strokeStyle = p.engaged ? '#ff4040' : '#ffe040'; cx.lineWidth = 2; cx.beginPath(); cx.arc(t.x - cam.x, t.y - cam.y, t.r + 6 + Math.sin(g.t * 6), 0, 7); cx.stroke(); }
    g.mons.forEach(function (m) { if (!m.dead) shape(m); }); g.trusts.forEach(shape); shape(p);
    g.fx.forEach(function (f) { var a = 1 - (g.t - f.t) / 1.1; cx.globalAlpha = Math.max(0, a); cx.fillStyle = f.col; cx.font = 'bold 14px sans-serif'; cx.fillText(f.txt, f.x - cam.x - 8, f.y - cam.y - (g.t - f.t) * 28); cx.globalAlpha = 1; });
    /* chain / burst banner */
    var msg = ''; if (g.burst) msg = 'MAGIC BURST WINDOW: cast Fire or Blizzard now! (' + Math.max(0, g.burst.until - g.t).toFixed(1) + 's)'; else if (g.chain && g.t - g.chain.t < 5) msg = 'Skillchain window (' + g.chain.prop + '): use a weapon skill now (' + Math.max(0, 5 - (g.t - g.chain.t)).toFixed(1) + 's)';
    if (msg) { cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(VW / 2 - 230, 8, 460, 24); cx.fillStyle = '#ffb060'; cx.font = 'bold 13px sans-serif'; cx.textAlign = 'center'; cx.fillText(msg, VW / 2, 25); cx.textAlign = 'left'; }
  }

  /* ---------- main loop ---------- */
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    g.step(dt, { dx: dx, dy: dy }); draw(); updatePanels(); renderLog(); autotest();
    requestAnimationFrame(frame);
  }
  /* ?autotest : scripted fight used by the headless check */
  var at = location.search.indexOf('autotest') >= 0, atState = 0;
  function autotest() {
    if (!at) return; var p = g.p;
    if (atState === 0) { var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25; p.y = m.y; g.setTarget(m); g.engage(); atState = 1; g.sv.jobs[g.sv.main].lv = 1; }
    else if (atState === 1) { if (p.tp >= 1000) g.useWS(p, g.availWS()[0], p.tgt); if (p.tgt.dead) { atState = 2; document.title = 'AUTOTEST PASS logs=' + g.logN; } if (p.dead) document.title = 'AUTOTEST DEFEAT'; }
  }
  /* speed up the autotest: fake clock steps */
  if (at) { var _f = frame; frame = function (now) { for (var i = 0; i < 20; i++) { g.step(0.1, { dx: 0, dy: 0 }); autotest(); } _f(now); }; }
  requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
})();
