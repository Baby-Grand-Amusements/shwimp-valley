// A tiny 160 by 144 screen for games inside the game. `green` squeezes everything into four shades, like the old days.
import { open, blit, el } from './ui.js';

const SHADES = [[18, 44, 30], [47, 104, 62], [134, 176, 78], [214, 232, 146]];
export const W = 160, H = 144;
export function handheld({ green, solo, frame, quit }) {
  const n = el('div', 'gb' + (solo ? ' solo' : ''), `<canvas class="lcd" width="${W}" height="${H}" aria-label="A small game screen"></canvas>${solo ? '<button class="btn alt quit">Leave</button>' : ''}`), c = n.firstChild, g = c.getContext('2d', { willReadFrequently: !!green }); g.imageSmoothingEnabled = false;
  const inp = { hit: false, down: false, left: false, right: false }, side = { a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' }; let on = true, last = performance.now(), id;
  const go = v => { if (v && !inp.down) inp.hit = true; inp.down = v; }, up = e => { const k = e.key.toLowerCase(); if (side[k]) inp[side[k]] = false; else if (['e', ' ', 'enter', 'arrowup', 'w'].includes(k)) go(false); }, lift = () => { go(false); inp.left = inp.right = false; };
  const close = open(n, e => { const k = e.key.toLowerCase(); if (k === 'escape' || k === 'q') return quit?.(); if (side[k]) inp[side[k]] = true; else if (!e.repeat && ['e', ' ', 'enter', 'arrowup', 'w'].includes(k)) go(true); });
  if (solo) { n.onpointerdown = e => { if (e.target.closest('.quit')) return; const r = c.getBoundingClientRect(); inp[e.clientX < r.left + r.width / 2 ? 'left' : 'right'] = true; go(true); }; addEventListener('pointerup', lift); n.querySelector('.quit').onclick = () => quit?.(); }
  addEventListener('keyup', up); addEventListener('blur', lift);
  const loop = now => {
    if (!on) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; frame(g, dt, inp); inp.hit = false;
    if (green) { const d = g.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, s = SHADES[l < 62 ? 0 : l < 130 ? 1 : l < 200 ? 2 : 3]; p[i] = s[0]; p[i + 1] = s[1]; p[i + 2] = s[2]; } g.putImageData(d, 0, 0); }
    id = requestAnimationFrame(loop);
  }; id = requestAnimationFrame(loop);
  return () => { on = false; cancelAnimationFrame(id); removeEventListener('keyup', up); removeEventListener('blur', lift); removeEventListener('pointerup', lift); close(); };
}
// Small letters are drawn by hand: browsers blur a font this tiny. Five rows each, three pixels wide unless spelled out.
const TINY = Object.fromEntries('A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 X55255 Y55222 Z71247 075557 126227 261247 361216 455711 574616 634752 771122 875757 975711 !22202 ?61202 .00002 ,00024 ’22000 (12221 )42224 -00700'.split(' ').map(q => [q[0], [...q.slice(1)].map(d => (+d).toString(2).padStart(3, '0'))]));
Object.assign(TINY, { M: ['10001', '11011', '10101', '10001', '10001'], W: ['10001', '10001', '10101', '11011', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], '…': ['00000', '00000', '00000', '00000', '10101'], ' ': ['00', '00', '00', '00', '00'] });
export const text = (g, s, x, y, size = 10, col = '#1a1a1a', align = 'center') => {
  g.fillStyle = col; if (size > 10) { g.font = `${size > 20 ? 112 / 3 : 56 / 3}px Jersey`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; return g.fillText(s, Math.round(align === 'left' ? x : x - g.measureText(s).width / 2), Math.round(y)); }
  const L = [...s.toUpperCase()].map(c => TINY[c] || TINY['?']); let at = Math.round(align === 'left' ? x : x - (L.reduce((n, c) => n + c[0].length + 1, 0) - 1) / 2);
  for (const c of L) { c.forEach((r, j) => [...r].forEach((b, i) => b === '1' && g.fillRect(at + i, Math.round(y) - 6 + j, 1, 1))); at += c[0].length + 1; }
};
export const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export { blit };
