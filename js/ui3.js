/* =====================================================================
   UI3 — stats, nutrition, profil, fiche exercice, init de l'app
   ===================================================================== */

/* ===== STATS ===== */
let statsTab = 'overview';
function renderStats() {
  const s = Storage.get();
  document.getElementById('page-stats').innerHTML = `<div class="page-header"><div class="page-title">STATS</div></div>
  <div class="stats-tabs" id="stats-tabs">
    ${[['overview', 'Vue d\'ensemble'], ['exercises', 'Force'], ['muscles', 'Muscles'], ['athletics', 'Athlé'], ['body', 'Corps']].map(([k, l]) => `<button class="stats-tab-btn ${statsTab === k ? 'active' : ''}" onclick="statsTab='${k}';renderStats()">${l}</button>`).join('')}
  </div>
  <div class="px" style="padding-top:12px" id="stats-body"></div>`;
  const body = document.getElementById('stats-body');
  if (statsTab === 'overview') renderStatsOverview(body, s);
  else if (statsTab === 'exercises') renderStatsExercises(body, s);
  else if (statsTab === 'muscles') renderStatsMuscles(body, s);
  else if (statsTab === 'athletics') renderStatsAthletics(body, s);
  else if (statsTab === 'body') renderStatsBody(body, s);
}
function renderStatsBody(body, s) {
  const profile = s.profile;
  const latest = Storage.getLatestBody();
  const a = Body.analyze(profile, latest);
  const bfProj = null;
  const card = (label, val, unit, sub) => `<div class="stat-box"><div class="stat-val">${val != null ? val : '—'}${val != null && unit ? `<span style="font-size:13px">${unit}</span>` : ''}</div><div class="stat-lbl">${label}${sub ? `<br><span style="color:var(--text4)">${sub}</span>` : ''}</div></div>`;
  let html = `<div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">🧬 Composition & longévité</span></div>
    <div class="ai-text">Estimations calculées sur ton appareil à partir de mesures au ruban. Ce sont des <b>estimations</b> (méthode Navy, FFMI, Lee) — utiles pour suivre une tendance, pas des mesures cliniques (DEXA/impédancemétrie).</div></div>`;
  html += `<div class="stats-row stats-2 fade-up">
    ${card('Masse grasse', a.bodyFat, '%', 'estim. ruban Navy')}
    ${card('Masse maigre', a.leanMass, 'kg', '')}
  </div>
  <div class="stats-row stats-2 fade-up">
    ${card('Masse musculaire', a.muscleMass, 'kg', 'muscle squelettique estimé')}
    ${card('FFMI', a.ffmi, '', '~22 entraîné, ~25 limite nat.')}
  </div>
  <div class="stats-row stats-2 fade-up">
    ${card('IMC', a.bmi, '', 'peu fiable si musclé')}
    ${card('Âge de forme', a.fitnessAge, 'ans', a.vo2max ? 'VO2max ~' + a.vo2max : 'renseigne FC repos + âge')}
  </div>
  <button class="btn btn-primary btn-full fade-up" style="margin:4px 0 10px" onclick="showBodyEntry()">✎ Mettre à jour mes mesures</button>`;
  // courbes : masse grasse & masse maigre dans le temps
  const bl = Storage.getBodyLog().slice().reverse().filter(b => b.bodyFat != null || b.weight != null);
  if (bl.length >= 2) {
    html += `<div class="card fade-up"><div class="input-label">Évolution composition</div><div class="chart-wrap chart-160"><canvas id="chart-body"></canvas></div></div>`;
  } else {
    html += `<div class="card-sm fade-up" style="font-size:11px;color:var(--text3)">Enregistre tes mesures régulièrement (toutes les 2-4 semaines) pour voir évoluer ta masse grasse et ta masse maigre.</div>`;
  }
  // repères scientifiques honnêtes
  html += `<div class="card-sm fade-up" style="margin-top:10px;font-size:10px;color:var(--text3);line-height:1.6">
    📚 <b>%MG (Navy)</b> : Hodgdon &amp; Beckett 1984, ±3-4% vs DEXA. <b>FFMI</b> : Kouri 1995. <b>Masse musculaire</b> : d'après Lee 2000 (approximation). <b>VO2max/âge de forme</b> : modèle non-exercice type Jurca 2005.<br>
    ⚠️ La <b>densité osseuse</b> ne peut pas être estimée par une app : elle nécessite un examen DEXA. Ne t'y fie pas pour un diagnostic — consulte un professionnel.</div>`;
  body.innerHTML = html;
  if (bl.length >= 2) {
    const pal = chartPalette();
    lineChart('chart-body', bl.map(b => fmtDate(b.date)), [
      { label: 'Masse grasse %', data: bl.map(b => b.bodyFat ?? null), borderColor: pal.gold, backgroundColor: pal.goldDim, fill: false },
      { label: 'Poids (kg)', data: bl.map(b => b.weight ?? null), borderColor: pal.accent, backgroundColor: pal.accentDim, fill: false }
    ]);
  }
}
function showBodyEntry() {
  const p = Storage.getProfile(); const last = Storage.getLatestBody() || {};
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Mes mesures</div>
    <div class="sheet-sub">Tout est optionnel. Mesure au ruban, à jeun le matin de préférence.</div>
    <div class="input-grid-2">
      <div><div class="input-label">Poids (kg)</div><input class="input" type="number" step="0.1" id="bd-weight" value="${last.weight ?? p.weight ?? ''}"></div>
      <div><div class="input-label">Âge</div><input class="input" type="number" id="bd-age" value="${p.age ?? ''}"></div>
    </div>
    <div class="input-label" style="margin-top:8px">Sexe (pour les formules)</div>
    <select class="input" id="bd-sex"><option value="M" ${p.sex !== 'F' ? 'selected' : ''}>Homme</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Femme</option></select>
    <div class="section-label">Tour (cm) — pour la masse grasse</div>
    <div class="input-grid-3">
      <div><div class="input-label">Cou</div><input class="input input-sm" type="number" step="0.1" id="bd-neck" value="${last.neck ?? p.neck ?? ''}"></div>
      <div><div class="input-label">Ventre</div><input class="input input-sm" type="number" step="0.1" id="bd-waist" value="${last.waist ?? p.waist ?? ''}"></div>
      <div><div class="input-label">Hanches*</div><input class="input input-sm" type="number" step="0.1" id="bd-hip" value="${last.hip ?? p.hip ?? ''}"></div>
    </div>
    <div style="font-size:9px;color:var(--text3);margin-top:3px">*Hanches nécessaires uniquement pour les femmes.</div>
    <div class="input-label" style="margin-top:8px">FC au repos (bpm) — pour l'âge de forme</div>
    <input class="input" type="number" id="bd-rhr" value="${p.restingHR ?? ''}" placeholder="ex. 55 (au réveil)">
    <button class="btn btn-primary btn-full" style="margin-top:12px" onclick="saveBodyEntry()">Enregistrer</button>`);
}
function saveBodyEntry() {
  const g = id => document.getElementById(id).value;
  const num = v => v === '' ? null : +v;
  const weight = num(g('bd-weight')), neck = num(g('bd-neck')), waist = num(g('bd-waist')), hip = num(g('bd-hip'));
  const age = num(g('bd-age')), sex = g('bd-sex'), rhr = num(g('bd-rhr'));
  // mémorise les champs stables dans le profil
  Storage.saveProfile({ age, sex, neck, waist, hip, restingHR: rhr, ...(weight ? { weight } : {}) });
  // calcule la MG pour l'historiser
  const bf = Body.bodyFatNavy({ sex, heightCm: Storage.getProfile().height, neck, waist, hip });
  const entry = { weight, neck, waist, hip };
  if (bf != null) { entry.bodyFat = bf; const m = Body.masses(weight || Storage.getProfile().weight, bf); if (m) { const f = Body.ffmi(m.lean, Storage.getProfile().height); entry.ffmi = f ? f.normalized : null; } }
  const res = Storage.logBody(entry);
  if (res && res.ok === false) { toast('Échec enregistrement : ' + res.error, 'error'); return; }
  closeSheet('generic-sheet'); toast('Mesures enregistrées ✓'); renderStats();
}
/* Helper générique de graphique ligne (réutilisé partout, couleurs selon le thème) */
function lineChart(canvasId, labels, datasets, opts = {}) {
  const c = document.getElementById(canvasId); if (!c || !window.Chart) return;
  if (charts[canvasId]) { charts[canvasId].destroy(); }
  const txt = themeColor('--text3', '#73738c'), txt2 = themeColor('--text2', '#9b9bb2'), grid = themeColor('--grid', 'rgba(255,255,255,.05)');
  charts[canvasId] = new Chart(c, {
    type: 'line',
    data: { labels, datasets: datasets.map(d => ({ tension: .3, pointRadius: 2, borderWidth: 2, fill: d.fill ?? false, ...d })) },
    options: {
      plugins: { legend: { display: datasets.length > 1, labels: { color: txt2, boxWidth: 10, font: { size: 10 } } } },
      scales: {
        x: { ticks: { color: txt, maxTicksLimit: 6, font: { size: 9 } }, grid: { display: false } },
        y: { ticks: { color: txt, font: { size: 9 } }, grid: { color: grid }, reverse: !!opts.reverse }
      },
      maintainAspectRatio: false, animation: { duration: 500 }
    }
  });
}
// Couleurs d'accent/or/bleu selon le thème, pour les datasets
function chartPalette() { return { accent: themeColor('--accent', '#0fba82'), accentDim: themeColor('--accent-dim', 'rgba(15,186,130,.12)'), gold: themeColor('--gold', '#f0a030'), goldDim: themeColor('--gold-dim', 'rgba(240,160,48,.12)'), blue: themeColor('--blue', '#4d9ef5'), blueDim: themeColor('--blue-dim', 'rgba(77,158,245,.12)'), grid: themeColor('--grid', 'rgba(255,255,255,.05)'), txt: themeColor('--text3', '#73738c'), txt2: themeColor('--text2', '#9b9bb2') }; }

function renderStatsOverview(body, s) {
  const wk = Coach.weekAnalysis(s.sessionLogs.slice(0, 7));
  const totalVol = s.sessionLogs.reduce((a, sess) => a + Storage.sessionVolume(sess), 0);
  // tonnage par semaine (8 dernières semaines)
  const weeks = {};
  s.sessionLogs.forEach(sess => { const d = new Date(sess.date); const wk = d.getFullYear() + '-' + String(Math.ceil((((d - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1) / 7)).padStart(2, '0'); weeks[wk] = (weeks[wk] || 0) + Storage.sessionVolume(sess); });
  const wkKeys = Object.keys(weeks).sort().slice(-8);
  body.innerHTML = `<div class="stats-row stats-2 fade-up">
    <div class="stat-box"><div class="stat-val">${s.sessionLogs.length}</div><div class="stat-lbl">séances totales</div></div>
    <div class="stat-box"><div class="stat-val">${(totalVol / 1000).toFixed(1)}<span style="font-size:13px">t</span></div><div class="stat-lbl">volume cumulé</div></div></div>
  <div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">🧠 Analyse semaine</span></div><div class="ai-text">RPE moyen : <b>${wk.avgRpe}</b><br>${esc(wk.recommendation)}</div></div>
  <div class="card fade-up"><div class="input-label">Poids corporel</div><div class="chart-wrap chart-160"><canvas id="chart-weight"></canvas></div></div>
  ${wkKeys.length >= 2 ? `<div class="card fade-up"><div class="input-label">Charge d'entraînement par semaine (tonnes)</div><div class="chart-wrap chart-140"><canvas id="chart-tonnage"></canvas></div></div>` : ''}`;
  const pal = chartPalette();
  const data = s.weightLog.slice(-30);
  lineChart('chart-weight', data.map(w => fmtDate(w.date)), [{ label: 'Poids', data: data.map(w => w.weight), borderColor: pal.accent, backgroundColor: pal.accentDim, fill: true }]);
  if (wkKeys.length >= 2) {
    const c = document.getElementById('chart-tonnage');
    if (c && window.Chart) { if (charts['chart-tonnage']) charts['chart-tonnage'].destroy(); charts['chart-tonnage'] = new Chart(c, { type: 'bar', data: { labels: wkKeys.map(k => 'S' + k.slice(-2)), datasets: [{ data: wkKeys.map(k => +(weeks[k] / 1000).toFixed(1)), backgroundColor: pal.blueDim, borderColor: pal.blue, borderWidth: 1, borderRadius: 4 }] }, options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: pal.txt, font: { size: 9 } }, grid: { display: false } }, y: { ticks: { color: pal.txt, font: { size: 9 } }, grid: { color: pal.grid } } }, maintainAspectRatio: false } }); }
  }
}
function renderStatsExercises(body, s) {
  const prs = Storage.getForcePRs();
  const ids = [...new Set(Object.values(prs).map(p => p.exId))];
  if (!ids.length) { body.innerHTML = `<div class="empty-state"><span class="emoji">📊</span><p>Fais quelques séances pour voir tes 1RM estimés et ta progression.</p></div>`; return; }
  body.innerHTML = ids.map((id, i) => {
    const ex = EXERCISE_DB[id]; const list = Storage.getForcePRsForExercise(id).sort((a, b) => b.est1rm - a.est1rm);
    const top = list[0];
    // historique 1RM agrégé (toutes variantes matériel) trié par date
    const allHist = list.flatMap(pr => pr.history).sort((a, b) => new Date(a.date) - new Date(b.date));
    const first = allHist[0], gain = first ? Math.round((top.est1rm - first.est1rm) * 10) / 10 : 0;
    const proj = Coach.projectForce(id, 8);
    const projHtml = (proj && proj.points >= 3 && proj.r2 >= 0.5 && proj.perWeek > 0 && proj.projected > top.est1rm) ?
      `<div class="pred-card" style="margin-top:8px;padding:10px 12px"><div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">Projection +8 sem.</div><div style="font-size:10px;color:var(--text3)">${proj.perWeek > 0 ? '+' : ''}${proj.perWeek}kg/sem · fiabilité ${Math.round(proj.r2 * 100)}%</div></div><div class="pred-weight" style="font-size:26px">${proj.projected}kg</div></div></div>` : '';
    return `<div class="card fade-up" style="animation-delay:${.03 * i}s"><div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div><div style="font-size:14px;font-weight:600">${esc(ex?.name || id)}</div>
      <div style="font-size:10px;color:var(--text3)">1RM estimé ${gain >= 0 ? '· <span style="color:var(--accent)">+' + gain + 'kg</span> depuis le début' : ''}</div></div>
      <div style="font-family:var(--font-display);font-size:22px;color:var(--accent)">${top.est1rm}kg</div></div>
      ${allHist.length >= 2 ? `<div class="chart-wrap" style="height:100px;margin-top:8px"><canvas id="chart-ex-${i}"></canvas></div>` : '<div style="font-size:10px;color:var(--text3);margin-top:6px">Enregistre plus de séances pour voir la courbe.</div>'}${projHtml}</div>`;
  }).join('');
  // dessine les courbes après insertion du DOM
  ids.forEach((id, i) => {
    const list = Storage.getForcePRsForExercise(id);
    const allHist = list.flatMap(pr => pr.history).sort((a, b) => new Date(a.date) - new Date(b.date));
    if (allHist.length >= 2) { const pal = chartPalette(); lineChart('chart-ex-' + i, allHist.map(h => fmtDate(h.date)), [{ label: '1RM', data: allHist.map(h => h.est1rm), borderColor: pal.accent, backgroundColor: pal.accentDim, fill: true }]); }
  });
}
function renderStatsMuscles(body, s) {
  const vol = {};
  s.sessionLogs.forEach(sess => (sess.exercises || []).forEach(ex => { const e = EXERCISE_DB[ex.id]; if (!e) return; const v = (ex.sets || []).reduce((a, set) => a + (set.done ? (set.weight || 0) * (parseInt(set.reps) || 0) : 0), 0); vol[e.primaryMuscle] = (vol[e.primaryMuscle] || 0) + v; }));
  const entries = Object.entries(vol).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { body.innerHTML = `<div class="empty-state"><span class="emoji">💪</span><p>Le volume par muscle apparaîtra ici.</p></div>`; return; }
  const max = entries[0][1] || 1;
  body.innerHTML = `<div class="card fade-up"><div class="input-label">Répartition du volume par muscle</div><div class="chart-wrap" style="height:${Math.max(160, entries.length * 26)}px;margin-top:8px"><canvas id="chart-muscles"></canvas></div></div>`
    + entries.map(([m, v]) => `<div class="card-sm fade-up"><div class="prog-header"><span class="prog-label">${esc(m)}</span><span class="prog-val">${(v / 1000).toFixed(1)}t</span></div><div class="prog-bg"><div class="prog-fill" style="width:${v / max * 100}%"></div></div></div>`).join('');
  const c = document.getElementById('chart-muscles'); const pal = chartPalette();
  if (c && window.Chart) { if (charts['chart-muscles']) charts['chart-muscles'].destroy(); charts['chart-muscles'] = new Chart(c, { type: 'bar', data: { labels: entries.map(e => e[0]), datasets: [{ data: entries.map(e => +(e[1] / 1000).toFixed(1)), backgroundColor: pal.accentDim, borderColor: pal.accent, borderWidth: 1, borderRadius: 4 }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { ticks: { color: pal.txt, font: { size: 9 } }, grid: { color: pal.grid } }, y: { ticks: { color: pal.txt2, font: { size: 9 } }, grid: { display: false } } }, maintainAspectRatio: false } }); }
}
const ATH_LABELS = Object.fromEntries(Object.entries(ATH_TESTS).map(([k, v]) => [k, v.label]));
const ATH_LOWER_BETTER = new Set(Object.entries(ATH_TESTS).filter(([k, v]) => v.better === 'low').map(([k]) => k));
// Résout un store-key éventuellement paramétrique (ex. "sprint@30") en libellé + sens
function athMeta(storeKey) {
  const [base, param] = storeKey.split('@');
  const t = ATH_TESTS[base] || {};
  const label = (t.parametric && param) ? `${t.label} ${param} ${t.parametric.unit}` : (t.label || storeKey);
  return { base, param, label, lower: t.better === 'low' };
}
function renderStatsAthletics(body, s) {
  const ath = Storage.getAthleticPRs();
  const entries = Object.entries(ath);
  body.innerHTML = `<div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">⚡ Profil athlétique</span></div><div class="ai-text">Suis l'évolution de ta vitesse, ta détente et ton agilité. Pour les sprints et l'agilité, plus la courbe descend, mieux c'est.</div></div>
  ${entries.length ? entries.map(([id, pr], i) => {
    const meta = athMeta(id);
    const h = (pr.history || []);
    const prev = h.length >= 2 ? h[h.length - 2].value : null;
    const trend = prev != null ? (pr.value - prev) : null;
    const better = trend != null ? (meta.lower ? trend < 0 : trend > 0) : null;
    const proj = Coach.projectAthletic(id, 8);
    const improving = proj && proj.points >= 3 && proj.r2 >= 0.5 && (meta.lower ? proj.perWeek < 0 : proj.perWeek > 0);
    const projHtml = improving ? `<div style="font-size:10px;color:var(--accent);margin-top:6px">🎯 Projeté à +8 sem. : <b>${proj.projected} ${esc(pr.unit)}</b> (fiabilité ${Math.round(proj.r2 * 100)}%)</div>` : '';
    return `<div class="card fade-up" style="animation-delay:${.03 * i}s"><div style="display:flex;justify-content:space-between;align-items:center">
      <div><div style="font-size:13px;font-weight:600">${esc(meta.label)}</div><div style="font-size:10px;color:var(--text3)">meilleur ${pr.allBest ?? pr.value} · ${h.length} mesure(s)${trend != null ? ' · dernier <span style="color:' + (better ? 'var(--accent)' : 'var(--gold)') + '">' + (trend > 0 ? '+' : '') + Math.round(trend * 100) / 100 + esc(pr.unit) + '</span>' : ''}</div></div>
      <div style="font-family:var(--font-display);font-size:20px;color:var(--accent)">${pr.value} ${esc(pr.unit)}</div></div>
      ${h.length >= 2 ? `<div class="chart-wrap" style="height:90px;margin-top:8px"><canvas id="chart-ath-${i}"></canvas></div>` : ''}${projHtml}</div>`;
  }).join('') : `<div class="empty-state"><span class="emoji">⚡</span><p>Aucun test enregistré. Va dans Records → Qualités athlétiques.</p></div>`}
  <button class="btn btn-primary btn-full fade-up" style="margin-top:10px" onclick="nav('prs')">+ Enregistrer un test</button>`;
  entries.forEach(([id, pr], i) => {
    const h = pr.history || [];
    if (h.length >= 2) { const pal = chartPalette(); lineChart('chart-ath-' + i, h.map(x => fmtDate(x.date)), [{ label: athMeta(id).label, data: h.map(x => x.value), borderColor: pal.blue, backgroundColor: pal.blueDim, fill: true }], { reverse: athMeta(id).lower }); }
  });
}

/* ===== NUTRITION (simplifiée mais fonctionnelle) ===== */
const BASE_FOODS = [
  { name: 'Œuf entier', emoji: '🥚', kcal: 143, p: 13, c: 1, f: 10 }, { name: 'Blanc de poulet', emoji: '🍗', kcal: 165, p: 31, c: 0, f: 4 },
  { name: 'Saumon cuit', emoji: '🐟', kcal: 206, p: 22, c: 0, f: 13 }, { name: 'Riz cuit', emoji: '🍚', kcal: 130, p: 2.7, c: 28, f: 0.3 },
  { name: 'Patate douce', emoji: '🍠', kcal: 86, p: 1.6, c: 20, f: 0.1 }, { name: 'Skyr nature', emoji: '🥛', kcal: 63, p: 11, c: 4, f: 0.2 },
  { name: 'Banane', emoji: '🍌', kcal: 89, p: 1.1, c: 23, f: 0.3 }, { name: 'Flocons d\'avoine', emoji: '🥣', kcal: 389, p: 17, c: 66, f: 7 },
  { name: 'Pain complet', emoji: '🍞', kcal: 247, p: 13, c: 41, f: 3.4 }, { name: 'Amandes', emoji: '🌰', kcal: 579, p: 21, c: 22, f: 50 },
  { name: 'Avocat', emoji: '🥑', kcal: 160, p: 2, c: 9, f: 15 }, { name: 'Yaourt grec 0%', emoji: '🥛', kcal: 59, p: 10, c: 3.6, f: 0.4 }
];
function renderNutrition() {
  const goal = Storage.getNutritionGoals();
  let day = Storage.getTodayNutrition();
  if (!day) { day = { date: new Date().toISOString(), meals: [{ name: 'Petit-déj', emoji: '🌅', items: [] }, { name: 'Déjeuner', emoji: '🍽️', items: [] }, { name: 'Collation', emoji: '🍎', items: [] }, { name: 'Dîner', emoji: '🌙', items: [] }, { name: 'Après séance', emoji: '🥤', items: [] }] }; }
  const tot = day.meals.reduce((a, m) => { m.items.forEach(i => { const q = (i.qty || 100) / 100; a.kcal += (i.kcal || 0) * q; a.p += (i.p || 0) * q; a.c += (i.c || 0) * q; a.f += (i.f || 0) * q; }); return a; }, { kcal: 0, p: 0, c: 0, f: 0 });
  const bar = (lbl, val, max, cls) => `<div style="margin-bottom:8px"><div class="prog-header"><span class="prog-label">${lbl}</span><span class="prog-val">${Math.round(val)}/${max}</span></div><div class="prog-bg"><div class="prog-fill ${cls}" style="width:${Math.min(100, val / max * 100)}%"></div></div></div>`;
  document.getElementById('page-nutrition').innerHTML = pageHeader('NUTRITION', '', { back: true }) + `<div class="px">
    <div class="card fade-up">${bar('Calories', tot.kcal, goal.kcal, '')}${bar('Protéines', tot.p, goal.protein, 'prog-fill-blue')}${bar('Glucides', tot.c, goal.carbs, 'prog-fill-gold')}${bar('Lipides', tot.f, goal.fat, 'prog-fill-red')}</div>
    ${day.meals.map((m, mi) => `<div class="card fade-up"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span style="font-weight:600">${m.emoji} ${esc(m.name)}</span><button class="btn btn-xs btn-outline" onclick="addFoodSheet(${mi})">+ Aliment</button></div>
      ${m.items.length ? m.items.map((i, ii) => `<div class="food-log-item"><div class="food-icon">${i.emoji || '🍴'}</div><div class="food-name">${esc(i.name)}<div class="food-sub">${i.qty || 100}g</div></div><div class="food-kcal">${Math.round((i.kcal || 0) * ((i.qty || 100) / 100))} kcal</div><button class="btn btn-ghost btn-xs" onclick="removeFood(${mi},${ii})">✕</button></div>`).join('') : '<div style="font-size:11px;color:var(--text3)">Vide</div>'}</div>`).join('')}
  </div>`;
  window._nutDay = day;
}
function addFoodSheet(mi) {
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">Ajouter un aliment</div>
    <div class="input-label">Aliments courants</div>
    <div class="muscle-list">${BASE_FOODS.map((f, fi) => `<span class="muscle-tag card-interactive" onclick="addFood(${mi},${fi})">${f.emoji} ${esc(f.name)}</span>`).join('')}</div>
    <div class="divider"></div><div class="input-label">Manuel</div>
    <input class="input input-sm" id="mf-name" placeholder="Nom"><div class="input-grid-2" style="margin-top:6px"><input class="input input-sm" id="mf-kcal" type="number" placeholder="kcal/100g"><input class="input input-sm" id="mf-qty" type="number" placeholder="grammes" value="100"></div>
    <div class="input-grid-3" style="margin-top:6px"><input class="input input-sm" id="mf-p" type="number" placeholder="P"><input class="input input-sm" id="mf-c" type="number" placeholder="G"><input class="input input-sm" id="mf-f" type="number" placeholder="L"></div>
    <button class="btn btn-primary btn-full" style="margin-top:10px" onclick="addFoodManual(${mi})">Ajouter</button>`);
}
function addFood(mi, fi) { const f = BASE_FOODS[fi]; const day = window._nutDay; const qty = +prompt('Quantité (g)', '100') || 100; day.meals[mi].items.push({ ...f, qty }); Storage.saveTodayNutrition(day); closeSheet('generic-sheet'); renderNutrition(); }
function addFoodManual(mi) { const day = window._nutDay; const name = document.getElementById('mf-name').value; if (!name) { toast('Nom requis', 'warn'); return; } day.meals[mi].items.push({ name, emoji: '🍴', kcal: +document.getElementById('mf-kcal').value || 0, p: +document.getElementById('mf-p').value || 0, c: +document.getElementById('mf-c').value || 0, f: +document.getElementById('mf-f').value || 0, qty: +document.getElementById('mf-qty').value || 100 }); Storage.saveTodayNutrition(day); closeSheet('generic-sheet'); renderNutrition(); }
function removeFood(mi, ii) { const day = window._nutDay; day.meals[mi].items.splice(ii, 1); Storage.saveTodayNutrition(day); renderNutrition(); }

/* ===== PROFIL ===== */
function renderProfile() {
  const p = Storage.getProfile(); const set = Storage.getSettings();
  document.getElementById('page-profile').innerHTML = pageHeader('PROFIL', '', { back: true }) + `<div class="px">
  <div class="card fade-up"><div class="input-grid-2"><div><div class="input-label">Poids actuel (kg)</div><input class="input" type="number" step="0.1" id="pf-weight" value="${p.weight}"></div><div><div class="input-label">Objectif (kg)</div><input class="input" type="number" step="0.1" id="pf-target" value="${p.targetWeight}"></div></div>
    <div class="input-label" style="margin-top:8px">Taille (cm)</div><input class="input" type="number" id="pf-height" value="${p.height}">
    <button class="btn btn-primary btn-full" style="margin-top:10px" onclick="saveProfile()">Enregistrer</button></div>

  <div class="card fade-up"><div class="input-label">Santé (adapte les séances)</div>
    ${toggleRow('Osgood-Schlatter (genoux)', 'osgood', p.health?.osgood)}
    ${toggleRow('Douleurs cou/nuque', 'neckPain', p.health?.neckPain)}
    ${toggleRow('Travail postural', 'posture', p.health?.posture)}</div>

  <div class="card fade-up"><div class="input-label">Apparence</div>
    <div class="seg" role="group" aria-label="Thème de l'application">
      ${['system', 'light', 'dark'].map(t => `<button class="seg-btn ${Theme.get() === t ? 'active' : ''}" aria-pressed="${Theme.get() === t}" onclick="Theme.set('${t}');renderProfile()">${{ system: '🌓 Système', light: '☀️ Clair', dark: '🌙 Sombre' }[t]}</button>`).join('')}
    </div></div>

  <div class="card fade-up"><div class="input-label">Réglages</div>
    ${toggleRowSetting('Démarrer le repos auto', 'restAutoStart', set.restAutoStart)}
    ${toggleRowSetting('Son des minuteurs', 'soundOnTimer', set.soundOnTimer)}</div>

  <div class="card fade-up"><div class="input-label">Objectifs nutrition</div>
    <div class="input-grid-2"><input class="input input-sm" id="ng-kcal" type="number" value="${Storage.getNutritionGoals().kcal}" placeholder="kcal"><input class="input input-sm" id="ng-p" type="number" value="${Storage.getNutritionGoals().protein}" placeholder="protéines"></div>
    <div class="input-grid-2" style="margin-top:6px"><input class="input input-sm" id="ng-c" type="number" value="${Storage.getNutritionGoals().carbs}" placeholder="glucides"><input class="input input-sm" id="ng-f" type="number" value="${Storage.getNutritionGoals().fat}" placeholder="lipides"></div>
    <button class="btn btn-outline btn-full btn-sm" style="margin-top:8px" onclick="saveNutGoals()">Enregistrer les objectifs</button></div>

  <div class="card fade-up"><div class="input-label">Deezer</div><input class="input input-sm" id="pf-deezer" placeholder="URL playlist" value="${esc(p.deezerPlaylistUrl || '')}"><button class="btn btn-outline btn-full btn-sm" style="margin-top:8px" onclick="saveDeezer()">Enregistrer</button></div>

  <div class="card fade-up"><div class="input-label">Données (100% sur ton appareil)</div>
    <button class="btn btn-primary btn-full" style="margin-bottom:6px" onclick="Storage.exportData();toast('Export téléchargé')">⬇ Exporter (sauvegarde)</button>
    <input type="file" id="import-file" accept="application/json" style="display:none" onchange="doImport(event)">
    <button class="btn btn-outline btn-full" style="margin-bottom:6px" onclick="document.getElementById('import-file').click()">⬆ Importer (fusionner)</button>
    <button class="btn btn-danger btn-full btn-sm" onclick="if(confirm('Tout effacer ?'))Storage.reset()">Réinitialiser</button>
    <div style="font-size:10px;color:var(--text3);margin-top:8px">Conseil : exporte une fois/semaine vers ton iCloud ou Google Drive.</div></div>
  </div>`;
}
function toggleRow(label, key, val) { return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:.5px solid var(--border)"><span style="font-size:13px">${label}</span><button class="btn btn-xs ${val ? 'btn-primary' : 'btn-outline'}" onclick="toggleHealth('${key}')">${val ? 'Activé' : 'Désactivé'}</button></div>`; }
function toggleRowSetting(label, key, val) { return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:.5px solid var(--border)"><span style="font-size:13px">${label}</span><button class="btn btn-xs ${val ? 'btn-primary' : 'btn-outline'}" onclick="toggleSetting('${key}')">${val ? 'ON' : 'OFF'}</button></div>`; }
function toggleHealth(key) { const p = Storage.getProfile(); const h = { ...p.health }; h[key] = !h[key]; Storage.saveProfile({ health: h }); renderProfile(); }
function toggleSetting(key) { const set = Storage.getSettings(); Storage.saveSettings({ [key]: !set[key] }); renderProfile(); }
function saveProfile() { Storage.logWeight(+document.getElementById('pf-weight').value); Storage.saveProfile({ targetWeight: +document.getElementById('pf-target').value, height: +document.getElementById('pf-height').value }); toast('Profil enregistré'); }
function saveNutGoals() { Storage.saveNutritionGoals({ kcal: +document.getElementById('ng-kcal').value, protein: +document.getElementById('ng-p').value, carbs: +document.getElementById('ng-c').value, fat: +document.getElementById('ng-f').value }); toast('Objectifs enregistrés'); }
function saveDeezer() { Storage.saveProfile({ deezerPlaylistUrl: document.getElementById('pf-deezer').value }); toast('Deezer enregistré'); }
function doImport(e) { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const res = Storage.importMerge(r.result); if (res.ok) { toast(`Importé : ${res.added.sessions} séances`); nav('home'); } else toast(res.error, 'error'); }; r.readAsText(f); }
function openDeezer() { const url = Storage.getProfile().deezerPlaylistUrl; if (url) window.open(url, '_blank'); else toast('Configure ta playlist dans Profil', 'info'); }

/* ===== FICHE EXERCICE ===== */
function showExDetail(exId) {
  const ex = EXERCISE_DB[exId]; if (!ex) return;
  sheetExId = exId; sheetMediaMode = (typeof ExerciseAnimations !== 'undefined' && ExerciseAnimations[exId]) ? 'anim' : 'video';
  const prs = Storage.getForcePRsForExercise(exId);
  const hasAnim = typeof ExerciseAnimations !== 'undefined' && ExerciseAnimations[exId];
  const hasVid = !!ex.videoUrl;
  const html = `<div class="sheet-handle"></div>
    <div class="sheet-title">${esc(ex.name)}</div>
    <div class="sheet-sub">${esc(ex.category)} · ${esc(ex.sets)}×${esc(ex.reps)} · ${ex.rest}s · tempo ${esc(ex.tempo)}</div>
    ${hasAnim || hasVid ? `<div class="media-tabs">${hasAnim ? `<button class="btn ${sheetMediaMode === 'anim' ? 'btn-primary' : 'btn-outline'}" onclick="setMedia('anim')">Animation</button>` : ''}${hasVid ? `<button class="btn ${sheetMediaMode === 'video' ? 'btn-primary' : 'btn-outline'}" onclick="setMedia('video')">Vidéo</button>` : ''}</div>` : ''}
    <div class="media-container" id="media-container"></div>
    <div class="muscle-list">${ex.muscles.map(m => `<span class="muscle-tag ${m === ex.primaryMuscle ? 'muscle-primary' : ''}">${esc(m)}</span>`).join('')}</div>
    <div class="feel-box"><div class="feel-label">Où le sentir</div><p>${esc(ex.feel)}</p></div>
    ${ex.osgoodNote && Storage.getProfile().health?.osgood ? `<div class="card-sm" style="border-color:rgba(240,160,48,.3);background:var(--gold-dim)"><div style="font-size:10px;color:var(--gold);font-weight:700;text-transform:uppercase;letter-spacing:.5px">⚠️ Genou (Osgood-Schlatter)</div><p style="font-size:12px;color:var(--text2);margin-top:4px">${esc(ex.osgoodNote)}</p></div>` : ''}
    <div class="section-label">Technique</div><ul class="cue-list">${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
    ${(ex.variants || []).length ? `<div class="section-label">Variantes selon matériel</div>${ex.variants.map(v => `<div class="card-sm"><div style="font-size:13px;font-weight:500">${esc(v.name)}</div><div style="font-size:10px;color:var(--text3)">${(v.equipmentProfiles || []).map(p => EQUIPMENT_PROFILES[p]?.label || p).join(', ')}</div></div>`).join('')}` : ''}
    ${prs.length ? `<div class="section-label">Tes records</div>${prs.sort((a, b) => b.est1rm - a.est1rm).map(pr => `<div class="card-sm" style="display:flex;justify-content:space-between"><span style="font-size:12px">${esc(Storage.equipLabel(pr.equipKey))}</span><span style="font-weight:600;color:var(--accent)">${pr.weight}kg × ${pr.reps}</span></div>`).join('')}` : ''}
    <button class="btn btn-outline btn-full" style="margin-top:12px" onclick="closeSheet('ex-sheet')">Fermer</button>`;
  openSheet('ex-sheet', html);
  renderMedia();
}
function setMedia(mode) { sheetMediaMode = mode; showExDetail(sheetExId); }
function renderMedia() {
  const c = document.getElementById('media-container'); if (!c) return;
  const ex = EXERCISE_DB[sheetExId];
  if (sheetMediaMode === 'anim' && typeof ExerciseAnimations !== 'undefined' && ExerciseAnimations[sheetExId]) {
    AnimController?.stopAll?.(); AnimController?.start?.(sheetExId, c);
  } else if (ex.videoUrl) {
    // youtube-nocookie : mode respect de la vie privée (pas de cookies de tracking tant qu'on ne lit pas)
    const url = ex.videoUrl.replace('www.youtube.com', 'www.youtube-nocookie.com');
    c.innerHTML = `<iframe width="100%" height="200" src="${esc(url)}" title="Démonstration ${esc(ex.name)}" frameborder="0" loading="lazy" allowfullscreen style="border-radius:12px"></iframe>`;
  } else {
    c.innerHTML = `<div class="video-placeholder"><div style="font-size:40px" aria-hidden="true">🎬</div><p style="color:var(--text3);font-size:12px;text-align:center">Pas de vidéo pour cet exercice.<br>Suis les consignes techniques ci-dessous.</p></div>`;
  }
}

/* ===== JOURNAL DES SÉANCES ===== */
function renderHistory() {
  const sessions = Storage.getSessions(60);
  document.getElementById('page-history').innerHTML = pageHeader('JOURNAL', `${sessions.length} séance${sessions.length > 1 ? 's' : ''} enregistrée${sessions.length > 1 ? 's' : ''}`, { back: true }) + `
  <div class="px">${sessions.length ? sessions.map(sess => {
    const vol = Storage.sessionVolume(sess);
    const nEx = (sess.exercises || []).length;
    const dur = sess.duration ? Math.round(sess.duration / 60) + ' min' : '—';
    return `<div class="card card-interactive fade-up" ${a11y('Séance du ' + new Date(sess.date).toLocaleDateString('fr-FR'))} onclick="haptic();showSessionDetail(${sess.id})">
      <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:14px;font-weight:600">${esc(sess.dayLabel || 'Séance')}</div>
      <div style="font-size:11px;color:var(--text3)">${new Date(sess.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} · ${nEx} exos · ${dur}</div></div>
      <div style="text-align:right"><div style="font-family:var(--font-display);font-size:18px;color:var(--accent)">${(vol / 1000).toFixed(1)}t</div><div style="font-size:10px;color:var(--text3)">RPE ${sess.sessionRpe || '—'}</div></div></div></div>`;
  }).join('') : '<div class="empty-state"><span class="emoji">📒</span><p>Aucune séance encore. Lance ta première depuis le programme.</p></div>'}</div>`;
}
function showSessionDetail(id) {
  const sess = Storage.getSession(id); if (!sess) return;
  openSheet('generic-sheet', `<div class="sheet-handle"></div><div class="sheet-title">${esc(sess.dayLabel || 'Séance')}</div>
    <div class="sheet-sub">${new Date(sess.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · RPE ${sess.sessionRpe || '—'}</div>
    ${(sess.exercises || []).map(ex => { const e = EXERCISE_DB[ex.id]; return `<div class="card-sm"><div style="font-size:13px;font-weight:500">${esc(e?.name || ex.id)}</div>
      <div style="font-size:11px;color:var(--text2);margin-top:4px">${(ex.sets || []).map(s => `${s.weight || 0}kg×${esc(s.reps || '?')}${s.done ? '✓' : ''}`).join(' · ')}</div>
      ${ex.note ? `<div style="font-size:11px;color:var(--text3);margin-top:4px;font-style:italic">« ${esc(ex.note)} »</div>` : ''}</div>`; }).join('')}
    ${sess.globalNote ? `<div class="feel-box"><p>${esc(sess.globalNote)}</p></div>` : ''}
    <div style="display:flex;gap:6px;margin-top:10px"><button class="btn btn-outline" style="flex:1" onclick="closeSheet('generic-sheet')">Fermer</button>
    <button class="btn btn-danger" onclick="if(confirm('Supprimer cette séance ?')){Storage.deleteSession(${id});closeSheet('generic-sheet');renderHistory();toast('Séance supprimée')}">Supprimer</button></div>`);
}

/* ===== OUTILS HALTÉRO (1RM, échauffement, disques) ===== */
function renderTools() {
  document.getElementById('page-tools').innerHTML = pageHeader('OUTILS', 'Calculs utiles à la barre', { back: true, fallback: 'program' }) + `
  <div class="px">
    <div class="card fade-up"><div class="input-label">Table des %1RM</div>
      <div style="font-size:11px;color:var(--text2);margin-bottom:8px">Entre ton 1RM (ou une estimation) pour voir les charges par pourcentage.</div>
      <input class="input" type="number" id="tool-1rm" placeholder="1RM en kg (ex. 100)" aria-label="1RM en kg" oninput="renderOneRMTable(+this.value)">
      <div id="onerm-table" style="margin-top:8px"></div></div>

    <div class="card fade-up"><div class="input-label">Échauffement en rampe</div>
      <div style="font-size:11px;color:var(--text2);margin-bottom:8px">Séries d'approche vers ta charge de travail.</div>
      <div class="input-grid-2"><input class="input input-sm" type="number" id="tool-work" placeholder="Charge de travail (kg)" aria-label="Charge de travail"><input class="input input-sm" type="number" id="tool-bar" value="20" placeholder="Barre (kg)" aria-label="Poids de la barre"></div>
      <button class="btn btn-outline btn-full btn-sm" style="margin-top:8px" onclick="renderWarmupRamp()">Calculer</button>
      <div id="warmup-ramp" style="margin-top:8px"></div></div>

    <div class="card fade-up"><div class="input-label">Calculateur de disques</div>
      <div style="font-size:11px;color:var(--text2);margin-bottom:8px">Quels disques charger de chaque côté (disques standard kg).</div>
      <div class="input-grid-2"><input class="input input-sm" type="number" id="tool-plate-target" placeholder="Charge totale (kg)" aria-label="Charge totale"><input class="input input-sm" type="number" id="tool-plate-bar" value="20" placeholder="Barre (kg)" aria-label="Poids de la barre"></div>
      <button class="btn btn-outline btn-full btn-sm" style="margin-top:8px" onclick="renderPlateMath()">Calculer</button>
      <div id="plate-math" style="margin-top:8px"></div></div>
  </div>`;
}
function renderOneRMTable(v) {
  const el = document.getElementById('onerm-table'); if (!el) return;
  if (!(v > 0)) { el.innerHTML = ''; return; }
  el.innerHTML = Coach.oneRMTable(v).map(r => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:5px 0;border-bottom:.5px solid var(--border)"><span style="color:var(--text2)">${r.pct}% · ~${r.reps} reps</span><span style="font-weight:600">${r.weight} kg</span></div>`).join('');
}
function renderWarmupRamp() {
  const work = +document.getElementById('tool-work').value, bar = +document.getElementById('tool-bar').value || 20;
  const el = document.getElementById('warmup-ramp');
  const ramp = Coach.warmupRamp(work, bar);
  el.innerHTML = ramp.length ? ramp.map(r => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:5px 0;border-bottom:.5px solid var(--border)"><span style="color:var(--text2)">${esc(r.label)}</span><span style="font-weight:600">${r.weight} kg × ${r.reps}</span></div>`).join('') + `<div style="display:flex;justify-content:space-between;font-size:12px;padding:5px 0;color:var(--accent);font-weight:600"><span>Travail</span><span>${work} kg</span></div>` : '<div style="font-size:12px;color:var(--text3)">Charge trop proche de la barre.</div>';
}
function renderPlateMath() {
  const target = +document.getElementById('tool-plate-target').value, bar = +document.getElementById('tool-plate-bar').value || 20;
  const el = document.getElementById('plate-math');
  const r = Coach.plateMath(target, bar);
  if (!target) { el.innerHTML = ''; return; }
  if (!r.plates.length) { el.innerHTML = `<div style="font-size:12px;color:var(--text3)">${target <= bar ? 'Charge ≤ barre.' : 'Rien à charger.'}</div>`; return; }
  el.innerHTML = `<div style="font-size:12px;color:var(--text2);margin-bottom:6px">Par côté :</div><div class="muscle-list">${r.plates.map(p => `<span class="muscle-tag muscle-primary">${p} kg</span>`).join('')}</div>${r.ok ? '' : `<div style="font-size:11px;color:var(--gold);margin-top:6px">⚠️ Reste ${r.perSide}kg non chargeable avec des disques standard.</div>`}`;
}

/* ===== INIT ===== */
function initApp() {
  Theme.init();
  Storage.get();
  if (Storage._corrupt) {
    const snaps = Storage.listSnapshots();
    setTimeout(() => toast(snaps.length ? '⚠️ Données illisibles — sauvegarde restaurée. Vérifie le profil.' : '⚠️ Données illisibles — profil réinitialisé.', 'error', 6000), 400);
  }
  curDayIdx = todayDayIdx();
  nav('home');
  registerSW();
  // réveille le contexte audio au premier geste (iOS exige un geste utilisateur)
  const wake = () => { try { Beeper._ensure() && Beeper.ctx && Beeper.ctx.resume && Beeper.ctx.resume(); } catch {} document.removeEventListener('touchstart', wake); document.removeEventListener('click', wake); };
  document.addEventListener('touchstart', wake, { once: true });
  document.addEventListener('click', wake, { once: true });
}
function registerSW() {
  // Ne s'enregistre que sur http(s) — inopérant (sans erreur) en ouverture file://
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}
document.addEventListener('DOMContentLoaded', initApp);
