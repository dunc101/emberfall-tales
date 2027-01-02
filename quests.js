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
      steps: [{ t: 'explore', zone: 'ashfield', lm: 'standing', r: 120, txt: 'Search the Standing Stone in Ashfield Plains', gain: 'lost_spellbook' }, { t: 'deliver', npc: 'pim', item: 'lost_spellbook', n: 1, txt: 'Return the spellbook to Pim', say: ['You found it! The master will never know.'] }], done: ['Corvin Ashe, my senior, has been dying to see the plains. He is yours for the trip.'], rw: { embers: 90, items: { scroll_stone: 1 }, trust: 'mage' } },
    tr_rook: { n: "The Hunter's Mark", giver: 'kestrel', lv: 5, kind: 'Trust', offer: ['A hunter is known by what they bring down. There is a gnasher out in Ashfield, huge and old. They call it Old Thornjaw.', 'Bring it down and I will vouch for you.'], accept: 'It roams the far east of the plains. Bring friends.', hint: 'Defeat Old Thornjaw, far east in Ashfield Plains.',
      steps: [{ t: 'kill', kind: 'thornjaw', n: 1, txt: 'Defeat Old Thornjaw' }, { t: 'talk', npc: 'kestrel', txt: 'Report to Kestrel', say: ['Thornjaw, down? I am impressed.'] }], done: ['Rook Ashgrove is the finest bow in the Lodge. He will shoot for you.'], rw: { embers: 150, xp: 150, items: { silver_charm: 1 }, trust: 'ranger' } },
    /* ---- the main story: four chapters. 'Name|line' switches the speaker's name plate. ch = chapter, chT = title card shown when the chapter begins ---- */
    M1: { n: 'A Spark in the Ashes', ch: 1, chT: 'The Dimming Ember', giver: 'elder', lv: 1, kind: 'Story', offer: ['Elder Maren|Traveler, the Ember beneath Emberfall is dimming. Three hundred years it has warmed these stones.', 'Elder Maren|Something stirs in the Scorched Pass, far to the east. I do not yet know what.', 'Elder Maren|Before I ask anything of you, the Guild must know your name. Take this letter to Guildmaster Brenn.'], accept: 'Brenn runs the Adventurers Guild, east of the plaza and past the market.', hint: 'Take the letter to Guildmaster Brenn.', giveKey: { elder_letter: 1 },
      steps: [{ t: 'deliver', npc: 'brenn', item: 'elder_letter', n: 1, txt: "Deliver Elder Maren's letter to Guildmaster Brenn", say: ['Guildmaster Brenn|From Maren? Hm. So you are the one.', 'Guildmaster Brenn|Welcome to the Guild. Prove it on the south road: the Rustfang Jackals are thick this season.'] }, { t: 'kill', kind: 'jackal', n: 4, txt: 'Defeat Rustfang Jackals in Ashfield Plains' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['Elder Maren|The Guild speaks well of you.'] }], done: ['Elder Maren|The road is safer for it. Here, take this manual. It is a trade, not a gift.'], rw: { embers: 100, xp: 90, items: { manual_berserk: 1 } } },
    M2: { n: 'Light the Ward', ch: 1, giver: 'elder', lv: 3, pre: 'M1', kind: 'Story', offer: ['Elder Maren|The old ward at the shrine in Ashfield has gone dark. It once kept the wild things off the road.', 'Elder Maren|Take this Warding Stone to the shrine and use it. The light will draw monsters, so be ready.'], accept: 'The shrine stands in the east of the plains. Open your bag (I) and use the stone there.', hint: 'Use the Warding Stone at the Old Shrine in Ashfield Plains.', giveKey: { ward_stone: 1 },
      steps: [{ t: 'use', item: 'ward_stone', zone: 'ashfield', lm: 'shrine', r: 120, txt: 'Use the Warding Stone at the Old Shrine' }, { t: 'kill', kind: 'gnasher', n: 4, txt: 'Defeat Thornback Gnashers drawn by the ward' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['Elder Maren|I felt the ward catch from here. Thank you.'] }], done: ['Elder Maren|The north gate will open for you now. Whisperwood Forest lies beyond. Spiders have taken the old road.'], rw: { embers: 200, xp: 150, items: { scroll_protect: 1 } } },
    M3: { n: 'Pins for the Ward', ch: 1, giver: 'elder', lv: 4, pre: 'M2', kind: 'Story', offer: ['Elder Maren|One ward is lit, but there were many. Each hung on an iron pin, and the pins have rusted through.', 'Elder Maren|Garrow the Smith can forge new ones. He needs jackal teeth for the quenching bath. Four should do.'], accept: 'Jackals run in Ashfield Plains. Garrow is at the Cinder Forge on the market square.', hint: 'Bring 4 Jackal Teeth to Garrow, then tell Maren.',
      steps: [{ t: 'collect', item: 'jackal_tooth', n: 4, txt: 'Collect Jackal Teeth' }, { t: 'deliver', npc: 'garrow', item: 'jackal_tooth', n: 4, txt: 'Bring the teeth to Garrow the Smith', say: ['Garrow the Smith|Good teeth. Hard as nails. Stand back, the bath spits.', 'Garrow the Smith|Pins, forged. Tell Maren the fire has not forgotten how.'] }, { t: 'talk', npc: 'elder', txt: 'Tell Elder Maren the pins are ready', say: ['Elder Maren|Then the forest is next. The pins go where the old wards stood.'] }], done: ['Elder Maren|Take this shield. A smith should not be the only one who is armored.'], rw: { embers: 150, xp: 130, items: { iron_shield: 1 } } },
    M4: { n: 'The Silent Wood', ch: 2, chT: 'The Silent Wood', giver: 'elder', lv: 5, pre: 'M3', kind: 'Story', offer: ['Elder Maren|The north gate is yours now. Beyond it is Whisperwood, and it has gone quiet. No birds. No wind.', 'Elder Maren|Kestrel the hunter knows its trails. Find him at the Hunters\' Lodge, past the river, then walk the trail into the forest.'], accept: 'The lodge is in the north-west, across the west bridge.', hint: 'Speak with Kestrel, walk the trail into Whisperwood, and clear the Moss Imps.',
      steps: [{ t: 'talk', npc: 'kestrel', txt: 'Speak with Kestrel at the Hunters\' Lodge', say: ['Kestrel the Hunter|Maren sent you. Good. The forest is wrong.', 'Kestrel the Hunter|The imps are bolder than they have ever been, and the webs are creeping in from the deep. Walk the trail north, then clear the imps.'] }, { t: 'explore', zone: 'whisper', lm: 'trail', r: 160, txt: 'Walk the hunters\' trail into Whisperwood Forest' }, { t: 'kill', kind: 'moss_imp', n: 5, txt: 'Defeat Moss Imps in Whisperwood Forest' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['Elder Maren|Imps, bold? Then something has frightened the wood into madness.'] }], done: ['Elder Maren|Rest, then go back. The webs are the heart of it.'], rw: { embers: 250, xp: 220, items: { chain_vest: 1 } } },
    M5: { n: 'Webs in the Whisperwood', ch: 2, giver: 'elder', lv: 7, pre: 'M4', kind: 'Story', offer: ['Elder Maren|The webs choke the Whisperwood. A great spider they call Grandmother Weaveclaw rules them.', 'Elder Maren|Thin the Webspinners and end her. Then we will see what she was hiding.'], accept: 'Take friends. Take tonics. Take care.', hint: 'Defeat 5 Webspinners and Grandmother Weaveclaw in Whisperwood Forest.',
      steps: [{ t: 'kill', kind: 'webspinner', n: 5, txt: 'Defeat Webspinners in Whisperwood Forest' }, { t: 'kill', kind: 'weaveclaw', n: 1, txt: 'Defeat Grandmother Weaveclaw' }, { t: 'talk', npc: 'elder', txt: 'Report to Elder Maren', say: ['Elder Maren|The webs are gone? Truly?', 'Elder Maren|Weaveclaw nested around a broken ward-pin. The Ember\'s fear spread through the roots. We are close to the cause.'] }], done: ['Elder Maren|Priestess Aldis wants to see you. She has read something in the temple stones.'], rw: { embers: 350, xp: 300, items: { scroll_cure2: 1 } } },
    M6: { n: 'Horns and Memory', ch: 2, giver: 'aldis', lv: 8, pre: 'M5', kind: 'Story', offer: ['Priestess Aldis|The temple stones remember the first fire. They speak of a warden, a sleeper beneath the Scorched Pass.', 'Priestess Aldis|To wake the old memory I need charms of imp horn, blessed in the dawn. Bring me four horns from the Moss Imps.'], accept: 'Imps roam Whisperwood Forest. The pass will open once I finish the blessing.', hint: 'Bring 4 Imp Horns to Priestess Aldis.',
      steps: [{ t: 'collect', item: 'imp_horn', n: 4, txt: 'Collect Imp Horns' }, { t: 'deliver', npc: 'aldis', item: 'imp_horn', n: 4, txt: 'Bring the horns to Priestess Aldis', say: ['Priestess Aldis|The dawn takes them. Look.', 'Priestess Aldis|A warden of slag sleeps by the pass. It woke when the Ember dimmed. Beyond it, the true source of the dark.'] }], done: ['Priestess Aldis|The webs and ash that blocked the pass have cleared. Go, with the light behind you.'], rw: { embers: 400, xp: 350, items: { sage_pendant: 1 } } },
    M7: { n: 'Ash on the Wind', ch: 3, chT: 'Ash and Iron', giver: 'hale', lv: 10, pre: 'M6', kind: 'Story', offer: ['Captain Hale|The Scorched Pass is open, and ash wraiths drift out of it by night. My patrols will not go in.', 'Captain Hale|Cut down six of them and the barracks will owe you.'], accept: 'The pass lies east of Whisperwood, along the east road.', hint: 'Defeat 6 Ash Wraiths in the Scorched Pass.',
      steps: [{ t: 'kill', kind: 'ash_wraith', n: 6, txt: 'Defeat Ash Wraiths in the Scorched Pass' }, { t: 'talk', npc: 'hale', txt: 'Report to Captain Hale', say: ['Captain Hale|Six? My patrols said three, and they said it with shaking hands.'] }], done: ['Captain Hale|Take this plate. It was made for a bigger soldier, but it will do.'], rw: { embers: 500, xp: 450, items: { iron_plate: 1 } } },
    M8: { n: 'The Lantern in the Dark', ch: 3, giver: 'elder', lv: 11, pre: 'M7', kind: 'Story', offer: ['Elder Maren|Past the pass lies the Dark Cave, where the Ember\'s fire first burned. It is black as pitch.', 'Elder Maren|Take this lantern. Light it at the cave mouth, then bring me four Ember Cores from the golems nearby.'], accept: 'The cave is in the north of the Scorched Pass. Use the lantern at the entrance.', hint: 'Use the Old Lantern at the Dark Cave, then bring 4 Ember Cores.', giveKey: { old_lantern: 1 },
      steps: [{ t: 'use', item: 'old_lantern', zone: 'scorch', lm: 'darkcave', r: 140, txt: 'Use the Old Lantern at the Dark Cave' }, { t: 'collect', item: 'ember_core', n: 4, txt: 'Collect Ember Cores from Slag Golems' }, { t: 'deliver', npc: 'elder', item: 'ember_core', n: 4, txt: 'Bring the Ember Cores to Elder Maren', say: ['Elder Maren|Still warm. The old fire answers to these.', 'Elder Maren|I can read it now: the Ember turned cruel. Cinderlord Orrath. But first, the warden Slagmaw must fall.'] }], done: ['Elder Maren|Garrow will want to speak with you. Slagmaw was his forebear\'s finest work, long ago.'], rw: { embers: 600, xp: 600, items: { gold_charm: 1 } } },
    M9: { n: 'Old Slagmaw', ch: 3, giver: 'garrow', lv: 14, pre: 'M8', kind: 'Story', offer: ['Garrow the Smith|Slagmaw. My grandfather\'s grandfather forged that golem to guard the pass. The Ember\'s fear has turned it against us.', 'Garrow the Smith|I cannot unmake it. You can. Break it, and bring me what is left of its heart.'], accept: 'Slagmaw walks the Scorched Pass, a head taller than any golem.', hint: 'Defeat Old Slagmaw in the Scorched Pass.',
      steps: [{ t: 'kill', kind: 'slagmaw', n: 1, txt: 'Defeat Old Slagmaw' }, { t: 'talk', npc: 'garrow', txt: 'Bring the news to Garrow', say: ['Garrow the Smith|It is done. I can feel it in the iron.', 'Garrow the Smith|I will quench the heart-fire and set it back in the forge. The Ember will thank you. So do I.'] }], done: ['Garrow the Smith|Take this. A day\'s work, a lifetime of wanting to make it.'], rw: { embers: 900, xp: 800, items: { ether: 5, tonic: 5 } } },
    M10: { n: 'Four Banners', ch: 4, chT: 'The Cinderlord', giver: 'elder', lv: 15, pre: 'M9', kind: 'Story', offer: ['Elder Maren|Cinderlord Orrath waits at the end of the Scorched Pass. He cannot be faced alone.', 'Elder Maren|Go to those who would stand with you. The captain, the priestess, the apprentice, the hunter. Hear them out.'], accept: 'Four people to visit. They will not say no.', hint: 'Speak with Captain Hale, Priestess Aldis, Pim and Kestrel.',
      steps: [{ t: 'talk', npc: 'hale', txt: 'Speak with Captain Hale', say: ['Captain Hale|The wall holds as long as someone holds it. I will hold it. Take Orsa with my blessing.'] }, { t: 'talk', npc: 'aldis', txt: 'Speak with Priestess Aldis', say: ['Priestess Aldis|The dawn is with you. Lissel will carry it into the dark.'] }, { t: 'talk', npc: 'pim', txt: 'Speak with Pim the Apprentice', say: ['Pim the Apprentice|I... I will not go. But Corvin will. He is braver than me. Everyone is.'] }, { t: 'talk', npc: 'kestrel', txt: 'Speak with Kestrel the Hunter', say: ['Kestrel the Hunter|A quiet breath and a steady hand. Rook will find you where the fight is.'] }], done: ['Elder Maren|Four banners. Now go. Get strong, gather your party, and meet the Cinderlord.'], rw: { embers: 500, xp: 400, items: { ether: 5 } } },
    M11: { n: 'The Cinderlord', ch: 4, giver: 'elder', lv: 15, pre: 'M10', kind: 'Story', offer: ['Elder Maren|Cinderlord Orrath guards the end of the Scorched Pass. Bring a full party. Do not go alone.', 'Elder Maren|End him, and the Ember burns bright again.'], accept: 'He waits at the far east end of the pass.', hint: 'Defeat Cinderlord Orrath at the end of the Scorched Pass.',
      steps: [{ t: 'kill', kind: 'boss', n: 1, txt: 'Defeat Cinderlord Orrath' }, { t: 'talk', npc: 'elder', txt: 'Tell Elder Maren', say: ['Elder Maren|You did it. I can feel it, the warmth coming back into the stones.'] }], done: ['Elder Maren|Emberfall will remember you. Go to the plaza. The town is waiting.'], rw: { embers: 2000, xp: 1500, items: { plate_mail: 1 } } },
    M12: { n: 'Embers Rekindled', ch: 4, giver: 'elder', lv: 15, pre: 'M11', kind: 'Story', offer: ['Elder Maren|The fountain at the heart of town has not run bright in years. Stand by it, if you will. Let the town see you.'], accept: 'The fountain is in the middle of the plaza.', hint: 'Stand by the plaza fountain, then speak with the innkeeper.',
      steps: [{ t: 'explore', zone: 'town', x: 900, y: 740, r: 110, txt: 'Stand by the fountain in the plaza' }, { t: 'talk', npc: 'innkeeper', txt: 'Share a meal with Tilda at the inn', say: ['Tilda the Innkeeper|The Ember Hearth is warm tonight. Sit, adventurer. First round is on the house.', 'Tilda the Innkeeper|The whole town is singing your name. Do not tell them I was crying.'] }], done: ['Elder Maren|The ember is yours too. May the road always be warm.'], rw: { embers: 1000, xp: 800, items: { ring: 1 } } },    S1: { n: 'Hot Pies for Lio', giver: 'wynn', lv: 1, kind: 'Errand', offer: ['Lio has been hanging around my stall all day and has no Embers. Sweet kid.', 'Buy two Hot Pies from me and give them to Lio. My treat on the reward.'], accept: 'Lio wanders the plaza. Hot Pies are in my shop.', hint: 'Buy 2 Hot Pies and give them to Lio.',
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
  /* a step can name a landmark of its zone (lm) instead of a coordinate; the first look resolves it */
  G.qStep = function (id) { var s = this.sv.quests[id], st = s && !s.done ? Q[id].steps[s.s] : null; if (st && st.lm && st.x == null) { var p = ED.lmPos(st.zone, st.lm); if (p) { st.x = p.x; st.y = p.y; } } return st; };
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
  /* the mark over a head: ! side quest to start, ? side quest to turn in; a gold star for the main story (star = start it, outline star = turn it in) */
  G.questMarker = function (n) {
    var nid = n.npcId, self = this, rm = null, rs = null;
    this.qActiveIds().forEach(function (id) { var st = self.qStep(id); if (st && (st.t === 'talk' || st.t === 'deliver') && st.npc === nid && (st.t === 'talk' || self.count(st.item) >= st.n)) { if (Q[id].kind === 'Story') rm = 1; else rs = 1; } });
    var av = this.qAvailable(nid), am = av.some(function (k) { return Q[k].kind === 'Story'; });
    return rm ? '\u2606' : am ? '\u2605' : rs ? '?' : av.length ? '!' : null;
  };})();
