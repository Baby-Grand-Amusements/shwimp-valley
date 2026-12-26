const KEY = 'shwimp-valley-1';
export const fresh = () => ({
  v: 1, day: 1, min: 420, energy: 100, shrimp: 0, twig: 0, card: 0,
  tot: { fish: 0, harvest: 0, twig: 0, card: 0, naps: 0, boops: 0, gold: 0, eaten: 0, steps: 0 },
  q: 0, asked: false, unlock: {}, flags: {}, objs: [], cats: {}, hats: [], hat: null, cards: [], keys: [], items: [],
  used: {}, mail: false, cat: { gifts: 0, bother: 0, last: 0 }, favors: {}, own: {}, trav: {}, cel: {}, x: 384, y: 262, visitor: null,
});
export let S = fresh();
let ok = true;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return ok = false; } }
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1) { S = Object.assign(fresh(), d); return true; } } catch { /* storage may be blocked */ } return false; }
export function peek() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
export function reset() { S = fresh(); try { localStorage.removeItem(KEY); } catch { /* fine */ } }
export const pref = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('sv-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sv-' + k, JSON.stringify(v)); } catch { /* fine */ } },
};
export const can = cost => Object.entries(cost).every(([k, v]) => S[k] >= v);
// a buildable is either paid for with bits, or a one-off from the night market that you own a number of
export const has = b => b.rare ? (S.own[b.id] || 0) > 0 : can(b.cost);
export const pay = b => { if (b.rare) S.own[b.id]--; else spend(b.cost); };
export const spend = cost => Object.entries(cost).forEach(([k, v]) => { S[k] -= v; });
export function dateOf(day = S.day) {
  const d = 17 + day;
  if (!S.flags.xmas) return { d: Math.min(d, 24), again: d > 24, label: 'Dec ' + Math.min(d, 24) };
  const sp = S.flags.spring, n = sp ? 100 + S.day - sp : 25 + (S.day - S.flags.xmas), t = sp ? new Date(2027, 2, 1 + S.day - sp) : new Date(2026, 11, n);
  return { d: n, label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][t.getMonth()] + ' ' + t.getDate() };
}
export function clock(m = S.min) { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60 / 10) * 10; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; }
