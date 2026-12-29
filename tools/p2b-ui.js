/* v4 phase 2b UI: inventory window, equipment, sell tab, gathering, job panel, party tag */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('game.js', function (s) {
  /* replace the old menu item list with the inventory window */
  var a = s.indexOf("  var invSig = '';"), b = s.indexOf("  function updatePanels() {");
  if (a < 0 || b < 0) console.log('NO INV BLOCK');
  s = s.slice(0, a) +
"  /* ---------- inventory window: bag grid, key items, equipment ---------- */\n" +
"  var invSig = '', invTab = 'items', invSel = null;\n" +
"  function invOpen() { return $('w-inv').style.display !== 'none'; }\n" +
"  function toggleInv(show) { var on = show === undefined ? !invOpen() : show; $('w-inv').style.display = on ? 'block' : 'none'; invSig = ''; if (on) renderInv(); else hideTip(); }\n" +
"  function ico(id, it) { return '<img src=\"' + SP.icon(id, it) + '\">'; }\n" +
"  function renderInv() {\n" +
"    var sig = JSON.stringify([g.sv.inv, g.sv.keys, g.sv.gear, invTab, invSel, g.main().lv, g.p.mhp, g.p.atk | 0, g.p.def | 0]); if (sig === invSig) return; invSig = sig;\n" +
"    var ids = invTab === 'keys' ? Object.keys(g.sv.keys).filter(function (k) { return g.sv.keys[k] > 0 && ED.items[k]; }) : g.invIds(), out = '', i;\n" +
"    for (i = 0; i < ED.bagSize; i++) { var id = ids[i]; if (id && invTab === 'items' || id && invTab === 'keys') { var n = g.count(id); out += '<div class=\"cell' + (id === invSel ? ' sel' : '') + '\" data-id=\"' + id + '\">' + ico(id, ED.items[id]) + '<i>' + (n > 1 ? n : '') + '</i></div>'; } else out += '<div class=\"cell\"></div>'; }\n" +
"    $('invgrid').innerHTML = out; $('invcap').textContent = 'Bag ' + g.slotsUsed() + '/' + ED.bagSize; $('tab-items').className = invTab === 'items' ? 'on' : ''; $('tab-keys').className = invTab === 'keys' ? 'on' : '';\n" +
"    var d = '', it = invSel && ED.items[invSel];\n" +
"    if (it && g.count(invSel) > 0) { var btns = ''; if (it.slot) btns += '<button data-act=\"equip\">Equip</button>'; else if (it.use || it.learn || it.keyUse) btns += '<button data-act=\"use\">' + (it.learn ? 'Read' : 'Use') + '</button>'; if (!it.key) btns += '<button data-act=\"drop\">Drop</button>'; d = '<b>' + it.n + '</b> <span class=\"sub\">' + it.ty + '</span><div class=\"sub\">' + (it.d || (it.learn ? 'Read it to learn ' + (ED.abil[it.learn] || ED.ws[it.learn]).n + '.' : it.slot ? 'Equipment.' : '')) + '</div><div class=\"sub\">' + (it.key ? 'Key item: cannot be dropped or sold.' : 'Sells for ' + it.sell + ' Embers.') + '</div><div class=\"btns\">' + btns + '</div>'; }\n" +
"    else d = '<span class=\"sub\">' + (invTab === 'keys' ? 'Key items are quest items. They cannot be dropped or sold.' : 'Click an item. Double-click to use or equip it.') + '</span>';\n" +
"    $('invdetail').innerHTML = d; var eq = '';\n" +
"    ED.slots.forEach(function (sl) { var e = g.sv.gear[sl]; eq += '<div class=\"eqrow\" data-slot=\"' + sl + '\"' + (e ? ' data-id=\"' + e + '\"' : '') + '><span class=\"sl\">' + ED.slotNames[sl] + '</span>' + (e ? ico(e, ED.items[e]) + '<span>' + ED.items[e].n + '</span>' : '<span class=\"sub\">-</span>') + '</div>'; });\n" +
"    $('equip').innerHTML = eq; $('equipstats').textContent = 'HP ' + g.p.mhp + '  MP ' + g.p.mmp + '  Attack ' + Math.round(g.p.atk + g.p.wdmg) + '  Defense ' + Math.round(g.p.def);\n" +
"  }\n" +
"  function invDo(act) {\n" +
"    var id = invSel; if (!id) return; if (act === 'equip') g.equip(id); else if (act === 'use') { g.useItem(id); sig = ''; skSig = ''; } else if (act === 'drop') { g.dropItem(id); invSel = null; }\n" +
"    invSig = ''; sig = ''; renderInv();\n" +
"  }\n" +
"  $('invgrid').addEventListener('click', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (c && c.dataset.id) { invSel = c.dataset.id; invSig = ''; renderInv(); Snd.play('click'); } });\n" +
"  $('invgrid').addEventListener('dblclick', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (c && c.dataset.id) { invSel = c.dataset.id; var it = ED.items[invSel]; invDo(it.slot ? 'equip' : 'use'); } });\n" +
"  $('invgrid').addEventListener('mousemove', function (e) { var c = e.target.closest ? e.target.closest('.cell') : null; if (!c || !c.dataset.id) hideTip(); else showTip('inv:' + c.dataset.id, function () { return itemTip(c.dataset.id); }, e); });\n" +
"  $('invgrid').addEventListener('mouseleave', hideTip);\n" +
"  $('invdetail').addEventListener('click', function (e) { var a = e.target.dataset && e.target.dataset.act; if (a) invDo(a); });\n" +
"  $('equip').addEventListener('click', function (e) { var r = e.target.closest ? e.target.closest('.eqrow') : null; if (r && r.dataset.id) { g.unequip(r.dataset.slot); invSig = ''; renderInv(); } });\n" +
"  $('equip').addEventListener('mousemove', function (e) { var r = e.target.closest ? e.target.closest('.eqrow') : null; if (!r || !r.dataset.id) hideTip(); else showTip('eq:' + r.dataset.id, function () { return itemTip(r.dataset.id); }, e); });\n" +
"  $('equip').addEventListener('mouseleave', hideTip);\n" +
"  $('tab-items').onclick = function () { invTab = 'items'; invSig = ''; renderInv(); }; $('tab-keys').onclick = function () { invTab = 'keys'; invSig = ''; renderInv(); };\n" +
"  $('invsort').onclick = function () { g.sortBag(); invSig = ''; renderInv(); }; $('invclose').onclick = function () { toggleInv(false); }; $('invbtn').onclick = function () { toggleInv(); };\n" +
"  /* gathering: glowing spots, press E or click */\n" +
"  function gatherNow() { var sp = g.gatherNear(); if (sp) { g.gather(sp); Snd.play('learn'); } }\n\n" + s.slice(b);
  s = must(s, "if (menuOpen()) { renderSkillList(); renderInv(); }", "if (menuOpen()) renderSkillList(); if (invOpen()) renderInv();");
  s = must(s, "    else if (k === 'c') toggleMenu();", "    else if (k === 'c') toggleMenu();\n    else if (k === 'i') toggleInv();\n    else if (k === 'e') gatherNow();");
  s = must(s, "else if (k === 'escape') { if (menuOpen()) toggleMenu(false);", "else if (k === 'escape') { if (invOpen()) toggleInv(false); else if (menuOpen()) toggleMenu(false);");
  /* item tooltip: type, description, sell value */
  var i = s.indexOf("  function itemTip(id) {"), j = s.indexOf("  function openShop(id) {");
  s = s.slice(0, i) +
"  function itemTip(id) {\n" +
"    var it = ED.items[id], sell = row('Sell value', it.key ? 'Cannot be sold' : it.sell + ' Embers');\n" +
"    if (it.learn) return skillTip(ED.abil[it.learn] ? 'abil' : 'ws', it.learn) + sell;\n" +
"    var lines = ['dmg', 'def', 'atk', 'hp', 'mp'].filter(function (k) { return it[k] && it.slot; }).map(function (k) { return row({ dmg: 'Weapon damage', def: 'Defense', atk: 'Attack', hp: 'Max HP', mp: 'Max MP' }[k], '+' + it[k]); }).join('');\n" +
"    return '<div class=\"tt-h\"><b>' + it.n + '</b><span>' + (it.slot ? ED.slotNames[it.slot] : it.ty) + '</span></div><div class=\"tt-b\">' + (it.d || (it.slot ? 'Equip it to raise your stats.' : '')) + '</div>' + lines + sell;\n" +
"  }\n" + s.slice(j);
  /* shop: buy / sell tabs */
  s = must(s, "  var talk = null, pendingTalk = null, shopId = null;", "  var talk = null, pendingTalk = null, shopId = null, shopTab = 'buy';");
  s = must(s, "function openShop(id) { shopId = id;", "function openShop(id) { shopId = id; shopTab = 'buy';");
  s = must(s, "    $('shopname').textContent = sh.n; $('shophead').innerHTML = 'Your Embers: ' + COIN + g.sv.embers;\n", "    $('shopname').textContent = sh.n; $('shophead').innerHTML = '<button data-tab=\"buy\"' + (shopTab === 'buy' ? ' class=\"tabon\"' : '') + '>Buy</button> <button data-tab=\"sell\"' + (shopTab === 'sell' ? ' class=\"tabon\"' : '') + '>Sell</button> &nbsp; Your Embers: ' + COIN + g.sv.embers;\n    if (shopTab === 'sell') { g.invIds().forEach(function (id) { var it = ED.items[id], n = g.count(id); out += '<div class=\"shoprow\" data-id=\"' + id + '\"><span>' + ico(id, it).replace('<img', '<img style=\"width:20px;height:20px;vertical-align:middle;image-rendering:pixelated\"') + ' ' + it.n + ' x' + n + '</span><span class=\"sp\">' + COIN + it.sell + '</span><button data-sell=\"' + id + '\">Sell 1</button></div>'; }); $('shoplist').innerHTML = out || '<div class=\"sub\">Nothing to sell.</div>'; return; }\n");
  s = must(s, "$('shoplist').addEventListener('click', function (e) { var id = e.target.dataset && e.target.dataset.id;", "$('shophead').addEventListener('click', function (e) { var t = e.target.dataset && e.target.dataset.tab; if (t) { shopTab = t; renderShop(); } });\n  $('shoplist').addEventListener('click', function (e) { var sid = e.target.dataset && e.target.dataset.sell; if (sid) { g.sellItem(sid, 1); Snd.play('click'); renderShop(); invSig = ''; return; } var id = e.target.dataset && e.target.dataset.id;");
  /* job panel / party tag / selects */
  s = must(s, "var sp = e.isPlayer ? ED.jobs[g.sv.main].n.split(' ').map(function (w) { return w[0]; }).join('') + g.main().lv + '/' + g.sv.sub + g.subLv() : (e.job || '') + ' ' + e.lvl;", "var sp = e.isPlayer ? g.sv.main + g.main().lv + '/' + g.sv.sub + g.subLv() : (e.job || '') + ' ' + e.lvl;");
  s = must(s, "$('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); };", "$('jobbtn').onclick = function () { g.changeJob($('mainsel').value, $('subsel').value); $('mainsel').value = g.sv.main; $('subsel').value = g.sv.sub; sig = ''; skSig = ''; invSig = ''; };");
  s = must(s, "var j = g.sv.jobs; $('joblv').textContent = Object.keys(j).map(function (k) { return ED.jobs[k].n + ' ' + j[k].lv + (j[k].lv < ED.maxLv ? ' (' + j[k].xp + '/' + ED.xpNeed(j[k].lv) + ')' : ' MAX'); }).join(' | ');", "var j = g.sv.jobs; if (menuOpen()) $('joblv').innerHTML = Object.keys(j).map(function (k) { return '<div class=\"tt-l\"><span>' + (k === g.sv.main ? '&#9654; ' : k === g.sv.sub ? '&#9655; ' : '') + ED.jobs[k].n + (k === g.sv.main ? ' (main)' : k === g.sv.sub ? ' (sub, Lv ' + g.subLv() + ' now)' : '') + '</span><b>Lv ' + j[k].lv + (j[k].lv < ED.maxLv ? ' &nbsp; XP ' + j[k].xp + '/' + ED.xpNeed(j[k].lv) : ' MAX') + '</b></div>'; }).join('');");
  s = must(s, "' | Tonics: ' + g.sv.tonics + ' | Orrath defeated: ' + g.sv.bossKills;", "' | Tonics: ' + g.count('tonic') + ' | Orrath defeated: ' + g.sv.bossKills;");
  /* gather hint on the HUD */
  s = must(s, "    ox.shadowBlur = 0; ox.textAlign = 'left';\n    ox.textAlign = 'center';", "    ox.shadowBlur = 0; ox.textAlign = 'left';\n    ox.textAlign = 'center';");
  s = must(s, "    (g.Z.buildings || []).forEach(function (b) {", "    var gsp = g.gatherNear(); if (gsp) { ox.font = 'bold 14px sans-serif'; ox.fillStyle = '#fff0a0'; ox.strokeStyle = '#000'; ox.lineWidth = 4; var gt = 'Press E: gather ' + (gsp.label || ED.items[gsp.item].n); ox.strokeText(gt, VW / 2, VH - 190); ox.fillText(gt, VW / 2, VH - 190); ox.font = '11px sans-serif'; }\n    (g.Z.buildings || []).forEach(function (b) {");
  s = must(s, "    if (h.npc) { goTalk(h.npc); return; }", "    if (h.npc) { goTalk(h.npc); return; }\n    if (h.gather) { g.p.dest = { x: h.gather.x, y: h.gather.y + 8 }; return; }");
  return s;
});

ed('render2d.js', function (s) {
  s = must(s, "    if (nb) return { npc: nb };\n", "    if (nb) return { npc: nb };\n    var gb = null; (g.Z.gather || []).forEach(function (sp) { if (g.gatherSpotReady(sp) && Math.hypot(wx - sp.x, wy - sp.y) < 18) gb = sp; }); if (gb) return { gather: gb };\n");
  s = must(s, "    drawLines(Z, cx, cy);\n", "    drawLines(Z, cx, cy);\n    (Z.gather || []).forEach(function (sp) { if (!g.gatherSpotReady(sp)) return; var gx = sp.x - cx, gy = sp.y - cy; if (gx < -20 || gy < -20 || gx > W + 20 || gy > H + 20) return; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(g.t * 4 + sp.x); disc(gx, gy - 4, 10, 5, '#fff0a0'); ctx.globalAlpha = 1; disc(gx, gy - 3, 4, 2, '#ffe060'); if (!frozen && rnd() < 0.12) P({ x: sp.x + (rnd() - 0.5) * 16, y: sp.y, z: 4, vz: 22, gz: -8, life: 0.9, col: '#fff0a0', s: 2, sh: 'star' }); });\n");
  return s;
});
ed('style.css', function (s) { return s + "#shophead button.tabon { background: rgba(110, 130, 220, .9); }\n"; });
console.log('phase 2b ui patched');
