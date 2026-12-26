// A tiny chiptune band. Carols are traditional; the daytime tune is new.
import { pref } from './state.js';
let ac, master, musicBus, sfxBus, wave, noiseBuf;
export const vol = { music: pref.get('music', .55), sfx: pref.get('sfx', .8) };
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
const CH = { C: ['C', 'E', 'G'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], Am: ['A', 'C', 'E'], Dm: ['D', 'F', 'A'], Em: ['E', 'G', 'B'], D: ['D', 'F#', 'A'], E: ['E', 'G#', 'B'] };

const SONGS = {
  title: { bpm: 132, bar: 3, pick: 1, lead: 'bell', chords: 'C F D G E Am G C C G D G C C G C',
    mel: 'G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2 G4 C5 C5 C5 B4:2 B4 C5 B4 A4 G4:2 D5 E5 D5 C5 G5 G4 G4:.5 G4:.5 A4 D5 B4 C5:2' },
  day: { bpm: 92, bar: 4, lead: 'soft', hat: 1, chords: 'C G Am G C Em F C F C Dm C F G G C',
    mel: 'E5 G5:.5 A5:.5 G5 E5 D5:.5 E5:.5 D5 B4 G4 A4 C5:.5 D5:.5 E5 C5 D5:3 r E5 G5:.5 A5:.5 C6 A5 G5 E5:.5 D5:.5 E5:2 F5 E5:.5 D5:.5 C5 A4 C5:3 r A5:1.5 G5:.5 F5 A5 G5:1.5 F5:.5 E5 G5 F5 E5:.5 D5:.5 C5 D5 E5:2 G4:2 A4:.5 C5:.5 F5 E5 C5 B4:.5 D5:.5 G5 F5 D5 E5 D5:.5 C5:.5 D5 B4 C5:3 r' },
  night: { bpm: 84, bar: 3, lead: 'bell', chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    mel: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:6' },
  office: { bpm: 104, bar: 4, lead: 'soft', chords: 'C C G C C C G C G C G G C C F C',
    mel: 'G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2' },
  party: { bpm: 176, bar: 4, lead: 'pulse', hat: 1, chords: 'C C C F F G G C C C C F F G G C C C C C F C G G C C C C F C G C',
    mel: 'G4 E5 D5 C5 G4:3 G4:.5 G4:.5 G4 E5 D5 C5 A4:4 A4 F5 E5 D5 B4:4 G5 G5 F5 D5 E5:4 G4 E5 D5 C5 G4:4 G4 E5 D5 C5 A4:4 A4 F5 E5 D5 G5 G5 G5 G5 A5 G5 F5 D5 C5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4' },
  spring: { bpm: 112, bar: 4, pick: 1, lead: 'soft', hat: 1, chords: 'C C C C F G C G C C F G C F G C',
    mel: 'C5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 E5 F5:.5 G5:.5 F5 E5 D5:2 B4 G4 C5 E5 E5 D5:.5 C5:.5 D5:3 C5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 A5 G5:.5 F5:.5 G5 E5 D5:2 B4 G4 E5 F5:.5 G5:.5 F5:.5 E5:.5 D5 A4 C5:.5 D5:.5 E5 F5 E5 D5:.5 C5:.5 D5 B4 C5:3' },
  market: { bpm: 126, bar: 3, lead: 'soft', chords: 'Am Am E E Am Dm E Am C G Am E Dm Am E Am',
    mel: 'E5:1.5 D5:.5 C5 A4 C5 E5 D5:1.5 C5:.5 B4 G#4 B4 E4 A4:1.5 B4:.5 C5 D5 F5 A5 G#5 E5 D5 C5 A4:2 G5:1.5 E5:.5 C5 B4 D5 G5 A5:1.5 G5:.5 E5 E5 D5 B4 F5:1.5 E5:.5 D5 E5 C5 A4 B4 G#4 B4 A4:3' },
  cellar: { bpm: 96, bar: 4, lead: 'soft', chords: 'Am Am E E Am Dm E Am',
    mel: 'A4:.5 r:.5 C5:.5 r:.5 E5:.5 D5:.5 C5 B4:.5 r:.5 A4:.5 r:.5 A4:2 G#4:.5 r:.5 B4:.5 r:.5 D5:.5 C5:.5 B4 E4:3 r A4:.5 r:.5 C5:.5 r:.5 E5:.5 D5:.5 C5 F5:.5 r:.5 D5:.5 r:.5 A4:2 G#4 B4 E5:.5 D5:.5 B4 A4:3 r' },
  boss: { bpm: 152, bar: 4, lead: 'pulse', hat: 1, chords: 'Am Am F G Am Am F E Dm Am Dm E',
    mel: 'A4:.5 A4:.5 E5 A4:.5 A4:.5 D5 C5:.5 B4:.5 A4 B4:.5 C5:.5 D5 C5:.5 C5:.5 F5 C5:.5 C5:.5 E5 D5:.5 C5:.5 B4 G4 B4 A4:.5 A4:.5 E5 A4:.5 A4:.5 G5 F5:.5 E5:.5 D5 C5 E5 F5 E5:.5 D5:.5 C5 A4 G#4 B4 E5:2 F5:.5 F5:.5 A5 F5:.5 E5:.5 D5 E5:.5 E5:.5 A5 E5:.5 D5:.5 C5 D5:.5 E5:.5 F5 D5 A4 B4 G#4 E5:2' },
  newyear: { bpm: 104, bar: 4, pick: 1, lead: 'bell', hat: 1, chords: 'C G C F C G F C C G C F C G F C',
    mel: 'G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5:.5 D5:.5 C5:1.5 A4:.5 A4 G4 C5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 A5 G5:1.5 E5:.5 E5 G5 A5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5:.5 D5:.5 C5:1.5 A4:.5 A4 G4 C5:4' },
};
function compile(s) {
  const ev = []; let t = 0;
  for (const tok of s.mel.split(' ')) { const [n, d] = tok.split(':'); const len = d ? +d : 1; if (n !== 'r') ev.push({ t, f: hz(n), len, v: 'lead' }); t += len; }
  s.chords.split(' ').forEach((c, i) => {
    const at = (s.pick || 0) + i * s.bar, [a, b, d] = CH[c];
    ev.push({ t: at, f: hz(a + '2'), len: s.bar * .8, v: 'bass' });
    const arp = s.bar === 3 ? [a + '3', d + (CH[c][2] < a ? '4' : '3'), b + '4'] : [a + '3', b + '4', d + '4', b + '4'];
    arp.forEach((n, k) => ev.push({ t: at + k, f: hz(n), len: .8, v: 'arp' }));
    if (s.hat) for (let k = 0; k < s.bar; k++) ev.push({ t: at + k + .5, v: 'hat' });
  });
  s.len = Math.max(t, (s.pick || 0) + s.chords.split(' ').length * s.bar); s.ev = ev.sort((a, b) => a.t - b.t);
}
Object.values(SONGS).forEach(compile);

export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = vol.music; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; musicBus.connect(lp); lp.connect(master);
    sfxBus = ac.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(master);
    const N = 16, re = new Float32Array(N), im = new Float32Array(N); for (let i = 1; i < N; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25); wave = ac.createPeriodicWave(re, im);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 60);
  } catch { ac = null; }
}
export function setVol(k, v) { vol[k] = v; pref.set(k, v); if (ac) (k === 'music' ? musicBus : sfxBus).gain.value = v; }
let song = null, want = null, t0 = 0, idx = 0;
export function play(name) { want = name; }
function tick() {
  if (!ac || ac.state !== 'running') return;
  if (want !== song?.name) { song = want ? { ...SONGS[want], name: want } : null; t0 = ac.currentTime + .25; idx = 0; }
  if (!song) return;
  const b = 60 / song.bpm;
  while (true) {
    if (idx >= song.ev.length) { t0 += song.len * b; idx = 0; }
    const e = song.ev[idx], at = t0 + e.t * b; if (at > ac.currentTime + .18) break; idx++;
    if (at < ac.currentTime - .1) continue;
    if (e.v === 'hat') hiss(at, .03, .035, 7000, musicBus);
    else if (e.v === 'bass') tone(e.f, at, e.len * b, 'triangle', .2, musicBus);
    else if (e.v === 'arp') tone(e.f, at, .35, 'sine', .075, musicBus);
    else if (song.lead === 'bell') { tone(e.f * 2, at, Math.max(.5, e.len * b * 1.4), 'sine', .11, musicBus); tone(e.f * 4, at, .16, 'sine', .03, musicBus); }
    else tone(e.f, at, e.len * b * .92, song.lead === 'pulse' ? 'pulse' : 'pulse', song.lead === 'pulse' ? .085 : .06, musicBus);
  }
}
function tone(f, at, len, type, g, bus = sfxBus, f2) {
  const o = ac.createOscillator(), a = ac.createGain(); if (type === 'pulse') o.setPeriodicWave(wave); else o.type = type;
  o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + len);
  a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(g, at + .008); a.gain.exponentialRampToValueAtTime(.0008, at + len);
  o.connect(a); a.connect(bus); o.start(at); o.stop(at + len + .03);
}
function hiss(at, len, g, freq, bus = sfxBus, type = 'highpass') {
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  a.gain.setValueAtTime(g, at); a.gain.exponentialRampToValueAtTime(.0008, at + len); n.connect(f); f.connect(a); a.connect(bus); n.start(at, Math.random() * .5); n.stop(at + len + .02);
}
function meow(p = 1, len = .42) {
  const t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(430 * p, t); o.frequency.linearRampToValueAtTime(690 * p, t + len * .35); o.frequency.exponentialRampToValueAtTime(380 * p, t + len);
  for (const [f, lo, hi] of [[f1, 500, 1100], [f2, 1500, 2300]]) { f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(lo * p, t); f.frequency.linearRampToValueAtTime(hi * p, t + len * .4); f.frequency.linearRampToValueAtTime(lo * p, t + len); o.connect(f); f.connect(a); }
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.55, t + .05); a.gain.setValueAtTime(.5, t + len * .6); a.gain.exponentialRampToValueAtTime(.001, t + len); a.connect(sfxBus); o.start(t); o.stop(t + len + .05);
}
export const PITCH = { shwimp: 1.12, catherine: .82, biscuit: .95, mochi: 1.45, pickles: 1.2, beans: .72, waffles: 1.05, void: .6, reginald: .66, nugget: 1.75, capy: .4, lucky: .9, gerald: 1.6, marge: .45, gregory: .34 };
export function sfx(n, x) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime;
  ({
    blip: () => tone(330 * (PITCH[x] || 1) * (.94 + Math.random() * .12), t, .05, 'pulse', .05),
    ok: () => { tone(660, t, .07, 'pulse', .09); tone(880, t + .06, .1, 'pulse', .09); },
    no: () => { tone(220, t, .09, 'pulse', .1); tone(165, t + .09, .14, 'pulse', .1); },
    open: () => tone(440, t, .09, 'triangle', .2, sfxBus, 700), close: () => tone(600, t, .09, 'triangle', .2, sfxBus, 380),
    get: () => { tone(784, t, .08, 'pulse', .09); tone(1175, t + .07, .14, 'pulse', .09); },
    gold: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .08, .25, 'pulse', .1)),
    win: () => [523, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, t + i * .11, .22, 'pulse', .1)),
    stamp: () => { tone(120, t, .2, 'sine', .8, sfxBus, 40); hiss(t, .12, .4, 900, sfxBus, 'lowpass'); },
    place: () => { tone(200, t, .1, 'triangle', .4, sfxBus, 110); hiss(t, .06, .15, 1500); }, knock: () => { hiss(t, .18, .3, 700, sfxBus, 'lowpass'); tone(300, t, .2, 'pulse', .08, sfxBus, 90); },
    scratch: () => [0, .09, .18].forEach(d => hiss(t + d, .07, .25, 2600, sfxBus, 'bandpass')), splash: () => { hiss(t, .3, .35, 1200, sfxBus, 'bandpass'); tone(700, t, .15, 'sine', .12, sfxBus, 200); },
    step: () => hiss(t, .035, .035, 2400, sfxBus, 'bandpass'), meow: () => meow((PITCH[x] || 1) * (.95 + Math.random() * .1)),
    purr: () => { for (let i = 0; i < 16; i++) hiss(t + i * .045, .035, .22, 170, sfxBus, 'lowpass'); }, door: () => { tone(300, t, .08, 'triangle', .3); tone(420, t + .1, .12, 'triangle', .3); },
    sleep: () => [784, 659, 523, 392].forEach((f, i) => tone(f, t + i * .16, .4, 'sine', .18)), morning: () => [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .12, .4, 'triangle', .2)),
    launch: () => tone(420 + Math.random() * 160, t, .55, 'sine', .07, sfxBus, 1500 + Math.random() * 500),
    bang: () => { tone(110, t, .28, 'sine', .5, sfxBus, 38); hiss(t, .32, .28, 700, sfxBus, 'lowpass'); for (let i = 0; i < 6; i++) hiss(t + .18 + Math.random() * .5, .03, .05, 5000); },
    push: () => { hiss(t, .16, .22, 420, sfxBus, 'lowpass'); tone(120, t, .12, 'triangle', .16, sfxBus, 90); }, roll: () => tone(340, t, .18, 'triangle', .2, sfxBus, 620), puff: () => hiss(t, .14, .16, 1400, sfxBus, 'bandpass'),
    boing: () => { tone(180, t, .12, 'pulse', .1, sfxBus, 420); tone(420, t + .12, .16, 'pulse', .08, sfxBus, 200); }, achoo: () => { tone(500, t, .1, 'triangle', .14, sfxBus, 760); hiss(t + .12, .16, .26, 1900, sfxBus, 'bandpass'); },
    vac: () => { tone(70, t, .7, 'sawtooth', .07, sfxBus, 210); hiss(t, .7, .1, 900, sfxBus, 'bandpass'); }, hum: () => { tone(108, t, .4, 'sawtooth', .03); hiss(t, .4, .035, 700, sfxBus, 'bandpass'); },
    cuckoo: () => { tone(784, t, .16, 'sine', .25); tone(622, t + .22, .26, 'sine', .25); },
    key: () => { tone(1400, t, .02, 'pulse', .05); hiss(t, .025, .12, 3000); },
  })[n]?.();
}
