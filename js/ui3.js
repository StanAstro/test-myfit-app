/* =====================================================================
   UI3 — stats, nutrition, profil, fiche exercice, init de l'app
   ===================================================================== */

/* ===== STATS ===== */
let statsTab = 'overview';
function renderStats() {
  const s = Storage.get();
  document.getElementById('page-stats').innerHTML = `<div class="page-header"><div class="page-title">STATS</div></div>
  <div class="stats-tabs" id="stats-tabs">
    ${[['overview', 'Vue d\'ensemble'], ['exercises', 'Exercices'], ['muscles', 'Muscles'], ['athletics', 'Athlé']].map(([k, l]) => `<button class="stats-tab-btn ${statsTab === k ? 'active' : ''}" onclick="statsTab='${k}';renderStats()">${l}</button>`).join('')}
  </div>
  <div class="px" style="padding-top:12px" id="stats-body"></div>`;
  const body = document.getElementById('stats-body');
  if (statsTab === 'overview') renderStatsOverview(body, s);
  else if (statsTab === 'exercises') renderStatsExercises(body, s);
  else if (statsTab === 'muscles') renderStatsMuscles(body, s);
  else if (statsTab === 'athletics') renderStatsAthletics(body, s);
}
function renderStatsOverview(body, s) {
  const wk = Coach.weekAnalysis(s.sessionLogs.slice(0, 7));
  const totalVol = s.sessionLogs.reduce((a, sess) => a + (sess.exercises || []).reduce((b, ex) => b + (ex.sets || []).reduce((c, set) => c + (set.weight || 0) * (parseInt(set.reps) || 0), 0), 0), 0);
  body.innerHTML = `<div class="stats-row stats-2 fade-up">
    <div class="stat-box"><div class="stat-val">${s.sessionLogs.length}</div><div class="stat-lbl">séances totales</div></div>
    <div class="stat-box"><div class="stat-val">${(totalVol / 1000).toFixed(1)}<span style="font-size:13px">t</span></div><div class="stat-lbl">volume cumulé</div></div></div>
  <div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">🧠 Analyse semaine</span></div><div class="ai-text">RPE moyen : <b>${wk.avgRpe}</b><br>${esc(wk.recommendation)}</div></div>
  <div class="card fade-up"><div class="input-label">Poids corporel</div><div class="chart-wrap chart-160"><canvas id="chart-weight"></canvas></div></div>`;
  drawWeightChart(s);
}
function renderStatsExercises(body, s) {
  const prs = Storage.getForcePRs();
  const ids = [...new Set(Object.values(prs).map(p => p.exId))];
  if (!ids.length) { body.innerHTML = `<div class="empty-state"><span class="emoji">📊</span><p>Fais quelques séances pour voir tes 1RM estimés et ta progression.</p></div>`; return; }
  body.innerHTML = ids.map(id => {
    const ex = EXERCISE_DB[id]; const list = Storage.getForcePRsForExercise(id).sort((a, b) => b.est1rm - a.est1rm);
    const top = list[0];
    return `<div class="card fade-up"><div style="display:flex;justify-content:space-between"><div style="font-size:14px;font-weight:600">${esc(ex?.name || id)}</div><div style="font-family:var(--font-display);font-size:20px;color:var(--accent)">${top.est1rm}kg</div></div>
      <div style="font-size:10px;color:var(--text3)">meilleur 1RM estimé · ${list.length} variante(s) de matériel</div></div>`;
  }).join('');
}
function renderStatsMuscles(body, s) {
  const vol = {};
  s.sessionLogs.forEach(sess => (sess.exercises || []).forEach(ex => { const e = EXERCISE_DB[ex.id]; if (!e) return; const v = (ex.sets || []).reduce((a, set) => a + (set.weight || 0) * (parseInt(set.reps) || 0), 0); vol[e.primaryMuscle] = (vol[e.primaryMuscle] || 0) + v; }));
  const entries = Object.entries(vol).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { body.innerHTML = `<div class="empty-state"><span class="emoji">💪</span><p>Le volume par muscle apparaîtra ici.</p></div>`; return; }
  const max = entries[0][1] || 1;
  body.innerHTML = entries.map(([m, v]) => `<div class="card-sm fade-up"><div class="prog-header"><span class="prog-label">${esc(m)}</span><span class="prog-val">${(v / 1000).toFixed(1)}t</span></div><div class="prog-bg"><div class="prog-fill" style="width:${v / max * 100}%"></div></div></div>`).join('');
}
function renderStatsAthletics(body, s) {
  const ath = Storage.getAthleticPRs();
  const labels = { vertical: 'Détente verticale', broad: 'Saut longueur', sprint10: 'Sprint 10m', sprint20: 'Sprint 20m', sprint40: 'Sprint 40m', agility5105: 'Agilité 5-10-5', sitreach: 'Souplesse' };
  const entries = Object.entries(ath);
  body.innerHTML = `<div class="ai-insight fade-up"><div class="ai-insight-header"><div class="ai-pulse"></div><span class="ai-title">⚡ Profil athlétique</span></div><div class="ai-text">Enregistre tes tests dans Records pour suivre ta vitesse, ta détente et ton agilité dans le temps.</div></div>
  ${entries.length ? entries.map(([id, pr]) => `<div class="card-sm fade-up"><div style="display:flex;justify-content:space-between"><span style="font-size:13px">${esc(labels[id] || id)}</span><span style="font-weight:600;color:var(--accent)">${pr.value} ${esc(pr.unit)}</span></div><div style="font-size:10px;color:var(--text3)">${pr.history.length} mesure(s) · dernier ${fmtDate(pr.date)}</div></div>`).join('') : `<div class="empty-state"><span class="emoji">⚡</span><p>Aucun test enregistré. Va dans Records → Qualités athlétiques.</p></div>`}
  <button class="btn btn-primary btn-full fade-up" style="margin-top:10px" onclick="nav('prs')">+ Enregistrer un test</button>`;
}
function drawWeightChart(s) {
  const c = document.getElementById('chart-weight'); if (!c || !window.Chart) return;
  if (charts.weight) charts.weight.destroy();
  const data = s.weightLog.slice(-30);
  charts.weight = new Chart(c, { type: 'line', data: { labels: data.map(w => fmtDate(w.date)), datasets: [{ data: data.map(w => w.weight), borderColor: '#0fba82', backgroundColor: 'rgba(15,186,130,.1)', fill: true, tension: .3, pointRadius: 2 }] }, options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#505065', maxTicksLimit: 6 }, grid: { display: false } }, y: { ticks: { color: '#505065' }, grid: { color: 'rgba(255,255,255,.04)' } } }, maintainAspectRatio: false } });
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
  document.getElementById('page-nutrition').innerHTML = `<div class="page-header"><div class="page-title">NUTRITION</div></div><div class="px">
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
  document.getElementById('page-profile').innerHTML = `<div class="page-header"><div class="page-title">PROFIL</div></div><div class="px">
  <div class="card fade-up"><div class="input-grid-2"><div><div class="input-label">Poids actuel (kg)</div><input class="input" type="number" step="0.1" id="pf-weight" value="${p.weight}"></div><div><div class="input-label">Objectif (kg)</div><input class="input" type="number" step="0.1" id="pf-target" value="${p.targetWeight}"></div></div>
    <div class="input-label" style="margin-top:8px">Taille (cm)</div><input class="input" type="number" id="pf-height" value="${p.height}">
    <button class="btn btn-primary btn-full" style="margin-top:10px" onclick="saveProfile()">Enregistrer</button></div>

  <div class="card fade-up"><div class="input-label">Santé (adapte les séances)</div>
    ${toggleRow('Osgood-Schlatter (genoux)', 'osgood', p.health?.osgood)}
    ${toggleRow('Douleurs cou/nuque', 'neckPain', p.health?.neckPain)}
    ${toggleRow('Travail postural', 'posture', p.health?.posture)}</div>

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
  document.getElementById('page-history').innerHTML = `<div class="page-header"><div style="display:flex;justify-content:space-between;align-items:center">
    <div class="page-title">JOURNAL</div><button class="btn btn-ghost btn-sm" onclick="nav('more')" aria-label="Retour">← Retour</button></div>
    <div class="page-sub">${sessions.length} séance${sessions.length > 1 ? 's' : ''} enregistrée${sessions.length > 1 ? 's' : ''}</div></div>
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
  document.getElementById('page-tools').innerHTML = `<div class="page-header"><div style="display:flex;justify-content:space-between;align-items:center">
    <div class="page-title">OUTILS</div><button class="btn btn-ghost btn-sm" onclick="nav('program')" aria-label="Retour">← Retour</button></div>
    <div class="page-sub">Calculs utiles à la barre</div></div>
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
