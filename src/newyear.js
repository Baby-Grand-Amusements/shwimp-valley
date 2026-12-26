// New Year's Eve: everyone gathers in the plaza, Shwimp lights the fuse. Afterwards, boxes of rockets for any night.
import { S, save } from './state.js';
import { CATS, HATS } from './data.js';
import { sfx } from './audio.js';
import { ui, say, choose, scene as cut, toast, banner } from './ui.js';
import * as UI from './ui.js';

const T = 16, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], tileC = t => t * T + 8, key = (x, y) => x + ',' + y, wait = ms => new Promise(r => setTimeout(r, ms));
const GATHER = 19 * 60, LIGHT = 20 * 60, SKY = 81000; // fireworks draw above the night
const COLORS = [0xffe37a, 0xff8f80, 0x8ff0aa, 0x9fd0ff, 0xffb8e0, 0xffffff];
const CROWD = [[-2, 3], [2, 3], [-3, 4], [0, 4], [3, 4], [-1, 5], [1, 5], [-4, 3], [4, 3], [0, 5]];
const WORDS = {
  biscuit: 'Is it a sky pond? Are those sky shrimp?', mochi: '…I brought earmuffs. They’re snow. They’re working.', pickles: 'Forty rockets, and they left the box open. Amateurs. I mean, how lovely.', beans: 'I have calculated the trajectory. It is “up.”',
  waffles: 'I AM SAVING MY VOICE FOR MIDNIGHT.', void: 'They light a fire in my sky once a year. I allow it.', reginald: 'If the sky attacks, get behind me. If I am asleep, get in front.', nugget: 'I’ve never been awake this late! I’m not even… not even…',
};
const AFTER = { biscuit: 'I made a wish on every single one. They were all “fish.”', mochi: '…that was very loud. Again next year, please.', pickles: 'I kept one. For science. Don’t check my box.', beans: 'I count forty-one. One of those was a moth.', waffles: 'HAPPY NEW YEAR. WAS THAT GOOD. I PRACTISED.', void: 'Not bad. For something that ends.', reginald: 'A glorious battle. Nobody was hurt, and we won.', nugget: 'zzz… truck… zzz…' };

// days since Christmas morning, or -1 before it. New Year's Eve is day 6, and it waits for anyone who missed it.
export const sinceXmas = () => S.flags.xmas ? S.day - S.flags.xmas : -1;
export const isEve = () => sinceXmas() >= 6 && !S.flags.newyear;
export const eveNews = () => { const n = 6 - sinceXmas(); return isEve() ? n < 0 ? 'New Year’s Eve has been moved to tonight. Somebody slept through the first one.' : 'The last day of the year. A box of rockets has appeared in the plaza.' : !S.flags.newyear && n > 0 && n < 6 ? n === 1 ? 'New Year’s Eve is tomorrow.' : `${n} sleeps until New Year’s Eve.` : S.flags.newyear && S.day === S.flags.newyear + 1 ? 'Happy New Year, Shwimp. Nothing has changed. Perfect.' : ''; };

// mixed into the Valley scene
export const newYearMethods = {
  buildEve() {
    this.padIm?.destroy(); this.padIm = null; this.show = null; this.glow = { t: 0 }; if (!isEve()) return;
    const [x, y] = [[26, 19], [25, 19], [27, 19], [28, 20], [24, 20], [26, 21], [29, 21]].find(([x, y]) => !this.solid(x, y)) || [26, 19]; this.pad = { x: tileC(x), y: (y + 1) * T - 1, tx: x, ty: y }; this.padIm = this.add.image(this.pad.x, this.pad.y, 'a', 'rockets').setOrigin(.5, 1).setDepth(this.pad.y);
  },
  gathering() { return !!this.padIm && S.min >= GATHER; },
  gather(c) { // a resident finds a place to watch from
    const free = CROWD.map(([a, b]) => [this.pad.tx + a, this.pad.ty + b]).filter(([a, b]) => !this.solid(a, b) && !Object.values(this.catsOn).some(o => o !== c && o.spot === key(a, b))), me = this.tileOf(c);
    for (const [a, b] of free) { const p = me[0] === a && me[1] === b ? [] : this.route(...me, (x, y) => x === a && y === b, 4500); if (p) { c.spot = key(a, b); c.task = { path: p, wait: rnd(5, 9), pose: pick(['u0', 'sit', 'purr', 'u0']) }; return; } }
    this.wander(c, { x: this.pad.tx, y: this.pad.ty + 4 }, 6, 'sit');
  },
  eveLine(c) { const k = 'ny' + c.id; if (!this.gathering() || S.used[k]) return null; S.used[k] = 1; return WORDS[c.id]; },
  eveBoss() { return say('catherine', [pick(['I approved six rockets. For morale.', 'I left the office before eight. On purpose. Write that down.', 'If one of these lands on HQ, it’s coming out of your shrimp.'])]); },
  async lightFuse() {
    this.face(this.pad.x, this.pad.y); if (S.min < LIGHT) return say('shwimp', ['A whole box of rockets. There’s a note.', '“Not before eight. I mean it. —C.”', S.min < GATHER ? 'I could nap until then. I could always nap until then.' : 'Everyone’s coming. I can wait. I’m very good at—is it eight yet?']);
    if (await choose('shwimp', 'Everyone’s here. I have a match. I don’t know who gave me a match.', ['Light the fuse', 'Not yet'])) return; await this.startShow();
  },
  async startShow() {
    if (this.moving) return; this.moving = true; this.stop(); this.path = null; this.held.clear(); const cam = this.cameras.main, p = this.p, P = this.pad; UI.hush(true); cam.fadeOut(450, 16, 28, 60); await wait(480);
    S.min = 1435; this.show = { t: 0, phase: 'wait', n: 6, next: 0, mine: 0, cool: 0 }; Object.assign(p, { x: P.x, y: P.y + 26, vx: 0, vy: 0, dir: 'u', moving: false });
    const L = Object.values(this.catsOn).filter(c => !c.visitor); L.forEach((c, i) => { const a = Math.PI * (.04 + .92 * (L.length > 1 ? i / (L.length - 1) : .5)); Object.assign(c, { x: P.x + Math.cos(a) * 64, y: P.y + 24 + Math.sin(a) * 34, den: false, inBox: false, hold: false, seat: null, dir: 'u', task: { path: [], wait: 1e9, pose: 'u0' } }); });
    this.placeBoss(); UI.refresh(); cam.fadeIn(600, 16, 28, 60); this.moving = false; await wait(750);
    await say('catherine', ['I approved six rockets.', 'Shwimp. That is not six.']); await say('shwimp', ['It’s six. Of boxes.']); sfx('scratch'); this.show.phase = 'count'; this.show.t = 0;
  },
  showTick(dt) {
    const s = this.show; s.t += dt; s.cool -= dt; if (!this.p.moving) { this.p.dir = 'u'; this.p.idle = 0; }
    if (s.phase === 'count') { const n = 5 - Math.floor(s.t); if (n < s.n && n > 0) { s.n = n; banner(n); sfx('key'); sfx('ok'); } if (n <= 0) { s.phase = 'sky'; s.t = 0; S.min = 1440; banner('Happy New Year!', 3200); sfx('win'); for (let i = -2; i <= 2; i++) this.rocket(this.pad, i * 44, 96 - Math.abs(i) * 14, 'star', .1 * Math.abs(i)); } return; }
    if (s.phase !== 'sky') return;
    if (s.t < 27 && s.t > s.next) { s.next = s.t + rnd(.55, 1.15); this.rocket(this.pad, rnd(-100, 100), rnd(52, 128), pick(['star', 'star', 'ring', 'willow', 'ring'])); }
    for (const [at, f] of [[8, () => this.rocket(this.pad, -46, 104, 'heart')], [15, () => this.rocket(this.pad, 48, 100, 'shrimp')], [21, () => this.rocket(this.pad, 0, 112, 'gshrimp')], [28.5, () => this.rocket(this.pad, 0, 96, 'shwimp')], [31.5, () => { for (let i = 0; i < 18; i++) this.rocket(this.pad, (i * 5 % 9 - 4) * 27, 62 + (i % 3) * 28, ['star', 'ring', 'willow'][i % 3], i * .13); }]]) if (s.t >= at && !(s.done ??= {})[at]) { s.done[at] = 1; f(); }
    if (Math.random() < dt * 1.4) { const c = pick(Object.values(this.catsOn).filter(c => !c.visitor).concat(this.boss)); this.emote({ x: c.x, y: c.y }, pick(['heart', 'note', 'heart'])); }
    if (s.t > 37) { s.phase = 'end'; this.endShow(); }
  },
  async endShow() {
    const mine = this.show.mine, here = Object.values(this.catsOn).filter(c => !c.visitor).map(c => c.id).sort(() => Math.random() - .5).slice(0, 2);
    for (const id of here) { sfx('meow', id); await say(id, [AFTER[id]]); } await say('catherine', [mine ? `You launched ${mine} of those yourself. I counted. I always count.` : 'You didn’t launch any yourself. I’m proud. I’m also suspicious.', 'I had a plan for next year. It was forty pages.', 'I think the plan is this, again.']);
    await cut('snap-newyear', 'shwimp', ['New year. Same box. Same cats.', 'I wouldn’t change a thing. Maybe more shrimp.']); S.flags.newyear = S.day; S.unlock.rockets = 1; S.shrimp += 12; for (const c of Object.values(S.cats)) if (c.in) c.h = Math.min(20, c.h + 1); if (!S.hats.includes('party')) S.hats.push('party'); await this.endDay('newyear');
    toast(`New hat: ${HATS.party[0]}! It’s under Hats (H).`, 'hat_party', 7000); toast('New in Build: a box of rockets, for any night you like.', 'rockets', 9000); save();
  },
  // Shwimp joining in: E sends one up anywhere, a tap sends it where you tapped
  myRocket(x, y) { const s = this.show; if (s?.phase !== 'sky' || s.cool > 0 || s.t > 34) return; s.cool = .28; s.mine++; const dx = x == null ? rnd(-110, 110) : x - this.pad.x, up = y == null ? rnd(50, 130) : Math.max(30, this.pad.y - y); this.rocket(this.pad, dx, up, pick(['star', 'ring', 'willow', 'heart', 'shrimp'])); },
  lightBox(o) {
    this.face(tileC(o.x), tileC(o.y)); if (S.min < 1080 && S.min > 390) return toast('Fireworks in daylight are just shouting. Wait until dark.', 'rockets'); const k = 'rk' + key(o.x, o.y), n = S.used[k] || 0; if (n >= 6) return toast('Empty until morning. The box smells amazing.', 'rockets'); S.used[k] = n + 1;
    this.pose('scratch', .25); this.rocket({ x: tileC(o.x), y: (o.y + 1) * T - 1 }, rnd(-60, 60), rnd(62, 100), n === 5 ? pick(['shwimp', 'gshrimp']) : pick(['star', 'ring', 'willow', 'heart', 'shrimp'])); for (const c of Object.values(this.catsOn)) if (!c.den && !c.inBox && Math.hypot(c.x - this.p.x, c.y - this.p.y) < 120) this.time.delayedCall(1100, () => this.emote(c, 'heart'));
  },

  // ---------------------------------------------------------------- pyrotechnics
  rocket(from, dx, up, kind, delay = 0) {
    this.time.delayedCall(delay * 1000, () => {
      const x0 = from.x + rnd(-5, 5), y0 = from.y - 16, x = from.x + dx, y = from.y - up, im = this.add.image(x0, y0, 'a', 'rocket').setDepth(SKY).setRotation(Math.atan2(x - x0, y0 - y)), ms = 420 + up * 3.4; let last = 0; sfx('launch');
      this.tweens.add({ targets: im, x, y, duration: ms, ease: 'Quad.out', onUpdate: () => { const now = performance.now(); if (now - last < 34) return; last = now; const d = this.add.image(im.x + rnd(-1, 1), im.y + 7, 'a', 'dot').setDepth(SKY - 1).setTint(0xffc36a).setScale(.5); this.tweens.add({ targets: d, alpha: 0, y: d.y + 7, duration: 380, onComplete: () => d.destroy() }); }, onComplete: () => { im.destroy(); this.burst(Math.round(x), Math.round(y), kind, from); } });
    });
  },
  burst(x, y, kind, from) {
    sfx('bang'); this.glow = { x: from.x, y: from.y + 26, t: 1 }; // lights up the crowd, and leaves the sky dark
    if (this.show) for (const c of Object.values(this.catsOn)) if (Math.random() < .35) c.jump = .3;
    if (kind === 'star') { const s = this.add.image(x, y, 'a', 'firework0').setDepth(SKY).setScale(Math.random() < .6 ? 2 : 1); for (let i = 1; i < 5; i++) this.time.delayedCall(i * 105, () => s.setFrame('firework' + i)); this.tweens.add({ targets: s, alpha: 0, delay: 560, duration: 320, onComplete: () => s.destroy() }); return; }
    if (kind === 'ring' || kind === 'willow') {
      const gold = kind === 'willow', a = gold ? 0xffd98a : pick(COLORS), b = gold ? 0xffb35c : pick(COLORS), R = gold ? rnd(30, 40) : rnd(26, 38), n = gold ? 26 : 22;
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r = R * (gold ? rnd(.35, 1) : i % 2 ? 1 : .6), d = this.spark(x, y, i % 2 ? a : b); this.tweens.add({ targets: d, x: x + Math.cos(t) * r, y: y + Math.sin(t) * r, duration: 520, ease: 'Cubic.out' }); this.tweens.add({ targets: d, y: '+=' + (gold ? rnd(26, 44) : 8), alpha: 0, delay: 520, duration: gold ? 1100 : 520, ease: 'Sine.in', onComplete: () => d.destroy() }); } return;
    }
    // everything else is a picture: a sprite taken apart pixel by pixel
    const [f, rows, gap] = { shwimp: ['shwimp_sit', 15, 4], heart: ['heart', 99, 5], shrimp: ['shrimp', 99, 5], gshrimp: ['gshrimp', 99, 6] }[kind];
    for (const [px, py, c] of this.pixels(f, rows)) { const d = this.spark(x, y, c, gap > 4 ? 2 : 1.75); this.tweens.add({ targets: d, x: x + px * gap, y: y + py * gap, duration: 480, ease: 'Back.out' }); this.tweens.add({ targets: d, alpha: 0, y: '+=10', delay: (kind === 'shwimp' ? 2100 : 1150) + rnd(0, 350), duration: 480, onComplete: () => d.destroy() }); }
  },
  spark(x, y, c, k = 1.5) { return this.add.image(x, y, 'a', 'dot').setDepth(SKY).setTint(c).setScale(k); },
  // a sprite as a list of [x, y, colour], measured from its middle. Outlines are too dark to glow, so they become gaps.
  pixels(f, rows) {
    this.pixelCache ??= {}; if (this.pixelCache[f]) return this.pixelCache[f]; const fr = this.textures.getFrame('a', f), out = []; for (let j = 0; j < fr.height; j++) for (let i = 0; i < fr.width; i++) { const c = this.textures.getPixel(i, j, 'a', f); if (c && c.alpha > 200 && c.red + c.green + c.blue > 230) out.push([i, j, c.color]); }
    const top = Math.min(...out.map(p => p[1])), keep = out.filter(p => p[1] < top + rows), mx = (Math.min(...keep.map(p => p[0])) + Math.max(...keep.map(p => p[0]))) / 2, my = (top + Math.max(...keep.map(p => p[1]))) / 2; return this.pixelCache[f] = keep.map(([a, b, c]) => [a - mx, b - my, c]);
  },
};
