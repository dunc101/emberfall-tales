/* One-time asset gatherer. Usage: node tools/build-assets.js <lpc-clone> <file-list.txt>
   Picks the LPC layers used by each character, copies them into assets/lpc/ and writes assets/manifest.js.
   Animations: walk (weapon sheathed), walkw (weapon out), slash, spellcast, hurt, and shoot (ranger). */
var fs = require('fs'), path = require('path'), cp = require('child_process');
var lpc = process.argv[2], list = new Set(fs.readFileSync(process.argv[3], 'utf8').split(/\r?\n/));
var ANIMS = ['walk', 'walkw', 'slash', 'spellcast', 'hurt'];
var staff = function (a) { return (a === 'slash' || a === 'shoot') ? [] : [[5, 'weapon/magic/simple/background/' + a + '/simple.png'], [60, 'weapon/magic/simple/foreground/' + a + '/simple.png']]; };
function big(name, dir) { return function (a) {
  if (a === 'slash') return [[5, 'weapon/' + dir + '/attack_slash/behind/' + name + '.png'], [60, 'weapon/' + dir + '/attack_slash/' + name + '.png']];
  if (a === 'walk' || a === 'hurt') return [[5, 'weapon/' + dir + '/universal_behind/' + a + '/' + name + '.png'], [60, 'weapon/' + dir + '/' + a + '/' + name + '.png']];
  return [];
}; }
function small(name, dir) { return function (a) {
  if (a === 'slash') return [[5, 'weapon/' + dir + '/behind/slash/' + name + '.png'], [60, 'weapon/' + dir + '/slash/' + name + '.png']];
  if (a === 'walk') return [[5, 'weapon/' + dir + '/behind/walk/' + name + '.png'], [60, 'weapon/' + dir + '/walk/' + name + '.png']];
  if (a === 'hurt') return [[60, 'weapon/' + dir + '/hurt/' + name + '.png']];
  return [];
}; }
function bow(a) {
  var B = 'weapon/ranged/bow/normal/';
  if (a === 'shoot' || a === 'hurt') return [[5, B + 'universal/background/' + a + '/normal.png'], [60, B + 'universal/foreground/' + a + '/normal.png']];
  if (a === 'walk') return [[5, B + 'walk/background/normal.png'], [60, B + 'walk/foreground/normal.png']];
  return [];
}
var base = function (S) { return [[10, 'body/bodies/' + S + '/{A}.png'], [11, 'head/heads/human/' + S + '/{A}.png'], [12, 'eyes/human/adult/default/{A}/brown.png']]; };
/* draw = frames of a sheet used to pull the weapon out (played forward) and put it away (backward); snd = draw/sheathe sound */
var BLADE = { a: 'slash', f0: 0, f1: 2 }, STAFF = { a: 'spellcast', f0: 0, f1: 3 };
var chars = {
  WAR: { atk: 'slash', draw: BLADE, snd: 'blade', shield: 1, layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [20, 'legs/armour/plate/male/{A}.png'], [30, 'torso/armour/plate/male/{A}.png'], [50, 'hat/helmet/kettle/adult/{A}.png']]), weapon: big('longsword', 'sword/longsword') },
  THF: { atk: 'slash', draw: BLADE, snd: 'blade', layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [20, 'legs/pants/male/{A}.png'], [30, 'torso/armour/leather/male/{A}.png'], [50, 'hat/cloth/hood/adult/{A}.png']]), weapon: small('dagger', 'sword/dagger') },
  WHM: { atk: 'spellcast', draw: STAFF, snd: 'staff', glow: '#fff0b0', layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [30, 'torso/clothes/robe/female/{A}/white.png'], [40, 'hair/plain/adult/{A}.png']]), weapon: staff },
  BLM: { atk: 'spellcast', draw: STAFF, snd: 'staff', glow: '#c8a0ff', layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [30, 'torso/clothes/robe/female/{A}/purple.png'], [50, 'hat/magic/wizard/base/adult/{A}/purple.png']]), weapon: staff },
  tank: { atk: 'slash', draw: BLADE, snd: 'blade', shield: 1, layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [20, 'legs/armour/plate/male/{A}.png'], [30, 'torso/armour/plate/male/{A}.png'], [50, 'hat/helmet/barbuta/male/{A}.png']]), weapon: big('mace', 'blunt/mace') },
  healer: { atk: 'spellcast', draw: STAFF, snd: 'staff', glow: '#fff0b0', layers: base('female').concat([[15, 'feet/boots/basic/thin/{A}.png'], [30, 'torso/clothes/robe/female/{A}/light_gray.png'], [40, 'hair/plain/adult/{A}.png']]), weapon: staff },
  mage: { atk: 'spellcast', draw: STAFF, snd: 'staff', glow: '#c8a0ff', layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [30, 'torso/clothes/robe/female/{A}/blue.png'], [50, 'hat/magic/wizard/base/adult/{A}/blue.png']]), weapon: staff },
  /* townsfolk: no weapons, stand and walk only */
  elder: { atk: null, anims: ['walk'], layers: base('male').concat([[15, 'feet/boots/basic/male/{A}.png'], [30, 'torso/clothes/robe/female/{A}/brown.png'], [40, 'hair/balding/adult/{A}.png']]), weapon: function () { return []; } },
  villager_f: { atk: null, anims: ['walk'], layers: base('female').concat([[15, 'feet/boots/basic/thin/{A}.png'], [30, 'torso/clothes/robe/female/{A}/forest_green.png'], [40, 'hair/plain/adult/{A}.png']]), weapon: function () { return []; } },
  ranger: { atk: 'shoot', draw: { a: 'shoot', f0: 0, f1: 7 }, snd: 'bow', carry: 1, stance: { a: 'shoot', f: 3 }, anims: ['walk', 'walkw', 'hurt', 'shoot'], layers: base('female').concat([[15, 'feet/boots/basic/thin/{A}.png'], [20, 'legs/pants/thin/{A}.png'], [30, 'torso/armour/leather/female/{A}.png'], [40, 'hair/plain/adult/{A}.png']]), weapon: bow }
};
var man = {}, need = new Set(), miss = [];
Object.keys(chars).forEach(function (k) {
  var c = chars[k]; man[k] = { atk: c.atk, stance: c.stance || null, draw: c.draw, snd: c.snd, glow: c.glow || null };
  (c.anims || ANIMS).forEach(function (a) {
    var ra = a === 'walkw' ? 'walk' : a;
    var ls = c.layers.map(function (l) { return [l[0], l[1].replace(/\{A\}/g, ra)]; });
    if (a !== 'walk' || c.carry) ls = ls.concat(c.weapon(ra));
    if (c.shield && a !== 'walk') ls = ls.concat([[4, 'shield/crusader/bg/' + ra + '/crusader.png'], [61, 'shield/crusader/fg/male/' + ra + '/crusader.png']]);
    var out = [];
    ls.forEach(function (l) { var p = 'spritesheets/' + l[1]; if (list.has(p)) { out.push([l[0], l[1]]); need.add(p); } else miss.push(k + ' ' + a + ' ' + l[1]); });
    out.sort(function (x, y) { return x[0] - y[0]; }); man[k][a] = out;
  });
});
fs.writeFileSync('need.txt', Array.from(need).join('\n'));
cp.execFileSync('git', ['-C', lpc, 'checkout', 'HEAD', '--pathspec-from-file=' + path.resolve('need.txt')], { stdio: 'inherit' });
need.forEach(function (p) { var d = path.join('assets/lpc', p.replace('spritesheets/', '')); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(lpc, p), d); });
fs.writeFileSync('assets/manifest.js', 'var LPC_CHARS = ' + JSON.stringify(man) + ';\n');
fs.unlinkSync('need.txt');
console.log('files', need.size, 'missing', miss.length); miss.forEach(function (m) { console.log(' - ' + m); });
