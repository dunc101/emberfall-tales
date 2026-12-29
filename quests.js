/* Emberfall Tales - quests: the main story, trust quests and errands. Extends the Game from core.js.
   Step types: kill (monster kind), collect (have N items), deliver (hand items to an NPC), talk (speak to an NPC),
   explore (reach a place), use (use a key item at a place). */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, I = ED.items;
  var Q = ED.quests = {
    tr_orsa: { n: "The Captain's Test", giver: 'hale', lv: 1, kind: 'Trust', offer: ["You want to walk with the guard? Then prove you can hold a blade.", "Ashfield Plains is crawling with Cinder Hares. Cut down three of them and report back."], accept: 'The south gate is that way. Do not wander off the road.', hint: 'Cut down three Cinder Hares in Ashfield Plains.',
      steps: [{ t: 'kill', kind: 'hare', n: 3, txt: 'Defeat Cinder Hares' }, { t: 'talk', npc: 'hale', txt: 'Report to Captain Hale', say: ['Three hares. Clean work.'] }], done: ['Orsa Wallbreaker is my best shield-bearer. She will fight at your side whenever you call. Look after her.'], rw: { embers: 60, xp: 40, trust: 'tank' } },
    tr_lissel: { n: 'Herbs for the Temple', giver: 'aldis', lv: 1, kind: 'Trust', offer: ['The dawn light needs sunpetals to make the healing balm. Our stock is empty.', 'Bring me three. They grow in patches across Ashfield Plains, and the hares carry some too.'], accept: 'Look for patches that glow softly. Press E to gather.', hint: 'Bring three Sunpetals.',
      steps: [{ t: 'collect', item: 'sun_petal', n: 3, txt: 'Gather Sunpetals' }, { t: 'deliver', npc: 'aldis', item: 'sun_petal', n: 3, txt: 'Bring the Sunpetals to Priestess Aldis', say: ['Warm and fresh. The light thanks you.'] }], done: ['Lissel Dawnhand is my finest healer. She will mend you in the field. Please, keep her safe.'], rw: { embers: 60, items: { tonic: 2 }, trust: 'healer' } },
    tr_corvin: { n: 'The Lost Spellbook', giver: 'pim', lv: 3, kind: 'Trust', offer: ['Oh no, oh no. I lost the master\'s spellbook on the road to Ashfield.', 'I think I dropped it near the old Standing Stone, east of the plains. Could you fetch it?'], accept: 'The stone is tall and carved with a glowing mark. You cannot miss it.', hint: 'Find the Standing Stone in Ashfield Plains.',
      steps: [{ t: 'explore', zone: 'ashfield', x: 1700, y: 520, r: 60, txt: 'Search the Standing Stone in Ashfield Plains', gain: 'lost_spellbook' }, { t: 'deliver', npc: 'pim', item: 'lost_spellbook', n: 1, txt: 'Return the spellbook to Pim', say: ['You found it! The master will never know.'] }], done: ['Corvin Ashe, my senior, has been dying to see the plains. He is yours for the trip.'], rw: { embers: 90, items: { scroll_stone: 1 }, trust: 'mage' } },
    tr_rook: { n: "The Hunter's Mark", giver: 'kestrel', lv: 5, kind: 'Trust', offer: ['A hunter is known by what they bring down. There is a gnasher out in Ashfield, huge and old. They call it Old Thornjaw.', 'Bring it down and I will vouch for you.'], accept: 'It roams the far east of the plains. Bring friends.', hint: 'Defeat Old Thornjaw, far east in Ashfield Plains.',
      steps: [{ t: 'kill', kind: 'thornjaw', n: 1, txt: 'Defeat Old Thornjaw' }, { t: 'talk', npc: 'kestrel', txt: 'Report to Kestrel', say: ['Thornjaw, down? I am impressed.'] }], done: ['Rook Ashgrove is the finest bow in the Lodge. He will shoot for you.'], rw: { embers: 150, xp: 150, items: { silver_charm: 1 }, trust: 'ranger' } },
    M1: { n: 'A Spark in the Ashes', giver: 'elder', lv: 1, kind: 'Story', offer: ['Traveler, the Ember beneath Emberfall is dimming. Something stirs in the Scorched Pass.', 'Before we ask anything of you, the Guild must know your name. Take this letter to Guildmaster Brenn.'], accept: 'Brenn runs the Adventurers Guild, east of the plaza.', hint: "Take the letter to Guildmaster Brenn.", giveKey: { elder_letter: 1 },
      steps: [{ t: 'deliver', npc: 'brenn', item: 'elder_letter', n: 1, txt: "Deliver Elder Maren's letter to Guildmaster Brenn", say: ["From Maren? Hm. So you are the one. Welcome to the Guild."] }, { t: 'kill', kind: 'jackal', n: 4, txt: 'Defeat Rustfang Jackals in Ashfield Plains' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['The Guild speaks well of you.'] }], done: ['The road is safer for it. Here, take this manual. It is a trade, not a gift.'], rw: { embers: 100, xp: 90, items: { manual_berserk: 1 } } },
    M2: { n: 'Light the Ward', giver: 'elder', lv: 3, pre: 'M1', kind: 'Story', offer: ['The old ward at the shrine in Ashfield has gone dark. It once kept the wild things off the road.', 'Take this Warding Stone to the shrine and use it. The light will draw monsters, so be ready.'], accept: 'The shrine stands in the east of the plains. Open your bag (I) and use the stone there.', hint: 'Use the Warding Stone at the Old Shrine in Ashfield Plains.', giveKey: { ward_stone: 1 },
      steps: [{ t: 'use', item: 'ward_stone', zone: 'ashfield', x: 1900, y: 760, r: 70, txt: 'Use the Warding Stone at the Old Shrine' }, { t: 'kill', kind: 'gnasher', n: 4, txt: 'Defeat Thornback Gnashers drawn by the ward' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['I felt the ward catch from here.'] }], done: ['The north gate will open for you now. Whisperwood Forest lies beyond. Spiders have taken the old road.'], rw: { embers: 200, xp: 150, items: { scroll_protect: 1 } } },
    M3: { n: 'Webs in the Whisperwood', giver: 'elder', lv: 6, pre: 'M2', kind: 'Story', offer: ['The webs choke the Whisperwood. A great spider they call Grandmother Weaveclaw rules them.', 'Thin the Webspinners and end her. Then the road to the Scorched Pass is yours.'], accept: 'Take friends. Take tonics. Take care.', hint: 'Defeat 5 Webspinners and Grandmother Weaveclaw in Whisperwood Forest.',
      steps: [{ t: 'kill', kind: 'webspinner', n: 5, txt: 'Defeat Webspinners in Whisperwood Forest' }, { t: 'kill', kind: 'weaveclaw', n: 1, txt: 'Defeat Grandmother Weaveclaw' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['The webs are gone? Truly?'] }], done: ['The pass to the east is open. Whatever wakes the Ember waits there.'], rw: { embers: 350, xp: 300, items: { scroll_cure2: 1 } } },
    M4: { n: 'The Lantern in the Dark', giver: 'elder', lv: 11, pre: 'M3', kind: 'Story', offer: ['Past the pass lies the Dark Cave, where the Ember\'s fire first burned. It is black as pitch.', 'Take this lantern. Light it at the cave mouth, then bring me four Ember Cores from the golems nearby.'], accept: 'The cave is in the north of the Scorched Pass. Use the lantern at the entrance.', hint: 'Use the Old Lantern at the Dark Cave, then bring 4 Ember Cores.', giveKey: { old_lantern: 1 },
      steps: [{ t: 'use', item: 'old_lantern', zone: 'scorch', x: 1500, y: 280, r: 80, txt: 'Use the Old Lantern at the Dark Cave' }, { t: 'collect', item: 'ember_core', n: 4, txt: 'Collect Ember Cores from Slag Golems' }, { t: 'deliver', npc: 'elder', item: 'ember_core', n: 4, txt: 'Bring the Ember Cores to Elder Maren', say: ['Still warm. The old fire answers to these.'] }], done: ['With these I can read what stirs: Cinderlord Orrath, the Ember turned cruel.'], rw: { embers: 600, xp: 600, items: { chain_vest: 1 } } },
    M5: { n: 'The Cinderlord', giver: 'elder', lv: 15, pre: 'M4', kind: 'Story', offer: ['Cinderlord Orrath guards the end of the Scorched Pass. Bring a full party. Do not go alone.', 'End him, and the Ember burns bright again.'], accept: 'He waits at the far east end of the pass.', hint: 'Defeat Cinderlord Orrath at the end of the Scorched Pass.',
      steps: [{ t: 'kill', kind: 'boss', n: 1, txt: 'Defeat Cinderlord Orrath' }, { t: 'talk', npc: 'elder', txt: 'Tell Elder Maren', say: ['You did it. I can feel it, the warmth coming back into the stones.'] }], done: ['Emberfall will remember you. Rest, adventurer. The ember is yours too.'], rw: { embers: 2000, xp: 1500, items: { plate_mail: 1 } } },
    S1: { n: 'Hot Pies for Lio', giver: 'wynn', lv: 1, kind: 'Errand', offer: ['Lio has been hanging around my stall all day and has no Embers. Sweet kid.', 'Buy two Hot Pies from me and give them to Lio. My treat on the reward.'], accept: 'Lio wanders the plaza. Hot Pies are in my shop.', hint: 'Buy 2 Hot Pies and give them to Lio.',
      steps: [{ t: 'collect', item: 'hot_pie', n: 2, txt: 'Buy 2 Hot Pies from Wynn' }, { t: 'deliver', npc: 'lio', item: 'hot_pie', n: 2, txt: 'Give the Hot Pies to Lio', say: ['Pies! You are my favorite person!'] }], done: ['Wynn sends her thanks.'], rw: { embers: 40, items: { tonic: 2 } } },
    S2: { n: 'Fangs for the Forge', giver: 'garrow', lv: 3, kind: 'Errand', offer: ['A gnasher fang makes a fine knife handle. I need five.', 'Bring them and I will fit you a helm.'], accept: 'Gnashers roam the middle of Ashfield Plains.', hint: 'Bring 5 Gnasher Fangs.',
      steps: [{ t: 'collect', item: 'gnasher_fang', n: 5, txt: 'Collect Gnasher Fangs' }, { t: 'deliver', npc: 'garrow', item: 'gnasher_fang', n: 5, txt: 'Bring them to Garrow', say: ['Sharp. Just what I need.'] }], done: ['Here: a helm. It is yours.'], rw: { embers: 120, items: { iron_helm: 1 } } },
    S3: { n: 'Jackal Menace', giver: 'tobin', lv: 2, kind: 'Errand', offer: ['Jackals have been nipping at travelers on the south road.', 'Take down six and the gate watch will owe you.'], accept: 'They run fast. Fight with your back to a wall.', hint: 'Defeat 6 Rustfang Jackals.',
      steps: [{ t: 'kill', kind: 'jackal', n: 6, txt: 'Defeat Rustfang Jackals' }, { t: 'talk', npc: 'tobin', txt: 'Report to Guard Tobin', say: ['The south road breathes easier.'] }], done: ['The watch will remember it.'], rw: { embers: 90, xp: 100 } },
    S4: { n: 'Moss for the Temple', giver: 'aldis', lv: 6, pre: 'tr_lissel', kind: 'Errand', offer: ['The healing balm needs Whisper Moss, which only grows in the deep wood.', 'Bring five and I will pay in Ethers.'], accept: 'Look for soft grey-green patches in Whisperwood.', hint: 'Bring 5 Whisper Moss.',
      steps: [{ t: 'collect', item: 'whisper_moss', n: 5, txt: 'Gather Whisper Moss' }, { t: 'deliver', npc: 'aldis', item: 'whisper_moss', n: 5, txt: 'Bring the moss to Priestess Aldis', say: ['Fresh, and still damp.'] }], done: ['The temple is in your debt.'], rw: { embers: 180, items: { ether: 3 } } },
    S5: { n: 'Spores for Pim', giver: 'pim', lv: 6, pre: 'tr_corvin', kind: 'Errand', offer: ['For my homework I need four Cap Spores from Gloomcaps in Whisperwood.', 'I would go myself, but... the stairs.'], accept: 'Gloomcaps are the purple mushrooms with faces.', hint: 'Bring 4 Cap Spores.',
      steps: [{ t: 'collect', item: 'cap_spore', n: 4, txt: 'Collect Cap Spores' }, { t: 'deliver', npc: 'pim', item: 'cap_spore', n: 4, txt: 'Bring them to Pim', say: ['Purple! Perfect purple!'] }], done: ['Take this scroll. I have two.'], rw: { embers: 200, items: { scroll_thunder: 1 } } }
  };
  var HINT = { tank: "the Captain's Test at the Guard Barracks", healer: 'Herbs for the Temple at the Dawn Temple', mage: 'The Lost Spellbook at the Mage Tower', ranger: "the Hunter's Mark at the Hunters' Lodge" };
  ED.trusts.forEach(function (t) { t.questHint = HINT[t.id]; });
  ED.trustQuest = { tank: 'tr_orsa', healer: 'tr_lissel', mage: 'tr_corvin', ranger: 'tr_rook' };

  /* ---------- state ---------- */
  G.topLv = function () { var j = this.sv.jobs; return Math.max.apply(null, Object.keys(j).map(function (k) { return j[k].lv; })); };
  G.qDone = function (id) { var s = this.sv.quests[id]; return !!(s && s.done); };
  G.qActiveIds = function () { var q = this.sv.quests; return Object.keys(q).filter(function (k) { return q[k] && !q[k].done && Q[k]; }); };
  G.qStep = function (id) { var s = this.sv.quests[id]; return s && !s.done ? Q[id].steps[s.s] : null; };
  G.qAvailable = function (npcId) { var self = this; return Object.keys(Q).filter(function (k) { var q = Q[k]; return q.giver === npcId && !self.sv.quests[k] && self.topLv() >= q.lv && (!q.pre || self.qDone(q.pre)); }); };
  G.qStart = function (id) {
    var q = Q[id]; this.sv.quests[id] = { s: 0, n: 0 }; var self = this;
    Object.keys(q.giveKey || {}).forEach(function (k) { self.addItem(k, q.giveKey[k]); self.log('You receive a key item: ' + I[k].n + '.', 'loot'); });
    this.log('Quest accepted: ' + q.n + '.', 'quest'); this.emit('quest', this.p, null, 'Quest accepted'); this.persist();
  };
  G.qText = function (id) {
    var st = this.qStep(id); if (!st) return ''; var s = this.sv.quests[id];
    if (st.t === 'kill') return st.txt + ' (' + Math.min(s.n, st.n) + '/' + st.n + ')';
    if (st.t === 'collect' || st.t === 'deliver' && st.item) return st.txt + (st.t === 'collect' || st.n > 1 ? ' (' + I[st.item].n + ' ' + Math.min(this.count(st.item), st.n) + '/' + st.n + ')' : '');
    return st.txt;
  };
  G.qAdvance = function (id) {
    var s = this.sv.quests[id], q = Q[id]; s.s++; s.n = 0;
    if (s.s >= q.steps.length) return this.qComplete(id);
    this.log('Quest updated: ' + q.n + ' - ' + this.qText(id), 'quest'); this.emit('quest', this.p, null, 'Quest updated'); this.persist();
  };
  G.npcName = function (id) { var out = id; Object.keys(ED.zones).forEach(function (z) { (ED.zones[z].npcs || []).forEach(function (n) { if (n.id === id) out = n.name; }); }); return out; };
  G.qComplete = function (id) {
    var q = Q[id], r = q.rw || {}, self = this, rows = [], p = this.p; this.sv.quests[id] = { done: 1 }; this._lt = 'quest';
    this.log('Quest complete: ' + q.n + '!', 'quest'); this.emit('quest', p, null, 'Quest complete!');
    if (r.embers) { this.addEmbers(r.embers); this.log('You obtain ' + r.embers + ' Embers.', 'quest'); this.text(p, '+' + r.embers + ' Embers', '#ffb040'); rows.push({ k: 'embers', t: r.embers + ' Embers' }); }
    if (r.xp) { this.gainXp(r.xp); rows.push({ k: 'xp', t: r.xp + ' XP' }); }
    Object.keys(r.items || {}).forEach(function (k) {
      var n = r.items[k], it = I[k], nm = n > 1 ? n + ' ' + it.n + 's' : (/^[aeiou]/i.test(it.n) ? 'an ' : 'a ') + it.n;
      if (!self.addItem(k, n)) { self.log('Your bag is full. ' + it.n + ' is lost!', 'bad'); return; }
      self.log(it.key ? 'You obtain the key item: ' + it.n + '.' : 'You obtain ' + nm + '.' + (it.learn ? ' Read it from your bag (I) to learn it.' : ''), 'quest');
      if (it.slot && !self.sv.gear[it.slot]) self.equip(k, true);
      rows.push({ k: 'item', id: k, t: (n > 1 ? n + ' x ' : '') + it.n });
    });
    if (r.trust) { this.sv.tr[r.trust] = 1; this.log(this.tdef(r.trust).n + ' can now be summoned!', 'quest'); rows.push({ k: 'trust', t: this.tdef(r.trust).n }); }
    Object.keys(Q).forEach(function (k) { if (Q[k].pre === id && !self.sv.quests[k]) self.log('New quest available: ' + Q[k].n + '. Talk to ' + self.npcName(Q[k].giver) + '.', 'quest'); });
    this._lt = null; this.questBanner = { t: this.t, name: q.n, rows: rows }; this.persist();
  };
  /* kills (and gathering) count toward the current step */
  G.questEvent = function (type, arg) {
    var self = this; this.qActiveIds().forEach(function (id) {
      var st = self.qStep(id), s = self.sv.quests[id]; if (!st) return;
      if (type === 'kill' && st.t === 'kill' && st.kind === arg) { s.n++; self.text(self.p, Q[id].n.slice(0, 18) + ' ' + Math.min(s.n, st.n) + '/' + st.n, '#ffe090'); self.log(st.txt + ' ' + Math.min(s.n, st.n) + '/' + st.n, 'quest'); if (s.n >= st.n) self.qAdvance(id); }
    });
  };
  /* every frame: collect and explore steps finish by themselves */
  G.questTick = function () {
    var self = this, p = this.p; this.qActiveIds().forEach(function (id) {
      var st = self.qStep(id); if (!st) return;
      if (st.t === 'collect') { var c = Math.min(self.count(st.item), st.n), sq = self.sv.quests[id]; if (sq.cl !== undefined && c > sq.cl) self.log(I[st.item].n + ' ' + c + '/' + st.n, 'quest'); sq.cl = c; if (c >= st.n) { delete sq.cl; self.qAdvance(id); } }
      else if (st.t === 'explore' && self.zoneId === st.zone && Math.hypot(p.x - st.x, p.y - st.y) < st.r) { if (st.gain) { self.addItem(st.gain, 1); self.log('You find a key item: ' + I[st.gain].n + '.', 'loot'); } self.log('You search the ' + (st.txt.split(' the ').pop()) + '.', 'sys'); self.qAdvance(id); }
    });
  };
  G.questUse = function (itemId) {
    var p = this.p, ids = this.qActiveIds();
    for (var i = 0; i < ids.length; i++) {
      var st = this.qStep(ids[i]);
      if (st && st.t === 'use' && st.item === itemId) {
        if (this.zoneId !== st.zone || Math.hypot(p.x - st.x, p.y - st.y) > st.r) { this.log('You cannot use it here. ' + st.txt + '.', 'sys'); return true; }
        this.removeItem(itemId, 1); this.log('You use the ' + I[itemId].n + '. ' + (itemId === 'ward_stone' ? 'The shrine flares with light, and the monsters stir!' : 'Its light pushes the dark back.'), 'level'); this.emit('wardlight', p, null, null, { x: st.x, y: st.y });
        this.qAdvance(ids[i]); return true;
      }
    }
    return false;
  };

  /* ---------- talking ---------- */
  G.questTalk = function (n, conv) {
    var self = this, nid = n.npcId, d = n.npc, shop = d.role === 'shop' ? { t: 'Shop', act: 'shop', arg: d.shop } : null;
    function end(extra) { var c = []; if (shop) c.push(shop); return c.concat(extra || [{ t: 'Goodbye' }]); }
    var ids = this.qActiveIds();
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], st = this.qStep(id), q = Q[id];
      if (st && (st.t === 'talk' || st.t === 'deliver') && st.npc === nid) {
        if (st.t === 'deliver' && this.count(st.item) < st.n) { conv.pages = ['Do you have the ' + I[st.item].n + (st.n > 1 ? ' (' + this.count(st.item) + '/' + st.n + ')' : '') + '? Come back when you do.']; conv.choices = end(); return true; }
        if (st.t === 'deliver') this.removeItem(st.item, st.n);
        var last = this.sv.quests[id].s === q.steps.length - 1; conv.pages = (st.say || ['Thank you.']).slice(); this.qAdvance(id); if (last) conv.pages = conv.pages.concat(q.done || []); conv.choices = end(); return true;
      }
    }
    var av = this.qAvailable(nid);
    if (av.length) {
      var qid = av[0], q2 = Q[qid]; conv.pages = q2.offer.slice();
      conv.choices = [{ t: 'Accept quest', run: function () { self.qStart(qid); return { name: d.name, pages: [q2.accept || 'Good luck.'], choices: end() }; } }, { t: 'Not now' }]; return true;
    }
    for (var k = 0; k < ids.length; k++) { var q3 = Q[ids[k]]; if (q3.giver === nid) { conv.pages = [q3.hint + ' (' + this.qText(ids[k]) + ')']; conv.choices = end(); return true; } }
    return false;
  };
  G.questMarker = function (n) {
    var nid = n.npcId, ids = this.qActiveIds();
    for (var i = 0; i < ids.length; i++) { var st = this.qStep(ids[i]); if (st && (st.t === 'talk' || st.t === 'deliver') && st.npc === nid && (st.t === 'talk' || this.count(st.item) >= st.n)) return '?'; }
    return this.qAvailable(nid).length ? '!' : null;
  };
})();
