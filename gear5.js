/* Emberfall Tales v5 - six gear tiers for every job, starter gear for the new jobs, tiered shops (goods, forge, magic, guild), gear drops.
   Generated from small tables. Loads after gear.js and combat5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, I = ED.items;
  var L = { sword: 'weapon/sword/longsword', dagger: 'weapon/sword/dagger', staff: 'weapon/magic/simple', plate: 'torso/armour/plate/male', plateLeg: 'legs/armour/plate/male', kettle: 'hat/helmet/kettle/adult', leather: 'torso/armour/leather/male', pants: 'legs/pants/male', boots: 'feet/boots/basic/male', hood: 'hat/cloth/hood/adult', robe: 'torso/clothes/robe/female', wiz: 'hat/magic/wizard/base/adult', shield: 'shield/crusader' };
  var TINT = ['#b8b8c0', '#c0c8d8', '#a8d8a0', '#a8c4ff', '#80d8d0', '#ff9a50']; /* tin, iron, bloomsteel, frostsilver, saltglass, emberheart */
  function put(id, n, slot, jobs, lv, price, st, look, ty) { var it = { n: n, slot: slot, jobs: jobs, lv: lv, price: price, look: look || null, set: null, ty: ty || 'Equipment' }; for (var k in st) it[k] = st[k]; I[id] = it; return id; }
  function lk(p, t) { return { p: p, c: null, t: t || null }; }

  /* starters for the new jobs */
  put('hunting_knife', 'Hunting Knife', 'weapon', 'RNG', 1, 90, { dmg: 6, delay: 2.4 }, lk(L.dagger));
  put('wrapped_fists', 'Wrapped Fists', 'weapon', 'BRL', 1, 60, { dmg: 6, delay: 2.4 }, null);
  put('road_lute', 'Road Lute', 'weapon', 'MIN', 1, 90, { dmg: 4, delay: 3.4 }, lk(L.staff, '#d88ab8'));
  ED.starterGear.PLD = ['bronze_sword', 'bronze_shield', 'leather_vest', 'leather_gloves', 'cloth_pants', 'leather_boots'];
  ED.starterGear.RNG = ['hunting_knife', 'short_bow', 'leather_vest', 'leather_gloves', 'cloth_pants', 'leather_boots'];
  ED.starterGear.BRL = ['wrapped_fists', 'leather_vest', 'leather_gloves', 'cloth_pants', 'leather_boots'];
  ED.starterGear.MIN = ['road_lute', 'cotton_robe', 'leather_boots'];
  ED.baseOutfit.RNG = { tunic: '#5a7a4a', pants: '#4a3a28', shoes: '#33281a', belt: '#3a4a2a', hood: '#4a6a3a' };
  ED.baseOutfit.BRL = { tunic: '#b06a30', pants: '#6a3a22', shoes: '#3a2416', belt: '#8a2a1a' };
  ED.baseOutfit.MIN = { tunic: '#b05a8a', pants: '#4a2a4a', shoes: '#2c1a2c', belt: '#e0b040' };

  /* ---------- six tiers ---------- */
  var T = ED.tiers, HV = 'WAR PLD', LT = 'THF RNG BRL', RB = 'WHM BLM MIN';
  var PIECES = { head: 0.5, body: 1, hands: 0.4, legs: 0.6, feet: 0.4 }, NAMES = { head: ['Helm', 'Cowl', 'Hat'], body: ['Plate', 'Jerkin', 'Robe'], hands: ['Gauntlets', 'Gloves', 'Cuffs'], legs: ['Greaves', 'Leggings', 'Trousers'], feet: ['Sabatons', 'Boots', 'Slippers'] };
  ED.gearIds = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] }; ED.gearBy = {};
  function reg(ti, slot, id) { ED.gearIds[ti].push(id); (ED.gearBy[ti + ':' + slot] = ED.gearBy[ti + ':' + slot] || []).push(id); }
  for (var ti = 1; ti < T.length; ti++) {
    (function (ti) {
      var tr = T[ti], Lv = tr.lv, nm = tr.n, tint = TINT[ti], dv = Math.round(Lv * 0.22) + 2, price = function (x) { return Math.round(Lv * Lv * 1.6 * x + 40); };
      /* weapons */
      var w = Math.round(8 + Lv * 0.8);
      reg(ti, 'weapon', put('t' + ti + '_sword', nm + ' Sword', 'weapon', HV, Lv, price(1.6), { dmg: w, delay: 3.2, str: 1 + ti, acc: ti * 2 }, lk(L.sword, tint)));
      reg(ti, 'weapon', put('t' + ti + '_dagger', nm + ' Dagger', 'weapon', 'THF', Lv, price(1.3), { dmg: Math.round(w * 0.6), delay: 2.0, dex: 1 + ti, haste: ti }, lk(L.dagger, tint)));
      reg(ti, 'weapon', put('t' + ti + '_knife', nm + ' Hunting Knife', 'weapon', 'RNG', Lv, price(1.3), { dmg: Math.round(w * 0.7), delay: 2.4, dex: 1 + ti, acc: ti * 2 }, lk(L.dagger, tint)));
      reg(ti, 'weapon', put('t' + ti + '_fists', nm + ' Knuckles', 'weapon', 'BRL', Lv, price(1.3), { dmg: Math.round(w * 0.7), delay: 2.4, str: 1 + ti, haste: ti }, null));
      reg(ti, 'weapon', put('t' + ti + '_staff', nm + ' Staff', 'weapon', 'WHM BLM', Lv, price(1.4), { dmg: Math.round(w * 0.5), delay: 3.6, int: 1 + ti, mnd: 1 + ti, mab: ti * 2 }, lk(L.staff, tint)));
      reg(ti, 'weapon', put('t' + ti + '_lute', nm + ' Lute', 'weapon', 'MIN', Lv, price(1.4), { dmg: Math.round(w * 0.45), delay: 3.4, mnd: 1 + ti, int: ti, cure: ti }, lk(L.staff, tint)));
      reg(ti, 'sub', put('t' + ti + '_shield', nm + ' Shield', 'sub', HV, Lv, price(0.9), { def: dv, enm: 2 + ti }, lk(L.shield, tint)));
      reg(ti, 'sub', put('t' + ti + '_orb', nm + ' Orb', 'sub', RB, Lv, price(0.9), { int: 1 + ti, mnd: 1 + ti, mp: 8 + ti * 8 }, null));
      /* armour for the three families */
      Object.keys(PIECES).forEach(function (sl) {
        var f = PIECES[sl], d = Math.max(1, Math.round(dv * f));
        var looks = { head: [L.kettle, L.hood, L.wiz], body: [L.plate, L.leather, L.robe], hands: [null, null, null], legs: [L.plateLeg, L.pants, L.pants], feet: [L.boots, L.boots, L.boots] };
        reg(ti, sl, put('t' + ti + '_hv_' + sl, nm + ' ' + NAMES[sl][0], sl, HV, Lv, price(f), { def: d + 1, vit: Math.ceil(ti * f), str: Math.ceil(ti * f * 0.7), hp: Math.round(ti * 6 * f) }, looks[sl][0] ? lk(looks[sl][0], tint) : null));
        reg(ti, sl, put('t' + ti + '_lt_' + sl, nm + ' ' + NAMES[sl][1], sl, LT, Lv, price(f), { def: d, dex: Math.ceil(ti * f), agi: Math.ceil(ti * f * 0.7), eva: Math.round(ti * 3 * f), acc: Math.round(ti * 2 * f) }, looks[sl][1] ? lk(looks[sl][1], tint) : null));
        reg(ti, sl, put('t' + ti + '_rb_' + sl, nm + ' ' + NAMES[sl][2], sl, RB, Lv, price(f), { def: Math.max(1, Math.round(d * 0.6)), int: Math.ceil(ti * f), mnd: Math.ceil(ti * f), mp: Math.round(ti * 7 * f), mab: Math.round(ti * f) }, looks[sl][2] ? lk(looks[sl][2], tint) : null));
      });
      reg(ti, 'neck', put('t' + ti + '_neck', nm + ' Charm', 'neck', 'ALL', Lv, price(0.8), { atk: ti * 3, hp: ti * 10 }, null));
      reg(ti, 'ring', put('t' + ti + '_ring', nm + ' Band', 'ring', 'ALL', Lv, price(0.8), { hp: ti * 8, mp: ti * 6, acc: ti * 2 }, null));
    })(ti);
  }
  ED.hiEther = put('hi_ether', 'Hi-Ether', null, null, 1, 240, {}, null, 'Item'); I.hi_ether = { n: 'Hi-Ether', use: true, mp: 150, d: 'Restores 150 MP.', price: 240 };
  delete I.hi_ether.slot;

  /* ---------- drops: every monster can drop the gear of its own level band ---------- */
  function tierOf(lv) { var t = 0; for (var i = 0; i < T.length; i++) if (lv >= T[i].lv - 2) t = i; return t; }
  function hs(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  Object.keys(ED.mons).forEach(function (k) {
    var m = ED.mons[k]; if (!m.lv || k === 'hare' || k === 'gnasher') return; var ti = tierOf((m.lv[0] + m.lv[1]) / 2); if (ti < 1) return;
    var pool = ED.gearIds[ti]; if (!pool.length) return; m.drops = m.drops || []; var h = hs(k);
    if (m.boss) { [0, 3, 7, 11].forEach(function (o) { m.drops.push([pool[(h + o) % pool.length], 0.5]); }); }
    else if (m.nm) { m.drops.push([pool[h % pool.length], 0.3], [pool[(h + 5) % pool.length], 0.2]); }
    else { m.drops.push([pool[h % pool.length], 0.02], [pool[(h + 9) % pool.length], 0.015]); }
  });

  /* ---------- tiered shops ---------- */
  function byLv(list, max) { return list.filter(function (k) { return ED.abil[k] ? ED.abil[k].lvl <= max : ED.ws[k] && ED.ws[k].lvl <= max; }); }
  ED.makeShop = function (id, kind, tier, def) {
    tier = Math.max(1, Math.min(5, tier || 1)); var hub = def && def.hub ? def.hub.name : 'the camp', base = ED.shops[kind] || ED.shops.goods, items = {}, maxLv = [0, 10, 20, 30, 40, 50][tier] + 2;
    if (kind === 'goods') { items.tonic = 25; items.ether = 60; items.hot_pie = 18; if (tier >= 3) items.hi_ether = 240; }
    else if (kind === 'forge') { for (var t = Math.max(1, tier - 1); t <= tier; t++) ED.gearIds[t].forEach(function (g) { items[g] = I[g].price; }); }
    else if (kind === 'magic') { Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.kind === 'spell' && ED.jobs[a.job] && a.lvl <= maxLv && I['scroll_' + k]) items['scroll_' + k] = ED.skillPrice(a.lvl); }); }
    else if (kind === 'guild') { Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.kind === 'ability' && ED.jobs[a.job] && a.lvl <= maxLv && I['manual_' + k]) items['manual_' + k] = ED.skillPrice(a.lvl); }); Object.keys(ED.ws).forEach(function (k) { if (ED.ws[k].lvl <= maxLv && I['manual_' + k]) items['manual_' + k] = ED.skillPrice(ED.ws[k].lvl); }); }
    ED.shops[id] = { n: (kind === 'forge' ? 'Forge of ' : kind === 'magic' ? 'Scribe of ' : kind === 'guild' ? 'Guild Hall of ' : 'Goods of ') + hub, greet: base.greet, items: items };
  };
  /* rebuild the hub shops that zones.js already made with the old fallback */
  Object.keys(ED.shops).forEach(function (id) { var m = /^(\w+)_(goods|magic|forge|guild)$/.exec(id); if (!m) return; var zd = ED.zoneDefs && ED.zoneDefs[m[1]]; if (zd && zd.hub) ED.makeShop(id, m[2], zd.hub.tier || 1, zd); });
})();
