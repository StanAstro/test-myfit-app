/* =====================================================================
   UI — rendu de toutes les pages + interactions
   Dépend de : EXERCISE_DB, programs.js, core.js, timers.js, animations.js
   ===================================================================== */

/* ===== GLOBALS ===== */
let curPage = 'home';
let curSession = null;          // séance en cours
let curEquip = ['salle'];       // matériel sélectionné pour la séance du jour
let sheetExId = null, sheetMediaMode = 'anim';
let charts = {};

/* ===== UTILS ===== */
function haptic(t = 'light') { if (navigator.vibrate) { const p = { light: [8], medium: [18], heavy: [28, 8, 28], success: [8, 40, 8] }; navigator.vibrate(p[t] || [8]); } }
function toast(msg, type = 'success', dur = 2500) {
  const c = { success: '#0fba82', error: '#f05050', info: '#4d9ef5', warn: '#f0a030' };
  let el = document.getElementById('_toast'); if (!el) { el = document.createElement('div'); el.id = '_toast'; document.body.appendChild(el); }
  el.style.background = c[type] || c.success; el.style.color = '#fff'; el.textContent = msg;
  requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translateX(-50%) translateY(0)'; });
  clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(-50%) translateY(10px)'; }, dur);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function fmtDate(iso) { return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }); }
function todayDayIdx() { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; }

/* ===== SHEETS ===== */
function openSheet(id, html) { const o = document.getElementById(id); const c = document.getElementById(id + '-content'); if (c && html != null) c.innerHTML = html; o.classList.add('open'); }
function closeSheet(id) { document.getElementById(id).classList.remove('open'); if (id === 'chrono-sheet') { RestTimer.stop(); Stopwatch.reset(); IntervalTimer.stop(); HoldTimer.stop(); } }

/* ===== NAVIGATION ===== */
const PAGES = ['home', 'program', 'train', 'stats', 'more'];
function nav(page) {
  if (page !== 'session') AnimController?.stopAll?.();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + page); if (el) el.classList.add('active');
  const ni = document.querySelector(`.nav-item[data-page="${page}"]`); if (ni) ni.classList.add('active');
  curPage = page;
  const R = { home: renderHome, program: renderProgram, train: renderTrain, stats: renderStats, more: renderMore,
    nutrition: renderNutrition, mobility: renderMobility, posture: renderPosture, prevention: renderPrevention,
    meditation: renderMeditation, prs: renderPRs, athletics: renderAthletics, profile: renderProfile };
  if (R[page]) R[page]();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ===== HOME ===== */
function renderHome() {
  const s = Storage.get();
  const d = new Date();
  const dayIdx = todayDayIdx();
  const week = Storage.getWeek();
  const todayP = week[dayIdx];
  const w = s.profile.weight, tgt = s.profile.targetWeight;
  const pct = Math.max(0, Math.min(100, Math.round(((w - 65) / (tgt - 65)) * 100)));
  const toGain = Math.max(0, tgt - w).toFixed(1);
  const weekStart = new Date(d); weekStart.setDate(d.getDate() - ((d.getDay() + 6) % 7)); weekStart.setHours(0, 0, 0, 0);
  const doneSess = s.sessionLogs.filter(x => new Date(x.date) >= weekStart).length;
  const wLog = s.weightLog; const wDelta = wLog.length >= 2 ? (wLog[wLog.length - 1].weight - wLog[wLog.length - 2].weight).toFixed(1) : null;
  const deload = Coach.shouldDeload(s.sessionLogs);
  const fatigue = s.fatigue || 5;
  const fatigLabel = fatigue <= 3 ? 'Frais 💪' : fatigue <= 6 ? 'Normal 😐' : 'Fatigué 😴';
  const mobStreak = Storage.getRoutineStreak();
  const todayNut = Storage.getTodayNutrition();
  const nutKcal = todayNut ? todayNut.meals.reduce((a, m) => a + m.items.reduce((b, i) => b + (i.kcal || 0) * ((i.qty || 100) / 100), 0), 0) : 0;
  const nutGoal = Storage.getNutritionGoals();

  document.getElementById('page-home').innerHTML = `
  <div class="page-header fade-up">
    <div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div><div class="page-title">MYFIT</div>
      <div class="page-sub">${esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</div></div>
      ${s.profile.deezerPlaylistUrl ? `<button class="btn btn-gold btn-sm" onclick="openDeezer()" style="flex-shrink:0;margin-top:4px">▶ Deezer</button>` : ''}
    </div>
  </div>
  <div class="px">
  ${deload ? `<div class="card card-gold fade-up" onclick="toast('Charges élevées détectées — réduis ~10% cette semaine','warn')" style="cursor:pointer">
    <div style="display:flex;align-items:center;gap:10px"><span style="font-size:20px">⚠️</span>
    <div><div style="font-size:13px;font-weight:500;color:var(--gold)">Deload conseillé</div>
    <div style="font-size:11px;color:var(--text2)">Charges élevées récentes — réduis de 10%</div></div></div></div>` : ''}

  <div class="stats-row stats-3 fade-up">
    <div class="stat-box"><div class="stat-val">${w.toFixed(1)}</div><div class="stat-lbl">kg ${wDelta != null ? `<span style="color:${+wDelta >= 0 ? 'var(--accent)' : 'var(--red)'}">${+wDelta >= 0 ? '+' : ''}${wDelta}</span>` : ''}</div></div>
    <div class="stat-box"><div class="stat-val" style="color:var(--accent)">${toGain}</div><div class="stat-lbl">kg à gagner</div></div>
    <div class="stat-box"><div class="stat-val">${doneSess}</div><div class="stat-lbl">séances sem.</div></div>
  </div>

  <div class="card fade-up" style="animation-delay:.05s">
    <div class="prog-header"><span class="prog-label">Objectif ${tgt}kg</span><span class="prog-val">${pct}%</span></div>
    <div class="prog-bg"><div class="prog-fill" id="weight-fill" style="width:0%"></div></div>
  </div>

  <div class="card fade-up" style="animation-delay:.08s">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span style="font-size:12px;font-weight:500">Fatigue du jour</span><span style="font-size:11px;color:var(--text2)">${fatigLabel}</span></div>
    <div class="fatigue-track" id="fatigue-track"></div>
    <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--text3);margin-top:3px"><span>Frais</span><span>Normal</span><span>Épuisé</span></div>
  </div>

  <div class="card fade-up card-accent" style="animation-delay:.11s">
    <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:8px">Aujourd'hui · ${esc(todayP.name)}</div>
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div><div style="font-size:17px;font-weight:600">${esc(todayP.label)}</div><div style="font-size:11px;color:var(--text2);margin-top:2px">${esc(todayP.time)}</div></div>
      <span class="badge ${todayP.type === 'rugby' ? 'badge-orange' : todayP.type === 'gym' ? 'badge-green' : todayP.type === 'mobility' ? 'badge-blue' : 'badge-gray'}">${esc(todayP.type)}</span>
    </div>
    ${todayP.type === 'gym' ? `<button class="btn btn-primary btn-full" style="margin-top:10px" onclick="haptic('medium');nav('program')">Préparer la séance →</button>`
      : todayP.type === 'mobility' ? `<button class="btn btn-primary btn-full" style="margin-top:10px" onclick="haptic('medium');nav('mobility')">Routine mobilité →</button>` : ''}
  </div>

  <div class="section-label">Accès rapide</div>
  <div class="stats-row stats-4 fade-up" style="animation-delay:.13s">
    ${quickTile('🧘', 'Mobilité', "nav('mobility')")}
    ${quickTile('🏆', 'Records', "nav('prs')")}
    ${quickTile('⚡', 'Athlé', "nav('athletics')")}
    ${quickTile('🧠', 'Méditer', "nav('meditation')")}
  </div>
  <div class="stats-row stats-4 fade-up" style="animation-delay:.15s">
    ${quickTile('🛡️', 'Prévention', "nav('prevention')")}
    ${quickTile('🧍', 'Posture', "nav('posture')")}
    ${quickTile('🥗', 'Nutrition', "nav('nutrition')")}
    ${quickTile('⏱️', 'Chronos', "showChronoHub()")}
  </div>

  ${mobStreak > 0 ? `<div class="card-sm fade-up" style="text-align:center;color:var(--accent)">🔥 ${mobStreak} jour${mobStreak > 1 ? 's' : ''} de routine d'affilée</div>` : ''}

  <div class="section-label">Cette semaine</div>
  <div class="week-strip" id="home-week" style="padding:0"></div>
  </div>`;

  setTimeout(() => { const f = document.getElementById('weight-fill'); if (f) f.style.width = pct + '%'; }, 150);
  buildFatigueTrack(fatigue);
  buildWeekStrip('home-week', dayIdx, s.sessionLogs, weekStart);
}
function quickTile(icon, label, onclick) {
  return `<div class="stat-box card-interactive" style="text-align:center;cursor:pointer" onclick="haptic();${onclick}">
    <div style="font-size:22px">${icon}</div><div class="stat-lbl" style="margin-top:4px">${label}</div></div>`;
}
function buildFatigueTrack(cur) {
  const el = document.getElementById('fatigue-track'); if (!el) return;
  el.innerHTML = Array.from({ length: 10 }, (_, i) => { const n = i + 1; const c = n <= cur ? (n <= 4 ? 'f-low' : n <= 7 ? 'f-mid' : 'f-high') : ''; return `<div class="fatigue-dot ${c}" onclick="haptic();setFatigue(${n})"></div>`; }).join('');
}
function setFatigue(n) { Storage.setFatigue(n); buildFatigueTrack(n); }
function buildWeekStrip(id, todayIdx, logs, weekStart) {
  const el = document.getElementById(id); if (!el) return;
  const week = Storage.getWeek();
  el.innerHTML = week.map((d, i) => {
    const done = logs.some(s => new Date(s.date) >= weekStart && s.dayIndex === i);
    const isToday = i === todayIdx;
    const icon = done ? '✓' : d.type === 'gym' ? '💪' : d.type === 'rugby' ? '🏉' : d.type === 'mobility' ? '🧘' : '😴';
    return `<div class="week-day ${isToday ? 'today' : ''} ${d.type === 'rugby' ? 'rugby' : ''} ${done ? 'done' : ''}" onclick="haptic();curDayIdx=${i};nav('program')">
      <div class="week-day-name">${esc(d.name.slice(0, 3))}</div><div class="week-day-icon">${icon}</div><div class="week-day-type">${esc(d.label.slice(0, 6))}</div></div>`;
  }).join('');
}

/* ===== PROGRAM (adaptatif) ===== */
let curDayIdx = 0;
function renderProgram() {
  const week = Storage.getWeek();
  const d = week[curDayIdx] || week[todayDayIdx()];
  const todayIdx = todayDayIdx();
  const weekStart = new Date(new Date().setHours(0, 0, 0, 0) - ((new Date().getDay() + 6) % 7) * 86400000);

  let html = `<div class="page-header"><div class="page-title">PROGRAMME</div>
    <div class="page-sub">Adapté à ton matériel, ta santé et ta fatigue</div></div>
  <div class="week-strip" id="prog-week" style="margin-bottom:10px"></div>
  <div class="px">
  <div class="card fade-up">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
      <div><div style="font-size:19px;font-weight:600">${esc(d.name)}</div><div style="font-size:12px;color:var(--text2)">${esc(d.label)} · ${esc(d.time)}</div></div>
      <span class="badge ${d.type === 'rugby' ? 'badge-orange' : d.type === 'gym' ? 'badge-green' : d.type === 'mobility' ? 'badge-blue' : 'badge-gray'}">${esc(d.type)}</span>
    </div>
    <div class="feel-box"><p>${esc(d.note)}</p></div>
  </div>`;

  if (d.type === 'gym') {
    html += equipmentPickerHTML();
    const built = ProgramEngine.buildSession(d.template, curEquip);
    const insight = Coach.sessionInsight(d.template, curEquip);
    html += `<div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">🧠 Coach (local, 0 donnée envoyée)</span></div><div class="ai-text">${esc(insight)}</div></div>`;
    if (built?.warmup && WARMUPS[built.warmup]) {
      const wu = WARMUPS[built.warmup];
      html += `<div class="card card-interactive fade-up" onclick="showWarmup('${built.warmup}')">
        <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:14px;font-weight:600">🔥 ${esc(wu.label)}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${wu.items.length} étapes · voir le détail</div></div><span style="color:var(--text3)">›</span></div></div>`;
    }
    html += `<button class="btn btn-primary btn-full fade-up" style="margin:4px 0 12px" onclick="haptic('medium');startSession(${curDayIdx})">🏋 Démarrer cette séance</button>`;
    (built?.exercises || []).forEach((item, i) => {
      const ex = EXERCISE_DB[item.id]; if (!ex) return;
      const resolved = ProgramEngine.resolveForEquipment(item.id, curEquip);
      const pred = Coach.predictSets(item.id);
      const predMax = pred.length ? Math.max(...pred.map(s => s.weight || 0)) : 0;
      html += `<div class="card card-interactive fade-up" style="animation-delay:${.04 * i}s" onclick="haptic();showExDetail('${item.id}')">
        <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:3px">${esc(item.slotLabel)}</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1">
            <div style="font-size:14px;font-weight:500">${esc(resolved.name)} ${resolved.isVariant ? '<span class="badge badge-blue" style="font-size:9px">variante</span>' : ''}</div>
            <div style="font-size:11px;color:var(--text2);margin-top:2px">${esc(ex.sets)}×${esc(ex.reps)} · ${ex.rest}s · ${esc(ex.tempo)}</div>
            <div class="muscle-list">${ex.muscles.slice(0, 3).map(m => `<span class="muscle-tag ${m === ex.primaryMuscle ? 'muscle-primary' : ''}">${esc(m)}</span>`).join('')}</div>
            ${ex.kneeImpact === 'eleve' && Storage.getProfile().health?.osgood ? `<div style="font-size:10px;color:var(--gold);margin-top:4px">⚠️ Genou : ${esc(ex.osgoodNote).slice(0, 80)}…</div>` : ''}
          </div>
          <div style="text-align:right;margin-left:10px;flex-shrink:0"><div style="font-size:9px;color:var(--text3)">prédit</div><div style="font-family:var(--font-display);font-size:22px;color:var(--accent)">${predMax > 0 ? predMax + 'kg' : 'PDC'}</div></div>
        </div></div>`;
    });
  } else if (d.type === 'rugby') {
    html += `<div class="card fade-up"><div style="font-size:15px;font-weight:500;margin-bottom:8px">🏉 Entraînement club</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.7"><b style="color:var(--text)">2-3h avant</b> — Glucides + protéines (riz/pâtes + poulet, ou pain + jambon + banane)<br><b style="color:var(--text)">Hydratation</b> — 500ml dans les 2h<br><b style="color:var(--text)">Après</b> — Protéines sous 30-60min</div></div>
      <button class="btn btn-outline btn-full fade-up" onclick="nav('meditation')">🧠 Préparation mentale (5 min) avant le match</button>`;
  } else if (d.type === 'mobility') {
    html += `<div class="card fade-up"><div style="font-size:15px;font-weight:500;margin-bottom:8px">🧘 Récupération active</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.7">Marche 30-45 min · Mobilité · Posture · Prévention. La récup fait progresser.</div></div>
      <button class="btn btn-primary btn-full fade-up" style="margin-bottom:6px" onclick="nav('mobility')">🧘 Routine mobilité</button>
      <button class="btn btn-outline btn-full fade-up" style="margin-bottom:6px" onclick="nav('posture')">🧍 Routine posture</button>
      <button class="btn btn-outline btn-full fade-up" onclick="nav('prevention')">🛡️ Prévention (chevilles, poignets, cou, genou)</button>`;
  } else {
    html += `<div class="card fade-up"><div style="font-size:15px;font-weight:500;margin-bottom:8px">😌 Repos</div><div style="font-size:13px;color:var(--text2);line-height:1.7"><b style="color:var(--accent)">Priorité : 8h de sommeil.</b> Marche légère, hydratation.</div></div>`;
  }
  html += `</div>`;
  document.getElementById('page-program').innerHTML = html;
  buildWeekStrip('prog-week', todayIdx, Storage.get().sessionLogs, weekStart);
  setTimeout(() => { const days = document.querySelectorAll('#prog-week .week-day'); days.forEach((el, i) => el.classList.toggle('today', i === curDayIdx)); }, 50);
}

function equipmentPickerHTML() {
  return `<div class="card fade-up"><div class="input-label">Matériel disponible aujourd'hui</div>
    <div class="pattern-chips">${Object.entries(EQUIPMENT_PROFILES).map(([k, v]) => `<div class="pattern-chip ${curEquip.includes(k) ? 'active' : ''}" onclick="toggleEquip('${k}')">${v.icon} ${esc(v.label)}</div>`).join('')}</div>
    <div style="font-size:10px;color:var(--text3);margin-top:6px">La séance s'adapte automatiquement : exercices et variantes selon ce que tu as.</div></div>`;
}
function toggleEquip(k) {
  haptic();
  if (curEquip.includes(k)) { if (curEquip.length > 1) curEquip = curEquip.filter(x => x !== k); }
  else curEquip.push(k);
  renderProgram();
}
function showWarmup(key) {
  const wu = WARMUPS[key]; if (!wu) return;
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(wu.label)}</div>
    <div class="sheet-sub">${esc(wu.source || '')}</div>
    ${wu.items.map(it => `<div class="card-sm"><div style="display:flex;justify-content:space-between"><b style="font-size:13px">${esc(it.name)}</b><span class="badge badge-green">${esc(it.duration)}</span></div><div style="font-size:11px;color:var(--text2);margin-top:4px">${esc(it.note)}</div></div>`).join('')}
    <button class="btn btn-outline btn-full" style="margin-top:10px" onclick="closeSheet('generic-sheet')">Fermer</button>`);
}

/* ===== reste de l'UI dans ui2.js (session, timers, PR, routines, stats, nutrition, profile) ===== */
