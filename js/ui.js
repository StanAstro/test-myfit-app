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

/* ===== THÈME (clair / sombre / système) ===== */
const Theme = {
  KEY: 'myfit_theme',                        // 'dark' | 'light' | 'system'
  get() { try { return localStorage.getItem(this.KEY) || 'system'; } catch { return 'system'; } },
  systemDark() { try { return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? false : true; } catch { return true; } },
  resolved() { const p = this.get(); return p === 'system' ? (this.systemDark() ? 'dark' : 'light') : p; },
  apply() {
    const t = this.resolved();
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#f4f5f7' : '#08080a');
    // reconstruit les graphiques pour qu'ils adoptent les nouvelles couleurs
    if (typeof curPage !== 'undefined' && curPage === 'stats' && typeof renderStats === 'function') renderStats();
  },
  set(pref) { try { localStorage.setItem(this.KEY, pref); } catch {} this.apply(); },
  cycle() { const order = ['system', 'light', 'dark']; const next = order[(order.indexOf(this.get()) + 1) % order.length]; this.set(next); return next; },
  init() {
    this.apply();
    try { window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (this.get() === 'system') this.apply(); }); } catch {}
  },
  label() { return { system: 'Système', light: 'Clair', dark: 'Sombre' }[this.get()]; },
  icon() { return { system: '🌓', light: '☀️', dark: '🌙' }[this.get()]; }
};
function toggleTheme() {
  Theme.cycle();
  toast('Thème : ' + Theme.label(), 'info', 1400);
  if (curPage === 'home') renderHome(); else if (curPage === 'profile') renderProfile();
}
// Lit une variable CSS de thème au runtime (pour Chart.js, etc.)
function themeColor(name, fallback = '#888') {
  try { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fallback; } catch { return fallback; }
}

/* ===== UTILS ===== */
function haptic(t = 'light') { if (navigator.vibrate) { const p = { light: [8], medium: [18], heavy: [28, 8, 28], success: [8, 40, 8] }; navigator.vibrate(p[t] || [8]); } }
function toast(msg, type = 'success', dur = 2500) {
  const c = { success: 'var(--accent)', error: 'var(--red)', info: 'var(--blue)', warn: 'var(--gold)' };
  let el = document.getElementById('_toast'); if (!el) { el = document.createElement('div'); el.id = '_toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.style.background = c[type] || c.success; el.style.color = '#fff'; el.textContent = msg;
  requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translateX(-50%) translateY(0)'; });
  clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(-50%) translateY(10px)'; }, dur);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
// a11y : rend un élément cliquable opérable au clavier (rôle bouton + Enter/Espace)
function a11y(label) { return `role="button" tabindex="0" aria-label="${esc(label)}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}"`; }
function fmtDate(iso) { return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }); }
function todayDayIdx() { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; }

/* ===== SHEETS ===== */
let _openSheetId = null, _lastFocus = null;
function openSheet(id, html) {
  const o = document.getElementById(id); const c = document.getElementById(id + '-content');
  if (c && html != null) c.innerHTML = html;
  o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  o.classList.add('open'); _openSheetId = id; _lastFocus = document.activeElement;
  // focus le premier élément focusable de la feuille
  setTimeout(() => { const f = c && c.querySelector('button, [href], input, select, textarea, [tabindex]'); if (f) try { f.focus(); } catch {} }, 60);
}
function closeSheet(id) {
  document.getElementById(id).classList.remove('open');
  if (id === 'chrono-sheet') { RestTimer.stop(); Stopwatch.reset(); IntervalTimer.stop(); HoldTimer.stop(); }
  if (id === 'generic-sheet') { HoldTimer.stop(); }
  if (_openSheetId === id) _openSheetId = null;
  if (_lastFocus) try { _lastFocus.focus(); } catch {}
}
// Escape ferme la feuille ouverte
document.addEventListener('keydown', e => { if (e.key === 'Escape' && _openSheetId) closeSheet(_openSheetId); });

/* ===== NAVIGATION ===== */
const PAGES = ['home', 'program', 'train', 'stats', 'more'];      // onglets de la barre
const NAV_HOME = { home: 1, program: 1, train: 1, stats: 1, more: 1 };
let navStack = [];                                                 // pile pour le retour ergonomique
function nav(page, opts = {}) {
  if (page !== 'session') { AnimController?.stopAll?.(); if (typeof stopSessionTimer === 'function') stopSessionTimer(); }
  // empile la page quittée (sauf si on fait justement un "retour")
  if (!opts.back && curPage && curPage !== page) {
    if (NAV_HOME[page]) navStack = [];               // atterrir sur un onglet principal remet la pile à zéro
    else if (navStack[navStack.length - 1] === page) navStack.pop();  // A→B→A : on déplie au lieu d'empiler
    else { navStack.push(curPage); if (navStack.length > 20) navStack = navStack.slice(-20); }  // borne la pile
  }
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + page); if (el) el.classList.add('active');
  const ni = document.querySelector(`.nav-item[data-page="${page}"]`); if (ni) ni.classList.add('active');
  curPage = page;
  const R = { home: renderHome, program: renderProgram, train: renderTrain, stats: renderStats, more: renderMore,
    nutrition: renderNutrition, mobility: renderMobility, posture: renderPosture, prevention: renderPrevention,
    meditation: renderMeditation, prs: renderPRs, athletics: renderAthletics, profile: renderProfile,
    library: renderLibrary, history: renderHistory, tools: renderTools };
  if (R[page]) R[page]();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
// Retour ergonomique : dépile, sinon retombe sur un onglet parent sensé
function goBack(fallback = 'more') {
  const prev = navStack.pop();
  nav(prev || fallback, { back: true });
}
// En-tête de page standardisé avec bouton retour (sous-pages) ou titre simple (onglets)
function pageHeader(title, sub, { back = false, fallback = 'more', action = '' } = {}) {
  const backBtn = back ? `<button class="btn-back" aria-label="Revenir en arrière" onclick="haptic();goBack('${fallback}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg> Retour</button>` : '';
  return `<div class="page-header"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
    <div style="min-width:0">${back ? backBtn : ''}<div class="page-title" ${back ? 'style="margin-top:6px"' : ''}>${esc(title)}</div>${sub ? `<div class="page-sub">${esc(sub)}</div>` : ''}</div>
    ${action}</div></div>`;
}

/* ===== HOME ===== */
function renderHome() {
  const s = Storage.get();
  const d = new Date();
  const dayIdx = todayDayIdx();
  const week = Storage.getWeek();
  const todayP = week[dayIdx];
  const w = s.profile.weight, tgt = s.profile.targetWeight;
  const startW = (s.weightLog && s.weightLog.length) ? s.weightLog[0].weight : w;
  const range = tgt - startW;
  const pct = Math.abs(range) < 0.01 ? (w >= tgt ? 100 : 0) : Math.max(0, Math.min(100, Math.round(((w - startW) / range) * 100)));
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

  const hour = d.getHours();
  const greet = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon aprèm' : 'Bonsoir';
  document.getElementById('page-home').innerHTML = `
  <div class="page-header fade-up">
    <div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div><div class="page-sub" style="margin:0 0 2px">${greet} 👋</div><div class="page-title">MYFIT</div>
      <div class="page-sub">${esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</div></div>
      <div style="display:flex;gap:6px;flex-shrink:0;margin-top:4px">
        <button class="btn btn-outline btn-sm" aria-label="Changer de thème (actuel : ${esc(Theme.label())})" onclick="haptic();toggleTheme()">${Theme.icon()}</button>
        ${s.profile.deezerPlaylistUrl ? `<button class="btn btn-gold btn-sm" onclick="openDeezer()">▶ Deezer</button>` : ''}
      </div>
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
  return `<div class="stat-box card-interactive" ${a11y(label)} style="text-align:center;cursor:pointer" onclick="haptic();${onclick}">
    <div style="font-size:22px" aria-hidden="true">${icon}</div><div class="stat-lbl" style="margin-top:4px">${label}</div></div>`;
}
function buildFatigueTrack(cur) {
  const el = document.getElementById('fatigue-track'); if (!el) return;
  el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Niveau de fatigue de 1 à 10');
  el.innerHTML = Array.from({ length: 10 }, (_, i) => { const n = i + 1; const c = n <= cur ? (n <= 4 ? 'f-low' : n <= 7 ? 'f-mid' : 'f-high') : ''; return `<div class="fatigue-dot ${c}" ${a11y('Fatigue ' + n + ' sur 10')} aria-pressed="${n <= cur}" onclick="haptic();setFatigue(${n})"></div>`; }).join('');
}
function setFatigue(n) { Storage.setFatigue(n); buildFatigueTrack(n); }
function localDateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function mondayOf(date) { const d = new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate() - ((d.getDay()+6)%7)); return d; }
function addCalendarDays(date, days) { const d = new Date(date); d.setDate(d.getDate()+days); return d; }
function rotationBlock(date) { const d = mondayOf(date); return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) - Date.UTC(2026,0,5)) / (28*86400000)); }
function selectedProgramDate() { return addCalendarDays(programWeekStart, curDayIdx); }
function selectProgramDay(i, home = false) { if (home) programWeekStart = mondayOf(new Date()); curDayIdx = i; curPlan = null; nav('program'); }
function moveProgramWeek(n) { programWeekStart = addCalendarDays(programWeekStart, 7*n); curPlan = null; renderProgram(); }
function programToday() { programWeekStart = mondayOf(new Date()); curDayIdx = todayDayIdx(); curPlan = null; renderProgram(); }
function buildWeekStrip(id, todayIdx, logs, weekStart) {
  const el = document.getElementById(id); if (!el) return;
  const week = Storage.getWeek();
  el.innerHTML = week.map((d, i) => {
    const date = addCalendarDays(weekStart, i), key = localDateKey(date);
    const done = logs.some(s => localDateKey(s.date) === key);
    const isToday = key === localDateKey(new Date());
    const icon = done ? '✓' : d.type === 'gym' ? '💪' : d.type === 'rugby' ? '🏉' : d.type === 'mobility' ? '🧘' : '😴';
    return `<div class="week-day ${isToday ? 'today' : ''} ${d.type === 'rugby' ? 'rugby' : ''} ${done ? 'done' : ''}" ${a11y(d.name + ' ' + date.toLocaleDateString('fr-FR') + ' : ' + d.label)} onclick="haptic();selectProgramDay(${i},${id === 'home-week'})">
      <div class="week-day-name">${esc(d.name.slice(0, 3))} ${date.getDate()}</div><div class="week-day-icon" aria-hidden="true">${icon}</div><div class="week-day-type">${esc(d.label.slice(0, 6))}</div></div>`;
  }).join('');
}

/* ===== PROGRAM (adaptatif) ===== */
let curDayIdx = 0;
let programWeekStart = mondayOf(new Date());
function renderProgram() {
  const week = Storage.getWeek();
  const d = week[curDayIdx] || week[todayDayIdx()];
  const todayIdx = todayDayIdx();
  const weekStart = programWeekStart;
  const selectedDate = selectedProgramDate();
  const isSelectedToday = localDateKey(selectedDate) === localDateKey(new Date());

  let html = `<div class="page-header"><div style="display:flex;justify-content:space-between;align-items:flex-start">
    <div><div class="page-title">PROGRAMME</div><div class="page-sub">Adapté à ton matériel, ta santé et ta fatigue</div></div>
    <button class="btn btn-outline btn-xs" style="margin-top:6px" onclick="haptic();showWeekEditor()" aria-label="Modifier la semaine">✎ Semaine</button></div></div>
  <div class="px" style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px">
    <button class="btn btn-outline btn-xs" onclick="moveProgramWeek(-1)" aria-label="Semaine précédente">←</button>
    <span style="font-size:12px;text-align:center">${esc(weekStart.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}))} – ${esc(addCalendarDays(weekStart,6).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}))}</span>
    <button class="btn btn-outline btn-xs" onclick="moveProgramWeek(1)" aria-label="Semaine suivante">→</button>
    <button class="btn btn-outline btn-xs" onclick="programToday()">Aujourd’hui</button>
  </div>
  <div class="week-strip" id="prog-week" style="margin-bottom:10px"></div>
  <div class="px">
  <div class="card fade-up">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
      <div><div style="font-size:19px;font-weight:600">${esc(selectedDate.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</div><div style="font-size:12px;color:var(--text2)">${esc(d.label)} · ${esc(d.time)}</div></div>
      <span class="badge ${d.type === 'rugby' ? 'badge-orange' : d.type === 'gym' ? 'badge-green' : d.type === 'mobility' ? 'badge-blue' : 'badge-gray'}">${esc(d.type)}</span>
    </div>
    <div class="feel-box"><p>${esc(d.note)}</p></div>
  </div>`;

  if (d.type === 'gym') {
    html += `<div class="card-sm" style="margin-bottom:10px;font-size:12px;color:var(--text2)">Les mouvements restent stables 4 semaines pour progresser, puis les alternatives disponibles tournent. Adapte la charge à ta récupération et aux entraînements de rugby. En cas de douleur au genou, arrête le mouvement douloureux et demande conseil à un professionnel de santé.</div>`;
    html += equipmentPickerHTML();
    const built = getProgramPlan(curDayIdx, d.template);
    const insight = Coach.sessionInsight(d.template, curEquip);
    html += `<div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">🧠 Coach (local, 0 donnée envoyée)</span></div><div class="ai-text">${esc(insight)}</div></div>`;
    if (built?.warmup && WARMUPS[built.warmup]) {
      const wu = WARMUPS[built.warmup];
      html += `<div class="card card-interactive fade-up" ${a11y('Échauffement : ' + wu.label)} onclick="showWarmup('${built.warmup}')">
        <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:14px;font-weight:600">🔥 ${esc(wu.label)}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${wu.items.length} étapes · voir le détail</div></div><span style="color:var(--text3)" aria-hidden="true">›</span></div></div>`;
    }
    html += `${isSelectedToday ? `<button class="btn btn-primary btn-full fade-up" style="margin:4px 0 8px" onclick="haptic('medium');startSession(${curDayIdx})">🏋 Démarrer cette séance</button>` : `<button class="btn btn-outline btn-full" style="margin:4px 0 8px" onclick="haptic('medium');startSession(${curDayIdx})">Faire cette séance aujourd’hui</button><div class="card-sm" style="margin-bottom:8px">La séance sera enregistrée à la date réelle.</div>`}
    <div style="display:flex;gap:6px;margin-bottom:12px"><button class="btn btn-outline btn-sm fade-up" style="flex:1" onclick="haptic();nav('library')">📚 Bibliothèque</button><button class="btn btn-outline btn-sm fade-up" style="flex:1" onclick="haptic();nav('tools')">🧮 Outils</button></div>`;
    (built?.exercises || []).forEach((item, i) => {
      const ex = EXERCISE_DB[item.id]; if (!ex) return;
      const resolved = ProgramEngine.resolveForEquipment(item.id, curEquip, item.variantIdx);
      const pred = Coach.predictSets(item.id);
      const predMax = pred.length ? Math.max(...pred.map(s => s.weight || 0)) : 0;
      const swapped = !!item.swappedFrom;
      html += `<div class="card fade-up" style="animation-delay:${.04 * i}s">
        <div class="ex-row-head" style="margin-bottom:3px"><span class="ex-num">${i + 1}</span><span style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">${esc(item.slotLabel)}</span>${swapped ? '<span class="chip-done">remplacé</span>' : ''}</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1;cursor:pointer" ${a11y('Détails ' + resolved.name)} onclick="haptic();showExDetail('${item.id}')">
            <div style="font-size:14px;font-weight:500">${esc(resolved.name)} ${resolved.isVariant ? '<span class="badge badge-blue" style="font-size:9px">variante</span>' : ''}</div>
            <div style="font-size:11px;color:var(--text2);margin-top:2px">${esc(ex.sets)}×${esc(ex.reps)} · ${ex.rest}s · ${esc(ex.tempo)}</div>
            <div class="muscle-list">${ex.muscles.slice(0, 3).map(m => `<span class="muscle-tag ${m === ex.primaryMuscle ? 'muscle-primary' : ''}">${esc(m)}</span>`).join('')}</div>
            ${ex.kneeImpact === 'eleve' && Storage.getProfile().health?.osgood ? `<div style="font-size:10px;color:var(--gold);margin-top:4px">⚠️ Genou : ${esc(ex.osgoodNote).slice(0, 80)}…</div>` : ''}
          </div>
          <div style="text-align:right;margin-left:10px;flex-shrink:0"><div style="font-size:9px;color:var(--text3)">repère</div><div style="font-family:var(--font-display);font-size:22px;color:var(--accent)">${predMax > 0 ? predMax + 'kg' : 'PDC'}</div><div style="font-size:8px;color:var(--text4)">méthode choisie en séance</div></div>
        </div>
        <button class="btn btn-outline btn-sm btn-full" style="margin-top:8px" ${a11y('Remplacer ' + resolved.name)} onclick="event.stopPropagation();haptic();showSwap('program',${i})">⇄ Remplacer / alternative</button>
      </div>`;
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
    <div class="pattern-chips" role="group" aria-label="Matériel disponible">${Object.entries(EQUIPMENT_PROFILES).map(([k, v]) => `<div class="pattern-chip ${curEquip.includes(k) ? 'active' : ''}" ${a11y(v.label)} aria-pressed="${curEquip.includes(k)}" onclick="toggleEquip('${k}')">${v.icon} ${esc(v.label)}</div>`).join('')}</div>
    <div style="font-size:10px;color:var(--text3);margin-top:6px">La séance s'adapte automatiquement : exercices et variantes selon ce que tu as.</div></div>`;
}
function toggleEquip(k) {
  haptic();
  if (curEquip.includes(k)) { if (curEquip.length > 1) curEquip = curEquip.filter(x => x !== k); }
  else curEquip.push(k);
  curPlan = null;          // le matériel a changé → on régénère le plan
  renderProgram();
}

/* ===== PLAN DE SÉANCE (stable + remplaçable) =====
   Construit une fois par jour/matériel ; conserve les remplacements/variantes choisis
   pour que l'affichage du programme ET la séance lancée soient identiques. */
let curPlan = null;   // { dayIdx, template, equipKey, equip, exercises:[{id, role, slotLabel, variantIdx}] }
function getProgramPlan(dayIdx, template) {
  const equipKey = Storage.equipKey(curEquip);
  const dateKey = localDateKey(selectedProgramDate());
  const healthKey = Storage.getProfile().health?.osgood ? 'osgood' : 'standard';
  const planKey = [dateKey, template, equipKey, healthKey].join('|');
  if (curPlan && curPlan.planKey === planKey) return curPlan;
  const saved = Storage.get().calendarPlans?.[planKey];
  const built = ProgramEngine.buildSession(template, curEquip, { block: rotationBlock(selectedProgramDate()) });
  curPlan = {
    dayIdx, template, equipKey, dateKey, planKey, equip: [...curEquip],
    warmup: built?.warmup,
    exercises: saved || (built?.exercises || []).map(it => ({ id: it.id, role: it.role, slotLabel: it.slotLabel, variantIdx: null }))
  };
  return curPlan;
}

/* ===== REMPLACER UN EXERCICE (programme ou séance) =====
   context: 'program' (modifie curPlan) | 'session' (modifie curSession) */
function showSwap(context, idx) {
  const item = context === 'session' ? curSession.exercises[idx] : curPlan.exercises[idx];
  const equip = context === 'session' ? curSession.equip : curEquip;
  const ex = EXERCISE_DB[item.id]; if (!ex) return;
  const { variants, swaps } = ProgramEngine.alternativesFor(item.id, item.role, equip);
  const osgood = Storage.getProfile().health?.osgood;
  const kneeBadge = e => e.kneeImpact === 'eleve' ? '<span class="badge badge-orange" style="font-size:9px">genou ⚠️</span>' : e.kneeImpact === 'faible' ? '<span class="badge badge-green" style="font-size:9px">genou ✓</span>' : '';
  let html = `<div class="sheet-handle"></div><div class="sheet-title">Remplacer l'exercice</div>
    <div class="sheet-sub">${esc(ex.name)} · blessé, gêné, ou envie de changer ? Choisis une option.</div>`;
  // Option : revenir à l'exercice d'origine si déjà remplacé
  if (item.swappedFrom) html += `<button class="btn btn-ghost btn-full btn-sm" style="margin-bottom:10px" onclick="applySwap('${context}',${idx},'restore')">↩︎ Revenir à « ${esc(EXERCISE_DB[item.swappedFrom]?.name || '')} »</button>`;
  if (variants.length) {
    html += `<div class="section-label">Variantes (même mouvement)</div>`;
    html += variants.map(v => `<div class="card-sm card-interactive" ${a11y('Variante ' + v.name)} onclick="applySwap('${context}',${idx},'variant',${v.index})">
      <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:13px;font-weight:500">${esc(v.name)}</div>
      <div style="font-size:10px;color:var(--text3)">${(v.equipmentProfiles || []).map(p => EQUIPMENT_PROFILES[p]?.label || p).join(', ')}</div></div>
      ${item.variantIdx === v.index ? '<span class="chip-done">actuel</span>' : '<span style="color:var(--text3)">›</span>'}</div></div>`).join('');
  }
  if (swaps.length) {
    html += `<div class="section-label">Autres exercices équivalents${osgood ? ' (genou-friendly en premier)' : ''}</div>`;
    html += swaps.slice(0, 10).map(id => { const e = EXERCISE_DB[id]; return `<div class="card-sm card-interactive" ${a11y('Remplacer par ' + e.name)} onclick="applySwap('${context}',${idx},'exercise','${id}')">
      <div style="display:flex;justify-content:space-between;align-items:center"><div style="flex:1"><div style="font-size:13px;font-weight:500">${esc(e.name)} ${kneeBadge(e)}</div>
      <div style="font-size:10px;color:var(--text3)">${esc(e.primaryMuscle)} · ${esc(e.sets)}×${esc(e.reps)}</div></div><span style="color:var(--text3)">›</span></div></div>`; }).join('');
  }
  if (!variants.length && !swaps.length) html += `<div class="empty-state"><span class="emoji">🤷</span><p>Aucune alternative trouvée pour ce mouvement avec ton matériel.</p></div>`;
  html += `<button class="btn btn-outline btn-full" style="margin-top:12px" onclick="closeSheet('generic-sheet')">Annuler</button>`;
  openSheet('generic-sheet', html);
}
function applySwap(context, idx, kind, arg) {
  if (context === 'program' && !curPlan) { const wk = Storage.getWeek()[curDayIdx]; if (wk) getProgramPlan(curDayIdx, wk.template); }
  if (context === 'session' && !curSession) return;
  const list = context === 'session' ? curSession && curSession.exercises : curPlan && curPlan.exercises;
  if (!list || !list[idx]) return;
  const target = list[idx];
  if (kind === 'variant') {
    target.variantIdx = (target.variantIdx === arg) ? null : arg;   // retoggle = retire la variante
  } else if (kind === 'exercise') {
    if (!target.swappedFrom) target.swappedFrom = target.id;         // mémorise l'original
    target.id = arg; target.variantIdx = null;
    if (context === 'session') { target.sets = Coach.schemeSets(arg, target.pattern || 'straight'); }
  } else if (kind === 'restore') {
    if (target.swappedFrom) { target.id = target.swappedFrom; target.swappedFrom = null; target.variantIdx = null; if (context === 'session') target.sets = Coach.schemeSets(target.id, target.pattern || 'straight'); }
  }
  if (context === 'program') {
    const state = Storage.get(); state.calendarPlans = state.calendarPlans || {};
    state.calendarPlans[curPlan.planKey] = curPlan.exercises;
    const result = Storage.save(state);
    if (!result.ok) { toast('Modification non sauvegardée', 'warn'); return; }
  }
  haptic('medium'); closeSheet('generic-sheet');
  toast('Exercice remplacé ✓', 'success', 1500);
  if (context === 'session') renderSession(); else renderProgram();
}
function showWarmup(key) {
  const wu = WARMUPS[key]; if (!wu) return;
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(wu.label)}</div>
    <div class="sheet-sub">${esc(wu.source || '')}</div>
    ${wu.items.map(it => `<div class="card-sm"><div style="display:flex;justify-content:space-between"><b style="font-size:13px">${esc(it.name)}</b><span class="badge badge-green">${esc(it.duration)}</span></div><div style="font-size:11px;color:var(--text2);margin-top:4px">${esc(it.note)}</div></div>`).join('')}
    <button class="btn btn-outline btn-full" style="margin-top:10px" onclick="closeSheet('generic-sheet')">Fermer</button>`);
}

/* ===== BIBLIOTHÈQUE D'EXERCICES (recherche + filtres) ===== */
let libQuery = '', libCat = 'all', libEquip = 'all';
function renderLibrary() {
  const cats = ['all', ...Array.from(new Set(Object.values(EXERCISE_DB).map(e => e.category)))];
  const catLabel = { all: 'Tous', force: 'Force', puissance: 'Puissance', pliometrie: 'Pliométrie', athletisme: 'Athlé', core: 'Core', mobilite: 'Mobilité', prevention: 'Prévention', posture: 'Posture', cardio: 'Cardio' };
  const q = libQuery.toLowerCase();
  const list = Object.entries(EXERCISE_DB).filter(([id, ex]) => {
    if (libCat !== 'all' && ex.category !== libCat) return false;
    if (libEquip !== 'all' && !(ex.equipmentProfiles || []).includes(libEquip) && !(ex.variants || []).some(v => (v.equipmentProfiles || []).includes(libEquip))) return false;
    if (q && !(ex.name.toLowerCase().includes(q) || (ex.muscles || []).join(' ').toLowerCase().includes(q) || (ex.primaryMuscle || '').toLowerCase().includes(q))) return false;
    return true;
  });
  document.getElementById('page-library').innerHTML = pageHeader('BIBLIOTHÈQUE', `${Object.keys(EXERCISE_DB).length} exercices · ${list.length} affichés`, { back: true, fallback: 'program' }) + `
  <div class="px">
    <input class="input" type="search" placeholder="🔍 Rechercher (nom, muscle…)" value="${esc(libQuery)}" aria-label="Rechercher un exercice" oninput="libQuery=this.value;renderLibrary();" style="margin-bottom:8px">
    <div class="pattern-chips" role="group" aria-label="Filtrer par catégorie">${cats.map(c => `<div class="pattern-chip ${libCat === c ? 'active' : ''}" ${a11y(catLabel[c] || c)} aria-pressed="${libCat === c}" onclick="libCat='${c}';renderLibrary();">${catLabel[c] || c}</div>`).join('')}</div>
    <div class="pattern-chips" role="group" aria-label="Filtrer par matériel"><div class="pattern-chip ${libEquip === 'all' ? 'active' : ''}" ${a11y('Tout matériel')} aria-pressed="${libEquip === 'all'}" onclick="libEquip='all';renderLibrary();">Tout matériel</div>${Object.entries(EQUIPMENT_PROFILES).map(([k, v]) => `<div class="pattern-chip ${libEquip === k ? 'active' : ''}" ${a11y(v.label)} aria-pressed="${libEquip === k}" onclick="libEquip='${k}';renderLibrary();">${v.icon} ${esc(v.label)}</div>`).join('')}</div>
    <div style="margin-top:4px">${list.length ? list.map(([id, ex]) => `<div class="card-sm card-interactive" ${a11y(ex.name)} onclick="haptic();showExDetail('${id}')">
      <div style="display:flex;justify-content:space-between;align-items:center"><div style="flex:1"><div style="font-size:13px;font-weight:500">${esc(ex.name)}</div>
      <div style="font-size:10px;color:var(--text3)">${esc(ex.primaryMuscle)} · ${esc(catLabel[ex.category] || ex.category)}</div></div>
      ${ex.kneeImpact === 'eleve' ? '<span class="badge badge-orange" style="font-size:9px">genou ⚠️</span>' : ''}</div></div>`).join('') : '<div class="empty-state"><span class="emoji">🔍</span><p>Aucun exercice ne correspond.</p></div>'}</div>
  </div>`;
}

/* ===== ÉDITEUR DE SEMAINE ===== */
function showWeekEditor() {
  const week = Storage.getWeek();
  const typeOpts = (sel) => ['rugby', 'gym', 'mobility', 'rest'].map(t => `<option value="${t}" ${t === sel ? 'selected' : ''}>${{ rugby: 'Rugby', gym: 'Salle', mobility: 'Mobilité', rest: 'Repos' }[t]}</option>`).join('');
  const tplOpts = (sel) => ['', ...Object.keys(SESSION_TEMPLATES)].map(t => `<option value="${t}" ${t === sel ? 'selected' : ''}>${t ? SESSION_TEMPLATES[t].label : '—'}</option>`).join('');
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Modifier la semaine</div>
    <div class="sheet-sub">Choisis le type et, pour les jours salle, le modèle de séance.</div>
    ${week.map((d, i) => `<div class="card-sm"><div style="font-weight:600;font-size:13px;margin-bottom:6px">${esc(d.name)}</div>
      <div class="input-grid-2"><select class="input input-sm" id="wk-type-${i}" aria-label="Type ${esc(d.name)}" onchange="document.getElementById('wk-tpl-row-'+${i}).style.display=this.value==='gym'?'block':'none'">${typeOpts(d.type)}</select>
      <input class="input input-sm" id="wk-label-${i}" value="${esc(d.label)}" aria-label="Libellé ${esc(d.name)}"></div>
      <div id="wk-tpl-row-${i}" style="margin-top:6px;display:${d.type === 'gym' ? 'block' : 'none'}"><select class="input input-sm" id="wk-tpl-${i}" aria-label="Modèle ${esc(d.name)}">${tplOpts(d.template || '')}</select></div></div>`).join('')}
    <div style="display:flex;gap:6px;margin-top:10px"><button class="btn btn-primary" style="flex:1" onclick="saveWeekEditor()">Enregistrer</button><button class="btn btn-outline" onclick="Storage.saveWeek(null);closeSheet('generic-sheet');toast('Semaine réinitialisée');renderProgram()">Réinitialiser</button></div>`);
}
function saveWeekEditor() {
  const base = Storage.getWeek();
  const week = base.map((d, i) => {
    const type = document.getElementById('wk-type-' + i).value;
    return { ...d, type, label: document.getElementById('wk-label-' + i).value || d.label, template: type === 'gym' ? (document.getElementById('wk-tpl-' + i).value || 'fullbody') : null };
  });
  const res = Storage.saveWeek(week);
  if (res.ok === false) { toast('Échec de l\'enregistrement : ' + res.error, 'error'); return; }
  closeSheet('generic-sheet'); toast('Semaine enregistrée ✓'); renderProgram();
}

