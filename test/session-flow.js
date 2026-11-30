/* Test ciblé du flux SÉANCE : boutons + chronos.
   Simule un DOM assez riche pour exécuter les vrais handlers (toggleSetDone,
   startRest, addSet/removeSet, setPattern, toggleTempoTimer/runTempoTimer,
   RestTimer/Stopwatch/HoldTimer/IntervalTimer pause-reprise) et vérifie l'état. */

const store = {};
global.localStorage = { _k: {}, get length() { return Object.keys(this._k).length; }, getItem: k => (k in global.localStorage._k ? global.localStorage._k[k] : null), setItem(k, v) { this._k[k] = String(v); }, removeItem(k) { delete this._k[k]; }, key(i) { return Object.keys(this._k)[i]; } };

// Horloge virtuelle + rAF piloté : on peut "avancer le temps" déterministe.
let NOW = 1000000;
const rafCbs = [];
global.Date.now = () => NOW;
global.requestAnimationFrame = cb => { rafCbs.push(cb); return rafCbs.length; };
global.cancelAnimationFrame = () => {};
function tick(ms, frames = 1) { for (let f = 0; f < frames; f++) { NOW += ms / frames; const cbs = rafCbs.splice(0); cbs.forEach(cb => { try { cb(NOW); } catch (e) {} }); } }

global.navigator = { vibrate: () => {}, serviceWorker: { register: () => Promise.resolve() } };
global.location = { protocol: 'file:', reload() {} };
global.window = global; global.scrollTo = () => {};
global.matchMedia = () => ({ matches: false, addEventListener: () => {} });
global.getComputedStyle = () => ({ getPropertyValue: () => '' });
global.Chart = function () { return { destroy() {} }; };
global.AudioContext = function () { return { state: 'running', resume() {}, createOscillator: () => ({ connect() {}, start() {}, stop() {}, frequency: {}, type: '' }), createGain: () => ({ connect() {}, gain: {} }), currentTime: 0, destination: {} }; };
global.confirm = () => true;

// DOM : registre d'éléments par id avec attributs/classes/texte
const reg = {};
function makeEl(id) {
  const el = {
    id, style: {}, dataset: {}, _attr: {}, _html: '', _text: '', value: '', checked: false, parentElement: null,
    classList: { _s: new Set(), add(...c) { c.forEach(x => this._s.add(x)); }, remove(...c) { c.forEach(x => this._s.delete(x)); }, toggle(c, f) { const on = f === undefined ? !this._s.has(c) : f; on ? this._s.add(c) : this._s.delete(c); return on; }, contains(c) { return this._s.has(c); } },
    setAttribute(k, v) { this._attr[k] = v; }, getAttribute(k) { return this._attr[k]; }, removeAttribute(k) { delete this._attr[k]; },
    get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); },
    get textContent() { return this._text; }, set textContent(v) { this._text = String(v); },
    appendChild() {}, addEventListener() {}, removeEventListener() {},
    querySelector: () => makeEl('q'), querySelectorAll: () => [], getContext: () => ({}), click() {}, focus() {}
  };
  return el;
}
global.document = {
  readyState: 'complete',
  getElementById: id => reg[id] = reg[id] || makeEl(id),
  querySelector: () => makeEl('q'), querySelectorAll: () => [],
  createElement: () => makeEl('new'), addEventListener() {}, body: makeEl('body'), documentElement: makeEl('html')
};

const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const { stripExports } = require('../build.js');
const ctx = vm.createContext(global);
['data/exercise-db.js', 'data/programs.js', 'js/core.js', 'js/timers.js', 'js/animations.js', 'js/ui.js', 'js/ui2.js', 'js/ui3.js']
  .forEach(f => vm.runInContext(stripExports(fs.readFileSync(path.join(root, f), 'utf8')), ctx, { filename: f }));

const run = s => vm.runInContext(s, ctx);
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '✓ ' : '✗ ') + msg); if (!cond) fails++; };

run('initApp()');

// 1) Démarre une séance salle (mardi = lower-force)
run("curDayIdx=1; curEquip=['salle']; startSession(1)");
const nEx = run('curSession.exercises.length');
ok(nEx > 0, 'séance démarrée avec ' + nEx + ' exercices');
ok(run('document.getElementById("sess-elapsed").textContent') !== undefined, 'minuteur de séance présent');

// 2) Le chrono de séance tourne (rAF avance le temps)
tick(5000, 5);
const elapsed = run('document.getElementById("sess-elapsed").textContent');
ok(/00:0[45]/.test(elapsed), 'chrono de séance avance (' + elapsed + ')');

// 3) Ouvre la 1re carte, change de pattern, ajoute/retire une série
run('toggleExCard(0)');
const setsBefore = run('curSession.exercises[0].sets.length');
run('addSet(0)');
ok(run('curSession.exercises[0].sets.length') === setsBefore + 1, '+ série fonctionne');
run('removeSet(0)');
ok(run('curSession.exercises[0].sets.length') === setsBefore, '− série fonctionne');
run("setPattern(0,'ascending')");
ok(run('curSession.exercises[0].pattern') === 'ascending', 'changement de pattern fonctionne');

// 4) Valide une série → déclenche le repos auto, puis le chrono de repos décompte
run("Storage.saveSettings({restAutoStart:true}); updateSet(0,0,'weight',60); updateSet(0,0,'reps','5'); toggleSetDone(0,0)");
ok(run('curSession.exercises[0].sets[0].done') === true, 'bouton Valider série coche la série');
ok(run('RestTimer.active') === true, 'repos auto démarré à la validation');
const restStart = run('document.getElementById("rest-cd").textContent');
tick(3000, 3);
const restAfter = run('document.getElementById("rest-cd").textContent');
ok(restStart !== restAfter, 'chrono de repos décompte (' + restStart + ' → ' + restAfter + ')');
run('RestTimer.add(15)');
ok(run('RestTimer.active'), '+15s garde le repos actif');
run('stopRest()');
ok(run('RestTimer.active') === false, 'bouton ✕ arrête le repos');

// 5) Chrono d'exécution (TUT)
run('toggleTempoTimer(0)');
ok(run('curSession.exercises[0].tempoTimer') === true, 'TUT activable');
run('runTempoTimer(0); tutToggle()');
ok(run('Stopwatch.running') === true, 'chrono TUT démarre');
tick(2000, 2);
run('tutToggle()');
ok(run('Stopwatch.running') === false, 'chrono TUT se met en pause');

// 6) Chrono libre (stopwatch) : start → avance → pause
run("chronoView('stopwatch'); swToggle()");
ok(run('Stopwatch.running') === true, 'chrono libre démarre');
tick(4000, 4);
run('swToggle()');
ok(run('Stopwatch.running') === false, 'chrono libre se met en pause');

// 7) Intervalle Tabata : démarre, pause, reprise
run("chronoView('interval'); intervalStart('tabata')");
ok(run('IntervalTimer.active') === true, 'intervalle Tabata démarre');
run('toggleIntervalPause()');
ok(run('IntervalTimer.paused') === true, 'bouton pause intervalle fonctionne');
run('toggleIntervalPause()');
ok(run('IntervalTimer.paused') === false, 'bouton reprise intervalle fonctionne');
run('stopInterval()');
ok(run('IntervalTimer.active') === false, 'bouton stop intervalle fonctionne');

// 8) Routine guidée (HoldTimer) : pause/reprise sans casser les boutons + technique
run("startRoutine('mobility','quotidienne')");
ok(run('HoldTimer.raf !== null || HoldTimer.paused') === true, 'routine guidée démarre');
run('toggleRoutinePause()');
ok(run('HoldTimer.paused') === true, 'bouton pause routine fonctionne');
run('showRoutineTech()');          // ne doit pas throw ; ouvre la fiche
ok(true, 'bouton « Technique » ne casse pas la routine');
run("HoldTimer.stop()");

// 9) Termine la séance → enregistrée + chrono arrêté
run('finishSession()');
ok(run('curSession') === null, 'séance terminée (bouton Terminer)');
ok(run('Storage.getSessions(1).length') === 1, 'séance enregistrée dans le journal');
ok(run('sessionTimerRaf') === null, 'chrono de séance arrêté après fin');

console.log(fails === 0 ? '\n✅ SESSION FLOW OK' : '\n❌ ' + fails + ' échec(s)');
process.exit(fails === 0 ? 0 : 1);
