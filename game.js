/* Emberfall Tales - browser front end: input, panels, HUD overlay. Rendering is in render3d.js. */
(function () {
  var ED = Emberfall.ED, Game = Emberfall.Game, S = 20;
  window.onerror = function (m, s, l) { var e = document.getElementById('err'); e.style.display = 'block'; e.textContent += m + ' (' + l + ')\n'; document.title = 'ERROR ' + m; };
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ov = $('ov'), ox = ov.getContext('2d'), VW = ov.width, VH = ov.height;
  /* which character: the slot chosen on the title screen (kept per tab); tests and shots skip the title and use the old single key */
  var Sl = ED.Slots, bypass = /shot=|autotest|notitle|demo/.test(location.search), slotId = null, sv0 = null, titleOn = false;
  if (bypass) sv0 = Game.load(); else { try { Sl.migrateOld(); } catch (e) { } slotId = Sl.active(); var r0 = slotId && Sl.read(slotId); if (r0) { sv0 = r0.sv; if (r0.prev) setTimeout(function () { g.log('The newest save was damaged. Your previous save was loaded.', 'bad'); }, 500); } else { slotId = null; titleOn = true; } }
  var g = new Game(sv0); if (slotId) g.slotId = slotId; if (titleOn) g.noSave = true;
  window.__game = g;
  var keys = {}, last = performance.now(), rendered = 0, sig = '', hot = [], banners = [], frozen = false;
  var params = location.search, SCL = 2;
  function layout() { SCL = window.innerWidth >= 2400 ? 3 : 2; var w = window.innerWidth, h = window.innerHeight; cv.width = Math.ceil(w / SCL); cv.height = Math.ceil(h / SCL); cv.style.width = cv.width * SCL + 'px'; cv.style.height = cv.height * SCL + 'px'; ov.width = w; ov.height = h; VW = w; VH = h; R3.resize(cv.width, cv.height, SCL); }
  layout();
  try { R3.init(cv, g); R3.snap(); } catch (err) { var el = $('err'); el.style.display = 'block'; el.textContent = '3D view failed to start: ' + err.message; }

  /* ---------- input ---------- */
  window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'SELECT') return;
    if (titleOn) return;
    var k = e.key.toLowerCase(); keys[k] = true;
    if (inDialog()) { if (k === 'enter' || k === ' ' || k === 'e') { e.preventDefault(); if (talk) talkNext(); } else if (k === 'escape') { closeTalk(); closeShop(); } return; }
    if (k === 't') { talkNearest(); return; }
    if (k === 'tab') { e.preventDefault(); g.tab(e.shiftKey); }
    else if (k === 'f8') { e.preventDefault(); g.targetNearest('npc'); }
    else if (k === 'f9') { e.preventDefault(); g.targetNearest('mon'); }
    else if (k === 'enter') { e.preventDefault(); talkTarget(); }
    else if (k === 'f') g.engage();
    else if (k === 'escape') { if (mapOpen()) toggleMap(false); else if (craftOpen()) toggleCraft(false); else if (bestOpen()) toggleBest(false); else if (shrineOpen()) toggleShrine(false); else if (questOpen()) toggleQuest(false); else if (worldOpen()) toggleWorld(false); else if (equipOpen()) toggleEquip(false); else if (invOpen()) toggleInv(false); else if (menuOpen()) toggleMenu(false); else { g.p.engaged = false; g.p.dest = null; g.p.tgt = null; } }
    else if (k === 'c') toggleMenu();
    else if (k === 'i') toggleInv();
    else if (k === 'q') toggleEquip();
    else if (k === 'o') toggleWorld();
    else if (k === 'g') { guideOn = !guideOn; trkSig = ''; g.log('Guide arrow ' + (guideOn ? 'on' : 'off') + '.', 'sys'); }
    else if (k === 'j') toggleQuest();
    else if (k === 'm') toggleMap();
    else if (k === 'e') { if (g.shrineNear() && !g.gatherNear()) toggleShrine(true); else if (!gatherNow()) talkTarget(); }
    else if (k === 'r') g.toggleMount();
    else if (k === 'b') toggleBest();
    else if (k === 'l') g.recall();
    else if (k === 'h') g.useTonic();
    else if (k === 'n') { Snd.start(); $('mutebtn').textContent = Snd.toggleMute() ? 'Unmute (N)' : 'Mute (N)'; }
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
  $('fxvol').value = Math.round(Snd.fx() * 100); $('fxvol').oninput = function () { Snd.start(); Snd.setFx(this.value / 100); Snd.play('hit'); }; $('mutebtn').textContent = Snd.muted() ? 'Unmute (N)' : 'Mute (N)';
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
    if (h.npc) { g.setTarget(h.npc); goTalk(h.npc); return; }
    if (h.gather) { g.p.dest = { x: h.gather.x, y: h.gather.y + 8 }; return; }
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
  $('resetbtn').onclick = function () { if (g.inCombat()) { g.log('Finish the fight first.', 'sys'); return; } g.persist(); g.noSave = true; Sl.setActive(null); location.href = location.pathname; };
  window.addEventListener('beforeunload', function () { g.persist(); });

  /* ---------- windows: drag, log size, menu ---------- */
  var ui = {}; try { ui = JSON.parse(localStorage.getItem('emberfall_ui') || '{}'); } catch (e) { }
  /* the Target window sits just above the Skills bar, between the Battle Log and the Party window, until you drag it somewhere else */
  if (!ui.v || ui.v < 2) { if (ui.pos) delete ui.pos['w-target']; ui.v = 2; try { localStorage.setItem('emberfall_ui', JSON.stringify(ui)); } catch (e) { } }
  function placeTarget() {
    var w = $('w-target'); if (ui.pos && ui.pos['w-target']) return;
    var hot = $('w-hot').getBoundingClientRect(), lg = $('w-log').getBoundingClientRect(), pt = $('w-party').getBoundingClientRect(), tw = w.offsetWidth || 300, th = w.offsetHeight || 60;
    var lo = lg.right + 8, hi = pt.left - 8 - tw, x = hot.left + hot.width / 2 - tw / 2; x = Math.max(lo > hi ? 8 : lo, Math.min(hi < lo ? lo : hi, x)); if (!isFinite(x)) x = 8;
    w.style.left = Math.round(x) + 'px'; w.style.top = Math.max(4, Math.round(hot.top - th - 6)) + 'px'; w.style.right = w.style.bottom = 'auto'; w.style.transform = 'none';
  }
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
  function refreshJobs() { var o = Object.keys(ED.jobs).filter(function (j) { return g.jobOpen(j); }).map(function (j) { return '<option value="' + j + '">' + ED.jobs[j].n + '</option>'; }).join(''); if ($('mainsel').innerHTML !== o) { $('mainsel').innerHTML = o; $('subsel').innerHTML = o; $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub; } }
  function toggleMenu(show) { refreshJobs(); $('w-menu').style.display = (show === undefined ? !menuOpen() : show) ? 'block' : 'none'; }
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
    return '<div class="tt-h"><b>' + d.n + '</b><span>' + ED.jobName(d.job) + ' - ' + d.role + '</span></div><div class="tt-b">' + d.tip + '</div>' + list + row('Summon time', '5 seconds (stand still)') + (g.sv.tr[tid] ? '' : '<div class="tt-lock">Locked. Finish "' + ED.quests[ED.trustQuest[tid]].n + '" in town (' + d.questHint + ').</div>');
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
  var talk = null, pendingTalk = null, shopId = null, shopTab = 'buy';
  function inDialog() { return !!talk || !!shopId; } /* the clock stops while you talk or shop */
  function zoneIn(name) {
    var f = $('fade'), z = $('zonename'); f.style.transition = 'none'; f.style.opacity = 1; closeTalk(); closeShop(); pendingTalk = null; hideTip();
    setTimeout(function () { f.style.transition = 'opacity .7s'; f.style.opacity = 0; z.textContent = name; z.style.opacity = 1; setTimeout(function () { z.style.opacity = 0; }, 2400); }, 260);
  }
  function openTalk(n) { if (talk) return; var conv = g.talk(n); talk = { n: n, conv: conv, page: 0 }; closeShop(); g.p.dest = null; Snd.play('click'); renderTalk(); }
  function renderTalk() {
    var w = $('w-talk'); if (!talk) { w.style.display = 'none'; return; } var c = talk.conv, last = talk.page >= c.pages.length - 1;
    var pg = c.pages[talk.page], sp = /^([A-Z][^|]{1,34})\|([\s\S]*)$/.exec(pg); $('talkname').textContent = sp ? sp[1] : c.name; $('talktext').textContent = sp ? sp[2] : pg; $('talkchoices').innerHTML = last ? c.choices.map(function (ch, i) { return '<button data-i="' + i + '">' + ch.t + '</button>'; }).join('') : '';
    $('talkhint').style.display = last && c.choices.length ? 'none' : 'block'; w.style.display = 'block';
  }
  function talkNext() { if (!talk) return; var c = talk.conv; if (talk.page < c.pages.length - 1) { talk.page++; renderTalk(); Snd.play('click'); } else if (!c.choices.length) closeTalk(); }
  function closeTalk() { talk = null; renderTalk(); }
  $('w-talk').addEventListener('click', function (e) { var i = e.target.dataset && e.target.dataset.i; if (i != null && talk) { Snd.play('click'); doChoice(talk.conv.choices[+i]); } else if (talk && e.target.tagName !== 'BUTTON') talkNext(); });
  function doChoice(ch) {
    if (ch.run) { var nx = ch.run(); if (nx) { talk.conv = nx; talk.page = 0; renderTalk(); } else closeTalk(); return; }
    if (ch.act === 'shop') { var id = ch.arg; closeTalk(); openShop(id); }
    else if (ch.act === 'craft') { closeTalk(); toggleCraft(true); }
    else if (ch.act === 'rest') { var ok = g.rest(); talk.conv = { name: talk.conv.name, pages: [ok ? 'Sleep well. You wake up rested, and your game is saved.' : 'Sorry, a bed costs Embers and you are short.'], choices: [] }; talk.page = 0; renderTalk(); }
    else if (ch.act === 'chat') { var keep = talk.conv.choices; talk.conv = { name: talk.conv.name, pages: [g.chat(talk.n.npc)], choices: keep }; talk.page = 0; renderTalk(); }
    else closeTalk();
  }
  function goTalk(n) { if (Math.hypot(g.p.x - n.x, g.p.y - n.y) < 64) { openTalk(n); return; } g.p.dest = { x: n.x, y: n.y + 34 }; R3.mark(n.x / S, (n.y + 34) / S); pendingTalk = n; }
  function talkNearest() { var best = null, bd = 90; g.npcs.forEach(function (n) { var d = Math.hypot(g.p.x - n.x, g.p.y - n.y); if (d < bd) { bd = d; best = n; } }); if (best) openTalk(best); }
  var STAT_ORDER = ['dmg', 'delay', 'def', 'hp', 'mp', 'str', 'dex', 'vit', 'agi', 'int', 'mnd', 'atk', 'acc', 'eva', 'mab', 'cure', 'haste', 'enm', 'refresh'], PCT = { haste: 1, cure: 1, enm: 1, mab: 1 };
  function statTxt(k, v) { return k === 'delay' || k === 'dmg' ? String(v) : (v > 0 ? '+' : '') + v + (PCT[k] ? '%' : ''); }
  function diffTxt(k, d) { if (!d) return ''; var good = k === 'delay' ? d < 0 : d > 0; return ' <span class="' + (good ? 'tt-up' : 'tt-dn') + '">(' + (d > 0 ? '+' : '') + Math.round(d * 10) / 10 + ')</span>'; }
  function itemTip(id) {
    var it = ED.items[id], sell = row('Sell value', it.key ? 'Cannot be sold' : it.sell + ' Embers');
    if (it.learn) return skillTip(ED.abil[it.learn] ? 'abil' : 'ws', it.learn) + sell;
    var lines = '', req = '', setTxt = '';
    if (it.slot) {
      var worn = ED.items[g.sv.gear[it.slot]], can = g.canWear(id);
      lines = STAT_ORDER.filter(function (k) { return it[k] || (worn && worn !== it && worn[k]); }).map(function (k) { return row(ED.statNames[k], statTxt(k, it[k] || 0) + (worn && worn !== it ? diffTxt(k, (it[k] || 0) - (worn[k] || 0)) : '')); }).join('');
      req = '<div class="tt-req' + (can ? '' : ' bad') + '">' + ED.reqTag(it) + (can ? '' : ' - you cannot use this yet') + '</div>';
      if (it.set) { var S = ED.sets[it.set], pcs = Object.keys(ED.items).filter(function (k) { return ED.items[k].set === it.set; }), have = g.setCounts(g.sv.gear)[it.set] || 0;
        setTxt = '<div class="tt-set"><b>' + S.n + ' set</b> (' + have + '/' + pcs.length + ' worn)<br>' + pcs.map(function (k) { return '<span class="' + (g.sv.gear[ED.items[k].slot] === k ? 'on' : 'own') + '">' + ED.items[k].n + '</span>'; }).join(', ') + '<br>' + Object.keys(S.bonus).map(function (n) { return '<span class="' + (have >= +n ? 'on' : '') + '">' + n + ' pieces: ' + Object.keys(S.bonus[n]).map(function (k) { return ED.statNames[k] + ' ' + statTxt(k, S.bonus[n][k]); }).join(', ') + '</span>'; }).join('<br>') + '</div>'; }
    }
    return '<div class="tt-h"><b>' + it.n + '</b><span>' + (it.slot ? ED.slotNames[it.slot] : it.ty) + '</span></div>' + req + '<div class="tt-b">' + (it.d || '') + '</div>' + lines + setTxt + sell;
  }  function openShop(id) { shopId = id; shopTab = 'buy'; g.p.dest = null; renderShop(); $('w-shop').style.display = 'flex'; }
  function closeShop() { shopId = null; shopAsk = null; $('w-shop').style.display = 'none'; hideTip(); }
  var shopAsk = null;
  function renderShop() {
    if (!shopId) return; var sh = ED.shops[shopId], out = '', gearShop = Object.keys(sh.items).some(function (k) { return ED.items[k].slot; }), ids = Object.keys(sh.items).sort(function (a, b) { var x = ED.items[a], y = ED.items[b]; return gearShop ? (ED.slots.indexOf(x.slot) - ED.slots.indexOf(y.slot)) || sh.items[a] - sh.items[b] : sh.items[a] - sh.items[b]; });
    $('shopname').textContent = sh.n; $('shophead').innerHTML = '<button data-tab="buy"' + (shopTab === 'buy' ? ' class="tabon"' : '') + '>Buy</button> <button data-tab="sell"' + (shopTab === 'sell' ? ' class="tabon"' : '') + '>Sell</button> &nbsp; Your Embers: <span id="shopemb">' + COIN + g.sv.embers + '</span>';
    $('shopask').innerHTML = shopAsk ? 'Equip ' + ED.items[shopAsk].n + ' now? <button data-ask="yes">Yes</button><button data-ask="no">No</button>' : '';
    if (shopTab === 'sell') { g.invIds().forEach(function (id) { var it = ED.items[id], n = g.count(id); out += '<div class="shoprow" data-id="' + id + '"><span>' + ico(id, it).replace('<img', '<img style="width:20px;height:20px;vertical-align:middle;image-rendering:pixelated"') + ' ' + it.n + ' x' + n + '</span><span class="sp">' + COIN + it.sell + '</span><button data-sell="' + id + '">Sell 1</button></div>'; }); $('shoplist').innerHTML = out || '<div class="sub">Nothing to sell.</div>'; return; }
    var lastSlot = null;
    ids.forEach(function (id) {
      var it = ED.items[id], pr = sh.items[id], why = g.cantBuy(id, pr), can = it.slot ? g.canWear(id) : true;
      if (gearShop && it.slot !== lastSlot) { lastSlot = it.slot; out += '<div class="eqh">' + ED.slotNames[it.slot] + '</div>'; }
      out += '<div class="shoprow" data-id="' + id + '"><span>' + it.n + (it.slot ? '<span class="rq' + (can ? '' : ' bad') + '">' + ED.reqTag(it) + '</span>' : '') + (why && why !== 'Not enough Embers' ? ' <span class="why">' + why + '</span>' : '') + '</span><span class="sp">' + COIN + pr + '</span><button data-id="' + id + '" data-p="' + pr + '"' + (why ? ' disabled' : '') + '>' + (why === 'Already known' ? 'Known' : why === 'Already owned' ? 'Owned' : 'Buy') + '</button></div>';
    });
    var sc = $('shoplist').scrollTop; $('shoplist').innerHTML = out; $('shoplist').scrollTop = sc;
  }
  $('shopask').addEventListener('click', function (e) { var a = e.target.dataset && e.target.dataset.ask; if (!a) return; if (a === 'yes' && shopAsk) { g.equip(shopAsk); invSig = ''; sig = ''; } shopAsk = null; renderShop(); });  $('shophead').addEventListener('click', function (e) { var t = e.target.dataset && e.target.dataset.tab; if (t) { shopTab = t; renderShop(); } });
  $('shoplist').addEventListener('click', function (e) { var sid = e.target.dataset && e.target.dataset.sell; if (sid) { g.sellItem(sid, 1); Snd.play('click'); renderShop(); invSig = ''; return; } var id = e.target.dataset && e.target.dataset.id; if (id && e.target.tagName === 'BUTTON') { if (g.buy(id, +e.target.dataset.p)) { Snd.play('learn'); shopAsk = ED.items[id].slot && g.canWear(id) ? id : null; } renderShop(); invSig = ''; skSig = ''; sig = ''; } });
  $('shoplist').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.shoprow') : null; if (!r) hideTip(); else showTip('shop:' + r.dataset.id, function () { return itemTip(r.dataset.id); }, e); });
  $('shoplist').addEventListener('mouseleave', hideTip); $('shopclose').onclick = closeShop;

  /* ---------- map (M) and minimap ---------- */
  var mapLast = 0;
  function mapOpen() { return $('w-map').style.display !== 'none'; }
  function toggleMap(show) { var on = show === undefined ? !mapOpen() : show; $('w-map').style.display = on ? 'block' : 'none'; mapLast = 0; }
  function drawMap(c, big) {
    var x = c.getContext('2d'), Z = g.Z, gf = SP.gfx(Z), sc = Math.min(c.width / Z.W, c.height / Z.H), mx = (c.width - Z.W * sc) / 2, my = (c.height - Z.H * sc) / 2, r = big ? 5 : 3;
    x.imageSmoothingEnabled = true; x.fillStyle = '#0a0e22'; x.fillRect(0, 0, c.width, c.height); x.drawImage(gf.chunked ? gf.mini() : gf.ground, mx, my, Z.W * sc, Z.H * sc);
    function dot(px, py, col, rr) { x.fillStyle = col; x.fillRect(Math.round(mx + px * sc - rr / 2), Math.round(my + py * sc - rr / 2), rr, rr); }
    (Z.buildings || []).forEach(function (b) { x.fillStyle = 'rgba(80,140,255,.8)'; x.fillRect(Math.round(mx + b.x * sc), Math.round(my + (b.y - 46) * sc), Math.max(2, Math.round(b.w * sc)), Math.max(2, Math.round(46 * sc))); });
    (Z.lines || []).forEach(function (l) { x.fillStyle = '#ffd040'; x.fillRect(Math.round(mx + l.x * sc), Math.round(my + l.y * sc), Math.max(3, Math.round(l.w * sc)), Math.max(3, Math.round(l.h * sc))); if (big) { x.fillStyle = '#ffe890'; x.font = '11px sans-serif'; x.fillText('> ' + (l.label || l.to) + (l.req && !g.qDone(l.req) ? ' (sealed)' : ''), Math.max(4, Math.min(c.width - 150, mx + l.x * sc - 20)), Math.max(12, Math.min(c.height - 4, my + l.y * sc - 4))); } });
    (Z.gather || []).forEach(function (sp) { if (g.gatherSpotReady(sp)) dot(sp.x, sp.y, '#fff0a0', r - 1); });
    (Z.landmarks || []).forEach(function (l) { dot(l.x, l.y, '#a0f0ff', r); if (big) { x.fillStyle = '#c8f4ff'; x.font = '11px sans-serif'; x.fillText(l.label, mx + l.x * sc + 6, my + l.y * sc + 4); } });
    g.npcs.forEach(function (n) { dot(n.x, n.y, '#7fe08a', r); if (big && g.questMarker(n)) { x.fillStyle = '#ffe040'; x.font = 'bold 12px sans-serif'; x.fillText(g.questMarker(n), mx + n.x * sc + 5, my + n.y * sc - 3); } });
    g.mons.forEach(function (m) { if (!m.dead) dot(m.x, m.y, m.nm || m.kind === 'boss' ? '#ff8a20' : '#ff4040', m.nm || m.kind === 'boss' ? r + 1 : r - 1); });
    g.trusts.forEach(function (t) { dot(t.x, t.y, '#9fd0ff', r - 1); });
    if (Math.floor(g.t * 3) % 2 || big) dot(g.p.x, g.p.y, '#ffffff', r + 2); dot(g.p.x, g.p.y, '#d82020', r - 1);
    /* the waypoint goes last, so nothing hides it: a gold diamond that blinks (small map) or pulses (big map), with a ring, and an arrow on the border if it is off the map */
    var wpm = g.wp; if (wpm) {
      var ph = g.t * 5, on = big || Math.floor(g.t * 3) % 2 === 0, wx = mx + wpm.x * sc, wy = my + wpm.y * sc, sz = (big ? 9 : 6) * (1 + 0.3 * Math.sin(ph)), out = wx < 4 || wy < 4 || wx > c.width - 4 || wy > c.height - 4;
      if (out) { var ex = Math.max(6, Math.min(c.width - 6, wx)), ey = Math.max(6, Math.min(c.height - 6, wy)), an = Math.atan2(wy - c.height / 2, wx - c.width / 2); x.save(); x.translate(ex, ey); x.rotate(an); x.fillStyle = '#ffd24a'; x.strokeStyle = '#2a1a05'; x.beginPath(); x.moveTo(6, 0); x.lineTo(-5, -5); x.lineTo(-5, 5); x.closePath(); x.stroke(); x.fill(); x.restore(); }
      else if (on) { x.strokeStyle = 'rgba(255,230,120,' + (0.9 - 0.5 * ((ph / 6.3) % 1)) + ')'; x.lineWidth = 1.5; x.beginPath(); x.arc(wx, wy, sz + 3 + ((ph / 6.3) % 1) * 6, 0, 6.3); x.stroke(); x.fillStyle = '#ffd24a'; x.strokeStyle = '#2a1a05'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(wx, wy - sz); x.lineTo(wx + sz, wy); x.lineTo(wx, wy + sz); x.lineTo(wx - sz, wy); x.closePath(); x.stroke(); x.fill(); if (big) { x.fillStyle = '#fff2c8'; x.font = 'bold 11px sans-serif'; x.fillText(wpm.label, Math.max(4, Math.min(c.width - 200, wx + 12)), wy - 10); } }
    }
  }
  function mapTick() { if (g.t - mapLast < (g.wp ? 0.1 : 0.25)) return; mapLast = g.t; drawMap($('minimap'), false); if (worldOpen()) drawWorld(); if (mapOpen()) { drawMap($('mapcv'), true); $('mapzone').textContent = g.Z.name + (g.Z.lvRange ? '  (Lv ' + g.Z.lvRange[0] + '-' + g.Z.lvRange[1] + ')' : '  (safe town)'); } }
  $('mapclose').onclick = function () { toggleMap(false); };

  /* ---------- quest log (J) and tracker ---------- */
  function questOpen() { return $('w-quest').style.display !== 'none'; }
  function toggleQuest(show) { var on = show === undefined ? !questOpen() : show; $('w-quest').style.display = on ? 'block' : 'none'; qSig = ''; if (on) renderQuest(); }
  var qSig = '';
  function renderQuest() {
    /* rebuild only when something changed: a list rebuilt every frame swallows mouse clicks (the button is replaced between mouse-down and mouse-up) */
    var sig = JSON.stringify(g.sv.quests) + g.sv.track + g.count('hot_pie') + Object.keys(g.sv.inv).length + g.zoneId + g.qActiveIds().map(function (k) { return g.qText(k); }).join('|'); if (sig === qSig) { return; } qSig = sig; var act = g.qActiveIds().sort(function (a, b) { return (ED.quests[b].kind === 'Story') - (ED.quests[a].kind === 'Story'); }), out = '', tid = g.trackedId();
    act.forEach(function (id) {
      var q = ED.quests[id], s = g.sv.quests[id], main = q.kind === 'Story';
      out += '<div class="qq' + (main ? ' main' : '') + (id === tid ? ' tracked' : '') + '" data-id="' + id + '"><h4>' + (main ? '<span class="star">&#9733;</span>' : '') + q.n + '<span class="tag">' + (main ? 'Main story' + (q.ch ? ' - chapter ' + q.ch : '') : q.kind) + '</span><button class="trk" data-track="' + id + '">' + (id === tid ? 'Untrack' : 'Track') + '</button></h4>';
      q.steps.forEach(function (st, i) { out += '<div class="qs ' + (i < s.s ? 'done' : i === s.s ? 'cur' : '') + '">' + (i < s.s ? '&#10003; ' : i === s.s ? '&#9654; ' : '&#9675; ') + (i === s.s ? g.qText(id) : st.txt) + '</div>'; }); out += '<div class="sub" style="padding-left:12px;margin-top:2px">' + q.hint + '</div></div>';
    });
    if (!act.length) out += '<div class="sub">No active quests. Look for people with a gold star (main story) or a yellow ! over their heads in town.</div>';
    var done = Object.keys(g.sv.quests).filter(function (k) { return g.sv.quests[k].done && ED.quests[k]; }); out += '<div class="qq"><h4>Completed (' + done.length + ')</h4>' + (done.map(function (k) { return '<div class="qs done">' + (ED.quests[k].kind === 'Story' ? '&#9733; ' : '') + ED.quests[k].n + '</div>'; }).join('') || '<div class="sub">None yet.</div>') + '</div>';
    $('questlist').innerHTML = out;
  }
  $('questlist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.track; if (!id) { var h = e.target.closest ? e.target.closest('.qq[data-id]') : null; id = h && h.dataset.id; } if (id) { if (id === g.trackedId()) g.setTrack(null); else { g.setTrack(id); guideOn = true; } qSig = ''; renderQuest(); trkSig = ''; trkT = -9; trackerTick(); Snd.play('click'); } });
  /* tracker panel (top right under the minimap): the tracked quest, its step, and where to go */
  var trkSig = '', guideOn = true, trkT = 0;
  function trackerTick() {
    var id = g.trackedId(), wp = g.wp = id ? g.waypoint() : null, html = '';
    if (id && !inDialog()) {
      var q = ED.quests[id]; html = '<div class="trh">' + (q.kind === 'Story' ? '&#9733; ' : '') + q.n + '</div><div>' + g.qText(id) + '</div>' + (wp ? '<div class="trw">&#9654; ' + wp.label + ' - ' + Math.round(wp.dist / 10) + ' m' + (wp.sealed ? ' (sealed)' : '') + '</div>' : '<div class="trw">No map marker for this step</div>') + '<button id="guidebtn">Guide arrow: ' + (guideOn ? 'on' : 'off') + ' (G)</button>';
    } else if (!id && g.qActiveIds().length && !inDialog()) html = '<div>Open the quest log (J) and press Track to get a guide arrow.</div>';
    var s2 = html; if (s2 !== trkSig) { trkSig = s2; $('tracker').innerHTML = html; $('tracker').style.display = html ? 'block' : 'none'; }
  }
  $('tracker').addEventListener('click', function (e) { if (e.target.id === 'guidebtn') { guideOn = !guideOn; trkSig = ''; trackerTick(); } });  $('questclose').onclick = function () { toggleQuest(false); }; $('questbtn').onclick = function () { toggleQuest(); };

  /* ---------- the world map (O): every area of the region on parchment, with fog until you have been there ---------- */
  var worldSel = null;
  function worldOpen() { return $('w-world').style.display !== 'none'; }
  function toggleWorld(show) { var on = show === undefined ? !worldOpen() : show; $('w-world').style.display = on ? 'block' : 'none'; if (on) { worldSel = g.zoneId; drawWorld(); worldInfo(); } }
  function zc(z) { var w = ED.world[ED.worldOf(z)]; return [w.x + w.w / 2, w.y + w.h / 2]; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function drawWorld() {
    var cv = $('worldcv'), c = cv.getContext('2d'), vis = g.sv.visited || {}, wp = g.wp || g.waypoint(), i, k; vis[g.zoneId] = 1; vis[ED.worldOf(g.zoneId)] = 1; g.sv.visited = vis;
    var pg = c.createRadialGradient(500, 300, 80, 500, 300, 560); pg.addColorStop(0, '#ecd9a6'); pg.addColorStop(1, '#bf9a5c'); c.fillStyle = pg; c.fillRect(0, 0, 1000, 600);
    var s = 7; for (i = 0; i < 900; i++) { s = (s * 1664525 + 1013904223) >>> 0; c.fillStyle = 'rgba(110,70,30,' + (0.03 + (s % 7) / 120) + ')'; c.fillRect((s >>> 8) % 1000, (s >>> 3) % 600, 1 + s % 3, 1 + (s >>> 5) % 2); }
    c.strokeStyle = '#6a4420'; c.lineWidth = 4; c.strokeRect(10, 10, 980, 580); c.lineWidth = 1.5; c.strokeRect(18, 18, 964, 564);
    c.fillStyle = '#5a3a1c'; c.font = 'italic 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('The Lands of Emberfall', 790, 330); c.font = 'italic 13px Georgia, serif'; c.fillText('click an area for details', 790, 352);
    /* roads between areas (every exit is one road); the tracked quest's route is drawn over them in gold */
    var drawn = {}; Object.keys(ED.world).forEach(function (z) { ED.exitsOf(ED.zoneOfWorld(z)).forEach(function (e) { var w2k = ED.worldOf(e.to); if (w2k === z) return; var key = [z, w2k].sort().join('>'); if (drawn[key]) return; drawn[key] = 1; var a = zc(z), b = zc(w2k); c.strokeStyle = 'rgba(90,50,20,.75)'; c.lineWidth = 3; c.setLineDash([9, 6]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); }); });
    if (wp && wp.path && wp.path.length) { c.strokeStyle = '#ffb000'; c.lineWidth = 6; c.setLineDash([2, 9]); c.lineCap = 'round'; c.beginPath(); var f0 = zc(wp.zone); c.moveTo(f0[0], f0[1]); wp.path.forEach(function (e) { var t = zc(e.to); c.lineTo(t[0], t[1]); }); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    Object.keys(ED.world).forEach(function (z) {
      var w = ED.world[z], Z = ED.zones[ED.zoneOfWorld(z)], seen = !!vis[z] || !!vis[ED.zoneOfWorld(z)]; c.save(); rr(c, w.x, w.y, w.w, w.h, 22); c.clip();
      if (z === 'town' && seen) { var gf = SP.gfx(Z); c.drawImage(gf.chunked ? gf.mini() : gf.ground, 0, 0, gf.chunked ? gf.mini().width : Z.W, gf.chunked ? gf.mini().height : Z.H, w.x, w.y, w.w, w.h); }
      else { var base = w.shape === 'forest' ? '#3f7a40' : w.shape === 'ash' ? '#6a5256' : w.shape === 'plain' ? '#8fbf62' : '#9aa070'; c.fillStyle = base; c.fillRect(w.x, w.y, w.w, w.h); var q = z.length * 31; for (k = 0; k < 140; k++) { q = (q * 1664525 + 1013904223) >>> 0; var px = w.x + (q % w.w), py = w.y + ((q >>> 9) % w.h); if (w.shape === 'forest') { c.fillStyle = '#255a2a'; c.beginPath(); c.moveTo(px, py - 9); c.lineTo(px + 5, py); c.lineTo(px - 5, py); c.fill(); } else if (w.shape === 'ash') { c.fillStyle = k % 5 ? '#3a2a2e' : '#ff8a30'; c.fillRect(px, py, 3, 2); } else { c.fillStyle = '#6a9a46'; c.fillRect(px, py, 1, 4); } } }
      if (!seen) { c.fillStyle = 'rgba(150,140,120,.82)'; c.fillRect(w.x, w.y, w.w, w.h); c.strokeStyle = 'rgba(90,80,60,.5)'; c.lineWidth = 1; for (k = -w.h; k < w.w; k += 14) { c.beginPath(); c.moveTo(w.x + k, w.y + w.h); c.lineTo(w.x + k + w.h, w.y); c.stroke(); } }
      c.restore(); rr(c, w.x, w.y, w.w, w.h, 22); c.strokeStyle = z === worldSel ? '#fff2a0' : '#4a2c12'; c.lineWidth = z === worldSel ? 5 : 3; c.stroke();
      c.textAlign = 'center'; c.font = 'bold 19px Georgia, serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(30,18,6,.85)'; c.fillStyle = seen ? '#fff2c8' : '#e8e0c8'; var nm = seen || (g.sv.flags || {}).maprevealed ? Z.name : 'Unexplored', cy0 = w.y + w.h / 2; c.strokeText(nm, w.x + w.w / 2, cy0 - (z === 'town' ? 70 : 2)); c.fillText(nm, w.x + w.w / 2, cy0 - (z === 'town' ? 70 : 2));
      c.font = '13px Georgia, serif'; var lv = Z.lvRange ? 'Lv ' + Z.lvRange[0] + '-' + Z.lvRange[1] : 'Safe town'; c.strokeText(lv, w.x + w.w / 2, cy0 + (z === 'town' ? -52 : 18)); c.fillText(lv, w.x + w.w / 2, cy0 + (z === 'town' ? -52 : 18));
    });
    /* exit labels on the roads */
    c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center'; Object.keys(drawn).forEach(function (key) { var p = key.split('>'), a = zc(p[0]), b = zc(p[1]), l = ED.zones[ED.zoneOfWorld(p[0])].lines.filter(function (l) { return ED.worldOf(l.to) === p[1]; })[0]; if (!l) return; var mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2; c.lineWidth = 3; c.strokeStyle = 'rgba(236,217,166,.9)'; c.strokeText(l.label.split(':')[0], mx2, my2); c.fillStyle = '#4a2c12'; c.fillText(l.label.split(':')[0], mx2, my2); });
    /* you, and the target */
    var Zc = g.Z, w2 = ED.world[ED.worldOf(g.zoneId)]; if (w2) { var px2 = w2.x + g.p.x / Zc.W * w2.w, py2 = w2.y + g.p.y / Zc.H * w2.h; c.fillStyle = '#fff'; c.beginPath(); c.arc(px2, py2, 7, 0, 6.3); c.fill(); c.fillStyle = '#d82020'; c.beginPath(); c.arc(px2, py2, 4.5, 0, 6.3); c.fill(); c.font = 'bold 12px Georgia, serif'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText('You', px2, py2 - 12); c.fillText('You', px2, py2 - 12); }
    if (wp && wp.target && ED.world[ED.worldOf(wp.target.zone)]) { var tw = ED.world[ED.worldOf(wp.target.zone)], tz = ED.zones[wp.target.zone], tx = tw.x + wp.target.x / tz.W * tw.w, ty = tw.y + wp.target.y / tz.H * tw.h, sz = 11 + 3 * Math.sin(g.t * 5); c.fillStyle = '#ffd24a'; c.strokeStyle = '#2a1a05'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty - sz); c.lineTo(tx + sz, ty); c.lineTo(tx, ty + sz); c.lineTo(tx - sz, ty); c.closePath(); c.stroke(); c.fill(); c.font = 'bold 12px Georgia, serif'; c.fillStyle = '#fff2c8'; c.lineWidth = 3.5; c.strokeStyle = '#000'; c.strokeText(wp.target.label, tx, ty - sz - 6); c.fillText(wp.target.label, tx, ty - sz - 6); }
    $('worldhint').textContent = wp ? 'Tracking: ' + ED.quests[wp.quest].n : 'No quest tracked (open the quest log, J)';
  }
  function worldInfo() {
    var z = worldSel, Z = ED.zones[ED.zoneOfWorld(z)], seen = !!(g.sv.visited || {})[z] || !!(g.sv.visited || {})[ED.zoneOfWorld(z)], out;
    if (!seen) out = '<h3>Unexplored</h3><div class="sub">' + (Z.lvRange ? 'Level ' + Z.lvRange[0] + '-' + Z.lvRange[1] + '. ' : '') + 'Go there to reveal it.</div>';
    else {
      out = '<h3>' + Z.name + '</h3><div class="sub">' + (Z.lvRange ? 'Level ' + Z.lvRange[0] + '-' + Z.lvRange[1] : 'Safe town') + '</div>';
      var shops = (Z.npcs || []).filter(function (n) { return n.role === 'shop' || n.role === 'inn'; }).map(function (n) { return n.name + (n.shop ? ' (' + ED.shops[n.shop].n + ')' : ''); }), giv = (Z.npcs || []).filter(function (n) { return n.role === 'quest'; }).map(function (n) { return n.name; });
      var nms = (Z.mobs || []).filter(function (m) { return m.nm; }).map(function (m) { return ED.mons[m.kind].n; }), mons = (Z.mobs || []).filter(function (m) { return !m.nm; }).map(function (m) { return ED.mons[m.kind].n; });
      if (shops.length) out += '<div><b>Shops:</b> ' + shops.join(', ') + '</div>'; if (giv.length) out += '<div><b>Quest givers:</b> ' + giv.join(', ') + '</div>'; if (mons.length) out += '<div><b>Monsters:</b> ' + mons.join(', ') + '</div>'; if (nms.length) out += '<div><b>Notorious:</b> ' + nms.join(', ') + '</div>';
      var lm = (Z.landmarks || []).map(function (l) { return l.label; }); if (lm.length) out += '<div><b>Landmarks:</b> ' + lm.join(', ') + '</div>';
      out += '<div><b>Exits:</b> ' + (Z.lines || []).map(function (l) { return l.label + (l.req && !g.qDone(l.req) ? ' (sealed)' : ''); }).join('; ') + '</div>';
    }
    $('worldinfo').innerHTML = out;
  }
  $('worldcv').addEventListener('click', function (e) { var r = this.getBoundingClientRect(), x = (e.clientX - r.left) * 1000 / r.width, y = (e.clientY - r.top) * 600 / r.height; Object.keys(ED.world).forEach(function (z) { var w = ED.world[z]; if (x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h) { worldSel = z; drawWorld(); worldInfo(); Snd.play('click'); } }); });
  $('worldclose').onclick = function () { toggleWorld(false); }; $('worldbtn').onclick = function () { toggleWorld(); };
  /* ---------- the forge (Craft), the Bestiary (B), the Hearth Tree and the Hearth Tier ---------- */
  function craftOpen() { return $('w-craft').style.display !== 'none'; }
  function toggleCraft(show) { var on = show === undefined ? !craftOpen() : show; $('w-craft').style.display = on ? 'block' : 'none'; if (on) renderCraft(); }
  function renderCraft() {
    var list = g.recipeList(), o = '<div class="sub">Materials drop from monsters of the right level. The smith charges a small fee. You have ' + g.sv.embers + ' Embers.</div>';
    o += list.map(function (x) { var r = x.r, it = ED.items[r.out]; return '<div class="cr' + (x.ok ? '' : ' no') + '"><span><b>' + it.n + (r.n > 1 ? ' x' + r.n : '') + '</b> <span class="need">Lv ' + r.lv + ' | ' + Object.keys(r.need).map(function (m) { var h = g.count(m); return '<span class="' + (h >= r.need[m] ? 'have' : 'lack') + '">' + ED.items[m].n + ' ' + h + '/' + r.need[m] + '</span>'; }).join(', ') + ' | ' + r.fee + ' Embers</span></span><button data-r="' + x.id + '"' + (x.ok ? '' : ' disabled') + '>Craft</button></div>'; }).join('') || '<div class="sub">Nothing to craft yet.</div>';
    $('craftbody').innerHTML = o;
  }
  $('craftbody').addEventListener('click', function (e) { var b = e.target.closest('button[data-r]'); if (b && g.craft(b.getAttribute('data-r'))) { Snd.play('learn'); renderCraft(); } });
  $('craftclose').onclick = function () { toggleCraft(false); };
  function bestOpen() { return $('w-best').style.display !== 'none'; }
  function toggleBest(show) { var on = show === undefined ? !bestOpen() : show; $('w-best').style.display = on ? 'block' : 'none'; if (on) renderBest(); }
  function renderBest() {
    var b = g.sv.bestiary || {}, ks = Object.keys(ED.mons).filter(function (k) { return ED.mons[k].lv && k !== 'summon'; }).sort(function (a, c) { return ED.mons[a].lv[0] - ED.mons[c].lv[0]; }), seen = ks.filter(function (k) { return b[k]; }).length;
    $('besthint').textContent = seen + '/' + ks.length + ' met. Kills of 10, 30 and 100 pay Embers.';
    $('bestbody').innerHTML = ks.map(function (k) { var m = ED.mons[k], n = b[k] || 0; return '<div class="br' + (n ? '' : ' zero') + '"><span>' + (n ? m.n : '???') + (m.nm ? ' (notorious)' : '') + (m.boss ? ' (boss)' : '') + '</span><span>Lv ' + m.lv[0] + (m.lv[1] !== m.lv[0] ? '-' + m.lv[1] : '') + ' | ' + n + ' defeated</span></div>'; }).join('');
  }
  $('bestclose').onclick = function () { toggleBest(false); }; $('bestbtn').onclick = function () { toggleBest(); };
  $('tierbtn').onclick = function () { if (confirm('Begin Hearth Tier ' + ((g.sv.tier || 0) + 1) + '? Quests reset and monsters grow stronger. Levels, gear and skills stay.')) g.beginTier(); };
  function tierHud() { var on = g.tierOn() && g.inCamp(); $('tierbtn').style.display = on ? 'inline-block' : 'none'; if (on) $('tierbtn').textContent = 'Begin Hearth Tier ' + ((g.sv.tier || 0) + 1); }
  /* ---------- Ember Shrine window (E near a shrine), clock readout, ride and recall keys ---------- */
  function shrineOpen() { return $('w-shrine').style.display !== 'none'; }
  function toggleShrine(show) { var on = show === undefined ? !shrineOpen() : show; $('w-shrine').style.display = on ? 'block' : 'none'; if (on) renderShrine(); }
  function renderShrine() {
    var s = g.shrineNear(), o = ''; if (!s) { toggleShrine(false); return; } $('shrinename').textContent = s.name;
    o += '<button data-a="rest">Rest and save' + (g.isNight() ? ' (stay until morning)' : '') + '</button><button data-a="home">' + (g.sv.home === s.id ? 'This is your home point' : 'Set home point here (you wake here after a defeat)') + '</button>';
    var list = g.shrineList().filter(function (x) { return x.id !== g.zoneId; });
    o += '<div class="sub">Warp to an attuned shrine' + (g.main().lv < 1 ? '' : ' (you have ' + g.sv.embers + ' Embers)') + '</div>';
    o += list.length ? list.map(function (x) { return '<button data-a="warp" data-z="' + x.id + '">' + x.name + ' <span style="float:right;color:#ffd24a">' + x.fee + ' Embers</span></button>'; }).join('') : '<div class="sub">No other shrines yet. Walk to a camp or town to attune it.</div>';
    $('shrinebody').innerHTML = o;
  }
  $('shrinebody').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'rest') { g.shrineRest(true); renderShrine(); } else if (a === 'home') { g.setHome(); renderShrine(); } else if (a === 'warp') { if (g.warp(b.getAttribute('data-z'))) toggleShrine(false); } });
  $('shrineclose').onclick = function () { toggleShrine(false); };
  var clkSig = ''; function wk0() { return g.weather && g.weather.kind || ''; }
  function clockHud() { var sig = '' + '|' + (g.p.mounted ? 1 : 0) + '|' + (g.warping ? 1 : 0); var ph = ED.phase(g.sv.clock); sig = ED.clockText(g.sv.clock) + ph + wk0() + (g.p.mounted ? 'm' : '') + (g.warping ? 'w' : ''); if (sig === clkSig) return; clkSig = sig; $('clockhud').textContent = ED.clockText(g.sv.clock) + ' ' + ph + (wk0() && wk0() !== 'clear' && wk0() !== 'none' ? ', ' + wk0() : '') + (g.p.mounted ? ' | riding' : '') + (g.warping ? ' | warping...' : ''); }
  /* ---------- panels ---------- */
  var jobOpts = Object.keys(ED.jobs).filter(function (j) { return g.jobOpen(j); }).map(function (j) { return '<option value="' + j + '">' + ED.jobs[j].n + '</option>'; }).join('');
  $('mainsel').innerHTML = jobOpts; $('subsel').innerHTML = jobOpts;
  $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub;
  $('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub; sig = ''; skSig = ''; invSig = ''; };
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
  /* ---------- inventory window: bag grid, key items, equipment ---------- */
  var invSig = '', invTab = 'items', invSel = null;
  function invOpen() { return $('w-inv').style.display !== 'none'; }
  function toggleInv(show) { var on = show === undefined ? !invOpen() : show; $('w-inv').style.display = on ? 'block' : 'none'; invSig = ''; if (on) renderInv(); else hideTip(); }
  function ico(id, it) { return '<img src="' + SP.icon(id, it) + '">'; }
  function renderInv() {
    var sig = JSON.stringify([g.sv.inv, g.sv.keys, g.sv.gear, invTab, invSel, g.main().lv, g.p.mhp, g.p.atk | 0, g.p.def | 0]); if (sig === invSig) return; invSig = sig;
    var ids = invTab === 'keys' ? Object.keys(g.sv.keys).filter(function (k) { return g.sv.keys[k] > 0 && ED.items[k]; }) : g.invIds(), out = '', i;
    for (i = 0; i < ED.bagSize; i++) { var id = ids[i]; if (id && invTab === 'items' || id && invTab === 'keys') { var n = g.count(id); out += '<div class="cell' + (id === invSel ? ' sel' : '') + '" data-id="' + id + '">' + ico(id, ED.items[id]) + '<i>' + (n > 1 ? n : '') + '</i></div>'; } else out += '<div class="cell"></div>'; }
    $('invgrid').innerHTML = out; $('invcap').textContent = 'Bag ' + g.slotsUsed() + '/' + ED.bagSize; $('tab-items').className = invTab === 'items' ? 'on' : ''; $('tab-keys').className = invTab === 'keys' ? 'on' : '';
    var d = '', it = invSel && ED.items[invSel];
    if (it && g.count(invSel) > 0) { var btns = ''; if (it.slot) btns += '<button data-act="equip">Equip</button>'; else if (it.use || it.learn || it.keyUse) btns += '<button data-act="use">' + (it.learn ? 'Read' : 'Use') + '</button>'; if (!it.key) btns += '<button data-act="drop">Drop</button>'; d = '<b>' + it.n + '</b> <span class="sub">' + it.ty + '</span><div class="sub">' + (it.d || (it.learn ? 'Read it to learn ' + (ED.abil[it.learn] || ED.ws[it.learn]).n + '.' : it.slot ? 'Equipment.' : '')) + '</div><div class="sub">' + (it.key ? 'Key item: cannot be dropped or sold.' : 'Sells for ' + it.sell + ' Embers.') + '</div><div class="btns">' + btns + '</div>'; }
    else d = '<span class="sub">' + (invTab === 'keys' ? 'Key items are quest items. They cannot be dropped or sold.' : 'Click an item. Double-click to use or equip it.') + '</span>';
    $('invdetail').innerHTML = d; var eq = '';
    ED.slots.forEach(function (sl) { var e = g.sv.gear[sl]; eq += '<div class="eqrow" data-slot="' + sl + '"' + (e ? ' data-id="' + e + '"' : '') + '><span class="sl">' + ED.slotNames[sl] + '</span>' + (e ? ico(e, ED.items[e]) + '<span>' + ED.items[e].n + '</span>' : '<span class="sub">-</span>') + '</div>'; });
    $('equip').innerHTML = eq; $('equipstats').textContent = 'HP ' + g.p.mhp + '  MP ' + g.p.mmp + '  Attack ' + Math.round(g.p.atk + g.p.wdmg) + '  Defense ' + Math.round(g.p.def);
  }
  function invDo(act) {
    var id = invSel; if (!id) return; if (act === 'equip') g.equip(id); else if (act === 'use') { g.useItem(id); sig = ''; skSig = ''; } else if (act === 'drop') { g.dropItem(id); invSel = null; }
    invSig = ''; sig = ''; renderInv();
  }
  $('invgrid').addEventListener('click', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (c && c.dataset.id) { invSel = c.dataset.id; invSig = ''; renderInv(); Snd.play('click'); } });
  $('invgrid').addEventListener('dblclick', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (c && c.dataset.id) { invSel = c.dataset.id; var it = ED.items[invSel]; invDo(it.slot ? 'equip' : 'use'); } });
  $('invgrid').addEventListener('mousemove', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (!c || !c.dataset.id) hideTip(); else showTip('inv:' + c.dataset.id, function () { return itemTip(c.dataset.id); }, e); });
  $('invgrid').addEventListener('mouseleave', hideTip);
  $('invdetail').addEventListener('click', function (e) { var a = e.target.dataset && e.target.dataset.act; if (a) invDo(a); });
  $('equip').addEventListener('click', function (e) { var r = e.target.closest ? e.target.closest('.eqrow') : null; if (r && r.dataset.id) { g.unequip(r.dataset.slot); invSig = ''; renderInv(); } });
  $('equip').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.eqrow') : null; if (!r || !r.dataset.id) hideTip(); else showTip('eq:' + r.dataset.id, function () { return itemTip(r.dataset.id); }, e); });
  $('equip').addEventListener('mouseleave', hideTip);
  $('tab-items').onclick = function () { invTab = 'items'; invSig = ''; renderInv(); }; $('tab-keys').onclick = function () { invTab = 'keys'; invSig = ''; renderInv(); };
  $('invsort').onclick = function () { g.sortBag(); invSig = ''; renderInv(); }; $('invclose').onclick = function () { toggleInv(false); }; $('invbtn').onclick = function () { toggleInv(); };
  /* ---------- equipment window (Q): paper doll, slots, item list, stats with previews ---------- */
  var eqSel = 'weapon', eqSig = '', eqPrev = null, eqDrag = null, EQPOS = { head: [136, 2], weapon: [6, 62], sub: [6, 124], ranged: [6, 186], neck: [266, 62], ring: [266, 124], body: [266, 186], hands: [6, 248], legs: [96, 262], feet: [176, 262] };
  EQPOS.hands = [266, 248];
  function equipOpen() { return $('w-equip').style.display !== 'none'; }
  function toggleEquip(show) { var on = show === undefined ? !equipOpen() : show; $('w-equip').style.display = on ? 'block' : 'none'; eqSig = ''; eqPrev = null; if (on) { buildEqSlots(); renderEquip(); } else hideTip(); }
  function buildEqSlots() { var el = $('eqdoll'); if (el.querySelector('.eqslot')) return; ED.slots.forEach(function (s) { var d = document.createElement('div'); d.className = 'eqslot'; d.dataset.slot = s; d.style.left = EQPOS[s][0] + 'px'; d.style.top = EQPOS[s][1] + 'px'; el.appendChild(d); }); }
  function drawDoll(cv, spec, scale) {
    var key = SP.look(spec), an = SP.sheets[key].walkw, F = an.F, c = cv.getContext('2d'), crop = Math.min(F, 96), sc = cv.width / crop; c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(an.c, (F - crop) / 2, 2 * F + (F - crop) / 2, crop, crop, 0, 0, cv.width, cv.height);
  }
  SP.doll = drawDoll;
  var ROWS = [['HP', 'hp'], ['MP', 'mp'], null, ['STR', 'str'], ['DEX', 'dex'], ['VIT', 'vit'], ['AGI', 'agi'], ['INT', 'int'], ['MND', 'mnd'], null, ['Attack', 'attack'], ['Defense', 'defense'], ['Accuracy', 'acc'], ['Evasion', 'eva'], ['Magic Attack', 'mab'], ['Delay', 'delay'], ['Haste', 'haste', '%'], ['Enmity', 'enm', '%'], ['Cure potency', 'cure', '%'], ['Refresh', 'refresh', '']];
  function gearWith(slot, id) { var o = {}, k; for (k in g.sv.gear) o[k] = g.sv.gear[k]; if (id) o[slot] = id; else delete o[slot]; return o; }
  function renderEquip() {
    var gear = g.sv.gear, sig = JSON.stringify([gear, g.sv.inv, eqSel, eqPrev, g.main().lv, g.sv.main]); if (sig === eqSig) return; eqSig = sig;
    ED.slots.forEach(function (s) { var d = $('eqdoll').querySelector('[data-slot="' + s + '"]'), id = gear[s]; d.className = 'eqslot' + (s === eqSel ? ' sel' : ''); d.draggable = !!id; d.dataset.id = id || ''; d.innerHTML = (id ? ico(id, ED.items[id]) : '') + '<div class="sn">' + ED.slotNames[s] + '</div>'; });
    drawDoll($('dollcv'), g.lookSpec(eqPrev && eqPrev.id ? gearWith(eqPrev.slot, eqPrev.id) : null, false), 2);
    var out = '<div class="eqh">' + ED.slotNames[eqSel] + '</div>', cur = gear[eqSel];
    if (cur) out += '<div class="eqitem" data-id="' + cur + '" data-un="1" draggable="true">' + ico(cur, ED.items[cur]) + '<span>' + ED.items[cur].n + '</span><span class="tg">worn - click to remove</span></div>';
    var cands = g.invIds().filter(function (k) { return ED.items[k].slot === eqSel; }).sort(function (a, b) { return (g.canWear(b) ? 1 : 0) - (g.canWear(a) ? 1 : 0) || ED.items[a].n.localeCompare(ED.items[b].n); });
    cands.forEach(function (k) { var it = ED.items[k], can = g.canWear(k); out += '<div class="eqitem' + (can ? '' : ' dim') + '" data-id="' + k + '"' + (can ? ' draggable="true"' : '') + '>' + ico(k, it) + '<span>' + it.n + '</span><span class="tg' + (can ? '' : ' bad') + '">' + ED.reqTag(it) + '</span></div>'; });
    if (!cands.length && !cur) out += '<div class="sub">Nothing for this slot in your bag.</div>'; else if (!cands.length) out += '<div class="sub">No other ' + ED.slotNames[eqSel].toLowerCase() + ' gear in your bag.</div>';
    $('eqlist').innerHTML = out;
    var A = g.calcStats(gear), B = eqPrev ? g.calcStats(gearWith(eqPrev.slot, eqPrev.id)) : null, st = '<div class="sh"><span>' + ED.jobs[g.sv.main].n + ' Lv ' + g.main().lv + '</span><span>' + (B ? 'preview' : '') + '</span></div>';
    ROWS.forEach(function (r) {
      if (!r) { st += '<div style="border:0;height:4px"></div>'; return; } var k = r[1], v = A[k], u = r[2] || '', nv = B ? B[k] : v;
      if (['haste', 'enm', 'cure', 'refresh'].indexOf(k) >= 0 && !v && !nv) return;
      var d = Math.round((nv - v) * 10) / 10, good = k === 'delay' ? d < 0 : d > 0, show = (k === 'delay' ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10) + u;
      st += '<div><span>' + r[0] + '</span><span>' + show + (B && d ? ' <b class="' + (good ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '') + d + u + '</b>' : '') + '</span></div>';
    });
    var cn = g.setCounts(gear), sets = Object.keys(cn).filter(function (s) { return ED.sets[s].jobs.split(' ').indexOf(g.sv.main) >= 0; }).map(function (s) { return ED.sets[s].n + ' ' + cn[s] + '/' + Object.keys(ED.items).filter(function (k) { return ED.items[k].set === s; }).length; });
    if (sets.length) st += '<div class="sh" style="margin-top:4px"><span>Sets: ' + sets.join(', ') + '</span></div>';
    $('eqstats').innerHTML = st;
  }
  $('eqdoll').addEventListener('click', function (e) { var s = e.target.closest ? e.target.closest('.eqslot') : null; if (!s) return; eqSel = s.dataset.slot; eqPrev = null; eqSig = ''; Snd.play('click'); renderEquip(); });
  $('eqdoll').addEventListener('mousemove', function (e) { var s = e.target.closest ? e.target.closest('.eqslot') : null; if (!s || !s.dataset.id) hideTip(); else showTip('eqs:' + s.dataset.id, function () { return itemTip(s.dataset.id); }, e); });
  $('eqdoll').addEventListener('mouseleave', hideTip);
  $('eqlist').addEventListener('click', function (e) {
    var r = e.target.closest ? e.target.closest('.eqitem') : null; if (!r) return; var id = r.dataset.id;
    if (r.dataset.un) g.unequip(eqSel); else if (!g.equip(id)) return; Snd.play('click'); eqPrev = null; eqSig = ''; invSig = ''; sig = ''; renderEquip();
  });
  $('eqlist').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.eqitem') : null; if (!r) { hideTip(); if (eqPrev) { eqPrev = null; renderEquip(); } return; } var id = r.dataset.id, it = ED.items[id]; showTip('eql:' + id, function () { return itemTip(id); }, e); var np = r.dataset.un ? { slot: eqSel, id: null } : g.canWear(id) ? { slot: eqSel, id: id } : null; if (JSON.stringify(np) !== JSON.stringify(eqPrev)) { eqPrev = np; renderEquip(); } });
  $('eqlist').addEventListener('mouseleave', function () { hideTip(); if (eqPrev) { eqPrev = null; renderEquip(); } });
  /* drag: an item onto its slot equips it; a worn item out onto the list removes it */
  document.addEventListener('dragstart', function (e) { var r = e.target.closest ? e.target.closest('.eqitem,.eqslot') : null; if (!r || !r.dataset.id) return; eqDrag = { id: r.dataset.id, worn: !!(r.dataset.un || r.classList.contains('eqslot')) }; try { e.dataTransfer.setData('text/plain', r.dataset.id); } catch (x) { } });
  $('eqdoll').addEventListener('dragover', function (e) { if (eqDrag && !eqDrag.worn) e.preventDefault(); });
  $('eqdoll').addEventListener('drop', function (e) { var s = e.target.closest ? e.target.closest('.eqslot') : null; if (!s || !eqDrag || eqDrag.worn) return; e.preventDefault(); if (ED.items[eqDrag.id].slot === s.dataset.slot) { eqSel = s.dataset.slot; g.equip(eqDrag.id); eqPrev = null; eqSig = ''; invSig = ''; renderEquip(); } eqDrag = null; });
  $('eqlist').addEventListener('dragover', function (e) { if (eqDrag && eqDrag.worn) e.preventDefault(); });
  $('eqlist').addEventListener('drop', function (e) { if (!eqDrag || !eqDrag.worn) return; e.preventDefault(); g.unequip(ED.items[eqDrag.id].slot); eqDrag = null; eqPrev = null; eqSig = ''; invSig = ''; renderEquip(); });
  $('eqclose').onclick = function () { toggleEquip(false); }; $('eqbtn').onclick = function () { toggleEquip(); };
  $('eqtab-inv').onclick = function () { toggleEquip(false); toggleInv(true); }; $('tab-eq').onclick = function () { toggleInv(false); toggleEquip(true); };  /* gathering: glowing spots, press E or click */
  function gatherNow() { var sp = g.gatherNear(); if (sp) { g.gather(sp); Snd.play('learn'); return true; } return false; }
  /* Enter / E: talk to the targeted person (walk up to them first if they are far) */
  bindTip($('w-target'), 'tgtkeys', function () { return '<div class=\"tt-h\"><b>Targeting</b></div>' + row('Tab / Shift+Tab', 'Next / previous, nearest first') + row('F8', 'Nearest NPC') + row('F9', 'Nearest monster') + row('Enter or E', 'Talk (walks there first)') + row('F', 'Engage (monsters only)') + row('Esc', 'Clear target'); });
  function talkTarget() { var t = g.p.tgt; if (t && t.team === 'n' && !t.dead) goTalk(t); else g.log('Target someone first (Tab or F8), then press Enter to talk.', 'sys'); }

  function updatePanels() {
    buildHotbar(); renderQuest(); mapTick(); $('wallet').innerHTML = COIN + g.sv.embers + ' Embers'; if (shopId && $('shopemb')) $('shopemb').innerHTML = COIN + g.sv.embers; if (talk && Math.hypot(g.p.x - talk.n.x, g.p.y - talk.n.y) > 140) closeTalk(); if (shopId && Math.hypot(g.p.x - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].x, g.p.y - g.npcs.filter(function (n) { return n.npc.shop === shopId; })[0].y) > 160) closeShop(); if (menuOpen()) renderSkillList(); if (invOpen()) renderInv(); if (equipOpen()) renderEquip();
    var html = '';
    g.party().forEach(function (e) {
      var hp = smooth(e.id, 'hp', e.hp), mp = smooth(e.id, 'mp', e.mp), eng = e.isPlayer ? e.engaged : !!e.tgtv;
      var sp = e.isPlayer ? g.sv.main + g.main().lv + '/' + g.sv.sub + g.subLv() : (e.job || '') + ' ' + e.lvl;
      html += '<div class="pm' + (eng ? ' eng' : '') + '" data-tid="' + (e.tid || '') + '"><div class="nm"><span>' + (e.isPlayer ? 'You ' : e.name + ' ') + '<span class="sub">' + sp + '</span>' + (eng ? ' <span class="engtag">&#9876; Engaged</span>' : '') + '</span><span>' + Math.ceil(e.hp) + '/' + e.mhp + '</span></div>' + bar('hp', hp / e.mhp * 100) + (e.mmp ? bar('mp', mp / e.mmp * 100) : '') + bar('tp', e.tp / 30) + (e.isPlayer ? xpRow() : '') + '</div>';
    });
    $('party').innerHTML = html;
    var t = g.p.tgt;
    var tw = $('w-target'); tw.classList.toggle('npc', !!(t && t.team === 'n'));
    if (t && !t.dead && t.team === 'n') { var nr = g.npcRole(t), mk = nr.marker; $('tname').innerHTML = t.name + (mk ? ' <span class="tmk ' + (mk === '\u2605' || mk === '\u2606' ? 'main' : '') + '">' + mk + '</span>' : ''); $('thp').style.width = 0; $('tinfo').textContent = nr.role + (nr.quest ? ' - Quest: ' + nr.quest : '') + '. Enter: talk.'; }
    else if (t && !t.dead) { $('tname').textContent = t.name + ' (Lv ' + t.lvl + ')' + (g.p.engaged ? ' - ENGAGED' : ''); $('thp').style.width = (t.hp / t.mhp * 100) + '%'; $('tinfo').textContent = (t.asleep > g.t ? 'Asleep. ' : '') + 'Enmity on you: ' + enmity(t); }
    else { $('tname').textContent = 'No target'; $('thp').style.width = 0; $('tinfo').textContent = 'Tab, F8 (NPC), F9 (monster) or click.'; }
    placeTarget();
    $('engbtn').textContent = g.p.engaged ? 'Disengage (F)' : 'Engage (F)'; $('engbtn').classList.toggle('on', !!g.p.engaged);
    var tids = g.trusts.map(function (x) { return x.tid; });
    [].forEach.call($('trusts').children, function (b) { var lk = !g.sv.tr[b.dataset.id], d = g.tdef(b.dataset.id); b.className = (tids.indexOf(b.dataset.id) >= 0 ? 'on' : '') + (lk ? ' locked' : ''); var tx = lk ? d.n.split(' ')[0] + ': locked, see quest' : d.n.split(' ')[0] + ' - ' + ED.jobName(d.job); if (b.textContent !== tx) b.textContent = tx; });
    var camp = g.inCamp(); $('campstate').textContent = camp ? '(in town: you can change)' : '(only inside the town)'; $('jobbtn').disabled = !camp;
    var j = g.sv.jobs; if (menuOpen()) $('joblv').innerHTML = Object.keys(j).map(function (k) { return '<div class="tt-l"><span>' + (k === g.sv.main ? '&#9654; ' : k === g.sv.sub ? '&#9655; ' : '') + ED.jobs[k].n + (k === g.sv.main ? ' (main)' : k === g.sv.sub ? ' (sub, Lv ' + g.subLv() + ' now)' : '') + '</span><b>Lv ' + j[k].lv + (j[k].lv < ED.maxLv ? ' &nbsp; XP ' + j[k].xp + '/' + ED.xpNeed(j[k].lv) : ' MAX') + '</b></div>'; }).join('');
    var gr = g.sv.gear; $('gear').textContent = 'Gear: ' + (['weapon', 'sub', 'body'].map(function (s) { return gr[s] ? ED.items[gr[s]].n : '-'; }).join(', ')) + ' (' + Object.keys(gr).length + '/' + ED.slots.length + ' slots) | Tonics: ' + g.count('tonic') + ' | Orrath defeated: ' + g.sv.bossKills;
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
      if (e.k === 'zone') { if (!shot || demoMode) zoneIn(e.name); return; }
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
  var qbSeen = null;
  function questBannerTick() {
    var b = g.questBanner; if (!b || b === qbSeen) return; qbSeen = b; var el = $('qbanner');
    el.innerHTML = '<div class=\"qh\">QUEST COMPLETE</div><div class=\"qn\">' + b.name + '</div><div class=\"qr\">' + b.rows.map(function (r) { return '<span>' + (r.k === 'embers' ? COIN : r.k === 'xp' ? '<b style=\"color:#c9a0ff\">&#9733;</b>' : r.k === 'trust' ? '<b style=\"color:#9fd0ff\">&#9876;</b>' : ico(r.id, ED.items[r.id])) + ' ' + r.t + '</span>'; }).join('') + '</div>';
    el.style.display = 'block'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; Snd.play('quest'); clearTimeout(questBannerTick.h); questBannerTick.h = setTimeout(function () { el.style.display = 'none'; }, 3300);
  }
  var ambT = 0;
  var ambT = 0, chSeen = null; window.__g = g;
  function chapterTick() { var c = g.chapterCard; if (!c || c === chSeen) return; chSeen = c; var el = $('chapter'); el.innerHTML = '<div class=\"cn\">CHAPTER ' + ['', 'I', 'II', 'III', 'IV', 'V'][c.n] + '</div><div class=\"ct\">' + c.title + '</div><div class=\"cl\"></div>'; el.style.display = 'block'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; Snd.play('wardlight'); clearTimeout(chapterTick.h); chapterTick.h = setTimeout(function () { el.style.display = 'none'; }, 4700); }
  function hud() {
    questBannerTick(); chapterTick(); if (g.t - trkT > 0.25 || g.t < trkT) { trkT = g.t; trackerTick(); }
    if (g.t - ambT > 0.3 || g.t < ambT) { ambT = g.t; var fz = g.Z.fountain, nf = fz ? Math.max(0, 1 - Math.hypot(g.p.x - fz.x, g.p.y - fz.y) / 420) : 0, mk = g.Z.market, nm = mk ? Math.max(0, 1 - Math.hypot(g.p.x - (mk.x + mk.w / 2), g.p.y - (mk.y + mk.h / 2)) / 520) : 0; Snd.amb(g.zoneId === 'town', nf, nm); }
    if (g.t - ambT > 0.3 || g.t < ambT) { ambT = g.t; var fz = g.Z.fountain, nf = fz ? Math.max(0, 1 - Math.hypot(g.p.x - fz.x, g.p.y - fz.y) / 420) : 0, mk = g.Z.market, nm = mk ? Math.max(0, 1 - Math.hypot(g.p.x - (mk.x + mk.w / 2), g.p.y - (mk.y + mk.h / 2)) / 520) : 0; Snd.amb(g.zoneId === 'town', nf, nm); }
    ox.clearRect(0, 0, VW, VH);
    g.mons.forEach(function (m) { if (!m.dead && Math.hypot(m.x - g.p.x, m.y - g.p.y) < 900) label(m); });
    ox.textAlign = 'center'; ox.shadowColor = '#000'; ox.shadowBlur = 3; ox.font = '11px sans-serif';
    g.npcs.forEach(function (n) { var d = Math.hypot(n.x - g.p.x, n.y - g.p.y); if (d > 280) return; var o = R3.project(n.x / S, 62 / S, n.y / S); ox.fillStyle = '#9fe8a0'; ox.fillText(n.name, o.x, o.y); if (g.questMarker) { var mk = g.questMarker(n); if (mk) { ox.font = 'bold 26px sans-serif'; ox.fillStyle = mk === '!' ? '#ffe040' : mk === '\u2605' ? '#ffcc20' : mk === '\u2606' ? '#fff0a0' : '#7fd0ff'; ox.strokeStyle = '#000'; ox.lineWidth = 4; var by = o.y - 16 - Math.abs(Math.sin(g.t * 4)) * 5; ox.strokeText(mk, o.x, by); ox.fillText(mk, o.x, by); ox.font = '11px sans-serif'; } } });
    var gsp = g.gatherNear(); if (gsp) { ox.font = 'bold 14px sans-serif'; ox.fillStyle = '#fff0a0'; ox.strokeStyle = '#000'; ox.lineWidth = 4; var gt = 'Press E: gather ' + (gsp.label || ED.items[gsp.item].n); ox.strokeText(gt, VW / 2, VH - 190); ox.fillText(gt, VW / 2, VH - 190); ox.font = '11px sans-serif'; }
    (g.Z.buildings || []).forEach(function (b) { var d = Math.hypot(b.x + b.w / 2 - g.p.x, b.y - g.p.y); if (d > 420 || b.kind === 'cottage' || b.wing) return; var o = R3.project((b.x + b.w / 2) / S, (b.h + 10) / S, b.y / S); ox.fillStyle = '#ffe8b0'; ox.fillText(b.name, o.x, o.y); });
    /* the guide: a glowing marker on the spot, and an arrow beside you pointing the way (or at the screen edge), with the distance. It fades as you arrive. */
    var wp = g.wp;
    if (guideOn && wp && !inDialog()) {
      var pp = R3.project(g.p.x / S, 0, g.p.y / S), tp = R3.project(wp.x / S, 0, wp.y / S), ang = Math.atan2(tp.y - pp.y, tp.x - pp.x), on = tp.x > 20 && tp.x < VW - 20 && tp.y > 20 && tp.y < VH - 20, pul = 0.5 + 0.5 * Math.sin(g.t * 4);
      ox.save(); ox.shadowBlur = 0; ox.lineWidth = 3;
      if (on) { /* ground marker: a pulsing ring and a beam of light */ var a0 = 0.5 + 0.3 * pul, gr = ox.createLinearGradient(0, tp.y - 90, 0, tp.y); gr.addColorStop(0, 'rgba(255,220,90,0)'); gr.addColorStop(1, 'rgba(255,220,90,' + a0 + ')'); ox.fillStyle = gr; ox.fillRect(tp.x - 5, tp.y - 90, 10, 90); ox.strokeStyle = 'rgba(255,230,120,' + (0.9 - 0.3 * pul) + ')'; ox.beginPath(); ox.ellipse(tp.x, tp.y, 18 + 6 * pul, 8 + 3 * pul, 0, 0, 6.3); ox.stroke(); ox.fillStyle = '#ffe890'; ox.font = 'bold 15px sans-serif'; ox.strokeStyle = '#000'; ox.lineWidth = 4; ox.strokeText('\u25C6', tp.x, tp.y - 94 - 4 * pul); ox.fillText('\u25C6', tp.x, tp.y - 94 - 4 * pul); }
      var fade = Math.max(0, Math.min(1, (wp.dist - 60) / 160)); if (fade > 0.02) {
        var ax, ay; if (on) { ax = pp.x + Math.cos(ang) * 60; ay = pp.y - 34 + Math.sin(ang) * 34; } else { ax = Math.max(26, Math.min(VW - 26, tp.x)); ay = Math.max(26, Math.min(VH - 26, tp.y)); }
        ox.globalAlpha = on ? fade : 1; ox.translate(ax, ay); ox.rotate(ang); ox.fillStyle = '#ffd24a'; ox.strokeStyle = '#2a1a05'; ox.lineWidth = 3; ox.beginPath(); ox.moveTo(17, 0); ox.lineTo(-10, -13); ox.lineTo(-4, 0); ox.lineTo(-10, 13); ox.closePath(); ox.stroke(); ox.fill(); ox.rotate(-ang);
        ox.font = 'bold 12px sans-serif'; ox.fillStyle = '#fff2c8'; ox.strokeStyle = '#000'; ox.lineWidth = 3.5; var dt0 = Math.round(wp.dist / 10) + ' m'; ox.strokeText(dt0, 0, -16); ox.fillText(dt0, 0, -16);
      }
      ox.restore();
    }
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

  /* ---------- autosave: zone change, level up, quests, job change, every 60 s out of combat; quick save when the tab is hidden ---------- */
  var asSig = '', asT = 0, asWait = 0;
  function autosave(dt) {
    if (titleOn || !g.slotId || g.p.dead || g.warping) return; if (g.inCombat()) { asWait = 5; return; } if (asWait > 0) { asWait -= dt; return; }
    asT += dt; var qd = 0; for (var k in g.sv.quests) if (g.sv.quests[k] && g.sv.quests[k].done) qd++;
    var sg = g.zoneId + '|' + g.main().lv + '|' + qd + '|' + g.sv.main + g.sv.sub + '|' + Object.keys(g.sv.quests).length;
    if (sg !== asSig) { var first = !asSig; asSig = sg; if (!first) { g.persist(); asT = 0; return; } }
    if (asT >= 60) { asT = 0; g.persist(); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && !titleOn && !g.inCombat()) g.persist(); });
  window.addEventListener('pagehide', function () { if (!titleOn && !g.inCombat()) g.persist(); });
  var savedEl = document.createElement('div'); savedEl.id = 'savedicon'; savedEl.textContent = 'Saved'; document.body.appendChild(savedEl);
  function savedIcon() { savedEl.style.opacity = g.savedFlash > 0 ? 1 : 0; }
  if (titleOn) EmberTitle.show();
  /* ---------- main loop ---------- */
  var shot = (params.match(/shot=(\w+)/) || [])[1], at = params.indexOf('autotest') >= 0, atState = 0, shotN = 0;
  function sim(dt, render) {
    if (!frozen) {
      var dlg = inDialog(); g.clockPause = dlg || shrineOpen(); if (dlg) g.p.dest = null; if (pendingTalk) { if (Math.hypot(g.p.x - pendingTalk.x, g.p.y - pendingTalk.y) < 58) { var pn = pendingTalk; pendingTalk = null; g.p.dest = null; openTalk(pn); } else if (!g.p.dest) pendingTalk = null; }
      var kx = dlg ? 0 : (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ky = dlg ? 0 : (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), yw = R3.yaw();
      if (keys.q) R3.rotate(-1.8 * dt); if (keys.e) R3.rotate(1.8 * dt);
      g.step(dt, { dx: Math.cos(yw) * kx - Math.sin(yw) * ky, dy: -Math.sin(yw) * kx - Math.cos(yw) * ky });
      if (at) autotest();
      if (shot === 'party' || shot === 'levelup' || shot === 'provoke' || shot === 'tip' || shot === 'town' || shot === 'shop' || shot === 'inv' || shot === 'zone' || shot === 'equip' || shot === 'looks' || shot === 'baseoutfit' || shot === 'tracker' || shot === 'worldmap') shotScript2(); else if (shot) shotScript();
    }
    stepT -= dt; if (Math.hypot(g.p.x - lastX, g.p.y - lastY) > 0.5) { if (stepT <= 0) { Snd.play('step'); stepT = 0.38; } } lastX = g.p.x; lastY = g.p.y;
    handleEvents(); R3.frame(dt, frozen, !render);
  }
  function frame(now) { try { frame2(now); } catch (err) { var el = $('err'); el.style.display = 'block'; el.textContent += (err.stack || err.message) + '\n'; document.title = 'ERROR ' + err.message; } }
  function frame2(now) {
    if (demoMode) return;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!R3.ready) { R3.frame(dt, true, false); requestAnimationFrame(frame); return; }
    if (shot) { dt = 1 / 60; for (var i = 0; i < 600 && !frozen; i++) sim(dt, false); }
    if (at) for (var j = 0; j < 100 && atState < 2 && !g.p.dead; j++) sim(0.1, false);
    lastDt = dt; musicTick(dt); sim(dt, true);
    if (shot === 'tip' && frozen) { var hb = document.querySelectorAll('.hb')[2], rc = hb ? hb.getBoundingClientRect() : { left: 600, top: 840 }; showTip('x', function () { return skillTip('abil', 'provoke'); }, { clientX: rc.left + 40, clientY: rc.top + 10 }); }
    if (g.p.engaged !== prevEng) { prevEng = g.p.engaged; banners.push({ e: g.p, txt: prevEng ? 'Engaged' : 'Disengaged', col: prevEng ? '#ff8a50' : '#aab8d8', t: g.t, h: 3.1, life: 1.4 }); } hud(); clockHud(); tierHud(); autosave(dt); savedIcon(); updatePanels(); renderLog(); if (shrineOpen() && !g.shrineNear()) toggleShrine(false);
    requestAnimationFrame(frame);
  }  /* ?autotest : scripted melee fight used by the headless check */
  function autotest() {
    var p = g.p; if (atState === 0) { if (g.zoneId !== 'ashfield') g.setZone('ashfield'); var m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; p.x = m.x - 25; p.y = m.y; g.setTarget(m); g.engage(); atState = 1; }
    else if (atState === 1) { if (p.tp >= 1000) g.useWS(p, g.availWS()[0], p.tgt); if (p.tgt.dead) { atState = 2; document.title = 'AUTOTEST PASS logs=' + g.logN; } if (p.dead) document.title = 'AUTOTEST DEFEAT'; }
  }
  /* ?shot=party|levelup : party spread around a monster, or a level-up mid-effect */
  function shotScript2() {
    var p = g.p; shotN++;
    if (shot === 'equip') {
      if (shotN === 1) {
        g.learnAll(); g.sv.jobs.WAR.lv = 12; g.sv.main = 'WAR'; g.sv.sub = 'THF'; g.recalc(true); g.sv.embers = 1280; var G0 = g.sv.gear; for (var k0 in G0) delete G0[k0];
        ['steel_sword', 'bronze_shield', 'iron_helm', 'iron_plate', 'leather_gloves', 'chain_greaves', 'iron_boots', 'warden_torque', 'copper_ring'].forEach(function (i) { g.addItem(i); g.equip(i, true); });
        ['iron_shield', 'oak_mace', 'iron_sword', 'ember_orb', 'iron_gauntlets', 'hunter_dagger', 'ash_staff', 'silver_charm', 'tonic'].forEach(function (i) { g.addItem(i); }); g.recalc(true); p.x = 700; p.y = 650; R3.setZone();
      }
      if (shotN === 6) { toggleEquip(true); eqSel = 'sub'; eqPrev = { slot: 'sub', id: 'iron_shield' }; eqSig = ''; renderEquip(); }
      if (shotN === 40) { frozen = true; document.title = 'SHOT READY'; } return;
    }
    if (shot === 'tracker' || shot === 'worldmap') {
      if (shotN === 1) {
        g.learnAll(); g.sv.jobs.WAR.lv = 8; g.recalc(true); ['M1', 'M2', 'M3'].forEach(function (k) { g.sv.quests[k] = { done: 1 }; }); g.sv.visited = { town: 1, ashfield: 1 };
        if (shot === 'tracker') { g.sv.quests.M4 = { s: 0, n: 0 }; g.sv.track = 'M4'; g.chapterCard = null; p.x = 400; p.y = 385; } else { g.sv.quests.M4 = { s: 1, n: 0 }; g.sv.track = 'M4'; p.x = 880; p.y = 760; }
        R3.setZone();
      }
      if (shotN === 8 && shot === 'worldmap') toggleWorld(true);
      if (shotN === 40) { frozen = true; document.title = 'SHOT READY'; } return;
    }
    if (shot === 'baseoutfit') {
      if (shotN === 6) {
        var bx = document.createElement('div'); bx.className = 'looks'; document.body.appendChild(bx);
        var WJ = [['Warrior', 'WAR'], ['White Mage', 'WHM'], ['Black Mage', 'BLM'], ['Thief', 'THF'], ['Paladin', 'PLD']];
        WJ.forEach(function (j) { var d = document.createElement('div'), c = document.createElement('canvas'); c.width = 224; c.height = 224; d.appendChild(c); d.appendChild(document.createTextNode(j[0] + ': nothing equipped')); bx.appendChild(d); drawDoll(c, g.lookSpec({}, true, j[1]), 3.5); });
        var d2 = document.createElement('div'), c2 = document.createElement('canvas'); c2.width = 224; c2.height = 224; d2.appendChild(c2); d2.appendChild(document.createTextNode('Warrior: gear over the base outfit')); bx.appendChild(d2); drawDoll(c2, g.lookSpec({ weapon: 'steel_sword', sub: 'iron_shield', head: 'iron_helm', body: 'iron_plate', feet: 'iron_boots' }, true, 'WAR'), 3.5);
      }
      if (shotN === 20) { frozen = true; document.title = 'SHOT READY'; } return;
    }
    if (shot === 'looks') {
      if (shotN === 6) {
        var box = document.createElement('div'); box.className = 'looks'; document.body.appendChild(box);
        var W0 = { weapon: 'bronze_sword', sub: 'bronze_shield', body: 'leather_vest', legs: 'cloth_pants', feet: 'leather_boots' }, SETS = [
          ['Warrior: starter gear', W0], ['Warrior: Ironwarden set', { weapon: 'steel_sword', sub: 'iron_shield', head: 'iron_helm', body: 'iron_plate', legs: 'chain_greaves', feet: 'iron_boots' }],
          ['Black Mage: starter gear', { weapon: 'ash_staff', body: 'cotton_robe', feet: 'leather_boots' }], ["Black Mage: Sage's Mantle", { weapon: 'sage_staff', head: 'sage_hat', body: 'sage_mantle', feet: 'sage_slippers' }],
          ['Thief: starter gear', { weapon: 'bone_dagger', body: 'leather_vest', legs: 'cloth_pants', feet: 'leather_boots' }], ['Thief: Nightstalker set', { weapon: 'shade_dagger', head: 'night_hood', body: 'night_jerkin', legs: 'night_pants', feet: 'night_boots' }]];
        SETS.forEach(function (s) { var d = document.createElement('div'), c = document.createElement('canvas'); c.width = 288; c.height = 288; d.appendChild(c); d.appendChild(document.createTextNode(s[0])); box.appendChild(d); drawDoll(c, g.lookSpec(s[1], true), 3); });
      }
      if (shotN === 20) { frozen = true; document.title = 'SHOT READY'; } return;
    }
    if (shot === 'zone') { if (shotN === 1) { var zz = (params.match(/z=(\w+)/) || [0, 'ashfield'])[1]; g.learnAll(); g.unlockAll(); g.setZone(zz); if (zz === 'scorch') { g.p.x = 1500; g.p.y = 620; } if (zz === 'whisper') { g.p.x = 980; g.p.y = 800; } if (zz === 'ashfield') { g.p.x = 700; g.p.y = 500; } if (/map/.test(params)) toggleMap(true); if (/quest/.test(params)) { g.sv.quests.M1 = { s: 1, n: 1 }; g.sv.quests.S1 = { s: 0, n: 0 }; toggleQuest(true); } } if (shotN === 40) { frozen = true; document.title = 'SHOT READY'; } return; }
    if (shot === 'town' || shot === 'shop' || shot === 'inv') { if (shotN === 1 && shot === 'inv') { g.learnAll(); ['hare_pelt', 'hare_pelt', 'hare_pelt', 'gnasher_fang', 'sun_petal', 'sun_petal', 'ember_shard', 'ether', 'hot_pie', 'iron_sword', 'chain_vest', 'scroll_fire2', 'manual_berserk', 'leather_cap', 'bronze_shield'].forEach(function (i) { g.addItem(i); }); g.equip('iron_sword', true); g.equip('chain_vest', true); g.addItem('ward_stone'); } if (shotN === 6 && shot === 'inv') toggleInv(true); if (shotN === 1) { var at2 = params.match(/at=(\d+),(\d+)/); p.x = at2 ? +at2[1] : 900; p.y = at2 ? +at2[2] : 720; g.sv.embers = 640; if (shot === 'shop') { g.p.x = 1300; g.p.y = 1000; } R3.setZone(); } if (shotN === 6 && shot === 'shop') openShop('magic'); if (shotN === 40) { frozen = true; document.title = 'SHOT READY'; } return; }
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
  /* ---------- demo mode: a fixed script (town, shop, scroll, field fight, level up) for the README clip ---------- */
  var demoMode = params.indexOf('demo') >= 0, demoT = 0, demoDone = {};
  function npcById(id) { return g.npcs.filter(function (n) { return n.npcId === id; })[0]; }
  function atT(t, name, fn) { if (demoT >= t && !demoDone[name]) { demoDone[name] = 1; fn(); } }
  function demoScript() {
    atT(0, 'setup', function () { var j = g.sv.jobs.BLM; g.sv.main = 'BLM'; g.sv.sub = 'WHM'; j.lv = 5; j.xp = ED.xpNeed(5) - 1; delete g.sv.known.stone; delete g.sv.inv.scroll_stone; g.recalc(true); g.p.spd = 230; g.sv.embers = 260; g.setZone('town'); g.p.x = 900; g.p.y = 790; R3.setZone(); });
    atT(0.4, 'walk1', function () { g.p.dest = { x: 1370, y: 1008 }; });
    atT(3.4, 'talk', function () { openTalk(npcById('orlo')); });
    atT(5.0, 'shop', function () { doChoice(talk.conv.choices[0]); });
    atT(6.6, 'buy', function () { g.buy('scroll_stone', 110); Snd.play('learn'); renderShop(); });
    atT(8.0, 'read', function () { closeShop(); toggleInv(true); invSel = 'scroll_stone'; invSig = ''; renderInv(); });
    atT(9.2, 'learn', function () { g.useItem('scroll_stone'); invSig = ''; renderInv(); });
    atT(10.2, 'walk2', function () { toggleInv(false); g.p.dest = { x: 450, y: 1285 }; });
    atT(15.2, 'field', function () { if (g.zoneId === 'town') { g.p.x = 450; g.p.y = 1250; } });
    atT(15.6, 'walk3', function () { g.p.dest = { x: 520, y: 330 }; });
    atT(18.6, 'target', function () { var best = null, bd = 1e9; g.mons.forEach(function (m) { if (!m.dead && m.kind === 'hare') { var d = Math.hypot(m.x - g.p.x, m.y - g.p.y); if (d < bd) { bd = d; best = m; } } }); demoMon = best; if (best) g.setTarget(best); });
    atT(19.0, 'stone1', function () { if (demoMon) { g.p.dest = null; g.useAbil(g.p, 'stone', demoMon); } });
    atT(21.2, 'fire', function () { if (demoMon && !demoMon.dead) g.useAbil(g.p, 'fire', demoMon); });
    atT(23.6, 'stone2', function () { if (demoMon && !demoMon.dead) { if (demoMon.hp > 25) demoMon.hp = 25; g.useAbil(g.p, 'stone', demoMon); } });
  }
  var demoMon = null;
  /* the recorder calls this once per frame; it also keeps the UI in sync */
  window.__demoReady = function () { return !!R3.ready; };
  window.__demoStep = function (ms) { var dt = ms / 1000; demoT += dt; demoScript(); lastDt = dt; var dlg = inDialog(); sim(dt, true); hud(); clockHud(); tierHud(); autosave(dt); savedIcon(); updatePanels(); renderLog(); if (shrineOpen() && !g.shrineNear()) toggleShrine(false); if (pendingTalk) pendingTalk = null; return +demoT.toFixed(2); };
  window.__demoInfo = function () { return { t: demoT, zone: g.zoneId, lv: g.main().lv, embers: g.sv.embers, mons: g.mons.filter(function (m) { return !m.dead; }).length }; };
  requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
})();