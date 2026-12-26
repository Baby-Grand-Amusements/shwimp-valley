import { S, can, has, dateOf, clock, pref } from './state.js';
import { BUILD, FURN, CATS, JOBS, HATS, CARDS, HOMES, QUESTS, REVIEWS, cozy, residents } from './data.js';
import { sfx, vol, setVol } from './audio.js';
import { homeLine, homeLevel } from './homes.js';
import { isEve } from './newyear.js';
import { isSpring, seasonNews, springGoal } from './spring.js';
import { marketHud, TRAVELERS } from './market.js';
import { cellarHud } from './cellar.js';
import { openFavors, favorLine } from './favors.js';

const root = document.getElementById('ui');
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
let sheet, frames, src, hooks = {}, stack = 0;
export const ui = { get busy() { return stack > 0; }, touch: matchMedia('(pointer: coarse)').matches };
const cache = {};
export function icon(f, crop) {
  if (started && isSpring() && frames[f + '-g']) f += '-g';
  const k = f + (crop || ''); if (cache[k]) return cache[k]; const r = frames[f]?.frame; if (!r) return '';
  const c = document.createElement('canvas'), [x, y, w, h] = crop || [0, 0, r.w, r.h]; c.width = w; c.height = h; c.getContext('2d').drawImage(sheet, r.x + x, r.y + y, w, h, 0, 0, w, h); return cache[k] = c.toDataURL();
}
// draw a sprite on some other canvas, standing on (x, y)
export function blit(g, f, x, y, k = 1, flip) { const r = frames[f]?.frame; if (!r) return; const w = r.w * k, h = r.h * k; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(sheet, r.x, r.y, r.w, r.h, Math.round(-w / 2), Math.round(-h), w, h); g.restore(); }
const img = (f, cls = 'ic', alt = '') => `<img class="${cls}" src="${icon(f)}" alt="${alt}">`;
const face = who => who === 'shwimp' ? src('cards/face-shwimp.png') : who.startsWith('catherine') ? src(`cards/face-${who}.png`) : who === 'capy' ? icon('capy') : src(`cards/face-${who}.png`);
const nameOf = who => ({ shwimp: 'Shwimp', catherine: 'Catherine', 'catherine-ceo': 'Catherine, CEO', capy: 'Capybara', gregory: S.flags.gregory ? 'Gregory' : 'The vacuum' })[who] || CATS[who]?.name || TRAVELERS[who]?.name || '';

// ------------------------------------------------------------------ modal plumbing
const keys = []; // stack of key handlers
addEventListener('keydown', e => { const h = keys.at(-1); if (h && !e.metaKey && !e.ctrlKey && h(e) !== false) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const OUT = { stage: 420, day: 650, title: 600, veil: 170 }; // ms to fade away; anything else takes 240
export const hush = on => hud.classList.toggle('away', on); // fades the HUD for a scene; closing the last window brings it back
function leave(node) { // the keys are already released, so the fade never holds anyone up
  if (node.contains(document.activeElement)) document.activeElement.blur(); if (calm.matches) return node.remove();
  const ms = OUT[node.id || node.classList[0]] || 240; node.style.transition = `opacity ${ms}ms ease`; node.classList.add('leaving'); clearTimeout(node._bye); node._bye = setTimeout(() => node.remove(), ms + 30);
}
export function open(node, onKey) { stack++; root.append(node); keys.push(onKey); hush(true); let shut = false; return () => { if (shut) return; shut = true; stack--; keys.splice(keys.indexOf(onKey), 1); root.querySelectorAll('.under').forEach(leave); leave(node); if (!stack) hush(false); ui.closedAt = performance.now(); }; }
const isGo = e => ['Enter', ' ', 'e', 'E'].includes(e.key);

// ------------------------------------------------------------------ HUD
const hud = el('div'); hud.id = 'hud'; hud.hidden = true; let started = false;
hud.innerHTML = `<div id="when" class="box"><b></b><span></span><div id="en" title="Energy"><i></i></div></div><div id="bag" class="box"></div><div id="quest" class="box"></div><div id="toasts" aria-live="polite"></div><button id="prompt" class="box" hidden></button><div id="dock"></div>`;
const q = s => hud.querySelector(s); let lastBag = '', lastQ = '', lastP = '';
export function hudOn() { started = true; hud.hidden = false; hush(stack > 0); refresh(); }
let newsDay = 0, newsText = ''; // some mornings have more than one thing to say, so pick once a day
function news() { const k = S.day + '/' + !!S.flags.picnic; if (newsDay !== k) { newsDay = k; newsText = seasonNews(); } return newsText && newsText + ' '; }
export function refresh() {
  if (!started) return; const d = dateOf();
  q('#when b').textContent = d.label + (d.again ? '*' : ''); q('#when span').textContent = clock(); q('#en i').style.width = S.energy + '%'; q('#en i').style.background = S.energy < 25 ? '#fb694e' : '#5cb95e';
  const bag = [['shrimp', S.shrimp], ['twig', S.twig], ['card', S.card]]; const bs = bag.join();
  if (bs !== lastBag) { const old = lastBag.split(','); q('#bag').innerHTML = bag.map(([k, n], i) => `<span class="${+old[i * 2 + 1] < n ? 'bump' : ''}" title="${{ shrimp: 'Shrimp', twig: 'Twigs', card: 'Cardboard' }[k]}">${img(k)}${n}</span>`).join('') + (S.unlock.boxes ? `<span title="Cozy">${img('heart')}${cozy(S)}</span>` : ''); lastBag = bs; }
  const Q = QUESTS[S.q]; let h;
  if (cellarHud()) h = cellarHud();
  else if (S.flags.party === S.day) h = '<b>Merry Christmas!</b><p>Everyone is at the big tree. Catherine too. She has something behind her back.</p>';
  else if (isEve()) h = `<b>New Year’s Eve</b><p>${S.min >= 1440 ? 'It’s midnight. Send up some rockets!' : S.min < 1200 ? 'The rockets in the plaza are not to be lit before eight.' : 'Everyone’s in the plaza. Light the fuse!'}</p>`;
  else if (!Q && marketHud() && !S.used.mk && (S.min >= 1020 || !springGoal())) h = marketHud();
  else if (!Q && springGoal()) h = springGoal();
  else if (!Q) h = `<b>Free play</b><p>${news()}${S.cards.length} of ${Object.keys(CARDS).length} scrapbook pages. No deadlines. Nap wherever.</p>`;
  else if (!S.asked) h = '<b>New idea!</b><p>Go pitch it to Catherine at ShrimpWorks HQ.</p>';
  else { const n = Q.need(S), all = n.every(([, a, b]) => a >= b); h = `<b>${Q.title}</b>` + n.map(([l, a, b]) => `<div class="${a >= b ? 'done' : ''}"><span>${l}</span><span>${Math.min(a, b)}/${b}</span></div>`).join('') + `<p>${all ? 'Done! Report to Catherine at HQ.' : Q.tip}</p>`; }
  if (h !== lastQ) q('#quest').innerHTML = lastQ = h;
}
export const stopKey = label => ` &nbsp; <span data-stop>${ui.touch ? '× ' : '<kbd>Q</kbd>'}${label}</span>`;
export function prompt(text) { if (text === lastP) return; lastP = text; q('#prompt').hidden = !text; if (text) q('#prompt').innerHTML = (ui.touch ? img('paw') + ' ' : '<kbd>E</kbd>') + text; }
export function toast(text, ic, ms = 3600) { const t = el('div', 'toast box', (ic ? `<img class="ic" src="${ic.startsWith('src:') ? src(ic.slice(4)) : icon(ic)}" alt="">` : '') + `<span>${text}</span>`); q('#toasts').append(t); while (q('#toasts').children.length > (innerWidth < 600 ? 2 : 4)) q('#toasts').firstChild.remove(); setTimeout(() => { t.classList.add('bye'); setTimeout(() => t.remove(), 320); }, ms); }

// big letters in the middle of the sky
export function banner(text, ms = 900) { root.querySelector('.banner')?.remove(); const b = el('div', 'banner', text); b.setAttribute('role', 'status'); root.append(b); setTimeout(() => b.remove(), ms); }

// ------------------------------------------------------------------ talking
let talkEnd = 0, lastWho; // when the last line closed, and who said it
function talkBox(parent, who, text, opts) {
  return new Promise(res => {
    const old = root.querySelectorAll('.talk'), cont = old.length && performance.now() - talkEnd < 80; old.forEach(o => o.remove()); // a new line takes over the box that is already up
    const lead = parent._lead ?? (cont ? 0 : 190); parent._lead = 0;
    const pic = who ? face(who) : null; const b = el('div', 'talk box' + (pic ? '' : ' plain') + (cont ? who === lastWho ? ' cont' : ' cont swap' : ''), (pic ? `<img class="face" src="${pic}" alt="">` : '') + `<div><div class="who">${who ? nameOf(who) : ''}</div><div class="line" role="status"></div></div>`);
    const line = b.querySelector('.line'); let i = 0, done = false, over = false, iv; lastWho = who; parent.append(b);
    const finish = () => {
      if (done) return; done = true; clearTimeout(t0); clearInterval(iv); line.textContent = text;
      if (opts) { const o = el('div', 'opts'); opts.forEach((t, n) => { const x = el('button', '', t); x.onclick = e => { e.stopPropagation(); end(n); }; o.append(x); }); b.lastElementChild.append(o); o.firstChild.focus(); }
      else b.append(el('span', 'more', '▼'));
    };
    const t0 = setTimeout(() => iv = setInterval(() => { i++; line.textContent = text.slice(0, i); if (i % 3 === 1 && /\w/.test(text[i - 1] || '')) sfx('blip', who?.split('-')[0]); if (i >= text.length) finish(); }, 24), lead);
    const end = n => { if (over) return; over = true; talkEnd = performance.now(); sfx('ok'); res(n); };
    b.onclick = () => done ? !opts && end(0) : finish();
    parent._key = e => { // returns nothing: swallow
      if (e.repeat) return;
      if (!done) { if (isGo(e) || e.key === 'Escape') finish(); return; }
      if (opts) { const a = [...b.querySelectorAll('.opts button')], k = a.indexOf(document.activeElement); if (['ArrowDown', 'ArrowRight', 's', 'd'].includes(e.key)) a[(k + 1) % a.length].focus(); else if (['ArrowUp', 'ArrowLeft', 'w', 'a'].includes(e.key)) a[(k - 1 + a.length) % a.length].focus(); else if (isGo(e)) end(Math.max(0, k)); else if (e.key === 'Escape') end(opts.length - 1); else if (+e.key && a[e.key - 1]) end(e.key - 1); }
      else if (isGo(e) || e.key === 'Escape') end(0);
    };
  });
}
async function withLayer(cls, fn) { const l = el('div', cls); l.style.cssText += cls ? '' : 'position:absolute;inset:0'; const close = open(l, e => l._key?.(e)); try { return await fn(l); } finally { close(); } }
export const say = (who, lines) => withLayer('', async l => { for (const t of [].concat(lines)) await talkBox(l, who, t); });
export const choose = (who, text, opts) => withLayer('', l => talkBox(l, who, text, opts));
export async function scene(card, who, lines, opts) {
  const r = await withLayer('stage', async l => {
    const last = [...root.querySelectorAll('.stage.leaving')].at(-1); l._lead = 480; // straight from one scene to the next: keep the old one up while the new picture fades in over it
    if (last) { const same = last.dataset.card === card; clearTimeout(last._bye); last.classList.replace('leaving', 'under'); last.style.transition = ''; last._bye = setTimeout(() => last.remove(), 560); l.classList.add(same ? 'same' : 'next'); l._lead = same ? 0 : 280; }
    l.dataset.card = card; l.append(Object.assign(el('img', 'pic'), { src: src(`cards/${card}.png`), alt: CARDS[card][0] }));
    let v; const L = [].concat(lines); for (let i = 0; i < L.length; i++) v = await talkBox(l, who, L[i], i === L.length - 1 ? opts : null); return v;
  });
  addCard(card); return r;
}
export function addCard(id) {
  if (S.cards.includes(id)) return false; S.cards.push(id); toast(`Scrapbook: ${CARDS[id][0]}`, `src:cards/${id}.png`, 4200); sfx('get');
  if (S.cards.length === Object.keys(CARDS).length - 1 && !S.cards.includes('shwimp')) setTimeout(() => { addCard('shwimp'); toast('Scrapbook complete. Shwimp is unbearable about it.', 'hat_crown', 7000); }, 1500);
  return true;
}
export const dayCard = (title, lines, cls = '') => new Promise(res => {
  const d = el('div', 'day ' + cls, `<h2>${title}</h2>${lines.map(l => `<p>${l}</p>`).join('')}<p class="tap">${ui.touch ? 'Tap' : 'Press E'} to go on</p>`); const born = performance.now();
  const go = () => { if (performance.now() - born < 500) return; close(); res(); }; const close = open(d, e => { if (isGo(e) && !e.repeat) go(); }); d.onclick = go;
});

// ------------------------------------------------------------------ notebook
const TABS = [['build', 'Build'], ['cats', 'Cats'], ['book', 'Scrapbook'], ['hats', 'Hats'], ['help', 'Help']];
export function notebook(tab = 'build') {
  sfx('open'); const v = el('div', 'veil'), p = el('div', 'panel box'); v.append(p);
  const close = open(v, e => { if (e.target.tagName === 'SELECT' || e.target.type === 'range') return e.key === 'Escape' ? shut() : false; if (['escape', 'q', 'b', 'c', 'j', 'h'].includes(e.key.toLowerCase())) return shut(); if (e.key === 'Tab' || isGo(e) || e.key.startsWith('Arrow')) return false; });
  const shut = () => { sfx('close'); close(); }; v.onclick = e => { if (e.target === v) shut(); };
  const draw = () => {
    p.innerHTML = `<div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}<button class="x" aria-label="Close">✕</button></div><div class="body"></div>`;
    p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; sfx('key'); draw(); }); p.querySelector('.x').onclick = shut; const b = p.querySelector('.body');
    if (tab === 'build') {
      const den = hooks.den(), list = (den ? FURN : BUILD).filter(i => i.rare ? S.own[i.id] > 0 : den || S.unlock[i.need]);
      b.innerHTML = `<h2>${den ? 'Furnish the castle' : 'Build'}</h2>` + (!den && S.flags.castle ? '<p>Castle furniture is in here too, once you’re inside the castle.</p>' : '') + (list.length ? '' : '<p>Nothing yet. Catherine has to approve your ideas first.</p>') + `<div class="grid">${list.map(i => `<button class="item" data-b="${i.id}" ${has(i) ? '' : 'disabled'}><img src="${icon(i.icon)}" alt=""><span>${i.name}</span><small>${i.text}</small><span class="cost">${Object.entries(i.cost).map(([k, n]) => `<span class="${S[k] < n ? 'lack' : ''}">${img(k)} ${n}</span>`).join('')}${i.rare ? `<span>You own ${S.own[i.id]}</span>` : ''}${i.cozy ? `<span>${img('heart')} +${i.cozy}</span>` : ''}</span></button>`).join('')}${list.length ? `<button class="item" data-b="knock"><img src="${icon('shwimp_s1')}" alt=""><span>Knock it over</span><small>Removes something you built. Half refund, full satisfaction.</small></button>` : ''}</div>`;
      b.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { shut(); hooks.build(x.dataset.b); });
    } else if (tab === 'cats') {
      const ids = Object.keys(S.cats).filter(k => S.cats[k].in), boxes = S.objs.filter(o => o.t === 'box').length, open = S.flags.party === S.day ? {} : openFavors(), fl = k => favorLine(k, open);
      b.innerHTML = `<h2>${ids.length} ${ids.length === 1 ? 'cat' : 'cats'}, ${boxes} ${boxes === 1 ? 'box' : 'boxes'}, ${cozy(S)} cozy</h2><p>${ids.length ? 'Each cat eats one shrimp at dawn. A cat in the job they like works faster, and so does a cat in a nicer box.' : 'No residents yet. Build a box home and keep the valley cozy.'}</p>` + ids.map(k => { const c = S.cats[k], n = Math.floor(c.h / 4); return `<div class="cat"><img src="${face(k)}" alt=""><div>${CATS[k].name} <span class="hs">${[0, 1, 2, 3, 4].map(i => img(i < n ? 'heart' : 'heart0', '')).join('')}</span><small>${CATS[k].tag}${homeLevel(k) > 1 ? ` Lives in a ${HOMES[homeLevel(k)].name}.` : ''}${c.hungry ? ' <span class="lack">Hungry today.</span>' : ''}</small>${fl(k) ? `<small class="fav">${fl(k)}</small>` : ''}${homeLine(k) ? `<small class="home">${homeLine(k)}</small>` : ''}</div><select data-c="${k}" aria-label="Job for ${CATS[k].name}">${Object.entries(JOBS).map(([j, o]) => `<option value="${j}" ${c.job === j ? 'selected' : ''}>${o.name}${CATS[k].likes === j ? ' ♥' : ''}</option>`).join('')}</select></div>`; }).join('');
      b.querySelectorAll('select').forEach(x => x.onchange = () => { S.cats[x.dataset.c].job = x.value; hooks.job(x.dataset.c); sfx('meow', x.dataset.c); });
    } else if (tab === 'book') {
      b.innerHTML = `<h2>Scrapbook, ${S.cards.length} of ${Object.keys(CARDS).length}</h2><div class="cards">${Object.entries(CARDS).map(([k, [t, , hint]]) => S.cards.includes(k) ? `<button data-k="${k}"><img src="${src(`cards/${k}.png`)}" alt="">${t}</button>` : `<div><i>?</i><small>${hint}</small></div>`).join('')}</div>`;
      b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => bigCard(x.dataset.k));
    } else if (tab === 'hats') {
      b.innerHTML = `<h2>Hats</h2><div class="grid">${Object.entries(HATS).map(([k, [n, how]]) => { const has = S.hats.includes(k); return `<button class="item ${S.hat === k ? 'on' : ''}" data-h="${k}" ${has ? '' : 'disabled'}><img src="${icon('hat_' + k)}" alt="" style="${has ? '' : 'filter:brightness(0)'}"><span>${has ? n : '???'}</span><small>${has ? (S.hat === k ? 'Wearing it' : 'Put it on') : how}</small></button>`; }).join('')}</div>`;
      b.querySelectorAll('[data-h]').forEach(x => x.onclick = () => { S.hat = S.hat === x.dataset.h ? null : x.dataset.h; sfx('get'); draw(); });
    } else {
      b.innerHTML = `<h2>How to be Shwimp</h2><p><kbd>WASD</kbd>or arrows walk. <kbd>Shift</kbd>zoomies. <kbd>E</kbd>paw at the nearest thing.</p><p><kbd>Z</kbd>nap anywhere: time flies and energy comes back. <kbd>B</kbd>build. <kbd>C</kbd>cats. <kbd>J</kbd>scrapbook. <kbd>H</kbd>hats.</p><p>Mouse or touch: tap the ground to walk, tap a thing to use it. Tap Shwimp to find out.</p><p>Sleep in your little house by the plaza to end the day. The game saves each morning, and whenever you finish something.</p>
      <div class="row"><span>Music</span><input type="range" id="vm" min="0" max="1" step=".05" value="${vol.music}" aria-label="Music volume"></div><div class="row"><span>Sounds</span><input type="range" id="vs" min="0" max="1" step=".05" value="${vol.sfx}" aria-label="Sound volume"></div>
      <div class="row"><button class="btn alt" id="sv">Save now</button><button class="btn alt" id="rs">Start over</button></div>`;
      b.querySelector('#vm').oninput = e => setVol('music', +e.target.value); b.querySelector('#vs').oninput = e => { setVol('sfx', +e.target.value); sfx('ok'); };
      b.querySelector('#sv').onclick = () => { shut(); toast(hooks.save() ? 'Saved. Shwimp put it in a box.' : 'This browser is blocking saves, so keep the tab open.', 'card'); };
      const rs = b.querySelector('#rs'); rs.onclick = () => { if (rs.dataset.sure) hooks.reset(); else { rs.dataset.sure = 1; rs.textContent = 'Erase everything? Tap again'; } };
    }
  };
  draw();
}
function bigCard(k) { const v = el('div', 'veil'), [t, c] = CARDS[k]; v.innerHTML = `<div class="big box"><img src="${src(`cards/${k}.webp`)}" alt=""><b>${t}</b><p>${c}</p></div>`; const close = open(v, e => { if (isGo(e) || e.key === 'Escape') close(); }); v.onclick = close; sfx('get'); }

// ------------------------------------------------------------------ night market
export const shop = ({ who, name, line, goods, buy }) => new Promise(res => {
  sfx('open'); const v = el('div', 'veil'), p = el('div', 'panel box shop'); v.append(p); let words = line;
  const shut = () => { sfx('close'); close(); res(); }, L = () => [...p.querySelectorAll('.item, .x')];
  const close = open(v, e => { const k = e.key.toLowerCase(), d = { arrowdown: 1, arrowright: 1, s: 1, d: 1, arrowup: -1, arrowleft: -1, w: -1, a: -1 }[k]; if (k === 'escape' || k === 'q') return shut(); if (d) { const a = L().filter(b => !b.disabled); return void a[(a.indexOf(document.activeElement) + d + a.length) % a.length].focus(); } if (k === 'e' && !e.repeat && document.activeElement !== document.body) return void document.activeElement.click(); if (e.key === 'Tab' || (isGo(e) && !e.repeat)) return false; });
  v.onclick = e => { if (e.target === v) shut(); };
  const draw = at => {
    const G = goods(); p.innerHTML = `<div class="tabs"><span class="tt">${name}</span><button class="x" aria-label="Close">✕</button></div><div class="body"><div class="hey"><img src="${face(who)}" alt=""><p role="status">${words}</p></div><p class="purse">You have ${[['shrimp', S.shrimp], ['twig', S.twig], ['card', S.card]].map(([k, n]) => `<span>${img(k)} ${n}</span>`).join('')}</p><div class="grid">${G.map((g, i) => `<button class="item" data-i="${i}" ${g.ok ? '' : 'disabled'}><img src="${icon(g.icon)}" alt=""><span>${g.name}</span><small>${g.text}</small><span class="cost">${g.got ? g.got : Object.entries(g.cost).map(([k, n]) => `<span class="${S[k] < n ? 'lack' : ''}">${img(k)} ${n}</span>`).join('')}<small>${g.note}</small></span></button>`).join('')}</div></div>`;
    p.querySelector('.x').onclick = shut; p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { words = buy(G[b.dataset.i]) || words; draw(b.dataset.i); }); const b = p.querySelector(`[data-i="${at}"]:not([disabled])`) || p.querySelector('.item:not([disabled])') || p.querySelector('.x'); b.focus({ preventScroll: true });
  };
  draw(0);
});

// ------------------------------------------------------------------ ShwimpOS
export function terminal() {
  const v = el('div', 'veil'), t = el('div', 'term box'); v.append(t); const all = S.keys.length === 5, fixed = S.flags.enter;
  t.innerHTML = `<pre role="log">ShwimpOS v0.9 lives\n${fixed ? 'Keyboard: complete. Suspiciously so.' : `Keyboard: ${5 - S.keys.length} of 5 keycaps missing. Spelling: ${'ENTER'.split('').map((c, i) => S.keys.includes(i) ? c : '_').join('')}`}${all && !fixed ? '\nAll keycaps found! Type repair.' : ''}\nWelcome, hooman. Type help for commands.</pre><form><span>~ $</span><input id="shwimpos" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Command" placeholder="try help"><button aria-label="Close terminal">✕</button></form>`;
  const log = t.querySelector('pre'), inp = t.querySelector('input'); const close = open(v, e => { if (e.key === 'Escape') return close(); if (e.target === inp && e.key.length === 1) sfx('key'); return false; });
  v.onclick = e => { if (e.target === v) close(); }; t.querySelector('button').onclick = e => { e.preventDefault(); close(); }; inp.focus();
  const R = {
    help: 'meow · whoami · cat · sudo pet · feed · pspsps · boop · stats · review · screensaver · crt · secrets · badge · clear · exit', meow: 'mrrrp?', whoami: 'Cynthia’s unpaid shrimp supplier.', cat: ' /\\_/\\\n( o.o )\n > ^ <', 'sudo pet': 'Permission granted. Exactly two pats.',
    stats: () => `${S.tot.fish} swatted · ${S.tot.harvest} harvested · ${S.tot.eaten} eaten by staff\n${residents(S)} residents · ${cozy(S)} cozy · ${S.tot.naps} naps · ${S.tot.boops} boops`,
    review: () => { addCard('code-review'); return REVIEWS[Math.random() * REVIEWS.length | 0]; }, clear: () => { log.textContent = ''; }, exit: () => close(),
    feed: () => { if (S.shrimp < 1) return 'No shrimp. This is a you problem.'; S.shrimp--; S.energy = 100; return 'Fed Shwimp a shrimp. Energy: full. Gratitude: none.'; },
    pspsps: () => { close(); hooks.pspsps(); }, boop: () => { close(); hooks.boop(); }, screensaver: () => { close(); bounce(); },
    crt: () => { pref.set('crt', document.body.classList.toggle('crt')); return 'Degaussing… thunk.'; },
    badge: () => S.flags.gremlin ? '★ Certified Gremlin ★\nCleared for unsupervised keyboard access.' : 'Badge locked. Try secrets.',
    secrets: 'I have keys but no locks. I have space but no room. Shwimp naps on me.\nType unlock followed by my name.',
    repair: () => { if (fixed) return 'Already repaired. Please stop hitting it.'; if (!all) return 'Not enough keycaps. They could be anywhere. She has range.'; close(); hooks.repair(); },
  };
  t.querySelector('form').onsubmit = e => {
    e.preventDefault(); const c = inp.value.trim().toLowerCase(); inp.value = ''; if (!c) return; let r;
    if (/^unlock\b/.test(c)) { if (/^unlock\s+(a |the )?keyboard$/.test(c)) { r = S.flags.gremlin ? 'You’re already certified. It’s on your permanent record.' : 'ACCESS GRANTED\nCertified Gremlin! Your first assignment is to guard the Enter key.'; if (!S.flags.gremlin) { S.flags.gremlin = 1; addCard('hacker'); hooks.rain(40); } } else r = 'Nope. Have a look under her paws. Try unlock again.'; }
    else r = c in R ? (typeof R[c] === 'function' ? R[c]() : R[c]) : 'Command knocked off desk. Try help.';
    if (r) log.textContent += `\n~ $ ${c}\n${r}`; log.scrollTop = 1e6;
  };
}
function bounce() {
  const v = el('div', 'bounce', `<img src="${src('cards/face-shwimp.png')}" alt="Shwimp, bouncing">`), i = v.firstChild; let x = 40, y = 40, vx = 150, vy = 130, last = performance.now(), hue = 0, hits = 0, on = true;
  const close = open(v, () => { on = false; close(); }); v.onclick = () => { on = false; close(); };
  const f = now => { if (!on) return; const d = Math.min(.05, (now - last) / 1000); last = now; const W = v.clientWidth - i.clientWidth, H = v.clientHeight - i.clientHeight; x += vx * d; y += vy * d; const a = x < 0 || x > W, b = y < 0 || y > H; hits++;
    if (a) { vx = -vx; x = Math.max(0, Math.min(W, x)); } if (b) { vy = -vy; y = Math.max(0, Math.min(H, y)); } if (a || b) { hue += 70; i.style.filter = `hue-rotate(${hue}deg)`; }
    const near = 14; if ((a && (y < near || y > H - near)) || (b && (x < near || x > W - near))) { on = false; close(); hooks.rain(60); toast('CORNER HIT! Who put the shrimp in charge?!', 'gshrimp', 6000); S.shrimp += 5; sfx('gold'); return; }
    i.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(f); }; requestAnimationFrame(f);
}

// ------------------------------------------------------------------ title
export const title = saved => new Promise(res => {
  const t = el('div', '', `<img class="cat0" src="${src('cards/title-cat.webp')}" alt="Shwimp, plotting"><h1><img class="logo" src="${src('cards/logo.png')}" alt="Shwimp Valley"></h1><p>A ShrimpWorks holiday production</p><div class="go"></div>`); t.id = 'title';
  const lg = t.querySelector('.logo'), size = () => { const d = devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min(innerWidth * .94 / 200, innerHeight * .4 / 80) * d) / d); lg.style.width = 200 * k + 'px'; const c = t.querySelector('.cat0').style; c.maxHeight = 72 * k + 'px'; c.marginBottom = -9 * k + 'px'; }; size(); addEventListener('resize', size); // whole screen pixels per logo pixel
  const g = t.querySelector('.go');
  const pick = v => { sfx('ok'); removeEventListener('resize', size); close(); res(v); }; const add = (n, v, c) => { const b = el('button', 'btn ' + (c || ''), n); b.onclick = () => pick(v); g.append(b); return b; };
  if (saved) add('Continue', 'load'); add(saved ? 'New game' : 'Start', 'new', saved ? 'alt' : ''); const close = open(t, e => e.key === 'Enter' && document.activeElement.className.includes('btn') ? false : e.key === 'Enter' ? pick(saved ? 'load' : 'new') : false); g.firstChild.focus({ preventScroll: true });
});
export function init(image, fr, asset, h) {
  sheet = image; frames = fr; src = asset; hooks = h; root.append(hud);
  const d = q('#dock'); for (const [k, f, key, n] of [['nap', 'zzz', 'Z', 'Nap'], ['build', 'box', 'B', 'Build'], ['cats', 'biscuit_sit', 'C', 'Cats'], ['book', 'heart', 'J', 'Scrapbook'], ['help', 'ask', '?', 'Help']]) { const b = el('button', 'btn alt', `<img src="${icon(f)}" alt="">${ui.touch ? '' : `<small>${key}</small>`}`); b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { b.blur(); k === 'nap' ? hooks.nap() : notebook(k); }; d.append(b); }
  q('#prompt').onclick = e => e.target.closest('[data-stop]') ? hooks.stop() : hooks.act(); if (pref.get('crt', false)) document.body.classList.add('crt');
}
