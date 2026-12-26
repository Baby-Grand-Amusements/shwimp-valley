// Favors: every stray asks for two, one after the other. The first earns a present, the second a snapshot for the scrapbook.
// A favor finishes in one of four ways:
//   ev:   count something happening ('bull', 'chat', 'knock', ...), `goal` times. `kind` narrows it, `each` wants different ones.
//   give: hand over supplies
//   item: find something lying around (`from`: only visible after that minute of the day)
//   near: spend `goal` seconds close to the cat, 'sit' still, 'sit' after `from`, or 'nap'
import { S, save, can, spend } from './state.js';
import { CATS, CAT_ORDER } from './data.js';
import { ui, say, choose, scene as cut, toast } from './ui.js';
import * as UI from './ui.js';
import { sfx } from './audio.js';

const T = 16, at = (x, y) => ({ x: x * T + 8, y: y * T + 8 });
export const FAVORS = {
  biscuit: [
    { ask: ['Today was my turn with the brain cell.', 'I put it down for ONE second. It’s small and it sparkles.', 'I was by the pond sign. Can you look? I’d look, but, you know.'], doing: 'Find the brain cell by the pond sign', item: at(38, 25), goal: 1, found: 'Found the brain cell. It’s warm. It’s humming.',
      done: ['You found it! Hang on, I’m putting it in.', 'Oh. OH. The moon is falling and missing. That’s what orbiting IS.', '…it’s gone. Do you want to look at a stick?'], gift: ['shrimp', 4] },
    { ask: ['I want to catch shrimp like you do. With the good whap.', 'Do three perfect whaps and I’ll watch! I’ll try to remember them!'], doing: 'Swat 3 shrimp dead centre', ev: 'bull', goal: 3,
      done: ['I saw all of them! I remember two!', 'Watch this. I’m gonna do it. I’m gonna—', 'I got one! It’s a leaf! I’m so proud!'] }],
  mochi: [
    { ask: ['Would you… sit with me?', 'Not to talk. Just to sit. For a bit.'], doing: 'Sit still beside Susan for a while', near: 'sit', goal: 8, pose: 'sit', puff: 'heart',
      done: ['…', 'That was the best conversation I’ve had all year.'], gift: ['card', 5] },
    { ask: ['I’d like to say good morning to people. It’s a lot of people.', 'Could you do it for me? Three of them. Anyone.', 'Don’t say it was me. …You can say it was me.'], doing: 'Say hello to 3 others for Susan', ev: 'chat', each: true, goal: 3,
      done: ['They said it back? All of them?', 'Someone waved at me just now. I waved. I think I waved.', '…could we remember this one, please?'] }],
  pickles: [
    { ask: ['Take this. Don’t look at it. It’s a sock.', 'Put it in the feast barrel, in the office. Catherine will know what it means.', 'If anyone asks, you found it.'], doing: 'Put the sock in the feast barrel at HQ', ev: 'barrel', goal: 1,
      done: ['And? Did she see it? She frowned? How MUCH did she frown?', 'Excellent. Phase one complete.', 'There’s no phase two. She doesn’t know that.'], gift: ['twig', 6] },
    { ask: ['I’m running a study on gravity.', 'Knock over three things you built. Candy canes are cheap. I’m not a monster.', 'I’ll hold the clipboard.'], doing: 'Knock over 3 things you built (B, Knock it over)', ev: 'knock', goal: 3,
      done: ['Three for three. Gravity is real, and it’s on our side.', 'Hold still. This is going on the wall.', 'The wall is next.'] }],
  beans: [
    { ask: ['I’m conducting a survey on the boop.', 'Five boops, to your own nose. Tap yourself, or click, as the literature prefers.', 'I’ll be over here, taking notes and not judging.'], doing: 'Click or tap Shwimp for 5 boops', ev: 'boop', goal: 5,
      done: ['Fascinating. All five were cute. Exactly equally cute.', 'I’ll need a bigger sample. I’ll need everyone.'], gift: ['shrimp', 5] },
    { ask: ['My thesis: “Trees. Why Are They Like That.”', 'I need samples. Scratch six trees, and do show your working.'], doing: 'Scratch 6 trees for science', ev: 'tree', goal: 6,
      done: ['Six samples. All of them tree. Remarkable consistency.', 'I’m naming you co-author. In a small font, but a warm one.', 'The journal requires a photograph. Look learned.'] }],
  waffles: [
    { ask: ['THERE IS A CAPYBARA IN THE HOT SPRING AND I HAVE NOT SAID HELLO.', 'IT IS VERY CALM OVER THERE. I AM NOT. YOU SEE THE PROBLEM.', 'CAN YOU TELL IT HELLO FOR ME.'], doing: 'Tell the capybara Barbara says hello', ev: 'capy', goal: 1,
      done: ['IT SAID HELLO BACK? QUIETLY?', 'that’s the nicest thing nobody ever yelled at me.'], gift: ['twig', 6] },
    { ask: ['I’M GIVING A CONCERT TONIGHT. AFTER SIX.', 'IT’S ONE SONG. IT’S ONE NOTE.', 'PLEASE COME AND STAND NEAR ME.'], doing: 'Stand by Barbara after 6 pm for the concert', near: 'sit', from: 1080, goal: 8, pose: 'purr', puff: 'note',
      done: ['YOU STAYED FOR THE WHOLE THING.', 'THE REVIEWS ARE IN. THEY SAY “LOUD.”', 'I’M FRAMING IT.'] }],
  void: [
    { ask: ['I dropped a star. It’s small. It’s mine.', 'It fell in the Whispering Woods, northeast. It only shows after dark.', 'I would go, but I’m busy being the dark.'], doing: 'Find the star in the northeast woods after 6 pm', item: at(52, 8), from: 1080, goal: 1, found: 'Found a star. It’s lighter than you’d think.',
      done: ['Ah. Still warm.', 'I’ll put it back before anyone counts them.'], gift: ['shrimp', 6] },
    { ask: ['I’ve held this nap alone for nine lives.', 'Lie down beside me. We’ll hold it together.'], doing: 'Nap right next to Vincent (Z)', near: 'nap', goal: 4, pose: 'z', puff: 'zzz',
      done: ['You drooled on the darkness. The darkness is fine with it.', 'We should be seen like this. Once.'] }],
  reginald: [
    { ask: ['I’m a knight without a sword. My stick has left me.', 'Bring me eight twigs, that I may choose my blade.'], doing: 'Bring Sir Reginald 8 twigs', give: { twig: 8 }, hand: 'Are those the candidates?',
      done: ['This one sings. This one smells of pine. This one is a carrot.', 'I shall take the carrot. It knew me.'], gift: ['card', 8] },
    { ask: ['A realm needs walls. Build me three pieces of fence.', 'Anywhere will do. Evil need only be able to see them.'], doing: 'Build 3 pieces of fence', ev: 'build', kind: 'fence', goal: 3,
      done: ['Magnificent. The realm is now safe from the left.', 'A portrait, then! To mark the siege that didn’t happen!'] }],
  nugget: [
    { ask: ['I need a friend my size! Can you build a snow cat?', 'I’m gonna teach him everything I know! It’ll take one minute!'], doing: 'Build a snow cat for Doug', ev: 'build', kind: 'snowcat', goal: 1,
      done: ['His name is Gary! He’s the strong silent type!', 'He already knows how to sit! He’s a GENIUS!'], gift: ['shrimp', 5] },
    { ask: ['I figured it out! I’m gonna be a truck NOW! Not when I’m big!', 'I need ten cardboard for the truck part. I’ll do the noises.'], doing: 'Bring Doug 10 cardboard', give: { card: 10 }, hand: 'Is that my TRUCK?',
      done: ['VROOM! Beep beep!', 'I’m eleven weeks old and I have a LICENSE!', 'Take my picture! Take it while I’m going fast!'] }],
};
const TOTAL = 2, name = id => CATS[id].name;
const rec = id => S.favors[id] ??= { n: 0, on: false, c: 0, day: 0, who: [] };
const now = id => FAVORS[id][rec(id).n];
const ready = id => { const d = now(id); return d.give ? can(d.give) : rec(id).c >= d.goal; };

// up to three favors at a time, the ones you accepted first: id -> 'on' | 'ready' | 'new'
export function openFavors() {
  const all = CAT_ORDER.filter(id => S.cats[id]?.in && rec(id).n < TOTAL), on = all.filter(id => rec(id).on), fresh = all.filter(id => !rec(id).on && S.day >= rec(id).day);
  return Object.fromEntries([...on, ...fresh].slice(0, Math.max(3, on.length)).map(id => [id, rec(id).on ? (ready(id) ? 'ready' : 'on') : 'new']));
}
export const favorsDone = () => Object.values(S.favors).reduce((a, f) => a + f.n, 0);
export function favorLine(id, open) {
  const st = open[id], d = st && now(id); if (!st) return ''; if (st === 'new') return 'Has a favor to ask you.'; if (st === 'ready' && !d.give) return `Favor done! Go tell ${name(id)}.`;
  const [k, n] = d.give ? Object.entries(d.give)[0] : [0, d.goal]; return d.doing + (d.near || n === 1 ? '.' : ` (${Math.min(n, k ? S[k] : rec(id).c)} of ${n}).`);
}

// mixed into the Valley scene
export const favorMethods = {
  // something happened in the world: does it count towards a favor? Returns true if it did.
  fav(ev, kind) {
    let hit = false; if (S.flags.party === S.day) return hit;
    for (const id in S.favors) {
      const f = S.favors[id]; if (!f.on) continue; const d = now(id); if (d.ev !== ev || f.c >= d.goal || (d.kind && d.kind !== kind) || kind === id) continue;
      if (d.each) { if (f.who.includes(kind)) continue; f.who.push(kind); } f.c++; hit = true; this.favStep(id);
    }
    return hit;
  },
  favStep(id) {
    const f = rec(id), d = now(id); if (f.c >= d.goal) { sfx('gold'); toast(`${d.found || 'That’s everything!'} Go tell ${name(id)}.`, id + '_sit', 6000); save(); } else toast(`${name(id)}’s favor: ${f.c} of ${d.goal}`, id + '_sit', 2500);
  },
  drawFavItems() {
    for (const id in S.favors) { const f = S.favors[id], d = f.on && now(id); if (!d?.item || f.c) continue;
      const im = this.add.image(d.item.x, d.item.y, 'a', 'spark').setScale(2).setTint(0xffc83a).setDepth(80001), sh = this.add.ellipse(d.item.x, d.item.y + 7, 11, 4, 0x46608c, .35).setDepth(-700); im.once('destroy', () => sh.destroy());
      this.itemSprites.push({ fav: id, d: d.item, im, sh }); this.favGlow(this.itemSprites.at(-1), 0); }
  },
  favGlow(i, time) { const v = S.min >= (now(i.fav)?.from || 0); i.im.setVisible(v).setAngle(Math.floor(time / 260) % 2 * 45); i.im.y = i.d.y - 2 + Math.sin(time / 260) * 2; i.sh.setVisible(v); },
  favPick(i) { rec(i.fav).c = 1; this.poof(i.d.x, i.d.y); this.favStep(i.fav); },
  favTick(dt, time) {
    if ((this.favT = (this.favT || 0) - dt) < 0) { this.favT = .3; this.favOpen = S.flags.party === S.day ? {} : openFavors(); } const p = this.p;
    for (const i of this.itemSprites) if (i.fav) this.favGlow(i, time);
    for (const id in this.favOpen) {
      const f = rec(id), d = f.on && now(id), c = this.catsOn[id]; if (!d?.near || f.c >= d.goal || !c || c.visitor || p.room || S.min < (d.from || 0) || Math.hypot(c.x - p.x, c.y - p.y) > 36) continue;
      if (!c.inBox) c.task = { path: [], wait: 1.5, pose: d.pose }; if (d.near === 'nap' ? !this.nap : p.moving || this.nap) continue; // the cat waits for you to settle
      const was = Math.floor(f.c / 1.4); f.c = Math.min(d.goal, f.c + dt); if (Math.floor(f.c / 1.4) !== was) this.emote({ x: c.x - 6, y: c.y }, d.puff); if (f.c >= d.goal) this.favStep(id);
    }
  },
  favMark(c) {
    const st = !c.visitor && !c.inBox && this.favOpen?.[c.id], f = st === 'new' ? 'ask' : st === 'ready' ? 'bang' : null; if (!f) return c.fm?.setVisible(false);
    (c.fm ??= this.add.image(0, 0, 'a', f).setDepth(60900)).setVisible(true).setFrame(f).setPosition(c.x + (c.ox || 0), c.y + (c.oy || 0) - 26 + Math.sin(c.t * 4) * 1.5);
  },
  // talking to a cat with something to ask or to thank you for. Returns true if that was the conversation.
  async favTalk(c) {
    const id = c.id, st = openFavors()[id], f = rec(id), d = FAVORS[id][f.n], s = S.cats[id];
    if (st === 'new') {
      await say(id, d.ask.slice(0, -1)); if (await choose(id, d.ask.at(-1), ['I’m on it', 'Maybe later'])) return true;
      f.on = true; f.c = 0; f.who = []; this.favT = 0; if (d.item) this.drawItems(); sfx('ok'); toast(d.doing + '. It’s noted under Cats (C).', id + '_sit', 6500); save(); return true;
    }
    if (st !== 'ready') return false;
    if (d.give) { const [k, n] = Object.entries(d.give)[0]; if (await choose(id, d.hand, [`Hand over ${n} ${{ twig: 'twigs', card: 'cardboard' }[k]}`, 'Not yet'])) return true; spend(d.give); UI.refresh(); }
    f.on = false; f.n++; f.c = 0; f.who = []; f.day = S.day + 2; this.favT = 0; s.h = Math.min(20, s.h + 4); sfx('win');
    if (d.gift) { await say(id, d.done); this.gain(d.gift[0], d.gift[1], c.x, c.y - 6); } else await cut('snap-' + id, id, d.done);
    this.emote(c, 'heart'); this.cheer(1.5); UI.refresh(); save(); if (favorsDone() === CAT_ORDER.length * TOTAL && !S.cards.includes('snap-family')) await this.familyPhoto(); return true;
  },
  async familyPhoto() {
    await say('nugget', ['Everybody squish in! EVERYBODY! I made a sign!']); await say('catherine', ['I have a two o’clock.', '…It’s cancelled. I’m the two o’clock.']);
    await cut('snap-family', 'shwimp', ['Eight strays, one CEO and me.', 'We built all this out of boxes. Don’t tell anyone I cried. I sneezed.']); this.rain(60); sfx('win'); save();
  },
};
