/* =====================================================================
   CORE : Storage + ProgramEngine + Coach (moteur local, 0 donnée envoyée)
   Toutes les données restent en localStorage sur l'appareil.
   ===================================================================== */

/* ---------------------------------------------------------------
   STORAGE  — clé rugby_v4 (migration automatique depuis rugby_v3)
   --------------------------------------------------------------- */
const Storage = {
  VERSION: '4.0',
  KEY: 'rugby_v4',
  LEGACY_KEY: 'rugby_v3',

  _corrupt: false,
  _lastError: null,

  get() {
    try {
      const r = localStorage.getItem(this.KEY);
      if (r) { const parsed = JSON.parse(r); this._corrupt = false; return this._migrateAthletics(parsed); }
      // migration depuis l'ancienne version si présente
      const legacy = localStorage.getItem(this.LEGACY_KEY);
      if (legacy) {
        const migrated = this.migrate(JSON.parse(legacy));
        this.save(migrated);
        return migrated;
      }
      return this.defaults();
    } catch (e) {
      // Données corrompues : NE PAS écraser silencieusement. On met un drapeau
      // pour que l'UI avertisse l'utilisateur et propose une restauration.
      this._corrupt = true; this._lastError = e.message;
      const snap = this._latestSnapshot();
      if (snap) { try { return JSON.parse(snap); } catch {} }
      return this.defaults();
    }
  },

  // save renvoie {ok, error}. Les appelants critiques vérifient le résultat.
  save(s) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(s));
      this._corrupt = false;
      return { ok: true };
    } catch (e) {
      this._lastError = e.message;
      // quota dépassé : tente de faire de la place en purgeant les vieux snapshots
      if (/quota|exceeded/i.test(e.message || '')) {
        this._pruneSnapshots(0);
        try { localStorage.setItem(this.KEY, JSON.stringify(s)); return { ok: true, recovered: true }; } catch (e2) { this._lastError = e2.message; }
      }
      return { ok: false, error: e.message };
    }
  },

  /* ----- SNAPSHOTS AUTOMATIQUES (filet de sécurité anti-perte) -----
     À chaque séance terminée / import, on écrit une copie horodatée.
     Clé: rugby_v4_snap_<timestamp>. On en garde 5 maximum. */
  SNAP_PREFIX: 'rugby_v4_snap_',
  _snapshotKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(this.SNAP_PREFIX)) keys.push(k); }
    return keys.sort();
  },
  _latestSnapshot() { const k = this._snapshotKeys().pop(); return k ? localStorage.getItem(k) : null; },
  _pruneSnapshots(keep = 5) { const keys = this._snapshotKeys(); while (keys.length > keep) { const k = keys.shift(); try { localStorage.removeItem(k); } catch {} } },
  snapshot() {
    try {
      const data = localStorage.getItem(this.KEY);
      if (!data) return;
      localStorage.setItem(this.SNAP_PREFIX + Date.now(), data);
      this._pruneSnapshots(5);
    } catch { this._pruneSnapshots(2); }
  },
  listSnapshots() { return this._snapshotKeys().map(k => ({ key: k, date: new Date(+k.slice(this.SNAP_PREFIX.length)) })).reverse(); },
  restoreSnapshot(key) { const d = localStorage.getItem(key); if (!d) return { ok: false, error: 'Introuvable' }; try { JSON.parse(d); localStorage.setItem(this.KEY, d); return { ok: true }; } catch (e) { return { ok: false, error: e.message }; } },

  // Epley centralisé — une seule source de vérité
  epley(weight, reps) { return Math.round((weight || 0) * (1 + (reps || 1) / 30) * 10) / 10; },

  // Migration douce des anciens tests athlétiques (sprint10/20/30/40 → sprint@N,
  // et ajout de allBest/better aux entrées sans ces champs). Idempotente, non destructive.
  _migrateAthletics(s) {
    if (!s || !s.athleticPRs || s._athMigrated) return s;
    const lowerSet = new Set(['sprint10', 'sprint20', 'sprint30', 'sprint40', 'agility5105', 'ttest', 'illinois', 'shoulderMob']);
    const out = {};
    for (const [k, pr] of Object.entries(s.athleticPRs)) {
      let nk = k;
      const m = k.match(/^sprint(\d+)$/);
      if (m) nk = 'sprint@' + m[1];
      const better = pr.better || (lowerSet.has(k) ? 'low' : 'high');
      const hist = (pr.history || []).map(h => ({ date: h.date, value: h.value, avg: h.avg ?? h.value, attempts: h.attempts || [h.value] }));
      const allBest = hist.length ? (better === 'low' ? Math.min(...hist.map(h => h.value)) : Math.max(...hist.map(h => h.value))) : pr.value;
      out[nk] = { testId: nk, param: m ? +m[1] : (pr.param ?? null), unit: pr.unit, better, value: pr.value, allBest, date: pr.date, history: hist };
    }
    s.athleticPRs = out; s._athMigrated = true;
    return s;
  },

  defaults() {
    return {
      version: this.VERSION,
      profile: {
        weight: 65, targetWeight: 70, height: 178,
        age: null, sex: 'M',
        // mensurations (méthode ruban, cm) pour l'estimation de masse grasse — toutes optionnelles
        waist: null, neck: null, hip: null, restingHR: null,
        startDate: new Date().toISOString(),
        focus: 'rugby',
        health: { osgood: true, neckPain: true, posture: true },
        deezerPlaylistUrl: '', deezerPlaylistName: 'Ma playlist entraînement'
      },
      bodyLog: [],                // mesures corporelles : [{date, weight, waist, neck, hip, bodyFat, ffmi}]
      week: null,                 // override utilisateur du DEFAULT_WEEK (null = défaut)
      weightLog: [{ date: new Date().toISOString(), weight: 65 }],
      sessionLogs: [],            // séances complètes avec détail série
      exerciseNotes: {},          // { exId: [{date,text,sessionId}] }
      prs: {},                    // PR force : { "exId|equipKey": {weight, reps, est1rm, date, history:[...]} }
      athleticPRs: {},            // PR qualités : { testId: {value, unit, date, history:[...]} }
      fatigue: 5,
      globalMemos: [],
      nutrition: { log: [], goals: { kcal: 3100, protein: 140, carbs: 420, fat: 70 } },
      routineLog: [],             // mobilité/posture/prévention/méditation réalisées : [{date,type,id}]
      settings: { restAutoStart: true, soundOnTimer: true }
    };
  },

  migrate(old) {
    const d = this.defaults();
    if (old.profile) Object.assign(d.profile, {
      weight: old.profile.weight ?? 65,
      targetWeight: old.profile.targetWeight ?? 70,
      height: old.profile.height ?? 178,
      startDate: old.profile.startDate ?? d.profile.startDate,
      deezerPlaylistUrl: old.profile.deezerPlaylistUrl ?? '',
      deezerPlaylistName: old.profile.deezerPlaylistName ?? d.profile.deezerPlaylistName
    });
    if (old.profile?.health) d.profile.health = { ...d.profile.health, ...old.profile.health };
    if (old.profile?.focus) d.profile.focus = old.profile.focus;
    if (Array.isArray(old.weightLog) && old.weightLog.length) d.weightLog = old.weightLog;
    if (Array.isArray(old.sessionLogs)) d.sessionLogs = old.sessionLogs;
    if (old.exerciseNotes) d.exerciseNotes = old.exerciseNotes;
    if (old.nutrition) d.nutrition = old.nutrition;
    if (typeof old.fatigue === 'number') d.fatigue = old.fatigue;
    if (Array.isArray(old.globalMemos)) d.globalMemos = old.globalMemos;
    if (old.week) d.week = old.week;
    if (old.prs) d.prs = old.prs;
    if (old.athleticPRs) d.athleticPRs = old.athleticPRs;
    if (Array.isArray(old.routineLog)) d.routineLog = old.routineLog;
    if (Array.isArray(old.bodyLog)) d.bodyLog = old.bodyLog;
    if (old.settings) d.settings = { ...d.settings, ...old.settings };
    // Reconstruit les PR force depuis l'historique de séances migré
    d.prs = { ...this._rebuildPRsFromSessions(d.sessionLogs), ...d.prs };
    d._migratedFrom = 'v3';
    return d;
  },

  // Reconstruit les meilleurs PR force à partir des séances (utilisé en migration)
  _rebuildPRsFromSessions(sessions) {
    const prs = {};
    for (const sess of (sessions || [])) {
      for (const ex of (sess.exercises || [])) {
        const equipKey = ex.equipKey || 'default';
        const key = ex.id + '|' + equipKey;
        for (const set of (ex.sets || [])) {
          const reps = parseInt(set.reps) || 0;
          if (!(set.weight > 0 && reps > 0)) continue;
          const est = this.epley(set.weight, reps);
          if (!prs[key] || est > prs[key].est1rm) {
            const hist = prs[key] ? prs[key].history : [];
            hist.push({ date: sess.date, weight: set.weight, reps, est1rm: est });
            prs[key] = { exId: ex.id, equipKey, weight: set.weight, reps, est1rm: est, date: sess.date, history: hist.slice(-50) };
          }
        }
      }
    }
    return prs;
  },

  /* ----- WEIGHT ----- */
  logWeight(w) { const s = this.get(); s.weightLog.push({ date: new Date().toISOString(), weight: w }); s.profile.weight = w; return this.save(s); },

  /* ----- PROFILE ----- */
  getProfile() { return this.get().profile; },
  saveProfile(p) { const s = this.get(); s.profile = { ...s.profile, ...p }; return this.save(s); },

  /* ----- WEEK (programme) ----- */
  getWeek() { const s = this.get(); return s.week || DEFAULT_WEEK; },
  saveWeek(w) { const s = this.get(); s.week = w; return this.save(s); },

  /* ----- SESSIONS ----- */
  logSession(data) {
    const s = this.get();
    const entry = { ...data, id: Date.now(), date: new Date().toISOString() };
    s.sessionLogs.unshift(entry);
    if (s.sessionLogs.length > 200) s.sessionLogs = s.sessionLogs.slice(0, 200);
    for (const ex of (data.exercises || [])) {
      if (ex.note && ex.note.trim()) {
        if (!s.exerciseNotes[ex.id]) s.exerciseNotes[ex.id] = [];
        s.exerciseNotes[ex.id].unshift({ date: new Date().toISOString(), text: ex.note, sessionId: entry.id });
      }
      // auto-détection des PR force depuis les séries validées
      this._newPRs = this._newPRs || [];
      this._autoPR(s, ex);
    }
    const res = this.save(s);
    if (res.ok) this.snapshot();   // filet de sécurité après chaque séance
    return { id: entry.id, ...res };
  },

  _autoPR(s, ex) {
    const equipKey = ex.equipKey || 'default';
    const key = ex.id + '|' + equipKey;
    const done = (ex.sets || []).filter(x => x.done && x.weight > 0 && parseInt(x.reps) > 0);
    if (!done.length) return;
    for (const set of done) {
      const reps = parseInt(set.reps) || 1;
      const est = this.epley(set.weight, reps);
      const cur = s.prs[key];
      if (!cur || est > cur.est1rm) {
        const hist = cur ? cur.history : [];
        hist.push({ date: new Date().toISOString(), weight: set.weight, reps, est1rm: est });
        s.prs[key] = { exId: ex.id, equipKey, weight: set.weight, reps, est1rm: est, date: new Date().toISOString(), history: hist.slice(-50) };
        this._newPRs.push({ exId: ex.id, weight: set.weight, reps, est });
      }
    }
  },
  takeNewPRs() { const p = this._newPRs || []; this._newPRs = []; return p; },

  /* ----- PR FORCE (manuel + auto) ----- */
  // Clé matériel canonique : tri + jointure (même format partout → pas de doublon de PR)
  equipKey(profiles) {
    if (!profiles) return 'default';
    const arr = Array.isArray(profiles) ? profiles : [profiles];
    return arr.length ? [...arr].sort().join('+') : 'default';
  },
  // Libellé lisible pour une clé matériel (gère les clés composées "a+b")
  equipLabel(key) {
    if (!key || key === 'default') return 'Standard';
    return key.split('+').map(k => (typeof EQUIPMENT_PROFILES !== 'undefined' && EQUIPMENT_PROFILES[k]) ? EQUIPMENT_PROFILES[k].label : k).join(' + ');
  },
  setForcePR(exId, equipKey, weight, reps) {
    const s = this.get();
    const key = exId + '|' + (equipKey || 'default');
    const est = this.epley(weight, reps);
    const cur = s.prs[key];
    const hist = cur ? cur.history : [];
    hist.push({ date: new Date().toISOString(), weight, reps, est1rm: est });
    s.prs[key] = { exId, equipKey: equipKey || 'default', weight, reps, est1rm: est, date: new Date().toISOString(), history: hist.slice(-50) };
    return this.save(s);
  },
  getForcePRs() { return this.get().prs; },
  getForcePRsForExercise(exId) {
    const prs = this.get().prs;
    return Object.entries(prs).filter(([k]) => k.startsWith(exId + '|')).map(([k, v]) => v);
  },

  /* ----- QUALITÉS ATHLÉTIQUES -----
     storeKey = testId, ou "testId@param" pour un test paramétrique (ex. "sprint@30").
     attempts = tableau des essais du jour (1 ou plusieurs).
     Pour un test répétable, on enregistre un point daté = meilleur essai du jour,
     + on garde la moyenne de la séance. Sinon, un seul essai = évolution.
     better : 'high'|'low' pour savoir dans quel sens est le "meilleur". */
  setAthleticPR(storeKey, attempts, { unit, better = 'high', param = null } = {}) {
    const s = this.get();
    const vals = (Array.isArray(attempts) ? attempts : [attempts]).map(Number).filter(v => isFinite(v) && v > 0);
    if (!vals.length) return { ok: false, error: 'Aucune valeur' };
    const best = better === 'low' ? Math.min(...vals) : Math.max(...vals);
    const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;
    const cur = s.athleticPRs[storeKey];
    const hist = cur ? cur.history : [];
    const now = new Date().toISOString();
    hist.push({ date: now, value: best, avg, attempts: vals });
    // meilleur de tous les temps (toutes séances)
    const allBest = better === 'low' ? Math.min(...hist.map(h => h.value)) : Math.max(...hist.map(h => h.value));
    s.athleticPRs[storeKey] = { testId: storeKey, param, unit, better, value: best, allBest, date: now, history: hist.slice(-100) };
    return this.save(s);
  },
  getAthleticPRs() { return this.get().athleticPRs; },
  // Agrège les clés paramétriques (sprint@10, sprint@20…) sous leur testId de base pour l'affichage
  getAthleticByTest(testId) {
    const prs = this.getAthleticPRs();
    return Object.entries(prs).filter(([k]) => k === testId || k.startsWith(testId + '@')).map(([k, v]) => v);
  },

  /* ----- EXERCISE HISTORY ----- */
  getExHistory(exId) {
    const s = this.get(); const out = [];
    for (const sess of s.sessionLogs) {
      const ex = (sess.exercises || []).find(e => e.id === exId);
      if (ex) out.push({ date: sess.date, sets: ex.sets || [], pattern: ex.pattern || 'flat', note: ex.note || '', sessionId: sess.id, sessionRpe: sess.sessionRpe, equipKey: ex.equipKey });
    }
    return out.reverse();
  },
  getLastWeight(exId) {
    const hist = this.getExHistory(exId);
    if (!hist.length) return null;
    const last = hist[hist.length - 1];
    const weights = (last.sets || []).map(s => s.weight || 0).filter(w => w > 0);
    return weights.length ? Math.max(...weights) : null;
  },

  /* ----- SESSION HISTORY (journal) ----- */
  getSessions(limit = 60) { return this.get().sessionLogs.slice(0, limit); },
  getSession(id) { return this.get().sessionLogs.find(s => s.id === id) || null; },
  deleteSession(id) { const s = this.get(); s.sessionLogs = s.sessionLogs.filter(x => x.id !== id); return this.save(s); },
  sessionVolume(sess) { return (sess.exercises || []).reduce((a, ex) => a + (ex.sets || []).reduce((b, set) => b + (set.done ? (set.weight || 0) * (parseInt(set.reps) || 0) : 0), 0), 0); },

  /* ----- NOTES ----- */
  getExNotes(exId) { return (this.get().exerciseNotes[exId] || []).slice(0, 20); },
  addGlobalMemo(text) { const s = this.get(); s.globalMemos.unshift({ id: Date.now(), date: new Date().toISOString(), text }); this.save(s); },

  /* ----- ROUTINES (mobilité/posture/prévention/méditation) ----- */
  logRoutine(type, id) { const s = this.get(); s.routineLog.unshift({ date: new Date().toISOString(), type, id }); if (s.routineLog.length > 300) s.routineLog = s.routineLog.slice(0, 300); this.save(s); },
  getRoutineStreak(type) {
    const logs = this.get().routineLog.filter(r => !type || r.type === type);
    const days = new Set(logs.map(r => new Date(r.date).toDateString()));
    let streak = 0; const d = new Date();
    while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
    return streak;
  },

  /* ----- NUTRITION ----- */
  getTodayNutrition() { const s = this.get(); const t = new Date().toDateString(); return s.nutrition.log.find(d => new Date(d.date).toDateString() === t) || null; },
  saveTodayNutrition(day) { const s = this.get(); const t = new Date().toDateString(); const i = s.nutrition.log.findIndex(d => new Date(d.date).toDateString() === t); if (i >= 0) s.nutrition.log[i] = day; else s.nutrition.log.unshift(day); if (s.nutrition.log.length > 90) s.nutrition.log = s.nutrition.log.slice(0, 90); this.save(s); },
  getNutritionGoals() { return this.get().nutrition.goals; },
  saveNutritionGoals(g) { const s = this.get(); s.nutrition.goals = g; this.save(s); },

  /* ----- COMPOSITION CORPORELLE ----- */
  logBody(entry) {
    const s = this.get();
    const rec = { date: new Date().toISOString(), ...entry };
    s.bodyLog.unshift(rec);
    if (s.bodyLog.length > 200) s.bodyLog = s.bodyLog.slice(0, 200);
    // garde aussi le poids dans le weightLog pour la cohérence des courbes
    if (entry.weight) { s.weightLog.push({ date: rec.date, weight: entry.weight }); s.profile.weight = entry.weight; }
    return this.save(s);
  },
  getBodyLog() { return this.get().bodyLog || []; },
  getLatestBody() { const b = this.getBodyLog(); return b.length ? b[0] : null; },

  /* ----- FATIGUE ----- */
  setFatigue(n) { const s = this.get(); s.fatigue = n; this.save(s); },
  getFatigue() { return this.get().fatigue || 5; },

  /* ----- SETTINGS ----- */
  getSettings() { return this.get().settings; },
  saveSettings(x) { const s = this.get(); s.settings = { ...s.settings, ...x }; this.save(s); },

  /* ----- IMPORT / EXPORT ----- */
  exportData() {
    const data = this.get();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `myfit-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  },
  importMerge(json) {
    try {
      const inc = JSON.parse(json);
      if (!inc.profile) return { ok: false, error: 'Fichier invalide' };
      const cur = this.get();
      const existIds = new Set(cur.sessionLogs.map(s => s.id));
      const newSess = (inc.sessionLogs || []).filter(s => !existIds.has(s.id));
      const existDates = new Set(cur.weightLog.map(w => w.date));
      const newW = (inc.weightLog || []).filter(w => !existDates.has(w.date));
      const mergedNotes = { ...cur.exerciseNotes };
      for (const [exId, notes] of Object.entries(inc.exerciseNotes || {})) {
        mergedNotes[exId] = ([...(mergedNotes[exId] || []), ...notes]).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 50);
      }
      const merged = {
        ...cur, profile: inc.profile,
        week: inc.week ?? cur.week,
        calendarPlans: { ...(cur.calendarPlans || {}), ...(inc.calendarPlans || {}) },
        weightLog: [...cur.weightLog, ...newW].sort((a, b) => new Date(a.date) - new Date(b.date)),
        sessionLogs: [...newSess, ...cur.sessionLogs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 200),
        exerciseNotes: mergedNotes,
        prs: { ...cur.prs, ...(inc.prs || {}) },
        athleticPRs: { ...cur.athleticPRs, ...(inc.athleticPRs || {}) },
        globalMemos: [...(inc.globalMemos || []), ...cur.globalMemos].slice(0, 200),
        routineLog: [...(inc.routineLog || []), ...cur.routineLog].slice(0, 300)
      };
      this.snapshot();
      const res = this.save(merged);
      if (!res.ok) return { ok: false, error: res.error };
      return { ok: true, added: { sessions: newSess.length, weights: newW.length } };
    } catch (e) { return { ok: false, error: e.message }; }
  },
  importReplace(json) { try { const inc = JSON.parse(json); if (!inc.profile) return { ok: false, error: 'Fichier invalide' }; this.snapshot(); return this.save(inc); } catch (e) { return { ok: false, error: e.message }; } },
  reset() { this.snapshot(); localStorage.removeItem(this.KEY); location.reload(); }
};

/* ---------------------------------------------------------------
   PROGRAM ENGINE — génère une séance selon template + matériel + santé
   --------------------------------------------------------------- */
const ProgramEngine = {
  // Compte combien de fois chaque exercice a été fait récemment (pour la rotation)
  _recentUsage(lookback = 8) {
    const counts = {};
    for (const sess of Storage.getSessions(lookback)) {
      for (const ex of (sess.exercises || [])) counts[ex.id] = (counts[ex.id] || 0) + 1;
    }
    return counts;
  },
  // Sélectionne les exercices d'un template filtrés par matériel dispo et santé.
  // rotate: décale le choix pour varier d'une séance à l'autre (anti-monotonie).
  buildSession(templateKey, equipProfiles, opts = {}) {
    const tpl = SESSION_TEMPLATES[templateKey];
    if (!tpl) return null;
    const profile = Storage.getProfile();
    const osgood = profile.health?.osgood;
    const usage = opts.block == null && opts.rotate !== false ? this._recentUsage() : {};
    const picks = [];
    const used = new Set();
    for (const slot of tpl.slots) {
      const filter = ROLE_FILTERS[slot.role];
      if (!filter) continue;
      let candidates = Object.keys(EXERCISE_DB).filter(id => {
        const ex = EXERCISE_DB[id];
        if (used.has(id)) return false;
        if (!filter(ex)) return false;
        const exProfiles = ex.equipmentProfiles || [];
        const matchDirect = exProfiles.some(p => equipProfiles.includes(p));
        const matchVariant = (ex.variants || []).some(v => (v.equipmentProfiles || []).some(p => equipProfiles.includes(p)));
        return matchDirect || matchVariant;
      });
      // Score composite : impact genou (si Osgood) puis fraîcheur (moins vu récemment = prioritaire)
      const kneeScore = ex => ({ faible: 0, modere: 1, eleve: 2 }[ex.kneeImpact] ?? 1);
      candidates.sort((a, b) => {
        const ea = EXERCISE_DB[a], eb = EXERCISE_DB[b];
        if (osgood) { const d = kneeScore(ea) - kneeScore(eb); if (d !== 0) return d; }
        const u = (usage[a] || 0) - (usage[b] || 0);      // le moins utilisé d'abord → rotation
        if (u !== 0) return u;
        return a.localeCompare(b);                          // stable
      });
      if (opts.block != null && candidates.length) {
        const impact = osgood ? kneeScore(EXERCISE_DB[candidates[0]]) : null;
        const eligible = osgood ? candidates.filter(id => kneeScore(EXERCISE_DB[id]) === impact) : candidates;
        const offset = ((opts.block % eligible.length) + eligible.length) % eligible.length;
        candidates = eligible.slice(offset).concat(eligible.slice(0, offset));
      }
      const chosen = candidates.slice(0, slot.pick);
      chosen.forEach(id => { used.add(id); picks.push({ id, slotLabel: slot.label, role: slot.role }); });
    }
    return { templateKey, label: tpl.label, warmup: tpl.warmup, exercises: picks.map(p => ({ ...p, equipProfiles })) };
  },

  // Alternatives pour remplacer un exercice (blessure, matériel, préférence) :
  //  - variants : les variantes déclarées de l'exercice (même mouvement, autre matériel/charge)
  //  - swaps    : d'AUTRES exercices remplissant le même rôle, dispo avec le matériel courant
  // Trie les swaps par impact genou croissant si Osgood actif (utile en cas de gêne).
  alternativesFor(exId, role, equipProfiles) {
    const base = EXERCISE_DB[exId];
    const osgood = Storage.getProfile().health?.osgood;
    const variants = (base?.variants || []).map((v, i) => ({ ...v, index: i }));
    let swaps = [];
    const filter = role && ROLE_FILTERS[role];
    if (filter) {
      swaps = Object.keys(EXERCISE_DB).filter(id => {
        if (id === exId) return false;
        const ex = EXERCISE_DB[id];
        if (!filter(ex)) return false;
        const exProfiles = ex.equipmentProfiles || [];
        const matchDirect = exProfiles.some(p => equipProfiles.includes(p));
        const matchVariant = (ex.variants || []).some(v => (v.equipmentProfiles || []).some(p => equipProfiles.includes(p)));
        return matchDirect || matchVariant;
      });
    }
    const kneeScore = ex => ({ faible: 0, modere: 1, eleve: 2 }[ex.kneeImpact] ?? 1);
    swaps.sort((a, b) => { const ea = EXERCISE_DB[a], eb = EXERCISE_DB[b]; if (osgood) { const d = kneeScore(ea) - kneeScore(eb); if (d !== 0) return d; } return (EXERCISE_DB[a].name).localeCompare(EXERCISE_DB[b].name); });
    return { variants, swaps };
  },

  // Résout quel "affichage" montrer pour un exercice selon le matériel (exercice de base ou variante)
  resolveForEquipment(exId, equipProfiles, variantIdx) {
    const ex = EXERCISE_DB[exId];
    if (!ex) return null;
    // Choix EXPLICITE d'une variante par l'utilisateur : il prime sur l'auto-résolution.
    if (variantIdx != null && ex.variants && ex.variants[variantIdx]) {
      return { name: ex.variants[variantIdx].name, isVariant: true, base: ex, variantIdx };
    }
    const direct = (ex.equipmentProfiles || []).some(p => equipProfiles.includes(p));
    if (direct) return { name: ex.name, isVariant: false, base: ex };
    const variant = (ex.variants || []).find(v => (v.equipmentProfiles || []).some(p => equipProfiles.includes(p)));
    if (variant) return { name: variant.name, isVariant: true, base: ex };
    return { name: ex.name, isVariant: false, base: ex };
  }
};

/* ---------------------------------------------------------------
   COACH — moteur local de recommandations (remplace l'IA externe)
   100% sur l'appareil, aucune donnée transmise.
   --------------------------------------------------------------- */
const Coach = {
  // Prédit des séries pour un exercice (EMA + vélocité + RPE + fatigue + deload)
  predictSets(exId, pattern = 'flat') {
    const ex = EXERCISE_DB[exId];
    if (!ex) return [];
    const hist = Storage.getExHistory(exId);
    const fatigue = Storage.getFatigue();
    const fatigMult = fatigue > 7 ? 0.95 : fatigue > 5 ? 1.0 : 1.02;
    const step = ex.progressionRate || 2.5;
    let baseWeight = ex.baseWeight || 0;
    if (hist.length >= 2 && step > 0) {
      const maxW = hist.slice(-6).map(h => Math.max(...(h.sets || []).map(s => s.weight || 0), 0));
      let ema = maxW[0];
      for (let i = 1; i < maxW.length; i++) ema = 0.35 * maxW[i] + 0.65 * ema;
      const vel = maxW.length >= 2 ? (maxW[maxW.length - 1] - maxW[0]) / (maxW.length - 1) : step;
      const lastRpe = hist[hist.length - 1]?.sessionRpe || 7;
      const rpeMult = lastRpe <= 6 ? 1.06 : lastRpe <= 7.5 ? 1.025 : lastRpe <= 8.5 ? 1.0 : 0.95;
      baseWeight = Math.round((ema + vel * rpeMult * fatigMult) / step) * step;
      baseWeight = Math.max(ex.baseWeight || 0, baseWeight);
    }
    // DELOAD : si détecté, on applique réellement -10% aux charges prescrites
    if (step > 0 && this.shouldDeload(Storage.getSessions(6))) {
      baseWeight = Math.max(ex.baseWeight || 0, Math.round((baseWeight * 0.9) / step) * step);
    }
    const sets = parseInt(ex.sets) || 4;
    const reps = ex.reps;
    const repsPlus = n => { const base = parseInt(reps); return Number.isFinite(base) ? String(base + n) : reps; };
    const mk = (w, r) => ({ weight: Math.max(0, w || 0), reps: r, rpe: 7, done: false });
    switch (pattern) {
      case 'pyramid': { const mid = Math.ceil(sets / 2); return Array.from({ length: sets }, (_, i) => { const dd = Math.abs(i - (mid - 1)); const w = step ? Math.round((baseWeight * (1 - dd * 0.07)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); }); }
      case 'ascending': return Array.from({ length: sets }, (_, i) => { const w = step ? Math.round((baseWeight * (0.82 + i * 0.06)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); });
      case 'descending': return Array.from({ length: sets }, (_, i) => { const w = step ? Math.round((baseWeight * (1 - i * 0.06)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); });
      case 'drop': return Array.from({ length: sets }, (_, i) => { const last = i === sets - 1; const w = last && step ? Math.round(baseWeight * 0.75 / step) * step : baseWeight; const r = last ? repsPlus(4) : reps; return mk(Math.max(ex.baseWeight || 0, w), r); });
      default: return Array.from({ length: sets }, () => mk(baseWeight, reps));
    }
  },

  est1RM(weight, reps) { return Storage.epley(weight, reps); },

  /* ----- OUTILS HALTÉRO ----- */
  // Table des %1RM (standard) : poids & reps estimées par pourcentage
  oneRMTable(est1rm) {
    const rows = [[100, 1], [95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [65, 15], [60, 18]];
    return rows.map(([pct, reps]) => ({ pct, reps, weight: Math.round((est1rm * pct / 100) * 2) / 2 }));
  },
  // Séries d'échauffement en rampe vers une charge de travail (barre + paliers)
  warmupRamp(workWeight, bar = 20) {
    if (!(workWeight > bar)) return [];
    const steps = [[0.4, 5], [0.6, 3], [0.8, 2], [0.9, 1]];
    const out = [{ label: 'Barre à vide', weight: bar, reps: 8 }];
    for (const [pct, reps] of steps) {
      const w = Math.max(bar, Math.round((workWeight * pct) / 2.5) * 2.5);
      if (w < workWeight && w > bar) out.push({ label: Math.round(pct * 100) + '%', weight: w, reps });
    }
    return out;
  },
  // Calculateur de disques : quels disques par côté pour une charge donnée
  plateMath(target, bar = 20, available = [25, 20, 15, 10, 5, 2.5, 1.25]) {
    let perSide = (target - bar) / 2;
    if (perSide < 0) return { ok: false, perSide: 0, plates: [], note: 'Charge < barre' };
    const plates = [];
    for (const p of available) { while (perSide >= p - 1e-9) { plates.push(p); perSide = Math.round((perSide - p) * 100) / 100; } }
    return { ok: Math.abs(perSide) < 1e-6, perSide: perSide, plates, bar };
  },

  // Meilleur 1RM estimé connu pour un exercice (toutes variantes matériel), sinon null
  bestKnown1RM(exId) {
    const prs = Storage.getForcePRsForExercise(exId);
    if (!prs.length) return null;
    return Math.max(...prs.map(p => p.est1rm || 0)) || null;
  },

  // Méthodes disponibles pour un exercice selon l'objectif du jour (template.focus)
  schemesForTemplate(templateKey) {
    const tpl = SESSION_TEMPLATES[templateKey];
    const focuses = (tpl && tpl.focus) || ['force'];
    const seen = new Set();
    const order = [];
    for (const f of focuses) for (const sk of (SCHEMES_BY_FOCUS[f] || [])) if (!seen.has(sk)) { seen.add(sk); order.push(sk); }
    // complète avec les méthodes de base si vide
    ['straight', 'ascending', 'descending', 'pyramid', 'drop'].forEach(sk => { if (!seen.has(sk)) { seen.add(sk); order.push(sk); } });
    return order;
  },

  // Génère les séries selon une MÉTHODE (set scheme). Ancre les charges sur le 1RM connu
  // (via %1RM) si dispo ; sinon retombe sur la prédiction EMA historique.
  schemeSets(exId, schemeKey) {
    const ex = EXERCISE_DB[exId]; if (!ex) return [];
    const sc = (typeof SET_SCHEMES !== 'undefined' && SET_SCHEMES[schemeKey]) || null;
    if (!sc) return this.predictSets(exId, schemeKey);   // rétrocompat : clé = ancien pattern
    const step = ex.progressionRate || 0;
    const nSets = sc.sets || parseInt(ex.sets) || 4;
    const repsArr = String(sc.reps).includes('/') ? String(sc.reps).split('/') : null;
    const defReps = repsArr ? null : sc.reps;
    const oneRM = this.bestKnown1RM(exId);
    const round = w => step ? Math.max(ex.baseWeight || 0, Math.round(w / step) * step) : Math.max(0, Math.round(w));
    // charge de référence : 1RM connu, sinon on déduit un "1RM pseudo" depuis la prédiction EMA
    let ref1RM = oneRM;
    if (!ref1RM) { const p = this.predictSets(exId, 'flat'); const w = p.length ? Math.max(...p.map(s => s.weight || 0)) : 0; ref1RM = w > 0 ? Storage.epley(w, parseInt(ex.reps) || 5) : 0; }
    // fatigue + deload appliqués au pourcentage effectif
    const fatigue = Storage.getFatigue();
    const fatigMult = fatigue > 7 ? 0.95 : 1.0;
    const deload = this.shouldDeload(Storage.getSessions(6)) ? 0.9 : 1.0;
    const pctAt = i => {
      const { pctMin = 75, pctMax = 85 } = sc.intensity || {};
      const t = nSets <= 1 ? 1 : i / (nSets - 1);
      switch (sc.loadShape) {
        case 'ascending': return pctMin + (pctMax - pctMin) * t;
        case 'descending': return pctMax - (pctMax - pctMin) * t;
        case 'pyramid': { const mid = (nSets - 1) / 2; const d = 1 - Math.abs(i - mid) / (mid || 1); return pctMin + (pctMax - pctMin) * d; }
        case 'wave': { const w = i % 3; return pctMax - (pctMax - pctMin) * (w / 2); }
        case 'drop': return i === nSets - 1 ? pctMin * 0.8 : pctMax;
        default: return (pctMin + pctMax) / 2;
      }
    };
    const showPct = step > 0 && ref1RM > 0;   // le % n'a de sens que sur un exercice chargé avec 1RM connu
    return Array.from({ length: nSets }, (_, i) => {
      const reps = repsArr ? (repsArr[i] || repsArr[repsArr.length - 1]) : defReps;
      let weight = 0;
      if (step && ref1RM > 0) weight = round(ref1RM * (pctAt(i) / 100) * fatigMult * deload);
      const o = { weight, reps, rpe: 7, done: false };
      if (showPct) o.pct = Math.round(pctAt(i));
      return o;
    });
  },

  shouldDeload(sessions) {
    if (!sessions || sessions.length < 4) return false;
    const r = sessions.slice(0, 4);
    return r.filter(s => (s.sessionRpe || 7) >= 8.5).length >= 3 || r.filter(s => !s.completed).length >= 2;
  },

  weekAnalysis(sessions) {
    if (!sessions || !sessions.length) return { avgRpe: '—', recommendation: 'Commence le suivi pour des recommandations personnalisées.' };
    const avg = (sessions.map(s => s.sessionRpe || 7).reduce((a, b) => a + b, 0) / sessions.length).toFixed(1);
    let rec = '';
    if (+avg > 8.5) rec = '🔴 Semaine très chargée — deload conseillé (charges −10%).';
    else if (+avg > 7.5) rec = '🟡 Bonne intensité — maintiens, ajoute une série si tu te sens bien.';
    else if (+avg < 6) rec = '🟢 Trop facile — augmente les charges de 5-8%.';
    else rec = '✅ Progression optimale — continue.';
    return { avgRpe: avg, recommendation: rec };
  },

  // Conseil local sur une séance (zéro appel réseau)
  sessionInsight(templateKey, equipProfiles) {
    const fatigue = Storage.getFatigue();
    const profile = Storage.getProfile();
    const parts = [];
    if (fatigue >= 8) parts.push('Fatigue élevée : réduis les charges de ~5-10% et privilégie la qualité technique.');
    else if (fatigue <= 3) parts.push('Tu es frais : c\'est le bon jour pour viser un record sur le mouvement principal.');
    const tpl = SESSION_TEMPLATES[templateKey];
    if (tpl && (tpl.slots || []).some(s => ['jump', 'sprint', 'agility'].includes(s.role)) && profile.health?.osgood) {
      parts.push('Osgood-Schlatter : atterrissages amortis, volume de sauts modéré, stop si douleur genou >3/10.');
    }
    if (equipProfiles.includes('poids-du-corps') && !equipProfiles.includes('salle')) {
      parts.push('Mode poids du corps : augmente les reps et ralentis le tempo pour compenser l\'absence de charge.');
    }
    if (!parts.length) parts.push('Séance équilibrée. Échauffe-toi, respecte les temps de repos, note ton RPE pour affiner les prochaines prédictions.');
    return parts.join(' ');
  },

  /* ----- PROJECTIONS DE CAPACITÉS (tendance linéaire sur l'historique) -----
     Régression linéaire simple (moindres carrés) sur les points {t(jours), valeur}.
     Renvoie la valeur projetée à +N semaines + un indice de confiance (R²).
     Honnête : une projection n'est fiable qu'avec assez de points et une vraie tendance. */
  _linReg(points) {
    // points: [{x, y}] x en jours depuis le 1er point
    const n = points.length; if (n < 2) return null;
    const sx = points.reduce((a, p) => a + p.x, 0), sy = points.reduce((a, p) => a + p.y, 0);
    const mx = sx / n, my = sy / n;
    let num = 0, den = 0, ssTot = 0;
    for (const p of points) { num += (p.x - mx) * (p.y - my); den += (p.x - mx) ** 2; ssTot += (p.y - my) ** 2; }
    if (den === 0) return { slope: 0, intercept: my, r2: 0 };
    const slope = num / den, intercept = my - slope * mx;
    let ssRes = 0; for (const p of points) { const pred = slope * p.x + intercept; ssRes += (p.y - pred) ** 2; }
    const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
    return { slope, intercept, r2 };
  },
  _projectSeries(hist, valueKey, weeks) {
    // hist: [{date, <valueKey>}] trié croissant
    const pts = hist.filter(h => h[valueKey] != null).map(h => ({ x: (new Date(h.date) - new Date(hist[0].date)) / 86400000, y: +h[valueKey] }));
    const reg = this._linReg(pts); if (!reg) return null;
    const lastX = pts[pts.length - 1].x;
    const projected = reg.slope * (lastX + weeks * 7) + reg.intercept;
    const perWeek = reg.slope * 7;
    return { current: pts[pts.length - 1].y, projected: Math.round(projected * 10) / 10, perWeek: Math.round(perWeek * 100) / 100, r2: Math.round(reg.r2 * 100) / 100, points: pts.length };
  },
  // Projette le 1RM d'un exercice à +weeks semaines.
  // On NE mélange PAS les matériels (barre ≠ haltères = échelles différentes) :
  // on projette sur la variante la mieux documentée (plus d'historique, puis 1RM max).
  projectForce(exId, weeks = 8) {
    const prs = Storage.getForcePRsForExercise(exId);
    if (!prs.length) return null;
    const best = prs.slice().sort((a, b) => (b.history.length - a.history.length) || (b.est1rm - a.est1rm))[0];
    const hist = (best.history || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    return this._projectSeries(hist, 'est1rm', weeks);
  },
  // Projette une qualité athlétique (détente, sprint…) à +weeks semaines
  projectAthletic(testId, weeks = 8) {
    const pr = Storage.getAthleticPRs()[testId]; if (!pr) return null;
    return this._projectSeries(pr.history || [], 'value', weeks);
  },
  // Projette le poids de corps à +weeks semaines
  projectBodyWeight(weeks = 8) {
    const wl = Storage.get().weightLog || [];
    return this._projectSeries(wl.slice(-20), 'weight', weeks);
  }
};

/* ---------------------------------------------------------------
   BODY — composition corporelle & longévité, formules validées.
   Chaque méthode indique sa source et ses limites. Aucune ne remplace
   une mesure clinique (DEXA, impédancemétrie médicale).
   --------------------------------------------------------------- */
const Body = {
  // IMC (indicatif ; peu pertinent pour un athlète musclé — on l'affiche avec cette réserve)
  bmi(weightKg, heightCm) { if (!(weightKg > 0 && heightCm > 0)) return null; return Math.round((weightKg / ((heightCm / 100) ** 2)) * 10) / 10; },

  // Masse grasse % — méthode ruban U.S. Navy (Hodgdon & Beckett, 1984).
  // Homme : 495 / (1.0324 − 0.19077·log10(taille−cou) + 0.15456·log10(hauteur)) − 450
  // Femme : ajoute le tour de hanches. Mesures en cm. Erreur type ~3-4% vs DEXA.
  bodyFatNavy({ sex = 'M', heightCm, neck, waist, hip }) {
    if (!(heightCm > 0 && neck > 0 && waist > 0)) return null;
    let bf;
    if (sex === 'F') {
      if (!(hip > 0)) return null;
      bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(heightCm)) - 450;
    } else {
      if (!(waist - neck > 0)) return null;
      bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(heightCm)) - 450;
    }
    if (!isFinite(bf)) return null;
    return Math.max(2, Math.min(60, Math.round(bf * 10) / 10));
  },

  // Masse maigre / grasse (kg) à partir du %MG
  masses(weightKg, bodyFatPct) {
    if (!(weightKg > 0 && bodyFatPct != null)) return null;
    const fat = Math.round(weightKg * bodyFatPct / 100 * 10) / 10;
    const lean = Math.round((weightKg - fat) * 10) / 10;
    return { fat, lean };
  },

  // FFMI — Fat-Free Mass Index (Kouri 1995). Normalise la masse maigre à la taille.
  // FFMI = masse maigre(kg) / taille(m)² ; version normalisée ajustée à 1,80 m.
  // Repère : ~19 moyen, ~22 bien entraîné, ~25 limite naturelle (hommes).
  ffmi(leanKg, heightCm) {
    if (!(leanKg > 0 && heightCm > 0)) return null;
    const h = heightCm / 100;
    const raw = leanKg / (h * h);
    const normalized = raw + 6.1 * (1.8 - h);
    return { raw: Math.round(raw * 10) / 10, normalized: Math.round(normalized * 10) / 10 };
  },

  // Masse musculaire squelettique estimée (kg) — équation de Lee et al. (2000),
  // version simplifiée taille/sexe/âge (approx. ; la version complète utilise des circonférences).
  skeletalMuscleMass({ weightKg, heightCm, bodyFatPct, sex = 'M', age }) {
    const m = this.masses(weightKg, bodyFatPct);
    if (!m) return null;
    // ~50-55% de la masse maigre est du muscle squelettique chez l'adulte entraîné
    const frac = sex === 'F' ? 0.48 : 0.54;
    return Math.round(m.lean * frac * 10) / 10;
  },

  // "Âge de forme" (fitness age) — proxy via VO2max estimé (sans course test).
  // VO2max non-exercice (Jurca et al. 2005, simplifié) à partir de FC repos, âge, sexe, IMC.
  // L'âge de forme = âge auquel ce VO2max correspond à la moyenne de population.
  estVO2max({ age, sex = 'M', restingHR, bmi }) {
    if (!(age > 0 && restingHR > 0 && bmi > 0)) return null;
    // modèle linéaire simplifié ; valeurs en ml/kg/min
    let v = 54 - 0.3 * age - 0.25 * restingHR - 0.3 * (bmi - 22) + (sex === 'M' ? 4 : 0);
    v = Math.max(20, Math.min(70, v));
    return Math.round(v * 10) / 10;
  },
  fitnessAge({ vo2max, sex = 'M' }) {
    if (!(vo2max > 0)) return null;
    // VO2max moyen ~45 (H) / 38 (F) à 25 ans, déclin ~0.4/an. On inverse.
    const base = sex === 'F' ? 38 : 45;
    const age = 25 + (base - vo2max) / 0.4;
    return Math.max(18, Math.min(80, Math.round(age)));
  },

  // Calcule tout ce qui est possible depuis un profil + dernière mesure
  analyze(profile, body) {
    const weightKg = (body && body.weight) || profile.weight;
    const out = { bmi: this.bmi(weightKg, profile.height), weightKg };
    const bf = (body && body.bodyFat != null) ? body.bodyFat
      : this.bodyFatNavy({ sex: profile.sex, heightCm: profile.height, neck: (body && body.neck) || profile.neck, waist: (body && body.waist) || profile.waist, hip: (body && body.hip) || profile.hip });
    if (bf != null) {
      out.bodyFat = bf;
      const m = this.masses(weightKg, bf); out.fatMass = m.fat; out.leanMass = m.lean;
      const f = this.ffmi(m.lean, profile.height); out.ffmi = f ? f.normalized : null;
      out.muscleMass = this.skeletalMuscleMass({ weightKg, heightCm: profile.height, bodyFatPct: bf, sex: profile.sex, age: profile.age });
    }
    const rhr = (body && body.restingHR) || profile.restingHR;
    if (profile.age && rhr && out.bmi) {
      out.vo2max = this.estVO2max({ age: profile.age, sex: profile.sex, restingHR: rhr, bmi: out.bmi });
      if (out.vo2max) out.fitnessAge = this.fitnessAge({ vo2max: out.vo2max, sex: profile.sex });
    }
    return out;
  }
};

if (typeof module !== 'undefined') module.exports = { Storage, ProgramEngine, Coach, Body };
