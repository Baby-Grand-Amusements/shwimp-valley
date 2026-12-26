// The night market: every third evening a stall rolls into the plaza, with one odd traveler behind the counter.
import { S, save, can, spend } from './state.js';
import { CATS, HATS, BY_ID, QUESTS, residents } from './data.js';
import { sfx } from './audio.js';
import { say, choose, scene as cut, toast, shop } from './ui.js';
import * as UI from './ui.js';
import { isEve } from './newyear.js';
import { arcade } from './arcade.js';
import { standoff } from './standoff.js';

const T = 16, OPEN = 17 * 60, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], tileC = t => t * T + 8, key = (x, y) => x + ',' + y;
const CROWD = [[-2, 2], [2, 2], [-4, 2], [4, 2], [-3, 1], [3, 1], [-3, 3], [-5, 3], [5, 1], [-5, 1]]; // any further south is behind the castle
export const TRAVELERS = {
  lucky: { name: 'Lucky', news: 'A raccoon is unloading something with a plug.',
    intro: ['Evening. Name’s Lucky. I find things.', 'Some of them were lost. Some of them just weren’t being watched.', 'Found a whole arcade machine last week. Three shrimp a go. Don’t ask where the arcade is.'],
    hello: ['Everything here fell off something. I didn’t ask what.', 'I washed all of it. Twice. I can’t stop washing it.', 'That lid’s not for sale. That’s my good lid.'], bye: 'If anyone asks, I was a cat.', play: 'Play the machine (3 shrimp)',
    stock: [
      { id: 'sack', name: 'Mystery sack', icon: 'sack', cost: { shrimp: 6 }, daily: 1, text: 'It’s heavier than it looks. Or lighter. No refunds.' },
      { id: 'gnome', cost: { card: 12 } }, { id: 'arcade', cost: { shrimp: 40 } }] },
  gerald: { name: 'Gerald', news: 'A pigeon walked in from the road. Walked.',
    intro: ['Coo. Gerald. I’ve been to a city.', 'I hear things. People drop bread and secrets. I pick up both.', 'I’ve also never lost a staring contest. You look like you’ve got opinions about that.'],
    hello: ['I can fly. I walked. I like being asked about it.', 'Somebody in this valley said something about somebody. Interested?', 'My head does this on its own. Don’t read into it.'], bye: 'You didn’t hear it from me. You heard it from a different pigeon.', play: 'Challenge him to a standoff',
    stock: [
      { id: 'gossip', name: 'Fresh gossip', icon: 'note', cost: { shrimp: 2 }, daily: 1, text: 'One secret about someone you know. Slightly pecked.' },
      { id: 'cuckoo', cost: { shrimp: 25 } }, { id: 'tank', cost: { shrimp: 30 } }] },
  marge: { name: 'Marge', news: 'A very old turtle is arriving. She has been arriving since Tuesday.',
    intro: ['Hello, dear. I’m Marge. I set out for this market in the autumn.', 'I don’t say which autumn.', 'I only take twigs. Shrimp go off. You can count on a twig.'],
    hello: ['You’re bigger than last time. Or I’m closer.', 'No rush, dear. I’ve never once been in one.', 'I knew this pond when it was a puddle with ambitions.'], bye: 'See you soon, dear. Soon is a big word where I’m from.',
    stock: [
      { id: 'tea', name: 'Slow tea', icon: 'tea', cost: { twig: 5 }, daily: 1, text: 'Fills your energy. Time walks instead of running until you sleep.' },
      { id: 'pinwheel', cost: { twig: 8 } }, { id: 'moonlamp', cost: { twig: 20 } }, { id: 'gramophone', cost: { twig: 30 } }, { id: 'hat_lily', hat: 'lily', cost: { twig: 25 } }] },
};
const ORDER = Object.keys(TRAVELERS);
const GOSSIP = {
  biscuit: 'Biscuit waves at his reflection in the pond. He thinks it’s a neighbour. He thinks the neighbour is lovely.', mochi: 'Mochi has been humming the same song all week. It’s about you. It’s very short.', pickles: 'Pickles has your left sock. You don’t wear socks. That’s what worries me.', beans: 'Professor Beans reads to the sprouts at night. He does the voices.',
  waffles: 'Waffles practises whispering behind the big rocks. I could hear it from the city.', void: 'Void sits outside Nugget’s box until the kitten’s asleep. Then vanishes. You’ll deny you know this.', reginald: 'Sir Reginald told a pine tree he’s afraid of the wind. The pine tree told me.', nugget: 'Nugget tells everyone you’re an aunt. Then asks what an aunt is.',
};
const WORDS = {
  biscuit: 'I bought a leaf! It was free! I tipped!', mochi: '…the lanterns are nice. I’m standing under the quiet one.', pickles: 'I sold him his own hat. Beautiful evening.', beans: 'I am conducting a price survey. The price of everything is “shrimp.”',
  waffles: 'I ASKED IF THEY HAD ANYTHING QUIET. THEY SAID NOT ANY MORE.', void: 'A market at night. Finally, sensible hours.', reginald: 'I am guarding the stall. From the front. Where the snacks are.', nugget: 'I have ONE button and I’m going to buy a TRUCK.',
};
const SCENES = { lucky: ['lucky', ['You’re all right, cat.', 'I don’t say this often: you can hold the lid. Two paws. Careful.']], gerald: ['gerald', ['I’ve been to a city. Tall. Loud. Nobody nods back.', 'You lot nod back.']], marge: ['marge', ['Sit a while, dear.', 'There. That’s the whole secret. I usually charge for it.']] };

// Is there a market on this day? Decided at dawn, so it never starts under someone's feet.
export const marketTonight = () => S.flags.mkDay === S.day;
export const planMarket = () => { if (!S.unlock.boxes || residents(S) < 1 || isEve() || S.flags.party === S.day || QUESTS[S.q]?.id === 'eve' || S.day < (S.flags.mkNext || 0)) return ''; S.flags.mkDay = S.day; S.flags.mkNext = S.day + 3; S.flags.mkWho = ORDER[(S.flags.mkN = (S.flags.mkN ?? -1) + 1) % ORDER.length]; return `Night market in the plaza this evening. ${TRAVELERS[S.flags.mkWho].news}`; };
export const marketHud = () => !marketTonight() ? '' : `<b>Night market</b><p>${S.min < OPEN ? 'This evening in the plaza, from five.' : `${TRAVELERS[S.flags.mkWho].name} is in the plaza until midnight.`}</p>`;

// mixed into the Valley scene
export const marketMethods = {
  // ---------------------------------------------------------------- the stall
  buildMarket() { for (const im of this.stall?.all || []) im.destroy(); this.stall = null; if (marketTonight() && S.min >= OPEN) this.openMarket(); },
  // three tiles in a row with room to stand in front, as close to the middle of the plaza as whatever got built there allows
  stallSpot() {
    const free = (x, y) => !this.solid(x, y) && !this.objSprites.has(key(x, y)), L = []; for (let y = 17; y < 24; y++) for (let x = 21; x < 37; x++) if (x > 30 || x + 2 < 29) L.push([x, y]); // never across the path to HQ
    return L.sort((a, b) => Math.hypot(a[0] - 32, a[1] - 19) - Math.hypot(b[0] - 32, b[1] - 19)).find(([x, y]) => [0, 1, 2].every(i => free(x + i, y) && free(x + i, y + 1)));
  },
  openMarket() {
    const at = this.stallSpot(), who = S.flags.mkWho; if (!at) { this.stall = { none: 1, all: [] }; return toast('The market cart couldn’t find a parking space. It left a note: “Tidy your plaza.”', 'lantern', 7000); }
    const [tx, ty] = at, x = tx * T + 24, y = (ty + 1) * T - 1, add = (f, dx, up, d) => this.add.image(x + dx, y - up, 'a', f).setOrigin(.5, 1).setDepth(y + d);
    const back = add('stall', 0, -2, -3), seller = add(who, who === 'marge' ? -1 : 0, 12, -2), front = add('stallf', 0, -2, 0), s = this.stall = { x, y, tx: tx + 1, ty, who, back, seller, front, all: [back, seller, front], bulbs: [] }; for (let i = 0; i < 3; i++) this.occ.set(key(tx + i, ty), s);
    for (let i = 0; i < 7; i++) { const b = this.add.image(x - 24 + i * 8, y - 36 + (i % 2), 'a', 'dot').setDepth(y + 1).setTint([0xff8f80, 0xffe37a, 0x8ff0aa, 0x9fd0ff][i % 4]); s.bulbs.push(b); s.all.push(b); }
    if (who === 'lucky') for (const [cx, cy] of [[tx + 3, ty], [tx - 1, ty]]) if (!this.solid(cx, cy) && !this.solid(cx, cy + 1) && !this.objSprites.has(key(cx, cy))) { s.box = { x: tileC(cx) + (cx > tx ? 3 : -3), y }; s.all.push(this.add.image(s.box.x, y, 'a', 'arcade').setOrigin(.5, 1).setDepth(y)); this.occ.set(key(cx, cy), s); break; }
    if (this.blocked(this.p.x, this.p.y) && !this.p.room) this.p.y = y + 14; // nobody gets a stall dropped on their head
  },
  marketTick(dt, time) {
    if (marketTonight() && !this.stall && S.min >= OPEN && !this.ending) { this.openMarket(); if (!this.stall.none) { const s = this.stall; for (let i = 0; i < 5; i++) this.poof(s.x + rnd(-26, 26), s.y - rnd(4, 40)); sfx('win'); toast(`The night market is open! ${TRAVELERS[s.who].name} is in the plaza until midnight.`, s.who, 7000); } }
    const s = this.stall; if (!s?.seller) return; s.seller.y = s.y - 12 + (s.who === 'gerald' ? (time % 1400 < 160 ? 1 : 0) : Math.sin(time / 700) > .3 ? 0 : 1); if (s.who === 'gerald' && time % 1400 < 160) s.seller.x = s.x - 1; else s.seller.x = s.x; if (s.who === 'lucky') s.seller.setFrame(time % 3700 < 170 ? 'lucky1' : 'lucky'); s.bulbs.forEach((b, i) => b.setVisible((Math.floor(time / 380) + i) % 4 !== 0));
  },
  marketLights(L) { const s = this.stall; if (s?.seller) { L.push([s.x, s.y - 14, 64], [s.x - 17, s.y - 33, 20], [s.x + 17, s.y - 33, 20]); if (s.box) L.push([s.box.x, s.y - 18, 34]); } },
  marketTargets(add) { const s = this.stall; if (!s?.seller) return; add(s.x, s.y - 3, `Talk to ${TRAVELERS[s.who].name}`, () => this.talkTraveler(), 34, 10); if (s.box) add(s.box.x, s.y - 3, 'Play (3 shrimp)', () => this.playArcade(), 22, 9); },
  // residents drift over once work is done
  browse(c) {
    const s = this.stall; if (!s?.seller || this.p.den || Math.random() < .25) return false; const free = CROWD.map(([a, b]) => [s.tx + a, s.ty + b]).filter(([a, b]) => !this.solid(a, b) && !Object.values(this.catsOn).some(o => o !== c && o.spot === key(a, b))), me = this.tileOf(c); if (!free.length) return false;
    const [a, b] = pick(free), p = me[0] === a && me[1] === b ? [] : this.route(...me, (x, y) => x === a && y === b, 4500); if (!p) return false; c.spot = key(a, b); c.task = { path: p, wait: rnd(7, 14), pose: pick(['u0', 'u0', 'sit', 'purr']), done: () => { if (Math.random() < .3) this.emote(c, pick(['note', 'heart', 'ask'])); } }; return true;
  },
  marketLine(c) { const k = 'mk' + c.id; if (!this.stall?.seller || S.flags[k]) return null; S.flags[k] = 1; return WORDS[c.id]; },

  // ---------------------------------------------------------------- business
  async talkTraveler() {
    const s = this.stall, who = s.who, D = TRAVELERS[who], P = S.trav[who] ??= { n: 0 }; this.face(s.x, s.y - 10); this.path = null; S.used.mk = 1; sfx('meow', who); if (!P.met) { P.met = 1; await say(who, D.intro); save(); }
    const line = D.hello[(P.h = (P.h ?? -1) + 1) % D.hello.length]; if (D.play) { const r = await choose(who, line, [D.play, 'See what’s for sale', 'Good night']); if (r === 2) return say(who, [D.bye]); if (r === 0) return who === 'lucky' ? this.playArcade() : this.duel(); }
    await shop({ who, name: D.name, line: { lucky: 'Take your time. Everything’s for sale except the lid.', gerald: 'Have a look. I’ll be watching. I can’t not, my eyes are on the sides.' }[who] || line, goods: () => D.stock.map(g => this.good(g)), buy: g => this.buy(who, g) });
    if (P.n && !S.cards.includes('snap-market')) await cut('snap-market', 'shwimp', ['A shop that comes to you.', 'This is what I’ve been saying about shops.']); await this.befriend(who); save();
  },
  good(g) { const f = BY_ID[g.id], got = g.hat ? S.hats.includes(g.hat) : g.daily && S.used['b-' + g.id]; return { ...g, name: g.name || f?.name || HATS[g.hat][0], icon: g.icon || f?.icon || 'hat_' + g.hat, text: g.text || f?.text || 'A hat. You know what hats are.', note: f ? `${f.den ? 'For the castle' : 'For outdoors'}${S.own[g.id] ? `. ${S.own[g.id]} waiting in Build.` : ''}` : g.hat ? 'A hat' : 'One a night', got: got && (g.hat ? 'Yours' : 'Sold out tonight'), ok: !got && can(g.cost) }; },
  // hands something over, and returns what the traveler says about it
  buy(who, g) {
    if (!can(g.cost)) return ''; spend(g.cost); S.trav[who].n++; sfx('get'); if (g.daily) S.used['b-' + g.id] = 1; let r;
    if (g.hat) { this.newHat(g.hat); r = 'It suits you, dear. It suited the pond, too.'; }
    else if (g.id === 'sack') { const x = Math.random(); if (x < .15) { S.shrimp += 10; r = 'A golden shrimp! Worth ten. …Wait. Give it— no. Fair’s fair.'; sfx('gold'); } else if (x < .3) { S.card++; r = 'It’s one oven mitt, in a box. You got the box. Good box.'; } else if (x < .6) { S.card += 14; r = 'Cardboard! Fourteen of it. That’s nearly a couch.'; } else { S.twig += 6; S.card += 6; r = 'Six twigs, six cardboard. Some assembly already un-assembled.'; } }
    else if (g.id === 'gossip') { const L = Object.keys(S.cats).filter(k => S.cats[k].in), id = L.sort((a, b) => (S.trav.gerald['g' + a] || 0) - (S.trav.gerald['g' + b] || 0))[0]; S.trav.gerald['g' + id] = (S.trav.gerald['g' + id] || 0) + 1; S.cats[id].h = Math.min(20, S.cats[id].h + 2); r = GOSSIP[id]; toast(`You understand ${CATS[id].name} a little better.`, `src:cards/face-${id}.png`, 5000); }
    else if (g.id === 'tea') { S.energy = 100; S.used.tea = 1; r = 'Small sips. The evening’s not going anywhere. I’ve asked it.'; }
    else { S.own[g.id] = (S.own[g.id] || 0) + 1; r = { lucky: 'Pleasure. Carry it like it’s yours.', gerald: 'Sold. It’s only fallen off one balcony.', marge: 'Lovely. It’ll be in Build whenever you’re ready. Or later.' }[who]; }
    UI.refresh(); save(); return r;
  },
  newHat(h) { if (S.hats.includes(h)) return; S.hats.push(h); sfx('gold'); toast(`New hat: ${HATS[h][0]}! It’s under Hats (H).`, 'hat_' + h, 7000); },
  // three trades, games or battles make a friend
  async befriend(who) { if (S.trav[who].n < 3 || S.cards.includes('snap-' + who)) return; const [w, l] = SCENES[who]; await cut('snap-' + who, w, l); },

  // ---------------------------------------------------------------- what they brought with them
  async playArcade(free) {
    if (!free) { if (S.shrimp < 3) return say(this.stall?.who || null, ['Three shrimp, friend. The machine doesn’t do credit. It doesn’t do reading.']); S.shrimp -= 3; UI.refresh(); S.trav.lucky ??= { n: 0, met: 1 }; S.trav.lucky.n++; }
    this.path = null; const old = S.tot.arcade || 0, n = await arcade(old); if (n > old) S.tot.arcade = n;
    if (n >= 5 && !S.used.arc) { S.used.arc = 1; this.gain('shrimp', n >= 12 ? 12 : n >= 8 ? 8 : 5, this.p.x, this.p.y - 6); } if (n >= 8) this.newHat('cone'); if (n > old && old) toast(`New high score: ${n}. The machine is upset.`, 'arcade', 5000);
    if (free) return save(); await say('lucky', [n >= 12 ? 'Twelve and up. Nobody does twelve. Who ARE you?' : n >= 8 ? 'Eight! That wins the cone. The cone’s from a road. Don’t worry about the road.' : n >= 5 ? 'Not bad. Get to eight and there’s a hat in it.' : 'The machine wins again. It’s got a plug. It’s basically cheating.']); await this.befriend('lucky'); save();
  },
  async duel() {
    const P = S.trav.gerald, first = !P.won; if (S.used.duel) return say('gerald', ['One a night. My neck needs the rest.']); S.used.duel = 1; await say('gerald', [first ? 'No claws. No pecking. We settle it with dignity.' : 'Again? Fine. I’ve been practising on a statue.']);
    const win = await standoff(P.won || 0); P.n++; if (win) { P.won = (P.won || 0) + 1; this.cheer(1.5); this.newHat('nest'); this.gain('shrimp', 6, this.p.x, this.p.y - 6); await say('gerald', [first ? 'I blinked. I’ve never blinked. Is that what that’s like?' : 'You again. All right. The eggs in the hat aren’t real, by the way. Probably.']); }
    else { const n = Math.min(3, S.shrimp); S.shrimp -= n; UI.refresh(); await say('gerald', [n ? `I’ll take ${n} shrimp for my trouble. I don’t even like shrimp.` : 'I’d take your shrimp, but you’ve none. That’s worse, somehow.']); } await this.befriend('gerald'); save();
  },
};
