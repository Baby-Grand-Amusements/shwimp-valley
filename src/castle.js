// Inside the box castle: a room to furnish, a throne to sit on, and cats who drop by when work is done.
import { S, has, pay, save, clock } from './state.js';
import { CATS, QUESTS, BY_ID, residents } from './data.js';
import { sfx } from './audio.js';
import { say, choose, scene as cut, toast } from './ui.js';
import * as UI from './ui.js';

const T = 16, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], tileC = t => t * T + 8;
// The room is 18 by 12 tiles and lives far to the right of the valley. DOOR is the tile in front of the castle.
export const CX = 140, MID = CX * T + 144, DOOR = [34, 26];
const W = 18, H = 12, WALL = 3;
// Where a cat can sit, measured from the bottom centre of the piece. `front` pieces hide the cat's lower half.
const SEATS = {
  cthrone: { at: [[0, -12]], pose: ['sit', 'purr'] },
  ballpit: { at: [[-9, -7], [9, -7]], pose: ['sit', 'purr'], front: 1 },
  tower: { at: [[-5, -38], [6, -21]], pose: ['sit', 'purr', 'z'] },
  blanket: { at: [[0, -5]], pose: ['z', 'z', 'purr'] },
};
// where cats stand at court, counted in tiles from the throne
const COURT = [[-1, 2], [2, 2], [-3, 3], [4, 3], [0, 4], [-2, 5], [3, 5], [1, 6], [-4, 5], [5, 5]];
const DECREES = ['All boxes are now mine. They were already mine. Now it’s official.', 'Naps are mandatory between naps.', 'The floor is hereby lava. Except the warm bits.', 'Mondays are cancelled. I don’t know what they are, but I’ve heard things.', 'Every cat gets one shrimp. I get the remaining shrimp.', 'Vacuums are banished. If one enters, we all leave.'];
const base = it => (it.y + 1) * T - 1, mid = it => (CX + it.x + BY_ID[it.t].w / 2) * T;

// mixed into the Valley scene
export const castleMethods = {
  buildDen() { for (const e of this.denSprites?.values() || []) { e.im.destroy(); e.front?.destroy(); } this.denSprites = new Map(); this.court = 0; if (S.flags.castle && !S.den) S.den = [{ t: 'cthrone', x: 8, y: 4, free: 1 }]; for (const it of S.den || []) this.spawnDen(it); },
  spawnDen(it) {
    const f = BY_ID[it.t], x = mid(it), y = f.wall ? 39 : base(it), e = { im: this.add.image(x, y, 'a', f.icon).setOrigin(.5, 1).setDepth(f.wall ? 1 : it.t === 'blanket' ? -650 : y) };
    if (SEATS[it.t]?.front) { e.im.setDepth(y - 3); e.front = this.add.image(x, y, 'a', f.icon + 'f').setOrigin(.5, 1).setDepth(y); } this.denSprites.set(it, e); return e;
  },
  denSolid(x, y) { return x < 0 || x >= W || y < WALL || y >= H || (S.den || []).some(it => !BY_ID[it.t].wall && it.y === y && x >= it.x && x < it.x + BY_ID[it.t].w); },
  denAt(x, y) { return (S.den || []).find(it => { const f = BY_ID[it.t]; return x >= it.x && x < it.x + f.w && (f.wall ? y < WALL : it.y === y); }); },
  // wide pieces grow away from Shwimp when placed with the keyboard, and stay centred under a mouse or finger
  denLeft(x, w) { const p = this.p, at = p.x - CX * T; if (!this.byPtr && p.dir === 'r') return Math.ceil((at + 5.5) / T); if (!this.byPtr && p.dir === 'l') return Math.floor((at - 5.5) / T) - w; return x - CX - Math.floor((w - 1) / 2); },
  canFurnish(X, y, id) {
    const f = BY_ID[id], x = this.denLeft(X, f.w), cols = [...Array(f.w)].map((_, i) => x + i); if (x < 0 || x + f.w > W) return false;
    if (f.wall) return y >= 0 && y < WALL && !cols.some(c => (c >= 12 && c <= 14) || this.denAt(c, y));
    if (y < WALL || y > 10 || (y > 9 && cols.some(c => c >= 7 && c <= 10)) || cols.some(c => this.denSolid(c, y))) return false;
    const hit = o => o.x + 6 > (CX + x) * T && o.x - 6 < (CX + x + f.w) * T && o.y + 1 > y * T && o.y - 4 < (y + 1) * T; return !hit(this.p) && !Object.values(this.catsOn).some(c => c.den && hit(c));
  },
  furnish(X, y, id) {
    if (id === 'knock') {
      const it = this.denAt(X - CX, y), e = this.denSprites.get(it); if (!it) return sfx('no'); S.den.splice(S.den.indexOf(it), 1); for (const c of Object.values(this.catsOn)) if (c.task?.perch?.it === it) c.task = null; if (this.p.perch?.it === it) this.p.perch = null;
      this.poof(e.im.x, e.im.y - 6); e.im.destroy(); e.front?.destroy(); this.denSprites.delete(it); if (BY_ID[it.t].rare) S.own[it.t] = (S.own[it.t] || 0) + 1; else if (!it.free) for (const [k, n] of Object.entries(BY_ID[it.t].cost)) S[k] += Math.floor(n / 2); sfx('knock'); return UI.refresh();
    }
    const f = BY_ID[id]; if (!this.canFurnish(X, y, id)) { if (f.wall && y >= WALL) toast('That goes on the wall. Face the wall.', f.icon); return sfx('no'); } if (!has(f)) { this.setMode(null); return toast('Not enough bits for another.', f.icon); }
    pay(f); const it = { t: id, x: this.denLeft(X, f.w), y: f.wall ? 0 : y }; S.den.push(it); const e = this.spawnDen(it), all = [e.im, e.front].filter(Boolean); sfx('place'); for (const im of all) im.setScale(1.2, .7); this.tweens.add({ targets: all, scaleX: 1, scaleY: 1, duration: 260, ease: 'Back.out' }); this.poof(e.im.x, e.im.y - 4); UI.refresh(); if (!has(f)) this.setMode(null);
  },

  // ---------------------------------------------------------------- Shwimp
  async enterDen(into) {
    if (this.moving || this.show) return; this.moving = true; sfx('door'); this.setMode(null); this.path = null; this.held.clear(); this.cameras.main.fadeOut(220, 16, 32, 31); await new Promise(r => setTimeout(r, 240)); const p = this.p; p.room = p.den = into; p.perch = null; p.cell = null; this.court = 0;
    Object.assign(p, into ? { x: MID, y: 176, dir: 'u' } : { x: tileC(DOOR[0]), y: 436, dir: 'd' }); p.vx = p.vy = 0; this.bounds(); this.snapCam = true; this.cameras.main.fadeIn(300, 16, 32, 31); this.moving = false;
    if (into && !S.flags.den) { S.flags.den = 1; await new Promise(r => setTimeout(r, 320)); await say('shwimp', ['It’s bigger on the inside. It’s also mine on the inside.', 'It needs furniture. And subjects.']); toast('Open Build in here to furnish the castle. Cats drop by when work is done.', 'cthrone', 8000); save(); }
    else if (into && !S.cel.heard) { await new Promise(r => setTimeout(r, 320)); await this.hearHum(); }
  },
  hopDown() { this.p.perch = null; this.p.idle = 0; },
  seatOf(it, i) { const s = SEATS[it.t], [dx, dy] = s.at[i]; return { it, i, x: mid(it) + dx, y: base(it) + dy, depth: base(it) + (s.front ? -1 : 1 + i) }; },
  sitter(it, i) { return Object.values(this.catsOn).find(c => c.task?.perch?.it === it && c.task.perch.i === i); },
  climb(it, line) {
    const i = SEATS[it.t].at.findIndex((_, n) => !this.sitter(it, n)); if (i < 0) { const c = this.sitter(it, 0); sfx('meow', c.id); return toast(it.t === 'cthrone' ? `${CATS[c.id].name} is on the throne. There has been a coup.` : `${CATS[c.id].name} got there first. That’s the law.`, `src:cards/face-${c.id}.png`); }
    const p = this.p; p.perch = this.seatOf(it, i); p.vx = p.vy = 0; p.moving = false; this.path = null; sfx('ok'); this.poof(p.perch.x, p.perch.y - 2); this.cheer(.6); if (line) toast(line, BY_ID[it.t].icon);
  },
  zoom(it) {
    const p = this.p, x = mid(it), out = BY_ID[it.t].w * 8 + 7, to = p.x < x ? x + out : x - out, y = base(it) - 5; if (this.blocked(to, y)) return say('shwimp', ['Something is blocking the other end.', 'I’ll allow it. But I’ll remember it.']);
    p.hidden = true; sfx('scratch'); this.tweens.add({ targets: this.denSprites.get(it).im, scaleY: 1.12, scaleX: .97, duration: 80, yoyo: true, repeat: 3 }); this.pose('sit', .65, () => { p.hidden = false; p.x = to; p.y = y; p.dir = to > x ? 'r' : 'l'; this.poof(to, y - 4); this.cheer(1); sfx('meow', 'shwimp'); });
  },
  denTargets(add) {
    const p = this.p; if (p.perch) { const th = p.perch.it.t === 'cthrone'; return add(p.x, p.y, th ? 'Rule' : 'Hop down', () => th ? this.rule() : this.hopDown(), 60, 20); }
    for (const it of S.den) {
      const f = BY_ID[it.t], x = mid(it), y = f.wall ? 46 : base(it) - 5, r = 15 + f.w * 6, daily = 'd-' + it.t; if (it.t === 'cuckoo') { add(x, y, 'Check the time', () => { sfx('cuckoo'); toast(`Cuckoo. It’s ${clock()}. The bird seems sure.`, 'cuckoo'); }, 20, -4); continue; } if (f.wall) { add(x, y, 'Salute flag', () => say('shwimp', [pick(['It’s a sock. I salute the foot it came from.', 'Long may it dangle.'])]), 20, -4); continue; }
      const [label, fn] = {
        cthrone: ['Sit on throne', () => this.climb(it)], ballpit: ['Dive in', () => this.climb(it)], tower: ['Climb up', () => this.climb(it)],
        blanket: ['Get toasty', () => { this.climb(it); if (this.p.perch && !S.used[daily]) { S.used[daily] = 1; S.energy = Math.min(100, S.energy + 30); this.emote(this.p, 'heart'); } }],
        tunnel: ['Zoom through', () => this.zoom(it)],
        bowl: ['Have a snack', () => { if (S.used[daily]) return toast('Licked clean. It refills by morning.', 'bowl'); S.used[daily] = 1; S.energy = 100; this.pose('purr', .8); sfx('purr'); this.emote(this.p, 'heart'); toast('Royal snack. Energy full.', 'bowl'); }],
        statue: ['Admire statue', () => say('shwimp', [pick(['A shrimp of courage. A shrimp of vision. I ate him.', 'They say if you rub it, nothing happens. Still.'])])],
        trophy: ['Polish trophy', () => { this.pose('scratch', .5); sfx('scratch'); toast(pick(['“Best Shwimp.” Engraved by Shwimp.', 'First place in a contest with one contestant.']), 'trophy'); }],
        arcade: ['Play', () => this.playArcade(true)], gramophone: ['Play a record', () => this.pickRecord()], moonlamp: ['Admire moon', () => say('shwimp', [pick(['I always thought it would be bigger up close.', 'I howled at it. Nothing. That’s dogs, apparently.'])])],
        tank: ['Say hi to Terrence', () => { this.emote(this.p, 'heart'); say('shwimp', [pick(['Hello, Terrence. I’m not going to eat you. I want you to know it was a decision.', 'He looked at me. I looked at him. We’re both doing great.', 'Terrence is the only shrimp I’ve ever met twice.'])]); }],
        lightpole: ['Bat the lights', () => { this.pose('scratch', .4); sfx('knock'); const im = this.denSprites.get(it).im; this.tweens.add({ targets: im, angle: 6, duration: 90, yoyo: true, repeat: 3, onComplete: () => im.setAngle(0) }); }],
      }[it.t]; add(x, y, label, fn, r, 0);
    }
  },
  async pickRecord() { const L = ['day', 'spring', 'market', 'newyear', 'party'], r = await choose('shwimp', 'Which one? I put a tiny scratch on all of them. For flavour.', ['The daytime one', 'The spring one', 'The market one', 'The midnight one', 'The sleigh one', 'Silence']); S.flags.record = L[r] || null; sfx('scratch'); if (L[r]) for (const c of Object.values(this.catsOn)) if (c.den) this.emote(c, 'note'); save(); },
  async rule() {
    const r = await choose('shwimp', 'The throne is warm. The realm is listening.', ['Hold court', 'Make a decree', 'Hop down']); if (r === 2) return this.hopDown(); if (r === 1) { const d = DECREES[(S.flags.decree = (S.flags.decree || 0) + 1) % DECREES.length]; return say('shwimp', [S.flags.gregory && d.startsWith('Vacuums') ? 'Vacuums are banished. Except Gregory. Gregory is management.' : d]); }
    if (!residents(S)) return say('shwimp', ['No subjects yet. I am ruler of a chair.']); const h = S.min / 60; if (h < 7.3 || h >= 21.5) return say('shwimp', ['Everyone is asleep. A wise ruler lets them.', 'A wiser ruler joins them.']); this.callCourt();
  },
  callCourt() { this.court = 60; sfx('meow', 'shwimp'); toast('The court has been summoned. They’ll pretend it was their idea.', 'hat_crown', 5000); for (const c of Object.values(this.catsOn)) if (!c.visitor) { c.task = null; c.cool = rnd(0, .8); c.hold = false; } },
  // every frame: is court in session yet?
  denTick(dt) {
    if (!(this.court > 0)) return; this.court -= dt; if (this.inSession || this.p.perch?.it.t !== 'cthrone') return; const here = Object.values(this.catsOn).filter(c => c.task?.court && !c.task.path.length); if (!here.length || here.length < Math.min(3, residents(S)) || (here.length < Object.values(S.cats).filter(k => k.in && !k.hungry).length && this.court > 40)) return; // give stragglers a moment
    this.inSession = true; this.time.delayedCall(700, async () => {
      if (this.p.perch?.it.t === 'cthrone' && !this.ending) { if (!S.used.court) { S.used.court = 1; for (const c of here) { S.cats[c.id].h = Math.min(20, S.cats[c.id].h + 1); this.emote(c, 'heart'); } sfx('win'); } if (!S.cards.includes('snap-castle')) { await cut('snap-castle', 'shwimp', ['Subjects. Friends. Whoever is chewing my castle.', 'My first decree is more shrimp. My second decree is also that.']); this.rain(24); } else toast('Court is in session. Nobody took notes.', 'hat_crown'); save(); } this.court = Math.min(this.court, 20); this.inSession = false;
    });
  },

  // ---------------------------------------------------------------- the cats
  wantsDen(c) { return !this.gathering() && S.flags.castle && S.flags.party !== S.day && QUESTS[S.q]?.id !== 'eve' && !S.favors[c.id]?.on && (S.den || []).some(it => SEATS[it.t]) && Math.random() < .3; },
  goDen(c) { this.goTo(c, (a, b) => a === DOOR[0] && b === DOOR[1], .1, 'sit', () => this.moveCat(c, true)); },
  moveCat(c, into) { c.task = null; c.den = into; c.visits = 0; c.cool = 0; c.dir = into ? 'u' : 'd'; c.x = into ? MID + rnd(-6, 6) : tileC(DOOR[0]); c.y = into ? tileC(H - 1) + 4 : tileC(DOOR[1]) + 4; },
  denThink(c) {
    const s = S.cats[c.id], h = S.min / 60, me = this.tileOf(c); c.seat = null; c.hold = false;
    if (this.court > 0) {
      const th = S.den.find(it => it.t === 'cthrone') || { x: 8, y: 4 }, spots = COURT.map(([a, b]) => [CX + th.x + a, th.y + b]).filter(([a, b]) => b < H - 1 && !this.solid(a, b) && !Object.values(this.catsOn).some(o => o !== c && o.spot === a + ',' + b));
      for (const [a, b] of spots) { const p = me[0] === a && me[1] === b ? [] : this.route(...me, (x, y) => x === a && y === b); if (p) { c.spot = a + ',' + b; c.task = { path: p, wait: 5, pose: pick(['u0', 'u0', 'u0', 'sit', 'purr']), court: true }; return; } }
    }
    c.spot = null; const work = h >= 8 && h < 18 && s.job !== 'napper';
    if (h < 7.3 || h >= 22 || s.hungry || work || this.gathering() || S.favors[c.id]?.on || (this.summon > performance.now() && !this.p.room) || c.visits > 2) { const p = this.route(...me, (a, b) => b === H - 1 && (a === CX + 8 || a === CX + 9)); if (!p) return this.moveCat(c, false); c.task = { path: p, wait: .1, pose: 'sit', done: () => this.moveCat(c, false) }; return; }
    c.visits++; const free = S.den.flatMap(it => (SEATS[it.t]?.at || []).map((_, i) => [it, i])).filter(([it, i]) => !this.sitter(it, i) && !(this.p.perch?.it === it && this.p.perch.i === i));
    if (free.length) { const [it, i] = pick(free), w = BY_ID[it.t].w, p = this.route(...me, (a, b) => { const x = a - CX; return (b === it.y && (x === it.x - 1 || x === it.x + w)) || (Math.abs(b - it.y) === 1 && x >= it.x && x < it.x + w); }); if (p) { c.task = { path: p, wait: rnd(9, 17), pose: pick(SEATS[it.t].pose), perch: this.seatOf(it, i), done: () => { const k = 'den-' + c.id; if (!S.used[k]) { S.used[k] = 1; s.h = Math.min(20, s.h + 1); this.emote(c, 'heart'); } } }; return; } }
    this.wander(c, { x: CX + 8, y: 7 }, rnd(3, 7), pick(['sit', 'purr']));
  },
};
