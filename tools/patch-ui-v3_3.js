/* one-off patch used while building v3.3 (party UI, XP bar, engage UI, level-up sound); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('audio.js', function (s) {
  s = must(s, "    level: function (t) {", "    levelOld: function (t) {");
  var i = s.indexOf("    levelOld: function (t) {"), j = s.indexOf("    death:", i);
  s = s.slice(0, i) + "    level: function (t) { levelJingle(t); },\n" + s.slice(j);
  s = must(s, "    click: function (t) { tone(820, t, 0.05, 'sine', 0.1); }\n  };",
"    click: function (t) { tone(820, t, 0.05, 'sine', 0.1); },\n" +
"    drawblade: function (t) { noise(t, 0.34, 0.26, 'highpass', 3500, 9500); tone(2600, t, 0.28, 'triangle', 0.08, 4300); tone(900, t, 0.03, 'square', 0.06); },\n" +
"    drawstaff: function (t) { tone(262, t, 0.7, 'triangle', 0.09, 392); tone(392, t + 0.05, 0.65, 'sine', 0.07, 523); tone(1568, t + 0.3, 0.3, 'sine', 0.035); },\n" +
"    drawbow: function (t) { tone(110, t, 0.34, 'sawtooth', 0.045, 165); noise(t, 0.32, 0.07, 'bandpass', 700, 1400); tone(330, t + 0.3, 0.16, 'triangle', 0.05, 240); },\n" +
"    sheathe: function (t) { noise(t, 0.2, 0.13, 'highpass', 5200, 2400); tone(1800, t + 0.12, 0.09, 'sine', 0.05, 1200); tone(700, t + 0.2, 0.03, 'square', 0.05); },\n" +
"    arrow: function (t) { noise(t, 0.12, 0.14, 'bandpass', 2500, 900); tone(900, t, 0.1, 'triangle', 0.04, 400); },\n" +
"    shieldbash: function (t) { tone(180, t, 0.18, 'square', 0.1, 70); noise(t, 0.12, 0.2, 'bandpass', 1500, 500); }\n  };\n" +
"  S.flash = S.provoke; S.sentinel = S.protect;\n" +
"  /* level-up jingle (original): rising G major arpeggio, then a held G add9 chord with brass-like saws, bells and a little reverb */\n" +
"  function brass(f, t, d, g, dest) {\n" +
"    var fl = ctx.createBiquadFilter(), a = ctx.createGain(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(2800, t + 0.12); fl.frequency.linearRampToValueAtTime(1500, t + d);\n" +
"    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.04); a.gain.setValueAtTime(g, t + d * 0.7); a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35);\n" +
"    [-7, 7].forEach(function (dt) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + d + 0.4); }); fl.connect(a); a.connect(dest);\n" +
"  }\n" +
"  function levelJingle(t) {\n" +
"    var jb = ctx.createGain(), rv = ctx.createGain(); jb.connect(sfx); rv.gain.value = 0.55; jb.connect(rv); rv.connect(revIn);\n" +
"    [392, 494, 587, 784, 988, 1175].forEach(function (f, i) { tone(f, t + i * 0.075, 0.5, 'triangle', 0.1, 0, jb); tone(f * 2, t + i * 0.075, 0.3, 'sine', 0.035, 0, jb); });\n" +
"    var c = t + 0.52; [196, 294, 392, 494, 587, 880].forEach(function (f) { brass(f, c, 1.1, 0.04, jb); });\n" +
"    tone(98, c, 1.3, 'sine', 0.3, 0, jb); noise(c, 0.35, 0.1, 'bandpass', 800, 6000, jb);\n" +
"    [1568, 1976, 2349].forEach(function (f, i) { tone(f, c + 0.02 + i * 0.06, 1.3, 'sine', 0.05, 0, jb); tone(f * 2.76, c + 0.02 + i * 0.06, 0.5, 'sine', 0.012, 0, jb); });\n" +
"    tone(3136, t + 1.6, 0.7, 'sine', 0.035, 0, jb);\n" +
"  }\n");
  s = must(s, "    toggleMute: function () {", "    /* lower the music while a jingle plays */\n    duck: function (sec) { if (!ctx) return; var n = ctx.currentTime, base = st.mus * 0.6; mus.gain.cancelScheduledValues(n); mus.gain.setValueAtTime(mus.gain.value, n); mus.gain.linearRampToValueAtTime(base * 0.2, n + 0.1); mus.gain.setValueAtTime(base * 0.2, n + sec - 0.4); mus.gain.linearRampToValueAtTime(base, n + sec + 0.5); },\n    toggleMute: function () {");
  return s;
});

ed('index.html', function (s) {
  s = must(s, '<div class="win" id="w-hot"><div class="wt">Skills</div><div id="hotbar"></div></div>', '<div class="win" id="w-hot"><div class="wt">Skills</div><div class="wrow"><button id="engbtn" class="eng">Engage (F)</button><div id="hotbar"></div></div></div>');
  s = must(s, '<div class="mrow"><button id="engbtn">Engage (F)</button> <button id="tabbtn">', '<div class="mrow"><button id="tabbtn">');
  return s;
});

ed('style.css', function (s) {
  return s + "\n.wrow { display: flex; gap: 6px; align-items: stretch; }\n" +
".eng { min-width: 92px; font-weight: 600; background: rgba(60, 24, 20, .85); border: 2px solid #8a4a3a; }\n" +
".eng.on { background: rgba(130, 36, 14, .92); border-color: #ff8a50; color: #fff0e0; animation: engpulse 1s ease-in-out infinite; }\n" +
"@keyframes engpulse { 0%, 100% { box-shadow: 0 0 5px #ff6a30; } 50% { box-shadow: 0 0 15px #ff9a50; } }\n" +
".pm.eng { border-left: 3px solid #ff7040; padding-left: 5px; } .engtag { color: #ff9a60; font-size: 10px; font-weight: 600; }\n" +
".bar.xp { height: 4px; } .xp i { background: linear-gradient(#e0c8ff, #8a5fe0); } .xpt { font-size: 10px; color: #b9a8e8; margin-top: 1px; }\n" +
"#trusts { flex-wrap: wrap; } #trusts button { flex: 1 1 46%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n";
});

ed('game.js', function (s) {
  s = must(s, "      try { R3.event(e); } catch (x) { }\n", "      try { R3.event(e); } catch (x) { }\n      if (e.k === 'levelup') { if (e.s.isPlayer) { Snd.play('level'); Snd.duck(2.6); banners.push({ e: e.s, txt: 'LEVEL UP!', col: '#ffe060', big: 2, t: g.t, h: 3.9, life: 2.6 }); banners.push({ e: e.s, txt: 'Lv ' + e.x.lv, col: '#fff4b0', big: 1.5, t: g.t + 0.5, h: 3.1, life: 2.2 }); } return; }\n");
  s = must(s, "if (l.type === 'level' && /LEVEL UP/.test(l.msg)) Snd.play('level'); else if (l.type === 'win' && /defeated/.test(l.msg)) Snd.play('death');", "if (l.type === 'win' && /defeated/.test(l.msg)) Snd.play('death');");
  s = must(s, "b.textContent = t.role; b.title = 'Summon / dismiss ' + t.n; b.dataset.id = t.id;", "b.textContent = t.n.split(' ')[0] + ' - ' + ED.jobName(t.job); b.title = t.n + ' (' + ED.jobName(t.job) + '). ' + t.tip + ' Click to summon or dismiss.'; b.dataset.id = t.id;");
  /* banners: life, delay, sizes */
  s = must(s, "banners = banners.filter(function (b) { return g.t - b.t < 1.8; });", "banners = banners.filter(function (b) { return g.t - b.t < (b.life || 1.8); });");
  s = must(s, "var age = g.t - b.t, o = R3.project(b.e.x / S, b.h + age * 0.6, b.e.y / S); if (!o.vis) return;", "var age = g.t - b.t, life = b.life || 1.8, o = R3.project(b.e.x / S, b.h + Math.max(0, age) * 0.6, b.e.y / S); if (!o.vis || age < 0) return;");
  s = must(s, "ox.globalAlpha = age < 1.2 ? 1 : Math.max(0, 1 - (age - 1.2) / 0.6); ox.font = (b.big ? 'bold 26px' : 'bold 17px') + ' sans-serif';", "ox.globalAlpha = age < life - 0.6 ? 1 : Math.max(0, 1 - (age - (life - 0.6)) / 0.6); ox.font = (b.big === 2 ? 'bold 40px' : b.big === 1.5 ? 'bold 30px' : b.big ? 'bold 26px' : 'bold 17px') + ' sans-serif';");
  /* name tag: red-orange with crossed swords while engaged */
  s = must(s, "    ox.fillText(e.isPlayer ? 'You' : e.name.split(' ')[0] + (e.team === 'm' ? ' L' + e.lvl : ''), x, y - 4);",
    "    var nm = e.isPlayer ? 'You' : e.name.split(' ')[0] + (e.team === 'm' ? ' L' + e.lvl : ''), eng = e.team !== 'm' && (e.isPlayer ? e.engaged : !!e.tgtv);\n    if (eng) { var wd = ox.measureText(nm).width, ix = x - wd / 2 - 6; ox.fillStyle = '#ff9a60'; ox.fillText(nm, x + 8, y - 4); ox.shadowBlur = 0; ox.strokeStyle = '#ffb080'; ox.lineWidth = 2; ox.beginPath(); ox.moveTo(ix - 5, y - 1); ox.lineTo(ix + 3, y - 10); ox.moveTo(ix + 3, y - 1); ox.lineTo(ix - 5, y - 10); ox.stroke(); ox.shadowBlur = 3; }\n    else ox.fillText(nm, x, y - 4);");
  /* party window: smooth bars, XP bar, engaged tag */
  var a = s.indexOf("    g.party().forEach(function (e) {\n      var sp = e.isPlayer"), b = s.indexOf("    $('party').innerHTML = html;");
  if (a < 0 || b < 0) console.log('NO PARTY REGION');
  else s = s.slice(0, a) +
"    g.party().forEach(function (e) {\n" +
"      var hp = smooth(e.id, 'hp', e.hp), mp = smooth(e.id, 'mp', e.mp), eng = e.isPlayer ? e.engaged : !!e.tgtv;\n" +
"      var sp = e.isPlayer ? ED.jobs[g.sv.main].n.split(' ').map(function (w) { return w[0]; }).join('') + g.main().lv + '/' + g.sv.sub + g.subLv() : (e.job || '') + ' ' + e.lvl;\n" +
"      html += '<div class=\"pm' + (eng ? ' eng' : '') + '\"><div class=\"nm\"><span>' + (e.isPlayer ? 'You ' : e.name + ' ') + '<span class=\"sub\">' + sp + '</span>' + (eng ? ' <span class=\"engtag\">&#9876; Engaged</span>' : '') + '</span><span>' + Math.ceil(e.hp) + '/' + e.mhp + '</span></div>' + bar('hp', hp / e.mhp * 100) + (e.mmp ? bar('mp', mp / e.mmp * 100) : '') + bar('tp', e.tp / 30) + (e.isPlayer ? xpRow() : '') + '</div>';\n" +
"    });\n" + s.slice(b);
  s = must(s, "  function updatePanels() {", "  var disp = {}, lastDt = 0.016, prevEng = false;\n  /* bars fall at once and fill up smoothly (level-up refill) */\n  function smooth(id, k, v) { var d = disp[id] || (disp[id] = {}); if (d[k] == null || v < d[k]) d[k] = v; else d[k] += (v - d[k]) * Math.min(1, lastDt * 3.2); return d[k]; }\n  function xpRow() {\n    var j = g.main(), need = ED.xpNeed(j.lv), max = j.lv >= ED.maxLv;\n    return '<div class=\"bar xp\" title=\"' + (max ? 'Max level' : 'Experience ' + j.xp + ' / ' + need) + '\"><i style=\"width:' + (max ? 100 : Math.min(100, j.xp / need * 100)) + '%\"></i></div><div class=\"xpt\">' + (max ? 'XP: MAX LEVEL' : 'XP ' + j.xp + ' / ' + need + '  to level ' + (j.lv + 1)) + '</div>';\n  }\n  function updatePanels() {");
  s = must(s, "$('engbtn').textContent = g.p.engaged ? 'Disengage (F)' : 'Engage (F)';", "$('engbtn').textContent = g.p.engaged ? 'Disengage (F)' : 'Engage (F)'; $('engbtn').classList.toggle('on', !!g.p.engaged);");
  s = must(s, "    musicTick(dt); sim(dt, true);", "    lastDt = dt; musicTick(dt); sim(dt, true);\n    if (g.p.engaged !== prevEng) { prevEng = g.p.engaged; banners.push({ e: g.p, txt: prevEng ? 'Engaged' : 'Disengaged', col: prevEng ? '#ff8a50' : '#aab8d8', t: g.t, h: 3.1, life: 1.4 }); }");
  s = must(s, "      if (shot) shotScript();", "      if (shot === 'party' || shot === 'levelup') shotScript2(); else if (shot) shotScript();");
  s = must(s, "  /* ?shot=fire|cure|chain", "  /* ?shot=party|levelup : party spread around a monster, or a level-up mid-effect */\n  function shotScript2() {\n    var p = g.p; shotN++;\n    if (shotN === 1) {\n      var m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], j = g.sv.jobs.WAR; g.sv.main = 'WAR'; g.sv.sub = 'WHM'; j.lv = 5; j.xp = shot === 'levelup' ? ED.xpNeed(5) - 1 : 120; g.recalc(true);\n      m.hate = {}; m.hp = m.mhp; p.x = m.x - 70; p.y = m.y + 40; g.setTarget(m); R3.snap(); g.trusts = []; g.summon('tank'); g.summon('healer'); g.summon('ranger');\n      g.trusts.forEach(function (tr, i) { tr.x = p.x - 36 - i * 8; tr.y = p.y + 14; });\n      if (shot === 'party') { g.engage(); p.dest = { x: m.x - 34, y: m.y + 12 }; } else { g.monDied(m); }\n    }\n    if ((shot === 'party' && shotN === 360) || (shot === 'levelup' && shotN === 30)) { frozen = true; document.title = 'SHOT READY'; }\n  }\n  /* ?shot=fire|cure|chain");
  return s;
});
console.log('ui patched');
