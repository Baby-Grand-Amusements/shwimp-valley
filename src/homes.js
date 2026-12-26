// Box upgrades: happy strays ask for a nicer box, Shwimp builds it, and it earns its keep.
import { S, can, spend, save } from './state.js';
import { CATS, HOMES } from './data.js';
import { sfx } from './audio.js';
import { toast, say, choose, addCard } from './ui.js';
import * as UI from './ui.js';

const T = 16, key = (x, y) => x + ',' + y;
const WORDS = {
  biscuit: { 2: ['My box is SO good. But I had a thought. I know! Me!', 'What if there was a window, so the box could see me?'], 3: ['I went to go upstairs and there wasn’t one.', 'I stood there for a while. Could there be one?'],
    d2: 'I waved at the window and someone waved back! It was me!', d3: 'TWO floors! I can be up AND down! Not at once. I tried.' },
  mochi: { 2: ['…my box is very nice.', 'If it had a small window, I could wave without going outside.'], 3: ['…could it be a little taller?', 'I’d like somewhere quiet to be, above the first quiet place.'],
    d2: '…I waved at you this morning. You didn’t see. That’s okay. I’ll wave again.', d3: '…it has an upstairs. I’m going to go and be up there. Thank you.' },
  pickles: { 2: ['I need a window. For looking out of. At whose stuff is where.', 'Normal reasons.'], 3: ['I’ve run out of room for my things. Some of them are even mine.', 'Build up. I’ll find you the tape. Don’t ask where.'],
    d2: 'Perfect sight lines. I mean, lovely light.', d3: 'A chimney! Do you know what fits in a chimney? You will.' },
  beans: { 2: ['I am writing a paper on windows and have no primary source.', 'You see my difficulty.'], 3: ['A scholar requires a study. A study requires a second storey.', 'The logic is airtight. The box is not, which is my third point.'],
    d2: 'I have observed the outdoors from the indoors. Groundbreaking.', d3: 'My study! I shall push things off a much higher shelf. For science.' },
  waffles: { 2: ['MY BOX NEEDS A WINDOW.', 'SO THE SOUND CAN GET OUT.'], 3: ['I HAVE BEEN TOLD TO TAKE IT UPSTAIRS.', 'THERE IS NO UPSTAIRS. PLEASE ADVISE.'],
    d2: 'I OPENED THE WINDOW AND SAID GOOD MORNING. THE POND SAID IT TOO.', d3: 'A CHIMNEY. IT IS A MEGAPHONE FOR HOUSES.' },
  void: { 2: ['I would like a window. The night should be able to check on me.'], 3: ['I have slept at the bottom of the dark. I am curious about the top.', 'Also there is a draught.'],
    d2: 'I looked out. Something looked in. We nodded.', d3: 'Smoke rises from my home. The village will talk. Good.' },
  reginald: { 2: ['A knight’s quarters ought to fly a banner.', 'At present it flies nothing. It merely sits.'], 3: ['Every Pemberton is born in a tower.', 'It was a laundry basket on a washing machine. But it was high up.'],
    d2: 'Behold, my colours! Red! I had not chosen a colour. Red is correct.', d3: 'A keep! With a hearth! I shall defend it lying down.' },
  nugget: { 2: ['My box should have a flag! Trucks have flags!', 'Some trucks! The best trucks!'], 3: ['I’m almost TWELVE weeks old. I need my own floor.', 'I already told everyone there’s a party upstairs.'],
    d2: 'A FLAG! Now it’s a truck that’s parked!', d3: 'I have an UPSTAIRS! I’m gonna fall down it SO many times!' },
};
const bits = cost => Object.entries(cost).map(([k, n]) => `${n} ${{ shrimp: 'shrimp', twig: 'twigs', card: 'cardboard' }[k]}`).join(', ').replace(/, ([^,]*)$/, ' and $1');
export const levelOf = o => o?.lv || 1;
const boxOf = id => S.cats[id]?.box && S.objs.find(o => o.t === 'box' && key(o.x, o.y) === S.cats[id].box);
export const homeLevel = id => levelOf(boxOf(id) || null);
export const ownerOf = o => Object.keys(S.cats).find(id => S.cats[id].in && S.cats[id].box === key(o.x, o.y));
// the level this cat is happy enough to ask for, if any
export function wants(id) { const c = S.cats[id], b = c?.in && boxOf(id), n = b ? levelOf(b) + 1 : 0; return HOMES[n] && c.h >= HOMES[n].hearts * 4 ? n : 0; }
export const homeLine = id => { const n = wants(id); return n ? `Would love a ${HOMES[n].name} (${bits(HOMES[n].cost)}).` : ''; };
export const boxLabel = o => { const id = ownerOf(o); return id ? `${wants(id) ? 'Upgrade' : 'Look at'} ${CATS[id].name}’s box` : 'Look at box'; };
export const homeRefund = o => { const r = {}; for (let n = 2; n <= levelOf(o); n++) for (const [k, v] of Object.entries(HOMES[n].cost)) r[k] = (r[k] || 0) + Math.floor(v / 2); return r; };

// mixed into the Valley scene
export const homeMethods = {
  // The upstairs sits behind a sleeping cat and the front wall sits before them, so bigger boxes are two sprites.
  dressBox(e) { const n = levelOf(e.o); if (n < 2) return; e.im.setDepth(e.im.depth - 2); e.front = this.add.image(e.im.x, e.im.y, 'a', this.fr(`box${n}f`)).setOrigin(.5, 1).setDepth(e.im.depth + 2); },
  async useBox(o) {
    const id = ownerOf(o); this.face(o.x * T + 8, o.y * T + 8); if (!id) return say('shwimp', ['An empty box. If it fits, someone sits.', 'They’ll come. They always come.']);
    const lv = levelOf(o), next = HOMES[lv + 1], who = CATS[id].name; if (!next) return say('shwimp', [`${who}’s deluxe box. It has a chimney. Mine doesn’t have a chimney.`]);
    if (!wants(id)) return say('shwimp', [`${who}’s ${HOMES[lv].name}. ${who} is still settling in.`, `At ${next.hearts} hearts they’ll want something nicer.`]);
    if (!can(next.cost)) return say('shwimp', [`A ${next.name} for ${who} takes ${bits(next.cost)}.`, 'I have less than that. I checked my pockets. I don’t have pockets.']);
    if (await choose('shwimp', `Turn this into a ${next.name} for ${bits(next.cost)}? ${next.perk}`, ['Build it', 'Not yet'])) return;
    spend(next.cost); UI.refresh(); this.pose('scratch', .7, () => this.growBox(o, id)); sfx('scratch'); this.poof(o.x * T + 8, o.y * T + 10);
  },
  async growBox(o, id) {
    o.lv = levelOf(o) + 1; const lv = o.lv, e = this.redrawObj(o), all = [e.im, e.front]; sfx('win'); this.poof(e.im.x, e.im.y - 12); this.poof(e.im.x, e.im.y - 4); for (const im of all) im.setScale(1.15, .6); this.tweens.add({ targets: all, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.out' });
    const s = S.cats[id], c = this.catsOn[id]; s.h = Math.min(20, s.h + 2); s.asked = lv; if (c) this.emote(c, 'heart'); UI.refresh(); save(); await say(id, [WORDS[id]['d' + lv]]); this.cheer(1.5);
    if (lv === 3) { addCard('snap-home'); const homes = S.objs.filter(b => levelOf(b) === 3).length; if (homes === Object.keys(CATS).length) { this.rain(50); toast('Every stray has a deluxe box. Catherine asked, very casually, what a chimney costs.', 'src:cards/face-catherine.png', 9000); } }
  },
  // the resident brings it up once per size. Returns true if that was the conversation.
  async homeTalk(c) { const n = wants(c.id), s = S.cats[c.id]; if (!n || (s.asked || 1) >= n) return false; s.asked = n; await say(c.id, WORDS[c.id][n]); toast(`${CATS[c.id].name} would love a ${HOMES[n].name}. Visit their box with ${bits(HOMES[n].cost)}.`, 'box' + n, 7000); save(); return true; },
  // a little cardboard bobs over a box you could improve right now
  boxNeed(o) { const id = levelOf(o) < 3 && ownerOf(o), n = id && wants(id); return n && can(HOMES[n].cost) ? 'card' : null; },
};
