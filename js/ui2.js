/* =====================================================================
   UI2 — séance, chronos, records (PR), athlé, routines, méditation,
   stats, nutrition, profil, fiche exercice.
   ===================================================================== */

/* ===== SESSION ===== */
function startSession(dayIdx) {
  const week = Storage.getWeek();
  const day = week[dayIdx];
  const built = ProgramEngine.buildSession(day.template, curEquip);
  if (!built || !built.exercises.length) { toast('Aucun exercice pour ce matériel', 'warn'); return; }
  const equipKey = Storage.equipKey(curEquip);
  curSession = {
    dayIdx, dayLabel: day.label, startTime: Date.now(), equip: [...curEquip],
    exercises: built.exercises.map(item => ({
      id: item.id, equipKey,
      pattern: 'flat', sets: Coach.predictSets(item.id, 'flat'),
      note: '', expanded: false, slotLabel: item.slotLabel
    }))
  };
  renderSession(); nav('session');
}

let sessionTimerRaf = null;
function renderSession() {
  if (!curSession) return;
  const day = Storage.getWeek()[curSession.dayIdx];
  let html = `<div class="page-header"><div style="display:flex;justify-content:space-between;align-items:center">
    <div class="page-title" style="font-size:26px">${esc(day.label.toUpperCase())}</div>
    <div style="display:flex;align-items:center;gap:8px">
      <div id="sess-elapsed" style="font-family:var(--font-display);font-size:20px;color:var(--accent)" aria-label="Durée de la séance">00:00</div>
      <button class="btn btn-outline btn-xs" aria-label="Ouvrir les chronos" onclick="haptic();showChronoHub()">⏱</button>
    </div></div></div>
  <div class="px">
  <div id="rest-bar" class="rest-bar">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
      <span style="font-size:12px;color:var(--text2)">Repos</span>
      <div style="display:flex;align-items:center;gap:10px"><span id="rest-cd" class="rest-countdown">00:00</span>
        <button class="btn btn-ghost btn-xs" aria-label="Ajouter 15 secondes" onclick="RestTimer.add(15);">+15s</button>
        <button class="btn btn-ghost btn-xs" aria-label="Arrêter le repos" onclick="stopRest()">✕</button></div></div>
    <div class="prog-bg"><div class="prog-fill" id="rest-fill" style="width:100%"></div></div>
  </div>`;

  curSession.exercises.forEach((st, ei) => {
    const ex = EXERCISE_DB[st.id]; if (!ex) return;
    const resolved = ProgramEngine.resolveForEquipment(st.id, curSession.equip);
    const allDone = st.sets.length > 0 && st.sets.every(s => s.done);
    const doneCnt = st.sets.filter(s => s.done).length;
    html += `<div class="card" id="ex-card-${ei}" style="${allDone ? 'border-color:rgba(15,186,130,.3);' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;cursor:pointer" onclick="toggleExCard(${ei})">
        <div style="flex:1"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:14px;font-weight:500;${allDone ? 'color:var(--text2)' : ''}">${esc(resolved.name)}</span>
        ${allDone ? '<span class="badge badge-green" style="font-size:10px">✓</span>' : `<span style="font-size:11px;color:var(--text3)">${doneCnt}/${st.sets.length}</span>`}</div>
        <div style="font-size:11px;color:var(--text3);margin-top:1px">${esc(ex.sets)}×${esc(ex.reps)} · ${ex.rest}s repos · ${esc(ex.tempo)}</div></div>
        <div style="display:flex;align-items:center;gap:6px"><button class="btn btn-xs btn-outline" onclick="event.stopPropagation();haptic();showExDetail('${st.id}')">Guide</button><span style="color:var(--text3)">${st.expanded ? '▲' : '▼'}</span></div>
      </div>
      ${st.expanded ? `
      <div style="margin:10px 0 6px"><div class="input-label">Progression</div>
        <div class="pattern-chips">${['flat', 'ascending', 'descending', 'pyramid', 'drop'].map(p => `<div class="pattern-chip ${st.pattern === p ? 'active' : ''}" onclick="setPattern(${ei},'${p}')">${{ flat: 'Plat', ascending: 'Montée', descending: 'Descente', pyramid: 'Pyramide', drop: 'Drop' }[p]}</div>`).join('')}</div></div>
      <div style="display:flex;gap:6px;margin:6px 0"><button class="btn btn-xs ${st.tempoTimer ? 'btn-primary' : 'btn-outline'}" onclick="toggleTempoTimer(${ei})">⏱ TUT ${st.tempoTimer ? 'ON' : 'OFF'}</button>${st.tempoTimer ? `<button class="btn btn-xs btn-gold" onclick="runTempoTimer(${ei})">▶ Chronométrer</button>` : ''}</div>
      <div class="series-header"><span></span><span>POIDS</span><span>REPS</span><span>RPE</span><span></span></div>
      <div class="series-grid" id="series-grid-${ei}">${st.sets.map((set, si) => seriesRow(ei, si, set)).join('')}</div>
      <div style="display:flex;gap:6px;margin-top:8px"><button class="btn btn-outline btn-sm" style="flex:1" onclick="addSet(${ei})">+ Série</button>${st.sets.length > 1 ? `<button class="btn btn-outline btn-sm" onclick="removeSet(${ei})">− Série</button>` : ''}</div>
      <div style="margin-top:10px"><div class="input-label">Note</div><textarea class="input input-sm" rows="2" placeholder="Ressenti, technique, douleur genou…" id="ex-note-${ei}">${esc(st.note || '')}</textarea></div>
      <button class="btn btn-outline btn-full" style="margin-top:8px" onclick="haptic();startRest(${ex.rest})">⏱ Repos ${ex.rest}s</button>` : ''}
    </div>`;
  });

  html += `<div class="card" style="margin-top:6px"><div class="input-label" style="margin-bottom:6px">Difficulté globale (RPE)</div>
    <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-bottom:4px"><span>RPE</span><span id="sess-rpe-val" style="color:var(--accent);font-weight:600">7/10</span></div>
    <input type="range" min="1" max="10" value="7" id="sess-rpe" oninput="document.getElementById('sess-rpe-val').textContent=this.value+'/10'">
    <div style="font-size:11px;color:var(--text3);margin-top:8px">Note de séance</div>
    <textarea class="input input-sm" rows="2" placeholder="Points forts, fatigue…" id="sess-global-note" style="margin-top:6px"></textarea>
    <button class="btn btn-primary btn-full" style="margin-top:10px" onclick="haptic('success');finishSession()">Terminer la séance ✓</button>
    <button class="btn btn-ghost btn-full btn-sm" style="margin-top:4px;color:var(--text3)" onclick="if(confirm('Abandonner ?')){stopSessionTimer();curSession=null;nav('home')}">Abandonner</button>
  </div></div>`;
  document.getElementById('page-session').innerHTML = html;
  startSessionTimer();
}
function seriesRow(ei, si, set) {
  return `<div class="series-row" id="srow-${ei}-${si}">
    <div class="series-num">${si + 1}</div>
    <input class="input-sm input" type="number" step="0.5" value="${set.weight || ''}" placeholder="kg" oninput="updateSet(${ei},${si},'weight',+this.value)" style="text-align:center;font-weight:500">
    <input class="input-sm input" type="text" value="${esc(set.reps || '')}" placeholder="reps" oninput="updateSet(${ei},${si},'reps',this.value)" style="text-align:center">
    <input class="input-sm input" type="number" min="1" max="10" value="${set.rpe || 7}" oninput="updateSet(${ei},${si},'rpe',+this.value)" style="text-align:center">
    <button class="series-done-btn ${set.done ? 'checked' : ''}" aria-label="Valider la série ${si + 1}" aria-pressed="${set.done}" onclick="haptic('medium');toggleSetDone(${ei},${si})">${set.done ? '✓' : ''}</button></div>`;
}
function toggleExCard(ei) { if (!curSession) return; const n = document.getElementById(`ex-note-${ei}`); if (n) curSession.exercises[ei].note = n.value; curSession.exercises[ei].expanded = !curSession.exercises[ei].expanded; renderSession(); }
function setPattern(ei, p) { haptic(); const st = curSession.exercises[ei]; st.pattern = p; st.sets = Coach.predictSets(st.id, p); renderSession(); }
function updateSet(ei, si, field, val) { curSession.exercises[ei].sets[si][field] = val; }
function addSet(ei) { const st = curSession.exercises[ei]; const last = st.sets[st.sets.length - 1] || { weight: 0, reps: 8 }; st.sets.push({ weight: last.weight, reps: last.reps, rpe: 7, done: false }); renderSession(); }
function removeSet(ei) { const st = curSession.exercises[ei]; if (st.sets.length > 1) st.sets.pop(); renderSession(); }
function toggleSetDone(ei, si) {
  const st = curSession.exercises[ei]; const set = st.sets[si]; set.done = !set.done;
  const btn = document.querySelector(`#srow-${ei}-${si} .series-done-btn`);
  if (btn) { btn.classList.toggle('checked', set.done); btn.textContent = set.done ? '✓' : ''; }
  if (set.done && Storage.getSettings().restAutoStart) { const ex = EXERCISE_DB[st.id]; startRest(ex.rest || 90); }
}
function toggleTempoTimer(ei) {
  const st = curSession.exercises[ei];
  st.tempoTimer = !st.tempoTimer;
  renderSession();
  if (st.tempoTimer) toast('Chrono d\'exécution activé : touche ▶ au début de chaque série', 'info');
}
// Chrono d'exécution de série (time-under-tension) affiché dans une petite feuille
function runTempoTimer(ei) {
  Stopwatch.reset();
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Temps sous tension</div>
    <div class="sheet-sub">${esc(EXERCISE_DB[curSession.exercises[ei].id]?.name || '')}</div>
    <div style="text-align:center"><div id="tut-display" style="font-family:var(--font-display);font-size:64px;color:var(--accent)">0.0s</div>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-primary" style="flex:1" id="tut-toggle" onclick="tutToggle()">Démarrer</button><button class="btn btn-outline" onclick="Stopwatch.reset();document.getElementById('tut-display').textContent='0.0s'">Reset</button></div>
    <div style="font-size:11px;color:var(--text3);margin-top:8px">Mesure la durée d'une série pour contrôler ton tempo (excentrique lent = plus de tension).</div></div>`);
}
function tutToggle() {
  const btn = document.getElementById('tut-toggle');
  if (Stopwatch.running) { Stopwatch.pause(); btn.textContent = 'Reprendre'; btn.className = 'btn btn-primary'; }
  else { Stopwatch.start(el => { const d = document.getElementById('tut-display'); if (d) d.textContent = el.toFixed(1) + 's'; }); btn.textContent = 'Stop'; btn.className = 'btn btn-gold'; }
}

function startRest(sec) {
  const bar = document.getElementById('rest-bar'); if (bar) bar.classList.add('visible');
  RestTimer.start(sec, (rem, total) => {
    const cd = document.getElementById('rest-cd'); const fill = document.getElementById('rest-fill');
    if (cd) cd.textContent = fmtClock(rem); if (fill) fill.style.width = (rem / total * 100) + '%';
  }, () => { const bar = document.getElementById('rest-bar'); if (bar) setTimeout(() => bar.classList.remove('visible'), 800); toast('Repos terminé 💪', 'success'); haptic('heavy'); });
}
function stopRest() { RestTimer.stop(); const bar = document.getElementById('rest-bar'); if (bar) bar.classList.remove('visible'); }
function startSessionTimer() { stopSessionTimer(); const loop = () => { if (!curSession) return; const el = document.getElementById('sess-elapsed'); if (el) el.textContent = fmtClock((Date.now() - curSession.startTime) / 1000); sessionTimerRaf = requestAnimationFrame(loop); }; loop(); }
function stopSessionTimer() { if (sessionTimerRaf) cancelAnimationFrame(sessionTimerRaf); sessionTimerRaf = null; }
function finishSession() {
  if (!curSession) return;
  curSession.exercises.forEach((st, ei) => { const n = document.getElementById(`ex-note-${ei}`); if (n) st.note = n.value; });
  const rpe = +(document.getElementById('sess-rpe')?.value || 7);
  const globalNote = document.getElementById('sess-global-note')?.value || '';
  const data = { dayIndex: curSession.dayIdx, dayLabel: curSession.dayLabel, duration: Math.round((Date.now() - curSession.startTime) / 1000), sessionRpe: rpe, globalNote, completed: true, equip: curSession.equip,
    exercises: curSession.exercises.map(st => ({ id: st.id, equipKey: st.equipKey, pattern: st.pattern, sets: st.sets, note: st.note })) };
  const res = Storage.logSession(data);
  if (!res.ok) {
    // La sauvegarde a échoué (quota plein ?). On NE perd PAS la séance : on propose un export immédiat.
    toast('⚠️ Sauvegarde impossible (stockage plein). Exporte tes données !', 'error', 6000);
    haptic('heavy');
    return; // on garde curSession pour ne rien perdre
  }
  const newPRs = Storage.takeNewPRs();
  stopSessionTimer(); stopRest(); curSession = null;
  if (newPRs.length) { toast(`🏆 Nouveau record ! ${newPRs.length} PR battu${newPRs.length > 1 ? 's' : ''}`, 'success', 3500); haptic('success'); }
  else { toast('Séance enregistrée ✓', 'success'); haptic('success'); }
  nav('home');
}

/* ===== CHRONO HUB (tous les timers) ===== */
function showChronoHub() {
  openSheet('chrono-sheet', `<div class="sheet-handle"></div><div class="sheet-title">⏱ Chronos & minuteurs</div>
    <div class="sheet-sub">Tous tes outils de temps au même endroit</div>
    <div class="media-tabs"><button class="btn btn-outline" onclick="chronoView('stopwatch')">Chrono libre</button><button class="btn btn-outline" onclick="chronoView('interval')">Intervalles</button></div>
    <div class="media-tabs"><button class="btn btn-outline" onclick="chronoView('hold')">Étirements</button><button class="btn btn-outline" onclick="chronoView('rest')">Repos rapide</button></div>
    <div id="chrono-body" style="margin-top:12px"></div>`);
  chronoView('stopwatch');
}
function chronoView(v) {
  const b = document.getElementById('chrono-body'); if (!b) return;
  RestTimer.stop(); Stopwatch.reset(); IntervalTimer.stop(); HoldTimer.stop();
  if (v === 'stopwatch') {
    b.innerHTML = `<div class="card" style="text-align:center"><div id="sw-display" style="font-family:var(--font-display);font-size:56px;color:var(--accent)">00:00</div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-primary" style="flex:1" id="sw-toggle" onclick="swToggle()">Start</button><button class="btn btn-outline" onclick="Stopwatch.reset();document.getElementById('sw-display').textContent='00:00';document.getElementById('sw-laps').innerHTML=''">Reset</button><button class="btn btn-outline" onclick="swLap()">Tour</button></div>
      <div id="sw-laps" style="margin-top:10px;text-align:left"></div></div>`;
  } else if (v === 'interval') {
    b.innerHTML = `<div class="card">
      <div class="input-label">Preset</div>
      <div class="pattern-chips"><div class="pattern-chip active" onclick="intervalStart('tabata')">Tabata 20/10 ×8</div><div class="pattern-chip" onclick="intervalStart('emom')">EMOM 10'</div><div class="pattern-chip" onclick="intervalCustomUI()">Custom</div></div>
      <div id="interval-custom"></div>
      <div id="interval-display" style="text-align:center;margin-top:14px"><div style="color:var(--text3);font-size:13px">Choisis un preset</div></div></div>`;
  } else if (v === 'hold') {
    b.innerHTML = `<div class="card"><div class="input-label">Minuteur d'étirement (séquence)</div>
      <div class="pattern-chips"><div class="pattern-chip" onclick="holdQuick(30)">30s ×4</div><div class="pattern-chip" onclick="holdQuick(45)">45s ×4</div><div class="pattern-chip" onclick="holdQuick(60)">60s ×4</div></div>
      <div id="hold-display" style="text-align:center;margin-top:14px"><div style="color:var(--text3);font-size:13px">Choisis une durée</div></div></div>`;
  } else if (v === 'rest') {
    b.innerHTML = `<div class="card"><div class="input-label">Minuteur de repos</div>
      <div class="pattern-chips">${[30, 45, 60, 90, 120, 180].map(s => `<div class="pattern-chip" onclick="quickRest(${s})">${s < 60 ? s + 's' : s / 60 + 'm'}</div>`).join('')}</div>
      <div id="qr-display" style="text-align:center;margin-top:14px;font-family:var(--font-display);font-size:48px;color:var(--accent)">00:00</div></div>`;
  }
}
function swToggle() { const btn = document.getElementById('sw-toggle'); if (Stopwatch.running) { Stopwatch.pause(); btn.textContent = 'Start'; btn.className = 'btn btn-primary'; } else { Stopwatch.start(el => { const d = document.getElementById('sw-display'); if (d) d.textContent = fmtClock(el); }); btn.textContent = 'Pause'; btn.className = 'btn btn-gold'; } }
function swLap() { const laps = Stopwatch.lap(); const el = document.getElementById('sw-laps'); if (el) el.innerHTML = laps.map((l, i) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:.5px solid var(--border)"><span style="color:var(--text3)">Tour ${i + 1}</span><span>${fmtClock(l)}</span></div>`).reverse().join(''); }
function quickRest(sec) { const d = document.getElementById('qr-display'); RestTimer.start(sec, rem => { if (d) d.textContent = fmtClock(rem); }, () => { if (d) d.textContent = 'Fini !'; haptic('heavy'); }); }
function intervalCustomUI() { const el = document.getElementById('interval-custom'); el.innerHTML = `<div class="input-grid-3" style="margin-top:8px"><div><div class="input-label">Effort (s)</div><input class="input input-sm" type="number" id="iv-work" value="30"></div><div><div class="input-label">Repos (s)</div><input class="input input-sm" type="number" id="iv-rest" value="30"></div><div><div class="input-label">Tours</div><input class="input input-sm" type="number" id="iv-rounds" value="8"></div></div><button class="btn btn-primary btn-full btn-sm" style="margin-top:8px" onclick="intervalStart('custom')">Lancer</button>`; }
function intervalStart(type) {
  let blocks;
  if (type === 'tabata') blocks = IntervalPresets.tabata();
  else if (type === 'emom') blocks = IntervalPresets.emom();
  else blocks = IntervalPresets.custom(+document.getElementById('iv-work').value, +document.getElementById('iv-rest').value, +document.getElementById('iv-rounds').value);
  const disp = document.getElementById('interval-display');
  IntervalTimer.start(blocks, {
    onPhase: (b, i, total) => { if (disp) disp.dataset.phase = b.label; },
    onTick: (rem, b) => { if (disp) disp.innerHTML = `<div style="font-size:12px;color:${b.type === 'work' ? 'var(--accent)' : b.type === 'rest' ? 'var(--gold)' : 'var(--text2)'};text-transform:uppercase;letter-spacing:1px">${esc(b.label)}</div><div style="font-family:var(--font-display);font-size:60px;color:${b.type === 'work' ? 'var(--accent)' : 'var(--text)'}">${fmtClock(rem)}</div><button class="btn btn-outline btn-sm" onclick="IntervalTimer.skip()">Passer</button> <button class="btn btn-ghost btn-sm" onclick="IntervalTimer.stop();document.getElementById('interval-display').innerHTML='<div style=color:var(--text3)>Arrêté</div>'">Stop</button>`; },
    onDone: () => { if (disp) disp.innerHTML = '<div style="color:var(--accent);font-size:18px">Terminé ! 🎉</div>'; haptic('success'); }
  });
}
function holdQuick(sec) {
  const steps = Array.from({ length: 4 }, (_, i) => ({ label: `Position ${i + 1}/4`, sec }));
  const disp = document.getElementById('hold-display');
  HoldTimer.start(steps, {
    onTick: (rem, st) => { if (disp) disp.innerHTML = `<div style="font-size:13px;color:var(--text2)">${esc(st.label)}</div><div style="font-family:var(--font-display);font-size:60px;color:var(--accent)">${fmtClock(rem)}</div><button class="btn btn-outline btn-sm" onclick="HoldTimer.skip()">Suivant</button>`; },
    onDone: () => { if (disp) disp.innerHTML = '<div style="color:var(--accent);font-size:18px">Séquence finie ! 🧘</div>'; haptic('success'); }
  });
}

/* ===== TRAIN HUB (page centrale "Entraîner") ===== */
function renderTrain() {
  const tiles = [
    ['🏋', 'Séance du jour', "nav('program')", 'Force, puissance, adaptée au matériel'],
    ['⚡', 'Athlétisme & tests', "nav('athletics')", 'Vitesse, détente, agilité (basket/NFL)'],
    ['🧘', 'Mobilité & souplesse', "nav('mobility')", 'Routine quotidienne + séances longues'],
    ['🧍', 'Posture', "nav('posture')", 'Anti tête-de-tortue, épaules'],
    ['🛡️', 'Prévention / longévité', "nav('prevention')", 'Chevilles, poignets, cou, genou (Osgood)'],
    ['🧠', 'Méditation & respiration', "nav('meditation')", 'Box, 4-7-8, cohérence cardiaque'],
    ['⏱️', 'Chronos & minuteurs', "showChronoHub()", 'Tabata, EMOM, étirements, repos']
  ];
  document.getElementById('page-train').innerHTML = `<div class="page-header"><div class="page-title">ENTRAÎNER</div><div class="page-sub">Tout ton entraînement au même endroit</div></div>
  <div class="px">${tiles.map(([ic, t, fn, sub]) => `<div class="card card-interactive fade-up" onclick="haptic();${fn}"><div style="display:flex;align-items:center;gap:14px"><div style="font-size:28px">${ic}</div><div style="flex:1"><div style="font-size:15px;font-weight:600">${t}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${sub}</div></div><span style="color:var(--text3)">›</span></div></div>`).join('')}</div>`;
}

/* ===== MORE HUB ===== */
function renderMore() {
  const tiles = [
    ['📒', 'Journal des séances', "nav('history')"],
    ['🏆', 'Records (PR)', "nav('prs')"],
    ['📚', 'Bibliothèque', "nav('library')"],
    ['🧮', 'Outils (1RM, disques)', "nav('tools')"],
    ['🥗', 'Nutrition', "nav('nutrition')"],
    ['🧠', 'Méditation', "nav('meditation')"],
    ['🛡️', 'Prévention', "nav('prevention')"],
    ['🧍', 'Posture', "nav('posture')"],
    ['🧘', 'Mobilité', "nav('mobility')"],
    ['⚡', 'Athlétisme', "nav('athletics')"],
    ['👤', 'Profil & données', "nav('profile')"]
  ];
  document.getElementById('page-more').innerHTML = `<div class="page-header"><div class="page-title">PLUS</div></div>
  <div class="px"><div class="stats-row" style="grid-template-columns:1fr 1fr;gap:8px">${tiles.map(([ic, t, fn]) => `<div class="stat-box card-interactive" ${a11y(t)} style="text-align:center;padding:18px 8px;cursor:pointer" onclick="haptic();${fn}"><div style="font-size:26px" aria-hidden="true">${ic}</div><div class="stat-lbl" style="margin-top:6px;font-size:11px">${t}</div></div>`).join('')}</div></div>`;
}

/* ===== PR (records à 3 niveaux) ===== */
function renderPRs() {
  const forcePRs = Storage.getForcePRs();
  const athPRs = Storage.getAthleticPRs();
  // regroupe par muscle
  const byMuscle = {};
  for (const [key, pr] of Object.entries(forcePRs)) {
    const ex = EXERCISE_DB[pr.exId]; if (!ex) continue;
    const m = ex.primaryMuscle;
    (byMuscle[m] = byMuscle[m] || []).push({ key, pr, ex });
  }
  let html = `<div class="page-header"><div class="page-title">RECORDS</div><div class="page-sub">Force par exercice & matériel · qualités athlétiques</div></div><div class="px">
  <button class="btn btn-primary btn-full fade-up" style="margin-bottom:10px" onclick="showAddForcePR()">+ Enregistrer un record de force</button>`;

  if (!Object.keys(byMuscle).length) html += `<div class="empty-state"><span class="emoji">🏆</span><p>Tes records apparaîtront ici automatiquement après tes séances, ou ajoute-les manuellement.</p></div>`;
  for (const [muscle, list] of Object.entries(byMuscle)) {
    html += `<div class="section-label">${esc(muscle)}</div>`;
    list.sort((a, b) => b.pr.est1rm - a.pr.est1rm).forEach(({ pr, ex }) => {
      html += `<div class="card-sm card-interactive" ${a11y(ex.name + ' record')} onclick="showPRHistory('${esc(pr.exId)}','${esc(pr.equipKey)}')">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div style="font-size:13px;font-weight:500">${esc(ex.name)}</div><div style="font-size:10px;color:var(--text3)">${esc(Storage.equipLabel(pr.equipKey))} · ${fmtDate(pr.date)}</div></div>
          <div style="text-align:right"><div style="font-family:var(--font-display);font-size:22px;color:var(--accent)">${pr.weight}kg × ${pr.reps}</div><div style="font-size:10px;color:var(--text3)">1RM est. ${pr.est1rm}kg</div></div>
        </div></div>`;
    });
  }

  html += `<div class="section-label" style="margin-top:18px">Qualités athlétiques</div>`;
  const tests = [
    { id: 'vertical', label: 'Détente verticale', unit: 'cm', icon: '🦘', better: 'high' },
    { id: 'broad', label: 'Saut en longueur', unit: 'cm', icon: '➡️', better: 'high' },
    { id: 'sprint10', label: 'Sprint 10m', unit: 's', icon: '🚀', better: 'low' },
    { id: 'sprint20', label: 'Sprint 20m', unit: 's', icon: '⚡', better: 'low' },
    { id: 'sprint40', label: 'Sprint 40m', unit: 's', icon: '💨', better: 'low' },
    { id: 'agility5105', label: 'Agilité 5-10-5', unit: 's', icon: '🔀', better: 'low' },
    { id: 'sitreach', label: 'Souplesse (sit & reach)', unit: 'cm', icon: '🧘', better: 'high' }
  ];
  html += tests.map(t => { const pr = athPRs[t.id]; return `<div class="card-sm card-interactive" onclick="showAddAthleticPR('${t.id}','${esc(t.label)}','${t.unit}')">
    <div style="display:flex;justify-content:space-between;align-items:center"><div><span style="font-size:16px">${t.icon}</span> <span style="font-size:13px;font-weight:500">${t.label}</span></div>
    <div style="font-family:var(--font-display);font-size:20px;color:${pr ? 'var(--accent)' : 'var(--text3)'}">${pr ? pr.value + ' ' + t.unit : '— ajouter'}</div></div></div>`; }).join('');
  html += `</div>`;
  document.getElementById('page-prs').innerHTML = html;
}
function showAddForcePR() {
  const opts = Object.keys(EXERCISE_DB).filter(id => EXERCISE_DB[id].progressionRate > 0).map(id => `<option value="${id}">${esc(EXERCISE_DB[id].name)}</option>`).join('');
  const eqOpts = Object.entries(EQUIPMENT_PROFILES).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('');
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Record de force</div>
    <div class="input-label">Exercice</div><select class="input" id="pr-ex">${opts}</select>
    <div class="input-label" style="margin-top:8px">Matériel</div><select class="input" id="pr-eq">${eqOpts}</select>
    <div class="input-grid-2" style="margin-top:8px"><div><div class="input-label">Poids (kg)</div><input class="input" type="number" step="0.5" id="pr-w"></div><div><div class="input-label">Reps</div><input class="input" type="number" id="pr-r" value="1"></div></div>
    <button class="btn btn-primary btn-full" style="margin-top:12px" onclick="saveForcePR()">Enregistrer</button>`);
}
function saveForcePR() {
  const exId = document.getElementById('pr-ex').value, eq = document.getElementById('pr-eq').value;
  const w = +document.getElementById('pr-w').value, r = +document.getElementById('pr-r').value;
  if (!w || !r) { toast('Renseigne poids et reps', 'warn'); return; }
  Storage.setForcePR(exId, eq, w, r); closeSheet('generic-sheet'); toast('Record enregistré 🏆'); renderPRs();
}
function showAddAthleticPR(id, label, unit) {
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(label)}</div>
    <div class="input-label">Valeur (${esc(unit)})</div><input class="input" type="number" step="0.01" id="ath-v">
    <button class="btn btn-primary btn-full" style="margin-top:12px" onclick="saveAthleticPR('${id}','${esc(unit)}')">Enregistrer</button>`);
}
function saveAthleticPR(id, unit) { const v = +document.getElementById('ath-v').value; if (!v) { toast('Renseigne une valeur', 'warn'); return; } Storage.setAthleticPR(id, v, unit); closeSheet('generic-sheet'); toast('Record enregistré 🏆'); renderPRs(); }
function showPRHistory(exId, eq) {
  const pr = Storage.getForcePRs()[exId + '|' + eq]; if (!pr) return;
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(EXERCISE_DB[exId]?.name || exId)}</div>
    <div class="sheet-sub">Historique des records · ${esc(Storage.equipLabel(eq))}</div>
    ${pr.history.slice().reverse().map(h => `<div class="card-sm" style="display:flex;justify-content:space-between"><span style="font-size:12px;color:var(--text2)">${fmtDate(h.date)}</span><span style="font-weight:600">${h.weight}kg × ${h.reps} <span style="color:var(--text3);font-size:11px">(1RM ${h.est1rm})</span></span></div>`).join('')}
    <button class="btn btn-outline btn-full" style="margin-top:10px" onclick="closeSheet('generic-sheet')">Fermer</button>`);
}

/* ===== ATHLÉTISME ===== */
function renderAthletics() {
  const athEx = Object.keys(EXERCISE_DB).filter(id => ['athletisme', 'pliometrie', 'puissance'].includes(EXERCISE_DB[id].category));
  document.getElementById('page-athletics').innerHTML = `<div class="page-header"><div class="page-title">ATHLÉTISME</div><div class="page-sub">Vitesse · détente · agilité — mentalité basket/NFL</div></div>
  <div class="px">
  <div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">⚡ Devenir explosif</span></div>
    <div class="ai-text">Le combo gagnant façon athlète US : force max (squat/soulevé) + pliométrie (sauts) + sprints courts + agilité. La force se transfère en vitesse (Wisloff 2004). Avec l'Osgood-Schlatter : atterrissages amortis, volume modéré, progression guidée par la douleur (≤3/10).</div></div>
  <button class="btn btn-primary btn-full fade-up" style="margin-bottom:10px" onclick="nav('prs')">🏆 Enregistrer un test (détente, sprint, agilité)</button>
  <div class="section-label">Exercices d'explosivité</div>
  ${athEx.map(id => { const ex = EXERCISE_DB[id]; return `<div class="card card-interactive fade-up" onclick="haptic();showExDetail('${id}')">
    <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:14px;font-weight:500">${esc(ex.name)}</div>
    <div class="muscle-list" style="margin:4px 0 0">${(ex.athleticQualities || []).slice(0, 3).map(q => `<span class="muscle-tag muscle-primary">${esc(ATHLETIC_QUALITIES[q]?.label || q)}</span>`).join('')}</div></div>
    ${ex.kneeImpact === 'eleve' ? '<span class="badge badge-orange">genou ⚠️</span>' : ''}</div></div>`; }).join('')}
  </div>`;
}

/* ===== MOBILITÉ ===== */
function renderMobility() {
  const streak = Storage.getRoutineStreak('mobility');
  document.getElementById('page-mobility').innerHTML = `<div class="page-header"><div class="page-title">MOBILITÉ</div><div class="page-sub">Souplesse & amplitude</div></div>
  <div class="px">${streak > 0 ? `<div class="card-sm" style="text-align:center;color:var(--accent)">🔥 ${streak} jours d'affilée</div>` : ''}
  ${Object.entries(MOBILITY_ROUTINES).map(([k, r]) => `<div class="card card-interactive fade-up" onclick="haptic();startRoutine('mobility','${k}')">
    <div style="font-size:15px;font-weight:600">${esc(r.label)}</div><div style="font-size:11px;color:var(--text3);margin-top:3px">${esc(r.desc)}</div>
    <div style="font-size:11px;color:var(--accent);margin-top:8px">▶ Démarrer avec minuteur</div></div>`).join('')}
  </div>`;
}

/* ===== POSTURE ===== */
function renderPosture() {
  const r = POSTURE_ROUTINE;
  const renderList = (ids, tag) => ids.map(id => { const ex = EXERCISE_DB[id]; if (!ex) return ''; return `<div class="card-sm card-interactive" onclick="showExDetail('${id}')"><div style="display:flex;justify-content:space-between"><span style="font-size:13px;font-weight:500">${esc(ex.name)}</span><span class="badge ${tag === 'r' ? 'badge-green' : 'badge-blue'}">${tag === 'r' ? 'renforcer' : 'étirer'}</span></div></div>`; }).join('');
  document.getElementById('page-posture').innerHTML = `<div class="page-header"><div class="page-title">POSTURE</div><div class="page-sub">${esc(r.desc)}</div></div>
  <div class="px">
  <div class="feel-box fade-up"><div class="feel-label">Principe</div><p>${esc(r.principle)}</p></div>
  <button class="btn btn-primary btn-full fade-up" style="margin:10px 0" onclick="startRoutine('posture','full')">▶ Routine guidée (~12 min)</button>
  <div class="section-label">À renforcer (arrière)</div>${renderList(r.strengthen, 'r')}
  <div class="section-label">À étirer (avant)</div>${renderList(r.stretch, 's')}
  <div class="card-sm fade-up" style="margin-top:12px;font-size:10px;color:var(--text3)">📚 ${esc(r.source)}</div>
  </div>`;
}

/* ===== PRÉVENTION ===== */
function renderPrevention() {
  document.getElementById('page-prevention').innerHTML = `<div class="page-header"><div class="page-title">PRÉVENTION</div><div class="page-sub">Longévité : genou, chevilles, poignets, cou</div></div>
  <div class="px">${Object.entries(PREVENTION_ROUTINES).map(([k, r]) => `<div class="card fade-up">
    <div style="font-size:15px;font-weight:600">${esc(r.label)}</div><div style="font-size:11px;color:var(--text3);margin-top:3px">${esc(r.desc)}</div>
    ${r.protocol ? `<div class="feel-box" style="margin-top:8px"><div class="feel-label">Protocole</div>${r.protocol.map(p => `<p style="margin:3px 0">• ${esc(p)}</p>`).join('')}</div>` : ''}
    <div class="muscle-list" style="margin-top:8px">${r.items.map(id => `<span class="muscle-tag card-interactive" onclick="showExDetail('${id}')">${esc(EXERCISE_DB[id]?.name || id)}</span>`).join('')}</div>
    <button class="btn btn-outline btn-full btn-sm" style="margin-top:8px" onclick="startRoutine('prevention','${k}')">▶ Démarrer</button>
    ${r.source ? `<div style="font-size:9px;color:var(--text3);margin-top:8px">📚 ${esc(r.source)}</div>` : ''}</div>`).join('')}</div>`;
}

/* ===== ROUTINE PLAYER (mobilité/posture/prévention via HoldTimer) ===== */
function startRoutine(type, id) {
  let items = [];
  if (type === 'mobility') { const r = MOBILITY_ROUTINES[id]; items = r.items.map(it => ({ exId: it.exId, label: EXERCISE_DB[it.exId]?.name || it.exId, sec: it.hold || 30, sides: it.sides || 1, reps: it.reps })); }
  else if (type === 'posture') { const r = POSTURE_ROUTINE; items = [...r.strengthen, ...r.stretch].map(exId => ({ exId, label: EXERCISE_DB[exId]?.name || exId, sec: 30, sides: 1 })); }
  else if (type === 'prevention') { const r = PREVENTION_ROUTINES[id]; items = r.items.map(exId => ({ exId, label: EXERCISE_DB[exId]?.name || exId, sec: 40, sides: 1 })); }
  if (!items.length) return;
  const steps = [];
  items.forEach(it => { const n = it.sides > 1 ? it.sides : 1; for (let s = 0; s < n; s++) steps.push({ label: it.label + (it.sides > 1 ? (s === 0 ? ' (côté 1)' : ' (côté 2)') : '') + (it.reps ? ' · ' + it.reps : ''), sec: it.sec, exId: it.exId }); });
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Routine guidée</div><div id="routine-body" style="text-align:center"></div>`);
  const body = document.getElementById('routine-body');
  HoldTimer.start(steps, {
    onTick: (rem, st, i, total) => { if (body) body.innerHTML = `<div style="font-size:12px;color:var(--text3)">${i + 1}/${total}</div><div style="font-size:16px;font-weight:600;margin:6px 0">${esc(st.label)}</div><div style="font-family:var(--font-display);font-size:64px;color:var(--accent)">${fmtClock(rem)}</div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-outline btn-sm" style="flex:1" onclick="HoldTimer.skip()">Suivant ›</button><button class="btn btn-ghost btn-sm" onclick="HoldTimer.stop();closeSheet('generic-sheet')">Arrêter</button></div><button class="btn btn-ghost btn-sm" style="margin-top:4px;color:var(--text3)" onclick="showExDetail('${st.exId}')">Voir la technique</button>`; },
    onDone: () => { if (body) body.innerHTML = `<div style="font-size:48px">🎉</div><div style="font-size:16px;margin:8px 0">Routine terminée !</div><button class="btn btn-primary btn-full" onclick="closeSheet('generic-sheet')">Fermer</button>`; Storage.logRoutine(type, id); haptic('success'); }
  });
}

/* ===== MÉDITATION ===== */
function renderMeditation() {
  document.getElementById('page-meditation').innerHTML = `<div class="page-header"><div class="page-title">MÉDITATION</div><div class="page-sub">Respiration & mental — récup et focus</div></div>
  <div class="px">${MEDITATION.sessions.map(m => `<div class="card card-interactive fade-up" onclick="haptic();startMeditation('${m.id}')">
    <div style="font-size:15px;font-weight:600">${esc(m.label)}</div><div style="font-size:11px;color:var(--text3);margin-top:3px">${esc(m.desc)}</div>
    <div style="font-size:11px;color:var(--accent);margin-top:8px">▶ Démarrer</div></div>`).join('')}
  <div class="card-sm fade-up" style="margin-top:10px;font-size:10px;color:var(--text3)">Respiration lente régulière : associée à l'activation parasympathique (récupération, réduction du stress).</div></div>`;
}
function startMeditation(id) {
  const m = MEDITATION.sessions.find(x => x.id === id); if (!m) return;
  const steps = [];
  for (let r = 0; r < m.rounds; r++) m.pattern.forEach(p => steps.push({ label: p.phase, sec: p.sec }));
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(m.label)}</div>
    ${m.guided ? `<div class="feel-box">${m.guided.map(g => `<p style="margin:3px 0">• ${esc(g)}</p>`).join('')}</div>` : ''}
    <div id="med-body" style="text-align:center;margin-top:10px"></div>`);
  const body = document.getElementById('med-body');
  HoldTimer.start(steps, {
    onTick: (rem, st, i, total) => { if (body) body.innerHTML = `<div style="font-size:13px;color:var(--text3)">${i + 1}/${total}</div><div style="font-size:22px;font-weight:600;margin:10px 0;color:var(--accent)">${esc(st.label)}</div><div style="font-family:var(--font-display);font-size:72px;color:var(--text)">${Math.ceil(rem)}</div><button class="btn btn-ghost btn-sm" style="margin-top:10px" onclick="HoldTimer.stop();closeSheet('generic-sheet')">Arrêter</button>`; },
    onDone: () => { if (body) body.innerHTML = `<div style="font-size:40px">🧘</div><div style="margin:8px 0">Terminé. Respire.</div><button class="btn btn-primary btn-full" onclick="closeSheet('generic-sheet')">Fermer</button>`; Storage.logRoutine('meditation', id); haptic('success'); }
  });
}

/* placeholder: stats / nutrition / profile / exDetail / deezer dans ui3.js */
