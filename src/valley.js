import { S, save, load, reset, can, spend, has, pay, dateOf } from './state.js';
import { BUILD, BY_ID, CATS, CAT_ORDER, CASTLE_COST, HOMES, HATS, CARDS, QUESTS, SIGNS, CAPY, KEY_HINTS, MAIL, cozy, residents } from './data.js';
import * as UI from './ui.js';
import { ui, say, choose, scene as cut, addCard, toast, dayCard } from './ui.js';
import { sfx, play, unlock } from './audio.js';
import { newYearMethods, isEve } from './newyear.js';
import { springMethods, isSpring, thawDue, seasonNews } from './spring.js';
import { marketMethods, marketTonight, planMarket } from './market.js';
import { castleMethods, CX, MID, DOOR } from './castle.js';
import { cellarMethods, CL } from './cellar.js';
import { homeMethods, homeLevel, homeRefund, levelOf, boxLabel } from './homes.js';
import { openFavors, favorsDone, favorMethods } from './favors.js';

const T = 16, RX = 80, DIRS = { d: [0, 1], u: [0, -1], l: [-1, 0], r: [1, 0] }, KEYCAPS = 'ENTER';
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], key = (x, y) => x + ',' + y, wait = ms => new Promise(r => setTimeout(r, ms));
const tileC = t => t * T + 8;

const WALK = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
export class Valley extends Phaser.Scene {
  constructor() { super('valley'); }
  init(d) { this.map = d.map; this.ready = d.ready; }

  // ================================================================ setup
  create() {
    const M = this.map; this.propIms = []; this.groundIm = this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1000); this.add.image(RX * T, 0, 'room').setOrigin(0).setDepth(-1000); this.add.image(CX * T, 0, 'den').setOrigin(0).setDepth(-1000);
    this.add.rectangle(RX * T - 600, -600, 600, 1600, 0x10201f).setOrigin(0).setDepth(-1001);
    this.statics = []; this.trees = []; this.flames = []; this.occ = new Map(); this.objSprites = new Map(); this.catsOn = {}; this.itemSprites = [];
    const place = (p, ox) => { const im = this.add.image(ox + p.x, p.y, 'a', p.f).setOrigin(.5, 1).setDepth(p.y); if (!ox) this.propIms.push([im, p.f]); if (p.id || p.t) { const o = { id: p.id || 'tree', x: ox + p.x, y: p.y, im, k: key(ox + p.x, p.y) }; this.statics.push(o); if (p.t) this.trees.push(o); } return im; };
    for (const p of M.props) place(p, 0); for (const p of M.room.props) place(p, RX * T);
    this.st = Object.fromEntries(this.statics.filter(s => s.id !== 'tree' && !s.id.startsWith('bush')).map(s => [s.id, s]));
    this.st.cushion.im.setDepth(1);
    this.holes = M.holes.map(([x, y]) => ({ id: 'hole', x: tileC(x), y: y * T + 14, tx: x, ty: y, im: this.add.image(tileC(x), tileC(y), 'a', 'hole').setDepth(-900) }));
    this.addFlame(RX * T + this.map.room.props.find(p => p.id === 'hearth').x, 50, 53);
    this.pads = [...Array(90)].map(() => this.add.image(-99, -99, 'a', 'paw').setDepth(-800).setAlpha(0)); this.padI = 0; this.padD = 0;
    this.flakes = [...Array(70)].map((_, i) => { const f = this.add.image(rnd(0, 600), rnd(0, 400), 'a', i % 3 ? 'dot' : 'flake').setScrollFactor(0).setDepth(70000).setAlpha(rnd(.5, .95)); if (i % 3) f.setScale(i % 2 ? .5 : 1); f.vy = rnd(14, 34); f.vx = rnd(-8, 5); f.ph = rnd(0, 6); return f; });
    this.twinkles = []; const xt = this.st0('xtree'), cols = [0xff8f80, 0xffe37a, 0x8ff0aa, 0x9fd0ff];
    for (let i = 0; i < 16; i++) { const h = rnd(.12, .85), w = (1 - h) * 22; this.twinkles.push(this.add.image(xt.x + rnd(-w, w), xt.y - 8 - h * 68, 'a', 'dot').setDepth(xt.y + 1).setTint(cols[i % 4])); }
    const hq = this.st0('hq'); for (let i = 0; i < 13; i++) this.twinkles.push(this.add.image(hq.x - 57 + i * 9, hq.y - 53 + Math.round(2 * Math.sin((8 + i * 9) * .4)), 'a', 'dot').setDepth(hq.y + 1).setTint(cols[i % 4]));
    this.shadow = this.add.ellipse(0, 0, 15, 5, 0x46608c, .3).setDepth(-700);
    this.me = this.add.sprite(0, 0, 'a', 'shwimp_d0').setOrigin(.5, 22 / 24); this.hatIm = this.add.image(0, 0, 'a', 'hat_santa').setOrigin(.5, 1).setVisible(false);
    this.p = { x: S.x, y: S.y, vx: 0, vy: 0, dir: 'd', t: 0, idle: 0, lock: 0, pose: null, room: false };
    this.boss = this.add.sprite(0, 0, 'a', 'catherine_sit').setOrigin(.5, 22 / 24); this.bossShadow = this.add.ellipse(0, 0, 15, 5, 0x46608c, .3).setDepth(-700); this.bossHat = this.add.image(0, 0, 'a', 'hat_santa').setOrigin(.5, 1).setVisible(false);
    this.cursor = this.add.image(0, 0, 'a', 'cursor').setDepth(60000).setVisible(false); this.ghost = this.add.image(0, 0, 'a', 'box').setOrigin(.5, 1).setAlpha(.7).setDepth(60001).setVisible(false);
    this.arrow = this.add.image(0, 0, 'a', 'bang').setDepth(60002).setVisible(false);
    this.g = this.add.graphics().setDepth(90000);
    this.setupLight(); this.held = new Set(); this.typed = ''; this.playing = false; this.nap = false; this.stir = 0; this.mode = null; this.puff = 0;
    this.bindInput(); this.scale.on('resize', () => this.fit()); this.titlePan = 0; this.fit(); this.rebuild(); globalThis.__valley = this; this.ready(this);
  }
  st0(f) { const p = this.map.props.find(p => p.f === f); return { x: p.x, y: p.y }; }
  addFlame(x, y, depth) { const s = this.add.image(x, y, 'a', 'flame0').setOrigin(.5, 1).setDepth(depth); this.flames.push(s); return s; }
  setupLight() {
    this.lampTex = {}; for (const r of [20, 34, 46, 64, 90]) { const c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'); [[1, .1], [.9, .14], [.78, .2], [.65, .28], [.5, .36], [.34, .5]].forEach(([k, a]) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.arc(r, r, r * k, 0, 7); g.fill(); }); this.lampTex[r] = c; }
  }
  fit() {
    const R = this.R = this.registry.get('px'), w = this.vw = this.scale.width / R, h = this.vh = this.scale.height / R; this.cameras.main.setOrigin(0).setZoom(R); if (this.textures.exists('dark')) { this.darkIm.destroy(); this.textures.remove('dark'); }
    this.dark = this.textures.createCanvas('dark', Math.ceil(w) + 2, Math.ceil(h) + 2); this.darkIm = this.add.image(0, 0, 'dark').setOrigin(0).setDepth(80000); this.bounds();
  }
  bounds() {
    const c = this.cameras.main, w = this.vw, h = this.vh; if (!w) return;
    const [x, y, bw, bh] = this.p.room ? [(this.p.cell ? CL + 'abcdefgh'.indexOf(this.p.cell) * 40 : this.p.den ? CX : RX) * T, 0, this.map.room.w * T, this.map.room.h * T] : [0, 0, this.map.w * T, this.map.h * T], W = Math.max(bw, w), H = Math.max(bh, h);
    this.view = { x: x - (W - bw) / 2, y: y - (H - bh) / 2, w: W, h: H }; c.setBackgroundColor(this.p.cell ? '#100c16' : this.p.room ? '#10201f' : '#10312f');
  }
  // tear down and redraw everything that depends on the save
  rebuild() {
    for (const o of this.objSprites.values()) { o.im.destroy(); o.front?.destroy(); o.fl?.destroy(); o.need?.destroy(); } this.objSprites.clear(); this.occ.clear(); this.applySeason(); this.flames = this.flames.slice(0, 1);
    for (const c of Object.values(this.catsOn)) this.dropCat(c); this.catsOn = {};
    for (const o of S.objs) this.spawnObj(o); this.buildDen(); this.buildHatch(); this.buildEve(); this.st.castle.im.setFrame(this.fr(S.flags.castle ? 'castle' : 'castle0'));
    for (const id of CAT_ORDER) if (S.cats[id]?.in) this.spawnCat(id); if (S.visitor) this.spawnVisitor(S.visitor, true);
    this.buildMarket(); this.drawItems(); this.st.barrel.im.setFrame(S.q > 0 ? 'barrel' : 'barrel0'); this.placeParty();
  }
  bindInput() {
    addEventListener('keydown', e => {
      unlock(); if (e.metaKey || e.ctrlKey || e.altKey || !this.playing || ui.busy) return; const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault(); this.held.add(k); if (e.repeat) return;
      this.typed = (this.typed + k).slice(-6); if (this.typed === 'pspsps') { this.typed = ''; this.pspsps(); }
      if (this.nap) { this.wake(); return; }
      if (k === 'e' || k === ' ') this.act(); else if (k === 'z') this.startNap(); else if (k === 'escape' || k === 'q') { if (!this.stop() && k === 'escape') UI.notebook('help'); }
      else if (this.fishing && WALK.includes(k)) this.stop(); // walking off ends it
      else if (k === 'enter') this.enterKey(); else if ({ b: 1, c: 1, j: 1, h: 1, '?': 1 }[k]) UI.notebook({ b: 'build', c: 'cats', j: 'book', h: 'hats', '?': 'help' }[k]);
    });
    addEventListener('keyup', e => this.held.delete(e.key.toLowerCase())); addEventListener('blur', () => this.held.clear()); addEventListener('pointerdown', unlock);
    this.input.on('pointerdown', ptr => this.tap(ptr)); this.input.on('pointermove', ptr => { this.ptr = ptr; this.byPtr = true; });
  }

  // ================================================================ flow
  async begin(mode) {
    if (mode === 'load') load(); else reset();
    Object.assign(this.p, { x: S.x, y: S.y, room: false, den: false, perch: null, dir: 'd' }); this.rebuild(); this.bounds(); this.playing = true;
    if (mode === 'new') { this.scatter(); await this.intro(); save(); } else toast('Welcome back, hooman.', 'src:cards/face-shwimp.png');
    UI.hudOn(); this.greetConsole();
  }
  async intro() {
    await cut('by-appointment', null, ['ShrimpWorks HQ. December 18. One week until the valley’s Christmas feast.']);
    await cut('by-appointment', 'catherine-ceo', ['Shwimp. Last night the feast barrel held two hundred shrimp.', 'This morning it holds one paw print.']);
    await cut('who-me', 'shwimp', ['What shrimp?']);
    await cut('by-appointment', 'catherine-ceo', ['Everyone is coming for Christmas dinner. You have one week to fix this.', 'Start at the pond. Swat me five shrimp. Do not eat them on the walk back.']);
    S.asked = true; toast(ui.touch ? 'Tap the ground to walk. Tap things to paw at them.' : 'WASD to walk, E to paw at things, B, C and J for your notebook.', 'src:cards/face-shwimp.png', 9000); toast('Psst: check the mailbox by the HQ door.', 'gift0', 9000);
  }
  greetConsole() {
    if (globalThis.shwimp) return; console.log('%c  /\\_/\\   Chief Shrimp Officer\n ( •.• )  Shwimp Valley\n  > 🍤', 'color:#ff896e;font:bold 15px monospace'); console.log('Oh, you’re inspecting my work? Bold of you.\nType shwimp.help() to proceed, hooman.');
    globalThis.shwimp = { help: () => 'shwimp.secrets() · shwimp.boop() · shwimp.rain()', secrets: () => 'I have keys but no locks. I have space but no room. The laptop in HQ is listening.', boop: () => { this.boop(); return 'blep'; }, rain: () => { this.rain(80); return '🍤'; } };
  }
  scatter() {
    const spots = []; const M = this.map; for (let y = 3; y < M.h - 3; y++) for (let x = 3; x < M.w - 3; x++) if (!this.solid(x, y) && M.kind[y][x] !== '2') spots.push([x, y]);
    S.items = S.items.filter(i => i.keep).concat([...Array(13)].map((_, i) => { const [x, y] = pick(spots); return { k: i % 5 < 3 ? 'twig' : 'card', x: tileC(x), y: tileC(y) + 4 }; })); this.drawItems();
  }
  drawItems() {
    this.itemSprites.forEach(i => i.im.destroy()); this.itemSprites = S.items.map(d => ({ d, im: this.add.image(d.x, d.y, 'a', d.k).setDepth(d.y - 4) }));
    this.map.keys.forEach(([c, x, y], i) => { if (!S.keys.includes(i)) this.itemSprites.push({ keycap: i, d: { x: tileC(x), y: tileC(y) }, im: this.add.image(tileC(x), tileC(y), 'a', 'key' + c).setDepth(tileC(y)) }); }); this.drawFavItems();
  }
  async endDay(where = 'home') {
    if (this.ending) return; this.ending = true; this.nap = false; this.hopOff(); this.dropCell(); this.setMode(null); this.fishing = null; UI.hush(true); sfx('sleep'); play(null); this.cameras.main.fadeOut(500, 16, 49, 47); await wait(560);
    const lines = [], left = Math.max(0, 18 * 60 - Math.max(S.min, 8 * 60)) / 60, wake = where === 'carried' ? [`You fell asleep in the ${isSpring() ? 'grass' : 'snow'}. Someone in white mittens carried you home. She’ll deny it.`] : where === 'castle' ? ['You fell asleep in the castle. Eight paws carried you home, badly.'] : [];
    // cats finish the working day without you
    const got = { shrimp: 0, twig: 0, card: 0 }; let farmers = 0;
    for (const [id, c] of Object.entries(S.cats)) if (c.in && !c.hungry && left > .5) { const sp = (CATS[id].likes === c.job ? 1.5 : 1) / HOMES[homeLevel(id)].work; if (c.job === 'fisher') got.shrimp += Math.floor(left * .55 * sp); if (c.job === 'gatherer') for (let i = 0; i < Math.floor(left * .6 * sp); i++) got[Math.random() < .55 ? 'twig' : 'card']++; if (c.job === 'farmer') farmers += Math.floor(left * 2.2 * sp); }
    for (const o of S.objs) if (o.t === 'sprout' && farmers > 0) { if (o.f) { o.f = 0; got.shrimp += 3; S.tot.harvest += 3; farmers--; } if (!o.p) { o.p = 1; farmers--; } }
    for (const k in got) S[k] += got[k]; const parts = Object.entries(got).filter(([, n]) => n).map(([k, n]) => `${n} ${{ shrimp: 'shrimp', twig: 'twigs', card: 'cardboard' }[k]}`); if (parts.length) lines.push(`While you slept, the crew brought in ${parts.join(', ')}.`);
    // plants
    let grew = 0, fruit = 0, thirsty = 0; for (const o of S.objs) if (o.t === 'sprout') { if (o.p) { if (o.st < 2) { o.st++; grew++; } else { o.f = 1; fruit++; } } else thirsty++; o.p = 0; }
    for (const m of S.objs) if (m.t === 'petter') for (const o of S.objs) if (o.t === 'sprout' && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 2) o.p = 1;
    if (fruit) lines.push(`${fruit} shrimp ${fruit === 1 ? 'tree is' : 'trees are'} ready to harvest.`); else if (grew) lines.push(`${grew} ${grew === 1 ? 'sprout' : 'sprouts'} grew overnight.`); if (thirsty) lines.push(`${thirsty} ${thirsty === 1 ? 'plant' : 'plants'} went unpurred and did not grow.`);
    // breakfast
    let hungry = 0, pantry = 0; for (const [id, c] of Object.entries(S.cats)) if (c.in) { if (homeLevel(id) === 3) { pantry++; c.hungry = 0; } else if (S.shrimp > 0) { S.shrimp--; S.tot.eaten++; c.hungry = 0; } else { c.hungry = 1; hungry++; } }
    if (pantry) lines.push(`${pantry} ${pantry === 1 ? 'cat' : 'cats'} had breakfast from their own pantry.`);
    if (hungry) lines.push(`${hungry} ${hungry === 1 ? 'cat' : 'cats'} had no breakfast and will be on strike today.`);
    S.day++; if (where === 'eve') { S.flags.xmas = S.day; S.flags.party = S.day; S.q = QUESTS.length; }
    const thaw = thawDue(); if (thaw) { S.flags.spring = S.day; wake.push('The snow is gone. Nobody saw who took it.'); }
    if (S.flags.party !== S.day) { const ask = Object.entries(openFavors()).filter(([, v]) => v === 'new').map(([k]) => CATS[k].name); if (ask.length) lines.push(`${ask.length > 1 ? ask.slice(0, -1).join(', ') + ' and ' + ask.at(-1) + ' have favors' : ask[0] + ' has a favor'} to ask you.`); }
    const mk = planMarket(); if (mk) wake.push(mk);
    S.min = 420; S.energy = 100; S.used = {}; S.mail = true; this.scatter(); Object.assign(this.p, { room: false, den: false, perch: null, hidden: false, x: 384, y: 262, dir: 'd', vx: 0, vy: 0, lock: 0, pose: null }); this.path = null; S.x = 384; S.y = 262; this.rebuild(); this.bounds(); save();
    const d = dateOf(), to = 25 - d.d; let sub = S.flags.party === S.day ? 'Merry Christmas, Shwimp.' : S.flags.xmas ? seasonNews() || 'No meetings today.' : d.again ? 'It is December 24. Again. Catherine has extended December. She can do that.' : to === 1 ? 'One sleep until Christmas.' : `${to} sleeps until Christmas. Fourteen, if you count naps.`;
    sfx('morning'); this.cameras.main.fadeIn(1, 16, 49, 47); await dayCard(d.label.replace('Dec', 'December').replace('Jan', 'January').replace('Mar', 'March').replace('Apr', 'April').replace('Jun', 'June').replace('Jul', 'July').replace('Aug', 'August'), [sub, ...wake, ...lines], 'dark'); this.ending = false; UI.refresh();
    if (S.flags.party === S.day) { this.rain(70); sfx('win'); }
  }

  // ================================================================ world queries
  solid(x, y) { const M = this.map; if (x >= CL - 2) return this.cellSolid(x, y); if (x >= CX - 1) return this.denSolid(x - CX, y); if (x >= RX) return M.room.solid[y]?.[x - RX] !== '0'; if (this.isWater(x, y)) return true; return M.solid[y]?.[x] !== '0' || this.occ.has(key(x, y)); }
  blocked(x, y) { for (const [a, b] of [[-5, -3], [5, -3], [-5, 1], [5, 1]]) if (this.solid(Math.floor((x + a) / T), Math.floor((y + b) / T))) return true; return false; }
  route(sx, sy, ok, max = 2600) {
    const from = new Map([[key(sx, sy), null]]), qq = [[sx, sy]]; let n = 0;
    while (qq.length && n++ < max) { const [x, y] = qq.shift(); if (ok(x, y)) { const out = []; let k = key(x, y); while (k) { out.unshift(k.split(',').map(Number)); k = from.get(k); } return out.slice(1); }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = key(X, Y); if (!from.has(k) && !this.solid(X, Y)) { from.set(k, key(x, y)); qq.push([X, Y]); } } }
    return null;
  }
  tileOf(o) { return [Math.floor(o.x / T), Math.floor((o.y - 2) / T)]; }
  nextTo(tx, ty) { return (x, y) => Math.abs(x - tx) + Math.abs(y - ty) === 1; }

  // ================================================================ placed things
  spawnObj(o) {
    const f = o.t === 'flower' ? (o.c == null ? 'bud' : 'flower' + o.c) : o.t === 'sprout' ? (o.st < 2 ? 'sprout' + o.st : o.f ? 'streeF' : 'stree') : o.lv > 1 ? 'box' + o.lv : BY_ID[o.t].icon, x = tileC(o.x), y = (o.y + 1) * T - 1, im = this.add.image(x, y, 'a', this.fr(f)).setOrigin(.5, 1).setDepth(y), e = { o, im };
    if (o.t === 'box') this.dressBox(e); if (o.t === 'fire') e.fl = this.addFlame(x, y - 5, y + 1); if (o.t === 'fence') im.y = y + 1; this.objSprites.set(key(o.x, o.y), e); if (o.t !== 'yarn' && o.t !== 'flower') this.occ.set(key(o.x, o.y), o); return e;
  }
  removeObj(o) { const k = key(o.x, o.y), e = this.objSprites.get(k); e?.im.destroy(); e?.front?.destroy(); e?.need?.destroy(); if (e?.fl) { this.flames = this.flames.filter(f => f !== e.fl); e.fl.destroy(); } this.objSprites.delete(k); this.occ.delete(k); }
  redrawObj(o) { this.removeObj(o); return this.spawnObj(o); }
  canPlace(x, y) {
    if (this.p.den) return this.canFurnish(x, y, this.mode);
    const M = this.map; if (this.p.room || x < 2 || y < 2 || x > M.w - 3 || y > M.h - 3 || this.solid(x, y) || this.objSprites.has(key(x, y)) || M.kind[y][x] === '2') return false;
    if ((y === 12 || y === 13) && x >= 28 && x <= 31 || y === 15 && (x === 23 || x === 24)) return false; const has = (px, py) => Math.abs(px - tileC(x)) < 13 && Math.abs(py - 3 - tileC(y)) < 11;
    return !has(this.p.x, this.p.y) && !Object.values(this.catsOn).some(c => has(c.x, c.y)) && !this.itemSprites.some(i => i.keycap != null && has(i.d.x, i.d.y));
  }
  setMode(id) {
    if (id && this.show) return;
    this.mode = id; this.path = null; this.byPtr = false; this.cursor.setVisible(!!id); this.ghost.setVisible(!!id && id !== 'knock'); if (!id) return UI.prompt('');
    if (this.p.den) { if (id !== 'knock') this.ghost.setFrame(BY_ID[id].icon); return; }
    if (this.p.cell) { this.setMode(null); return toast('There are enough boxes down here.', 'crate'); }
    if (this.p.room) { this.setMode(null); return toast('Outside. Catherine is very clear about this.', 'box'); } if (id !== 'knock') this.ghost.setFrame(this.fr(BY_ID[id].icon));
  }
  aim() { if (this.byPtr && this.ptr) return [Math.floor(this.ptr.worldX / T), Math.floor(this.ptr.worldY / T)]; const [a, b] = DIRS[this.p.dir]; return [Math.floor((this.p.x + a * 14) / T), Math.floor((this.p.y - 3 + b * 13) / T)]; }
  placeNow() {
    const [x, y] = this.aim(), id = this.mode; if (this.p.den) return this.furnish(x, y, id);
    if (id === 'knock') {
      const e = this.objSprites.get(key(x, y)); if (!e) return sfx('no'); const o = e.o;
      if (o.t === 'box' && S.objs.filter(b => b.t === 'box').length <= residents(S) + (S.visitor ? 1 : 0)) { sfx('no'); return toast('Someone lives in that. Even you have limits.', 'box'); }
      S.objs.splice(S.objs.indexOf(o), 1); this.removeObj(o); if (BY_ID[o.t].rare) S.own[o.t] = (S.own[o.t] || 0) + 1; for (const [k, n] of Object.entries(BY_ID[o.t].cost)) S[k] += Math.floor(n / 2) || (n === 1 && o.t !== 'sprout' ? 1 : 0); for (const [k, n] of Object.entries(homeRefund(o))) S[k] += n; sfx('knock'); this.poof(tileC(x), tileC(y)); for (const c of Object.values(S.cats)) if (c.box === key(x, y)) c.box = null; this.fav('knock'); return UI.refresh();
    }
    const b = BY_ID[id]; if (!this.canPlace(x, y)) return sfx('no'); if (!has(b)) { this.setMode(null); return toast('Not enough bits for another.', b.icon); }
    pay(b); const o = { t: id, x, y, ...(id === 'sprout' ? { st: 0, p: 0, f: 0 } : {}) }; S.objs.push(o); this.fav('build', id); const e = this.spawnObj(o); sfx('place'); e.im.setScale(1.2, .7); this.tweens.add({ targets: e.im, scaleX: 1, scaleY: 1, duration: 260, ease: 'Back.out' }); this.poof(tileC(x), tileC(y) + 6); UI.refresh();
    if (!has(b)) this.setMode(null); if (id === 'box' && !S.flags.box1) { S.flags.box1 = 1; this.time.delayedCall(8000, () => !this.ending && this.tryVisitor()); toast('A box! Strays will notice soon.', 'box', 5000); }
  }

  // ================================================================ interaction
  targets() {
    const L = [], p = this.p, add = (x, y, label, fn, r = 21, w = 0) => { if (Math.abs(x - p.x) < 48 && Math.abs(y - p.y) < 48) L.push({ x, y, label, fn: () => { this.hopOff(); return fn(); }, r, w }); };
    if (p.cell) { this.cellTargets(add); return L; } if (p.den) { this.denTargets(add); this.hatchTargets(add); if (!p.perch) for (const c of Object.values(this.catsOn)) if (c.den) add(c.x + (c.ox || 0), c.y + (c.oy || 0) * .5 - 4, `Talk to ${CATS[c.id].name}`, () => this.talkCat(c), 24, 6); return L; }
    if (p.room) {
      const R = RX * T; if (this.bossAt === 'desk') add(R + 144, 98, 'Talk to Catherine', () => this.talkBoss(), 34, 6); if (this.bossAt === 'cushion') add(R + 58, 104, 'Join Catherine', () => this.joinNap(), 26, 4);
      add(R + 232, 70, 'Use laptop', () => { UI.terminal(); }, 26); add(R + 265, 108, 'Feast barrel', () => this.barrel(), 24); add(R + 34, 54, 'Fireplace', () => say('shwimp', ['The floor is warm here. This is the best floor.']), 22); add(R + 86, 54, 'Bookshelf', () => say('shwimp', [pick(['“Moby Dick.” One star. Not enough about the fish.', '“The Art of the Nap.” The pages are blank. Brilliant.', '“Who Moved My Cheese?” I did.', '“Crime and Punishment.” I skipped the second half.'])]), 22);
      add(R + 195, 110, 'Flip chart', () => say('shwimp', [`Quarterly shrimp: ${S.shrimp}. The line goes up because I drew it that way.`]), 20); add(R + 26, 168, 'Little tree', () => say('shwimp', ['I have knocked down zero ornaments today.', 'It’s early.']), 22); return L;
    }
    add(480, 190, 'Enter HQ', () => this.enter(true), 22, 5); add(384, 242, 'Sleep until morning', () => this.sleepAsk(), 19); add(440, 222, S.mail || !S.flags.santa ? 'Open mail' : 'Mailbox', () => this.mailbox(), 20);
    add(552, 424, S.flags.castle ? 'Enter castle' : 'Read billboard', () => this.castle(), 40); add(592, 282, 'Admire tree', () => this.bigTree(), 34); add(137, 176, 'Talk to capybara', () => this.capy(), 34);
    this.springTargets(add); this.marketTargets(add); if (this.padIm) add(this.pad.x, this.pad.y - 4, S.min < 1200 ? 'Look at rockets' : 'Light the fuse', () => this.lightFuse(), 28, 8);
    for (const [k, t] of Object.entries(SIGNS)) { const s = this.st[k]; add(s.x, s.y - 4, 'Read sign', () => say(null, [t[0], (isSpring() && t[2]) || t[1]])); }
    for (const h of this.holes) add(h.x, h.y - 5, 'Swat shrimp', () => this.startFish(h), 25, 4);
    for (const t of this.statics) if (t.id === 'tree' && Math.abs(t.x - p.x) < 40 && !S.used[t.k]) add(t.x, t.y - 5, 'Scratch tree', () => this.scratch(t), 18, -3); else if (t.id.startsWith('bush') && !S.used[t.k]) add(t.x, t.y - 5, 'Rummage', () => this.scratch(t, true), 18);
    for (const { o } of this.objSprites.values()) { const x = tileC(o.x), y = tileC(o.y) + 2; if (Math.abs(x - p.x) > 40) continue;
      if (o.t === 'sprout') { if (o.f) add(x, y, 'Harvest', () => this.harvest(o), 21, 3); else if (!o.p) add(x, y, 'Purr', () => this.purr(o), 21, 3); }
      else if (o.t === 'petter') add(x, y, 'Get petted', () => { this.pose('purr', 1.4); sfx('purr'); this.emote(this.p, 'heart'); S.energy = Math.min(100, S.energy + 8); }, 20); else if (o.t === 'yarn') add(x, y, 'Bat yarn', () => { this.pose('sit', .4); sfx('knock'); const e = this.objSprites.get(key(o.x, o.y)).im; this.tweens.add({ targets: e, angle: 360, x: e.x + rnd(-6, 6), duration: 500, yoyo: true }); }, 18, -2);
      else if (o.t === 'gnome') add(x, y, 'Consult gnome', () => say('shwimp', [pick(['He says: nothing. Powerful.', 'I asked him what’s for dinner. He looked at the pond.', 'He was facing the other way yesterday. We don’t discuss it.'])]), 20); else if (o.t === 'pinwheel') add(x, y, 'Blow on it', () => { this.pose('purr', .5); this.spinT = performance.now() + 3000; }, 20);
      else if (o.t === 'rockets') add(x, y, 'Light a rocket', () => this.lightBox(o), 21);
      else if (o.t === 'box') add(x, y, boxLabel(o), () => this.useBox(o), 21, boxLabel(o).startsWith('Up') ? 4 : -2);
      else if (o.t === 'post') add(x, y, 'Scratch post', () => { this.pose('d1', .5); sfx('scratch'); this.emote(this.p, 'note'); }, 20); else if (o.t === 'gift1') add(x, y, 'Shake gift', () => { sfx('knock'); toast(pick(['It rattles. It might be a smaller box.', 'It meows? No, that was you.', 'Do not open until Christmas. You open it. It’s empty. Perfect.']), 'gift1'); }, 20); }
    for (const c of Object.values(this.catsOn)) if (!c.inBox || c.visitor) add(c.x, c.y - 4, c.visitor ? 'Greet stranger' : `Talk to ${CATS[c.id].name}`, () => this.talkCat(c), 24, 7);
    if (this.bossAt === 'out') add(this.boss.x, this.boss.y - 4, 'Talk to Catherine', () => S.flags.party === S.day ? this.gift() : isSpring() ? this.picnicBoss() : this.eveBoss(), 26, 9); return L;
  }
  best() {
    const p = this.p, [a, b] = DIRS[p.dir], X = p.x + a * 9, Y = p.y - 3 + b * 9; let m = null, ms = 1e9;
    for (const t of this.targets()) { const d = Math.min(Math.hypot(t.x - X, t.y - Y), Math.hypot(t.x - p.x, t.y - p.y + 3) + 5), s = d - t.w - (t.r - 20) * .5; if (d < t.r && s < ms) { ms = s; m = t; } } return m;
  }
  act() {
    if (!this.playing || ui.busy || this.ending) return; if (this.show) return this.myRocket(); if (this.nap) return this.wake(); if (this.fishing) return this.swat(); if (this.p.lock > 0) return; if (performance.now() - (ui.closedAt || 0) < 160) return;
    if (this.mode) return this.placeNow(); this.path = null; const t = this.best(); if (t) t.fn(); else if (!this.cellAct()) { sfx('meow', 'shwimp'); this.emote(this.p, 'note'); }
  }
  tap(ptr) {
    if (!this.playing || ui.busy || this.ending) return; this.ptr = ptr; this.byPtr = true; if (this.show) return this.myRocket(ptr.worldX, ptr.worldY); if (this.nap) return this.wake(); if (this.fishing) { const h = this.fishing.h; if (Math.hypot(ptr.worldX - h.x, ptr.worldY - h.y + 20) < 60) return this.swat(); this.stopFish(); } if (this.mode) return this.placeNow(); if (this.p.lock > 0) return;
    const x = ptr.worldX, y = ptr.worldY, p = this.p; if (p.cell && this.tapDoor(x, y)) return; if (Math.hypot(x - this.me.x, y - this.me.y + 9) < 10) return this.boop(); if (p.perch) this.hopDown(); if (this.tapCell(x, y)) return;
    // what did they mean?
    const save_ = [p.x, p.y]; p.x = x; p.y = y; const near = this.targets().filter(t => Math.hypot(t.x - x, t.y - 5 - y) < Math.max(17, t.r - 4)).sort((a, b) => (Math.hypot(a.x - x, a.y - 5 - y) - a.w) - (Math.hypot(b.x - x, b.y - 5 - y) - b.w))[0]; [p.x, p.y] = save_;
    const s = this.tileOf(p), tx = Math.floor(x / T), ty = Math.floor(y / T); let r;
    if (near) { const reach = near.r - 5; if (Math.hypot(near.x - p.x, near.y - p.y + 3) < near.r) { this.face(near.x, near.y); return near.fn(); } r = this.route(...s, (a, b) => Math.hypot(tileC(a) - near.x, tileC(b) - near.y) < reach); }
    else r = this.solid(tx, ty) ? null : this.route(...s, (a, b) => a === tx && b === ty);
    if (r) { this.path = r; this.goal = near || null; this.emoteAt(x, y); } else sfx('no');
  }
  emoteAt(x, y) { const c = this.add.image(x, y, 'a', 'paw').setDepth(60000).setTint(0xfb694e).setScale(1.4); this.tweens.add({ targets: c, alpha: 0, duration: 500, onComplete: () => c.destroy() }); }
  face(x, y) { const dx = x - this.p.x, dy = y - this.p.y + 3; this.p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : dy < 0 ? 'u' : 'd'; }
  shake(ms, k) { this.cameras.main.shake(ms, k / this.R ** 2); }
  pose(f, sec, then) { this.p.pose = f; this.p.lock = sec; this.p.then = then; this.path = null; }
  cheer(sec = .9) { this.p.happy = sec; } // a happy hop. It never holds Shwimp in place: walking off ends it
  use(n) { if (S.energy < n) { toast('Too sleepy. Try a nap.', 'zzz'); sfx('no'); return false; } S.energy -= n; return true; }
  gain(k, n, x, y) { S[k] += n; if (k === 'shrimp') this.p.mouth = 6; // seconds of trotting around with it
    if (S.tot[k] != null) S.tot[k] += n; for (let i = 0; i < Math.min(n, 5); i++) { const im = this.add.image(x + (i - (Math.min(n, 5) - 1) / 2) * 9, y - 8, 'a', k).setDepth(61000); this.tweens.add({ targets: im, y: y - 28 - i * 2, duration: 420, ease: 'Back.out' }); this.tweens.add({ targets: im, alpha: 0, delay: 650, duration: 250, onComplete: () => im.destroy() }); } sfx('get'); UI.refresh(); }
  emote(who, f) { const im = this.add.image(who.x, who.y - 20, 'a', f).setDepth(61000); this.tweens.add({ targets: im, y: who.y - 32, duration: 800, ease: 'Cubic.out' }); this.tweens.add({ targets: im, alpha: 0, delay: 700, duration: 300, onComplete: () => im.destroy() }); }
  poof(x, y) { for (let i = 0; i < 7; i++) { const d = this.add.image(x, y, 'a', 'dot').setDepth(59000).setScale(rnd(1, 2)); this.tweens.add({ targets: d, x: x + rnd(-14, 14), y: y + rnd(-12, 4), alpha: 0, duration: rnd(250, 480), onComplete: () => d.destroy() }); } }
  rain(n) { for (let i = 0; i < n; i++) { const im = this.add.image(rnd(0, this.vw), -14, 'a', Math.random() < .06 ? 'gshrimp' : 'shrimp').setScrollFactor(0).setDepth(85000).setAngle(rnd(0, 360)); this.tweens.add({ targets: im, y: this.vh + 16, angle: im.angle + rnd(-300, 300), delay: rnd(0, 2600), duration: rnd(1400, 2600), onComplete: () => im.destroy() }); } }

  scratch(t, bush) { this.face(t.x, t.y); if (!this.use(3)) return; S.used[t.k] = 1; this.pose('scratch', .55, () => { if (!bush) this.fav('tree'); if (bush) this.gain(Math.random() < .5 ? 'card' : 'twig', 1, t.x, t.y - 6); else this.gain('twig', Math.random() < .35 ? 2 : 1, t.x, t.y - 8); if (Math.random() < .06) { this.gain('shrimp', 1, t.x, t.y - 22); toast('A shrimp fell out of a tree. The idea begins.', 'shrimp'); } }); sfx('scratch'); this.tweens.add({ targets: t.im, x: t.im.x + 1.5, duration: 50, yoyo: true, repeat: 4 }); for (let i = 0; i < 6; i++) { const f = this.add.image(t.x + rnd(-10, 10), t.y - rnd(20, 34), 'a', 'dot').setDepth(t.y + 2); this.tweens.add({ targets: f, y: t.y, alpha: .2, duration: rnd(350, 700), onComplete: () => f.destroy() }); } }
  purr(o) { this.face(tileC(o.x), tileC(o.y)); if (!this.use(1)) return; this.pose('purr', .5, () => { o.p = 1; const e = this.objSprites.get(key(o.x, o.y)); if (e) { this.emote({ x: e.im.x, y: e.im.y + 4 }, 'heart'); this.tweens.add({ targets: e.im, scaleY: 1.15, duration: 120, yoyo: true }); } }); sfx('purr'); }
  harvest(o) { this.face(tileC(o.x), tileC(o.y)); this.pose('scratch', .3, () => { if (!o.f) return; o.f = 0; S.tot.harvest += 3; const e = this.redrawObj(o); this.gain('shrimp', 3, e.im.x, e.im.y - 16); this.tweens.add({ targets: e.im, scaleX: 1.1, duration: 90, yoyo: true }); }); sfx('scratch'); }
  boop() { S.tot.boops++; this.fav('boop'); sfx('meow', 'shwimp'); this.emote(this.p, 'heart'); this.path = null; this.cheer(); if (addCard('boop')) return; if (S.tot.boops % 5 === 0) toast(pick(['Blep. Hold my nose if you dare.', 'You have two seconds.', 'Okay, you can stay.', 'You called? I brought my own.']), 'src:cards/face-shwimp.png'); }
  async pspsps() { toast(Object.keys(this.catsOn).length ? 'pspsps. Everyone pretends not to hear. Then everyone comes.' : 'pspsps. The valley considers this.', 'ask'); sfx('meow', pick(CAT_ORDER)); if (this.p.cell) return; if (this.p.den) return this.callCourt(); this.summon = performance.now() + 14000; for (const c of Object.values(this.catsOn)) if (!c.visitor) { c.task = null; c.inBox = false; } }
  enterKey() { if (!S.flags.enter) return; this.rain(60); sfx('gold'); if (!S.used.enter) { S.used.enter = 1; S.shrimp += 8; toast('You pressed ENTER. Production is now shrimp. +8', 'keyE'); UI.refresh(); } }

  // ---------------------------------------------------------------- fishing
  get fishRest() { return performance.now() - (this.fishEnd || 0) < 900; } // so leftover swat presses don't start another round
  startFish(h) { if (this.fishRest || !this.use(4)) return; 
    const p = this.p, near = p.x > h.x ? 1 : -1, taken = d => Object.values(this.catsOn).some(c => c.seat === key(h.tx + d, h.ty)); // the swat goes sideways, so scoot to a side of the hole
    if (Math.abs(p.x - h.x) < 14) this.tweens.add({ targets: p, x: h.x + 18 * (taken(near) && !taken(-near) ? -near : near), y: h.y, duration: 130 });
    this.face(h.x, h.y); this.pose('swat', 9999); this.fishing = { h, n: 0, x: 0, v: 62, dir: 1, zone: rnd(.2, .8), w: .26, pause: .5, got: 0 }; sfx('splash'); }
  stopFish() { if (!this.fishing.n) S.energy = Math.min(100, S.energy + 4); this.fishEnd = performance.now(); this.fishing = null; this.p.lock = 0; this.p.pose = null; this.g.clear(); }
  // leave whatever Shwimp is in the middle of. Returns true if there was something to leave.
  stop() { if (this.mode) this.setMode(null); else if (this.fishing) this.stopFish(); else return false; return true; }
  swat() {
    const f = this.fishing; if (!f || f.pause > 0) return; const d = Math.abs(f.x - f.zone) * 2, { x, y } = f.h; sfx('splash'); this.poof(x, y - 4);
    if (d < f.w) { const bull = d < f.w * .36; S.tot.fish++; if (bull) this.fav('bull'); f.got++; f.msg = bull ? 'bull' : 'hit'; if (bull && (Math.random() < .09 || (!S.tot.gold && S.tot.fish > 18))) { S.tot.gold++; sfx('gold'); this.gain('shrimp', 10, x, y); toast('GOLDEN SHRIMP! Worth ten. She will not stop talking about it.', 'gshrimp', 6000); if (!S.hats.includes('shrimp')) { S.hats.push('shrimp'); toast('New hat: a shrimp, asleep.', 'hat_shrimp', 6000); } this.time.delayedCall(700, () => cut('peeking', 'shwimp', ['It’s GOLD. It’s MINE. I’m telling everyone.'])); f.n = 9; } else { this.gain('shrimp', bull ? 2 : 1, x, y); if (bull) S.tot.fish++; } }
    else { f.msg = 'miss'; sfx('no'); this.gainNothing(x, y); }
    f.n++; f.pause = .45; f.v += 14; f.w = Math.max(.17, f.w - .03); f.next = rnd(.12, .88);
  }
  gainNothing(x, y) { if (Math.random() < .25) toast(pick(['You swatted water. The water won.', 'A boot. It has no idea how it got here either.', 'Wet paw. Unacceptable.']), 'paw'); }
  drawFish(dt) {
    const f = this.fishing, g = this.g; g.clear(); if (!f) return;
    f.held = WALK.some(k => this.held.has(k)) ? (f.held || 0) + dt : 0; if (f.held > .3) return this.stopFish(); // still holding a direction: they want to leave
    if (f.pause > 0) { f.pause -= dt; if (f.pause <= 0) { if (f.n >= 4) { this.stopFish(); if (f.got >= 4 || f.n > 8) this.cheer(1.5); return; } if (f.next != null) { f.zone = f.next; f.next = null; } f.msg = null; } }
    else { f.x += f.dir * f.v * dt / 60; if (f.x > 1) { f.x = 1; f.dir = -1; } if (f.x < 0) { f.x = 0; f.dir = 1; } }
    const W = 72, X = Math.round(f.h.x - W / 2), Y = Math.round(f.h.y - 46), z = X + f.zone * W, w = f.w * W / 2; const box = (c, x, y, a, b) => { g.fillStyle(c); g.fillRect(Math.round(x * this.R) / this.R, Math.round(y), Math.round(a), Math.round(b)); };
    box(0x381c13, X - 3, Y - 3, W + 6, 14); box(0xfff6e6, X - 2, Y - 2, W + 4, 12); box(0x7bbddc, X, Y, W, 8); const l = Math.max(X, z - w), r = Math.min(X + W, z + w); box(0xefa432, l, Y, r - l, 8); const l2 = Math.max(X, z - w * .36), r2 = Math.min(X + W, z + w * .36); box(0xfb694e, l2, Y, r2 - l2, 8);
    const m = X + f.x * W; box(0x381c13, m - 2, Y - 5, 4, 18); box(f.msg === 'miss' ? 0x8b93a8 : 0xffffff, m - 1, Y - 4, 2, 16); for (let i = 0; i < 4; i++) box(i < f.n ? 0x9c8878 : 0xfff6e6, X + i * 6, Y + 13, 4, 3);
  }

  // ---------------------------------------------------------------- places
  async enter(into) {
    if (this.moving || this.show) return; this.moving = true; this.hopOff(); sfx('door'); this.setMode(null); this.path = null; this.held.clear(); this.cameras.main.fadeOut(220, 16, 32, 31); await wait(240); const p = this.p; p.room = into; p.den = false;
    if (into) Object.assign(p, { x: RX * T + 144, y: 176, dir: 'u' }); else Object.assign(p, { x: 480, y: 210, dir: 'd' }); p.vx = p.vy = 0; this.bounds(); this.placeBoss(); this.snapCam = true; this.cameras.main.fadeIn(300, 16, 32, 31); this.moving = false;
    if (into && S.hat === 'crown' && this.bossAt === 'desk' && !S.cards.includes('royal-audience')) { await wait(400); await cut('royal-audience', 'catherine-ceo', ['That’s a crown. You’re wearing a crown. In my office.', 'Give it here. …It fits. Obviously it fits.', 'You may have it back. I’ve made my point.']); }
  }
  async sleepAsk() { const late = S.min >= 20 * 60, r = await choose('shwimp', late ? 'Bed. The good kind of box.' : 'It’s only ' + (S.min < 720 ? 'morning' : S.min < 1020 ? 'afternoon' : 'evening') + '. Sleep until tomorrow anyway?', ['Sleep until morning', 'Not yet']); if (!r) this.endDay(); }
  async mailbox() {
    if (!S.flags.santa) { S.flags.santa = 1; S.hats.push('santa'); S.hat = 'santa'; S.mail = false; sfx('gold'); await say(null, ['A small parcel, no return address. White fur on the tape.', 'Inside: a tiny Santa hat. Exactly your size. You put it on. You were always going to.']); this.gain('card', 2, 440, 214); return save(); }
    if (!S.mail) return say(null, ['Empty. You stick your whole head in to be sure. Yes. Empty.']); S.mail = false; await say(null, MAIL[S.day % MAIL.length]); this.gain('card', 3 + (Math.random() * 3 | 0), 440, 214);
  }
  async castle() {
    if (S.flags.castle) return this.enterDen(true);
    if (!S.unlock.castle) return say(null, ['FUTURE SITE OF BOX CASTLE', 'Drawn in crayon, signed with a paw. A sticky note says “Not approved. —C.”']);
    if (!can(CASTLE_COST)) return say('shwimp', [`The castle needs ${CASTLE_COST.card} cardboard and ${CASTLE_COST.twig} twigs. I have ${S.card} and ${S.twig}.`, 'Scrap scouts are good at this. The mailbox helps too.']);
    if (await choose('shwimp', `Build the box castle? It takes ${CASTLE_COST.card} cardboard and ${CASTLE_COST.twig} twigs.`, ['BUILD IT', 'Admire the plans'])) return;
    spend(CASTLE_COST); S.flags.castle = 1; this.buildDen(); this.pose('sit', 2.2); const im = this.st.castle.im; for (let i = 0; i < 7; i++) { sfx('place'); this.poof(im.x + rnd(-30, 30), im.y - rnd(0, 40)); this.shake(90, .004); await wait(230); }
    im.setFrame(this.fr('castle')); im.setScale(1, .2); this.tweens.add({ targets: im, scaleY: 1, duration: 700, ease: 'Elastic.out' }); sfx('win'); for (let i = 0; i < 4; i++) this.poof(im.x + rnd(-36, 36), im.y - rnd(0, 70)); this.rain(24); toast('The box castle stands. The door works. Phase two complete.', 'box', 6000); save(); UI.refresh();
  }
  async bigTree() { if (S.flags.party === S.day) return say('shwimp', ['This is the best one. I’ve only seen the one. It’s the best one.']); if (isSpring() && S.min < 1080) return say('shwimp', [pick(['The Christmas tree is still up. Catherine says it’s load-bearing.', 'Nobody has taken it down, because then somebody would have to take it down.'])]); await say('shwimp', [S.min > 1080 ? 'Look at the lights. I’m not going to climb it. I’m just looking at how I would.' : pick(['Forty ornaments, all within paw range. Nobody say anything.', 'That star is mine. Not today. But it knows.'])]); }
  async capy() {
    this.fav('chat', 'capy'); if (this.fav('capy')) return say('capy', ['A hello, from the loud one.', 'I heard the original. Everyone did.', 'Tell them hello. Quietly. They’ll enjoy the contrast.']);
    const n = S.flags.capy = (S.flags.capy || 0) + 1; await say('capy', CAPY[(n - 1) % CAPY.length]); const left = this.map.keys.map((_, i) => i).filter(i => !S.keys.includes(i)); if (!left.length) return S.flags.enter ? 0 : say('capy', ['You found all five keys. The machine in the office would like them back.']);
    if (n > 1) { const order = [3, 0, 2, 1, 4]; /* hint index by keycap */ const byKey = { 0: KEY_HINTS[1], 1: KEY_HINTS[3], 2: KEY_HINTS[2], 3: KEY_HINTS[4], 4: KEY_HINTS[0] }; await say('capy', ['You look like someone missing five small square things.', byKey[pick(left)] || order]); }
  }
  async barrel() {
    if (this.fav('barrel')) return this.bossAt === 'desk' ? say('catherine-ceo', ['Is that a sock.', 'Whose sock is that.', '…Why are you walking away.']) : say(null, ['You lower the sock into the barrel. It lands like a clue.']);
    if (S.q < 1) return say('shwimp', ['Empty, except for a paw print. Could be anyone’s.']); if (S.used.steal) return say(null, ['A new note on the barrel: “I counted them. —C.”']); if (await choose(null, 'The Christmas feast reserves. A sign says DO NOT. It doesn’t say what.', ['Take one', 'Be good'])) return;
    S.used.steal = 1; this.gain('shrimp', 1, this.p.x, this.p.y - 8); await cut('shrimp-heist', 'shwimp', ['Go go go go go.']); if (this.bossAt === 'desk') await say('catherine', [pick(['I saw that.', 'You ran directly past my desk.', 'I have a chair facing the barrel, Shwimp.'])]);
  }
  startNap() { if (!this.playing || ui.busy || this.nap || this.show || this.fishing || this.p.lock > 0) return; if (this.fighting()) return toast('He’s right there.', 'vac_mad'); this.hopOff(); if (this.p.room && !this.p.den && !this.p.cell && this.bossAt === 'desk') return toast('Not in front of the boss. She’ll want one too.', 'zzz'); this.setMode(null); this.path = null; this.nap = true; S.tot.naps++; sfx('purr'); this.napT = 0; }
  wake() { this.nap = false; sfx('meow', 'shwimp'); addCard('nap'); }

  // ---------------------------------------------------------------- Catherine
  placeBoss() {
    const R = RX * T, late = S.min >= 22 * 60 || S.min < 7 * 60, party = S.flags.party === S.day; const pic = this.picnicOut(), eve = !party && !pic && !!(this.show || this.gathering()); this.bossAt = party || eve || pic ? 'out' : late && !(QUESTS[S.q]?.id === 'eve') ? 'cushion' : 'desk'; const b = this.boss;
    if (pic) b.setPosition(470, 242).setDepth(242).setFrame('catherine_sit'); else if (eve) b.setPosition(this.pad.x + 26, this.pad.y + 28).setDepth(this.pad.y + 28).setFrame(this.show ? 'catherine_u0' : 'catherine_sit'); else if (this.bossAt === 'out') b.setPosition(540, 268).setDepth(268).setFrame('catherine_sit'); else if (late && this.bossAt === 'cushion') b.setPosition(R + 58, 104).setDepth(105).setFrame('catherine_z0'); else b.setPosition(R + 144, 67).setDepth(77).setFrame('catherine_sit');
    this.bossShadow.setPosition(b.x, b.y).setVisible(party || eve || pic); this.bossHat.setVisible(party).setPosition(b.x, b.y - 11).setDepth(b.depth + .1);
  }
  async talkBoss() {
    const Q = QUESTS[S.q]; this.p.dir = 'u'; this.fav('chat', 'catherine'); if (await this.springBoss()) return;
    if (Q?.id === 'eve' && S.asked) { if (S.min >= 1080) return this.eve(); return say('catherine-ceo', ['Go on, everyone’s waiting for you at the tree.', 'I’ll be out after a few emails. By six. Six-ish.']); }
    if (Q && !S.asked) return this.pitch(); if (Q && Q.need(S).every(([, a, b]) => a >= b)) return this.finish(Q);
    if (S.flags.box1 && !S.cards.includes('box-inspector')) return cut('box-inspector', 'catherine', ['I’m inspecting it. For quality. Close the flaps on your way out.']);
    const line = S.flags.xmas ? pick([...(S.flags.newyear ? ['My resolution is fewer meetings. We’ll discuss it in a meeting.'] : []), 'I put “nap” on the calendar. As a meeting. It’s recurring.', 'Fewer emails this week. I checked. Twice. Then I stopped.', 'You may sit on one (1) document.']) : pick(['Yes?', 'I have four minutes. Three. You’re using them.', 'If this is about the barrel, I know.', 'Your report is a drawing of a shrimp. It’s a good drawing.']);
    const r = await choose('catherine-ceo', line, ['Give her a shrimp', 'Bother her', Q ? 'What was I doing?' : 'Just visiting', 'Bye']);
    if (r === 0) { if (!S.shrimp) return say('catherine-ceo', ['Your paws are empty. The gesture is noted.']); if (S.used.bossGift) return say('catherine-ceo', ['One a day. I have a figure to maintain. It’s a loaf.']); S.used.bossGift = 1; S.shrimp--; S.cat.gifts++; UI.refresh(); if (S.cat.gifts === 1) return cut('executive-assistant', 'catherine', ['…Thank you.', 'You’re hired as my assistant. Your duties are: being held.']); if (S.cat.gifts >= 3 && !S.cards.includes('dont-tell-anyone')) return cut('dont-tell-anyone', 'catherine', ['Lean over here a second. No reason.', 'If anyone asks, you slipped.']); return say('catherine', [pick(['Adequate. (She’s purring.)', 'You remembered I like the small ones.', 'I’ll file it. In my mouth.'])]); }
    if (r === 1) { const n = S.cat.bother++ % 4; if (n === 0) return cut('personal-space', 'catherine', ['That is my tail. It’s attached. To me.']); if (n === 1) return cut('ear-tap', 'catherine-ceo', ['Stop.', 'Stop.', 'What do you WANT.']); if (n === 2) return cut('room-for-two', 'catherine-ceo', ['There are nine other chairs.', '…Fine. Don’t breathe on my ears.']); return say('catherine-ceo', ['I grew up with you. I’m immune.', 'Do the ear thing again and I’m telling Mom.']); }
    if (r === 2) return say('catherine-ceo', [Q ? Q.need(S).map(([l, a, b]) => `${l}: ${Math.min(a, b)} of ${b}.`).join(' ') + ' ' + Q.tip : 'Visiting. With no agenda. …I’ll allow it.']);
  }
  async pitch() {
    const Q = QUESTS[S.q]; for (const [c, w, l] of Q.pitch || []) await cut(c, w, l); if (Q.unlock) S.unlock[Q.unlock] = 1; for (const [k, n] of Object.entries(Q.give || {})) S[k] += n; S.asked = true; UI.refresh(); save();
    if (Q.id === 'farm') toast('New in Build (B): shrimp sprouts. Plant them anywhere.', 'sprout0', 7000); if (Q.id === 'boxes') toast('New in Build (B): box homes and decorations.', 'box', 7000); if (Q.id === 'petting') toast('New in Build (B): the automated petter.', 'petter', 7000); if (Q.id === 'castle') toast('The billboard south of the plaza is approved!', 'box', 7000);
  }
  async finish(Q) {
    S.shrimp -= Q.pay; if (Q.id === 'swat') this.st.barrel.im.setFrame('barrel'); sfx('stamp'); this.shake(120, .006); for (const [c, w, l] of Q.done) await cut(c, w, l); sfx('win'); this.cheer(1.5); S.q++; S.asked = false; toast(`Approved: ${Q.title.replace('Pitch: ', '')}`, 'spark'); this.st.barrel.im.setFrame('barrel');
    const N = QUESTS[S.q]; if (N?.id === 'eve') { S.asked = true; const skip = S.day < 7; if (skip) S.day = 7; toast(skip ? 'The days went by in a blur. It’s December 24.' : 'It’s Christmas Eve.', 'hat_santa', 7000); UI.refresh(); return save(); }
    UI.refresh(); save(); if (N && !await choose('shwimp', 'I have another idea.', ['Pitch it now', 'Later'])) await this.pitch();
  }
  async eve() {
    await cut('working-late', null, [`The valley is lit up. There’s singing, sort of. ${CATS[S.cats.waffles?.in ? 'waffles' : Object.keys(S.cats).find(k => S.cats[k].in) || 'biscuit'].name} is doing most of it.`, 'In here there’s one lamp, and one cat, still typing.']);
    await say('catherine', ['Nearly done.', '…I said that an hour ago, didn’t I.', 'If I stop, something won’t get finished. It’s always something.']);
    const r = await choose('shwimp', '(You look at the laptop. It’s warm. It’s right there.)', ['Sit on the laptop', 'Sit on the laptop, but slowly']);
    await cut('out-of-office', 'catherine', r ? ['You think I can’t see you if you do it slowly.', 'Shwimp. That’s the send button. That’s ALSO the send button.'] : ['Shwimp. I was using that.', 'You just replied-all with “ggggggggggghhj.”']);
    await cut('out-of-office', 'catherine', ['…', 'You know what? They can have that one.', 'Out of office. Come on. Let’s go see your castle.']); S.flags.eve = 1; S.tot.eve = 1; await this.endDay('eve');
  }
  async gift() {
    if (S.flags.gifted) return say('catherine', [pick(['Snow is just the sky shedding. I respect it.', 'Nugget asked if I’m the boss of Christmas. I said yes.', 'I haven’t checked my email in nine hours. I feel tall.'])]);
    await say('catherine', ['You did this. The food, the lights, all these ridiculous cats.', 'I got you something. It’s not a big deal. Don’t make your eyes do that.']); await cut('special-delivery', null, ['It’s a box. It’s a really good box.', 'It’s big enough for two.']);
    await say('shwimp', ['What’s in it?']); await say('catherine', ['Us, if you scoot over.']); S.flags.gifted = 1; S.shrimp += 25; save(); this.rain(120); sfx('win'); await this.credits();
  }
  async credits() {
    const n = residents(S); await dayCard('Merry Christmas', ['from Shwimp, Catherine' + (n ? ` and ${n} cats in boxes` : ''), '', `${S.tot.fish} shrimp swatted`, `${S.tot.harvest} shrimp grown on trees, which is not possible`, `${S.tot.naps} naps, ${S.tot.boops} boops, ${S.tot.eaten} shrimp eaten by staff`, ...(favorsDone() ? [`${favorsDone()} favors for friends`] : []), `${S.cards.length} of ${Object.keys(CARDS).length} scrapbook pages`, '', 'The valley stays open. Nap wherever you like.'], 'credits');
  }
  async joinNap() { await cut('sleep-mode', null, ['The CEO is in a very soft meeting. There’s a cat-sized space on the cushion.']); if (await choose(null, 'Join the meeting?', ['Curl up', 'Tiptoe out'])) return; await cut('double-snooze', null, ['Nobody says anything. It’s the best meeting you’ve ever been to.']); this.endDay('office'); }
  async repair() { S.flags.enter = 1; await cut('keyboard-crime', 'shwimp', ['E. N. T. E. R. All five, back where they belong.', 'The big red one is mine now. I press it. That’s my job.']); toast('Out in the world, press Enter once a day for shrimp.', 'keyE', 8000); if (ui.touch) S.shrimp += 20; this.rain(60); save(); }

  // ================================================================ residents
  spawnCat(id) { const h = this.homeOf(id), c = { id, x: h ? tileC(h.x) + 3 : 460, y: h ? (h.y + 1) * T + 9 : 300, dir: 'd', t: rnd(0, 9), task: null, cool: rnd(0, 2) }; this.mkSprite(c); this.catsOn[id] = c; return c; }
  mkSprite(c) { c.sh = this.add.ellipse(0, 0, 15, 5, 0x46608c, .3).setDepth(-700); c.sp = this.add.sprite(0, 0, 'a', c.id + '_d0').setOrigin(.5, 22 / 24); }
  dropCat(c) { c.sp.destroy(); c.sh.destroy(); c.mark?.destroy(); c.fm?.destroy(); }
  homeOf(id) { const c = S.cats[id], boxes = S.objs.filter(o => o.t === 'box'); let b = c?.box && boxes.find(o => key(o.x, o.y) === c.box); if (!b) { const used = new Set(Object.entries(S.cats).filter(([k]) => k !== id).map(([, v]) => v.box)); b = boxes.find(o => !used.has(key(o.x, o.y))); if (b && c) c.box = key(b.x, b.y); } return b; }
  tryVisitor() { if (S.visitor || !S.unlock.boxes) return; const id = CAT_ORDER.find(k => !S.cats[k]?.in); if (!id || S.objs.filter(o => o.t === 'box').length <= residents(S) || cozy(S) < CATS[id].cozy) return; S.visitor = id; this.spawnVisitor(id); toast('A stranger is sniffing around the box district.', 'ask', 6000); sfx('meow', id); }
  spawnVisitor(id, settled) {
    S.cats[id] ??= { h: 0, in: false, job: CATS[id].likes, box: null }; const b = this.homeOf(id), c = this.catsOn[id] = { id, visitor: true, x: 456, y: 38 * T + 8, dir: 'u', t: 0, task: null }; this.mkSprite(c); c.mark = this.add.image(0, 0, 'a', 'bang').setDepth(61000);
    if (b) { if (settled) { const s = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, d]) => [b.x + a, b.y + d]).find(([x, y]) => !this.solid(x, y)); if (s) { c.x = tileC(s[0]); c.y = tileC(s[1]) + 4; } } else c.task = { path: this.route(28, 38, this.nextTo(b.x, b.y)) || [], wait: 1e9, pose: 'sit' }; } c.task ??= { path: [], wait: 1e9, pose: 'sit' };
  }
  async talkCat(c) {
    const D = CATS[c.id], s = S.cats[c.id]; this.face(c.x, c.y); sfx('meow', c.id);
    if (c.visitor) { await say(c.id, D.intro); s.in = true; s.h = 2; s.box = null; S.favors[c.id] = { n: 0, on: false, c: 0, day: S.day + 1, who: [] }; this.homeOf(c.id); S.visitor = null; c.visitor = false; c.mark.destroy(); c.mark = null; c.task = null; sfx('win'); this.emote(c, 'heart'); toast(`${D.name} moved in! Set their job under Cats (C).`, `src:cards/face-${c.id}.png`, 6000); UI.refresh(); return save(); }
    c.task = { path: [], wait: 1.5, pose: 'sit', perch: c.task?.path.length ? null : c.task?.perch }; const t = 't' + c.id, g = 'g' + c.id, lvl = () => Math.floor(s.h / 4); if (S.flags.party === S.day) return say(c.id, [{ biscuit: 'Merry Christmas! I ate a snowflake!', mochi: 'This is a lot of cats. …It’s nice, though.', pickles: 'I got everyone the same gift: their own stuff back.', beans: 'I have been invited to a gala at last.', waffles: 'MERRY CHRISTMAS. I SAID IT TO THE MOON TOO.', void: 'The longest nights are behind us. I’ll miss them.', reginald: 'To the lady of the valley! Long may she nap.', nugget: 'Did you know Christmas is ALL DAY?' }[c.id]]);
    if (s.hungry) { if (S.shrimp && !await choose(c.id, 'There was no breakfast. I’m not mad. I’m a cat. So I’m mad.', ['Hand over a shrimp', 'Slowly back away'])) { S.shrimp--; s.hungry = 0; s.h = Math.min(20, s.h + 1); this.emote(c, 'heart'); UI.refresh(); } return; }
    this.fav('chat', c.id); if (!S.used[t]) { S.used[t] = 1; s.h = Math.min(20, s.h + 2); this.emote(c, 'heart'); } if (await this.favTalk(c)) return;
    if (lvl() >= 5 && !s.g5) { s.g5 = 1; await say(c.id, D.h5); sfx('gold'); if (D.hat) { S.hats.push(D.hat); toast(`New hat: ${HATS[D.hat][0]}!`, 'hat_' + D.hat, 6000); } else { this.gain('shrimp', 12, c.x, c.y); toast('Nugget gave you a golden shrimp. Worth twelve, or everything.', 'gshrimp', 6000); } return save(); }
    if (lvl() >= 3 && !s.g3) { s.g3 = 1; await say(c.id, D.h3); return this.gain('card', 3, c.x, c.y); }
    const eve = this.eveLine(c) || this.marketLine(c) || this.springLine(c); if (eve) return say(c.id, [eve]);
    if (await this.homeTalk(c)) return;
    const n = s.n = (s.n ?? -1) + 1, r = await choose(c.id, D.chat[n % D.chat.length], ['Nice', ...(S.shrimp && !S.used[g] ? ['Give a shrimp'] : [])]);
    if (r === 1) { S.used[g] = 1; S.shrimp--; s.h = Math.min(20, s.h + 3); sfx('purr'); this.emote(c, 'heart'); UI.refresh(); await say(c.id, [pick({ waffles: ['THANK YOU. I AM CRYING. LOUDLY.'], void: ['A tribute. I accept.'], mochi: ['…for me? …thank you.'] }[c.id] || ['For me? You shouldn’t have. Give it here.', 'Best day. Best day of the day.'])]); }
  }
  goTo(c, ok, wait_, pose, done) { const p = this.route(...this.tileOf(c), ok); c.task = p ? { path: p, wait: wait_, pose, done } : { path: [], wait: rnd(1, 3), pose: 'sit' }; }
  think(c) {
    const s = S.cats[c.id], h = S.min / 60, sp = (CATS[c.id].likes === s.job ? .62 : 1) * HOMES[homeLevel(c.id)].work; c.inBox = false; if (c.den) return this.denThink(c);
    if (this.summon > performance.now() && !this.p.room) { const [x, y] = this.tileOf(this.p); return this.goTo(c, (a, b) => { const d = Math.abs(a - x) + Math.abs(b - y); return d >= 1 && d <= 2 && !Object.values(this.catsOn).some(o => o !== c && o.spot === key(a, b)) && (c.spot = key(a, b)); }, 6, 'sit'); }
    c.spot = c.seat = null; const home = this.homeOf(c.id); if (this.gathering()) { c.hold = false; return this.gather(c); }
    if (h < 7.3 || h >= 22) { if (home) return this.goTo(c, this.nextTo(home.x, home.y), 25, 'z', null), c.task.bed = home; c.task = { path: [], wait: 9, pose: 'z' }; return; }
    if (this.court > 0 && !s.hungry) return this.goDen(c);
    if (c.hold && home) return this.goTo(c, this.nextTo(home.x, home.y), .8, 'sit', () => { c.hold = false; this.poof(c.x, c.y - 4); }); c.hold = false; // bring the twigs home first
    if (s.hungry) return this.wander(c, home, 5, 'sit');
    if (h >= 8 && h < (QUESTS[S.q]?.id === 'eve' ? 17 : 18)) {
      if (s.job === 'fisher') { // left or right of a hole, looking in, one cat per side
        const all = this.holes.flatMap(o => [[o, -1], [o, 1]]), free = all.filter(([o, d]) => !Object.values(this.catsOn).some(k => k !== c && k.seat === key(o.tx + d, o.ty))), [o, d] = pick(free.length ? free : all); c.seat = key(o.tx + d, o.ty);
        this.goTo(c, (a, b) => a === o.tx + d && b === o.ty, 9 * sp, 'fish', () => { this.poof(o.x, o.y - 4); this.catGain(c, 'shrimp', 1); c.cool = 1; }); c.task.flip = d < 0; return;
      }
      if (s.job === 'farmer') { const busy = new Set(Object.values(this.catsOn).map(o => o.plant)), P = S.objs.filter(o => o.t === 'sprout' && (o.f || !o.p) && !busy.has(o)); c.plant = null; if (P.length) { const [x, y] = this.tileOf(c); P.sort((a, b) => (Math.abs(a.x - x) + Math.abs(a.y - y)) - (Math.abs(b.x - x) + Math.abs(b.y - y))); const o = c.plant = P[0]; return this.goTo(c, this.nextTo(o.x, o.y), 2 * sp, 'farm', () => { c.plant = null; if (!S.objs.includes(o)) return; if (o.f) { o.f = 0; S.tot.harvest += 3; this.redrawObj(o); this.catGain(c, 'shrimp', 3); } else { o.p = 1; this.emote(c, 'heart'); } }); } return this.wander(c, { x: 13, y: 24 }, 5, 'sit'); }
      if (s.job === 'gatherer') { const [x, y] = this.tileOf(c), t = pick(this.trees.map(t => ({ t, d: Math.hypot(t.x / T - x, t.y / T - y) })).filter(o => o.d > 2 && o.d < 13 && o.t.y < 42 * T && o.t.y > 4 * T)); if (t) { const tx = Math.floor(t.t.x / T), ty = Math.floor((t.t.y - 6) / T); return this.goTo(c, this.nextTo(tx, ty), 5 * sp, 'scratch', () => { if (Math.random() < .4) { this.catGain(c, 'twig', 2); c.hold = true; } else this.catGain(c, 'card', 1); }); } }
      if (s.job === 'napper') { if (this.wantsDen(c)) return this.goDen(c); const f = S.objs.find(o => o.t === 'fire') || home; if (f) return this.goTo(c, (a, b) => Math.abs(a - f.x) + Math.abs(b - f.y) <= 2 && !Object.values(this.catsOn).some(o => o !== c && Math.hypot(o.x - tileC(a), o.y - tileC(b)) < 14), 14, 'z'); }
    }
    if (this.browse(c)) return; if (this.wantsDen(c)) return this.goDen(c);
    const fun = [{ x: 36, y: 18 }, ...S.objs.filter(o => BY_ID[o.t].cozy > 1)]; this.wander(c, h > 17 && (QUESTS[S.q]?.id === 'eve' || Math.random() < .6) ? fun[0] : pick(fun), rnd(5, 11), pick(['sit', 'purr', 'sit', 'z']));
  }
  wander(c, o, w, pose) { o ??= { x: 30, y: 24 }; const x = Math.round(o.x + rnd(-3, 3)), y = Math.round(o.y + rnd(-2, 3)); this.goTo(c, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, w, pose); }
  catGain(c, k, n) { S[k] += n; const im = this.add.image(c.x, c.y - 18, 'a', k).setDepth(61000); this.tweens.add({ targets: im, y: c.y - 34, duration: 700, ease: 'Cubic.out' }); this.tweens.add({ targets: im, alpha: 0, delay: 700, duration: 250, onComplete: () => im.destroy() }); UI.refresh(); }
  placeParty() { if (S.flags.party !== S.day) return; const L = Object.values(this.catsOn).filter(c => !c.visitor); L.forEach((c, i) => { const a = Math.PI * (.08 + .84 * (L.length > 1 ? i / (L.length - 1) : .5)); c.x = 592 + Math.cos(a) * 58; c.y = 290 + Math.sin(a) * 26; c.party = 1; c.den = false; c.inBox = false; }); }
  updateCat(c, dt) {
    c.t += dt; let f = 'sit', flip = false, ox = 0, oy = 0, depth = c.y;
    if (c.party && S.flags.party === S.day) { oy = -Math.abs(Math.sin(c.t * 5 + c.x)) * 4; f = c.t % 2.4 < 1.2 ? 'sit' : 'purr'; }
    else {
      c.party = 0; if (!c.task) { if ((c.cool = (c.cool || 0) - dt) <= 0) this.think(c); } const k = c.task;
      if (k?.path.length) {
        const [tx, ty] = k.path[0], X = tileC(tx), Y = tileC(ty) + 4, dx = X - c.x, dy = Y - c.y, d = Math.hypot(dx, dy), v = (this.summon > performance.now() || this.court > 0 ? 62 : 36) * dt * this.speed;
        if (this.solid(tx, ty) && !c.visitor) c.task = null; else if (d <= v) { c.x = X; c.y = Y; k.path.shift(); } else { c.x += dx / d * v; c.y += dy / d * v; c.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : dy < 0 ? 'u' : 'd'; }
        const st = [0, 1, 0, 2][Math.floor(c.t * 7) % 4]; f = (c.dir === 'l' || c.dir === 'r' ? 's' : c.dir) + st; flip = c.dir === 'r'; if (c.hold && c.dir !== 'u') f = (c.dir === 'd' ? 'dcarry' : 'carry') + st;
      } else if (k) {
        f = k.pose; flip = !!k.flip; if (k.perch) { ox = k.perch.x - c.x; oy = k.perch.y - c.y; depth = k.perch.depth; } if (f === 'scratch') f = 'u' + (1 + Math.floor(c.t * 7) % 2); if (f === 'z') { f = 'z' + (Math.floor(c.t * 1.2) % 2); if (k.bed) { c.inBox = true; ox = tileC(k.bed.x) - c.x; oy = (k.bed.y + 1) * T - [12, 12, 14, 16][levelOf(k.bed)] - c.y; depth = (k.bed.y + 1) * T - 2; } if (Math.random() < dt * .3) this.emote({ x: c.x + ox - 6, y: c.y + oy + 4 }, 'zzz'); }
        if ((k.wait -= dt * this.speed) <= 0) { k.done?.(); c.task = null; if (k.bed) c.inBox = false; }
      }
    }
    c.sp.setFrame(`${c.id}_${f}`).setFlipX(flip).setPosition(c.x + ox, c.y + oy).setDepth(depth); c.sh.setPosition(c.x, c.y).setVisible(!c.inBox && !oy); c.ox = ox; c.oy = oy; if (c.jump > 0) { c.jump -= dt; c.sp.y -= Math.sin(Math.max(0, c.jump) / .3 * Math.PI) * 6; } c.mark?.setPosition(c.x, c.y - 24 + Math.sin(c.t * 5) * 2); this.favMark(c);
  }

  // ================================================================ every frame
  update(time, ms) {
    const dt = Math.min(.05, ms / 1000), p = this.p, cam = this.cameras.main; this.speed = this.nap ? 5 : 1;
    if (!this.playing) { this.titlePan += dt * .11; cam.scrollX = 470 + Math.sin(this.titlePan) * 90 - this.vw / 2; cam.scrollY = 250 + Math.sin(this.titlePan * .7) * 40 - this.vh / 2; this.boss.setPosition(-99, -99); this.showMe(384, 262, 'z' + (Math.floor(time / 900) % 2), false, 'z'); play(isSpring() ? 'spring' : 'title'); this.ambience(dt, time, 1215); return; }
    const live = !ui.busy && !this.ending;
    document.body.classList.toggle('sky', this.show?.phase === 'sky'); if (live) { if (this.show) this.showTick(dt); else if (p.cell) this.cellTick(dt, time); else this.tick(dt); this.movement(dt); this.pickups(); this.favTick(dt, time); this.denTick(dt); this.flyTick(dt, time); if (!this.show) this.marketTick(dt, time); if (!p.cell) for (const c of Object.values(this.catsOn)) this.updateCat(c, dt); } else this.held.clear();
    this.drawFish(live ? dt : 0); this.animateMe(dt, time, live); this.placeBoss(); if (this.bossAt === 'cushion' && Math.floor(time / 1100) % 2) this.boss.setFrame('catherine_z1'); else if (this.bossAt !== 'cushion' && time % 5200 < 160) this.boss.setFrame('catherine_purr');
    // camera
    const eye = this.look || p, tx = eye.x - this.vw / 2, ty = eye.y - (this.show ? 58 : 10) - this.vh / 2, k = this.snapCam ? 1 : 1 - Math.exp(-dt * 7); this.snapCam = false; this.cx = (this.cx ?? tx) + (tx - (this.cx ?? tx)) * k; this.cy = (this.cy ?? ty) + (ty - (this.cy ?? ty)) * k; if (Math.hypot(tx - this.cx, ty - this.cy) > 400) { this.cx = tx; this.cy = ty; }
    const b = this.view; this.cx = Phaser.Math.Clamp(this.cx, b.x, b.x + b.w - this.vw); this.cy = Phaser.Math.Clamp(this.cy, b.y, b.y + b.h - this.vh); cam.setScroll(this.cx, this.cy);
    // prompts and build ghost
    if (live) {
      if (this.mode) { const [x, y] = this.aim(), ok = this.mode === 'knock' ? p.den ? !!this.denAt(x - CX, y) : this.objSprites.has(key(x, y)) : this.canPlace(x, y); this.cursor.setPosition(tileC(x), tileC(y)).setTint(ok ? 0x9cf0a0 : 0xff8a7a); this.ghost.setPosition(...(p.den && this.mode !== 'knock' ? [(CX + this.denLeft(x, BY_ID[this.mode].w) + BY_ID[this.mode].w / 2) * T, BY_ID[this.mode].wall ? 39 : (y + 1) * T - 1] : [tileC(x), (y + 1) * T - 1])).setTint(ok ? 0xffffff : 0xff8a7a); UI.prompt(this.mode === 'knock' ? 'Knock over' + UI.stopKey('Stop') : `Place ${BY_ID[this.mode].name.toLowerCase()}` + UI.stopKey('Stop')); }
      else if (this.show) UI.prompt(this.show.phase === 'sky' && this.show.t < 34 ? 'Launch a rocket' : ''); else if (this.nap) UI.prompt('Wake up'); else if (this.fishing) UI.prompt('Swat!' + UI.stopKey('Leave')); else { const t = p.lock > 0 || this.fishRest ? null : this.best(); UI.prompt(t ? t.label : p.lock > 0 ? '' : this.cellPrompt()); }
    }
    this.guide(time); play(this.show ? this.show.phase === 'sky' || this.show.phase === 'end' ? 'newyear' : null : S.flags.party === S.day ? 'party' : p.cell ? this.fighting() ? 'boss' : 'cellar' : p.den && S.flags.record ? S.flags.record : p.room ? 'office' : this.stall?.seller && !this.nap ? 'market' : S.min > 1110 || this.nap ? 'night' : isSpring() ? 'spring' : 'day'); this.ambience(dt, time, p.room ? 720 : S.min); if ((this.hudT = (this.hudT || 0) - dt) < 0) { this.hudT = .25; UI.refresh(); }
  }
  // bouncing marker over whatever the current pitch needs
  guide(time) {
    const Q = QUESTS[S.q]; let t = null; const y0 = Math.sin(time / 180) * 2; if (!ui.busy && Q) { const done = S.asked && Q.need(S).every(([, a, b]) => a >= b), boss = !S.asked || done || (Q.id === 'eve' && S.min >= 1080); if (boss) t = this.p.den ? [MID, 170] : this.p.room ? [RX * T + 144, 14] : [480, 143]; else if (Q.id === 'swat' && !this.fishing) t = [this.holes[0].x, this.holes[0].y - 22]; else if (Q.id === 'castle') t = [552, 382]; } if (S.flags.party === S.day && !S.flags.gifted) t = [540, 236]; if (S.flags.santa ? false : !this.p.room && !ui.busy && !t) t = [440, 190];
    if (this.padIm && S.min >= 1140) t = this.show || ui.busy ? null : this.p.den ? [MID, 170] : this.p.room ? [RX * T + 144, 166] : [this.pad.x, this.pad.y - 36];
    if (isSpring() && !S.flags.picnic && !this.picnic && !ui.busy && (!S.flags.picnicAsk || this.goalReady())) t = this.p.den ? [MID, 170] : this.p.room ? [RX * T + 144, 14] : [480, 143];
    if (!t && this.stall?.seller && !S.used.mk && !this.p.room && !ui.busy) t = [this.stall.x, this.stall.y - 64];
    if (!t && this.p.den && S.cel.heard && !S.cel.seen && !ui.busy) t = [(CX + 16) * T, 11 * T - 14]; if (this.p.cell) t = null;
    this.arrow.setVisible(!!t); if (t) this.arrow.setPosition(t[0], t[1] + y0);
  }
  tick(dt) {
    const before = S.min; S.min += dt * (this.nap ? 48 : S.used.tea ? 2.5 : 5); if (this.nap) { S.energy = Math.min(100, S.energy + dt * 22); this.napT += dt; if (Math.random() < dt * 1.6) this.emote({ x: this.p.x - 4, y: this.p.y + 6 }, 'zzz'); }
    for (const h of [8, 10, 12, 14, 16, 18]) if (before < h * 60 && S.min >= h * 60) this.tryVisitor(); if (before < 1080 && S.min >= 1080 && !S.flags.xmas && QUESTS[S.q]?.id === 'eve') toast('It’s dark out. The office light is still on.', 'lantern', 7000);
    if (this.padIm) { if (before < 1140 && S.min >= 1140) toast('Everyone is drifting toward the plaza.', 'rockets', 7000); if (before < 1200 && S.min >= 1200) toast('Eight o’clock. Somebody should light that fuse.', 'rockets', 7000); } else if (before < 1350 && S.min >= 1350) toast('Getting late. Your little house is by the plaza.', 'zzz', 5000); if (S.min >= 1440) this.endDay(this.p.den ? 'castle' : this.p.room ? 'office' : 'carried'); S.x = this.p.den ? 552 : this.p.room ? 480 : this.p.x; S.y = this.p.den ? 436 : this.p.room ? 212 : this.p.y;
  }
  movement(dt) {
    const p = this.p, H = this.held; if (this.moving && p.cell) return; if (p.lock > 0) { p.lock -= dt; if (p.lock <= 0) { p.pose = null; const f = p.then; p.then = null; f?.(); } p.vx = p.vy = 0; return; } if (this.nap) return; let x = 0, y = 0;
    if (H.has('a') || H.has('arrowleft')) x--; if (H.has('d') || H.has('arrowright')) x++; if (H.has('w') || H.has('arrowup')) y--; if (H.has('s') || H.has('arrowdown')) y++;
    if (p.perch) { if (!x && !y && !this.path) { p.vx = p.vy = 0; p.moving = false; return; } this.hopDown(); }
    if (x || y) { this.path = null; this.byPtr = false; } else if (this.path) { if (!this.path.length) { this.path = null; if (this.goal) { const g = this.goal; this.goal = null; this.face(g.x, g.y); p.vx = p.vy = 0; return g.fn(); } } else { const [tx, ty] = this.path[0], dx = tileC(tx) - p.x, dy = tileC(ty) + 3 - p.y, d = Math.hypot(dx, dy); if (d < 3) this.path.shift(); else { x = dx / d; y = dy / d; } } }
    const run = !p.ride && (H.has('shift') || (this.path?.length > 9)) && S.energy > 1 && (x || y), v = p.ride ? 132 : run ? 118 : 72, n = Math.hypot(x, y) || 1; if (run && H.has('shift')) S.energy = Math.max(0, S.energy - dt * 5); else if (!(x || y)) S.energy = Math.min(100, S.energy + dt * .8);
    // claws out to get going on ice, then slide
    const ice = !p.room && !isSpring() && this.map.kind[Math.floor(p.y / T)]?.[Math.floor(p.x / T)] === '2' && !this.path, push = (x || y) && Math.hypot(p.vx, p.vy) < 45, a = Math.min(1, dt * (p.ride ? 5 : ice ? push ? 9 : 2.2 : 16)); p.vx += (x / n * v - p.vx) * a; p.vy += (y / n * v - p.vy) * a; if (!x && !y && Math.hypot(p.vx, p.vy) < 2) p.vx = p.vy = 0; // only when coasting: on ice at 120 fps the first push is smaller than this
    if (x || y) p.dir = Math.abs(x) >= Math.abs(y) - .01 && x ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd'; p.moving = !!(x || y); p.run = run; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, stuck = this.blocked(p.x, p.y);
    if (stuck || !this.blocked(nx, p.y)) p.x = nx; else p.vx = 0; if (stuck || !this.blocked(p.x, ny)) p.y = ny; else p.vy = 0;
    const d = Math.hypot(p.vx, p.vy) * dt; if (d) { p.idle = 0; if ((this.padD += d) > 11) { this.padD = 0; if (!p.ride) sfx('step'); if (!p.ride && !p.room && !isSpring() && this.map.kind[Math.floor(p.y / T)]?.[Math.floor(p.x / T)] === '0') { const q = this.pads[this.padI++ % this.pads.length]; q.setPosition(Math.round(p.x + (this.padI % 2 ? 3 : -3)), Math.round(p.y)).setAlpha(.75); } } } else { p.idle += dt; if (p.idle > 30) addCard('watch'); }
    if (p.cell) return this.cellDoors(); if (p.den) { if (p.y > 182 && Math.abs(p.x - MID) < 18) this.enterDen(false); return; } if (S.flags.castle && !p.room && p.dir === 'u' && p.moving && p.y < 429 && p.y > 412 && Math.abs(p.x - tileC(DOOR[0])) < 8) return this.enterDen(true);
    if (p.room && p.y > 182 && Math.abs(p.x - (RX * T + 144)) < 18) this.enter(false); else if (!p.room && p.y < 197 && Math.abs(p.x - 480) < 9 && p.dir === 'u' && p.moving) this.enter(true);
  }
  pickups() {
    const p = this.p; for (const i of [...this.itemSprites]) if (i.im.visible && Math.hypot(i.d.x - p.x, i.d.y - p.y + 2) < 12 && !p.room) { this.itemSprites.splice(this.itemSprites.indexOf(i), 1); i.im.destroy(); if (i.fav) this.favPick(i); else if (i.keycap != null) { S.keys.push(i.keycap); sfx('gold'); toast(`Found the ${KEYCAPS[i.keycap]} key! ${S.keys.length} of 5.${S.keys.length === 5 ? ' Take them to the laptop in HQ.' : ''}`, 'key' + KEYCAPS[i.keycap], 6000); save(); } else { S.items.splice(S.items.indexOf(i.d), 1); this.gain(i.d.k, 1, i.d.x, i.d.y); } }
  }
  animateMe(dt, time, live) {
    const p = this.p; if (live) p.t += dt * (p.run ? 13 : 8.5); let f = 'd0', flip = false, view = p.dir; if (this.nap) { f = 'z' + (Math.floor(time / 700) % 2); view = 'z'; } else if (p.pose === 'swat') { const F = this.fishing; f = 'swat' + (!F?.n || F.pause <= 0 ? 0 : F.pause > .27 ? 1 : 2); flip = F?.h.x > p.x + 4; view = flip ? 'r' : 'l'; }
    else if (p.perch && !p.pose) { f = p.happy > 0 ? 'happy' + (p.happy % .3 > .15 ? 1 : 0) : time % 4000 < 180 ? 'purr' : 'sit'; view = 'd'; }
    else if (p.pose === 'scratch') { f = 'scratch' + Math.floor(time / 110) % 2; view = 'u'; } else if (p.pose) { f = p.pose; flip = f === 'swat1' && !!p.flipPose; view = f === 'swat1' ? flip ? 'r' : 'l' : f[0] === 'z' ? 'z' : f[0] === 'u' ? 'u' : 'd'; } else if (p.happy > 0 && !p.moving) { f = 'happy' + (p.happy % .3 > .15 ? 1 : 0); view = 'd'; } else if (p.moving && live) { f = (p.dir === 'l' || p.dir === 'r' ? 's' : p.dir) + [0, 1, 0, 2][Math.floor(p.t) % 4]; flip = p.dir === 'r'; } else if (p.idle > 5) { f = time % 4000 < 180 || p.idle > 18 ? 'purr' : 'sit'; view = 'd'; } else { f = (p.dir === 'l' || p.dir === 'r' ? 's' : p.dir) + '0'; flip = p.dir === 'r'; if (p.dir === 'd' && time % 3600 < 130) f = 'purr'; }
    if (live) { p.happy = p.moving ? 0 : Math.max(0, (p.happy || 0) - dt); p.mouth = Math.max(0, (p.mouth || 0) - dt); } if (p.mouth > 0 && f[0] === 's' && f.length === 2) f = 'carry' + f[1]; if (p.ride) return this.drawRide(live ? dt : 0, time); const q = p.perch; this.showMe(q ? q.x : p.x, q ? q.y : p.y, f, flip, view, q?.depth);
  }
  showMe(x, y, f, flip, view, depth = y) {
    this.me.setFrame('shwimp_' + f).setFlipX(flip).setPosition(x, y).setDepth(depth).setVisible(!this.p.hidden); this.shadow.setPosition(x, y).setVisible(!this.p.hidden && depth === y); const h = !this.p.hidden && S.hat; this.hatIm.setVisible(!!h); if (!h) return; const bob = f === 'happy1' ? -4 : f === 'happy0' ? -1 : /^[du][12]$/.test(f) ? 1 : 0; let ox = 0, oy = -11 + bob; if (view === 'l' || view === 'r') { ox = view === 'l' ? -6 : 6; oy = -12 + bob; } if (view === 'z') { ox = -7; oy = -6; } if (h === 'halo') oy -= 6; if (h === 'shrimp') oy += 1; this.hatIm.setFrame('hat_' + h).setFlipX(flip).setPosition(x + ox, y + oy).setDepth(depth + .1);
  }
  ambience(dt, time, min) {
    const cam = this.cameras.main, W = this.vw, H = this.vh, room = this.p.room && this.playing; for (const f of this.flakes) { f.setVisible(!room && !f.hush); f.y += f.vy * dt; f.x += (f.vx + Math.sin(time / 900 + f.ph) * 7) * dt - ((cam.scrollX - (this.lx ?? cam.scrollX)) * .9); f.y -= (cam.scrollY - (this.ly ?? cam.scrollY)) * .9; f.x = (f.x % W + W) % W; f.y = (f.y % H + H) % H; } this.lx = cam.scrollX; this.ly = cam.scrollY;
    for (const e of this.objSprites.values()) if (e.o.t === 'sprout' || e.o.t === 'box' || e.o.t === 'flower') { const need = e.o.t === 'box' ? this.boxNeed(e.o) : e.o.t === 'flower' ? (e.o.c == null ? 'heart0' : null) : e.o.f ? 'shrimp' : e.o.p ? null : 'heart0'; if (need && !e.need) e.need = this.add.image(0, 0, 'a', need); if (e.need) { e.need.setVisible(!!need && min < 1320); if (need) e.need.setFrame(need).setDepth(e.im.depth + 3).setPosition(e.im.x, e.im.y - e.im.height - 1 + Math.sin(time / 300 + e.o.x) * 1.5); } }
    this.flames.forEach((f, i) => f.setFrame('flame' + Math.floor(time / 130 + i) % 3)); this.twinkles.forEach((t, i) => t.setVisible((i < 16 || !isSpring()) && (Math.floor(time / 420) + i) % 4 !== 0)); for (const e of this.objSprites.values()) if (e.o.t === 'pinwheel') e.im.setFrame('pinwheel' + Math.floor(time / (this.spinT > performance.now() ? 60 : 340) + e.o.x) % 2); for (const i of this.itemSprites) if (i.keycap != null) i.im.y = i.d.y - 3 + Math.sin(time / 260) * 2; for (const q of this.pads) if (q.alpha > 0) q.alpha -= dt * .055;
    if ((this.puff -= dt) < 0) { this.puff = .7; for (const [x, y, c] of [[515, 82, 0xdfe6ee], [100 + rnd(0, 70), 130 + rnd(-10, 22), 0xffffff]]) { const s = this.add.image(x + rnd(-2, 2), y, 'a', 'dot').setDepth(5000).setTint(c).setScale(2).setAlpha(.75); this.tweens.add({ targets: s, y: y - 34, x: x + rnd(2, 16), scale: 4, alpha: 0, duration: 2600, onComplete: () => s.destroy() }); } }
    // light: one low-res canvas, punched with stepped lamp circles. It sits on the world's pixel grid (ox, oy), so lamps stay put while the camera glides
    const h = min / 60, C = [[0, [20, 28, 74, .62]], [6.6, [60, 50, 110, .34]], [8, [255, 210, 150, 0]], [15.6, [255, 170, 90, 0]], [17.2, [240, 120, 80, .22]], [18.6, [58, 44, 112, .46]], [20.5, [20, 28, 74, .62]], [24, [16, 22, 64, .66]]]; let i = 0; while (i < C.length - 2 && h >= C[i + 1][0]) i++; const [a, ca] = C[i], [b, cb] = C[i + 1], k = Phaser.Math.Clamp((h - a) / (b - a), 0, 1), col = ca.map((v, n) => v + (cb[n] - v) * k), g = this.dark.context, ox = Math.floor(cam.scrollX), oy = Math.floor(cam.scrollY), dw = this.dark.width, dh = this.dark.height, deep = room && this.p.cell ? this.cellLights() : null, al = deep ? deep[0] : room ? (S.min > 1080 ? .3 : 0) : this.show ? .88 : col[3]; this.darkIm.setVisible(al > .01).setPosition(ox, oy); if (al <= .01) return;
    g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.clearRect(0, 0, dw, dh); g.fillStyle = deep ? `rgba(18,10,32,${al})` : room ? `rgba(40,24,60,${al})` : `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${al.toFixed(3)})`; g.fillRect(0, 0, dw, dh);
    const L = deep ? deep[1] : this.p.den && room ? [[MID, 100, 90], [CX * T + 213, 24, 46], [MID, 180, 46], ...(S.den || []).filter(o => BY_ID[o.t].light).map(o => [(CX + o.x + .5) * T, (o.y + 1) * T - 22, 46])] : room ? [[RX * T + 34, 44, 90], [RX * T + 168, 66, 64], [RX * T + 232, 44, 34], [RX * T + 27, 140, 46]] : [[449, 172, 46], [523, 172, 46], [480, 176, 46], [592, 246, 90], [384, 236, 34], [this.me.x, this.me.y - 8, 20]]; if (!room) { for (const { o, im } of this.objSprites.values()) { const lv = levelOf(o), r = lv > 1 ? (lv > 2 ? 34 : 20) : BY_ID[o.t].light; if (r) L.push([im.x, im.y - (o.t === 'fire' ? 10 : 20), r]); } if (S.flags.castle) L.push([552, 394, 64], [552, 358, 34]); for (const i of this.itemSprites) if (i.fav && i.im.visible) L.push([i.d.x, i.d.y, 34]); }
    if (!room) this.marketLights(L); if (this.show) L.length = 0; const q = this.glow; if (!room && q.t > 0) { q.t -= dt; L.push([q.x, q.y, q.t > .55 ? 90 : q.t > .25 ? 64 : 46]); } if (!room && this.padIm) L.push([this.pad.x, this.pad.y + (this.show ? 14 : -6), 46]);
    const fl = Math.floor(time / 160) % 3 === 0 ? 1 : 0; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (const [x, y, r] of L) { const X = x - ox, Y = y - oy; if (X > -r && Y > -r && X < dw + r && Y < dh + r) g.drawImage(this.lampTex[r], X - r + (r > 60 ? fl : 0), Y - r); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, al * 1.6); for (const [x, y, r] of L) if (r > 20) { const X = x - ox, Y = y - oy; if (X < -r || Y < -r || X > dw + r || Y > dh + r) continue; g.fillStyle = 'rgba(255,170,76,.07)'; for (const q of [.9, .65, .4]) { g.beginPath(); g.arc(X, Y, r * q, 0, 7); g.fill(); } } g.globalAlpha = 1; this.dark.refresh();
  }
}
Object.assign(Valley.prototype, favorMethods, homeMethods, castleMethods, cellarMethods, newYearMethods, springMethods, marketMethods);
