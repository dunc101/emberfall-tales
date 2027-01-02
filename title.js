/* Emberfall Tales v5 - the title screen: New Game, Continue (6 character slots), the character creator, credits.
   Browser only. game.js calls EmberTitle.show(...) when no character is active in this tab; choosing one stores it and reloads the page. */
(function () {
  var ED = Emberfall.ED, Sl = ED.Slots, el, scr = 'main', sel = null, cc = null, dirIdx = 2, msg = '', anim = 0, cur = 0, ctx = null, confirmDel = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var T = window.EmberTitle = {};
  /* head and shoulders of a character, from the walk sheet (facing down), drawn into a canvas */
  function portrait(cv, ch, job, dir, frame, full) {
    if (!window.SP || !SP.ready || !cv) return; var spec = { weapon: null, sub: null, head: null, body: null, legs: null, feet: null, base: job || 'WAR', ch: { race: ch.race, body: ch.body, face: ch.face, skin: ch.skin, hair: ch.hair, eyes: ch.eyes } };
    var key = SP.look(spec), an = SP.sheets[key].walkw, F = an.F, c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
    var row = dir == null ? 2 : dir, fr = frame || 0; if (full) c.drawImage(an.c, fr * F, row * F + 4, F, F - 4, 0, 0, cv.width, cv.height * (F - 4) / F); else c.drawImage(an.c, fr * F + F / 2 - 20, row * F + 8, 40, 40, 0, 0, cv.width, cv.height);
  }
  T.portrait = portrait;
  function sw(list, i, attr, round) { return list.map(function (c, k) { return '<span class="sw' + (k === i ? ' on' : '') + '" data-' + attr + '="' + k + '" style="background:' + c + '" title="' + (k + 1) + '"></span>'; }).join(''); }
  function opts(list, cur, attr) { return list.map(function (o) { return '<button class="opt' + (o[0] === cur ? ' on' : '') + '" data-' + attr + '="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join(''); }
  function mainScreen() {
    var n = Sl.index().order.length, cont = n > 0;
    return '<div class="ttl"><div class="logo">EMBERFALL</div><div class="logo2">T A L E S</div><div class="sparks"></div>' +
      '<div class="tmenu"><button data-go="new">New Game</button><button data-go="cont"' + (cont ? '' : ' disabled') + '>Continue</button><button data-go="credits">Credits</button></div>' +
      (Sl.ok() ? '' : '<div class="tnote bad">Saving is off in this browser window. The game still runs. Use Export on the slot screen to keep a copy.</div>') + (Sl.notice ? '<div class="tnote">' + esc(Sl.notice) + '</div>' : '') +
      '<div class="tfoot">v5.0 <span class="lnk" data-go="expall">Export all characters</span> <span class="lnk" data-go="import">Import a character</span></div></div>';
  }
  function slotsScreen() {
    var list = Sl.list(), o = '<div class="thead">CHOOSE YOUR CHARACTER <button class="back" data-go="main">Back</button></div>' + (msg ? '<div class="tnote">' + esc(msg) + '</div>' : '') + '<div class="cards">';
    for (var i = 0; i < Sl.MAX; i++) {
      var s = list[i];
      if (!s) { o += '<div class="card empty" data-new="1"><div class="plus">+</div><div>New character</div></div>'; continue; }
      var m = s.meta || {}; o += '<div class="card' + (s.id === sel ? ' sel' : '') + (s.damaged ? ' bad' : '') + '" data-id="' + s.id + '"><canvas width="96" height="96" data-pid="' + s.id + '"></canvas><div class="cn">' + esc(m.name || 'Damaged') + '</div>' +
        (s.damaged ? '<div class="cs">Damaged. Export or delete it.</div>' : '<div class="cs">' + esc(m.race) + ' ' + esc(m.pron || '') + '</div><div class="cs">' + esc(m.main) + '/' + esc(m.sub) + ' Lv ' + esc(m.level) + '</div><div class="cs">' + esc(m.zone) + '</div><div class="cs">' + Sl.fmtTime(m.playSec || 0) + ' played</div><div class="cs dim">Saved ' + Sl.ago(s.savedAt || m.savedAt || 0) + '</div>') + '</div>';
    }
    var has = sel && list.some(function (s) { return s.id === sel; }), dm = has && list.filter(function (s) { return s.id === sel; })[0].damaged;
    o += '</div><div class="tbar"><button data-go="play"' + (has && !dm ? '' : ' disabled') + '>Play</button><button data-go="copy"' + (has && !dm && list.length < Sl.MAX ? '' : ' disabled') + '>Copy</button><button data-go="export"' + (has ? '' : ' disabled') + '>Export</button><button data-go="delete"' + (has ? '' : ' disabled') + '>Delete</button><button data-go="import">Import</button></div>';
    if (confirmDel) { var nm = (list.filter(function (s) { return s.id === confirmDel; })[0] || { meta: {} }).meta.name || 'this character'; o += '<div class="modal"><div class="box"><b>Delete ' + esc(nm) + '?</b><div>This cannot be undone. Type the name to confirm, or Export first.</div><input id="delname" maxlength="16" autocomplete="off"><div><button data-go="delyes">Delete</button><button data-go="delexp">Export first</button><button data-go="delno">Cancel</button></div></div></div>'; }
    return o;
  }
  function raceCard(r) { var R = ED.races[r], lean = Object.keys(R.lean).map(function (k) { return (R.lean[k] > 0 ? '+' : '') + R.lean[k] + ' ' + k.toUpperCase(); }).join(', '); return '<div class="rcard"><b>' + R.n + '</b><div>' + esc(R.lore) + '</div><div><b>Lean (level 1):</b> ' + lean + '</div><div><b>Trait:</b> ' + esc(R.trait) + '</div><div><b>Home:</b> ' + R.home + '. <b>Suits:</b> ' + R.suits + '</div></div>'; }
  function createScreen() {
    var R = ED.races[cc.race], jobs = ED.startJobs.map(function (j) { return [j, ED.jobs[j].n]; });
    return '<div class="thead">NEW CHARACTER <span><button data-go="random">Random</button> <button class="back" data-go="cback">Back</button></span></div><div class="cwrap"><div class="cform">' +
      '<div class="row"><label>Name</label><input id="cname" maxlength="16" value="' + esc(cc.name) + '" autocomplete="off"></div>' +
      '<div class="row"><label>Race</label>' + opts(ED.raceIds.map(function (r) { return [r, ED.races[r].n]; }), cc.race, 'race') + '</div>' +
      '<div class="row"><label>Body</label>' + opts([['male', 'Male'], ['female', 'Female']], cc.body, 'body') + '</div>' +
      '<div class="row"><label>Face</label>' + opts([['sharp', 'Sharp'], ['soft', 'Soft']], cc.face, 'face') + '<label class="l2">Pronouns</label>' + opts([['he', 'he'], ['she', 'she'], ['they', 'they']], cc.pron, 'pron') + '</div>' +
      '<div class="row"><label>Skin</label>' + sw(R.skins, cc.skin, 'skin') + '</div>' +
      '<div class="row"><label>Hair</label>' + opts(ED.hairStyles.map(function (s) { return [s.id, s.n]; }), cc.hair.s, 'hs') + '</div>' +
      '<div class="row"><label>Hair colour</label>' + sw(ED.hairColors.concat([R.hairNat]), cc.hair.c, 'hc') + '</div>' +
      '<div class="row"><label>Eyes</label>' + sw(ED.eyeColors, cc.eyes, 'eyes') + '</div>' +
      '<div class="row"><label>Job</label>' + opts(jobs, cc.job, 'job') + '</div>' +
      '<div class="row dim">Origin: Emberfall. Brawler, Minstrel, Paladin and Ranger are won in the story.</div></div>' +
      '<div class="cprev"><canvas id="prev" width="192" height="192"></canvas><div><button data-go="tl">&lt; Turn</button><button data-go="tr">Turn &gt;</button></div>' + raceCard(cc.race) + '</div></div>' +
      '<div class="tbar"><button class="big" data-go="start">Start the story</button></div>';
  }
  function creditsScreen() { return '<div class="thead">CREDITS <button class="back" data-go="main">Back</button></div><div class="credits">Emberfall Tales. Game design and code: the Emberfall Tales project.<br>Character art: the Liberated Pixel Cup (LPC) artists, under CC-BY-SA 3.0 and GPL 3.0. Every file and author is listed in CREDITS.md and assets/lpc/CREDITS-lpc.csv.<br>Monsters, scenery and music are made in code. Races, hair and skin colours are code tints of the LPC base art.<br>All names, places and text are original.</div>'; }
  function draw() {
    var h = scr === 'main' ? mainScreen() : scr === 'slots' ? slotsScreen() : scr === 'create' ? createScreen() : creditsScreen();
    el.innerHTML = '<div class="tin">' + h + '</div>'; if (scr === 'slots') paintCards(); if (scr === 'create') { var i = document.getElementById('cname'); if (i) i.oninput = function () { cc.name = this.value; }; }
  }
  function paintCards() { var n = 0; (function go() { if (!window.SP || !SP.ready) { if (n++ < 200) setTimeout(go, 100); return; } Array.prototype.forEach.call(el.querySelectorAll('canvas[data-pid]'), function (cv) { var s = Sl.list().filter(function (x) { return x.id === cv.getAttribute('data-pid'); })[0]; if (s && s.meta && s.meta.look) portrait(cv, ED.chNorm(s.meta.look), s.meta.main, 2, 0); }); })(); }
  function loop() { if (scr !== 'create') { anim = 0; return; } anim = requestAnimationFrame(loop); var cv = document.getElementById('prev'); if (cv) portrait(cv, cc, cc.job, dirIdx, 1 + (Math.floor(performance.now() / 140) % 8), true); }
  function startCreate(replaceId) { cc = ED.randomCh(); cc.job = 'WAR'; cc.replace = replaceId || null; scr = 'create'; draw(); if (!anim) loop(); }
  function download(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function doImport() { var f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = function () { var file = f.files[0]; if (!file) return; if (file.size > 3e6) { msg = 'That file is too big.'; scr = 'slots'; draw(); return; } var r = new FileReader(); r.onload = function () { var res = Sl.importText(String(r.result)); msg = res.ok ? 'Imported ' + res.ids.length + ' character(s).' : res.why; scr = 'slots'; sel = res.ids && res.ids[0] || sel; draw(); }; r.readAsText(file); }; f.click(); }
  function play(id) { Sl.setActive(id); location.href = location.pathname; }
  function start() {
    var name = (cc.name || '').trim(); if (!name) { cc.name = ED.raceNames[cc.race][0]; name = cc.name; }
    var ch = ED.chNorm(cc); var job = cc.job, sub = job === 'WHM' ? 'WAR' : 'WHM';
    var sv = { jobs: {}, main: job, sub: sub, gear: {}, inv: { tonic: 1 }, fresh: true, ch: ch, zone: 'town', playSec: 0 };
    if (cc.replace) Sl.remove(cc.replace); var id = Sl.create(sv); if (!id) { msg = 'Could not save the new character. Storage may be full or blocked.'; scr = 'slots'; draw(); return; } play(id);
  }
  function act(t) {
    var d = t.dataset, r;
    if (d.race) cc.race = d.race;
    else if (d.body) { cc.body = d.body; cc.pron = d.body === 'male' ? 'he' : 'she'; cc.face = d.body === 'male' ? 'sharp' : 'soft'; }
    else if (d.face) cc.face = d.face; else if (d.pron) cc.pron = d.pron;
    else if (d.skin != null) cc.skin = +d.skin; else if (d.hs) cc.hair.s = d.hs; else if (d.hc != null) cc.hair.c = +d.hc; else if (d.eyes != null) cc.eyes = +d.eyes; else if (d.job) cc.job = d.job;
    else if (d.id) { sel = d.id; } else if (d.new) { startCreate(null); return; }
    else if (d.go) {
      r = d.go;
      if (r === 'new') { if (Sl.full()) { msg = 'All six slots are used. Pick one to replace, then press Delete.'; scr = 'slots'; } else startCreate(null); if (scr === 'create') return; }
      else if (r === 'cont') { scr = 'slots'; msg = ''; var l = Sl.list(); if (!sel && l.length) sel = Sl.index().last || l[0].id; }
      else if (r === 'main' || r === 'cback') { scr = 'main'; msg = ''; } else if (r === 'credits') scr = 'credits';
      else if (r === 'play') { if (sel) return play(sel); } else if (r === 'copy') { var n = Sl.copy(sel); msg = n ? 'Copied.' : 'Could not copy.'; if (n) sel = n; }
      else if (r === 'export') { var tx = Sl.exportText(sel) || Sl.exportText(sel); if (tx) download('emberfall-' + (ED.chNorm((JSON.parse(tx).meta || {}).look).name.replace(/\W+/g, '_')) + '-' + new Date().toISOString().slice(0, 10) + '.json', tx); else msg = 'That slot is damaged and cannot be exported.'; }
      else if (r === 'expall') { download('emberfall-all-' + new Date().toISOString().slice(0, 10) + '.json', Sl.exportAll()); }
      else if (r === 'import') { doImport(); return; } else if (r === 'delete') confirmDel = sel; else if (r === 'delno') confirmDel = null;
      else if (r === 'delexp') { var tx2 = Sl.exportText(confirmDel); if (tx2) download('emberfall-backup.json', tx2); }
      else if (r === 'delyes') { var s = Sl.list().filter(function (x) { return x.id === confirmDel; })[0], nm = s && s.meta ? s.meta.name : '', typed = (document.getElementById('delname') || {}).value || ''; if (s && (s.damaged || typed.trim() === nm)) { Sl.remove(confirmDel); if (sel === confirmDel) sel = null; confirmDel = null; msg = 'Deleted.'; } else msg = 'Type the name exactly to delete.'; }
      else if (r === 'random') { var rc = ED.randomCh(); rc.job = cc.job; rc.replace = cc.replace; cc = rc; }
      else if (r === 'tl') dirIdx = { 2: 1, 1: 0, 0: 3, 3: 2 }[dirIdx]; else if (r === 'tr') dirIdx = { 2: 3, 3: 0, 0: 1, 1: 2 }[dirIdx];
      else if (r === 'start') return start();
    }
    draw();
  }
  T.show = function () {
    el = document.createElement('div'); el.id = 'title'; document.body.appendChild(el); scr = 'main'; draw();
    var q = location.search; /* ?title=create or ?title=slots open a screen directly (used for the screenshots) */
    if (/title=slots/.test(q) && !Sl.index().order.length) { ['hearth', 'bracken', 'cinder'].forEach(function (r, i) { var c = ED.randomCh(r); Sl.create({ jobs: { WAR: { lv: 6 + i * 7, xp: 0 } }, main: ['WAR', 'THF', 'WHM'][i], sub: 'WHM', gear: {}, inv: {}, ch: c, zone: 'ashfield', playSec: 3600 * (i + 1) }); }); scr = 'slots'; draw(); } else if (/title=create/.test(q)) startCreate(null);
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-go],[data-race],[data-body],[data-face],[data-pron],[data-skin],[data-hs],[data-hc],[data-eyes],[data-job],[data-id],[data-new]'); if (t && !t.disabled) act(t); });
    window.addEventListener('keydown', function (e) { if (!document.getElementById('title')) return; if (e.key === 'Escape') { if (confirmDel) { confirmDel = null; draw(); } else if (scr !== 'main') { scr = 'main'; draw(); } } else if (e.key === 'Enter' && scr === 'main') { var b = el.querySelector('[data-go=' + (Sl.index().order.length ? 'cont' : 'new') + ']'); if (b) act(b); } e.stopImmediatePropagation(); }, true);
  };
})();
