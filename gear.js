/* Emberfall Tales - equipment: slots, gear with stats, job restrictions, sets, starter gear, per-job gear, looks. Extends the Game from core.js. Loads after quests.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, I = ED.items;
  function lin(a, lv) { return a[0] + a[1] * lv; }
  ED.slots = ['weapon', 'sub', 'ranged', 'head', 'body', 'hands', 'legs', 'feet', 'neck', 'ring'];
  ED.slotNames = { weapon: 'Main', sub: 'Sub', ranged: 'Ranged', head: 'Head', body: 'Body', hands: 'Hands', legs: 'Legs', feet: 'Feet', neck: 'Neck', ring: 'Ring' };
  ED.statKeys = ['hp', 'mp', 'str', 'dex', 'vit', 'agi', 'int', 'mnd'];
  ED.statNames = { hp: 'HP', mp: 'MP', str: 'STR', dex: 'DEX', vit: 'VIT', agi: 'AGI', int: 'INT', mnd: 'MND', atk: 'Attack', def: 'Defense', acc: 'Accuracy', eva: 'Evasion', mab: 'Magic Attack', dmg: 'Damage', delay: 'Delay', haste: 'Haste', enm: 'Enmity', cure: 'Cure potency', refresh: 'Refresh' };
  /* base stats at level 0 and growth per level, for each job: str dex vit agi int mnd */
  var BASE = { WAR: [[10, 8, 10, 7, 4, 4], [0.8, 0.5, 0.7, 0.4, 0.2, 0.2]], WHM: [[6, 6, 7, 6, 8, 11], [0.3, 0.4, 0.4, 0.4, 0.5, 0.8]], BLM: [[5, 6, 6, 6, 11, 8], [0.2, 0.4, 0.3, 0.4, 0.8, 0.5]], THF: [[8, 11, 7, 11, 4, 4], [0.5, 0.8, 0.4, 0.8, 0.2, 0.2]], PLD: [[9, 7, 11, 5, 4, 8], [0.7, 0.4, 0.8, 0.3, 0.2, 0.5]], RNG: [[7, 11, 7, 9, 5, 5], [0.5, 0.8, 0.4, 0.6, 0.3, 0.3]], BRL: [[11, 9, 10, 8, 3, 4], [0.8, 0.6, 0.7, 0.5, 0.1, 0.2]], MIN: [[5, 8, 6, 8, 8, 9], [0.2, 0.5, 0.3, 0.5, 0.6, 0.6]] };
  ED.jobStat = function (job, k, lv) { var b = BASE[job], i = ['str', 'dex', 'vit', 'agi', 'int', 'mnd'].indexOf(k); return Math.round(b[0][i] + b[1][i] * lv); };

  /* ---------- the gear list ---------- */
  var ALL = 'ALL', HV = 'WAR PLD', RB = 'WHM BLM', LT = 'THF RNG';
  var L = {
    plate: 'torso/armour/plate/male', plateLeg: 'legs/armour/plate/male', kettle: 'hat/helmet/kettle/adult', barb: 'hat/helmet/barbuta/male', leather: 'torso/armour/leather/male', pants: 'legs/pants/male',
    boots: 'feet/boots/basic/male', hood: 'hat/cloth/hood/adult', robe: 'torso/clothes/robe/female', wiz: 'hat/magic/wizard/base/adult', shield: 'shield/crusader',
    sword: 'weapon/sword/longsword', dagger: 'weapon/sword/dagger', mace: 'weapon/blunt/mace', staff: 'weapon/magic/simple'
  };
  function lk(p, c, t) { return { p: p, c: c || null, t: t || null }; }
  /* id, name, slot, jobs, level, price, stats, look, set */
  function gear(id, n, slot, jobs, lv, price, st, look, set, d) { var it = { n: n, slot: slot, jobs: jobs, lv: lv, price: price || 0, look: look || null, set: set || null }; for (var k in st) it[k] = st[k]; if (d) it.d = d; it.ty = 'Equipment'; I[id] = it; }
  /* weapons (dmg and delay replace the job's old weapon) */
  gear('bronze_sword', 'Bronze Sword', 'weapon', HV, 1, 120, { dmg: 8, delay: 3.2 }, lk(L.sword));
  gear('fang', 'Gnasher Fang Blade', 'weapon', HV, 3, 0, { dmg: 11, delay: 3.2, acc: 3 }, lk(L.sword, null, '#b8d890'));
  gear('iron_sword', 'Iron Sword', 'weapon', HV, 5, 400, { dmg: 14, delay: 3.2 }, lk(L.sword, null, '#c0c8d8'));
  gear('steel_sword', 'Steel Sword', 'weapon', HV, 10, 1100, { dmg: 18, delay: 3.0, str: 2 }, lk(L.sword, null, '#a8c4ff'));
  gear('oak_mace', 'Oak Mace', 'weapon', 'WAR PLD WHM', 4, 300, { dmg: 9, delay: 3.4, mnd: 1 }, lk(L.mace));
  gear('bone_dagger', 'Bone Dagger', 'weapon', 'THF', 1, 90, { dmg: 5, delay: 2.0 }, lk(L.dagger));
  gear('hunter_dagger', 'Hunter Dagger', 'weapon', 'THF', 5, 350, { dmg: 9, delay: 2.0, dex: 2 }, lk(L.dagger, null, '#c0d8c0'));
  gear('shade_dagger', 'Shade Dagger', 'weapon', 'THF', 10, 900, { dmg: 12, delay: 1.9, dex: 3, haste: 3 }, lk(L.dagger, null, '#9a8ac8'));
  gear('ash_staff', 'Ash Staff', 'weapon', RB, 1, 80, { dmg: 5, delay: 3.6 }, lk(L.staff));
  gear('oak_staff', 'Oak Staff', 'weapon', RB, 5, 300, { dmg: 7, delay: 3.6, int: 2, mnd: 2 }, lk(L.staff, null, '#e0c890'));
  gear('sage_staff', "Sage's Staff", 'weapon', RB, 10, 900, { dmg: 9, delay: 3.5, int: 3, mnd: 3, mab: 4 }, lk(L.staff, null, '#a8c8ff'), 'sage');
  /* sub: shields for the heavy jobs, orbs and tomes for the mages */
  gear('bronze_shield', 'Bronze Shield', 'sub', HV, 1, 150, { def: 3 }, lk(L.shield));
  gear('iron_shield', 'Iron Shield', 'sub', HV, 6, 450, { def: 6, enm: 3 }, lk(L.shield, null, '#c0c8d8'));
  gear('ember_orb', 'Ember Orb', 'sub', RB, 3, 200, { int: 2, mp: 8 });
  gear('dawn_orb', 'Dawn Orb', 'sub', RB, 7, 500, { mnd: 3, cure: 4 });
  /* ranged */
  gear('short_bow', 'Short Bow', 'ranged', 'THF RNG', 1, 200, { acc: 6, atk: 2 });
  gear('wind_bow', 'Windrunner Bow', 'ranged', 'THF RNG', 8, 0, { acc: 10, atk: 4, agi: 2 }, null, 'wind');
  /* starter and plain armor */
  gear('leather_cap', 'Leather Cap', 'head', ALL, 1, 80, { def: 2 }, lk(L.hood, null, '#a07848'));
  gear('leather_vest', 'Leather Vest', 'body', 'WAR PLD THF RNG', 1, 100, { def: 3 }, lk(L.leather));
  gear('pelt', 'Hare Pelt Vest', 'body', 'WAR PLD THF RNG', 2, 0, { def: 2, eva: 3 }, lk(L.leather, null, '#e8a060'));
  gear('leather_gloves', 'Leather Gloves', 'hands', ALL, 1, 70, { def: 1 });
  gear('cloth_pants', 'Cloth Pants', 'legs', ALL, 1, 50, { def: 1 }, lk(L.pants, null, '#c8c0a8'));
  gear('leather_pants', 'Leather Pants', 'legs', 'WAR PLD THF RNG', 3, 90, { def: 2, eva: 1 }, lk(L.pants, null, '#a07848'));
  gear('leather_boots', 'Leather Boots', 'feet', ALL, 1, 60, { def: 1 }, lk(L.boots));
  gear('cotton_robe', 'Cotton Robe', 'body', RB, 1, 70, { def: 1, mp: 4 }, lk(L.robe, 'light_gray'));
  gear('chain_vest', 'Chain Vest', 'body', 'WAR PLD THF', 5, 500, { def: 7, vit: 1 }, lk(L.leather, null, '#a0a8b8'));
  gear('plate_mail', 'Plate Mail', 'body', HV, 12, 1400, { def: 12, vit: 3 }, lk(L.plate));
  gear('plate', 'Warden Plate', 'body', HV, 14, 0, { def: 14, vit: 3, hp: 20 }, lk(L.plate, null, '#d8a898'));
  /* sets: Ironwarden (WAR PLD) */
  gear('iron_helm', 'Ironwarden Helm', 'head', HV, 5, 300, { def: 4 }, lk(L.kettle, null, '#8fa8d8'), 'iron');
  gear('iron_plate', 'Ironwarden Plate', 'body', HV, 8, 900, { def: 9, vit: 2 }, lk(L.plate, null, '#8fa8d8'), 'iron');
  gear('iron_gauntlets', 'Ironwarden Gauntlets', 'hands', HV, 6, 0, { def: 3, str: 1 }, null, 'iron');
  gear('chain_greaves', 'Ironwarden Greaves', 'legs', HV, 7, 350, { def: 5, vit: 1 }, lk(L.plateLeg, null, '#8fa8d8'), 'iron');
  gear('iron_boots', 'Ironwarden Boots', 'feet', HV, 6, 250, { def: 3 }, lk(L.boots, null, '#8fa8d8'), 'iron');
  /* Sage's Mantle (WHM BLM) */
  gear('sage_hat', "Sage's Hat", 'head', RB, 5, 350, { def: 2, int: 2, mnd: 2, enm: -2 }, lk(L.wiz, 'blue'), 'sage');
  gear('sage_mantle', "Sage's Mantle", 'body', RB, 8, 0, { def: 4, mp: 20, int: 2, mnd: 2, enm: -3 }, lk(L.robe, 'blue'), 'sage');
  gear('sage_cuffs', "Sage's Cuffs", 'hands', RB, 6, 0, { def: 1, mab: 3, cure: 3 }, null, 'sage');
  gear('sage_slippers', "Sage's Slippers", 'feet', RB, 7, 0, { def: 1, mp: 8, refresh: 1 }, lk(L.boots, null, '#7a98e0'), 'sage');
  /* Nightstalker (THF) */
  gear('night_hood', 'Nightstalker Hood', 'head', 'THF', 6, 0, { def: 2, eva: 5 }, lk(L.hood, null, '#6a6a8a'), 'night');
  gear('night_jerkin', 'Nightstalker Jerkin', 'body', 'THF', 8, 800, { def: 6, dex: 2, agi: 2 }, lk(L.leather, null, '#5a5a78'), 'night');
  gear('night_gloves', 'Nightstalker Gloves', 'hands', 'THF', 7, 0, { def: 2, acc: 4 }, null, 'night');
  gear('night_pants', 'Nightstalker Pants', 'legs', 'THF', 7, 0, { def: 3, eva: 3 }, lk(L.pants, null, '#4a4a68'), 'night');
  gear('night_boots', 'Nightstalker Boots', 'feet', 'THF', 6, 0, { def: 2, agi: 2 }, lk(L.boots, null, '#4a4a68'), 'night');
  /* Windrunner (THF RNG) */
  gear('wind_cap', 'Windrunner Cap', 'head', LT, 4, 280, { def: 2, acc: 3 }, lk(L.hood, null, '#8acb7a'), 'wind');
  gear('wind_tunic', 'Windrunner Tunic', 'body', LT, 6, 0, { def: 5, agi: 2 }, lk(L.leather, null, '#8acb7a'), 'wind');
  gear('wind_gloves', 'Windrunner Gloves', 'hands', LT, 5, 0, { def: 2, dex: 2 }, null, 'wind');
  gear('wind_boots', 'Windrunner Boots', 'feet', LT, 4, 0, { def: 2, haste: 2 }, lk(L.boots, null, '#8acb7a'), 'wind');
  /* neck and ring */
  gear('bronze_charm', 'Bronze Charm', 'neck', ALL, 1, 150, { atk: 2 });
  gear('silver_charm', 'Silver Charm', 'neck', ALL, 5, 500, { atk: 5, acc: 3 });
  gear('gold_charm', 'Gold Charm', 'neck', ALL, 10, 1200, { atk: 8, acc: 5 });
  gear('charm', 'Thornback Charm', 'neck', ALL, 3, 0, { atk: 3, vit: 1 });
  gear('hare_amulet', 'Hare Amulet', 'neck', ALL, 2, 160, { eva: 4, agi: 1 });
  gear('sage_pendant', "Sage's Pendant", 'neck', RB, 6, 600, { mnd: 3, cure: 5 });
  gear('warden_torque', 'Warden Torque', 'neck', 'WAR PLD', 6, 600, { vit: 3, enm: 5 });
  gear('copper_ring', 'Copper Ring', 'ring', ALL, 1, 100, { hp: 10 });
  gear('scholar_ring', "Scholar's Ring", 'ring', RB, 6, 700, { int: 2, mab: 4, refresh: 1 });
  gear('ring', 'Orrath Ember Ring', 'ring', ALL, 10, 0, { hp: 30, mp: 15 });
  Object.keys(I).forEach(function (k) { var it = I[k]; if (it.slot && it.sell == null) it.sell = it.price ? Math.floor(it.price / 3) : 25; });
  ED.sets = {
    iron: { n: 'Ironwarden', jobs: 'WAR PLD', bonus: { 2: { def: 3 }, 3: { vit: 4, hp: 20 }, 5: { def: 6, enm: 6, hp: 40 } } },
    sage: { n: "Sage's Mantle", jobs: RB, bonus: { 2: { mp: 10 }, 3: { mab: 5, cure: 5 }, 5: { refresh: 2, mp: 20, enm: -5 } } },
    night: { n: 'Nightstalker', jobs: 'THF', bonus: { 2: { eva: 5 }, 3: { dex: 4, acc: 5 }, 5: { haste: 6, enm: -4, eva: 10 } } },
    wind: { n: 'Windrunner', jobs: LT, bonus: { 2: { acc: 4 }, 3: { agi: 3, atk: 3 }, 5: { haste: 5, acc: 8 } } }
  };
  ED.starterGear = { WAR: ['bronze_sword', 'leather_vest', 'leather_gloves', 'cloth_pants', 'leather_boots'], THF: ['bone_dagger', 'leather_vest', 'leather_gloves', 'cloth_pants', 'leather_boots'], WHM: ['ash_staff', 'cotton_robe', 'leather_boots'], BLM: ['ash_staff', 'cotton_robe', 'leather_boots'] };
  ED.startWeapon = { WAR: 'bronze_sword', THF: 'bone_dagger', WHM: 'ash_staff', BLM: 'ash_staff', PLD: 'bronze_sword', RNG: 'hunting_knife', BRL: 'wrapped_fists', MIN: 'road_lute' };
  /* shops, drops and rewards (spread across the world) */
  ED.shops.forge.items = { bronze_sword: 120, bone_dagger: 90, short_bow: 200, leather_vest: 100, leather_cap: 80, leather_gloves: 70, cloth_pants: 50, leather_pants: 90, leather_boots: 60, bronze_shield: 150, oak_mace: 300, iron_sword: 400, hunter_dagger: 350, iron_shield: 450, chain_vest: 500, iron_helm: 300, chain_greaves: 350, iron_boots: 250, wind_cap: 280, night_jerkin: 800, iron_plate: 900, steel_sword: 1100, plate_mail: 1400, bronze_charm: 150, silver_charm: 500, gold_charm: 1200, hare_amulet: 160, copper_ring: 100, warden_torque: 600, shade_dagger: 900 };
  var M = ED.shops.magic.items; M.ash_staff = 80; M.cotton_robe = 70; M.ember_orb = 200; M.oak_staff = 300; M.sage_hat = 350; M.dawn_orb = 500; M.sage_pendant = 600; M.scholar_ring = 700; M.sage_staff = 900;
  function drop(k, id, p) { var m = ED.mons[k]; if (m) { m.drops = (m.drops || []).filter(function (d) { return d[0] !== id; }); m.drops.push([id, p]); } }
  drop('jackal', 'wind_boots', 0.05); drop('moss_imp', 'night_gloves', 0.05); drop('gloomcap', 'sage_cuffs', 0.05); drop('hollow_stag', 'night_hood', 0.04); drop('hollow_stag', 'night_pants', 0.04);
  drop('webspinner', 'iron_boots', 0.05); drop('magma_crawler', 'chain_greaves', 0.05); drop('ash_wraith', 'wind_gloves', 0.05); drop('gnasher', 'iron_gauntlets', 0.03); drop('hare', 'hare_amulet', 0.03);
  drop('thornjaw', 'night_boots', 0.45); drop('weaveclaw', 'wind_bow', 0.4); drop('slagmaw', 'sage_slippers', 0.4); drop('slag_golem', 'shade_dagger', 0.02); drop('boss', 'plate', 0.6);
  function rew(q, id) { var Q = ED.quests && ED.quests[q]; if (Q && Q.rw) { Q.rw.items = Q.rw.items || {}; Q.rw.items[id] = 1; } }
  rew('M5', 'sage_mantle'); rew('S5', 'wind_tunic'); rew('S4', 'night_hood'); rew('M2', 'warden_torque'); rew('S2', 'oak_staff');

  /* ---------- the base outfit: what each job wears under its gear (no stats) ---------- */
  ED.baseOutfit = {
    WAR: { tunic: '#a07040', pants: '#7a5230', shoes: '#4a3018', belt: '#5a3a1c' },
    WHM: { tunic: '#f4eedc', pants: '#e4dfcf', shoes: '#a89878', belt: '#c8b890' },
    BLM: { tunic: '#6a4a8a', pants: '#3a2a4a', shoes: '#2a1c34', belt: '#4a3466' },
    THF: { tunic: '#8a8a96', pants: '#4a4a54', shoes: '#33333c', belt: '#2a2a30', hood: '#6a6a76' },
    PLD: { tunic: '#6a8ad0', pants: '#4a5a7a', shoes: '#33405a', belt: '#4a5a8a' }
  };  /* ---------- who can wear what ---------- */
  ED.jobTag = function (it) { return it.jobs === ALL || !it.jobs ? 'All jobs' : it.jobs.replace(/ /g, '/'); };
  ED.reqTag = function (it) { return 'Lv ' + (it.lv || 1) + ' ' + (it.jobs === ALL || !it.jobs ? 'All jobs' : it.jobs.replace(/ /g, '/')); };
  ED.canWear = function (it, job, lv) { return !!it && (!it.jobs || it.jobs === ALL || it.jobs.split(' ').indexOf(job) >= 0) && lv >= (it.lv || 1); };
  G.canWear = function (id) { return ED.canWear(I[id], this.sv.main, this.main().lv); };

  /* ---------- stats from gear ---------- */
  G.setCounts = function (gear) { var n = {}; ED.slots.forEach(function (s) { var it = I[gear[s]]; if (it && it.set) n[it.set] = (n[it.set] || 0) + 1; }); return n; };
  G.gearSums = function (gear) {
    var self = this, g = { def: 0, atk: 0, dmg: 0, hp: 0, mp: 0, str: 0, dex: 0, vit: 0, agi: 0, int: 0, mnd: 0, acc: 0, eva: 0, mab: 0, cure: 0, haste: 0, enm: 0, refresh: 0 }, job = this.sv.main, lv = this.main().lv, wep = null, worn = {};
    ED.slots.forEach(function (s) { var it = I[gear[s]]; if (it && ED.canWear(it, job, lv)) { worn[s] = gear[s]; if (s === 'weapon') wep = it; for (var k in g) g[k] += (k === 'dmg' && s !== 'weapon') ? 0 : (it[k] || 0); } });
    var cnt = this.setCounts(worn); Object.keys(cnt).forEach(function (sid) { var S = ED.sets[sid]; if (!S || S.jobs.split(' ').indexOf(job) < 0) return; Object.keys(S.bonus).forEach(function (n) { if (cnt[sid] >= +n) for (var k in S.bonus[n]) g[k] += S.bonus[n][k]; }); });
    var rc = ED.raceOf(this); if (rc) for (var rk in rc.lean) g[rk] += rc.lean[rk]; /* race lean: a flat add, the same +2 net for every race */
    g.weapon = wep; return g;
  };
  /* everything the player screen and the combat math need, for any gear set (used for hover previews too) */
  G.calcStats = function (gear) {
    var sv = this.sv, mj = ED.jobs[sv.main], sj = ED.jobs[sv.sub], ml = this.main().lv, sl = this.subLv(), g = this.gearSums(gear), S = {}, w = g.weapon;
    ED.statKeys.slice(2).forEach(function (k) { S[k] = ED.jobStat(sv.main, k, ml) + g[k]; });
    S.hp = Math.round(lin(mj.hp, ml) + g.hp + g.vit * 3 + (sl ? lin(sj.hp, sl) * 0.25 : 0));
    S.mp = Math.round(lin(mj.mp, ml) + (sl ? lin(sj.mp, sl) * 0.5 : 0) + g.mp + (g.int + g.mnd) * 1.5);
    S.atkB = lin(mj.atk, ml) + (sl ? lin(sj.atk, sl) * 0.4 : 0) + g.atk + g.str * 0.5;
    S.defB = lin(mj.def, ml) + (sl ? lin(sj.def, sl) * 0.4 : 0) + g.def + g.vit * 0.5;
    S.dmg = w ? w.dmg : 1; S.baseDelay = w ? w.delay : 4; S.haste = Math.min(25, g.haste); S.delay = S.baseDelay * (1 - S.haste / 100);
    S.acc = Math.round(60 + ml * 3 + S.dex * 0.5 + g.acc); S.eva = Math.round(40 + ml * 2.5 + S.agi * 0.5 + g.eva);
    S.hitB = (g.acc + g.dex * 0.5) / 300; S.evaB = (g.eva + g.agi * 0.5) / 300;
    S.mabPct = g.mab + g.int * 0.5; S.mab = Math.round((12 + 3.5 * ml) * (1 + S.mabPct / 100)); S.curePct = g.cure + g.mnd * 0.5; S.cure = Math.round(S.curePct); S.enm = g.enm; S.refresh = g.refresh;
    S.attack = Math.round(S.atkB + S.dmg); S.defense = Math.round(S.defB); return S;
  };

  /* ---------- per-job gear, starter sets, old saves ---------- */
  function freshGear(job) { var o = {}; (ED.starterGear[job] || []).forEach(function (id) { o[I[id].slot] = id; }); return o; }
  var baseMigrate = C.Game.migrate;
  C.Game.migrate = function (sv) {
    var v0 = sv.v, fresh = sv.fresh, old = !v0 || v0 < 5, hadGear = sv.gear && Object.keys(sv.gear).length; sv = baseMigrate(sv);
    if (!old) { sv.v = v0; return sv; } /* a v5+ save is already migrated (the base step above resets v to 4) */
    sv.gearBy = sv.gearBy || {}; sv.starter = sv.starter || {}; sv.gearJob = sv.main;
    if (sv.gear.charm) { sv.gear.neck = sv.gear.neck || sv.gear.charm; delete sv.gear.charm; }
    var st = freshGear(sv.main); if (fresh || !hadGear) { sv.gear = st; } else { Object.keys(st).forEach(function (s) { if (!sv.gear[s]) sv.gear[s] = st[s]; }); }
    sv.starter[sv.main] = 1; sv.v = 5; return sv;
  };
  /* gear belongs to a job: switching main saves the old set and loads the new job's own */
  G.swapGear = function () {
    var sv = this.sv, was = sv.gearJob; sv.gearBy = sv.gearBy || {}; sv.starter = sv.starter || {};
    if (was) sv.gearBy[was] = sv.gear; sv.gear = sv.gearBy[sv.main] || {}; sv.gearJob = sv.main; this.fixGear();
    if (!sv.starter[sv.main]) { sv.starter[sv.main] = 1; var w = ED.startWeapon[sv.main]; if (w && this.addItem(w, 1)) { this.log('You receive a ' + I[w].n + ' for your new job.', 'loot'); if (!sv.gear.weapon) this.equip(w, true); } }
  };
  /* gear the current job cannot wear goes back to the bag */
  G.fixGear = function () {
    var self = this, gear = this.sv.gear, moved = [];
    ED.slots.forEach(function (s) { var id = gear[s]; if (id && !self.canWear(id)) { if (self.addItem(id, 1)) { delete gear[s]; moved.push(I[id].n); } } });
    if (moved.length) this.log('Your new job cannot wear ' + moved.join(', ') + '. It goes back in your bag.', 'sys');
  };
  /* ---------- equipping with job and level checks ---------- */
  var baseEquip = G.equip;
  G.equip = function (id, quiet) {
    var it = I[id]; if (!it || !it.slot) return false;
    if (!this.canWear(id)) { if (!quiet) this.log('You cannot equip ' + it.n + ' (' + ED.reqTag(it) + ').', 'sys'); return false; }
    return baseEquip.call(this, id, quiet);
  };
  /* buying gear puts it in the bag; the shop then asks "Equip now?" */
  G.cantBuy = function (id, price) {
    var it = I[id]; if (!it) return 'No such item';
    if (this.sv.embers < price) return 'Not enough Embers';
    if (it.learn && this.sv.known[it.learn]) return 'Already known';
    if (it.slot && (this.sv.gear[it.slot] === id || this.count(id) > 0)) return 'Already owned';
    if (it.slot && this.slotsUsed() >= ED.bagSize) return 'Bag is full';
    return '';
  };
  G.buy = function (id, price) {
    var why = this.cantBuy(id, price), it = I[id]; if (why) { this.log(why + '.', 'sys'); return false; }
    if (!this.addItem(id, 1)) { this.log('Your bag is full.', 'sys'); return false; }
    this.spend(price); this.log('You buy ' + it.n + ' for ' + price + ' Embers.', 'loot'); this.persist(); return true;
  };
  /* gear dropped by monsters: into the bag, auto-equipped only into an empty slot you can use */
  G.compare = function (id) { var it = I[id], cur = this.sv.gear[it.slot], a = this.calcStats(this.sv.gear), g2 = {}; for (var k in this.sv.gear) g2[k] = this.sv.gear[k]; g2[it.slot] = id; var b = this.calcStats(g2); return { a: a, b: b, cur: cur }; };
  /* what the sprite wears: one look per visible slot */
  G.lookSpec = function (gear, any, job) { var gr = gear || this.sv.gear, spec = {}, self = this; ['weapon', 'sub', 'head', 'body', 'legs', 'feet'].forEach(function (s) { var it = I[gr[s]]; spec[s] = it && it.look && (any || ED.canWear(it, self.sv.main, self.main().lv)) ? it.look : null; }); spec.base = job || this.sv.main; spec.ch = this.sv.ch ? { race: this.sv.ch.race, body: this.sv.ch.body, face: this.sv.ch.face, skin: this.sv.ch.skin, hair: this.sv.ch.hair, eyes: this.sv.ch.eyes } : null; return spec; };
  /* ---------- the starter set for old saves and a quick way for tests ---------- */
  G.giveStarter = function () { var st = freshGear(this.sv.main), gear = this.sv.gear; Object.keys(st).forEach(function (s) { if (!gear[s]) gear[s] = st[s]; }); this.recalc(false); };
})();
