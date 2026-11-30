/* Smoke test : exécute les render de chaque page avec un DOM minimal simulé,
   pour détecter les erreurs runtime (fonctions manquantes, accès null, etc.).
   Ne teste pas le visuel — ça, c'est le rôle du screenshot. */

// ---- DOM shim minimal ----
const store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.requestAnimationFrame = () => 0;
global.cancelAnimationFrame = () => {};
global.navigator = { vibrate: () => {}, serviceWorker: { register: () => Promise.resolve() } };
global.location = { protocol: 'file:', reload: () => {} };
global.window = global;
global.scrollTo = () => {};
global.matchMedia = () => ({ matches: false, addEventListener: () => {} });
global.getComputedStyle = () => ({ getPropertyValue: () => '' });
global.Chart = function () { return { destroy() {} }; };
global.AudioContext = function () { return { createOscillator: () => ({ connect() {}, start() {}, stop() {}, frequency: {}, type: '' }), createGain: () => ({ connect() {}, gain: {} }), currentTime: 0, destination: {} }; };

function makeEl() {
  const el = {
    _children: [], style: {}, dataset: {}, classList: { _s: new Set(), add(...c) { c.forEach(x => this._s.add(x)); }, remove(...c) { c.forEach(x => this._s.delete(x)); }, toggle(c, f) { if (f) this._s.add(c); else this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    _html: '', get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); },
    set textContent(v) { this._text = String(v); }, get textContent() { return this._text || ''; },
    value: '', _attr: {}, children: [], setAttribute(k, v) { this._attr[k] = v; }, getAttribute(k) { return this._attr[k]; }, removeAttribute(k) { delete this._attr[k]; },
    appendChild(c) { this.children.push(c); }, addEventListener() {}, removeEventListener() {},
    querySelector: () => makeEl(), querySelectorAll: () => [],
    getContext: () => ({}), click() {}, focus() {}
  };
  return el;
}
const elCache = {};
global.document = {
  readyState: 'complete',
  getElementById: id => (elCache[id] = elCache[id] || makeEl()),
  querySelector: () => makeEl(),
  querySelectorAll: () => [],
  createElement: () => makeEl(),
  addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') global._domReady = fn; },
  body: makeEl(), documentElement: makeEl()
};

// ---- charge les sources dans l'ordre du build ----
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const files = ['data/exercise-db.js', 'data/programs.js', 'js/core.js', 'js/timers.js', 'js/animations.js', 'js/ui.js', 'js/ui2.js', 'js/ui3.js'];
const { stripExports } = require('../build.js');   // même logique que le build → pas de divergence
const ctx = vm.createContext(global);
let loaded = 0;
for (const f of files) {
  let src = stripExports(fs.readFileSync(path.join(root, f), 'utf8'));
  try { vm.runInContext(src, ctx, { filename: f }); loaded++; }
  catch (e) { console.log('LOAD FAIL', f, e.message); process.exit(1); }
}
console.log('✓ ' + loaded + ' fichiers chargés sans erreur');

// ---- exécute init + chaque render ----
const pages = ['home', 'program', 'train', 'stats', 'more', 'nutrition', 'mobility', 'posture', 'prevention', 'meditation', 'prs', 'athletics', 'profile', 'library', 'history', 'tools'];
let fails = 0;
try { global.initApp(); console.log('✓ initApp OK'); } catch (e) { console.log('✗ initApp:', e.message, '\n', e.stack.split('\n').slice(1, 3).join('\n')); fails++; }
for (const p of pages) {
  try { global.nav(p); console.log('✓ nav(' + p + ')'); }
  catch (e) { console.log('✗ nav(' + p + '):', e.message); console.log('  ', (e.stack || '').split('\n')[1]); fails++; }
}
// stats sub-tabs (dont le nouvel onglet Corps)
for (const t of ['overview', 'exercises', 'muscles', 'athletics', 'body']) {
  try { vm.runInContext(`statsTab='${t}'; renderStats();`, ctx); console.log('✓ statsTab ' + t); } catch (e) { console.log('✗ statsTab ' + t + ':', e.message); fails++; }
}
// program with each equipment profile + gym day
try { vm.runInContext("curDayIdx=1; curEquip=['salle']; renderProgram();", ctx); console.log('✓ program gym/salle'); } catch (e) { console.log('✗ program gym:', e.message); console.log((e.stack||'').split('\n')[1]); fails++; }
try { vm.runInContext("curEquip=['poids-du-corps']; renderProgram();", ctx); console.log('✓ program gym/bodyweight'); } catch (e) { console.log('✗ program bw:', e.message); fails++; }
// start a session and finish it (via le contexte vm car curSession est un let)
try {
  vm.runInContext("startSession(1); curSession.exercises.forEach(st=>st.sets.forEach(s=>{s.weight=50;s.reps='5';s.done=true;})); finishSession();", ctx);
  console.log('✓ session complète + enregistrée');
} catch (e) { console.log('✗ session:', e.message); console.log((e.stack||'').split('\n')[1]); fails++; }
// exercise detail sheet for several exercises
for (const id of ['squat-barre', 'broad-jump', 'neck-isometrics', 'face-pull', 'hip-90-90']) {
  try { global.showExDetail(id); console.log('✓ showExDetail ' + id); } catch (e) { console.log('✗ showExDetail ' + id + ':', e.message); fails++; }
}
// PR save (Storage est un const dans le contexte vm → on l'appelle via le contexte)
try { vm.runInContext("Storage.setForcePR('bench-press','salle',72.5,5); renderPRs();", ctx); console.log('✓ PR flow'); } catch (e) { console.log('✗ PR:', e.message); fails++; }
// Nouveaux flux : bibliothèque (recherche/filtres), journal, outils, éditeur de semaine
try { vm.runInContext("libQuery='squat'; libCat='force'; libEquip='salle'; renderLibrary();", ctx); console.log('✓ library search/filter'); } catch (e) { console.log('✗ library:', e.message); fails++; }
try { vm.runInContext("renderHistory();", ctx); console.log('✓ history'); } catch (e) { console.log('✗ history:', e.message); fails++; }
try { vm.runInContext("renderTools(); renderOneRMTable(100); renderWarmupRamp(); renderPlateMath();", ctx); console.log('✓ tools (1RM/ramp/plates)'); } catch (e) { console.log('✗ tools:', e.message); fails++; }
try { vm.runInContext("showWeekEditor(); saveWeekEditor();", ctx); console.log('✓ week editor open + save'); } catch (e) { console.log('✗ week editor:', e.message); fails++; }
// equipKey consistency : auto-PR et PR manuel doivent produire la même clé pour le même matériel
try { vm.runInContext("if(Storage.equipKey(['salle'])!=='salle')throw new Error('single'); if(Storage.equipKey(['salle','maison-halteres'])!=='maison-halteres+salle')throw new Error('multi:'+Storage.equipKey(['salle','maison-halteres'])); if(Storage.equipLabel('maison-halteres+salle').indexOf('+')<0)throw new Error('label');", ctx); console.log('✓ equipKey/equipLabel consistency'); } catch (e) { console.log('✗ equipKey:', e.message); fails++; }
try { vm.runInContext("showSessionDetail(Storage.getSessions(1)[0] ? Storage.getSessions(1)[0].id : 0);", ctx); console.log('✓ session detail'); } catch (e) { console.log('✗ session detail:', e.message); fails++; }
// Composition corporelle : saisie + rendu + science
try { vm.runInContext("Storage.saveProfile({age:25,sex:'M',neck:38,waist:80,restingHR:55}); Storage.logBody({weight:75,neck:38,waist:80}); statsTab='body'; renderStats();", ctx); console.log('✓ body composition tab + entry'); } catch (e) { console.log('✗ body:', e.message); fails++; }
try { const r = vm.runInContext("JSON.stringify(Body.analyze(Storage.getProfile(), Storage.getLatestBody()))", ctx); const a = JSON.parse(r); if (!(a.bodyFat > 0 && a.leanMass > 0 && a.ffmi > 0)) throw new Error('valeurs manquantes: ' + r); console.log('✓ Body.analyze cohérent (MG ' + a.bodyFat + '%, FFMI ' + a.ffmi + ')'); } catch (e) { console.log('✗ Body.analyze:', e.message); fails++; }
// Projections de capacités
try { vm.runInContext("Coach.projectForce('bench-press',8); Coach.projectAthletic('vertical',8); Coach.projectBodyWeight(8);", ctx); console.log('✓ projections (force/athlé/poids)'); } catch (e) { console.log('✗ projections:', e.message); fails++; }
// Tests athlétiques : multi-essais (meilleur + moyenne) et paramétrique (sprint par distance)
try {
  vm.runInContext("Storage.setAthleticPR('vertical',[48,52,50],{unit:'cm',better:'high'});", ctx);
  const v = JSON.parse(vm.runInContext("JSON.stringify(Storage.getAthleticPRs()['vertical'])", ctx));
  if (v.value !== 52) throw new Error('meilleur essai attendu 52, obtenu ' + v.value);
  if (v.history[0].avg !== 50) throw new Error('moyenne attendue 50, obtenue ' + v.history[0].avg);
  console.log('✓ test répétable : meilleur=52, moyenne=50');
} catch (e) { console.log('✗ athlé multi-essais:', e.message); fails++; }
try {
  vm.runInContext("Storage.setAthleticPR('sprint@30',[4.2],{unit:'s',better:'low',param:30}); Storage.setAthleticPR('sprint@30',[4.0],{unit:'s',better:'low',param:30}); Storage.setAthleticPR('sprint@10',[1.8],{unit:'s',better:'low',param:10});", ctx);
  const s30 = JSON.parse(vm.runInContext("JSON.stringify(Storage.getAthleticPRs()['sprint@30'])", ctx));
  if (s30.allBest !== 4.0) throw new Error('meilleur sprint 30m attendu 4.0 (plus petit), obtenu ' + s30.allBest);
  const byTest = JSON.parse(vm.runInContext("JSON.stringify(Storage.getAthleticByTest('sprint').map(p=>p.param))", ctx));
  if (byTest.length !== 2) throw new Error('attendu 2 distances de sprint, obtenu ' + byTest.length);
  console.log('✓ sprint paramétrique : meilleur 30m=4.0s, ' + byTest.length + ' distances suivies');
} catch (e) { console.log('✗ sprint paramétrique:', e.message); fails++; }
// L'UI Records + add/historique athlé ne doit pas throw avec la nouvelle API
try { vm.runInContext("renderPRs(); showAddAthleticPR('sprint'); athAddAttempt?.(); showAthHistory('sprint@30');", ctx); console.log('✓ UI athlé (ajout paramétrique + historique)'); } catch (e) { console.log('✗ UI athlé:', e.message); fails++; }
// Navigation retour (pile)
try { vm.runInContext("nav('home'); nav('prs'); nav('library'); goBack(); if(curPage!=='prs')throw new Error('attendu prs, obtenu '+curPage); goBack(); if(curPage!=='home')throw new Error('attendu home, obtenu '+curPage);", ctx); console.log('✓ navigation retour (pile)'); } catch (e) { console.log('✗ goBack:', e.message); fails++; }
// Thème : switch light/dark/system + application sur <html>
try { vm.runInContext("Theme.set('light'); if(document.documentElement.getAttribute('data-theme')!=='light')throw new Error('light non appliqué'); Theme.set('dark'); if(document.documentElement.getAttribute('data-theme')!=='dark')throw new Error('dark non appliqué'); Theme.set('system'); if(!['light','dark'].includes(document.documentElement.getAttribute('data-theme')))throw new Error('system non résolu'); toggleTheme();", ctx); console.log('✓ thème light/dark/system'); } catch (e) { console.log('✗ thème:', e.message); fails++; }
// Robustesse : weight bar avec target==start (ex-division par zéro)
try { vm.runInContext("Storage.saveProfile({targetWeight:65}); Storage.logWeight(65); renderHome();", ctx); console.log('✓ weight bar no divide-by-zero'); } catch (e) { console.log('✗ weight bar:', e.message); fails++; }

console.log(fails === 0 ? '\n✅ SMOKE TEST PASSED' : '\n❌ ' + fails + ' échec(s)');
process.exit(fails === 0 ? 0 : 1);
