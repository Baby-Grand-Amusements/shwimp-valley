// Spring: the snow goes, the pond opens, and Catherine schedules a picnic.
import { S, save } from './state.js';
import { CATS, HATS } from './data.js';
import { sfx } from './audio.js';
import { say, choose, scene as cut, toast } from './ui.js';
import * as UI from './ui.js';
import { eveNews } from './newyear.js';

const T = 16, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], tileC = t => t * T + 8, key = (x, y) => x + ',' + y, wait = ms => new Promise(r => setTimeout(r, ms));
const RUG = { x: 470, y: 268 }, SHRIMP = 30, FLOWERS = 10, FLIES = 5;
const WORDS = {
  biscuit: 'The ground is soft now. I fell over and it was NICE.', mochi: '…I used to blend in. Now everyone can see me. I’ve decided that’s okay.', pickles: 'The snow melted and gave back everything I hid in it. This is a disaster. Do you want a spoon?', beans: 'I have studied the butterflies. My finding is that I want one.',
  waffles: 'THE BIRDS ARE BACK. I TOLD THEM GOOD MORNING. THEY LEFT.', void: 'I was the only dark thing in all that white. Now I’m a very good shadow.', reginald: 'A butterfly landed upon my nose. I yielded at once.', nugget: 'Is this what the floor looks like?!',
};
const FEAST = { biscuit: 'Is this heaven or lunch?', mochi: '…a flower fell on me. I’m not moving. Ever.', pickles: 'I brought the spoon.', beans: 'One picnic. Nine cats. Zero ants. They know better.', waffles: 'THIS IS MY INDOOR VOICE. WE ARE OUTSIDE.', void: 'The sun is on my side of the blanket. As agreed.', reginald: 'I have guarded the sandwiches. There were sandwiches.', nugget: 'I ate a petal! It was bad! I ate another one!' };

let hosting = false; // the picnic is on right now
export const isSpring = () => !!S.flags.spring;
export const blooms = () => S.objs.filter(o => o.t === 'flower' && o.c != null).length;
const needs = () => [['Flowers blooming', blooms(), FLOWERS], ['Butterflies approved', S.tot.fly || 0, FLIES], ['Shrimp for the picnic', S.shrimp, SHRIMP]];
const ready = () => needs().every(([, a, b]) => a >= b);
export const thawDue = () => !!S.flags.newyear && !S.flags.spring && S.day >= S.flags.newyear + 4;
export const seasonNews = () => {
  if (isSpring()) return S.day === S.flags.picnic ? 'Best meeting this quarter.' : S.day === S.flags.spring ? 'You took one nap. It was January when you started it.' : S.flags.picnic ? S.day === S.flags.picnic + 1 ? 'There’s a petal in your ear. You’re keeping it.' : pick(['The grass has a you-shaped dent in it.', 'Warm floor, everywhere, for free.', 'No meetings today. There’s a breeze, though.']) : pick(['The flowers are up. So are you, technically.', 'Something with wings looked at you.', 'It smells green out there.']);
  return eveNews() || (S.flags.newyear && S.day >= S.flags.newyear + 3 ? 'The snow is looking tired. So are you. One of you should do something about it.' : '');
};
export const springGoal = () => !isSpring() || S.flags.picnic ? '' : hosting ? '<b>The spring picnic</b><p>In session. Nothing is on the agenda, and everyone is on it.</p>' : !S.flags.picnicAsk ? '<b>Spring!</b><p>Catherine has a new goal at HQ. It comes with a blanket.</p>'
  : '<b>The spring picnic</b>' + needs().map(([l, a, b]) => `<div class="${a >= b ? 'done' : ''}"><span>${l}</span><span>${Math.min(a, b)}/${b}</span></div>`).join('') + `<p>${ready() ? 'That’s everything! Tell Catherine at HQ.' : blooms() < FLOWERS ? 'Plant flowers from Build, then purr at them.' : (S.tot.fly || 0) < FLIES ? 'Butterflies like flowers. Sneak up and pounce.' : 'More shrimp. There’s always more shrimp.'}</p>`;

// mixed into the Valley scene
export const springMethods = {
  // the same thing without snow on it, if it is spring and there is such a thing
  fr(f) { return isSpring() && this.textures.get('a').has(f + '-g') ? f + '-g' : f; },
  applySeason() {
    const sp = isSpring(); this.groundIm.setTexture(sp ? 'ground-spring' : 'ground'); for (const [im, f] of this.propIms) im.setFrame(this.fr(f)); for (const h of this.holes) h.im.setFrame(this.fr('hole'));
    this.flakes.forEach((f, i) => { f.hush = sp && i > 13; if (sp) f.setFrame('dot').setScale(1).setTint([0xffc4d6, 0xfff6e6, 0xffa9c0][i % 3]); });
    this.deckIm?.destroy(); this.deckIm = null; this.rugIm?.destroy(); this.rugIm = null; for (const b of this.flies || []) b.im.destroy(); this.flies = []; this.deckSet = new Set();
    if (!sp) return; const D = this.map.deck; this.deckSet = new Set(D.map(([x, y]) => key(x, y))); this.deckIm = this.add.image(Math.min(...D.map(d => d[0])) * T, Math.min(...D.map(d => d[1])) * T, 'a', 'deck').setOrigin(0).setDepth(-901); if (S.flags.picnic === S.day) this.layRug(); S.items = S.items.filter(i => !this.isWater(Math.floor(i.x / T), Math.floor(i.y / T))); // whatever was left on the ice is a fish’s now
  },
  layRug() { this.rugIm ??= this.add.image(RUG.x, RUG.y, 'a', 'picnic').setDepth(-600); },
  isWater(x, y) { return isSpring() && this.map.kind[y]?.[x] === '2' && !this.deckSet.has(key(x, y)); },

  // ---------------------------------------------------------------- flowers and butterflies
  purrFlower(o) {
    this.face(tileC(o.x), tileC(o.y)); if (!this.use(1)) return; sfx('purr');
    this.pose('purr', .5, () => { if (o.c != null) return; o.c = Math.random() * 3 | 0; const e = this.redrawObj(o); e.im.setScale(.3, .1); this.tweens.add({ targets: e.im, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.out' }); this.emote({ x: e.im.x, y: e.im.y + 6 }, 'heart'); sfx('get'); UI.refresh(); if (blooms() === FLOWERS && S.flags.picnicAsk && !S.flags.picnic) toast('Ten flowers! The butterflies have noticed.', 'flower1', 5000); });
  },
  flyTick(dt, time) {
    if (!isSpring()) return; const F = this.flies, B = S.objs.filter(o => o.t === 'flower' && o.c != null), want = S.min > 440 && S.min < 1140 ? Math.min(7, 2 + (B.length >> 1)) : 0, spot = () => { if (B.length && Math.random() < .7) { const o = pick(B); return [tileC(o.x) + rnd(-10, 10), tileC(o.y) - rnd(2, 12)]; } return [rnd(300, 640), rnd(210, 460)]; };
    if (F.length < want && Math.random() < dt * 2) { const [x, y] = spot(); F.push({ x, y, to: spot(), rest: 0, ph: rnd(0, 6), im: this.add.image(x, y, 'a', 'butterfly0').setAlpha(0) }); }
    for (const b of [...F]) {
      if (b.gone || F.length > want) { b.gone = 1; b.y -= dt * 40; b.im.alpha -= dt * 1.2; if (b.im.alpha <= 0) { b.im.destroy(); F.splice(F.indexOf(b), 1); continue; } } else b.im.alpha = Math.min(1, b.im.alpha + dt * 2);
      const dx = b.to[0] - b.x, dy = b.to[1] - b.y, d = Math.hypot(dx, dy); if (b.rest > 0) b.rest -= dt; else if (d < 3) { b.rest = rnd(1.5, 4); b.to = spot(); } else { const v = (b.scare > 0 ? 70 : 24) * dt; b.x += dx / d * v; b.y += dy / d * v; } b.scare = Math.max(0, (b.scare || 0) - dt);
      const up = b.rest > 0 ? 0 : 1; b.im.setPosition(b.x, b.y - 4 + up * Math.sin(time / 170 + b.ph) * 4).setDepth(b.y + 18).setFrame('butterfly' + (Math.floor(time / (up ? 110 : 420) + b.ph) % 2));
    }
  },
  pounce(b) {
    if (!this.use(2)) return; this.face(b.x, b.y); sfx('scratch'); const far = () => { const a = rnd(0, 6.3); b.rest = 0; b.scare = 1.2; b.to = [Phaser.Math.Clamp(b.x + Math.cos(a) * 70, 60, 900), Phaser.Math.Clamp(b.y + Math.sin(a) * 60, 60, 680)]; };
    this.pose('happy1', .32, () => {
      if (Math.random() < (b.rest > 0 ? .85 : .5)) { const n = S.tot.fly = (S.tot.fly || 0) + 1; b.gone = 1; sfx('gold'); this.emote({ x: b.x, y: b.y + 14 }, 'heart'); this.poof(b.x, b.y); toast(['Caught one! Looked at it. Approved. Let it go.', 'This one had good wings. Approved.', 'It sat on your nose. Approved immediately.', 'You sneezed. It approved YOU.', 'Approved. It’s telling its friends.'][(n - 1) % 5], 'butterfly0', 3600); UI.refresh(); }
      else { far(); sfx('no'); this.emote(this.p, 'ask'); }
    });
  },
  springTargets(add) {
    if (!isSpring()) return; for (const b of this.flies) if (!b.gone) add(b.x, b.y, 'Pounce', () => this.pounce(b), 26, 5);
    for (const { o } of this.objSprites.values()) { const x = tileC(o.x), y = tileC(o.y) + 2; if (o.t === 'flower') o.c == null ? add(x, y, 'Purr', () => this.purrFlower(o), 20, 3) : add(x, y, 'Sniff flower', () => { this.face(x, y); this.pose('purr', .7); this.emote(this.p, pick(['note', 'heart'])); }, 17, -4); else if (o.t === 'snowcat') add(x, y, 'Check on snow cat', () => say('shwimp', [pick(['He isn’t melting. I asked him how. He held very still.', 'It’s warm out and he hasn’t moved. That’s commitment.', 'Everyone agreed not to bring it up.'])]), 20); }
  },
  springLine(c) { const k = 'sp' + c.id; if (!isSpring() || S.flags[k]) return null; S.flags[k] = 1; return WORDS[c.id]; },

  // ---------------------------------------------------------------- the picnic
  // Catherine at her desk in spring. Returns true if she had something to say about the picnic.
  async springBoss() {
    if (!isSpring() || S.flags.picnic) return false;
    if (!S.flags.picnicAsk) {
      await say('catherine', ['Spring. It was on the calendar for later. I have a pen.', 'We’re holding a meeting outdoors. No agenda. There’s a blanket.', `I’ll need ${FLOWERS} flowers, ${SHRIMP} shrimp, and ${FLIES} butterflies, approved in person.`]); await say('shwimp', ['Approved how?']); await say('catherine', ['You’ll know.']);
      S.flags.picnicAsk = 1; S.unlock.flowers = 1; toast('New in Build: flowers. Plant one, then purr at it.', 'flower0', 8000); UI.refresh(); save(); return true;
    }
    if (!ready()) { if (S.used.spb) return false; S.used.spb = 1; const [l, a, b] = needs().find(([, a, b]) => a < b); await say('catherine', [`${l}: ${Math.min(a, b)} of ${b}. I’m not rushing you. I’m reading it out loud.`]); return true; }
    if (S.min > 1080) { await say('catherine', ['That’s everything. It’s also dark.', 'A picnic in the dark is just sitting. Tomorrow.']); return true; }
    if (await choose('catherine', 'That’s everything. I’ve cancelled the rest of the day. Shall we?', ['Start the picnic', 'Not yet'])) return true; await this.startPicnic(); return true;
  },
  async startPicnic() {
    if (this.moving) return; this.moving = true; this.stop(); this.path = null; this.held.clear(); const cam = this.cameras.main, p = this.p; UI.hush(true); cam.fadeOut(450, 16, 49, 47); await wait(480);
    S.min = Math.max(S.min, 750); this.picnic = hosting = true; Object.assign(p, { room: false, den: false, perch: null, hidden: false, x: RUG.x, y: RUG.y + 30, vx: 0, vy: 0, dir: 'u', pose: 'sit', lock: 1e9 }); this.bounds(); this.layRug();
    const L = Object.values(this.catsOn).filter(c => !c.visitor); const n = L.length + L.length % 2; // seats around the blanket, minus Catherine’s in the middle and a gap for Shwimp
    L.forEach((c, i) => { const a = Math.PI * (.68 + 1.64 * (i < n / 2 ? i : i + 1) / n); Object.assign(c, { x: RUG.x + Math.cos(a) * 50, y: RUG.y + 6 + Math.sin(a) * 30, den: false, inBox: false, hold: false, seat: null, dir: 'd', task: { path: [], wait: 1e9, pose: pick(['sit', 'purr', 'sit']) } }); });
    this.placeBoss(); UI.refresh(); cam.fadeIn(600, 16, 49, 47); this.moving = false; await wait(1100);
    await say('catherine', ['Welcome to the quarterly outdoor meeting.', 'First item: nothing. Second item: lunch.']); for (const c of [...L].sort(() => Math.random() - .5).slice(0, 3)) { this.emote(c, 'heart'); sfx('meow', c.id); await say(c.id, [FEAST[c.id]]); }
    await say('shwimp', ['I ate a whole feast by myself once.', 'This is better. Don’t tell the feast.']); await cut('snap-picnic', 'catherine', ['Let the minutes show that everyone was warm.', 'Meeting adjourned. Nobody move.']);
    S.shrimp = Math.max(0, S.shrimp - SHRIMP); S.flags.picnic = S.day; for (const c of Object.values(S.cats)) if (c.in) c.h = Math.min(20, c.h + 1); if (!S.hats.includes('flower')) S.hats.push('flower'); this.picnic = hosting = false; Object.assign(p, { pose: null, lock: 0 }); L.forEach(c => { if (c.task) c.task.wait = rnd(6, 26); }); this.cheer(1.5); sfx('win'); toast(`New hat: ${HATS.flower[0]}! It’s under Hats (H).`, 'hat_flower', 7000); UI.refresh(); save();
  },
  goalReady() { return ready(); },
  picnicOut() { return isSpring() && (this.picnic || (S.flags.picnic === S.day && S.min < 1050)); },
  picnicBoss() { return say('catherine', [pick(['I’ve taken my shoes off. I don’t wear shoes. That’s how relaxed I am.', 'I tried to think about spreadsheets. A bee went by.', 'You may have the last shrimp. I’ve already had the last shrimp. There were two.'])]); },
};
