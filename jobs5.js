/* Emberfall Tales v5 - eight jobs, abilities and spells to level 50, weapon skills. Data only (combat5.js runs it). Loads after data5.js, before core.js. */
(function () {
  var ED = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./data.js') : window.ED;
  var J = ED.jobs;
  /* ---------- the four new player jobs. Paladin and Ranger were Trust-only; Brawler and Minstrel are new ---------- */
  J.PLD = { n: 'Paladin', hp: [55, 20], mp: [10, 4.5], atk: [3, 1.3], def: [3, 1.2], wep: { n: 'Bronze Sword', dmg: 8, delay: 3.2 }, ws: ['bash', 'radiant', 'dawnbreak', 'sunspire', 'bulwarkstrike'], col: '#6a8ad0' };
  J.RNG = { n: 'Ranger', hp: [48, 15], mp: [0, 0], atk: [3, 1.5], def: [1, 0.6], wep: { n: 'Hunting Knife', dmg: 6, delay: 2.4 }, ws: ['pierce', 'snapshot', 'sunder', 'windwalk', 'skyfall'], col: '#5aa05a' };
  J.BRL = { n: 'Brawler', hp: [58, 19], mp: [0, 0], atk: [4, 1.6], def: [2, 0.8], wep: { n: 'Wrapped Fists', dmg: 6, delay: 2.4 }, ws: ['knuckle', 'heelkick', 'tigerrush', 'quakefist', 'emberfist'], col: '#d08a3a' };
  J.MIN = { n: 'Minstrel', hp: [42, 12], mp: [30, 8], atk: [2, 0.8], def: [1, 0.5], wep: { n: 'Road Lute', dmg: 4, delay: 3.4 }, ws: ['twang', 'discord', 'reprise', 'crescendo', 'lastnote'], col: '#d05a9a' };
  /* the four story jobs are won in quests; the first four are open from the start */
  ED.jobUnlock = { PLD: 'Win it from Captain Hale (Ch. 2)', RNG: 'Win it from Wren in the Whisperwood (Ch. 3)', BRL: 'Win it at the Brawlers Ring, Brindle Downs', MIN: 'Win it from Bram Tidewhistle in Gullhaven' };
  if (ED.jobList) ['PLD', 'RNG', 'BRL', 'MIN'].forEach(function (j) { if (ED.jobList.indexOf(j) < 0) ED.jobList.push(j); }); /* node loads this after core.js */
  ED.jobOpen = function (j) { return !ED.jobUnlock[j]; };

  /* ---------- weapon skills: id: name, level, skillchain property, damage mod ---------- */
  var WS = {
    /* old jobs get three more each (the first ones already exist in data.js) */
    hew: ['Hearth Hew', 14, 'gale', 1.9], rend: ['Rend Asunder', 26, 'stone', 2.3], ashen: ['Ashen Verdict', 40, 'ember', 2.8],
    gut: ['Gutline', 14, 'frost', 1.8], cinder: ['Cinderline', 26, 'ember', 2.2], nightfall: ['Nightfall', 40, 'frost', 2.7],
    hallow: ['Hallowed Rap', 14, 'stone', 1.6], dawnstaff: ['Dawn Staff', 28, 'gale', 2.0], sunward: ['Sunward Strike', 42, 'ember', 2.5],
    cinderbolt: ['Cinder Bolt', 14, 'ember', 1.6], rimestrike: ['Rime Strike', 28, 'frost', 2.0], starfall: ['Starfall Rap', 42, 'gale', 2.5],
    radiant: ['Radiant Cut', 10, 'ember', 1.6], dawnbreak: ['Dawnbreak', 22, 'gale', 2.1], sunspire: ['Sunspire', 34, 'stone', 2.5], bulwarkstrike: ['Bulwark Strike', 46, 'stone', 3.0],
    snapshot: ['Snapshot', 8, 'gale', 1.6], sunder: ['Sunder Shot', 20, 'stone', 2.0], windwalk: ['Windwalker', 32, 'gale', 2.4], skyfall: ['Skyfall Volley', 44, 'frost', 2.9],
    knuckle: ['Knuckle Rush', 1, 'ember', 1.3], heelkick: ['Heel Kick', 8, 'gale', 1.7], tigerrush: ['Tiger Rush', 20, 'stone', 2.2], quakefist: ['Quake Fist', 32, 'stone', 2.6], emberfist: ['Ember Fist', 44, 'ember', 3.1],
    twang: ['Sour Twang', 1, 'gale', 1.2], discord: ['Discord', 10, 'frost', 1.6], reprise: ['Reprise', 22, 'ember', 2.0], crescendo: ['Crescendo', 34, 'gale', 2.4], lastnote: ['Last Note', 46, 'frost', 2.9]
  };
  Object.keys(WS).forEach(function (k) { ED.ws[k] = { n: WS[k][0], lvl: WS[k][1], prop: WS[k][2], mod: WS[k][3] }; });
  J.WAR.ws.push('hew', 'rend', 'ashen'); J.THF.ws.push('gut', 'cinder', 'nightfall'); J.WHM.ws.push('hallow', 'dawnstaff', 'sunward'); J.BLM.ws.push('cinderbolt', 'rimestrike', 'starfall');

  /* ---------- abilities and spells ----------
     id: [name, job, level, kind, cooldown s, mp, cast s, target, effects, description]
     effects (run by combat5.js): dmg {m, el, aoe} magic damage; pdmg {m, aoe} weapon damage; heal {v:[base,per level], party, pct}; buff {s, p, d, to: self|party};
     debuff {s, p, d, aoe}; dot {m, d, el}; stun {d}; sleep {d, aoe}; hate {v}; drain {m}; mpdrain {v}; mp {v}; cleanse; focus {n}; finisher {m, per}; song {mods, d}. */
  var A = {
    /* Warrior */
    bloodrush: ['Bloodrush', 'WAR', 8, 'ability', 90, 0, 0, 'self', [{ k: 'buff', s: 'atk', p: 25, d: 30 }], '+25% attack for 30s.'],
    wardingroar: ['Warding Roar', 'WAR', 14, 'ability', 120, 0, 0, 'self', [{ k: 'buff', s: 'def', p: 20, d: 60, to: 'party' }, { k: 'hate', v: 60 }], 'The party takes less damage for 60s. Adds enmity.'],
    shatterguard: ['Shatter Guard', 'WAR', 18, 'ability', 45, 0, 0, 'enemy', [{ k: 'pdmg', m: 2.0 }, { k: 'debuff', s: 'def', p: 20, d: 20 }], 'A heavy chop that lowers defense.'],
    secondwind: ['Second Wind', 'WAR', 26, 'ability', 180, 0, 0, 'self', [{ k: 'heal', pct: 35 }], 'Recover 35% of your HP.'],
    titanblow: ['Titan Blow', 'WAR', 34, 'ability', 90, 0, 0, 'enemy', [{ k: 'pdmg', m: 3.0 }, { k: 'stun', d: 3 }], 'A crushing blow that stuns.'],
    laststand: ['Last Stand', 'WAR', 44, 'ability', 240, 0, 0, 'self', [{ k: 'buff', s: 'dr', p: 40, d: 20 }, { k: 'buff', s: 'atk', p: 30, d: 20 }], 'Take 40% less damage and hit 30% harder for 20s.'],
    /* Paladin */
    vow: ['Guardian\'s Vow', 'PLD', 8, 'ability', 120, 0, 0, 'self', [{ k: 'buff', s: 'dr', p: 10, d: 60, to: 'party' }], 'The party takes 10% less damage for 60s.'],
    holylight: ['Holy Light', 'PLD', 6, 'spell', 4, 10, 1.8, 'ally', [{ k: 'heal', v: [25, 7] }], 'A small heal.'],
    radiantblade: ['Radiant Blade', 'PLD', 12, 'ability', 25, 6, 0, 'enemy', [{ k: 'pdmg', m: 1.8, el: 'light' }, { k: 'hate', v: 40 }], 'Light-edged strike. Adds enmity.'],
    rampart: ['Rampart', 'PLD', 18, 'ability', 120, 0, 0, 'self', [{ k: 'buff', s: 'dr', p: 35, d: 15 }], 'Take 35% less damage for 15s.'],
    bulwark: ['Bulwark', 'PLD', 26, 'ability', 150, 10, 0, 'self', [{ k: 'buff', s: 'dr', p: 20, d: 20, to: 'party' }, { k: 'hate', v: 80 }], 'The party takes 20% less damage for 20s.'],
    layonembers: ['Lay on Embers', 'PLD', 30, 'spell', 6, 30, 2.2, 'ally', [{ k: 'heal', v: [80, 11] }], 'A strong heal.'],
    judgement: ['Judgement', 'PLD', 38, 'ability', 60, 20, 0, 'enemy', [{ k: 'dmg', m: 3.4, el: 'light' }, { k: 'stun', d: 3 }], 'Light damage and a stun.'],
    aegisdawn: ['Aegis of Dawn', 'PLD', 46, 'ability', 300, 40, 0, 'self', [{ k: 'buff', s: 'dr', p: 30, d: 15, to: 'party' }, { k: 'buff', s: 'regen', p: 3, d: 15, to: 'party' }], 'The party takes 30% less damage and heals for 15s.'],
    /* Ranger */
    steadyaim: ['Steady Aim', 'RNG', 1, 'ability', 45, 0, 0, 'self', [{ k: 'buff', s: 'atk', p: 15, d: 30 }], '+15% attack for 30s.'],
    barrage: ['Barrage', 'RNG', 6, 'ability', 20, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.8 }], 'A fast flurry of shots.'],
    huntersmark: ['Hunter\'s Mark', 'RNG', 10, 'ability', 40, 0, 0, 'enemy', [{ k: 'debuff', s: 'def', p: 20, d: 30 }], 'The target takes more damage for 30s.'],
    volley: ['Volley', 'RNG', 16, 'ability', 35, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.3, aoe: 200 }], 'Hits every enemy near the target.'],
    sureshot: ['Sure Shot', 'RNG', 24, 'ability', 60, 0, 0, 'enemy', [{ k: 'pdmg', m: 3.0 }], 'One heavy shot.'],
    poisonarrow: ['Poison Arrow', 'RNG', 30, 'ability', 50, 0, 0, 'enemy', [{ k: 'dot', m: 0.5, d: 18 }], 'Poison: damage over 18s.'],
    eagleeye: ['Eagle Eye', 'RNG', 36, 'ability', 120, 0, 0, 'self', [{ k: 'buff', s: 'atk', p: 30, d: 30 }], '+30% attack for 30s.'],
    rainember: ['Rain of Embers', 'RNG', 44, 'ability', 90, 0, 0, 'enemy', [{ k: 'pdmg', m: 2.4, aoe: 260 }], 'A burning rain over the target.'],
    /* Thief */
    backstab: ['Backstab', 'THF', 6, 'ability', 25, 0, 0, 'enemy', [{ k: 'pdmg', m: 2.0 }, { k: 'hate', v: 30 }], 'A vicious stab.'],
    trickattack: ['Trick Attack', 'THF', 12, 'ability', 40, 0, 0, 'enemy', [{ k: 'pdmg', m: 2.6 }, { k: 'hate', v: 120 }], 'Hits hard and throws enmity.'],
    vanish: ['Vanish', 'THF', 18, 'ability', 90, 0, 0, 'enemy', [{ k: 'hate', v: -600 }], 'Slip out of mind: lose most enmity.'],
    poisonedge: ['Poison Edge', 'THF', 24, 'ability', 50, 0, 0, 'enemy', [{ k: 'dot', m: 0.55, d: 18 }], 'Poison: damage over 18s.'],
    mug: ['Mug', 'THF', 30, 'ability', 60, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.6 }, { k: 'embers', v: 0.6 }], 'A strike that also lifts some Embers.'],
    assassinate: ['Assassinate', 'THF', 38, 'ability', 90, 0, 0, 'enemy', [{ k: 'pdmg', m: 4.2 }, { k: 'hate', v: 200 }], 'A finishing strike.'],
    smokebomb: ['Smoke Bomb', 'THF', 44, 'ability', 120, 0, 0, 'enemy', [{ k: 'debuff', s: 'atk', p: 30, d: 15, aoe: 240 }], 'Enemies nearby hit 30% weaker for 15s.'],
    /* White Mage */
    stoneward: ['Stoneward', 'WHM', 10, 'spell', 10, 16, 1.8, 'party', [{ k: 'buff', s: 'dr', p: 12, d: 180, to: 'party' }], 'The party takes 12% less damage for 3 min.'],
    hearthglow: ['Hearthglow', 'WHM', 16, 'spell', 15, 20, 1.8, 'party', [{ k: 'buff', s: 'regen', p: 2, d: 45, to: 'party' }], 'The party slowly heals for 45s.'],
    smite2: ['Smite II', 'WHM', 18, 'spell', 5, 16, 2.0, 'enemy', [{ k: 'dmg', m: 1.7, el: 'light' }], 'Stronger light damage.'],
    cleanse: ['Cleanse', 'WHM', 20, 'spell', 8, 14, 1.2, 'party', [{ k: 'cleanse' }], 'Removes poison and weakness from the party.'],
    cure4: ['Cure IV', 'WHM', 24, 'spell', 6, 60, 2.6, 'ally', [{ k: 'heal', v: [210, 24] }], 'A great heal.'],
    clearmind: ['Clearmind', 'WHM', 28, 'spell', 30, 24, 2.0, 'party', [{ k: 'buff', s: 'refresh', p: 2, d: 60, to: 'party' }], 'The party slowly regains MP for 60s.'],
    smite3: ['Smite III', 'WHM', 32, 'spell', 6, 34, 2.4, 'enemy', [{ k: 'dmg', m: 2.8, el: 'light' }], 'Heavy light damage.'],
    cure5: ['Cure V', 'WHM', 36, 'spell', 8, 100, 3.0, 'ally', [{ k: 'heal', v: [400, 30] }], 'The greatest heal.'],
    radiance: ['Radiance', 'WHM', 42, 'spell', 10, 60, 2.8, 'enemy', [{ k: 'dmg', m: 2.2, el: 'light', aoe: 240 }], 'Light damage to every enemy near the target.'],
    divineveil: ['Divine Veil', 'WHM', 46, 'spell', 300, 80, 2.0, 'party', [{ k: 'buff', s: 'dr', p: 30, d: 12, to: 'party' }, { k: 'heal', v: [150, 10], party: 1 }], 'The party heals and takes 30% less damage for 12s.'],
    /* Black Mage */
    blizzard2: ['Blizzard II', 'BLM', 14, 'spell', 6, 18, 2.4, 'enemy', [{ k: 'dmg', m: 1.85, el: 'blizzard' }], 'A strong ice spell.'],
    stone2: ['Stone II', 'BLM', 16, 'spell', 6, 18, 2.4, 'enemy', [{ k: 'dmg', m: 1.95, el: 'stone' }], 'A strong earth spell.'],
    gale2: ['Gale II', 'BLM', 18, 'spell', 6, 18, 2.4, 'enemy', [{ k: 'dmg', m: 1.9, el: 'gale' }], 'A strong wind spell.'],
    thunder2: ['Thunder II', 'BLM', 20, 'spell', 6, 22, 2.4, 'enemy', [{ k: 'dmg', m: 2.1, el: 'thunder' }], 'A strong lightning spell.'],
    drain: ['Drain', 'BLM', 22, 'spell', 20, 20, 2.0, 'enemy', [{ k: 'drain', m: 1.6 }], 'Steal HP.'],
    fire3: ['Fire III', 'BLM', 24, 'spell', 8, 40, 2.8, 'enemy', [{ k: 'dmg', m: 3.3, el: 'fire' }], 'A great fireball.'],
    blizzard3: ['Blizzard III', 'BLM', 26, 'spell', 8, 38, 2.8, 'enemy', [{ k: 'dmg', m: 3.2, el: 'blizzard' }], 'A great ice spell.'],
    stone3: ['Stone III', 'BLM', 28, 'spell', 8, 38, 2.8, 'enemy', [{ k: 'dmg', m: 3.3, el: 'stone' }], 'A great earth spell.'],
    gale3: ['Gale III', 'BLM', 30, 'spell', 8, 38, 2.8, 'enemy', [{ k: 'dmg', m: 3.2, el: 'gale' }], 'A great wind spell.'],
    thunder3: ['Thunder III', 'BLM', 32, 'spell', 8, 42, 2.8, 'enemy', [{ k: 'dmg', m: 3.4, el: 'thunder' }], 'A great lightning spell.'],
    sleep2: ['Sleep II', 'BLM', 34, 'spell', 40, 40, 2.4, 'enemy', [{ k: 'sleep', d: 25, aoe: 220 }], 'Enemies near the target sleep.'],
    aspir: ['Aspir', 'BLM', 30, 'spell', 30, 10, 2.0, 'enemy', [{ k: 'mpdrain', v: 30 }], 'Steal MP.'],
    fire4: ['Fire IV', 'BLM', 38, 'spell', 10, 75, 3.2, 'enemy', [{ k: 'dmg', m: 5.2, el: 'fire' }], 'A huge fireball.'],
    blizzard4: ['Blizzard IV', 'BLM', 40, 'spell', 10, 72, 3.2, 'enemy', [{ k: 'dmg', m: 5.0, el: 'blizzard' }], 'A huge ice spell.'],
    thunder4: ['Thunder IV', 'BLM', 44, 'spell', 10, 78, 3.2, 'enemy', [{ k: 'dmg', m: 5.4, el: 'thunder' }], 'A huge lightning spell.'],
    meteorember: ['Meteor Ember', 'BLM', 48, 'spell', 60, 130, 3.8, 'enemy', [{ k: 'dmg', m: 6.8, el: 'fire', aoe: 260 }], 'A falling star of fire.'],
    /* Brawler: Focus builds with each strike; finishers spend it */
    jab: ['Jab', 'BRL', 1, 'ability', 6, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.3 }, { k: 'focus', n: 1 }], 'A quick punch. +1 Focus.'],
    hook: ['Hook', 'BRL', 3, 'ability', 8, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.5 }, { k: 'focus', n: 1 }], 'A looping punch. +1 Focus.'],
    hearthbreaker: ['Hearthbreaker', 'BRL', 6, 'ability', 20, 0, 0, 'enemy', [{ k: 'finisher', m: 1.5, per: 0.5 }], 'Spends all Focus: +50% damage per point.'],
    risingknuckle: ['Rising Knuckle', 'BRL', 10, 'ability', 14, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.9 }, { k: 'focus', n: 1 }], 'An uppercut. +1 Focus.'],
    counterstance: ['Counter Stance', 'BRL', 14, 'ability', 45, 0, 0, 'self', [{ k: 'buff', s: 'dr', p: 30, d: 6 }, { k: 'focus', n: 1 }], 'Take 30% less damage for 6s. +1 Focus.'],
    chiburst: ['Chi Burst', 'BRL', 18, 'ability', 25, 0, 0, 'enemy', [{ k: 'pdmg', m: 1.4, aoe: 170 }, { k: 'focus', n: 1 }], 'A ring of force. +1 Focus.'],
    ironskin: ['Iron Skin', 'BRL', 22, 'ability', 90, 0, 0, 'self', [{ k: 'buff', s: 'def', p: 25, d: 45 }], '+25% defense for 45s.'],
    focus: ['Gather Focus', 'BRL', 26, 'ability', 60, 0, 0, 'self', [{ k: 'focus', n: 3 }], 'Gain 3 Focus.'],
    tigercombo: ['Tiger Combo', 'BRL', 30, 'ability', 20, 0, 0, 'enemy', [{ k: 'pdmg', m: 3.0 }, { k: 'focus', n: 2 }], 'A three-hit string. +2 Focus.'],
    secondheart: ['Second Heart', 'BRL', 36, 'ability', 180, 0, 0, 'self', [{ k: 'heal', pct: 30 }, { k: 'buff', s: 'regen', p: 2, d: 15 }], 'Recover 30% HP, then heal over time.'],
    dragonfist: ['Dragon Fist', 'BRL', 42, 'ability', 40, 0, 0, 'enemy', [{ k: 'finisher', m: 3.0, per: 0.8 }], 'Spends all Focus: +80% damage per point.'],
    unbroken: ['Unbroken', 'BRL', 48, 'ability', 240, 0, 0, 'self', [{ k: 'buff', s: 'atk', p: 35, d: 20 }, { k: 'buff', s: 'dr', p: 20, d: 20 }], '+35% attack and 20% less damage for 20s.'],
    /* Minstrel: songs hold slots (2 at level 1, 3 at 20, 4 at 40); a new song pushes out the oldest */
    lutestrike: ['Lute Strike', 'MIN', 1, 'spell', 4, 6, 1.6, 'enemy', [{ k: 'dmg', m: 0.9, el: 'gale' }], 'A sour chord that stings.'],
    songember: ['Song of Embers', 'MIN', 2, 'spell', 6, 18, 2.0, 'party', [{ k: 'song', mods: [{ s: 'atk', p: 10 }], d: 180 }], 'Song: +10% attack for the party.'],
    lullaby: ['Lullaby of Calm', 'MIN', 5, 'spell', 30, 20, 2.4, 'enemy', [{ k: 'sleep', d: 20, aoe: 200 }], 'Enemies near the target sleep.'],
    hymnward: ['Hymn of Warding', 'MIN', 8, 'spell', 6, 22, 2.0, 'party', [{ k: 'song', mods: [{ s: 'def', p: 15 }], d: 180 }], 'Song: +15% defense for the party.'],
    marchroad: ['March of the Road', 'MIN', 12, 'spell', 6, 26, 2.0, 'party', [{ k: 'song', mods: [{ s: 'regen', p: 1.5 }], d: 180 }], 'Song: the party slowly heals.'],
    balladink: ['Ballad of Ink', 'MIN', 16, 'spell', 6, 28, 2.0, 'party', [{ k: 'song', mods: [{ s: 'mab', p: 15 }], d: 180 }], 'Song: +15% magic attack.'],
    emberballad: ['Ember Ballad', 'MIN', 20, 'spell', 6, 30, 2.0, 'party', [{ k: 'song', mods: [{ s: 'refresh', p: 1 }], d: 180 }], 'Song: the party slowly regains MP.'],
    dirge: ['Dirge', 'MIN', 24, 'spell', 20, 34, 2.4, 'enemy', [{ k: 'debuff', s: 'atk', p: 20, d: 40, aoe: 240 }], 'Enemies near the target hit 20% weaker.'],
    vigilsong: ['Vigil Song', 'MIN', 28, 'spell', 6, 36, 2.0, 'party', [{ k: 'song', mods: [{ s: 'dr', p: 10 }], d: 180 }], 'Song: 10% less damage taken.'],
    hearthanthem: ['Hearthfire Anthem', 'MIN', 34, 'spell', 6, 44, 2.2, 'party', [{ k: 'song', mods: [{ s: 'atk', p: 20 }], d: 180 }], 'Song: +20% attack (stronger).'],
    requiem: ['Requiem', 'MIN', 38, 'spell', 30, 60, 2.6, 'enemy', [{ k: 'dot', m: 0.6, d: 24, aoe: 220 }], 'Enemies near the target fade over 24s.'],
    songstone: ['Song of Stone', 'MIN', 42, 'spell', 6, 50, 2.2, 'party', [{ k: 'song', mods: [{ s: 'def', p: 25 }], d: 180 }], 'Song: +25% defense (stronger).'],
    finalverse: ['Final Verse', 'MIN', 48, 'spell', 6, 70, 2.6, 'party', [{ k: 'song', mods: [{ s: 'atk', p: 15 }, { s: 'mab', p: 15 }, { s: 'dr', p: 10 }], d: 180 }], 'Song: +15% attack, +15% magic attack, 10% less damage.']
  };
  /* Protect II and III fill the WHM line; they use the old Protect effect with more power */
  Object.keys(A).forEach(function (k) { var r = A[k]; ED.abil[k] = { n: r[0], job: r[1], lvl: r[2], kind: r[3], cd: r[4], mp: r[5], cast: r[6], t: r[7], eff: r[8], d: r[9], ty: r[3] === 'spell' ? (r[8][0].k === 'song' ? 'Song' : 'Spell') : 'Ability' }; });
  /* the Brawler's strikes come every few seconds, so each one is trimmed (play-tested in test-balance.js) */
  Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === 'BRL' && a.eff) a.eff.forEach(function (f) { if (f.k === 'pdmg' || f.k === 'finisher') { f.m = +(f.m * 0.7).toFixed(2); if (f.per) f.per = +(f.per * 0.7).toFixed(2); } }); });
  /* the first skills of each new job are known from the day the job is won */
  ED.jobStarter = { PLD: ['flash', 'shieldbash', 'sentinel'], RNG: ['steadyaim'], BRL: ['jab'], MIN: ['lutestrike', 'songember'] };
  /* scrolls and manuals for every new skill, so shops and drops can teach them */
  Object.keys(A).forEach(function (k) { var a = ED.abil[k]; ED.items[(a.kind === 'spell' ? 'scroll_' : 'manual_') + k] = { n: (a.kind === 'spell' ? 'Scroll: ' : 'Manual: ') + a.n, learn: k, book: 1 }; });
  ['flash', 'shieldbash', 'sentinel'].forEach(function (k) { var a = ED.abil[k]; ED.items['manual_' + k] = { n: 'Manual: ' + a.n, learn: k, book: 1 }; });
  Object.keys(WS).forEach(function (k) { ED.items['manual_' + k] = { n: 'Manual: ' + WS[k][0], learn: k, book: 1 }; });
  ED.songSlots = function (lv) { return lv >= 40 ? 4 : lv >= 20 ? 3 : 2; };
  /* a skill's price in the shops: grows with its level */
  ED.skillPrice = function (lvl) { return Math.round(40 + lvl * lvl * 1.1); };
})();
