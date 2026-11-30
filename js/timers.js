/* =====================================================================
   TIMERS — tous les chronos/minuteurs de l'app
   - Rest timer (repos entre séries, auto)
   - Chrono libre (stopwatch)
   - Chrono d'exécution de série (TUT / time under tension)
   - Interval timer (EMOM / Tabata / intervalles custom)
   - Hold timer (étirements / mobilité : compte à rebours par position)
   Tous basés sur un tick précis (timestamp) + bip optionnel WebAudio.
   ===================================================================== */

const Beeper = {
  ctx: null,
  _ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } } if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch {} } return this.ctx; },
  beep(freq = 880, dur = 0.12, vol = 0.25) {
    if (!(Storage.getSettings().soundOnTimer)) return;
    const c = this._ensure(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.value = vol; o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    } catch {}
  },
  countdown() { this.beep(660, 0.1, 0.2); },
  go() { this.beep(1046, 0.25, 0.3); },
  done() { this.beep(880, 0.15); setTimeout(() => this.beep(1174, 0.25), 160); }
};

/* ---- REST TIMER ---- */
const RestTimer = {
  raf: null, endAt: 0, total: 0, onTick: null, onDone: null,
  start(seconds, onTick, onDone) {
    this.stop();
    this.total = seconds; this.endAt = Date.now() + seconds * 1000;
    this.onTick = onTick; this.onDone = onDone;
    this._loop();
  },
  _loop() {
    const remMs = this.endAt - Date.now();
    const rem = Math.max(0, remMs / 1000);
    if (this.onTick) this.onTick(rem, this.total);
    if (rem <= 0) { Beeper.done(); if (this.onDone) this.onDone(); this.raf = null; return; }
    if (rem <= 3.05 && rem > 2.95) Beeper.countdown();
    this.raf = requestAnimationFrame(() => this._loop());
  },
  add(seconds) { if (this.raf) this.endAt += seconds * 1000; },
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; },
  get active() { return !!this.raf; }
};

/* ---- STOPWATCH (chrono libre) ---- */
const Stopwatch = {
  raf: null, startAt: 0, accumulated: 0, running: false, onTick: null, laps: [],
  start(onTick) { this.onTick = onTick; if (this.running) return; this.running = true; this.startAt = Date.now(); this._loop(); },
  _loop() { if (!this.running) return; const el = this.accumulated + (Date.now() - this.startAt) / 1000; if (this.onTick) this.onTick(el); this.raf = requestAnimationFrame(() => this._loop()); },
  pause() { if (!this.running) return; this.accumulated += (Date.now() - this.startAt) / 1000; this.running = false; if (this.raf) cancelAnimationFrame(this.raf); },
  lap() { this.laps.push(this.elapsed()); return this.laps; },
  elapsed() { return this.accumulated + (this.running ? (Date.now() - this.startAt) / 1000 : 0); },
  reset() { this.pause(); this.accumulated = 0; this.laps = []; }
};

/* ---- INTERVAL TIMER (EMOM / Tabata / custom) ---- */
const IntervalTimer = {
  raf: null, blocks: [], idx: 0, endAt: 0, onTick: null, onDone: null, onPhase: null, paused: false, remainingAtPause: 0,
  // blocks: [{label, sec, type:'work'|'rest'|'prep'}]
  start(blocks, { onTick, onPhase, onDone } = {}) {
    this.stop();
    this.blocks = blocks; this.idx = 0; this.onTick = onTick; this.onPhase = onPhase; this.onDone = onDone; this.paused = false;
    this._beginBlock();
  },
  _beginBlock() {
    const b = this.blocks[this.idx];
    if (!b) { Beeper.done(); if (this.onDone) this.onDone(); this.raf = null; return; }
    this.endAt = Date.now() + b.sec * 1000;
    if (this.onPhase) this.onPhase(b, this.idx, this.blocks.length);
    if (b.type === 'work') Beeper.go(); else Beeper.countdown();
    this._loop();
  },
  _loop() {
    if (this.paused) return;
    const rem = Math.max(0, (this.endAt - Date.now()) / 1000);
    const b = this.blocks[this.idx];
    if (this.onTick) this.onTick(rem, b, this.idx, this.blocks.length);
    if (rem <= 3.05 && rem > 2.95) Beeper.countdown();
    if (rem <= 0) { this.idx++; this._beginBlock(); return; }
    this.raf = requestAnimationFrame(() => this._loop());
  },
  pause() { if (this.paused || !this.raf) return; this.paused = true; this.remainingAtPause = this.endAt - Date.now(); if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; },
  resume() { if (!this.paused) return; this.paused = false; this.endAt = Date.now() + this.remainingAtPause; this._loop(); },
  skip() { this.paused = false; this.idx++; this._beginBlock(); },
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; this.paused = false; },
  get active() { return !!this.raf || this.paused; }
};

/* Générateurs de blocs pour presets */
const IntervalPresets = {
  tabata(rounds = 8, work = 20, rest = 10) {
    const b = [{ label: 'Préparation', sec: 10, type: 'prep' }];
    for (let i = 0; i < rounds; i++) { b.push({ label: `Effort ${i + 1}/${rounds}`, sec: work, type: 'work' }); if (i < rounds - 1) b.push({ label: 'Repos', sec: rest, type: 'rest' }); }
    return b;
  },
  emom(minutes = 10, workSec = 40) {
    const b = [{ label: 'Préparation', sec: 10, type: 'prep' }];
    for (let i = 0; i < minutes; i++) { b.push({ label: `Minute ${i + 1}/${minutes}`, sec: workSec, type: 'work' }); b.push({ label: 'Repos', sec: 60 - workSec, type: 'rest' }); }
    return b;
  },
  custom(work, rest, rounds) {
    const b = [{ label: 'Préparation', sec: 10, type: 'prep' }];
    for (let i = 0; i < rounds; i++) { b.push({ label: `Effort ${i + 1}/${rounds}`, sec: work, type: 'work' }); if (i < rounds - 1) b.push({ label: 'Repos', sec: rest, type: 'rest' }); }
    return b;
  }
};

/* ---- HOLD TIMER (étirements / mobilité : séquence de maintiens) ---- */
const HoldTimer = {
  raf: null, steps: [], idx: 0, endAt: 0, onTick: null, onPhase: null, onDone: null, paused: false, remainingAtPause: 0,
  // steps: [{label, sec}]
  start(steps, { onTick, onPhase, onDone } = {}) {
    this.stop(); this.steps = steps; this.idx = 0; this.onTick = onTick; this.onPhase = onPhase; this.onDone = onDone; this._begin();
  },
  _begin() {
    const st = this.steps[this.idx];
    if (!st) { Beeper.done(); if (this.onDone) this.onDone(); this.raf = null; return; }
    this.endAt = Date.now() + st.sec * 1000;
    if (this.onPhase) this.onPhase(st, this.idx, this.steps.length);
    Beeper.go();
    this._loop();
  },
  _loop() {
    if (this.paused) return;
    const rem = Math.max(0, (this.endAt - Date.now()) / 1000);
    const st = this.steps[this.idx];
    if (this.onTick) this.onTick(rem, st, this.idx, this.steps.length);
    if (rem <= 0) { this.idx++; this._begin(); return; }
    this.raf = requestAnimationFrame(() => this._loop());
  },
  pause() { if (this.paused || !this.raf) return; this.paused = true; this.remainingAtPause = this.endAt - Date.now(); if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; },
  resume() { if (!this.paused) return; this.paused = false; this.endAt = Date.now() + (this.remainingAtPause || 0); this._loop(); },
  toggle() { this.paused ? this.resume() : this.pause(); return this.paused; },
  skip() { this.paused = false; this.idx++; this._begin(); },
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; this.paused = false; }
};

function fmtClock(s) { s = Math.ceil(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

if (typeof module !== 'undefined') module.exports = { Beeper, RestTimer, Stopwatch, IntervalTimer, IntervalPresets, HoldTimer, fmtClock };
