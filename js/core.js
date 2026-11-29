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

  get() {
    try {
      const r = localStorage.getItem(this.KEY);
      if (r) return JSON.parse(r);
      // migration depuis l'ancienne version si présente
      const legacy = localStorage.getItem(this.LEGACY_KEY);
      if (legacy) {
        const migrated = this.migrate(JSON.parse(legacy));
        this.save(migrated);
        return migrated;
      }
      return this.defaults();
    } catch { return this.defaults(); }
  },

  save(s) { try { localStorage.setItem(this.KEY, JSON.stringify(s)); return true; } catch { return false; } },

  defaults() {
    return {
      version: this.VERSION,
      profile: {
        weight: 65, targetWeight: 70, height: 178,
        startDate: new Date().toISOString(),
        focus: 'rugby',
        health: { osgood: true, neckPain: true, posture: true },
        deezerPlaylistUrl: '', deezerPlaylistName: 'Ma playlist entraînement'
      },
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
    if (Array.isArray(old.weightLog) && old.weightLog.length) d.weightLog = old.weightLog;
    if (Array.isArray(old.sessionLogs)) d.sessionLogs = old.sessionLogs;
    if (old.exerciseNotes) d.exerciseNotes = old.exerciseNotes;
    if (old.nutrition) d.nutrition = old.nutrition;
    if (typeof old.fatigue === 'number') d.fatigue = old.fatigue;
    if (Array.isArray(old.globalMemos)) d.globalMemos = old.globalMemos;
    // reconstruire les PR force depuis l'historique migré
    d._migratedFrom = 'v3';
    return d;
  },

  /* ----- WEIGHT ----- */
  logWeight(w) { const s = this.get(); s.weightLog.push({ date: new Date().toISOString(), weight: w }); s.profile.weight = w; this.save(s); },

  /* ----- PROFILE ----- */
  getProfile() { return this.get().profile; },
  saveProfile(p) { const s = this.get(); s.profile = { ...s.profile, ...p }; this.save(s); },

  /* ----- WEEK (programme) ----- */
  getWeek() { const s = this.get(); return s.week || DEFAULT_WEEK; },
  saveWeek(w) { const s = this.get(); s.week = w; this.save(s); },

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
      this._autoPR(s, ex);
    }
    this.save(s);
    return entry.id;
  },

  _autoPR(s, ex) {
    const equipKey = ex.equipKey || 'default';
    const key = ex.id + '|' + equipKey;
    const done = (ex.sets || []).filter(x => x.done && x.weight > 0 && parseInt(x.reps) > 0);
    if (!done.length) return;
    for (const set of done) {
      const reps = parseInt(set.reps) || 1;
      const est = Math.round(set.weight * (1 + reps / 30) * 10) / 10; // Epley
      const cur = s.prs[key];
      if (!cur || est > cur.est1rm) {
        const hist = cur ? cur.history : [];
        hist.push({ date: new Date().toISOString(), weight: set.weight, reps, est1rm: est });
        s.prs[key] = { exId: ex.id, equipKey, weight: set.weight, reps, est1rm: est, date: new Date().toISOString(), history: hist.slice(-50) };
      }
    }
  },

  /* ----- PR FORCE (manuel + auto) ----- */
  equipKeyFor(exId, equipProfile) { return equipProfile || 'default'; },
  setForcePR(exId, equipKey, weight, reps) {
    const s = this.get();
    const key = exId + '|' + (equipKey || 'default');
    const est = Math.round(weight * (1 + reps / 30) * 10) / 10;
    const cur = s.prs[key];
    const hist = cur ? cur.history : [];
    hist.push({ date: new Date().toISOString(), weight, reps, est1rm: est });
    s.prs[key] = { exId, equipKey: equipKey || 'default', weight, reps, est1rm: est, date: new Date().toISOString(), history: hist.slice(-50) };
    this.save(s);
  },
  getForcePRs() { return this.get().prs; },
  getForcePRsForExercise(exId) {
    const prs = this.get().prs;
    return Object.entries(prs).filter(([k]) => k.startsWith(exId + '|')).map(([k, v]) => v);
  },

  /* ----- PR QUALITÉS ATHLÉTIQUES ----- */
  setAthleticPR(testId, value, unit) {
    const s = this.get();
    const cur = s.athleticPRs[testId];
    const hist = cur ? cur.history : [];
    hist.push({ date: new Date().toISOString(), value });
    s.athleticPRs[testId] = { testId, value, unit, date: new Date().toISOString(), history: hist.slice(-100) };
    this.save(s);
  },
  getAthleticPRs() { return this.get().athleticPRs; },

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
        weightLog: [...cur.weightLog, ...newW].sort((a, b) => new Date(a.date) - new Date(b.date)),
        sessionLogs: [...newSess, ...cur.sessionLogs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 200),
        exerciseNotes: mergedNotes,
        prs: { ...cur.prs, ...(inc.prs || {}) },
        athleticPRs: { ...cur.athleticPRs, ...(inc.athleticPRs || {}) },
        globalMemos: [...(inc.globalMemos || []), ...cur.globalMemos].slice(0, 200),
        routineLog: [...(inc.routineLog || []), ...cur.routineLog].slice(0, 300)
      };
      this.save(merged);
      return { ok: true, added: { sessions: newSess.length, weights: newW.length } };
    } catch (e) { return { ok: false, error: e.message }; }
  },
  importReplace(json) { try { const inc = JSON.parse(json); if (!inc.profile) return { ok: false, error: 'Fichier invalide' }; this.save(inc); return { ok: true }; } catch (e) { return { ok: false, error: e.message }; } },
  reset() { localStorage.removeItem(this.KEY); location.reload(); }
};

/* ---------------------------------------------------------------
   PROGRAM ENGINE — génère une séance selon template + matériel + santé
   --------------------------------------------------------------- */
const ProgramEngine = {
  // Sélectionne les exercices d'un template filtrés par matériel dispo et santé
  buildSession(templateKey, equipProfiles, opts = {}) {
    const tpl = SESSION_TEMPLATES[templateKey];
    if (!tpl) return null;
    const profile = Storage.getProfile();
    const osgood = profile.health?.osgood;
    const picks = [];
    const used = new Set();
    for (const slot of tpl.slots) {
      const filter = ROLE_FILTERS[slot.role];
      if (!filter) continue;
      let candidates = Object.keys(EXERCISE_DB).filter(id => {
        const ex = EXERCISE_DB[id];
        if (used.has(id)) return false;
        if (!filter(ex)) return false;
        // matériel : l'exercice ou une de ses variantes doit matcher le matériel dispo
        const exProfiles = ex.equipmentProfiles || [];
        const matchDirect = exProfiles.some(p => equipProfiles.includes(p));
        const matchVariant = (ex.variants || []).some(v => (v.equipmentProfiles || []).some(p => equipProfiles.includes(p)));
        return matchDirect || matchVariant;
      });
      // tri : si Osgood, pénalise l'impact genou élevé (le garde en dernier recours)
      candidates.sort((a, b) => {
        const ea = EXERCISE_DB[a], eb = EXERCISE_DB[b];
        if (osgood) {
          const score = ex => ({ faible: 0, modere: 1, eleve: 2 }[ex.kneeImpact] ?? 1);
          const d = score(ea) - score(eb);
          if (d !== 0) return d;
        }
        return 0;
      });
      const chosen = candidates.slice(0, slot.pick);
      chosen.forEach(id => {
        used.add(id);
        picks.push({ id, slotLabel: slot.label, role: slot.role });
      });
    }
    return {
      templateKey, label: tpl.label, warmup: tpl.warmup,
      exercises: picks.map(p => ({ ...p, equipProfiles }))
    };
  },

  // Résout quel "affichage" montrer pour un exercice selon le matériel (exercice de base ou variante)
  resolveForEquipment(exId, equipProfiles) {
    const ex = EXERCISE_DB[exId];
    if (!ex) return null;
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
  // Prédit des séries pour un exercice (EMA + vélocité + RPE + fatigue)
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
    const sets = parseInt(ex.sets) || 4;
    const reps = ex.reps;
    const mk = (w, r) => ({ weight: Math.max(0, w), reps: r, rpe: 7, done: false });
    switch (pattern) {
      case 'pyramid': { const mid = Math.ceil(sets / 2); return Array.from({ length: sets }, (_, i) => { const dd = Math.abs(i - (mid - 1)); const w = step ? Math.round((baseWeight * (1 - dd * 0.07)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); }); }
      case 'ascending': return Array.from({ length: sets }, (_, i) => { const w = step ? Math.round((baseWeight * (0.82 + i * 0.06)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); });
      case 'descending': return Array.from({ length: sets }, (_, i) => { const w = step ? Math.round((baseWeight * (1 - i * 0.06)) / step) * step : 0; return mk(Math.max(ex.baseWeight || 0, w), reps); });
      case 'drop': return Array.from({ length: sets }, (_, i) => { const last = i === sets - 1; const w = last && step ? Math.round(baseWeight * 0.75 / step) * step : baseWeight; const r = last ? String((parseInt(reps) || 8) + 4) : reps; return mk(Math.max(ex.baseWeight || 0, w), r); });
      default: return Array.from({ length: sets }, () => mk(baseWeight, reps));
    }
  },

  est1RM(weight, reps) { return Math.round(weight * (1 + reps / 30) * 10) / 10; },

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
  }
};

if (typeof module !== 'undefined') module.exports = { Storage, ProgramEngine, Coach };
