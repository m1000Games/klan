// ===== Chiptune engine: procedural songs with unlockable layers =====
const AU = {
  ctx: null, master: null, mus: null, sfxG: null, song: null, songName: '', step: 0, next: 0, timer: null,
  vol: { music: .55, sfx: .7 }, layers: 5, noise: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = this.vol.music; this.mus.connect(this.master);
      this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = this.vol.sfx; this.sfxG.connect(this.master);
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
      this.timer = setInterval(() => this.tick(), 25);
      if (this.songName) { const n = this.songName; this.songName = ''; this.play(n); }
    } catch (e) { this.ctx = null; }
  },
  setVol(k, v) { this.vol[k] = v; if (k === 'music' && this.mus) this.mus.gain.value = v; if (k === 'sfx' && this.sfxG) this.sfxG.gain.value = v; },
  freq(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  tone(type, f, t, dur, vol, dest, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    if (typeof type === 'number') { o.setPeriodicWave(pulseWave(c, type)); } else o.type = type;
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.setValueAtTime(vol, t + Math.max(.01, dur * .7)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02);
  },
  drum(kind, t, dest, vol = 1) {
    const c = this.ctx;
    if (kind === 'k') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(.5 * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .16); return; }
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.noise;
    f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1800;
    const d = kind === 'h' ? .04 : .12; g.gain.setValueAtTime((kind === 'h' ? .12 : .28) * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + d + .01);
  },
  play(name) {
    if (this.songName === name) return; this.songName = name;
    if (!this.ctx) return;
    this.song = name ? buildSong(name) : null; this.step = 0; this.next = this.ctx.currentTime + .08;
  },
  tick() {
    if (!this.ctx || !this.song) return;
    const s = this.song, sd = 60 / s.bpm / 4;
    while (this.next < this.ctx.currentTime + .12) {
      const i = this.step % s.len, t = this.next, L = s.full ? 5 : this.layers;
      for (const ev of s.ch[0][i] || []) this.tone(s.leadWave, this.freq(ev[0]), t, ev[1] * sd * .95, .11, this.mus);
      if (L > 1) for (const ev of s.ch[1][i] || []) this.tone('triangle', this.freq(ev[0]), t, ev[1] * sd * .9, .22, this.mus);
      if (L > 2) for (const ev of s.ch[2][i] || []) this.drum(ev, t, this.mus, s.drumVol);
      if (L > 3) for (const ev of s.ch[3][i] || []) this.tone(.25, this.freq(ev[0]), t, ev[1] * sd, .035, this.mus);
      if (L > 4) for (const ev of s.ch[4][i] || []) this.tone(.125, this.freq(ev[0]), t, ev[1] * sd * .8, .04, this.mus);
      this.next += sd; this.step++;
    }
  },
  sfx(n) {
    if (!this.ctx) return; const t = this.ctx.currentTime, d = this.sfxG, T = (...a) => this.tone(...a);
    switch (n) {
      case 'blip': T(.5, 880, t, .03, .05, d); break;
      case 'move': T(.5, 660, t, .04, .08, d); break;
      case 'ok': T(.5, 880, t, .05, .1, d); T(.5, 1320, t + .05, .07, .1, d); break;
      case 'back': T(.5, 660, t, .05, .1, d); T(.5, 440, t + .05, .07, .1, d); break;
      case 'hit': this.drum('s', t, d, 1.6); T('square', 220, t, .1, .1, d, 80); break;
      case 'crit': this.drum('s', t, d, 2); T('square', 440, t, .15, .12, d, 60); break;
      case 'hurt': T('sawtooth', 200, t, .2, .12, d, 60); this.drum('k', t, d); break;
      case 'heal': [0, 4, 7, 12].forEach((s, i) => T('triangle', this.freq(72 + s), t + i * .06, .12, .15, d)); break;
      case 'magic': for (let i = 0; i < 8; i++) T(.25, this.freq(76 + (i % 4) * 3), t + i * .03, .05, .06, d); break;
      case 'chest': [0, 4, 7, 12, 16].forEach((s, i) => T(.5, this.freq(72 + s), t + i * .07, .1, .1, d)); break;
      case 'door': this.drum('k', t, d, .8); T('triangle', 120, t, .1, .2, d, 80); break;
      case 'lvl': [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) => T(.5, this.freq(67 + s), t + i * .08, .12, .1, d)); break;
      case 'shard': [0, 7, 12, 16, 19, 24].forEach((s, i) => { T('triangle', this.freq(60 + s), t + i * .12, .6, .14, d); T(.25, this.freq(72 + s), t + i * .12, .4, .05, d); }); break;
      case 'save': [12, 7, 12, 19].forEach((s, i) => T('triangle', this.freq(72 + s), t + i * .1, .2, .15, d)); break;
      case 'run': for (let i = 0; i < 4; i++) this.drum('h', t + i * .05, d, 2); break;
      case 'push': T('sawtooth', 90, t, .15, .1, d, 60); break;
      case 'gate': for (let i = 0; i < 6; i++) this.drum('s', t + i * .07, d, .7); T('square', 110, t, .5, .06, d, 55); break;
      case 'wind': { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1800, t + .3); g.gain.setValueAtTime(.2, t); g.gain.linearRampToValueAtTime(0, t + .35); s.connect(f); f.connect(g); g.connect(d); s.start(t); s.stop(t + .4); break; }
      case 'boom': this.drum('k', t, d, 2); this.drum('s', t, d, 2); T('sawtooth', 120, t, .5, .15, d, 30); break;
      case 'bell': [0, 12, 19, 24].forEach((s, i) => T('sine', this.freq(60 + s), t, 2.5 - i * .4, .2 / (i + 1), d)); break;
      default: if (n.startsWith('note')) { const k = +n.slice(4); T('triangle', this.freq([60, 64, 67, 71, 74][k]), t, .45, .25, d); T(.25, this.freq([72, 76, 79, 83, 86][k]), t, .3, .05, d); }
    }
  }
};
const pwCache = {};
function pulseWave(c, duty) {
  const k = duty; if (pwCache[k] && pwCache[k].ctx === c) return pwCache[k].w;
  const n = 32, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * duty);
  const w = c.createPeriodicWave(re, im); pwCache[k] = { ctx: c, w }; return w;
}

// ---- Song generator ----
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11] };
const SONGDEF = {
  title: { bpm: 88, root: 57, sc: 'minor', prog: [0, 5, 2, 6, 0, 3, 4, 4], seed: 11, style: 'epic', full: 1, lead: .5 },
  village: { bpm: 100, root: 60, sc: 'major', prog: [0, 3, 4, 0, 5, 3, 1, 4], seed: 3, style: 'walk', lead: .5 },
  forest: { bpm: 84, root: 62, sc: 'dorian', prog: [0, 6, 3, 0, 0, 6, 4, 4], seed: 7, style: 'soft', lead: .25 },
  town: { bpm: 116, root: 65, sc: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], seed: 21, style: 'bounce', lead: .5 },
  cave: { bpm: 76, root: 52, sc: 'phryg', prog: [0, 1, 0, 6, 0, 1, 5, 4], seed: 33, style: 'slow', lead: .25 },
  desert: { bpm: 96, root: 62, sc: 'harm', prog: [0, 0, 5, 4, 0, 6, 5, 4], seed: 41, style: 'march', lead: .125 },
  temple: { bpm: 80, root: 57, sc: 'harm', prog: [0, 5, 3, 4, 0, 1, 4, 4], seed: 47, style: 'slow', lead: .25 },
  tower: { bpm: 108, root: 64, sc: 'major', prog: [0, 5, 3, 4, 1, 4, 0, 4], seed: 55, style: 'drive', lead: .5 },
  cathedral: { bpm: 70, root: 50, sc: 'minor', prog: [0, 5, 6, 4, 0, 3, 6, 4], seed: 61, style: 'slow', lead: .25 },
  battle: { bpm: 152, root: 57, sc: 'minor', prog: [0, 0, 5, 6, 0, 0, 3, 4], seed: 71, style: 'drive', full: 1, lead: .25 },
  boss: { bpm: 164, root: 52, sc: 'harm', prog: [0, 1, 0, 6, 0, 1, 4, 4], seed: 83, style: 'drive', full: 1, lead: .5 },
  final: { bpm: 172, root: 50, sc: 'harm', prog: [0, 5, 1, 4, 0, 5, 6, 4], seed: 97, style: 'drive', full: 1, lead: .5 },
  victory: { bpm: 130, root: 60, sc: 'major', prog: [0, 3, 4, 0], seed: 5, style: 'bounce', full: 1, lead: .5 },
  sad: { bpm: 66, root: 57, sc: 'minor', prog: [0, 5, 3, 4, 0, 5, 1, 4], seed: 101, style: 'soft', lead: .25, full: 1 },
  lullaby: { bpm: 72, root: 60, sc: 'major', prog: [0, 5, 3, 4, 0, 5, 3, 4], style: 'soft', full: 1, lead: .5, fixed: 'nell' },
  credits: { bpm: 104, root: 60, sc: 'major', prog: [0, 5, 3, 4, 0, 5, 3, 4], style: 'walk', full: 1, lead: .5, fixed: 'nell' },
  silence: { bpm: 60, root: 48, sc: 'minor', prog: [0, 0, 5, 5], seed: 3, style: 'drone', lead: .125 },
};
// "Nells Lied" — the lullaby motif (scale degrees, -1 = rest), 8 bars of 8 eighths
const NELL = [[2, -1, 4, 5, 4, -1, 2, -1], [1, -1, 0, -1, -1, -1, -1, -1], [1, -1, 2, 4, 2, -1, 1, -1], [4, -1, -1, -1, 3, -1, -1, -1],
[2, -1, 4, 5, 7, -1, 6, 5], [4, -1, 2, -1, 4, -1, 5, -1], [4, -1, 2, 1, 0, -1, -1, -1], [-1, -1, -1, -1, -1, -1, -1, -1]];

function buildSong(name) {
  const d = SONGDEF[name] || SONGDEF.village, r = rng(d.seed || 1), sc = SCALES[d.sc];
  const deg = (k, oct = 0) => { const o = Math.floor(k / 7); return d.root + sc[((k % 7) + 7) % 7] + 12 * (o + oct); };
  const bars = d.prog.length, len = bars * 16, ch = [[], [], [], [], []];
  const add = (c, i, v) => { (ch[c][i] = ch[c][i] || []).push(v); };
  // lead motifs
  const rhythms = [[0, 4, 6, 8, 12], [0, 2, 4, 8, 10, 12], [0, 6, 8, 12, 14], [0, 4, 8, 10], [0, 3, 6, 8, 11, 14], [0, 8, 12]];
  const motifs = [];
  for (let m = 0; m < 3; m++) {
    const rh = rhythms[r() * rhythms.length | 0]; let p = 2 + (r() * 3 | 0); const notes = [];
    for (let j = 0; j < rh.length; j++) { p += [-2, -1, -1, 1, 1, 2, 0, 3][r() * 8 | 0]; p = Math.max(-1, Math.min(9, p)); notes.push([rh[j], p, (rh[j + 1] ?? 16) - rh[j]]); }
    motifs.push(notes);
  }
  const form = [0, 0, 1, 2, 0, 0, 1, 2];
  for (let b = 0; b < bars; b++) {
    const c = d.prog[b], base = b * 16;
    // lead
    if (d.fixed) {
      const line = NELL[b % 8];
      line.forEach((k, j) => { if (k < 0) return; let l = 2; while (j + l / 2 < 8 && line[j + l / 2] === -1 && l < 8) l += 2; add(0, base + j * 2, [deg(k, 1), l]); });
    } else if (d.style === 'drone') {
      if (b % 2 === 0) add(0, base, [deg(c + 4, 1), 24]);
    } else {
      const mo = motifs[form[b % 8]], shift = (b % 4 === 3) ? 0 : (c % 3) - 1;
      mo.forEach(([s, p, l]) => add(0, base + s, [deg(p + shift + (b === bars - 1 && s > 8 ? -1 : 0), 1), l]));
    }
    // bass
    const st = d.style;
    const bassPat = st === 'drive' ? [0, 2, 4, 6, 8, 10, 12, 14] : st === 'walk' ? [0, 4, 8, 12] : st === 'bounce' ? [0, 6, 8, 14] : st === 'march' ? [0, 3, 8, 11] : [0, 8];
    bassPat.forEach((s, j) => add(1, base + s, [deg(c + (st === 'walk' && j % 2 ? 4 : 0) + ((st === 'drive' && j % 4 === 3) ? 7 : 0), -1), st === 'drive' ? 2 : (st === 'soft' || st === 'slow' || st === 'drone') ? 8 : 3]));
    // drums
    const dr = st === 'drive' ? 'k.h.s.h.k.k.s.hh' : st === 'walk' ? 'k...s...k.k.s...' : st === 'bounce' ? 'k.h.s.hkk.h.s.h.' : st === 'march' ? 'k..k..s.k..k.sss' : st === 'slow' ? 'k.......s.......' : st === 'drone' ? '................' : 'k...h...s...h...';
    [...dr].forEach((x, j) => { if (x !== '.') add(2, base + j, x); });
    // harmony pad
    add(3, base, [deg(c + 2), 16]); add(3, base, [deg(c + 4), 16]);
    // arp
    if (st !== 'drone') for (let j = 0; j < 16; j += (st === 'slow' || st === 'soft') ? 2 : 1) add(4, base + j, [deg(c + [0, 2, 4, 7][j % 4], 1), 1]);
  }
  return { bpm: d.bpm, len, ch, full: !!d.full, leadWave: d.lead || .5, drumVol: 1 };
}
