// Lucky's machine: very short games, one button, faster every time.
import { handheld, text, rect, blit, W, H } from './handheld.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

const INK = '#141414', DARK = '#5a5a5a', MID = '#a0a0a0', PALE = '#f4f4f4', rnd = (a, b) => a + Math.random() * (b - a), floor = (g, y = 112) => { rect(g, 0, 0, W, H, PALE); rect(g, 0, y, W, H - y, MID); rect(g, 0, y, W, 2, INK); };
// Each game: what it shouts, how to play, seconds, and whether doing nothing wins. `tick` sets s.end to true or false.
export const GAMES = {
  swat: { cmd: 'SWAT!', how: 'tap', t: 3.4, init: () => ({ p: rnd(0, 6), v: rnd(3, 3.8) }),
    tick(s, dt, i) { s.p += dt * s.v; s.x = 80 + Math.sin(s.p) * 62; if (i.hit) s.end = Math.abs(s.x - 80) < 15; },
    draw(g, s) { floor(g, 60); g.fillStyle = INK; g.beginPath(); g.ellipse(80, 96, 24, 11, 0, 0, 7); g.fill(); rect(g, 64, 95, 32, 1, DARK); for (const x of [56, 102]) rect(g, x, 72, 2, 12, INK); blit(g, 'shrimp', s.x ?? 20, 82, 2); blit(g, s.end == null ? 'shwimp_swat0' : 'shwimp_swat1', 124, 118, 2); } },
  sneak: { cmd: 'SNEAK!', how: 'hold, but not when she looks', t: 5.4, init: () => ({ x: 14, c: rnd(.7, 1.1), eye: 0 }),
    tick(s, dt, i) { if ((s.c -= dt) < 0) { s.eye = (s.eye + 1) % 3; s.c = [rnd(.6, 1), .34, rnd(.5, .75)][s.eye]; if (s.eye === 1) sfx('key'); } s.go = i.down; if (i.down) { s.x += dt * 60; s.w = (s.w || 0) + dt * 9; if (s.eye === 2) s.end = false; } if (s.x > 124) s.end = true; },
    draw(g, s) { floor(g, 104); rect(g, 56, 38, 48, 26, DARK); rect(g, 58, 40, 44, 22, MID); blit(g, s.eye === 2 ? 'catherine_sit' : s.eye ? 'catherine_purr' : 'catherine_z0', 80, 62, 1.5); if (s.eye === 1) text(g, '!', 112, 42, 20, INK); blit(g, 'shrimp', 140, 120, 2); blit(g, 'shwimp_s' + (s.go ? [0, 1, 0, 2][Math.floor(s.w) % 4] : 0), s.x, 124, 1.5, true); } },
  knock: { cmd: 'KNOCK IT OFF!', how: 'mash', t: 3.6, init: () => ({ x: 62, n: 0, k: 0, y: 0 }),
    tick(s, dt, i) { s.k = Math.max(0, s.k - dt); if (i.hit && !s.off) { s.x += 7.5; s.k = .1; sfx('key'); } if (s.x > 118) s.off = 1; if (s.off) { s.y += dt * 210; if (s.y > 46) { sfx('knock'); s.end = true; } } },
    draw(g, s) { rect(g, 0, 0, W, H, PALE); rect(g, 0, 128, W, 16, MID); rect(g, 0, 78, 118, 6, INK); rect(g, 12, 84, 6, 44, INK); rect(g, 100, 84, 6, 44, INK); blit(g, 'tea', s.x, 78 + s.y, 2); blit(g, s.k > 0 ? 'shwimp_scratch1' : 'shwimp_sit', s.x - 36, 80, 1.5, true); } },
  jump: { cmd: 'JUMP!', how: 'tap', t: 4, calm: true, init: () => ({ y: 0, v: 0, r: [176, 176 + rnd(92, 130)], sp: 100 }),
    tick(s, dt, i) { if (i.hit && s.y === 0) { s.v = 190; sfx('step'); } s.v -= dt * 560; s.y = Math.max(0, s.y + s.v * dt); if (s.y === 0) s.v = 0; s.r = s.r.map(x => x - s.sp * dt); s.a = (s.a || 0) + dt; if (s.r.some(x => Math.abs(x - 40) < 15 && s.y < 13)) s.end = false; },
    draw(g, s) { floor(g); for (let i = 0; i < 6; i++) rect(g, ((i * 34 - (s.a || 0) * 60) % 204 + 204) % 204 - 20, 122 + i % 2 * 8, 10, 2, DARK); for (const x of s.r) blit(g, 'yarn', x, 114, 1.5); blit(g, s.y > 0 ? 'shwimp_happy1' : 'shwimp_s' + [0, 1, 0, 2][Math.floor((s.a || 0) * 10) % 4], 40, 114 - s.y, 1.5, true); } },
  grab: { cmd: 'CATCH!', get how() { return ui.touch ? 'hold a side' : 'left and right'; }, t: 3.6, init: () => ({ x: 80, sx: Math.random() < .5 ? rnd(18, 48) : rnd(112, 142), y: 0 }),
    tick(s, dt, i) { const m = (i.right ? 1 : 0) - (i.left ? 1 : 0); s.m = m; s.x = Math.max(16, Math.min(144, s.x + m * dt * 74)); s.y += dt * 40; if (s.y > 90) s.end = Math.abs(s.x - s.sx) < 17; },
    draw(g, s) { floor(g, 118); blit(g, 'gshrimp', s.sx, 14 + s.y, 2); rect(g, s.sx - 8, 116, 16, 2, DARK); blit(g, s.m ? 'shwimp_s1' : s.end ? 'shwimp_happy1' : 'shwimp_sit', s.x, 120, 1.5, s.m > 0); } },
  sit: { cmd: 'IF I FITS…', how: 'tap to drop', t: 4, init: () => ({ p: rnd(0, 6), v: rnd(2.1, 2.7), y: 0 }),
    tick(s, dt, i) { if (!s.drop || s.y < 44) s.p += dt * s.v; s.x = 80 + Math.sin(s.p) * 52; if (i.hit) s.drop = 1; if (s.drop) { s.y += dt * 190; if (s.y > 66) s.end = Math.abs(s.x - 80) < 17; } },
    draw(g, s) { floor(g, 122); rect(g, 62, 44, 36, 4, INK); if (s.end === true) { blit(g, 'box2', s.x, 126, 2); blit(g, 'shwimp_purr', s.x, 112, 1.5); blit(g, 'box2f', s.x, 126, 2); return; } blit(g, 'box2', s.x ?? 80, 126, 2); blit(g, s.drop ? 'shwimp_happy1' : 'shwimp_sit', 80, 46 + s.y, 1.5); } },
  dont: { cmd: 'DON’T!', how: 'paws off', t: 3, calm: true, init: () => ({ a: 0 }),
    tick(s, dt, i) { s.a += dt; if (i.hit) { sfx('knock'); s.end = false; } },
    draw(g, s) { rect(g, 0, 0, W, H, PALE); const d = s.end === false ? 6 : 0; g.fillStyle = INK; g.beginPath(); g.ellipse(92, 92, 46, 22, 0, 0, 7); g.fill(); g.fillStyle = DARK; g.beginPath(); g.ellipse(92, 80 + d, 34, 16, 0, 0, 7); g.fill(); g.fillStyle = MID; g.beginPath(); g.ellipse(92, 76 + d, 34, 16, 0, 0, 7); g.fill(); text(g, 'PRESS', 92, 80 + d, 10, INK); if (s.a % .5 < .3 && s.end == null) text(g, 'go on. press it.', 92, 34, 10, DARK); blit(g, 'shwimp_sit', 28, 128, 2); } },
};

export function arcade(best = 0) {
  return new Promise(res => {
    let phase = 'title', t = 0, score = 0, lives = 3, speed = 1, G = null, id = '', s = null, won = null; const shown = [];
    const stop = handheld({ green: true, solo: true, quit: () => { stop(); res(score); }, frame });
    const next = () => { const L = Object.keys(GAMES).filter(k => k !== id && k !== shown.at(-2)); id = L[Math.random() * L.length | 0]; shown.push(id); G = GAMES[id]; s = G.init(); phase = 'cmd'; t = 0; }, to = p => { phase = p; t = 0; };
    const settle = ok => { won = ok; if (ok) { score++; sfx('get'); } else { lives--; sfx('no'); } to('done'); };
    const banner = (g, a, b, y = 62) => { rect(g, 0, y - 22, W, 40, INK); text(g, a, 80, y, 20, PALE); if (b) text(g, b, 80, y + 12, 10, MID); };
    function frame(g, dt, inp) {
      t += dt;
      if (phase === 'title') { rect(g, 0, 0, W, H, PALE); for (let i = 0; i < 9; i++) blit(g, 'shrimp', (i * 20 + t * 14) % 180 - 8, 20 + (i % 2) * 4, 1); text(g, 'FUN MACHINE', 80, 56, 20, INK); text(g, '(found)', 80, 68, 10, DARK); blit(g, 'lucky', 80, 104, 1.5); if (t % 1 < .65) text(g, ui.touch ? 'TAP TO START' : 'PRESS E TO START', 80, 122, 10, INK); text(g, 'best ' + best, 80, 136, 10, DARK); if (inp.hit && t > .4) { sfx('win'); to('ready'); } return; }
      if (phase === 'ready') {
        rect(g, 0, 0, W, H, MID); for (let i = -2; i < 12; i++) rect(g, (i * 26 + t * 40) % 208 - 26, 0, 12, H, PALE); rect(g, 34, 30, 92, 62, INK); rect(g, 36, 32, 88, 58, PALE); text(g, String(score), 80, 66, 30, INK); if (score && score % 3 === 0) text(g, t % .3 < .2 ? 'FASTER!' : '', 80, 82, 10, INK); else text(g, 'cleared', 80, 82, 10, DARK);
        for (let i = 0; i < 3; i++) if (i < lives) blit(g, 'shwimp_' + (won === false ? 'sit' : 'happy' + (t % .4 < .2 ? 0 : 1)), 44 + i * 36, 128, 1); speed = Math.min(2.4, 1.2 + .15 * Math.floor(score / 3)); if (t > 1.15 / speed) next(); return;
      }
      if (phase === 'cmd') { G.draw(g, s); banner(g, G.cmd, G.how); if (t > .3 + .75 / speed) to('play'); return; }
      if (phase === 'play') { G.tick(s, dt * speed, inp); const left = 1 - t * speed / G.t; if (s.end == null && left <= 0) s.end = !!G.calm; G.draw(g, s); rect(g, 6, 134, 148, 5, INK); rect(g, 7, 135, 146 * Math.max(0, left), 3, PALE); if (s.end != null) settle(s.end); return; }
      if (phase === 'done') { G.draw(g, s); banner(g, won ? ['NICE', 'YES', 'GOOD CAT'][score % 3] : ['NO', 'HM.', 'BAD CAT'][lives % 3], '', 30); if (t > .7) lives > 0 ? to('ready') : (sfx(score > best ? 'gold' : 'sleep'), to('over')); return; }
      rect(g, 0, 0, W, H, INK); text(g, 'GAME OVER', 80, 40, 20, PALE); text(g, `${score} cleared`, 80, 62, 20, MID); text(g, score > best ? 'NEW BEST!' : 'best ' + best, 80, 76, 10, PALE); blit(g, 'shwimp_z' + (t % 1.4 < .7 ? 0 : 1), 80, 112, 2); if (t > .8 && t % 1 < .65) text(g, ui.touch ? 'TAP' : 'PRESS E', 80, 134, 10, MID); if (inp.hit && t > .8) { stop(); res(score); }
    }
  });
}
