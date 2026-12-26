// Everything Shwimp Valley knows about itself: cats, buildables, pitches, hats, scrapbook.

export const BUILD = [
  { id: 'sprout', name: 'Shrimp sprout', cost: { shrimp: 1 }, icon: 'sprout0', cozy: 0, need: 'farm', text: 'Purr at it daily. Two nights later: a shrimp tree.' },
  { id: 'box', name: 'Box home', cost: { card: 4 }, icon: 'box', cozy: 1, need: 'boxes', text: 'If it fits, a stray sits. One cat per box. Happy cats will want a nicer one.' },
  { id: 'petter', name: 'Automated petter', cost: { twig: 6, shrimp: 4 }, icon: 'petter', cozy: 2, need: 'petting', text: 'Purrs at every plant within 2 tiles, each morning.' },
  { id: 'cane', name: 'Candy cane', cost: { twig: 1 }, icon: 'cane', cozy: 1, need: 'boxes', text: 'Not food. Licked anyway.' },
  { id: 'snowcat', name: 'Snow cat', cost: { twig: 2 }, icon: 'snowcat', cozy: 2, need: 'boxes', text: 'Holds very still. Excellent listener.' },
  { id: 'yarn', name: 'Yarn ball', cost: { card: 1, twig: 1 }, icon: 'yarn', cozy: 2, need: 'boxes', text: 'Enrichment.' },
  { id: 'lantern', name: 'Lantern', cost: { twig: 3 }, icon: 'lantern', cozy: 2, need: 'boxes', text: 'A small sun for after dinner.', light: 46 },
  { id: 'post', name: 'Scratching post', cost: { twig: 2, card: 1 }, icon: 'post', cozy: 3, need: 'boxes', text: 'Saves the furniture. Allegedly.' },
  { id: 'pineS', name: 'Tiny tree', cost: { twig: 4 }, icon: 'pineS', cozy: 3, need: 'boxes', text: 'Already planning to climb it.' },
  { id: 'gift1', name: 'Mystery gift', cost: { card: 2 }, icon: 'gift1', cozy: 2, need: 'boxes', text: 'The box is the gift.' },
  { id: 'fire', name: 'Campfire', cost: { twig: 6 }, icon: 'fire', cozy: 4, need: 'boxes', text: 'Cats gather here at night to judge you.', light: 64 },
  { id: 'rockets', name: 'Box of rockets', cost: { card: 2, twig: 1, shrimp: 1 }, icon: 'rockets', cozy: 2, need: 'rockets', text: 'Six a night, after dark. Refills by morning. Don’t ask how.' },
  { id: 'flower', name: 'Flower', cost: { twig: 1 }, icon: 'flower0', cozy: 1, need: 'flowers', text: 'Plant it, purr at it, sniff it. In that order.' },
  { id: 'gnome', name: 'Shrimp gnome', rare: 1, cost: {}, icon: 'gnome', cozy: 3, text: 'He knows something. He’s waiting for you to ask.' },
  { id: 'pinwheel', name: 'Pinwheel', rare: 1, cost: {}, icon: 'pinwheel0', cozy: 3, text: 'Goes round. That’s all of it. That’s plenty.' },
  { id: 'fence', name: 'Fence', cost: { twig: 1 }, icon: 'fence', cozy: 0, need: 'boxes', text: 'Keeps nothing out. It is a fence and we are cats.' },
];
// Castle furniture. `w` is how many tiles wide a piece stands; `wall` pieces hang instead.
export const FURN = [
  { id: 'banner', name: 'Sock flag', cost: { card: 2, twig: 1 }, w: 1, wall: 1, cozy: 1, text: 'Goes on the wall. The other sock is at large.' },
  { id: 'ballpit', name: 'Ball pit', cost: { card: 8, twig: 2 }, w: 3, cozy: 4, text: 'Seats two. Nobody has found the bottom.' },
  { id: 'tower', name: 'Cat tower', cost: { twig: 10, card: 4 }, w: 2, cozy: 4, text: 'For looking down on people. Seats two.' },
  { id: 'blanket', name: 'Heated blanket', cost: { card: 3, shrimp: 2 }, w: 2, cozy: 3, text: 'A little energy, once a day. Good luck leaving.' },
  { id: 'tunnel', name: 'Crinkle tunnel', cost: { card: 6 }, w: 2, cozy: 3, text: 'In one end, out the other. Science.' },
  { id: 'bowl', name: 'Royal bowl', cost: { card: 2, shrimp: 3 }, w: 1, cozy: 2, text: 'One free snack a day. Fills your energy.' },
  { id: 'lightpole', name: 'String lights', cost: { twig: 4, card: 1 }, w: 1, cozy: 2, text: 'Glows in the evening. Do not eat.', light: 46 },
  { id: 'statue', name: 'Heroic shrimp', cost: { twig: 8, shrimp: 6 }, w: 1, cozy: 3, text: 'He gave everything. Mostly to Shwimp.' },
  { id: 'trophy', name: 'Trophy', cost: { shrimp: 5 }, w: 1, cozy: 2, text: 'For being Shwimp. Undefeated.' },
  { id: 'arcade', name: 'Fun machine', rare: 1, cost: {}, w: 2, cozy: 5, text: 'Lucky’s arcade machine, retired. Free plays forever.', light: 34 },
  { id: 'gramophone', name: 'Gramophone', rare: 1, cost: {}, w: 2, cozy: 5, text: 'Every song in the valley, whenever you like.' },
  { id: 'tank', name: 'Terrence', rare: 1, cost: {}, w: 2, cozy: 5, text: 'A shrimp. Not food. He has a name now, so that’s that.' },
  { id: 'cuckoo', name: 'Cuckoo clock', rare: 1, cost: {}, w: 1, wall: 1, cozy: 4, text: 'Gerald says the bird inside is his cousin.' },
  { id: 'moonlamp', name: 'Moon lamp', rare: 1, cost: {}, w: 1, cozy: 4, text: 'A bit of moon. Vincent has been informed.', light: 64 },
  { id: 'cthrone', name: 'Cardboard throne', cost: { card: 6, twig: 4 }, w: 2, cozy: 3, text: 'A spare. In case of a second monarch.' },
].map(f => ({ ...f, icon: f.id, den: 1 }));
export const BY_ID = Object.fromEntries([...BUILD, ...FURN].map(b => [b.id, b]));

export const JOBS = {
  fisher: { name: 'Shrimp swatter', text: 'Swats shrimp out of the ice holes.' },
  farmer: { name: 'Purr farmer', text: 'Purrs at plants and harvests shrimp trees.' },
  gatherer: { name: 'Scrap scout', text: 'Brings back twigs and cardboard.' },
  napper: { name: 'Nap specialist', text: 'Naps. Raises cozy by 5. Somehow essential.' },
};

// Keys are the original names. Saves and art files (face-biscuit.png and so on) use them, so only change `name`.
export const CATS = {
  biscuit: { name: 'Kevin', likes: 'fisher', cozy: 0, hat: 'elf', tag: 'Orange. One brain cell, well loved.',
    intro: ['Hi! I smelled a box!', 'Is this box for sitting? I am SO good at sitting.', 'I can also hit water with my hand. Does that help?'],
    chat: ['I made eye contact with a fish today. We are friends now. Then I ate him.', 'Today is my turn with the brain cell!', 'I kneaded the snow. It did not become bread.', 'Do you think shrimp know they are shrimp?', 'I ran into the pond sign. We talked it out.'],
    h3: ['You are my best friend. Also the box is my best friend. You can share.'],
    h5: ['I made this hat out of a sock I found.', 'I think it was Catherine’s sock. Merry Christmas!'] },
  mochi: { name: 'Susan', likes: 'farmer', cozy: 3, hat: 'bow', tag: 'Quiet. White as snow, easily misplaced.',
    intro: ['…oh. You can see me?', 'I have been standing here for forty minutes.', 'I’m good with plants. They don’t talk loudly.'],
    chat: ['The shrimp trees hum a little, if you put your ear on them.', 'I sat in the snow and three cats walked over me. It was nice.', 'Sprouts like low purrs. About a D flat.', 'Denise asked if I was a snow cat. I said yes. It was easier.', '…thank you for checking on me.'],
    h3: ['I named a sprout after you. It is the loud one.'],
    h5: ['I sewed you something. Please don’t make a big thing of it.', '…you can make a small thing of it.'] },
  pickles: { name: 'Denise', likes: 'gatherer', cozy: 7, hat: 'box', tag: 'Calico. Chaos with receipts.',
    intro: ['Nice valley. Shame if someone knocked it off a table.', 'I’m Denise. I find things. Sometimes before they’re lost.', 'I’ll take the box. I’ve already put my stuff in it.'],
    chat: ['I didn’t do it. What did you hear?', 'I pushed a rock into the pond. Then I pushed another rock. Productive day.', 'You know the mailbox opens from the back?', 'I have eleven keys and I don’t know what any of them open.', 'If Catherine asks, we were at the hot spring.'],
    h3: ['You’re on my list. The good list. There’s also another list.'],
    h5: ['It’s a box. For your head.', 'I know. I’m a genius.'] },
  beans: { name: 'Professor Leonard', likes: 'farmer', cozy: 12, hat: 'top', tag: 'Tuxedo. Tenured at nothing.',
    intro: ['Ah. A colony. I have read about these.', 'Professor Leonard. My field is fields. Also naps, and the overlap.', 'I found a race condition in your fence. I won.'],
    chat: ['My paper on box topology was rejected. The reviewers were dogs.', 'Observe: I push the cup. The cup falls. Replicated nine times.', 'Schrödinger and I no longer speak.', 'A shrimp tree is technically a crustacean orchard. I will not be taking questions.', 'I am always dressed for a gala. No one has invited me to a gala.'],
    h3: ['I have cited you in my latest work. You are footnote four.'],
    h5: ['I hereby confer on you an honorary doctorate in Shrimp.', 'The hat is a rental. Keep it.'] },
  waffles: { name: 'Barbara', likes: 'fisher', cozy: 18, hat: 'antlers', tag: 'Siamese. No indoor voice. No outdoor voice.',
    intro: ['HELLO. IS THIS THE PLACE WITH THE SHRIMP.', 'I AM BARBARA. I HAVE BEEN WALKING FOR A LONG TIME AND NARRATING IT.', 'I WILL TAKE ONE BOX PLEASE.'],
    chat: ['IT IS THREE IN THE AFTERNOON. I JUST THOUGHT YOU SHOULD KNOW.', 'I WAS WHISPERING JUST NOW. COULD YOU TELL?', 'THE POND ECHOES. WE HAVE BEEN CHATTING.', 'SOMETIMES I YELL IN AN EMPTY ROOM. FOR THE ACOUSTICS.', 'YOU ARE DOING A GREAT JOB. I SAID, A GREAT JOB.'],
    h3: ['I TOLD EVERYONE YOU ARE MY FAVOURITE. THEY HEARD ME.'],
    h5: ['THESE ANTLERS ARE FOR YOU.', 'i wanted you to have something quiet.'] },
  void: { name: 'Vincent', likes: 'napper', cozy: 24, hat: 'halo', tag: 'A small piece of the night, off duty.',
    intro: ['You looked into the box. I was already in it.', 'I am Vincent. I have crossed your path nine times today. You’re welcome.', 'I require warmth, shrimp, and to be mistaken for a sweater.'],
    chat: ['The moon and I have an arrangement.', 'I knocked a star down once. You people call it a meteor.', 'People say I am bad luck. People also say I am a sweater.', 'At midnight I will run very fast down no hallway in particular.', 'I am looking at something behind you. Don’t worry about it.'],
    h3: ['I stared into you. You stared back. I found that polite.'],
    h5: ['I found this ring of light. It was not doing anything.', 'It suits you. That’s the joke.'] },
  reginald: { name: 'Sir Reginald Pemberton', likes: 'gatherer', cozy: 31, hat: 'crown', tag: 'Knight. Mostly fluff, by volume.',
    intro: ['Halt! Who goes— ah. You live here.', 'Sir Reginald Pemberton, of the Laundry Basket Pembertons.', 'I pledge my sword to this valley. I do not have a sword. I have a stick.'],
    chat: ['I defended the plaza from a leaf.', 'A knight kneels for no one. My knees also don’t do that.', 'I spent the morning brushing. Then the afternoon. It is now evening.', 'In my youth I fought a vacuum. We both lost.', 'What a noble box. It has corners and everything.'],
    h3: ['Should you ever be menaced by a cucumber, call my name.'],
    h5: ['A strange capybara in a pond gave me this crown.', 'It is no basis for a system of government, but it’s yours.'] },
  nugget: { name: 'Doug', likes: 'napper', cozy: 38, hat: null, tag: 'Kitten. Eleven weeks old. Has a plan.',
    intro: ['Are you the shrimp lady?', 'I’m Doug. I’m eleven weeks old, so I have a lot of experience.', 'I’m going to live here now. I already told my mom. She’s a blanket.'],
    chat: ['I climbed a tree! I live there now! Never mind!', 'When I grow up I’m gonna be a truck.', 'I fought my tail and it cheated.', 'Do you have games on your phone?', 'I’m not tired! I’m not… zzz.'],
    h3: ['I drew you! That’s you, that’s a shrimp, and that’s a truck.'],
    h5: ['I was saving this. But you can have it.', 'It’s the shiniest one I ever found.'] },
};
export const CAT_ORDER = Object.keys(CATS);

export const HATS = {
  santa: ['Santa hat', 'Check the mailbox on day one'], shrimp: ['Shrimp, asleep', 'Swat a golden shrimp'], elf: ['Sock elf', 'Five hearts with Kevin'],
  bow: ['Hand-sewn bow', 'Five hearts with Susan'], box: ['Tiny box', 'Five hearts with Denise'], top: ['Doctorate', 'Five hearts with Professor Leonard'],
  antlers: ['Quiet antlers', 'Five hearts with Barbara'], halo: ['Borrowed halo', 'Five hearts with Vincent'], crown: ['Pond crown', 'Five hearts with Sir Reginald'], party: ['Party hat', 'Stay up on New Year’s Eve'], flower: ['Flower crown', 'Host the spring picnic'],
  cone: ['Traffic cone', 'Score eight on Lucky’s machine'], nest: ['Occupied nest', 'Win a standoff with Gerald'], lily: ['Lily pad', 'Buy it from Marge, in twigs'],
  lint: ['Tame dust bunny', 'Meet whoever lives under the castle'],
};

// scrapbook: [title, caption, hint]
export const CARDS = {
  'who-me': ['Who, me?', '“What shrimp?”', 'Begin a life of crime.'],
  'by-appointment': ['By appointment only', 'You had no appointment. You had a shrimp.', 'Meet the CEO.'],
  'plaid-throne': ['The plaid throne', 'It has a handle. Nobody asks why.', 'Finish your first assignment.'],
  'approved': ['Stamp of approval', 'Approved. The stamp is loud on purpose.', 'Finish a pitch.'],
  'shrimp-farming': ['Shrimp farming', 'Step one: shrimp. Step two: dirt. Step three: more shrimp.', 'Pitch a farm.'],
  'box-expansion': ['Box expansion', 'Phase one is a box. Phase two is a much bigger box.', 'Pitch housing.'],
  'automated-petting': ['Automated petting', 'Two pats per second. Industry leading.', 'Pitch a robot.'],
  'quarterly-results': ['Quarterly results', 'Line goes up. Line is made of shrimp.', 'Pitch the numbers.'],
  'box-inspector': ['Box inspector', 'Catherine tested the box personally. For four hours.', 'Build a box, then see Catherine.'],
  'executive-assistant': ['Executive assistant', 'Your duties: belly.', 'Give Catherine a shrimp.'],
  'dont-tell-anyone': ['Don’t tell anyone', 'She allowed it. You saw nothing.', 'Give Catherine three shrimp.'],
  'personal-space': ['Personal space', 'It was right there. It was moving.', 'Bother Catherine.'],
  'ear-tap': ['Ear tap', 'Tap. Tap. Tap.', 'Bother Catherine again.'],
  'room-for-two': ['Room for two', 'There’s a top half to this chair and it’s yours.', 'Keep bothering Catherine.'],
  'royal-audience': ['Royal audience', 'There can be only one crown. She took it. She gave it back.', 'Wear a crown to the office.'],
  'sleep-mode': ['Sleep mode', 'The CEO is in a very soft meeting.', 'Visit the office late at night.'],
  'double-snooze': ['Double snooze', 'Best merge of the year.', 'Join that meeting.'],
  'nap': ['Shwimp’s nap', 'Zzz… dreaming of kibble.', 'Take a nap.'],
  'boop': ['Nose boop', 'Blep. Hold my nose if you dare.', 'Boop Shwimp.'],
  'watch': ['On watch', 'You stopped moving. So did she. It’s a contest.', 'Stand very still.'],
  'peeking': ['Big catch', 'You should see the one that got away. It was a boot.', 'Swat a golden shrimp.'],
  'shrimp-heist': ['Shrimp heist', 'She took the shrimp and ran.', 'The feast barrel is unguarded…'],
  'hacker': ['Keyboard duty', 'Certified Gremlin. Cleared for unsupervised keyboard access.', 'ShwimpOS has secrets.'],
  'code-review': ['Code review', 'Approved. I sat on the keyboard and the tests still pass.', 'Ask ShwimpOS for a review.'],
  'keyboard-crime': ['Keyboard crime', 'Five keys, one culprit, zero remorse.', 'Find the five lost keycaps.'],
  'working-late': ['Working late', 'The lamp was still on.', 'See Christmas Eve.'],
  'out-of-office': ['Out of office', 'You can’t send email if there’s a cat on it.', 'See Christmas Eve.'],
  'special-delivery': ['Special delivery', 'To: Shwimp. From: nobody. (It was Catherine.)', 'Reach Christmas morning.'],
  'snap-biscuit': ['Leaf of the day', 'He says it put up a fight.', 'Do two favors for Kevin.'],
  'snap-mochi': ['Good morning', 'Susan is the one waving. Look closely.', 'Do two favors for Susan.'],
  'snap-pickles': ['A study on gravity', 'Peer reviewed by the floor.', 'Do two favors for Denise.'],
  'snap-beans': ['The co-authors', '“Trees. Why Are They Like That.” Volume one.', 'Do two favors for Professor Leonard.'],
  'snap-waffles': ['Live at the campfire', 'One night only. Audible for three.', 'Do two favors for Barbara.'],
  'snap-void': ['The shared nap', 'There are two cats in this picture. Count the eyes. You can’t.', 'Do two favors for Vincent.'],
  'snap-reginald': ['The siege that wasn’t', 'Safe from the left.', 'Do two favors for Sir Reginald.'],
  'snap-nugget': ['Truck', 'Licensed, insured, eleven weeks old.', 'Do two favors for Doug.'],
  'snap-home': ['Upstairs, downstairs', 'It has a chimney. The mortgage is one shrimp.', 'Build a stray a deluxe box.'],
  'snap-castle': ['The court of Shwimp', 'First decree: more shrimp. Second decree: see first decree.', 'Hold court in the castle with three cats watching.'],
  'snap-picnic': ['The quarterly outdoor meeting', 'No agenda. No minutes. One blanket.', 'Host the spring picnic.'],
  'snap-newyear': ['Five, four, shrimp', 'Midnight. Nobody was asleep. Except Doug.', 'Light the fuse on New Year’s Eve.'],
  'snap-market': ['Open until midnight', 'It rolled in. It’ll roll out. It took twigs.', 'Buy something at the night market.'],
  'snap-lucky': ['The good lid', 'You may hold it. Two paws.', 'Do business with Lucky three times.'],
  'snap-gerald': ['Somebody nods back', 'He walked all the way here for this.', 'Do business with Gerald three times.'],
  'snap-marge': ['No rush', 'They have been sitting here since the last page.', 'Do business with Marge three times.'],
  'snap-gregory': ['Good job', 'Eleven years on the clock. First review: excellent.', 'Something is humming under the castle.'],
  'snap-ride': ['Licensed operator', 'Zero to nap in four seconds.', 'Make a friend under the castle, then climb on.'],
  'snap-family': ['The whole box district', 'Everyone looked at the camera except everyone.', 'Do every favor for every cat.'],
  'shwimp': ['Portrait of the artist', 'Oil on canvas. Shrimp on head.', 'Fill every other page.'],
};

// Pitches to the CEO. `need` rows are [label, current, target].
export const QUESTS = [
  { id: 'swat', title: 'What shrimp?', tip: 'Swat shrimp at the ice holes in the pond, southeast.',
    need: s => [['Shrimp swatted', s.tot.fish, 5]], pay: 5,
    done: [['plaid-throne', 'catherine-ceo', ['Five shrimp. The barrel is no longer empty. It is merely embarrassing.', 'Sit. You look like you have an idea. I dislike that look.']]],
    },
  { id: 'farm', unlock: 'farm', title: 'Pitch: shrimp farming', tip: 'Press B to plant sprouts. Purr at each one every day.',
    pitch: [['shrimp-farming', 'shwimp', ['What if… shrimp grew on trees?', 'You put one shrimp in dirt. You purr at it. Tree happens. I drew a chart.']], ['shrimp-farming', 'catherine-ceo', ['Shrimp do not grow on trees.', '…', 'Who approved the potted one? Why is it working? Fine. Here are three starter shrimp.']]],
    give: { shrimp: 3 }, need: s => [['Shrimp harvested from trees', s.tot.harvest, 6]], pay: 4,
    done: [['approved', 'catherine-ceo', ['Tree-grown. Free range. Slightly minty.', 'Approved.']]] },
  { id: 'boxes', unlock: 'boxes', title: 'Pitch: box expansion', tip: 'Build box homes and decorate. Strays notice cozy places.',
    pitch: [['box-expansion', 'shwimp', ['Phase one: a box. Phase two: a box with a cat in it.', 'The cat does the work. I supervise from a different box.']], ['box-expansion', 'catherine-ceo', ['You want to hire staff so you can nap.', 'That is the first competent thing you have ever said. Take the office cardboard.']]],
    give: { card: 8, twig: 4 }, need: s => [['Cats moved in', residents(s), 2]], pay: 0,
    done: [['approved', 'catherine-ceo', ['Two residents. One of them fell asleep in my in-tray.', 'It improved the in-tray. Approved.']]] },
  { id: 'petting', unlock: 'petting', title: 'Pitch: automated petting', tip: 'Petters purr at plants for you, each morning.',
    pitch: [['automated-petting', 'shwimp', ['Purring at plants all day is hard on my throat.', 'Behold: The Hand.']], ['automated-petting', 'catherine-ceo', ['No.', '…It does the ears?', 'For research, build two. Put one near nothing in particular. Near my window, say.']]],
    give: { twig: 6 }, need: s => [['Petters built', s.objs.filter(o => o.t === 'petter').length, 2], ['Cozy', cozy(s), 16]], pay: 0,
    done: [['approved', 'catherine-ceo', ['I have audited the machine. For ninety minutes. With my face.', 'Approved. Do not write that down.']]] },
  { id: 'quarter', title: 'Pitch: quarterly results', tip: 'Give each cat the job they like. Happy cats work faster.',
    pitch: [['quarterly-results', 'shwimp', ['Small shrimp. Medium shrimp. LARGE shrimp.', 'Any questions?']], ['quarterly-results', 'catherine-ceo', ['One. Christmas dinner for the whole valley takes forty shrimp.', 'We have a barrel you keep visiting at night. Fill it. Then we talk about phase two.']]],
    need: s => [['Shrimp for the feast', s.shrimp, 40], ['Cats moved in', residents(s), 4]], pay: 40,
    done: [['approved', 'catherine-ceo', ['Forty. I counted twice, because it’s you.', 'The feast is on. Approved. Approved, approved.']]] },
  { id: 'castle', unlock: 'castle', title: 'Pitch: phase two', tip: 'Build the castle at the billboard, south of the plaza.',
    pitch: [['box-expansion', 'shwimp', ['Remember phase two?', 'It has towers. It has a flag. Everyone fits.']], ['box-expansion', 'catherine-ceo', ['Every winter I sign off on boxes. Sensible ones.', 'Build the castle, Shwimp.']]],
    give: { card: 6, twig: 4 }, need: s => [['Box castle built', s.flags.castle ? 1 : 0, 1]], pay: 0,
    done: [['approved', 'catherine-ceo', ['I can see it from my window. It’s structurally ridiculous.', 'Go enjoy it. It’s nearly Christmas. I just have a few emails left.']]] },
  { id: 'eve', title: 'Christmas Eve', tip: 'Everyone is gathering outside. Everyone but one. Visit the office after 6 pm.',
    need: s => [['Get Catherine to log off', s.flags.eve ? 1 : 0, 1]], pay: 0, done: [] },
];
// `hearts` is what the resident needs before they ask. `work` multiplies how long a job takes.
export const HOMES = {
  1: { name: 'box home', work: 1, cozy: 0 },
  2: { name: 'roomier box', hearts: 2, cost: { card: 6, twig: 4 }, work: .85, cozy: 2, perk: 'More cozy, and a well-rested cat works faster.' },
  3: { name: 'deluxe box', hearts: 4, cost: { card: 12, twig: 8, shrimp: 5 }, work: .7, cozy: 4, perk: 'Even more cozy, even faster work, and a pantry: this cat makes their own breakfast.' },
};
export const CASTLE_COST = { card: 24, twig: 16 };

export function residents(s) { return Object.values(s.cats).filter(c => c.in).length; }
export function cozy(s) {
  const n = {}; let v = 0;
  for (const o of s.objs) { n[o.t] = (n[o.t] || 0) + 1; const c = BY_ID[o.t]?.cozy || 0; v += (n[o.t] <= 3 ? c : n[o.t] <= 6 ? c / 2 : 0) + (o.lv ? HOMES[o.lv].cozy : 0); }
  const d = {}; for (const o of s.den || []) { d[o.t] = (d[o.t] || 0) + 1; v += d[o.t] <= 2 ? BY_ID[o.t].cozy : d[o.t] <= 4 ? BY_ID[o.t].cozy / 2 : 0; }
  for (const c of Object.values(s.cats)) if (c.in) v += 1 + (c.job === 'napper' ? 5 : 0);
  if (s.flags.castle) v += 15;
  return Math.floor(v);
}

export const SIGNS = {
  sign_farm: ['SHRIMP FARM (PROPOSED)', 'Lovely open dirt. Well, snow. Dirt is under there somewhere.', 'Lovely open dirt. We found it. It was under there.'],
  sign_boxes: ['BOX DISTRICT', 'No dogs. No vacuums. Cucumbers by permit only.'],
  sign_pond: ['POND', 'Ice is slippery. The shrimp know this. The shrimp are counting on this.', 'Water is wet. Please use the dock. The shrimp voted against the dock.'],
  sign_woods: ['WHISPERING WOODS', 'Trees may be scratched once daily. Please take turns.'],
  sign_spring: ['HOT SPRING', 'It is a bath. We are cats. Admire from a distance.'],
};
export const CAPY = [
  ['Mm.'], ['The water is warm. The orange is warm. I am warm.'], ['You run around a lot, small one. The shrimp will still be there. Shrimp have nowhere to be.'],
  ['Everyone asks how I got here. No one asks how I am. I am very good, thank you.'], ['Scratch a tree. Nap in the snow. Say hello to someone. That is a full day.'],
];
export const KEY_HINTS = ['One key sits where the sun sets on this very spring.', 'One hides behind the company. Literally behind it.', 'One rests past the ice, on the far southeastern shore.', 'One is where the northeast path gives up. Keep going.', 'One is alone in the southwest corner. It likes it there.'];
export const MAIL = [
  ['A package! It’s full of… more package.', 'You keep the cardboard. Obviously.'], ['“Dear Resident: your vacuum cleaner has shipped.”', 'You bury the letter. The box is nice, though.'],
  ['A cat bed, orthopaedic, four stars.', 'You discard the bed and keep the box.'], ['“Season’s greetings from the pond. We know what you did. —The Shrimp”', 'Good cardstock.'],
  ['A single oven mitt.', 'You don’t own an oven. You own a mitt now.'], ['“You may already be a winner!”', 'You already knew that.'],
];
export const REVIEWS = ['Approved. I sat on the keyboard and the tests still pass.', 'Changes requested. Move the mouse closer to the edge of the desk.', 'Found a race condition. I won.', 'This branch is fine. I climbed it myself.', 'Please squash your commits. I’ll handle the bugs.'];
