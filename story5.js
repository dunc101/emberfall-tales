/* Emberfall Tales v5 - the main story, chapters 1 to 8: 38 quests (M1-M12 are the old ones, M13-M38 are new), the people who live in the hubs, and the gates the story opens.
   Names, places and text are original. Loads after quests5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, I = ED.items, Q = ED.quests, H = ED.qh;
  var K = H.K, Co = H.Co, De = H.De, Ta = H.Ta, Ex = H.Ex, Us = H.Us, Wv = H.Wv, RW = H.RW, S = function (id, n) { return H.Q(id, n); };

  /* ---------- people of the hubs. id, name, sprite, a line for when they have nothing to ask ---------- */
  function P(zone, id, name, spr, line, o) { var n = { id: id, name: name, spr: spr, role: 'quest', lines: [line], dir: 2 }; for (var k in (o || {})) n[k] = o[k]; H.npc(zone, n); }
  P('ashfield', 'pell', 'Farmer Pell', 'elder', 'Hares again. They take the cabbages and leave the leaves.');
  P('ashfield', 'hask', 'Toll Warden Hask', 'elder', 'The old road has a toll, living or not.');
  P('whisper', 'wren', 'Wren', 'villager_f', 'The trees tell me things. Mostly rude things.', { appear: 'M4' });
  P('whisper', 'hilda', 'Herbalist Hilda', 'villager_f', 'Rings of mushrooms grow where the wood remembers a dance.');
  P('whisper', 'anneke', 'Widow Anneke', 'villager_f', 'A lantern should never sit alone in the dark.');
  P('whisper', 'jory', 'Carpenter Jory', 'WAR', 'A bridge is only a promise made of logs.');
  P('scorch', 'tam', 'Old Tam', 'elder', 'Down the shaft the singing never stopped. Listen.');
  P('scorch', 'drover', 'Driver Ash', 'THF', 'My wagon, my mules, my bad luck.');
  P('mirewatch', 'tilo', 'Mayor Tilo', 'villager_f', 'I am fourteen and in charge of a town. Please be kind.');
  P('mirewatch', 'ossa', 'Keeper Ossa', 'elder', 'Someone has to mind the lamps.');
  P('mirewatch', 'yara', 'Healer Yara', 'healer', 'The fen breeds fevers and giant leeches.');
  P('mirewatch', 'pipit', 'Pipit', 'villager_f', 'The frogs left and now it is too quiet.');
  P('mirewatch', 'bogwisp', 'The Bog Wisp', 'mage', 'Shh. Bargains are whispered.');
  P('mirewatch', 'bride', 'The Marsh Bride', 'villager_f', 'I lost my ring in the reeds, long ago.');
  P('saltglass', 'bram_t', 'Bram Tidewhistle', 'ranger', 'Everything I sing is true. Some of it happened.');
  P('saltglass', 'harbor', 'Harbormaster Ven', 'tank', 'The ledger says one thing and the tide says another.', { appear: 'M26' });
  P('saltglass', 'orm', 'Fisher Orm', 'WAR', 'Crabs in the traps, crabs in my boots.');
  P('saltglass', 'salla', 'Keeper Salla', 'healer', 'The light has been out since the storm.');
  P('saltglass', 'juno', 'Glassmaker Juno', 'villager_f', 'Sand that has seen fire is never just sand.');
  P('saltglass', 'tavi', 'Old Tavi', 'elder', 'Four drums, one for each wind.');
  P('saltglass', 'barnaby', 'Sea Dog Barnaby', 'WAR', 'Has anyone seen a hat? A very fine hat.');
  P('saltglass', 'maren_g', 'Elder Maren', 'elder', 'The sea is cold. I have been colder.', { appear: 'M26', gone: 'M28' });
  P('hoarspire', 'ilsa', 'Ilsa Forgehand', 'tank', 'Steel and snow. Both take patience.');
  P('hoarspire', 'olan', 'Hermit Olan', 'elder', 'I had a name once. It went out with the bell.');
  P('hoarspire', 'dov', 'Miner Dov', 'WAR', 'The egg hums at night.');
  P('hoarspire', 'ione', 'Pilgrim Ione', 'healer', 'The last shrine is always one more ridge away.');
  P('hollow', 'kaye', 'Marshal Kaye', 'tank', 'Everyone here came because of someone they lost.');
  P('brindle', 'bolt', 'Ringmaster Bolt', 'WAR', 'Three rounds, no weapons, free soup after.');
  H.townNpc({ id: 'dessa', name: 'Dessa Quill', spr: 'THF', x: 1000, y: 790, role: 'quest', lines: ['Roads are just promises that got walked on.'], dir: 2, appear: 'M17' });
  H.townNpc({ id: 'tamsin', name: 'Mayor Tamsin', spr: 'villager_f', x: 760, y: 770, role: 'quest', lines: ['A town is its lanterns and its neighbours.'], dir: 2 });
  H.townNpc({ id: 'masked', name: 'Masked Stranger', spr: 'mage', x: 1050, y: 880, role: 'quest', lines: ['...'], dir: 2, night: true });

  /* ---------- key items ---------- */
  var ki = H.item;
  ki('hearth_mark', 'Hearth-mark', 'A brand of warmth on your palm. The Ember knows you.', 1); ki('broken_pin', 'Broken Ward-pin', 'Stamped with a closed hand.', 1); ki('sealed_letter', 'Sealed Letter', 'Addressed to "My sister M." The seal is a closed hand.', 1);
  ki('caravan_pass', 'Caravan Pass', 'Dessa\'s mark: the road knows you.', 1); ki('lanternrest_lamp', 'Lanternrest Lamp', 'A lamp that burns in the fen fog.', 1); ki('tide_ledger', 'Tide Ledger', 'A harbor ledger with a page torn out.', 1);
  ki('sea_chart', 'Sea Chart', 'Marks a ship-lane between two ports.', 1); ki('ship_pass', 'Ship Pass', 'Yssa\'s pass to the harbor ferries.', 1); ki('karn_key', 'Karn Key', 'A key of frost-iron. It is warm.', 1);
  ki('bell_shard', 'Bell Shard', 'A piece of a drowned bell.', 0); ki('ember_seed', 'Ember Seed', 'A seed of fire to plant in a hearth.', 1);

  /* ---------- the gates the story opens ---------- */
  function gate(zone, to, req, block) { var d = ED.zoneDefs[zone]; (d.exits || []).forEach(function (e) { if (e.to === to) { e.req = req; e.block = block; } }); }
  gate('scorch', 'mirewatch', 'M18', 'Dessa Quill has not opened the caravan road yet.'); gate('mirewatch', 'scorch', 'M18', 'Dessa Quill has not opened the caravan road yet.');
  gate('mirewatch', 'saltglass', 'M23', 'The causeway is awash while the bell still rings.'); gate('saltglass', 'mirewatch', 'M23', 'The causeway is awash while the bell still rings.');

  /* ---------- the order of the old quests changes: the new ones slot in between ---------- */
  Q.M4.pre = 'M13'; Q.M5.pre = 'M14'; Q.M7.pre = 'M15'; Q.M9.pre = 'M16'; Q.M10.lv = 17; Q.M11.lv = 19; Q.M12.lv = 19; Q.M8.lv = 12; Q.M9.lv = 14;

  /* ---------- chapter 1 ---------- */
  S('M13', { n: 'The Cellar Below', ch: 1, giver: 'elder', lv: 4, pre: 'M3', kind: 'Story',
    offer: ['Elder Maren|You have warded the road and mended the pins. Now I will show you what they were for.', 'Elder Maren|Come. Stand by the fountain. There is a door under it that no one has opened in my time.'], accept: 'Meet Maren by the plaza fountain.', hint: 'Go to the fountain, then speak to Maren.',
    steps: [Ex('town', null, 'Wait by the plaza fountain', { x: 900, y: 740, r: 110 }), Ta('elder', 'Follow Maren down to the Hearthstone cellar', ['Elder Maren|Three hundred years, and it has never once leaned toward a stranger.', 'Traveler|Is that bad?', 'Elder Maren|It is... unexpected. Sit. Let it look at you.'])],
    done: ['Elder Maren|The Hearth-mark will fade, but the Ember will remember it. Now, the forest. It has gone quiet.'], rw: RW(4, 1.2, { keys: { hearth_mark: 1 }, items: { tonic: 3 } }) });
  /* ---------- chapter 2 ---------- */
  S('M14', { n: 'The Dancing Lights', ch: 2, giver: 'wren', lv: 6, pre: 'M4', kind: 'Story',
    offer: ['Wren|Psst. You. Walk. Follow the lights, they are rude but they know the way.', 'Wren|There are three. Touch each one and I will tell you why I am hiding.'], accept: 'Follow the lights: trail, moonstone, hollow oak.', hint: 'Follow the three lights in the Whisperwood, then find Wren again.',
    steps: [Ex('whisper', 'trail', 'Follow the first light along the trail'), K('moss_imp', 2, 'Drive off the imps that follow the light'), Ex('whisper', 'moonstone', 'Follow the second light to the moonstone'), Ex('whisper', 'hollowoak', 'Follow the third light to the hollow oak'), Ta('wren', 'Speak with Wren', ['Wren|There! You are slow, but you come. Webs are choking my tree-sisters.', 'Wren|Kill the spiders. I will owe you a favour. A small one. I am small.'])],
    done: ['Wren|Thank you in advance. That is how it works.'], rw: RW(6, 1.2, { items: { scroll_protect: 1 }, flags: ['met_wren'] }) });
  S('M15', { n: 'The Mark in the Roots', ch: 2, giver: 'wren', lv: 9, pre: 'M6', kind: 'Story',
    offer: ['Wren|After the big spider died, a root-cage opened. Something is caught in it. I cannot touch it. It is cold.', 'Wren|Look at it. Then tell someone. Or do not.'], accept: 'Look in the roots by the hollow oak.', hint: 'Search the roots by the hollow oak, then speak to Aldis.',
    steps: [Ex('whisper', 'hollowoak', 'Search the roots by the hollow oak', { gain: 'broken_pin' }), Ta('aldis', 'Show the broken pin to Priestess Aldis', ['Priestess Aldis|A closed hand. I have seen this mark. I will not say where.', 'Priestess Aldis|Will you tell Maren, or will you keep it between us?'], [{ t: 'Tell Maren at once', flag: 'told_maren', say: ['Priestess Aldis|Then she will be angry with me, and right to be.'] }, { t: 'Keep it quiet for now', flag: 'hid_mark', say: ['Priestess Aldis|Then we share a secret. I hope we are not wrong.'] }])],
    done: ['Priestess Aldis|Go on. The pass will not wait.'], rw: RW(9, 1.2, { items: { sage_pendant: 1 } }) });
  /* ---------- chapter 3 ---------- */
  S('M16', { n: 'Below the Cinder Vault', ch: 3, giver: 'elder', lv: 12, pre: 'M8', kind: 'Story',
    offer: ['Elder Maren|The lantern showed more than a door. Under the Dark Cave lies the Cinder Vault, the first Hearthwrights\' room.', 'Elder Maren|Four braziers ring a map. Light them in the order the murals show: the mountain, the tide, the wood, the wheel.'], accept: 'Light the four braziers in the Dark Cave.', hint: 'Light four braziers around the Dark Cave. Fight what wakes.',
    steps: [Ex('scorch', 'darkcave', 'Light the first brazier (the mountain)', { ox: 0, oy: -120 }), K('magma_crawler', 3, 'Defeat crawlers drawn by the light'), Ex('scorch', 'darkcave', 'Light the second brazier (the tide)', { ox: 160, oy: 0 }), Ex('scorch', 'darkcave', 'Light the third brazier (the wood)', { ox: 0, oy: 120 }), K('ash_wraith', 3, 'Defeat wraiths of the vault'), Ex('scorch', 'darkcave', 'Light the fourth brazier (the wheel)', { ox: -160, oy: 0 }), Ta('elder', 'Tell Maren what the map showed', ['Elder Maren|Seven fires, seven towns. Only ours still burns.', 'Traveler|What order were you in?', 'Elder Maren|...A small one. Let us not talk about it.'])],
    done: ['Elder Maren|Now the warden. Garrow is waiting.'], rw: RW(12, 1.3, { flags: ['maprevealed'], items: { t1_neck: 1 } }) });
  /* ---------- chapter 4 ---------- */
  S('M17', { n: 'The Letter Not Sent', ch: 4, giver: 'innkeeper', lv: 19, pre: 'M12', kind: 'Story',
    offer: ['Tilda the Innkeeper|A wagon brought this from the Scorched Pass this morning. It was in Orrath\'s hall, under a fallen beam.', 'Tilda the Innkeeper|It is addressed to Maren. I did not read it. I wanted to. Take it to her.'], accept: 'Give the letter to Elder Maren.', hint: 'Take the sealed letter to Elder Maren.', giveKey: { sealed_letter: 1 },
    steps: [De('elder', 'sealed_letter', 1, 'Give the sealed letter to Elder Maren', ['Elder Maren|My sister. Who signed it with a closed hand.', 'Elder Maren|An old student of mine, that is all. Do not ask tonight.'])],
    done: ['Elder Maren|Orrath did not think up his own fear. Someone taught him. That is enough for now.'], rw: RW(19, 1.3, { items: { ether: 3 } }) });
  S('M18', { n: 'The Trade Road', ch: 4, giver: 'dessa', lv: 20, pre: 'M17', kind: 'Story',
    offer: ['Dessa Quill|Caravan master Dessa. My wagons are stuck at the east gate because road reavers made camp on the downs.', 'Dessa Quill|Clear them out and the Caravan Road is open to the fens. I will owe you. I pay my debts.'], accept: 'Road reavers camp on Brindle Downs, north of the whisperwood road.', hint: 'Defeat 6 Road Reavers in Brindle Downs, then report to Dessa.',
    steps: [K('road_reaver', 6, 'Defeat Road Reavers in Brindle Downs'), Ta('dessa', 'Report to Dessa Quill', ['Dessa Quill|Six? I would have paid for two. The road is yours.', 'Dessa Quill|Consider me on your side. Call me when you need a quick hand.'])],
    done: ['The Caravan Road east is open. Act I ends here.'], rw: RW(20, 1.5, { keys: { caravan_pass: 1 }, items: { t2_ring: 1 } }) });
  /* ---------- chapter 5 ---------- */
  S('M19', { n: 'Mud and Mist', ch: 5, chT: 'The Drowned Road', giver: 'dessa', lv: 22, pre: 'M18', kind: 'Story',
    offer: ['Dessa Quill|East is Mirewatch Fen and a stilt town called Lanternrest. The Hearthwrights\' second Ember is said to lie beneath it.', 'Dessa Quill|I will see you at the lamps. Mind the mud, it bites.'], accept: 'Walk the fen road to Lanternrest.', hint: 'Travel to Lanternrest in Mirewatch Fen and speak with Mayor Tilo.',
    steps: [Ex('mirewatch', 'shrine', 'Reach Lanternrest (warp or walk)'), Ta('tilo', 'Speak with Mayor Tilo', ['Mayor Tilo|You are the travellers! Good. I am the mayor. Do not laugh.', 'Mayor Tilo|All the grown-ups went to the bell and did not come back. Someone has to run the town.'])],
    done: ['Mayor Tilo|The bell rings at night. Ask Keeper Ossa.'], rw: RW(22, 1, { items: { hi_ether: 1 } }) });
  S('M20', { n: 'The Bell Under the Water', ch: 5, giver: 'ossa', lv: 23, pre: 'M19', kind: 'Story',
    offer: ['Keeper Ossa|Every night the bell rings, and someone walks into the fen with a smile. We have lost forty that way.', 'Keeper Ossa|The bell is in pieces. Find three markers in the reeds where it rang from. The fen wisps guard them.'], accept: 'Search the reeds around the bell marsh for three markers.', hint: 'Find three bell markers near the marsh bell, and deal with the fen wisps.',
    steps: [Ex('mirewatch', 'bell', 'Find the first bell marker', { ox: -260, oy: 0 }), K('fen_wisp', 3, 'Defeat fen wisps'), Ex('mirewatch', 'bell', 'Find the second bell marker', { ox: 260, oy: 0 }), Ex('mirewatch', 'bell', 'Find the third bell marker', { ox: 0, oy: 240 }), Ta('ossa', 'Show Keeper Ossa the markers', ['Keeper Ossa|The ring is the width of the chapel door. It is pulling from the chapel.'])],
    done: ['Keeper Ossa|The chapel is drowned. But the wisp knows the way.'], rw: RW(23, 1.2, { items: { t2_neck: 1 } }) });
  S('M21', { n: 'The Wisp Bargain', ch: 5, giver: 'bogwisp', lv: 24, pre: 'M20', kind: 'Story',
    offer: ['The Bog Wisp|Shh. Listen. I can show you a dry road to the chapel. The price is small. A memory. A little one.', 'The Bog Wisp|A song you forgot. The colour of a door. You will not miss it.'], accept: 'Decide whether to pay the wisp.', hint: 'Bargain with the Bog Wisp, then clear the wisps on the road.',
    steps: [Ta('bogwisp', 'Bargain with the Bog Wisp', ['The Bog Wisp|So. Will you pay, or will you wade?'], [{ t: 'Pay with a memory (shortcut)', flag: 'wisp_paid', say: ['The Bog Wisp|A lovely little song. Yours now, mine forever. Follow the lamps.'] }, { t: 'Refuse and wade', flag: 'wisp_refused', say: ['The Bog Wisp|Brave. Wet. Good luck.'] }]), K('mudhopper', 4, 'Clear the mudhoppers on the road')],
    done: ['The road to the chapel is open.'], rw: RW(24, 1.1, { items: { scroll_stoneward: 1 } }) });
  S('M22', { n: 'The Second Ember', ch: 5, giver: 'tilo', lv: 25, pre: 'M21', kind: 'Story',
    offer: ['Mayor Tilo|The chapel is under water but the floor plates still move. Ossa says the Ember sleeps under the altar.', 'Mayor Tilo|Please wake it. I do not know how to run a town without light.'], accept: 'Go to the drowned chapel.', hint: 'Fight through the drowned chapel and wake the second Ember.',
    steps: [Ex('mirewatch', 'chapel', 'Enter the drowned chapel'), Wv('mirewatch', 'chapel', [[['reed_lurker', 3]], [['fen_wisp', 3], ['reed_lurker', 1]]], 'Hold the chapel against the fen', { mlv: 25 }), Ta('tilo', 'Tell Mayor Tilo', ['Mayor Tilo|The town is warm. It is warm! I can feel it in my boots.'])],
    done: ['Mayor Tilo|The reed road is dry again. Calder rings on.'], rw: RW(25, 1.4, { flags: ['ember2'], items: { scroll_hearthglow: 1 } }) });
  S('M23', { n: 'Calder the Unbell', ch: 5, giver: 'ossa', lv: 27, pre: 'M22', kind: 'Story',
    offer: ['Keeper Ossa|The bell is not a bell. It is a man who lost his voice and took a Hush-gift for it. Calder.', 'Keeper Ossa|Break him, and the town sleeps at night again.'], accept: 'Calder waits in the fen, in the bell marsh.', hint: 'Defeat Calder the Unbell in Mirewatch Fen.',
    steps: [K('calder', 1, 'Defeat Calder the Unbell'), Ta('ossa', 'Tell Keeper Ossa', ['Calder|Shh. Do you hear it? No. That is the mercy.', 'Keeper Ossa|No one walked into the fen last night. I counted the doors.'])],
    done: ['Keeper Ossa|Take the lamp. It will burn in any fog.'], rw: RW(27, 2, { keys: { lanternrest_lamp: 1 }, items: { scroll_cure4: 1 }, title: 'Belltaker' }) });
  /* ---------- chapter 6 ---------- */
  S('M24', { n: 'Gulls and Gales', ch: 6, chT: 'Saltglass Coast', giver: 'bram_t', lv: 28, pre: 'M23', kind: 'Story',
    offer: ['Bram Tidewhistle|A traveller who beat Calder! I will put you in a song. Several.', 'Bram Tidewhistle|I promised the harbormaster a ship for you. The harbormaster is missing. The ship is missing. My fee is still due.'], accept: 'Look around the harbor for the harbormaster.', hint: 'Search the harbor in Gullhaven.',
    steps: [Ex('saltglass', 'harbor', 'Search the harbor'), K('gull_harrier', 4, 'Drive off the gulls at the docks'), Ta('bram_t', 'Speak with Bram', ['Bram Tidewhistle|The docks are empty. Someone has been taking crews and keeping ledgers.'])],
    done: ['Bram Tidewhistle|The warehouse will have the ledger.'], rw: RW(28, 1, { items: { t3_ring: 1 } }) });
  S('M25', { n: 'The Tide Ledger', ch: 6, giver: 'bram_t', lv: 29, pre: 'M24', kind: 'Story',
    offer: ['Bram Tidewhistle|Quiet work. Slip into the warehouse by the lighthouse and take the ledger. Fighting spoils the surprise.', 'Bram Tidewhistle|If a guard sees you, run. Or hit them. I will not judge.'], accept: 'Find the ledger by the lighthouse warehouse.', hint: 'Find the tide ledger near the lighthouse.',
    steps: [Ex('saltglass', 'lighthouse', 'Sneak to the warehouse by the lighthouse', { ox: 200, oy: 100 }), Ex('saltglass', 'lighthouse', 'Take the ledger from the strongbox', { ox: 240, oy: 120, gain: 'tide_ledger' }), De('bram_t', 'tide_ledger', 1, 'Bring the ledger to Bram', ['Bram Tidewhistle|A page torn out. The last entry: a ship called the Hollow Gull, run aground on the wreck.'])],
    done: ['Bram Tidewhistle|The harbormaster is aboard the wreck.'], rw: RW(29, 1.2, { items: { scroll_blizzard3: 1 } }) });
  S('M26', { n: 'The Hollow Ship', ch: 6, giver: 'bram_t', lv: 30, pre: 'M25', kind: 'Story',
    offer: ['Bram Tidewhistle|The wreck is full of sailors who do not know they are dead. Mind the deck.', 'Bram Tidewhistle|Bring the harbormaster home and I will sing you across the ocean.'], accept: 'Board the wreck and find Harbormaster Ven.', hint: 'Fight the deckhands on the wreck and free the harbormaster.',
    steps: [Ex('saltglass', 'wreck', 'Board the wreck'), K('brine_imp', 5, 'Defeat the deckhands'), Ex('saltglass', 'wreck', 'Find the harbormaster below deck', { ox: 120, oy: 60 }), Ta('bram_t', 'Return to Bram', ['Bram Tidewhistle|Ven is back! He says you did the work and he will pretend otherwise.'])],
    done: ['Harbormaster Ven|I owe you a chart. Here.'], rw: RW(30, 1.3, { keys: { sea_chart: 1 }, items: { t3_neck: 1 } }) });
  S('M27', { n: 'The Sister\'s Name', ch: 6, giver: 'maren_g', lv: 31, pre: 'M26', kind: 'Story',
    offer: ['Elder Maren|I have come out of Emberfall for the first time in twenty years. Sit. I owe you a name.', 'Elder Maren|Vesper Nhal. She is my sister. My twin.'], accept: 'Hear what Maren has to say.', hint: 'Listen to Maren at Gullhaven.',
    steps: [Ta('maren_g', 'Hear Maren\'s story', ['Elder Maren|She taught me to hold fire without burning. Then her daughter died in a fever winter, and she learned to hold it without feeling.', 'Elder Maren|The Hush is her grief with a plan. I loved her. I still do. That is the problem.'], [{ t: 'Say: "You could have told me sooner."', flag: 'maren_blamed', say: ['Elder Maren|I could have. I am sorry. I was a coward.'] }, { t: 'Say: "We will finish this together."', flag: 'maren_kind', say: ['Elder Maren|Together. I have not heard that word aloud in a long while.'] }])],
    done: ['Elder Maren|I will wait in Emberfall. Finish Yssa. Then Karn.'], rw: RW(31, 1.2, { items: { t3_ring: 1 } }) });
  S('M28', { n: 'Yssa Saltbone', ch: 6, giver: 'bram_t', lv: 33, pre: 'M27', kind: 'Story',
    offer: ['Bram Tidewhistle|Yssa Saltbone. A pirate queen who took a whisper and a crown of salt. She has the third Ember\'s chart.', 'Bram Tidewhistle|Meet her on her own deck. Bring friends. Do not let her sing.'], accept: 'Yssa holds the Saltglass Coast, down the south beach.', hint: 'Defeat Yssa Saltbone on the Saltglass Coast.',
    steps: [K('yssa', 1, 'Defeat Yssa Saltbone'), Ta('bram_t', 'Tell Bram', ['Yssa Saltbone|Quiet now. Warm things die loud.', 'Bram Tidewhistle|I will write that one down. Badly, on purpose.'])],
    done: ['Bram Tidewhistle|The ferry will take you north. The pass is yours.'], rw: RW(33, 2, { keys: { ship_pass: 1 }, items: { t3_neck: 1 }, flags: ['ferry'], title: 'Saltbreaker' }) });
  /* ---------- chapter 7 ---------- */
  S('M29', { n: 'Up the Hoarspire', ch: 7, chT: 'The Frozen Forge', giver: 'ilsa', lv: 34, pre: 'M28', kind: 'Story',
    offer: ['Ilsa Forgehand|The mountain does not like strangers. I like them less. But Maren wrote, and Maren pays.', 'Ilsa Forgehand|Climb to the ridge. Warm yourself at each fire. Then come to the forge.'], accept: 'Climb the Hoarspire and reach the forge.', hint: 'Climb past the ridge and the beacon, then speak with Ilsa.',
    steps: [Ex('hoarspire', 'ribs', 'Climb to the ridge of the ribs'), K('rime_wolf', 5, 'Drive off the rime wolves'), Ex('hoarspire', 'beacon', 'Warm yourself at the beacon'), Ta('ilsa', 'Speak with Ilsa at Deepforge Karn', ['Ilsa Forgehand|You are warmer than you look. Good. Three forges went out. Light them.'])],
    done: ['Ilsa Forgehand|Bring fire to the forge.'], rw: RW(34, 1, { items: { t3_ring: 1 } }) });
  S('M30', { n: 'The Forge Remembers', ch: 7, giver: 'ilsa', lv: 36, pre: 'M29', kind: 'Story',
    offer: ['Ilsa Forgehand|There are three great forges under the Karn. Light them in order: the iron, the flame, the bell.', 'Ilsa Forgehand|Things come up from the ice when a forge wakes. Be ready.'], accept: 'Light the three forges of the Karn.', hint: 'Light three forges in order, and defeat what comes.',
    steps: [Ex('hoarspire', 'forges', 'Light the iron forge', { ox: -200, oy: 0 }), K('ice_gnawer', 4, 'Defeat ice gnawers'), Ex('hoarspire', 'forges', 'Light the flame forge', { ox: 0, oy: -160 }), Ex('hoarspire', 'forges', 'Light the bell forge', { ox: 200, oy: 0 }), K('frost_brute', 3, 'Defeat frost brutes'), Ta('ilsa', 'Tell Ilsa', ['Ilsa Forgehand|The anvils sing again. You may forge at any Karn anvil.'])],
    done: ['Ilsa Forgehand|Now for the Ember.'], rw: RW(36, 1.3, { flags: ['karn_forge'], items: { t4_neck: 1 } }) });
  S('M31', { n: 'The Key That Was You', ch: 7, giver: 'ilsa', lv: 38, pre: 'M30', kind: 'Story',
    offer: ['Ilsa Forgehand|The Ember refused my key. My father\'s key. It hums when you stand close.', 'Ilsa Forgehand|Go and ask it why.'], accept: 'Stand before the Ember at the Karn forges.', hint: 'Stand at the great forge and ask the Ember.',
    steps: [Ex('hoarspire', 'forges', 'Stand before the Ember'), Ta('ilsa', 'Speak with Ilsa after the Ember answers', ['The Ember|You were a spark. The Hearthwrights cast seven of us out, to find the other fires.', 'The Ember|One became you. You are not a key. You are a Kindling.', 'Ilsa Forgehand|...Well. That explains the humming.'], [{ t: 'Ask: "Who am I?"', flag: 'ask_who', say: ['The Ember|A traveller who chose to stay warm.'] }, { t: 'Ask: "Where do I go?"', flag: 'ask_where', say: ['The Ember|Toward the others, and home again.'] }, { t: 'Ask: "Can I be undone?"', flag: 'ask_undone', say: ['The Ember|Only if you let the quiet in.'] }])],
    done: ['Ilsa Forgehand|Harrow Rime guards the last key. Do not be surprised if he is afraid of you.'], rw: RW(38, 1.4, { items: { scroll_cure5: 1 } }) });
  S('M32', { n: 'Harrow Rime', ch: 7, giver: 'ilsa', lv: 40, pre: 'M31', kind: 'Story',
    offer: ['Ilsa Forgehand|Harrow Rime. Vesper\'s first student, ice in the heart and pride in the spine.', 'Ilsa Forgehand|He holds the Karn Key in his fist. Take it, and the door to the north opens.'], accept: 'Harrow waits high on the Hoarspire.', hint: 'Defeat Harrow Rime on the Hoarspire.',
    steps: [K('harrow_rime', 1, 'Defeat Harrow Rime'), Ta('ilsa', 'Return to Ilsa', ['Harrow Rime|She said the cold would spare me. She lied.', 'Ilsa Forgehand|Good fight. Take the key.'])],
    done: ['Ilsa Forgehand|A unique blade, forged at the Karn. It will not bend.'], rw: RW(40, 2, { keys: { karn_key: 1 }, items: { t4_sword: 1, t4_neck: 1 }, title: 'Frostbreaker' }) });
  S('M33', { n: 'Three Embers Warm', ch: 7, giver: 'elder', lv: 41, pre: 'M32', kind: 'Story',
    offer: ['Elder Maren|Three Embers are lit. Come home. Walk the plaza. See what they have done.'], accept: 'Return to Emberfall and stand by the fountain.', hint: 'Go home to Emberfall and speak to Maren at the fountain.',
    steps: [Ex('town', null, 'Stand by the plaza fountain', { x: 900, y: 740, r: 110 }), Ta('elder', 'Speak with Maren', ['Elder Maren|The fountain runs gold. Hale\'s guards wear new plate. Tilda says the stew is better.', 'Elder Maren|We have come a long way. One more road, and it is the worst.'])],
    done: ['Elder Maren|The Hearth Tree in the plaza will grow with every Lost Spark you find.'], rw: RW(41, 1.4, { flags: ['hearthtree'], items: { hi_ether: 3 } }) });
  /* ---------- chapter 8 ---------- */
  S('M34', { n: 'The Approach', ch: 8, chT: 'The Quiet Crown', giver: 'hale', lv: 42, pre: 'M33', kind: 'Story',
    offer: ['Captain Hale|The guard marches tomorrow. Three lanes to the Hollow Approach. Each lane has to hold until the next arrives.', 'Captain Hale|I will take the left. You take the bridge. Kaye holds the right.'], accept: 'Hold the lanes at the crown rim.', hint: 'Go to the Hollow Approach and hold the crown rim through three waves.',
    steps: [Ex('hollow', 'crownrim', 'Reach the crown rim'), Wv('hollow', 'crownrim', [[['magma_hound', 3]], [['crown_guard', 3], ['lava_slime', 1]], [['ember_drake', 1], ['magma_hound', 2], ['crown_guard', 1]]], 'Hold the rim in three waves', { mlv: 44 }), Ta('kaye', 'Speak with Marshal Kaye', ['Marshal Kaye|The gate will open now. I have seen three armies fold today. Not ours.'])],
    done: ['Marshal Kaye|The Citadel gate is open.'], rw: RW(42, 1.6, { items: { t5_ring: 1 } }) });
  S('M35', { n: 'The Quiet Court', ch: 8, giver: 'kaye', lv: 45, pre: 'M34', kind: 'Story',
    offer: ['Marshal Kaye|Inside, the sound drops out. Spells flicker. Three rooms: a room of loss, a room of fire, a room of regret.', 'Marshal Kaye|Walk them. Leave something behind in each. Then come out and tell me what you left.'], accept: 'Enter the Citadel of Hush and walk the three rooms.', hint: 'Clear the three rooms of the Citadel: loss, fire, regret.',
    steps: [K('hush_knight', 4, 'The room of loss: defeat the hush knights'), K('whisper_shade', 4, 'The room of fire: defeat the whisper shades'), K('silent_bell', 3, 'The room of regret: defeat the silent bells'), Ta('kaye', 'Tell Kaye what you left in the rooms', ['Marshal Kaye|Well? What did you leave behind?'], [{ t: 'Fear of losing', flag: 'left_loss', say: ['Marshal Kaye|A good thing to lose.'] }, { t: 'Anger', flag: 'left_fire', say: ['Marshal Kaye|A hard thing to put down.'] }, { t: 'Regret', flag: 'left_regret', say: ['Marshal Kaye|The hardest of all. Well done.'] }])],
    done: ['Marshal Kaye|Vesper waits.'], rw: RW(45, 1.6, { items: { t5_neck: 1 } }) });
  S('M36', { n: 'Vesper Nhal', ch: 8, giver: 'kaye', lv: 47, pre: 'M35', kind: 'Story',
    offer: ['Marshal Kaye|The last stair leads to her court. She will speak before she strikes.', 'Marshal Kaye|Listen. Then do what you have to do.'], accept: 'Climb to the court at the top of the Citadel.', hint: 'Defeat Vesper Nhal in the court of the Citadel.',
    steps: [K('vesper', 1, 'Defeat Vesper Nhal'), Ta('kaye', 'Return to Kaye', ['Vesper Nhal|Everyone who ever loved a fire has cried over the ash. I only made it stop.', 'Elder Maren|You made it stop for everyone, Ves. Even the ones who wanted to cry.', 'Marshal Kaye|...It is quiet. The good kind.'])],
    done: ['Marshal Kaye|One thing left. The Hush itself.'], rw: RW(47, 2, { items: { t5_sword: 1, t5_neck: 1 } }) });
  S('M37', { n: 'The Last Ember', ch: 8, giver: 'elder', lv: 48, pre: 'M36', kind: 'Story',
    offer: ['Elder Maren|There is a last choice, and it is yours. Face the Hush at the top. Then come home and tell me which way you will go.'], accept: 'Defeat the Hush in the court, then return to Maren.', hint: 'Defeat the Hush in the Citadel, then return to Maren.',
    steps: [K('the_hush', 1, 'Defeat the Hush'), Ta('elder', 'Return to Maren and choose', ['Elder Maren|The Hush is quiet. But it is a kind of quiet that waits.', 'Elder Maren|You can Relight: give your spark to Emberfall. You stay, warm and still, and the town is safe.', 'Elder Maren|Or you can Share: the spark splits into seven, and you walk the roads to every fallen town.'], [{ t: 'Relight (stay with the Ember)', flag: 'end_relight', say: ['Elder Maren|Then I will keep the door open for you, always.'] }, { t: 'Share (walk the seven roads)', flag: 'end_share', say: ['Elder Maren|Then I will keep the road warm behind you.'] }])],
    done: ['Elder Maren|However it goes, you were here, and it was warm.'], rw: RW(48, 3, { title: 'Kindling', items: { t5_ring: 1 } }) });
  S('M38', { n: 'Embers Rekindled II: Home', ch: 8, giver: 'elder', lv: 48, pre: 'M37', kind: 'Story',
    offer: ['Elder Maren|The town wants to say something to you. Go and hear them, one by one.'], accept: 'Speak with seven friends in Emberfall.', hint: 'Speak with Hale, Aldis, Pim, Kestrel, Garrow, Brenn and Tilda.',
    steps: [Ta('hale', 'Speak with Captain Hale', ['Captain Hale|The wall holds. You held it first.']), Ta('aldis', 'Speak with Priestess Aldis', ['Priestess Aldis|The dawn is warm. It is yours too.']), Ta('pim', 'Speak with Pim', ['Pim the Apprentice|I cast a spell today! Small. It worked.']), Ta('kestrel', 'Speak with Kestrel', ['Kestrel the Hunter|Hunters stay quiet. You made me say things.']), Ta('garrow', 'Speak with Garrow', ['Garrow the Smith|Forge is lit. Come make something with me.']), Ta('brenn', 'Speak with Brenn', ['Guildmaster Brenn|Hunts are on the board. Hard ones. You will like them.']), Ta('innkeeper', 'Speak with Tilda', ['Tilda the Innkeeper|The first round is on the house. Always.']), Ta('elder', 'Speak with Maren', ['Elder Maren|I will walk with you, if you will have me.', 'Elder Maren|The Hearth Tier is open. Walk the story again, if you like.'])],
    done: ['Elder Maren|Go well. Come home.'], rw: RW(49, 4, { trust: 'maren', flags: ['newgameplus', 'postgame'], title: 'Hearthkeeper' }) });
})();
