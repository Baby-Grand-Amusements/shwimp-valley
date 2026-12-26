// Gerald settles things with dignity: he gives himself away, you pick the right answer.
import { S } from './state.js';
import { sfx } from './audio.js';
import { handheld, text, rect, blit, W, H } from './handheld.js';
import { say, choose } from './ui.js';

const MOVES = ['Stare', 'Hiss', 'Loaf', 'Pounce'], wait = ms => new Promise(r => setTimeout(r, ms));
// what he does, the vaguer version for rematches, the answer, and how it goes either way
const TELLS = [
  { see: 'Gerald bobs his head. Left. Right. It’s almost hypnotic.', dim: 'Gerald’s neck is up to something.', best: 0, good: 'You stare straight through him. He loses count of his own head.', bad: 'You start nodding along. Everybody saw.' },
  { see: 'Gerald sidles toward your shrimp. Casually.', dim: 'Gerald is closer than he was.', best: 1, good: 'You hiss. He remembers an appointment.', bad: 'He’s standing on your shrimp now. He’s made it look normal.' },
  { see: 'Gerald takes a huge breath and puffs up to twice his size.', dim: 'Gerald breathes in. And in. And in.', best: 2, good: 'You become bread. Unbothered bread. He deflates.', bad: 'COO. Your fur goes in every direction at once.' },
  { see: 'Gerald notices a crumb on the ground.', dim: 'Gerald looks down. Just for a second.', best: 3, good: 'You pounce! You land on nothing, right next to him. It’s very effective.', bad: 'He eats the crumb, slowly, looking right at you.' },
];

export async function standoff(level = 0) {
  const full = { you: 20, him: 20 + 5 * Math.min(3, level) }, hp = { ...full }, bar = { ...full }, shake = { you: 0, him: 0 }; let t = 0, pose = 'u0', lift = 0, out = 0;
  const plate = (g, x, y, name, who) => { rect(g, x, y, 68, 24, '#381c13'); rect(g, x + 1, y + 1, 66, 22, '#fff6e6'); text(g, name, x + 5, y + 10, 10, '#381c13', 'left'); rect(g, x + 5, y + 14, 58, 5, '#381c13'); const k = Math.max(0, bar[who] / full[who]); rect(g, x + 6, y + 15, 56 * k, 3, k > .5 ? '#5cb95e' : k > .25 ? '#efa432' : '#fb694e'); };
  const stop = handheld({ frame(g, dt) {
    t += dt; for (const k of ['you', 'him']) { bar[k] += (hp[k] - bar[k]) * Math.min(1, dt * 6); shake[k] = Math.max(0, shake[k] - dt); } lift = Math.max(0, lift - dt * 3); if (out) out = Math.min(1, out + dt * 1.6);
    ['#2b2458', '#3d3172', '#5b4a86', '#8a5f93', '#c97f86'].forEach((c, i) => rect(g, 0, i * 15, W, 15, c)); for (let i = 0; i < 14; i++) rect(g, i * 47 % 158, i * 29 % 40, 1, 1, '#ffe9a0'); rect(g, 0, 75, W, 69, S.flags.spring ? '#8fbf6a' : '#e9f2fb'); for (let i = 0; i < 9; i++) rect(g, i * 37 % 150, 82 + i * 23 % 60, 12, 1, S.flags.spring ? '#79ab58' : '#cfdff0');
    g.fillStyle = S.flags.spring ? '#6f9f52' : '#b9cde4'; g.beginPath(); g.ellipse(116, 80, 36, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(42, 142, 42, 11, 0, 0, 7); g.fill();
    const j = k => shake[k] > 0 ? Math.sin(shake[k] * 60) * 4 : 0, lost = k => out && hp[k] <= 0 ? out * 60 : 0; g.save(); g.beginPath(); g.rect(0, 0, W, 84); g.clip(); if (!(shake.him > 0 && t % .12 < .05)) blit(g, 'gerald', 116 + j('him') + Math.sin(t * 2.4), 82 + lost('him'), 2); g.restore(); if (!(shake.you > 0 && t % .12 < .05)) blit(g, 'shwimp_' + pose, 42 + j('you') + lift * 26, 146 - lift * 22 + lost('you') + (Math.sin(t * 3) > 0 ? 1 : 0), 2.5);
    plate(g, 6, 8, 'GERALD', 'him'); plate(g, 86, 104, 'SHWIMP', 'you'); if (t < .9) { const k = Math.max(0, t - .25) / .65; for (let i = 0; i < 12; i++) rect(g, i % 2 ? W * k : -W * k, i * 12, W, 12, '#10201f'); }
  } });
  try {
    await wait(1000); await say(null, [level ? 'GERALD wants a rematch!' : 'A pigeon has locked eyes with you!']); if (!level) await say('gerald', ['Watch what I do. Then do something about it. That’s all fighting is.']);
    let last = null; while (hp.you > 0 && hp.him > 0) {
      const T = TELLS.filter(x => x !== last), k = last = T[Math.random() * T.length | 0], m = await choose(null, level && Math.random() < .7 ? k.dim : k.see, MOVES), ok = m === k.best;
      if (m === 3) { lift = 1; sfx('scratch'); } else if (m === 1) sfx('scratch'); else if (m === 2) { pose = 'z0'; sfx('purr'); } else sfx('key'); await wait(420); const hit = ok ? 'him' : 'you'; hp[hit] = Math.max(0, hp[hit] - (ok ? 7 : 5)); shake[hit] = .5; sfx(ok ? 'knock' : 'no'); await wait(420); pose = 'u0'; await say(null, [ok ? k.good : k.bad]);
    }
    out = .01; const win = hp.him <= 0; sfx(win ? 'win' : 'sleep'); await wait(500); await say(null, [win ? 'GERALD is out of Dignity! He’s looking at the floor.' : 'You lick your shoulder to look casual. It doesn’t look casual.']); return win;
  } finally { stop(); }
}
