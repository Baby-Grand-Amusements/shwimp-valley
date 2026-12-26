// Shwimp Valley. Built with Phaser, cardboard and love.
import { Valley } from './valley.js';
import * as UI from './ui.js';
import { peek, save, reset } from './state.js';

const asset = p => globalThis.SV_ASSETS?.[p] ?? 'src/assets/' + p;
const loadImg = p => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = asset(p); });
const json = async p => globalThis.SV_ASSETS?.[p] ?? (await fetch(asset(p))).json();
const zoom = () => { const w = innerWidth, h = innerHeight; return Math.max(2, Math.min(7, Math.floor(Math.min(w / 340, h / 205) + .15))); };
// The canvas is drawn at real screen resolution and the camera does the zooming, so things can move by one screen
// pixel instead of one (big) art pixel. Returns canvas width, height, screen pixels per art pixel, and canvas density.
const size = () => {
  let d = devicePixelRatio || 1; if (d > 1 && innerWidth * innerHeight * d * d > 9e6) d = Math.max(1, d / 2);
  return [Math.ceil(innerWidth * d), Math.ceil(innerHeight * d), Math.max(1, Math.round(zoom() * d)), d];
};

(async () => {
  const boot = document.getElementById('boot');
  try {
    const [atlas, ground, spring, room, castle, cellar, world] = await Promise.all([loadImg('atlas.png'), loadImg('ground.png'), loadImg('ground-spring.png'), loadImg('room.png'), loadImg('castle.png'), loadImg('cellar.png'), json('world.json'), document.fonts.load('20px Jersey')]);
    const [w, h, z, d] = size(); let valley;
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width: w, height: h, pixelArt: true, roundPixels: true, backgroundColor: '#10312f', banner: false, scale: { mode: Phaser.Scale.NONE, zoom: 1 / d }, input: { keyboard: false }, audio: { noAudio: true }, scene: [] });
    await new Promise(r => game.isBooted ? r() : game.events.once('ready', r));
    game.registry.set('px', z); game.textures.addAtlas('a', atlas, world.atlas); game.textures.addImage('ground', ground); game.textures.addImage('ground-spring', spring); game.textures.addImage('room', room); game.textures.addImage('den', castle); game.textures.addImage('cellar', cellar);
    valley = await new Promise(ready => game.scene.add('valley', Valley, true, { map: world.map, ready }));
    UI.init(atlas, world.atlas.frames, asset, { stop: () => valley.stop(), den: () => valley.p.den, build: id => valley.setMode(id), job: id => { const c = valley.catsOn[id]; if (c) c.task = null; }, save, reset: () => { reset(); location.reload(); }, rain: n => valley.rain(n), boop: () => valley.boop(), pspsps: () => valley.pspsps(), repair: () => valley.repair(), nap: () => valley.nap ? valley.wake() : valley.startNap(), act: () => valley.act() });
    let last = ''; const fit = () => { const [a, b, c, e] = size(), k = [a, b, c, e].join(); if (k === last) return; last = k; game.registry.set('px', c); game.scale.setZoom(1 / e); game.scale.resize(a, b); }; addEventListener('resize', fit); fit();
    boot.remove(); const old = peek(), mode = await UI.title(!!old && (old.asked || old.q > 0 || old.day > 1)); await valley.begin(mode);
  } catch (e) { console.error(e); boot.textContent = 'Shwimp sat on the game. Reload to try again.'; }
})();
