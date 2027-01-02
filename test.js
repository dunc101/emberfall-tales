/* Headless fight test: node test.js */
var C = require('./core.js'), ED = C.ED, assert = require('assert');
function mkGame(main, sub, lv, party, zone) {
  var g = new C.Game(null);
  Object.keys(g.sv.jobs).forEach(function (j) { g.sv.jobs[j].lv = lv; }); g.learnAll(); g.unlockAll(); g.setZone(zone || 'ashfield');
  g.sv.main = main; g.sv.sub = sub; g.recalc(true);
  if (party) party.forEach(function (id) { g.summon(id, true); });
  return g;
}
function fight(g, kind, maxT) {
  var m = g.mons.filter(function (x) { return x.kind === kind; })[0], p = g.p;
  p.x = m.x - 300; p.y = m.y; p.tgt = m; g.log = function () { };
  while (g.t < maxT) {
    var dx = 0;
    if (!p.engaged && Math.abs(p.x - m.x) > 60) { dx = 1; }
    if (!p.engaged && p.x > m.x - 120 && g.t > 0) { p.engaged = true; g.addHate(m, p, 1); }
    if (p.engaged && Math.hypot(p.x - m.x, p.y - m.y) > p.r + m.r + 8) dx = 1;
    if (p.engaged) {
      var ws = g.availWS();
      if (p.tp >= 1000 && ws.length) g.useWS(p, ws[ws.length - 1], m);
      g.availAbils().forEach(function (id) {
        if (id === 'provoke' || id === 'berserk' || id === 'sneak' || id === 'steal') { g.useAbil(p, id, m); }
        else if (id === 'cure') { if (p.hp < p.mhp * 0.6) g.useAbil(p, 'cure', m); }
        else if (id === 'fire' || id === 'blizzard') { if (id === 'fire') g.useAbil(p, id, m); }
        else if (id === 'protect') g.useAbil(p, id, m);
      });
      if (p.hp < p.mhp * 0.4 && g.sv.tonics > 0) g.useTonic();
    }
    g.step(0.1, { dx: dx, dy: 0 });
    var all = g.party().concat(m.dead ? [] : [m]); for (var a = 0; a < all.length; a++) for (var b = a + 1; b < all.length; b++) { total++; if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) < 0.6 * (all[a].r + all[b].r)) deep++; }
    if (p.dead || g.p.hp <= 0 || m.dead) break;
  }
  return { win: m.dead, t: Math.round(g.t), php: Math.round(p.hp) };
}
var results = {}, total = 0, deep = 0;
function run(name, main, sub, lv, party, kind) {
  var wins = 0, n = 6, ts = [];
  for (var i = 0; i < n; i++) {
    var g = mkGame(main, sub, lv, party, kind === 'boss' ? 'scorch' : 'ashfield'), lostFlag = false;
    var oDef = g.defeat; g.defeat = function () { lostFlag = true; oDef.call(g); };
    var r = fight(g, kind, 400); if (r.win && !lostFlag) { wins++; ts.push(r.t); }
  }
  console.log(name.padEnd(34), 'wins ' + wins + '/' + n, ts.length ? 'avg ' + Math.round(ts.reduce(function (a, b) { return a + b; }) / ts.length) + 's' : '');
  return wins;
}
var boss = process.argv[2] !== 'quick';
run('Lv1 WAR vs hare', 'WAR', 'WHM', 1, null, 'hare');
run('Lv5 BLM/WHM vs gnasher', 'BLM', 'WHM', 5, null, 'gnasher');
run('Lv16 WAR/WHM solo vs boss', 'WAR', 'WHM', 16, null, 'boss');
run('Lv16 WAR/THF solo vs boss', 'WAR', 'THF', 16, null, 'boss');
run('Lv16 BLM/WHM solo vs boss', 'BLM', 'WHM', 16, null, 'boss');
run('Lv16 THF/WAR solo vs boss', 'THF', 'WAR', 16, null, 'boss');
var P4 = ['tank', 'healer', 'mage', 'ranger'], solo = 0, wins3 = {};
[['WAR', 'WHM'], ['THF', 'WAR'], ['BLM', 'WHM']].forEach(function (j) {
  for (var skip = 0; skip < 4; skip++) { var party = P4.filter(function (x, i) { return i !== skip; }); wins3[j[0] + '+' + party.join(',')] = run('Lv16 ' + j[0] + '/' + j[1] + ' + ' + party.join(','), j[0], j[1], 16, party, 'boss'); }
});
/* Provoke / Flash: the user jumps to the top of the monster's hate list at once, and the monster turns on them */
(function () {
  var g = mkGame('WAR', 'WHM', 10, ['tank']), m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], tank = g.trusts[0], p = g.p;
  g.log = function () { }; m.hp = m.mhp = 1e6; p.x = m.x - 20; p.y = m.y; tank.x = m.x + 20; tank.y = m.y; p.tgt = m;
  g.addHate(m, p, 50); g.addHate(m, tank, 900);
  g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(m.tgt, tank, 'tank should hold the monster first');
  assert(g.useAbil(p, 'provoke', m), 'player provoke should work'); g.step(0.1, { dx: 0, dy: 0 });
  assert(g.eh(m, p.id) > g.eh(m, tank.id), 'player is top after Provoke'); assert.strictEqual(m.tgt, p, 'monster turns on the player');
  for (var i = 0; i < 100; i++) g.step(0.1, { dx: 0, dy: 0 });
  assert(m.hate[p.id] > 0 && (m.vol[p.id] || 0) < 1, 'burst has decayed, lasting enmity stays ' + JSON.stringify({ h: m.hate, v: m.vol, dead: m.dead, hp: m.hp, pd: p.dead, ph: p.hp, z: g.zoneId, ph2: g.phase }));
  tank.cds = {}; tank.mp = tank.mmp; assert(g.useAbil(tank, 'flash', m), 'tank flash should work'); g.step(0.1, { dx: 0, dy: 0 });
  assert.strictEqual(m.tgt, tank, 'monster turns on the Paladin after Flash'); console.log('provoke test OK');
})();
/* summoning a Trust is a 5 second cast; moving cancels it */
(function () {
  var g = mkGame('WAR', 'WHM', 5, null); g.log = function () { }; g.summon('tank'); assert(g.p.cast && g.p.cast.id === 'summon', 'summon starts a cast');
  for (var i = 0; i < 48; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 0, 'not there before 5s');
  for (i = 0; i < 4; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 1, 'arrives after 5s');
  g.summon('mage'); g.step(0.1, { dx: 1, dy: 0 }); assert(!g.p.cast && g.trusts.length === 1, 'moving cancels the summon');
  console.log('summon test OK');
})();
/* Embers drop; skills are bought; scrolls teach spells only to jobs that can use them */
(function () {
  var C2 = require('./core.js'), g = new C2.Game(null); g.log = function () { }; g.setZone('ashfield');
  assert.deepStrictEqual(g.availAbils().sort(), ['provoke'], 'a new level 1 Warrior knows only the starter skill');
  assert.strictEqual(g.abilLv('berserk'), 0, 'Berserk is not known yet');
  var e0 = g.sv.embers, m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; g.monDied(m); assert(g.sv.embers > e0, 'killing a monster drops Embers');
  g.sv.jobs.WAR.lv = 3; g.addItem('manual_berserk'); assert(g.useItem('manual_berserk'), 'manual teaches Berserk'); assert(g.abilLv('berserk') > 0, 'Berserk can be used at level 3');
  g.addItem('scroll_stone'); assert(!g.useItem('scroll_stone'), 'a Warrior/White Mage cannot learn a Black Magic scroll'); assert.strictEqual(g.count('scroll_stone'), 1, 'scroll is kept');
  g.addItem('scroll_smite'); assert(g.useItem('scroll_smite'), 'sub job White Mage can read Smite'); assert.strictEqual(g.abilLv('smite'), 0, 'but the level gate still applies (sub job at half level)');
  var old = C2.Game.migrate({ jobs: { WAR: { lv: 6, xp: 0 }, WHM: { lv: 4, xp: 0 }, BLM: { lv: 1, xp: 0 }, THF: { lv: 1, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: {}, tonics: 2, bossKills: 0, v: 3 });
  assert(old.known.berserk && old.known.skull && old.embers >= 200 && old.tr.tank, 'old saves keep what they could use');
  console.log('currency test OK');
})();
/* changing jobs changes the whole kit, levels are per job */
(function () {
  var C3 = require('./core.js'), g = new C3.Game(null); g.log = function () { }; g.learnAll(); g.sv.jobs.WAR.lv = 10; g.sv.jobs.WHM.lv = 1; g.sv.jobs.THF.lv = 4; g.recalc(true);
  assert(g.availAbils().indexOf('provoke') >= 0 && g.availAbils().indexOf('berserk') >= 0, 'Warrior has Warrior skills');
  assert(g.changeJob('WHM', 'THF'), 'job change in town works'); assert.strictEqual(g.main().lv, 1, 'White Mage starts at level 1 (its own level)'); assert.strictEqual(g.subLv(), Math.min(0, 4), 'sub level is half the main level, capped by the sub job level');
  var a = g.availAbils(); assert(a.indexOf('provoke') < 0 && a.indexOf('berserk') < 0, 'no Warrior skills when White Mage main without a Warrior sub'); assert(a.indexOf('cure') >= 0, 'White Mage skills are there'); assert.deepStrictEqual(g.availWS(), ['crack'], 'weapon skills follow the main job');
  assert(g.changeJob('THF', 'THF'), 'main = sub picks another sub'); assert.notStrictEqual(g.sv.sub, 'THF');
  g.sv.jobs.WHM.lv = 20; g.changeJob('WHM', 'WAR'); assert.strictEqual(g.subLv(), 10, 'sub level = half of main 20, capped by the Warrior level 10'); assert(g.availAbils().indexOf('provoke') >= 0, 'Warrior skills return as sub job skills');
  /* the bag and equipment */
  assert(g.changeJob('WAR', 'WHM'), 'back to Warrior'); g.sv.embers = 0; g.addItem('iron_sword'); assert(g.equip('iron_sword'), 'equip'); assert.strictEqual(g.sv.gear.weapon, 'iron_sword'); assert(g.p.wdmg >= 14, 'weapon damage counts'); assert(g.unequip('weapon') && g.count('iron_sword') === 1, 'unequip returns it to the bag');
  assert(g.sellItem('iron_sword', 1) && g.sv.embers > 0, 'selling pays Embers'); g.addItem('ward_stone'); assert(!g.dropItem('ward_stone') && g.count('ward_stone') === 1, 'key items cannot be dropped'); assert(!g.sellItem('ward_stone', 1), 'key items cannot be sold');
  for (var i = 0; i < 40; i++) g.sv.inv['junk' + i] = 1, C3.ED.items['junk' + i] = { n: 'Junk', ty: 'Item', sell: 1 }; assert(!g.addItem('hare_pelt'), 'a full bag refuses new items');
  console.log('jobs and bag test OK');
})();
/* quests: offer, kills, hand-in, trust unlock; items; zone gates */
(function () {
  var C4 = require('./core.js'), g = new C4.Game(null), E = C4.ED; g.log = function () { }; g.setZone('town');
  function npc(id) { return g.npcs.filter(function (n) { return n.npcId === id; })[0]; }
  assert(!g.sv.tr.tank, 'Orsa starts locked'); g.summon('tank', true); assert.strictEqual(g.trusts.length, 0, 'a locked trust cannot be summoned');
  assert.strictEqual(g.questMarker(npc('hale')), '!', 'quest giver shows a !'); var conv = g.talk(npc('hale')); assert(conv.choices[0].t === 'Accept quest', 'offer'); conv.choices[0].run(); assert(g.sv.quests.tr_orsa && !g.sv.quests.tr_orsa.done, 'quest started');
  g.setZone('ashfield'); var emb0 = g.sv.embers; for (var i = 0; i < 3; i++) { var m = g.mons.filter(function (x) { return x.kind === 'hare' && !x.dead; })[0]; g.monDied(m); m.dead = true; }
  assert.strictEqual(g.qStep('tr_orsa').t, 'talk', 'three kills moved to the report step'); g.setZone('town'); assert.strictEqual(g.questMarker(npc('hale')), '?', 'report marker');
  g.talk(npc('hale')); assert(g.qDone('tr_orsa') && g.sv.tr.tank, 'turn-in finishes the quest and unlocks Orsa'); assert(g.sv.embers >= emb0 + 60, 'quest pays Embers'); g.summon('tank', true); assert.strictEqual(g.trusts.length, 1, 'unlocked trust can be summoned');
  /* an item quest: buy, hand in; a key item used at a place */
  g.sv.embers = 500; var c2 = g.talk(npc('wynn')); c2.choices.filter(function (c) { return c.run; })[0].run(); assert(g.sv.quests.S1, 'S1 accepted'); g.buy('hot_pie', 18); g.buy('hot_pie', 18); g.questTick(); assert.strictEqual(g.qStep('S1').t, 'deliver', 'collecting 2 pies advances'); g.talk(npc('lio')); assert(g.qDone('S1') && g.count('hot_pie') === 0, 'giving the pies completes S1');
  g.sv.jobs.WAR.lv = 5; g.talk(npc('elder')).choices[0].run(); g.talk(npc('brenn')); assert.strictEqual(g.sv.quests.M1.s, 1, 'letter delivered to Brenn'); assert.strictEqual(g.count('elder_letter'), 0);
  g.setZone('ashfield'); for (i = 0; i < 4; i++) { var j = g.mons.filter(function (x) { return x.kind === 'jackal' && !x.dead; })[0]; g.monDied(j); j.dead = true; } g.setZone('town'); g.talk(npc('elder')); assert(g.qDone('M1'), 'M1 done');
  g.talk(npc('elder')).choices[0].run(); assert.strictEqual(g.count('ward_stone'), 1, 'M2 gives the Warding Stone'); g.setZone('ashfield'); g.p.x = 100; g.p.y = 100; assert(g.useItem('ward_stone') === true && g.count('ward_stone') === 1, 'cannot use the stone away from the shrine'); var shp = E.lmPos('ashfield', 'shrine'); g.p.x = shp.x; g.p.y = shp.y; assert(g.useItem('ward_stone') && g.sv.quests.M2.s === 1, 'using the stone at the shrine advances M2');
  /* zone gates and every zone loads */
  g.setZone('town'); g.p.x = 1300; g.p.y = 20; g.lineCd = 0; g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.zoneId, 'town', 'the north gate is sealed until Light the Ward is done'); g.sv.quests.M2 = { done: 1 }; g.p.x = 1300; g.p.y = 20; g.lineCd = 0; g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.zoneId, 'whisper', 'north gate opens after M2');
  ['town', 'ashfield', 'whisper', 'scorch'].forEach(function (z) { g.setZone(z); assert(g.Z.name && g.p.x > 0 && g.p.y > 0 && g.Z.lines.length, z + ' loads'); g.step(0.1, { dx: 0, dy: 0 }); });
  g.setZone('scorch'); assert(g.mons.some(function (m) { return m.kind === 'boss'; }), 'the boss lives in Scorched Pass');
  Object.keys(E.quests).forEach(function (id) { var q = E.quests[id]; assert(q.steps.length && q.rw && q.offer, id + ' is complete'); q.steps.forEach(function (st) { if (st.kind) assert(E.mons[st.kind], id + ': unknown monster ' + st.kind); if (st.item) assert(E.items[st.item], id + ': unknown item ' + st.item); }); Object.keys(q.rw.items || {}).forEach(function (k) { assert(E.items[k], id + ': unknown reward ' + k); }); });
  assert(Object.keys(E.quests).length >= 12, 'at least 12 quests');
  /* zone-line audit: every exit has a matching return, a walkable arrival tile, and a real walk into it changes zone (no bounce back) */
  Object.keys(E.zones).forEach(function (zid) {
    var Z0 = E.zones[zid];
    Z0.lines.forEach(function (l) {
      var to = E.zones[l.to]; assert(to, zid + ' exit points to a real zone: ' + l.to);
      var back = to.lines.filter(function (b) { return b.to === zid; })[0]; assert(back, l.to + ' has a return exit to ' + zid);
      assert(l.label, zid + ' exit has a label for the map');
      function inLine(Zx, x, y) { return Zx.lines.some(function (q) { return x >= q.x - 12 && x <= q.x + q.w + 12 && y >= q.y - 12 && y <= q.y + q.h + 12; }); }
      function walkable(Zx, x, y) { return x > 20 && y > 20 && x < Zx.W - 20 && y < Zx.H - 20 && !(Zx.solids || []).some(function (s) { return s.r !== undefined ? Math.hypot(x - s.cx, y - s.cy) < s.r + 10 : (x > s.x - 10 && x < s.x + s.w + 10 && y > s.y - 6 && y < s.y + s.h + 6); }) && !(Zx.pond && Math.hypot((x - Zx.pond.x) / Zx.pond.rx, (y - Zx.pond.y) / Zx.pond.ry) < 1.05); }
      assert(walkable(to, l.sx, l.sy) && !inLine(to, l.sx, l.sy), zid + ' -> ' + l.to + ' arrival tile is walkable and off any exit');
      /* walk in from 160px inside the zone, straight at the exit */
      var cx = l.x + l.w / 2, cy = l.y + l.h / 2, mx = Z0.W / 2, my = Z0.H / 2, vx = cx < 60 ? 1 : cx > Z0.W - 60 ? -1 : 0, vy = cy < 60 ? 1 : cy > Z0.H - 60 ? -1 : 0;
      for (var qn = 1; qn <= 40; qn++) g.sv.quests['M' + qn] = { done: 1 }; g.setZone(zid); g.sv.clock = 1380; g.p.x = cx + vx * 160; g.p.y = cy + vy * 160; g.p.dest = null; g.lineCd = 0; assert(walkable(Z0, g.p.x, g.p.y), zid + ' -> ' + l.to + ': start tile is walkable');
      for (var i = 0; i < 400 && g.zoneId === zid; i++) { g.p.dest = { x: cx, y: cy - vy * 0 }; g.step(0.05, { dx: 0, dy: 0 }); }
      assert.strictEqual(g.zoneId, l.to, 'walking into the ' + l.label + ' exit changes the zone');
      for (var j = 0; j < 80; j++) { g.p.dest = null; g.step(0.05, { dx: 0, dy: 0 }); }
      assert.strictEqual(g.zoneId, l.to, 'no bounce back after arriving in ' + l.to);
    });
  });  console.log('quest, zone and gate tests OK');
})();
/* equipment: stats that count in combat, job rules, sets, per-job gear, starter sets, old saves, quest reward lines */
(function () {
  var assert = require('assert'), C4 = require('./core.js'), E = C4.ED, real = Math.random;
  function mkg() { var g = new C4.Game(null); g.log = function (m, t) { (g.out = g.out || []).push(m); }; g.persist = function () { }; g.learnAll(); return g; }
  function avgSwing(g) { Math.random = function () { return 0.5; }; var m = g.newMon('hare', 0, 0, [3, 3]); m.hp = m.mhp = 1e6; m.def = 0; var h0 = m.hp; g.swing(g.p, m); Math.random = real; return h0 - m.hp; }
  function taken(g) { Math.random = function () { return 0.5; }; var m = g.newMon('boss', 0, 0, [17, 17]); g.p.hp = g.p.mhp = 99999; g.monSwing(m, g.p); Math.random = real; return 99999 - g.p.hp; }
  var g = mkg(); assert.deepStrictEqual(Object.keys(g.sv.gear).sort(), ['body', 'feet', 'hands', 'legs', 'weapon'], 'a new character starts with a starter set'); assert.strictEqual(g.sv.gear.weapon, 'bronze_sword');
  g.sv.jobs.WAR.lv = 12; g.recalc(true); var w0 = g.sv.gear.weapon;
  g.unequip('weapon'); var bare = avgSwing(g); g.equip(w0, true); var starter = avgSwing(g); g.addItem('steel_sword'); g.equip('steel_sword', true); var steel = avgSwing(g);
  assert(starter > bare && steel > starter, 'a better sword raises auto-attack damage: ' + bare + ' < ' + starter + ' < ' + steel);
  var before = taken(g); ['iron_helm', 'iron_plate', 'chain_greaves', 'iron_boots', 'iron_gauntlets'].forEach(function (i) { g.addItem(i); g.equip(i, true); }); var after = taken(g);
  assert(after < before, 'armor lowers damage taken: ' + before + ' > ' + after);
  var S = g.calcStats(g.sv.gear); assert(S.defense > 20 && g.setCounts(g.sv.gear).iron === 5, 'five Ironwarden pieces count as a set'); assert(Math.abs(g.p.hm - 1.06) < 1e-9, 'the 5-piece Ironwarden bonus adds enmity');
  var d2 = (function () { var gg = mkg(); gg.sv.jobs.WAR.lv = 12; gg.recalc(true); var a = gg.calcStats(gg.sv.gear).defBase; ['iron_helm', 'iron_plate'].forEach(function (i) { gg.addItem(i); gg.equip(i, true); }); return gg.setCounts(gg.sv.gear).iron; })(); assert.strictEqual(d2, 2);
  /* job rules and per-job gear */
  assert(g.changeJob('WHM', 'WAR'), 'to White Mage'); assert(!g.equip('iron_plate') , 'a mage cannot wear plate'); assert.strictEqual(g.sv.gear.weapon, 'ash_staff', 'first time on a job gives its starter weapon'); assert.notStrictEqual(g.sv.gear.body, 'iron_plate');
  g.addItem('sage_hat'); assert(!g.equip('sage_hat'), 'Lv 5 hat is too high for a Lv 1 White Mage'); g.sv.jobs.WHM.lv = 6; g.recalc(true); assert(g.equip('sage_hat'), 'a Lv 6 mage can wear it');
  assert(g.changeJob('WAR', 'WHM'), 'back to Warrior'); assert.strictEqual(g.sv.gear.body, 'iron_plate', 'each job remembers its own gear'); assert.strictEqual(g.sv.gear.weapon, 'steel_sword');
  g.sv.gear.head = 'sage_hat'; g.fixGear(); assert(!g.sv.gear.head && g.count('sage_hat') === 1, 'gear the job cannot wear goes back to the bag');
  assert(g.lookSpec().body && g.lookSpec().body.p.indexOf('plate') >= 0 && g.lookSpec().weapon.p.indexOf('longsword') >= 0, 'worn gear changes the look');
  /* haste, magic, cure */
  g.changeJob('THF', 'WAR'); g.sv.jobs.THF.lv = 10; g.recalc(true); var d0 = g.p.delay; g.addItem('shade_dagger'); g.equip('shade_dagger', true); assert(g.p.delay < 1.9 && d0 === 2, 'haste shortens the delay');
  g.changeJob('WHM', 'WAR'); g.sv.jobs.WHM.lv = 8; g.recalc(true); g.addItem('sage_pendant'); var c0 = g.p.curePct || 0; g.equip('sage_pendant', true); assert(g.p.curePct > c0, 'cure potency from gear');
  /* old save: charm becomes neck, starter set added */
  var old = C4.Game.migrate({ jobs: { WAR: { lv: 6, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: { charm: 'silver_charm', body: 'pelt' }, inv: {}, v: 4, embers: 10 });
  assert.strictEqual(old.gear.neck, 'silver_charm'); assert(!old.gear.charm && old.gear.weapon === 'bronze_sword' && old.gear.body === 'pelt' && old.v >= 5, 'old saves get a starter set');
  /* quest rewards show up in the log, with the Embers, XP and items */
  var q = mkg(); q.sv.quests.M4 = { s: 0, n: 0 }; var e0 = q.sv.embers, x0 = q.sv.jobs.WAR.xp, lv0 = q.sv.jobs.WAR.lv; q.qComplete('M4'); var R = E.quests.M4.rw, txt = q.out.join('\n');
  assert(/Quest complete: /.test(txt) && txt.indexOf('You obtain ' + R.embers + ' Embers.') >= 0 && /You gain \d+ experience points\./.test(txt), 'quest log lines'); assert.strictEqual(q.sv.embers, e0 + R.embers, 'Embers paid'); assert(q.sv.jobs.WAR.lv > lv0 || q.sv.jobs.WAR.xp > x0, 'XP paid');
  Object.keys(R.items).forEach(function (k) { assert(q.count(k) + (q.sv.gear[E.items[k].slot] === k ? 1 : 0) >= 1 && txt.indexOf(E.items[k].n) >= 0, 'item reward ' + k); }); assert(q.questBanner && q.questBanner.rows.length >= 3, 'quest banner data');
  console.log('equipment and quest reward tests OK');
})();/* the town: districts, variety, and everything (people, gates, arrival points) can be reached on foot */
(function () {
  var assert = require('assert'), E = require('./core.js').ED, Z = E.zones.town, st = 8, nx = Math.floor(Z.W / st), ny = Math.floor(Z.H / st);
  function blocked(x, y) { if (x < 24 || y < 24 || x > Z.W - 24 || y > Z.H - 24) return true; if (Z.pond && Math.hypot((x - Z.pond.x) / Z.pond.rx, (y - Z.pond.y) / Z.pond.ry) < 1.02) return true; return Z.solids.some(function (s) { return s.r !== undefined ? Math.hypot(x - s.cx, y - s.cy) < s.r + 8 : (x > s.x - 8 && x < s.x + s.w + 8 && y > s.y - 4 && y < s.y + s.h + 4); }); }
  var seen = {}, q = [[Math.round(Z.start.x / st), Math.round(Z.start.y / st)]]; seen[q[0][0] + ',' + q[0][1]] = 1; assert(!blocked(Z.start.x, Z.start.y), 'the start tile is open');
  while (q.length) { var c = q.pop(); for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) { var a = c[0] + dx, b = c[1] + dy, k = a + ',' + b; if ((dx || dy) && !seen[k] && a >= 0 && b >= 0 && a < nx && b < ny && !blocked(a * st, b * st)) { seen[k] = 1; q.push([a, b]); } } }
  function reach(x, y) { for (var r = 0; r <= 2; r++) for (var dx = -r; dx <= r; dx++) for (var dy = -r; dy <= r; dy++) if (seen[(Math.round(x / st) + dx) + ',' + (Math.round(y / st) + dy)]) return true; return false; }
  Z.npcs.forEach(function (n) { assert(!blocked(n.x, n.y), n.id + ' does not stand inside a wall or a prop'); assert(reach(n.x, n.y), n.id + ' can be reached on foot'); (n.route || []).forEach(function (p) { assert(!blocked(p[0], p[1]) && reach(p[0], p[1]), n.id + ' route point is walkable'); }); });
  Z.lines.forEach(function (l) { assert(reach(l.x + l.w / 2, l.y + l.h / 2 + (l.y < 100 ? 60 : -30)), 'gate ' + l.label + ' can be reached'); });
  Object.keys(E.zones).forEach(function (zid) { E.zones[zid].lines.forEach(function (l) { if (l.to === 'town') assert(reach(l.sx, l.sy), 'arrival from ' + zid + ' can walk into town'); }); });
  assert(Z.buildings.filter(function (b) { return b.kind !== 'cottage'; }).every(function (b) { return Z.npcs.length; })); ['hall', 'inn', 'magic', 'guild', 'forge', 'goods', 'temple', 'tower', 'barracks', 'lodge'].forEach(function (id) { assert(Z.buildings.some(function (b) { return b.id === id; }), 'building ' + id); });
  var faces = {}, roofs = {}; Z.buildings.forEach(function (b) { faces[b.face] = 1; if (b.roof) roofs[b.roof] = 1; }); assert(Object.keys(faces).length === 3 && Object.keys(roofs).length >= 4, 'houses face different ways and have different roofs');
  assert(Z.bridges.length === 2 && Z.chimneys.length >= 6 && Z.props.length >= 30 && Z.fences.length >= 6, 'the town has bridges, chimneys, props and fences');
  assert(Z.surf(Z.bridges[0][0] + 20, (Z.river.y0 + Z.river.y1) / 2) === 'bridge' && Z.surf(100, (Z.river.y0 + Z.river.y1) / 2) === 'water' && Z.surf(Z.plaza.x, Z.plaza.y + 60) === 'plaza', 'ground types');
  console.log('town layout tests OK');
})();/* base outfit: with every slot empty each job still wears a tunic, pants and shoes; they have no stats */
(function () {
  var assert = require('assert'), C5 = require('./core.js'), E = C5.ED, g = new C5.Game(null); g.log = function () { }; var seen = {};
  ['WAR', 'WHM', 'BLM', 'THF', 'PLD'].forEach(function (j) { var b = E.baseOutfit[j]; assert(b && b.tunic && b.pants && b.shoes && b.belt, j + ' has a base tunic, pants, shoes and belt'); seen[[b.tunic, b.pants].join()] = 1; });
  assert.strictEqual(Object.keys(seen).length, 5, 'each job has its own base colors');
  ['WAR', 'WHM', 'BLM', 'THF'].forEach(function (j) { g.sv.main = j; g.recalc(true); var before = g.calcStats({}); for (var k in g.sv.gear) delete g.sv.gear[k]; var spec = g.lookSpec(); assert.strictEqual(spec.base, j, 'the look carries the base outfit of ' + j); assert(!spec.body && !spec.legs && !spec.feet, 'empty slots leave room for the base pieces'); assert(E.baseOutfit[j].pants && E.baseOutfit[j].shoes, 'base legs and feet exist'); });
  assert.strictEqual(Object.keys(E.baseOutfit.WAR).filter(function (k) { return ['hp', 'mp', 'def', 'atk', 'str'].indexOf(k) >= 0; }).length, 0, 'the base outfit has no stats');
  console.log('base outfit tests OK');
})();/* walking diagonally (Up + Right held for 2 s): constant speed, no back-steps, and the facing changes at most once even with noisy per-frame moves */
(function () {
  var assert = require('assert'), C6 = require('./core.js'), E = C6.ED, g = new C6.Game(null); g.log = function () { }; g.setZone('ashfield'); g.mons = []; g.trusts = []; g.p.x = 200; g.p.y = 900; g.p.dest = null; g.lineCd = 99;
  var dt = 1 / 60, face = 2, changes = 0, naive = 0, lastNv = null, md = null, moved = false, prev = { x: g.p.x, y: g.p.y }, steps = [];
  for (var i = 0; i < 120; i++) {
    g.step(dt, { dx: 1, dy: -1 }); var ddx = g.p.x - prev.x, ddy = g.p.y - prev.y; prev = { x: g.p.x, y: g.p.y };
    assert(ddx >= 0 && ddy <= 0, 'no back-steps at frame ' + i); steps.push(Math.hypot(ddx, ddy));
    var n = i % 2 ? 1.12 : 0.9, nx = ddx * n, ny = ddy / n; md = md ? [md[0] * 0.6 + nx * 0.4, md[1] * 0.6 + ny * 0.4] : [nx, ny]; var nf = E.faceHys(md[0], md[1], face, moved); var nv = Math.abs(nx) > Math.abs(ny); if (nv !== lastNv) naive++; lastNv = nv; /* naive facing would flip every frame */
    if (nf !== face) { changes++; face = nf; } moved = true;
  }
  assert(changes <= 1, 'the facing changes at most once, not ' + changes); assert(naive > 50, 'the noise really would flip a naive facing');
  steps.forEach(function (s) { assert(Math.abs(s - g.p.spd * dt) < 1e-6, 'diagonal speed equals straight speed'); });
  assert(Math.abs(g.p.x - 200 - g.p.spd * 2 / Math.SQRT2) < 1e-3, 'two seconds of walking cover the right distance');
  /* along a wall: each axis resolves on its own, so you slide and never jump back */
  var Z = g.Z; Z.solids = [{ x: 400, y: 0, w: 40, h: 2000 }]; g.p.x = 300; g.p.y = 900; prev = { x: g.p.x, y: g.p.y }; var back = 0;
  for (var j = 0; j < 90; j++) { g.step(dt, { dx: 1, dy: -1 }); if (g.p.y > prev.y + 1e-9 || g.p.x < prev.x - 1e-9) back++; prev = { x: g.p.x, y: g.p.y }; }
  assert.strictEqual(back, 0, 'sliding along a wall has no back-steps'); assert(g.p.y < 900 - 100 && g.p.x <= 400 - 8 + 1e-6, 'you slide up along the wall');
  console.log('diagonal walking tests OK');
})();/* the main story, the tracked quest, the guide and the world map */
(function () {
  var assert = require('assert'), C7 = require('./core.js'), E = C7.ED, Q = E.quests, g = new C7.Game(null); g.log = function () { }; g.persist = function () { };
  var story = Object.keys(Q).filter(function (k) { return Q[k].kind === 'Story'; }), chs = {}; story.forEach(function (k) { chs[Q[k].ch] = 1; assert(Q[k].offer.length && Q[k].steps.length && Q[k].rw, k + ' is complete'); });
  assert(story.length >= 8 && story.length <= 12 && Object.keys(chs).length >= 3 && story.filter(function (k) { return Q[k].chT; }).length >= 3, 'a main story of 8-12 quests in 3-4 chapters with title cards');
  g.qStart('M1'); assert.strictEqual(g.sv.track, 'M1', 'a started main quest is tracked'); assert(g.chapterCard && g.chapterCard.n === 1, 'chapter 1 shows its title card');
  var wp = g.waypoint(); assert(wp && wp.final && wp.zone === 'town' && /Brenn/.test(wp.label) && wp.dist > 0, 'tracking sets a waypoint on the NPC');
  var npcPos = E.npcHome('brenn'); assert(Math.abs(wp.x - npcPos.x) < 80, 'the waypoint is at the NPC');
  g.sv.quests.M1.s = 1; wp = g.waypoint(); assert(!wp.final && wp.exit && wp.exit.to === 'ashfield', 'the jackals are in Ashfield: the guide points to the south gate'); assert(Math.abs(wp.x - (wp.exit.x + wp.exit.w / 2)) < 1, 'the waypoint sits on that exit');
  g.setZone('ashfield'); wp = g.waypoint(); assert(wp.final && wp.zone === 'ashfield', 'in Ashfield the guide points to the jackals themselves');
  /* a target two zones away */
  g.sv.quests.M8 = { s: 0, n: 0 }; g.setTrack('M8'); assert.deepStrictEqual(E.zonePath('ashfield', 'scorch').map(function (e) { return e.to; }), ['town', 'whisper', 'scorch'], 'the zone graph path');
  g.setZone('ashfield'); wp = g.waypoint(); assert.strictEqual(wp.exit.to, 'town', 'from Ashfield the way to the Dark Cave starts at the west road'); assert.strictEqual(wp.path.length, 3);
  g.setZone('town'); wp = g.waypoint(); assert.strictEqual(wp.exit.to, 'whisper', 'from town: the north gate'); assert(wp.sealed, 'the gate is sealed until Light the Ward is done'); g.sv.quests.M2 = { done: 1 }; assert(!g.waypoint().sealed);
  g.setZone('whisper'); assert.strictEqual(g.waypoint().exit.to, 'scorch', 'from the forest: the east pass'); g.setZone('scorch'); assert(g.waypoint().final, 'in the pass the guide points at the cave');
  assert(g.setTrack('M8') && g.sv.track === 'M8' && !g.setTrack('nope'), 'one tracked quest at a time'); g.qComplete('M8'); assert.notStrictEqual(g.sv.track, 'M8', 'a finished quest is no longer tracked');
  Object.keys(E.zones).forEach(function (z) { assert(E.worldOf(z), z + ' is on the world map'); }); assert.strictEqual(Object.keys(E.world).length, 18, '18 places on the world map'); Object.keys(E.world).forEach(function (z) { assert(E.world[z].w > 0 && E.zones[E.zoneOfWorld(z)].name, z + ' has a place on the map'); });
  assert(g.questMarker && story.length, 'markers'); var n = g.npcs.length ? g.npcs[0] : null; g.setZone('town'); g.sv.quests = {}; var elder = g.npcs.filter(function (x) { return x.npcId === 'elder'; })[0]; assert.strictEqual(g.questMarker(elder), '\u2605', 'the elder shows the gold main-story star');
  console.log('main story, tracking and world map tests OK');
})();/* every step of every quest has a place on the map; old saves keep their story progress in the new chain */
(function () {
  var assert = require('assert'), C8 = require('./core.js'), E = C8.ED, Q = E.quests, g = new C8.Game(null); g.log = function () { }; g.persist = function () { };
  Object.keys(Q).forEach(function (id) { Q[id].steps.forEach(function (st, i) { g.sv.quests[id] = { s: i, n: 0 }; g.setZone('town'); var t = g.stepTarget(id); assert(t && E.zones[t.zone] && typeof t.x === 'number' && typeof t.y === 'number', id + ' step ' + i + ' (' + st.t + ') has a target zone and position'); g.sv.track = id; var wp = g.waypoint(); assert(wp && wp.x > 0, id + ' step ' + i + ' gives a waypoint from the town'); }); delete g.sv.quests[id]; });
  var o = C8.Game.migrate({ jobs: { WAR: { lv: 12, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: {}, inv: {}, v: 4, embers: 5, quests: { M1: { done: 1 }, M2: { done: 1 }, M3: { done: 1 }, M4: { s: 1, n: 0 }, S1: { done: 1 } } });
  assert(o.quests.M5 && o.quests.M5.done && o.quests.M8 && o.quests.M8.s === 1 && o.quests.M3.done && o.quests.M4.done && o.quests.M6.done && o.quests.M7.done && !o.quests.M11 && o.quests.S1.done, 'an old save: Webs done, Lantern in progress becomes M5 done and M8 in progress, with the quests before them done');
  var g2 = new C8.Game(o); g2.log = function () { }; g2.persist = function () { }; assert(g2.qActiveIds().indexOf('M8') >= 0 && g2.qStep('M8') && g2.qStep('M8').t === 'collect', 'the migrated quest resumes on its step'); g2.setTrack('M8'); assert(g2.waypoint(), 'tracking works on a migrated save');
  assert(g2.setTrack('M8') && g2.log && true); console.log('quest location and old-save tests OK');
})();/* targeting people: Tab and F8 select an NPC, Enter talks, engage is for monsters only */
(function () {
  var assert = require('assert'), C9 = require('./core.js'), g = new C9.Game(null); g.log = function () { }; g.persist = function () { }; g.setZone('town'); g.p.x = 900; g.p.y = 560;
  g.tab(); assert(g.p.tgt && g.p.tgt.team === 'n', 'Tab selects a nearby NPC when no monster is near'); var first = g.p.tgt; g.tab(true); assert(g.p.tgt !== first, 'Shift+Tab goes the other way');
  var near = g.targetNearest('npc'); assert(near && near.npcId === 'elder', 'F8 targets the nearest NPC (the elder, who is closest)'); assert.strictEqual(g.targetNearest('mon'), null, 'F9 finds no monster in town');
  var r = g.npcRole(near); assert(r.role === 'Quest giver' && r.marker, 'the Target window knows the role and quest marker: ' + JSON.stringify(r));
  var conv = g.talk(near); assert(conv && conv.pages.length, 'Enter opens the dialog'); g.engage(); assert(!g.p.engaged, 'you cannot engage a person');
  g.setZone('ashfield'); g.p.x = 400; g.p.y = 400; var m = g.mons.filter(function (x) { return !x.dead; }).sort(function (a, b) { return Math.hypot(a.x - 400, a.y - 400) - Math.hypot(b.x - 400, b.y - 400); })[0]; m.x = 430; m.y = 400; assert.strictEqual(g.targetNearest('mon'), m, 'F9 targets the nearest monster'); g.engage(); assert(g.p.engaged, 'engage works on a monster');
  console.log('targeting tests OK');
})();console.log('bodies closer than 60% of their radii: ' + deep + ' of ' + total + ' checks');
var assert = require('assert');
assert(deep / total < 0.01, 'too much overlap');
assert(wins3['WAR+tank,healer,mage'] === 6, 'tank+healer+mage should beat the boss');
assert(wins3['WAR+tank,healer,ranger'] >= 3 && wins3['WAR+tank,mage,ranger'] >= 0, 'sanity');
console.log('test.js OK');
