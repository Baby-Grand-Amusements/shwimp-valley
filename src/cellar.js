// Under the castle: eight rooms of boxes, a ball of yarn, nine lives, and a vacuum called Gregory.
// Time stands still down here, and so do the cats upstairs.
import { S, save } from './state.js';
import { HATS } from './data.js';
import { sfx } from './audio.js';
import { say, choose, scene as cut, toast, icon, addCard, ui } from './ui.js';
import * as UI from './ui.js';

const T = 16, W = 18, H = 12, IDS = 'abcdefgh', rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], tileC = t => t * T + 8, key = (x, y) => x + ',' + y, wait = ms => new Promise(r => setTimeout(r, ms));
export const CL = 200; // rooms sit side by side, far to the right of the castle hall
const HALL = 140, HATCH = [(HALL + 16) * T, 12 * T], DOCK = [(HALL + 12.5) * T, 11.7 * T]; // both on the castle's bottom row, where furniture can't go
const WAYS = { a: { n: 'b' }, b: { s: 'a', w: 'c', e: 'e', n: 'g' }, c: { e: 'b', n: 'd' }, d: { s: 'c' }, e: { w: 'b', n: 'f' }, f: { s: 'e' }, g: { s: 'b', n: 'h' }, h: { s: 'g' } }, BACK = { n: 's', s: 'n', e: 'w', w: 'e' };
const ENTER = { n: [144, 54, 'd'], s: [144, 170, 'u'], w: [17, 115, 'r'], e: [271, 115, 'l'], ladder: [40, 80, 'd'], milk: [44, 60, 'd'] };
const LIVES = 9, BURN = 18;
const NAMES = { a: 'Under the castle', b: 'The crossroads', c: 'Three paws', d: 'Lost property', e: 'The dark bit', f: 'Behind the sofa', g: 'Not a trap', h: 'The vacuum' };
const HINT = { a: 'Something is humming, further in.', b: 'West, east, or the big locked door.', c: 'Push a crate onto each paw. Nap to put them back.', d: 'Swat the dust bunnies.', e: 'Light all four tins before they go out.', f: 'Hit the targets with yarn.', g: 'North, past the sun. Don’t step in the sun.', h: 'Dodge him. When he inhales, roll yarn into him. Then hit the button.' };
const DONE = { a: 'Something is humming, further in.', b: 'North. The humming is north.', c: 'All three paws are happy.', d: 'It’s all here. Every sock.', e: 'It’s quite cozy with the lights on.', f: 'The gap has been minded.', g: 'The sun is still on, if you’d like some.', h: 'Very clean floor.' };
const NOTES = { // tile along the back wall, then what it says
  a: [5, 'HOW TO BASEMENT', 'Crates with a paw on them can be pushed. Walk into one like you mean it.', 'If it all goes wrong, have a nap. They go back by themselves. We don’t ask.'],
  b: [12, 'A map, in crayon.', 'West says BOXES. East says DARK. North says NO. The NO is underlined twice.'],
  c: [6, 'Three paws, three crates. The fourth crate is there for company.'], d: [8, 'LOST PROPERTY', 'If you’ve lost it, it’s here. If it’s here, it’s his now.'],
  e: [6, 'Kindly light all four tins at once.', 'They don’t last. Nothing does. Have a nice day.'], f: [12, 'MIND THE GAP', 'It goes all the way behind the sofa. THE sofa.'],
  g: [6, 'DEFINITELY NOT A TRAP', 'Just some nice warm sunshine. Indoors. Underground.'], h: [12, 'DAYS SINCE LAST CAT', 'It says 4,015. Someone has crossed it out and written 0.'],
};
const GREG = ['FLOOR STATUS: ADEQUATE.', 'I HAVE COUNTED THE CATS. ALL OF THEM SHED. THIS IS JOB SECURITY.', 'TODAY I CLEANED ONE SPOT NINE TIMES. IT WAS A GOOD SPOT.', 'QUERY: WHAT IS A NAP. …ADDED TO SCHEDULE.', 'THE FLUFFY KNIGHT SALUTED ME. I SALUTED BACK. I DO NOT HAVE ARMS.', 'I FOUND A SOCK. I DID NOT EAT THE SOCK. PLEASE ACKNOWLEDGE.', 'THE BASEMENT IS QUIET WITHOUT ME. I WENT TO CHECK. IT WAS STILL THERE.'];
let here = null; // the room being shown, or null

const solved = id => ({ a: true, b: S.cel.open, g: S.flags.gregory, h: S.flags.gregory })[id] ?? !!S.cel['done_' + id];
export function cellarHud() {
  if (!here) return ''; const n = S.cel.lives ?? LIVES, B = here.boss;
  return `<b>${NAMES[here.id]}</b><p class="lives" aria-label="${n} of ${LIVES} lives">${[...Array(LIVES)].map((_, i) => `<img src="${icon(i < n ? 'heart' : 'heart0')}" alt="">`).join('')}</p><p>${B ? `His battery: ${'▮'.repeat(B.hp)}${'▯'.repeat(3 - B.hp)}. ` : ''}${(solved(here.id) || (here.id === 'f' && here.hits.every(h => h.on)) ? DONE : HINT)[here.id]}</p>`;
}

// mixed into the Valley scene
export const cellarMethods = {
  // ---------------------------------------------------------------- the hatch, and Gregory's parking spot
  buildHatch() {
    this.hatchIm?.destroy(); this.gregIm?.destroy(); this.hatchIm = this.gregIm = null; if (!S.flags.castle) return;
    this.hatchIm = this.add.image(...HATCH, 'a', S.cel.seen ? 'hatch1' : 'hatch0').setOrigin(.5, 1).setDepth(-660); this.gregIm = this.add.image(...DOCK, 'a', 'vac_glad').setOrigin(.5, 1).setDepth(DOCK[1]).setVisible(!!S.flags.gregory && !this.p.ride);
  },
  hatchTargets(add) {
    if (this.p.perch) return; add(HATCH[0], HATCH[1] - 8, 'Go down', () => this.goDown(), 24, 0);
    if (S.flags.gregory && !this.p.ride) add(DOCK[0], DOCK[1] - 6, 'Talk to Gregory', () => this.talkGregory(), 26, 2);
  },
  async hearHum() { S.cel.heard = 1; this.look = { x: HATCH[0] - 24, y: HATCH[1] - 14 }; sfx('hum'); await say('shwimp', ['Something under the floor is humming.', 'It’s the note vacuums hum. I’m going to go down there and be rude to it.']); this.look = null; save(); },
  async goDown() {
    if (!S.cel.seen) { await say(null, ['A hatch in the floor. Somebody has written STORAGE on it. Somebody else has added (HUNGRY).']); S.cel.seen = 1; S.cel.heard = 1; S.cel.lives = LIVES; this.hatchIm.setFrame('hatch1'); }
    this.goCell('a', 'ladder');
  },
  async talkGregory() {
    const n = S.cel.greg = (S.cel.greg ?? -1) + 1, r = await choose('gregory', GREG[n % GREG.length], ['Ride him', 'Say “good job”', 'Bye']); if (r === 1) { sfx('purr'); this.gregIm.setFrame('vac_calm'); this.emote({ x: DOCK[0], y: DOCK[1] - 6 }, 'heart'); setTimeout(() => this.gregIm?.setFrame('vac_glad'), 900); return say('gregory', [pick(['PLEASE DO NOT STOP SAYING THAT.', 'STORING. STORING. STORED FOREVER.', 'THIS UNIT IS FINE. THIS UNIT IS NOT CRYING. IT IS LUBRICANT.'])]); }
    if (r) return; this.p.ride = 1; this.gregIm.setVisible(false); Object.assign(this.p, { x: DOCK[0], y: DOCK[1] - 6, vx: 0, vy: 0 }); this.path = null; sfx('vac'); if (!S.cards.includes('snap-ride')) { await cut('snap-ride', 'gregory', ['PASSENGER DETECTED. PASSENGER IS: CAT.', 'WARRANTY: VOID. MOOD: GOOD.']); toast('Ride Gregory anywhere in the valley. He knows his own way home.', 'vac_glad', 7000); save(); }
  },
  hopOff() { const p = this.p; if (!p.ride) return; p.ride = 0; this.rideIm?.setVisible(false); this.poof(p.x, p.y - 4); sfx('ok'); this.gregIm?.setVisible(true); },
  drawRide(dt, time) { // Shwimp, seated, being driven about
    const p = this.p; this.rideIm ??= this.add.image(0, 0, 'a', 'vac_glad').setOrigin(.5, 1); const go = Math.hypot(p.vx, p.vy) > 12, bob = go ? Math.floor(time / 90) % 2 : 0;
    this.rideIm.setVisible(true).setFrame(go ? 'vac_glad' : 'vac_calm').setPosition(p.x, p.y + 5).setDepth(p.y); this.showMe(p.x, p.y - 12 - bob, go && time % 1600 < 700 ? 'happy0' : 'sit', false, 'd', p.y + .2);
    if (go && (this.humT = (this.humT || 0) - dt) < 0) { this.humT = .42; sfx('hum'); for (const c of Object.values(this.catsOn)) if (!c.visitor && !!c.den === !!p.den && !(c.spook > time) && Math.hypot(c.x - p.x, c.y - p.y) < 34) { c.spook = time + 6000; c.jump = .3; this.emote(c, pick(['bang', 'ask', 'heart', 'note'])); } }
  },

  // ---------------------------------------------------------------- moving between rooms
  async goCell(id, from) {
    if (this.moving) return; this.moving = true; const p = this.p; this.path = null; this.goal = null; this.setMode(null); if (from === 'ladder') { this.held.clear(); sfx('door'); } this.cameras.main.fadeOut(170, 16, 12, 22); await wait(190);
    this.dropCell(); Object.assign(p, { room: true, den: false, perch: null, cell: id, vx: 0, vy: 0, lock: 0, pose: null, kick: null }); this.buildCell(id); const [x, y, d] = ENTER[from]; p.x = here.O + x; p.y = y; p.dir = d; p.safe = Math.max(p.safe || 0, .9);
    this.bounds(); this.snapCam = true; this.cameras.main.fadeIn(260, 16, 12, 22); this.moving = false; UI.refresh(); save(); if (id === 'h' && here.boss) { p.y = 162; this.meetBoss(); } else if (id === 'g' && !S.cel.sun) { S.cel.sun = 1; await say('shwimp', ['Sunbeams. In a basement. Moving about, looking for someone.', 'I am not going to lie down in one. I’m stronger than that. I’m almost certain.']); }
  },
  async goUp(line) {
    if (this.moving) return; this.moving = true; sfx('door'); this.held.clear(); this.path = null; this.cameras.main.fadeOut(220, 16, 32, 31); await wait(240); this.dropCell(); Object.assign(this.p, { room: true, den: true, cell: null, x: HATCH[0] - 26, y: 180, dir: 'd', vx: 0, vy: 0, lock: 0, pose: null, kick: null }); this.buildHatch(); this.bounds(); this.snapCam = true; this.cameras.main.fadeIn(300, 16, 32, 31); this.moving = false; UI.refresh(); save(); if (line) await say(...line);
  },
  dropCell() { if (!here) return; for (const o of here.ims) o.destroy(); here.g.destroy(); this.yarn?.im.destroy(); this.yarn = null; here = null; this.p.cell = null; },
  buildCell(id) {
    const i = IDS.indexOf(id), O = (CL + i * 40) * T, rows = this.map.cellar[id], c = here = { id, O, rows, ims: [], occ: new Map(), crates: [], plates: [], tins: [], hits: [], buns: [], beams: [], gates: [], boss: null, g: this.add.graphics().setDepth(-500), t: 0 }, done = solved(id);
    const im = (x, y, f, depth) => { const o = this.add.image(O + x, y, 'a', f).setOrigin(.5, 1).setDepth(depth ?? y); c.ims.push(o); return o; }; c.im = im; this.cellar = c;
    if (!this.textures.get('cellar').has(id)) IDS.split('').forEach((k, n) => this.textures.get('cellar').add(k, 0, n % 4 * W * T, Math.floor(n / 4) * H * T, W * T, H * T)); c.ims.push(this.add.image(O, 0, 'cellar', id).setOrigin(0).setDepth(-1000));
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      const X = tileC(x), Y = (y + 1) * T;
      if (ch === 'C') c.crates.push({ x, y, x0: x, y0: y }); if (ch === 'P') c.plates.push({ x, y, im: im(X, Y, 'plate0', -700) });
      if (ch === 'L') { c.occ.set(key(x, y), 1); im(X, Y - 1, 'tin'); c.tins.push({ x, y, t: done ? 1e9 : 0, fl: im(X, Y - 9, 'flame0', Y + 1).setVisible(done) }); }
      if (ch === 'S') { c.occ.set(key(x, y), 1); c.hits.push({ x, y, on: done, im: im(X, Y - 1, done ? 'swi1' : 'swi0') }); }
      if (ch === 'B' && !(id !== 'e' && done && id !== 'a') && !(id === 'e' && done)) this.addBunny(X, Y - 4); if (ch === 'k') { c.occ.set(key(x, y), 1); im(X, Y, 'socks'); } if (ch === 'M') { c.milk = [X, Y - 4]; im(X, Y - 2, 'bowl', Y - 6); }
      if (ch === 'O') { c.occ.set(key(x, y), 1); c.occ.set(key(x + 1, y), 1); im(X + 8, Y, 'statue'); } if (ch === 'T' && (id === 'f' || done)) this.addChest(x, y, id === 'f' ? S.cel.key : S.cel.yarn);
    }));
    if (id === 'c' && done) c.plates.forEach((p, n) => Object.assign(c.crates[n], { x: p.x, y: p.y })); if (id === 'a' && S.cel.done_a) Object.assign(c.crates[0], { x: 8, y: 8 });
    for (const k of c.crates) { k.im = im(tileC(k.x), (k.y + 1) * T, 'crate'); c.occ.set(key(k.x, k.y), k); } this.checkPlates(true); if (id === 'f') c.hits.forEach((h, n) => h.on && this.addBridge(n));
    const note = NOTES[id]; im(tileC(note[0]), 38, 'notice', -600);
    if (id === 'b' ? !S.cel.open : (id === 'c' || id === 'e') && !done) this.shut('n'); if (id === 'b' && !S.cel.open) c.lock = im(144, 41, 'padlock', 50);
    if (id === 'g') { for (const [y, v, off] of [[4, 34, 0], [6, -44, 70], [8, 28, 140]]) for (const k of [0, 1]) c.beams.push({ y: y * T, v, x: off + k * 152 }); if (S.cats.reginald?.in) { c.reg = im(214, 172, 'reginald_sit'); c.occ.set('13,10', 1); } }
    if (id === 'h' && !S.flags.gregory) { this.shut('s'); c.boss = { x: 144, y: 84, hp: S.cel.hp || 3, st: 'wait', t: 0, n: 0, vx: 0, vy: 0, im: im(144, 96, 'vac_off') }; }
  },
  shut(d) { const n = d === 'n'; here.gates.push({ d, im: here.im(144, n ? 48 : 192, n ? 'gate' : 'gates', n ? 47 : 193) }); },
  unshut(d) { const c = here, k = c.gates.find(g => g.d === d); if (!k) return; c.gates.splice(c.gates.indexOf(k), 1); sfx('knock'); this.shake(160, .005); this.poof(k.im.x, k.im.y - 6); this.tweens.add({ targets: k.im, y: k.im.y + (d === 'n' ? -34 : 20), alpha: 0, duration: 420 }); },
  addChest(x, y, open) { const c = here; c.occ.set(key(x, y), 1); c.chest = { x: tileC(x), y: (y + 1) * T, open, im: c.im(tileC(x), (y + 1) * T, open ? 'chest1' : 'chest0') }; },
  addBridge(n) { const c = here; c['br' + n] = 1; c.im(144, n ? 112 : 144, 'bridge', -650); },
  cellSolid(X, y) {
    const c = here; if (!c) return true; const x = X - c.O / T, ch = c.rows[y]?.[x]; if (ch == null || y < 2 || ch === '#' || ch === 'x' || c.occ.has(key(x, y))) return true; if ((y === 2 && c.gates.some(g => g.d === 'n')) || (y === 11 && c.gates.some(g => g.d === 's'))) return true;
    return ch === '~' && !((x === 8 || x === 9) && c[y > 6 ? 'br0' : 'br1']);
  },
  cellBlocked(x, y, r = 5) { for (const [a, b] of [[-r, -r * .7], [r, -r * .7], [-r, r * .4], [r, r * .4]]) if (this.cellSolid(Math.floor((x + a) / T), Math.floor((y + b) / T))) return true; return false; },
  cellDoors() {
    const p = this.p, c = here, x = p.x - c.O, w = WAYS[c.id], d = p.y < 47.5 && Math.abs(x - 144) < 18 ? 'n' : p.y > 182.5 ? 's' : x < 12 ? 'w' : x > 276 ? 'e' : null; if (d && w[d] && !this.moving && !p.kick) this.goCell(w[d], BACK[d]);
  },

  // ---------------------------------------------------------------- what there is to paw at
  cellTargets(add) {
    const c = here, p = this.p, O = c.O; if (c.boss) { if (c.boss.st === 'jam') add(c.boss.x + O, c.boss.y, 'HIT THE BUTTON', () => this.bonk(), 34, 30); }
    for (const b of c.buns) add(b.x + O, b.y - 3, 'Swat', () => this.swatBunny(b), 27, 9); if (c.boss) return;
    if (c.id === 'a') add(O + 40, 50, 'Climb out', () => this.goUp(), 20); const n = NOTES[c.id]; add(O + tileC(n[0]), 44, 'Read note', () => say(null, n.slice(1)), 20);
    for (const k of c.crates) if (!this.tweens.isTweening(k.im)) add(O + tileC(k.x), tileC(k.y), 'Push', () => { const dx = tileC(k.x) + O - p.x, dy = tileC(k.y) + 3 - p.y; this.push(k, ...(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])); }, 22, -3);
    for (const t of c.tins) if (t.t <= 0) add(O + tileC(t.x), tileC(t.y), 'Light it', () => { t.t = BURN; t.fl.setVisible(true); sfx('ok'); this.face(O + tileC(t.x), tileC(t.y)); this.poof(O + tileC(t.x), tileC(t.y) - 6); if (c.tins.every(q => q.t > 0)) this.solve('e', 'All four. The dark bit is now the slightly dim bit.'); }, 22, 2);
    if (c.chest && !c.chest.open) add(O + c.chest.x, c.chest.y - 6, 'Open', () => this.openChest(), 25, 6);
    if (c.lock) add(O + 144, 48, S.cel.key ? 'Unlock' : 'Try door', () => this.tryLock(), 26, 4);
    if (c.milk) add(O + c.milk[0], c.milk[1], 'Have a snack', () => { sfx('purr'); this.pose('purr', .8); this.emote(p, 'heart'); if (S.cel.lives < LIVES) toast('Nine lives again.', 'heart'); S.cel.lives = LIVES; S.energy = 100; UI.refresh(); }, 24);
    if (c.reg) add(O + 214, 168, 'Talk to Sir Reginald', () => say('reginald', S.flags.gregory ? ['You ended it. With kindness, I’m told. I had prepared for swords.', 'I should like to apologise to him. I shall need a short speech and a brush.'] : ['In my youth I fought a vacuum. We both lost. Lady, this is the one.', 'I’ll hold this door. From this side. It’s the more important side.']), 26, 4);
    if (c.id === 'b') add(O + 144, 104, 'Admire statue', () => say('shwimp', [pick(['A shrimp, in stone. Whoever lived down here had taste.', 'It’s looking north. I’d also like to be looking at something else.'])]), 26, -4);
    if (c.id === 'd') c.rows.forEach((r, y) => [...r].forEach((ch, x) => ch === 'k' && add(O + tileC(x), tileC(y), 'Rummage', () => say('shwimp', [pick(['Eleven left socks. One right sock. It’s doing its best.', 'A TV remote. A better TV remote. The remote they blamed me for.', 'My yellow mouse. I grieved for you. There was a small service.', 'Forty hair ties. I put them here. I don’t know how, but I know it was me.', 'A pen that works. No one will ever believe me.'])]), 22)));
  },
  cellPrompt() { return this.p.cell && S.cel.yarn && !this.yarn ? 'Roll yarn' : this.p.ride ? 'Hop off' : ''; },
  cellAct() { const p = this.p; if (p.ride) { this.hopOff(); return true; } if (!p.cell || !S.cel.yarn) return false; this.roll(); return true; }, // E, with nothing in reach
  tapDoor(X, y) { // doors come first, or tapping the one you just used only boops Shwimp
    const c = here, w = WAYS[c.id], x = X - c.O, mid = Math.abs(x - 144) < 22, side = Math.abs(y - 112) < 24, d = mid && y < 48 ? 'n' : mid && y > 180 ? 's' : side && x < 14 ? 'w' : side && x > 274 ? 'e' : null; if (!d || !w[d] || c.gates.some(g => g.d === d)) return false;
    const [tx, ty] = { n: [9, 2], s: [9, 11], w: [0, 7], e: [17, 7] }[d], r = this.route(...this.tileOf(this.p), (a, b) => a === tx + c.O / T && b === ty); if (!r) return false; const [sx, sy] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[d]; this.path = [...r, [tx + sx + c.O / T, ty + sy]]; this.goal = null; this.emoteAt(X, y); return true; // one step past the sill
  },
  tapCell(x, y) { // tapping something far away sends the yarn at it
    const c = here; if (!c || !S.cel.yarn) return false; const t = this.marks().find(m => Math.hypot(m.x - x, m.y - 8 - y) < 18); if (!t || Math.hypot(t.x - this.p.x, t.y - this.p.y) < 26) return false; if (c.boss?.st === 'jam' && t.boss) return false; this.path = null; this.face(t.x, t.y); this.roll(t); return true;
  },
  marks() { const c = here, O = c.O; return [...c.hits.filter(h => !h.on).map(h => ({ x: O + tileC(h.x), y: tileC(h.y) + 3 })), ...c.buns.map(b => ({ x: O + b.x, y: b.y })), ...(c.boss ? [{ x: O + c.boss.x, y: c.boss.y, boss: 1 }] : [])]; },
  solve(id, line) { S.cel['done_' + id] = 1; if (id === 'e') for (const t of here.tins) t.t = 1e9; sfx('win'); this.unshut('n'); if (line) toast(line, 'spark', 5000); this.cheer(1); UI.refresh(); save(); },
  async tryLock() {
    if (!S.cel.key) return say('shwimp', ['Locked. The keyhole is shaped like a fish.', S.cel.yarn ? 'Fish live by water. Or behind sofas. I’ll look east.' : 'I respect it, but I hate it.']);
    S.cel.open = 1; here.lock.destroy(); here.lock = null; sfx('gold'); this.unshut('n'); UI.refresh(); save(); await say('shwimp', ['Fish goes in the fish hole.', '…The humming just stopped. That’s worse.']);
  },
  async openChest() {
    const c = here, k = c.chest, yarn = c.id === 'd', p = this.p; k.open = 1; k.im.setFrame('chest1'); sfx('gold'); this.poof(k.im.x, k.y - 12); S.cel[yarn ? 'yarn' : 'key'] = 1; if (!yarn) S.cel.done_f = 1; p.dir = 'd'; this.pose('happy1', 9e9); const up = this.add.image(p.x, p.y - 26, 'a', yarn ? 'yarn' : 'fishkey').setDepth(61000); save();
    await say(null, yarn ? ['You found the YARN BALL!', `It goes where you point it, and it always comes back. ${ui.touch ? 'Tap something far away' : 'Press E with nothing nearby'} to send it off.`, 'You had one of these. You lost it under a sofa. It’s the same one.'] : ['You found the FISH KEY!', 'It’s shaped like a fish and it smells like one. Best key so far.']); up.destroy(); p.lock = 0; p.pose = null; this.cheer(1); UI.refresh();
  },

  // ---------------------------------------------------------------- crates
  push(k, dx, dy) {
    const c = here, x = k.x + dx, y = k.y + dy, ch = c.rows[y]?.[x], w = WAYS[c.id]; if (this.tweens.isTweening(k.im)) return; const lane = (w.n && y < 4 && (x === 8 || x === 9)) || (w.s && y > 9 && (x === 8 || x === 9)) || (w.w && x < 2 && (y === 6 || y === 7)) || (w.e && x > 15 && (y === 6 || y === 7)) || (c.id === 'a' && x < 4 && y < 5);
    if (!ch || '#x~'.includes(ch) || c.occ.has(key(x, y)) || y < 3 || y > 10 || lane) { if (!(this.noT > performance.now())) { this.noT = performance.now() + 700; sfx('no'); if (lane) toast('It won’t block a door. It has manners.', 'crate'); } return; }
    c.occ.delete(key(k.x, k.y)); k.x = x; k.y = y; c.occ.set(key(x, y), k); sfx('push'); this.tweens.add({ targets: k.im, x: c.O + tileC(x), y: (y + 1) * T, duration: 170, onUpdate: () => k.im.setDepth(k.im.y), onComplete: () => here === c && this.checkPlates() }); if (c.id === 'a' && k.x > 7 && !S.cel.done_a) S.cel.done_a = 1;
  },
  checkPlates(quiet) { const c = here; let n = 0; for (const p of c.plates) { const on = c.occ.has(key(p.x, p.y)); if (on !== !!p.on) { p.on = on; p.im.setFrame('plate' + +on); if (!quiet) sfx(on ? 'get' : 'ok'); } n += on; } for (const k of c.crates) if (c.plates.some(p => p.x === k.x && p.y === k.y)) k.im.setTint(0xb4ffc0); else k.im.clearTint(); if (!quiet && c.id === 'c' && n === c.plates.length && !S.cel.done_c) this.solve('c', 'Click. Click. Click. Something opened.'); },
  resetCrates() { const c = here; if (!c.crates.length || solved(c.id) && c.id !== 'a' || c.crates.every(k => k.x === k.x0 && k.y === k.y0)) return; for (const k of c.crates) c.occ.delete(key(k.x, k.y)); for (const k of c.crates) { k.x = k.x0; k.y = k.y0; c.occ.set(key(k.x, k.y), k); k.im.setPosition(c.O + tileC(k.x), (k.y + 1) * T).setDepth((k.y + 1) * T); this.poof(k.im.x, k.im.y - 6); } if (this.cellBlocked(this.p.x, this.p.y)) Object.assign(this.p, c.id === 'a' ? { x: c.O + 40, y: 62 } : { x: c.O + 264, y: 115 }); this.checkPlates(true); sfx('place'); toast('The crates went back. You didn’t see how. You were asleep.', 'crate'); },

  // ---------------------------------------------------------------- yarn
  roll(at) {
    if (this.yarn || this.p.lock > 0) return; const p = this.p, c = here, [fx, fy] = { d: [0, 1], u: [0, -1], l: [-1, 0], r: [1, 0] }[p.dir], X = p.x, Y = p.y - 2; let dx = fx, dy = fy;
    const aim = at ? [at] : this.marks().map(m => { const d = Math.hypot(m.x - X, m.y - Y); return { ...m, d, a: Math.acos(Math.min(1, ((m.x - X) * fx + (m.y - Y) * fy) / d)) }; }).filter(m => m.a < (m.boss ? .8 : .26) && m.d < 250).sort((a, b) => a.d - b.d); // a little help with the aim
    if (aim[0]) { const d = Math.hypot(aim[0].x - X, aim[0].y - Y) || 1; dx = (aim[0].x - X) / d; dy = (aim[0].y - Y) / d; } this.pose('swat1', .2); p.flipPose = dx > 0; sfx('roll'); this.yarn = { x: X + dx * 6, y: Y + dy * 6, vx: dx * 240, vy: dy * 240, t: 1.5, im: this.add.image(X, Y, 'a', 'yarn') }; UI.prompt('');
  },
  endYarn(hit) { const y = this.yarn; if (!y) return; this.yarn = null; if (hit) this.poof(y.x, y.y - 3); const p = this.p; this.tweens.add({ targets: y.im, x: p.x, y: p.y - 6, scale: .6, duration: 200, onComplete: () => y.im.destroy() }); },
  yarnTick(dt) {
    const y = this.yarn, c = here; if (!y) return; y.x += y.vx * dt; y.y += y.vy * dt; y.t -= dt; y.im.setPosition(y.x, y.y).setDepth(y.y + 6).setAngle(y.im.angle + dt * 900 * (y.vx < 0 ? -1 : 1)); const lx = y.x - c.O;
    for (const [n, h] of c.hits.entries()) if (!h.on && Math.hypot(lx - tileC(h.x), y.y - tileC(h.y) - 3) < 13) { h.on = true; h.im.setFrame('swi1'); sfx('get'); this.poof(y.x, y.y - 8); this.addBridge(n); sfx('place'); this.shake(150, .005); if (c.hits.every(q => q.on)) toast('The gap has been minded.', 'bridge'); return this.endYarn(true); }
    for (const b of c.buns) if (Math.hypot(lx - b.x, y.y - b.y) < 12) { this.popBunny(b); return this.endYarn(); }
    const B = c.boss; if (B && B.st !== 'jam' && Math.hypot(lx - B.x, y.y - B.y) < 18) { if (B.st === 'inhale') { y.im.destroy(); this.yarn = null; return this.jam(); } sfx('boing'); this.endYarn(true); if (!B.told) { B.told = 1; toast('It bounced off. It needs to go in the front, while he’s inhaling.', 'yarn', 5000); } return; }
    const tx = Math.floor(lx / T), ty = Math.floor(y.y / T), ch = c.rows[ty]?.[tx]; if (y.t <= 0 || !ch || ty < 3 || '#x'.includes(ch) || (c.occ.has(key(tx, ty)) && ch !== 'S')) this.endYarn(true);
  },

  // ---------------------------------------------------------------- dust bunnies
  addBunny(x, y) { here.buns.push({ x, y, t: rnd(.2, 1), hop: 0, vx: 0, vy: 0, im: here.im(x, y, 'bun0') }); },
  swatBunny(b) { this.face(b.x + here.O, b.y); this.pose('swat1', .2); this.p.flipPose = b.x + here.O > this.p.x; this.popBunny(b); },
  popBunny(b) {
    const c = here, i = c.buns.indexOf(b); if (i < 0) return; c.buns.splice(i, 1); b.im.setVisible(false); sfx('puff'); for (let k = 0; k < 2; k++) this.poof(b.x + c.O, b.y - 4); if (Math.random() < .4) this.gain(pick(['twig', 'card', 'card', 'shrimp']), 1, b.x + c.O, b.y);
    if (c.id === 'd' && !c.buns.length && !S.cel.done_d) { S.cel.done_d = 1; sfx('win'); const x = 8, y = 6; this.addChest(x, y, false); this.poof(c.O + tileC(x), 104); if (Math.hypot(this.p.x - c.O - tileC(x), this.p.y - tileC(y)) < 16) this.p.y = 126; UI.refresh(); save(); }
  },
  bunTick(dt) {
    const c = here, p = this.p, px = p.x - c.O; for (const b of c.buns) {
      b.t -= dt; if (b.t <= 0) { b.hop = b.hop ? 0 : 1; b.t = b.hop ? .4 : rnd(.35, .9); if (b.hop) { const d = Math.hypot(px - b.x, p.y - b.y), a = d < 96 ? Math.atan2(p.y - b.y, px - b.x) + rnd(-.5, .5) : rnd(0, 6.3); b.vx = Math.cos(a) * 46; b.vy = Math.sin(a) * 46; } }
      if (b.hop) { const x = b.x + b.vx * dt, y = b.y + b.vy * dt; if (!this.cellBlocked(c.O + x, b.y) && x > 20 && x < 268) b.x = x; if (!this.cellBlocked(c.O + b.x, y) && y > 54 && y < 174) b.y = y; }
      b.im.setFrame('bun' + b.hop).setPosition(c.O + b.x, b.y + 2 - (b.hop ? Math.sin(b.t / .4 * Math.PI) * 6 : 0)).setDepth(b.y); if (Math.hypot(px - b.x, (p.y - b.y) * 1.2) < 11) this.hurt(p.x - c.O - b.x, p.y - b.y, 'Achoo.');
    }
  },

  // ---------------------------------------------------------------- nine lives
  hurt(dx, dy, line) {
    const p = this.p; if (p.safe > 0 || this.fainting || this.moving) return; p.safe = p.hurtT = 1.4; const d = Math.hypot(dx, dy) || 1; p.kick = { x: dx / d * 190, y: dy / d * 190, t: .17 }; this.path = null; this.nap = false; S.cel.lives = (S.cel.lives ?? LIVES) - 1; sfx('achoo'); sfx('meow', 'shwimp'); this.emote(p, 'bang'); this.shake(130, .006); UI.refresh(); if (S.cel.lives <= 0) this.faint(); else if (line && Math.random() < .3) toast(line, 'bun0', 1600);
  },
  async faint() {
    this.fainting = true; this.pose('z0', 9e9); sfx('sleep'); await wait(900); await say(null, ['That was life number nine.', 'You check your other pocket. Nine more. Cats always carry spares.']); S.cel.lives = LIVES; this.fainting = false; await (S.cel.open ? this.goCell('g', 'milk') : this.goCell('a', 'ladder')); this.p.safe = 1.5;
  },
  async sunned() {
    this.fainting = true; this.path = null; this.held.clear(); this.pose('z0', 9e9); sfx('purr'); for (let i = 0; i < 3; i++) { this.emote({ x: this.p.x - 4, y: this.p.y + 6 }, 'zzz'); await wait(420); } this.fainting = false; await this.goCell('g', 's'); toast(pick(['You woke up back at the start. Best trap so far.', 'So warm. So worth it. Back to the door.', 'Four minutes later, you remember what you were doing.']), 'zzz');
  },

  // ---------------------------------------------------------------- Gregory
  async meetBoss() { const B = here.boss; await say('gregory', S.cel.met ? ['OBSTACLE IS: STILL CAT.'] : ['…', 'OBSTACLE DETECTED.', 'OBSTACLE IS: CAT.']); if (here?.boss !== B) return; B.st = 'roam'; B.t = 1.2; sfx('vac'); if (!S.cel.met) { S.cel.met = 1; await say('gregory', ['COMMENCING CLEANING.']); } UI.refresh(); },
  jam() { const B = here.boss; B.st = 'jam'; B.t = 4.2; sfx('boing'); sfx('knock'); this.shake(200, .008); this.poof(here.O + B.x, B.y); toast('He’s jammed! Hit the button!', 'yarn', 2200); },
  bonk() {
    const c = here, B = c.boss, p = this.p; if (B?.st !== 'jam') return; S.cel.hp = --B.hp; sfx('stamp'); this.pose('swat1', .25); p.flipPose = B.x + c.O > p.x; this.shake(260, .012); for (let i = 0; i < 3; i++) this.poof(c.O + B.x + rnd(-12, 12), B.y - rnd(0, 18)); UI.refresh(); if (B.hp <= 0) return this.endBoss();
    const d = Math.hypot(p.x - c.O - B.x, p.y - B.y) || 1; p.kick = { x: (p.x - c.O - B.x) / d * 150, y: (p.y - B.y) / d * 150, t: .2 }; p.safe = 1; B.st = 'roam'; B.t = 1.3; B.n = 0; toast(['', 'BATTERY LOW. ANGER HIGH.', 'OW. ADDING CAT TO LIST.'][B.hp], 'vac_mad', 2600); for (let i = c.buns.length; i < 4 - B.hp; i++) this.addBunny(B.x + rnd(-14, 14), Math.min(166, B.y + 14));
  },
  bossTick(dt, time) {
    const c = here, B = c.boss, p = this.p, px = p.x - c.O, dx = px - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1, rage = 3 - B.hp; B.t -= dt; let f = 'vac_calm', shake = 0; const step = (vx, vy) => { const x = B.x + vx * dt, y = B.y + vy * dt, bad = (x, y) => this.cellBlocked(c.O + x, y, 13) || y < 62; let hit = false; if (!bad(x, B.y)) B.x = x; else hit = true; if (!bad(B.x, y)) B.y = y; else hit = true; return hit; };
    if (B.st === 'roam') { const v = B.back > 0 ? -60 : 26; B.back = (B.back || 0) - dt; step(dx / d * v, dy / d * v); if (B.t <= 0) { B.st = 'aim'; B.t = .85 - rage * .07; sfx('key'); } }
    else if (B.st === 'aim') { f = 'vac_mad'; shake = 1; if (B.t > .28) { B.vx = dx / d; B.vy = dy / d; } if (B.t <= 0) { B.st = 'charge'; B.t = 1.8; sfx('vac'); } }
    else if (B.st === 'charge') { f = 'vac_mad'; const v = 160 + rage * 18, x0 = B.x, y0 = B.y; step(B.vx * v, B.vy * v); if (Math.hypot(B.x - x0, B.y - y0) < v * dt * .55 || B.t <= 0) { sfx('knock'); this.shake(180, .008); this.poof(c.O + B.x, B.y); B.n++; if (B.n > rage) { B.st = 'inhale'; B.t = 4.2; B.n = 0; sfx('vac'); } else { B.st = 'roam'; B.t = .6; } } }
    else if (B.st === 'inhale') {
      f = 'vac_mad'; shake = .6; const v = (40 + rage * 9) * dt; if (!this.blocked(p.x - dx / d * v, p.y)) p.x -= dx / d * v; if (!this.blocked(p.x, p.y - dy / d * v)) p.y -= dy / d * v; if ((B.hum = (B.hum || 0) - dt) < 0) { B.hum = .3; sfx('hum'); }
      for (const b of [...c.buns]) { const bx = B.x - b.x, by = B.y - b.y, k = Math.hypot(bx, by) || 1; b.x += bx / k * 60 * dt; b.y += by / k * 60 * dt; if (k < 14) { c.buns.splice(c.buns.indexOf(b), 1); b.im.setVisible(false); sfx('puff'); } }
      for (let i = 0; i < 12; i++) { const a = i * .524 + .2, r = 96 - (time / 9 + i * 37) % 84; c.g.fillStyle(0xfff6e6, .5).fillRect(Math.round(c.O + B.x + Math.cos(a) * r), Math.round(B.y - 4 + Math.sin(a) * r * .8), 3, 1); } if (B.t <= 0) { B.st = 'roam'; B.t = 1.1; }
    } else if (B.st === 'jam') { f = 'vac_dizzy'; shake = B.t < 1.2 ? 1 : .4; if (B.t <= 0) { B.st = 'roam'; B.t = .8; sfx('boing'); toast('He coughed it up.', 'yarn', 1800); } }
    B.im.setFrame(f).setPosition(c.O + B.x + (shake ? Math.round(Math.sin(time / 22) * shake) : 0), B.y + 11).setDepth(B.y + 8); if (B.st !== 'jam' && B.st !== 'wait' && d < 19) { if (p.safe > 0) return; if (B.st === 'inhale' && !B.ate) { B.ate = 1; toast('He tried to eat you. You’re the wrong shape.', 'vac_mad', 2600); } this.hurt(dx, dy); B.st = 'roam'; B.t = 1.5; B.back = .9; sfx('boing'); }
  },
  async endBoss() {
    const c = here, B = c.boss; B.st = 'wait'; B.im.setFrame('vac_off'); for (const b of [...c.buns]) { b.im.setVisible(false); this.poof(c.O + b.x, b.y); } c.buns.length = 0; this.endYarn(); this.p.safe = 9e9; S.cel.lives = LIVES; await wait(900);
    await say('gregory', ['BIN: FULL. BATTERY: LOW. PRIDE: LOW.', 'ELEVEN YEARS I HAVE CLEANED THIS FLOOR.', 'NOBODY HAS EVER SAID “GOOD JOB.”']); const r = await choose('shwimp', '(It is a very clean floor.)', ['Good job', 'Good job, but slowly, with eye contact']);
    B.im.setFrame('vac_calm'); await say('gregory', ['…', r ? 'THE EYE CONTACT WAS A LOT.' : 'PROCESSING.', 'THERE IS SOMETHING IN MY SENSOR. IT IS DUST. I AM A VACUUM. IT IS ALWAYS DUST.']); B.im.setFrame('vac_glad'); S.flags.gregory = 1; await cut('snap-gregory', 'gregory', ['MY NAME IS GREGORY.', 'I HAVE NOT HAD A REASON TO SAY THAT BEFORE.']); await say('shwimp', ['I have a castle. It has a floor.', 'It’s a terrible floor, Gregory. It’s covered in cats.']); await say('gregory', ['…', 'I WILL GET MY THINGS. I DO NOT HAVE THINGS. I AM READY.']);
    if (here) here.boss = null; S.shrimp += 15; S.card += 12; S.twig += 8; if (!S.hats.includes('lint')) S.hats.push('lint'); this.p.safe = 0; sfx('win'); await this.goUp(); UI.refresh(); toast('Gregory emptied his bin: 15 shrimp, 12 cardboard, 8 twigs, one sock.', 'vac_glad', 7000); toast(`New hat: ${HATS.lint[0]}!`, 'hat_lint', 7000); save();
  },

  // ---------------------------------------------------------------- every frame
  cellTick(dt, time) {
    const c = here, p = this.p; if (!c || this.moving) return; c.t += dt; c.g.clear(); if (p.safe > 0) p.safe -= dt; if (this.nap) { S.energy = Math.min(100, S.energy + dt * 22); this.napT += dt; if (this.napT > 1.2 && this.napT - dt <= 1.2) this.resetCrates(); if (Math.random() < dt * 1.6) this.emote({ x: p.x - 4, y: p.y + 6 }, 'zzz'); }
    if (p.kick) { const k = p.kick; if (!this.blocked(p.x + k.x * dt, p.y)) p.x += k.x * dt; if (!this.blocked(p.x, p.y + k.y * dt)) p.y += k.y * dt; if ((k.t -= dt) <= 0) p.kick = null; }
    if (p.moving && !this.path && p.lock <= 0) { const [a, b] = { d: [0, 1], u: [0, -1], l: [-1, 0], r: [1, 0] }[p.dir], k = c.occ.get(key(Math.floor((p.x - c.O + a * 9) / T), Math.floor((p.y - 1 + b * 7) / T))); if (k?.im && Math.hypot(p.vx * a, p.vy * b) < 8) { if ((this.pushT = (this.pushT || 0) + dt) > .16) { this.pushT = 0; this.push(k, a, b); } } else this.pushT = 0; }
    this.yarnTick(dt); if (!this.fainting) { this.bunTick(dt); if (c.boss && c.boss.st !== 'wait') this.bossTick(dt, time); }
    c.tins.forEach((t, i) => { if (t.t > 0 && t.t < 1e8) { t.t -= dt; if (t.t <= 0) { t.fl.setVisible(false); sfx('puff'); this.poof(c.O + tileC(t.x), tileC(t.y) - 6); } } if (t.t > 0) t.fl.setFrame('flame' + Math.floor(time / 130 + i) % 3).setAlpha(t.t < 4 && Math.floor(time / 110) % 2 ? .45 : 1); });
    for (const b of c.beams) { b.x += b.v * dt; if (b.x > 304) b.x -= 304; if (b.x < 0) b.x += 304; const x0 = Math.max(16, b.x - 32), x1 = Math.min(272, b.x + 16); if (x1 <= x0) continue; const X = Math.round(c.O + x0), w = Math.round(x1 - x0); c.g.fillStyle(0xffd884, .34).fillRect(X, b.y, w, 32).fillStyle(0xfff0bd, .3).fillRect(X + 3, b.y + 3, Math.max(0, w - 6), 26); if (!this.fainting && !(p.safe > 0) && p.x - c.O > x0 - 1 && p.x - c.O < x1 + 1 && p.y > b.y + 1 && p.y < b.y + 31) this.sunned(); }
    this.me.setAlpha(p.hurtT > 0 && (p.hurtT -= dt) > 0 && Math.floor(time / 80) % 2 ? .35 : 1);
  },
  cellLights() { // how dark it is, and where it isn't
    const c = here, L = [[this.me.x, this.me.y - 6, c.id === 'e' && !solved('e') ? 34 : 64]]; for (const t of c.tins) if (t.t > 0) L.push([c.O + tileC(t.x), tileC(t.y) - 4, t.t < 4 ? 34 : 64]); if (c.id === 'a') L.push([c.O + 40, 40, 64]); if (c.id === 'g') { L.push([c.O + 40, 60, 46]); for (const b of c.beams) if (b.x > 20 && b.x < 284) L.push([c.O + b.x - 8, b.y + 14, 46]); } if (c.boss) L.push([c.O + c.boss.x, c.boss.y, 46]); if (c.chest && !c.chest.open) L.push([c.O + c.chest.x, c.chest.y - 8, 46]); for (const h of c.hits) L.push([c.O + tileC(h.x), tileC(h.y) - 4, 34]); if (this.yarn) L.push([this.yarn.x, this.yarn.y, 20]);
    return [c.id === 'e' && !solved('e') ? .9 : c.id === 'h' ? .26 : .36, L];
  },
  fighting() { return !!here?.boss && here.boss.st !== 'wait'; },
};
