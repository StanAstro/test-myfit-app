/* =====================================================================
   PROGRAMMES, ROUTINES & CONTENU STRUCTURÉ
   S'appuie sur EXERCISE_DB (data/exercise-db.js)
   Profil cible : rugby demi de mêlée + athlétisme (basket/NFL) + santé/souplesse.
   Contraintes santé : Osgood-Schlatter (2 genoux), chevilles/poignets/doigts/cou, posture.
   ===================================================================== */

/* -------------------------------------------------------------------
   PROFILS DE MATÉRIEL
   L'utilisateur choisit le matériel disponible pour la séance du jour.
   ------------------------------------------------------------------- */
const EQUIPMENT_PROFILES = {
  "salle":           { label: "Salle complète", icon: "🏋️", desc: "Barres, machines, poulies, racks" },
  "maison-halteres": { label: "Maison / haltères", icon: "🏠", desc: "Haltères, kettlebell, bandes élastiques" },
  "poids-du-corps":  { label: "Poids du corps", icon: "🤸", desc: "Aucun matériel, où que tu sois" },
  "terrain":         { label: "Terrain / piste", icon: "🏟️", desc: "Sprints, pliométrie, agilité" }
};

/* -------------------------------------------------------------------
   OBJECTIFS D'ENTRAÎNEMENT (focus)
   Pilotent la génération adaptative des séances.
   ------------------------------------------------------------------- */
const TRAINING_FOCUSES = {
  "rugby":       { label: "Performance rugby", icon: "🏉", qualities: ["force-max","puissance","acceleration","prevention"] },
  "athletisme":  { label: "Athlétisme (vitesse/détente)", icon: "⚡", qualities: ["vitesse","detente","agilite","acceleration"] },
  "force":       { label: "Force / masse", icon: "💪", qualities: ["force-max","puissance"] },
  "sante":       { label: "Santé / longévité", icon: "🌱", qualities: ["prevention","stabilite","souplesse","endurance"] },
  "souplesse":   { label: "Souplesse / mobilité", icon: "🧘", qualities: ["souplesse","stabilite"] }
};

/* -------------------------------------------------------------------
   TEMPLATES DE SÉANCE ADAPTATIFS
   Chaque template décrit des "slots" remplis dynamiquement par le moteur
   selon le matériel dispo, le focus, et l'état de santé (Osgood).
   slot.role : famille de mouvement ; slot.pick : nb d'exercices à choisir.
   ------------------------------------------------------------------- */
const SESSION_TEMPLATES = {
  "lower-force": {
    label: "Force bas du corps",
    focus: ["rugby","force"],
    warmup: "echauffement-genou",
    slots: [
      { role: "hinge",   pick: 1, label: "Chaîne postérieure (hinge)" },
      { role: "squat",   pick: 1, label: "Dominante quadriceps" },
      { role: "lunge",   pick: 1, label: "Unilatéral" },
      { role: "posterior-health", pick: 1, label: "Ischios / genou (prévention)" },
      { role: "calf-ankle", pick: 1, label: "Mollets / chevilles" }
    ]
  },
  "upper-force": {
    label: "Force haut du corps",
    focus: ["rugby","force"],
    warmup: "echauffement-epaule",
    slots: [
      { role: "push-h",  pick: 1, label: "Poussée horizontale" },
      { role: "pull-v",  pick: 1, label: "Tirage vertical" },
      { role: "push-v",  pick: 1, label: "Poussée verticale" },
      { role: "pull-h",  pick: 1, label: "Tirage horizontal" },
      { role: "posture", pick: 1, label: "Posture / épaules" },
      { role: "grip",    pick: 1, label: "Grip / poignets" }
    ]
  },
  "power-athletic": {
    label: "Puissance & athlétisme",
    focus: ["athletisme","rugby"],
    warmup: "echauffement-complet",
    slots: [
      { role: "sprint",  pick: 1, label: "Vitesse / accélération" },
      { role: "jump",    pick: 1, label: "Détente / pliométrie" },
      { role: "agility", pick: 1, label: "Agilité / changement direction" },
      { role: "power",   pick: 1, label: "Puissance chargée" },
      { role: "core",    pick: 1, label: "Core / transfert de force" }
    ]
  },
  "fullbody": {
    label: "Full body athlétique",
    focus: ["force","athletisme"],
    warmup: "echauffement-complet",
    slots: [
      { role: "hinge",   pick: 1, label: "Soulevé / hinge" },
      { role: "power",   pick: 1, label: "Puissance" },
      { role: "push-h",  pick: 1, label: "Poussée" },
      { role: "pull-h",  pick: 1, label: "Tirage" },
      { role: "jump",    pick: 1, label: "Pliométrie" },
      { role: "core",    pick: 1, label: "Core" }
    ]
  },
  "health-mobility": {
    label: "Santé & mobilité",
    focus: ["sante","souplesse"],
    warmup: null,
    slots: [
      { role: "mobility",  pick: 2, label: "Mobilité" },
      { role: "posture",   pick: 2, label: "Posture" },
      { role: "ankle-wrist", pick: 2, label: "Chevilles / poignets" },
      { role: "core",      pick: 1, label: "Core / stabilité" }
    ]
  }
};

/* Mapping role -> comment sélectionner dans EXERCISE_DB
   (fonction utilisée par le moteur ProgramEngine) */
const ROLE_FILTERS = {
  "hinge":             ex => ex.patterns.includes("hinge"),
  "squat":             ex => ex.patterns.includes("squat") && ex.category==="force",
  "lunge":             ex => ex.patterns.includes("lunge"),
  "posterior-health":  ex => ex.category==="force" && /ischio|genou|nordic/i.test(ex.primaryMuscle+ex.name),
  "calf-ankle":        ex => /mollet|cheville/i.test(ex.primaryMuscle+ex.name) || ex.patterns.includes("isometric")&&/cheville/i.test(ex.name),
  "push-h":            ex => ex.patterns.includes("push-h"),
  "push-v":            ex => ex.patterns.includes("push-v"),
  "pull-h":            ex => ex.patterns.includes("pull-h"),
  "pull-v":            ex => ex.patterns.includes("pull-v"),
  "posture":           ex => ex.category==="posture",
  "grip":              ex => /grip|poignet|doigt|carry/i.test(ex.name+ex.primaryMuscle) || ex.patterns.includes("carry"),
  "sprint":            ex => ex.patterns.includes("sprint"),
  "jump":              ex => ex.patterns.includes("jump"),
  "agility":           ex => ex.athleticQualities.includes("agilite"),
  "power":             ex => ex.category==="puissance",
  "core":              ex => ex.category==="core",
  "mobility":          ex => ex.category==="mobilite",
  "ankle-wrist":       ex => ex.category==="prevention" && /cheville|poignet|mollet/i.test(ex.name+ex.primaryMuscle)
};

/* -------------------------------------------------------------------
   SEMAINE PAR DÉFAUT (modifiable par l'utilisateur)
   Rugby lun/mer/jeu ; séances adaptatives les autres jours.
   dayType: "rugby" | "gym" | "mobility" | "rest"
   template: clé de SESSION_TEMPLATES (si gym)
   ------------------------------------------------------------------- */
const DEFAULT_WEEK = [
  { day:0, name:"Lundi",    label:"Rugby",            type:"rugby",    template:null,             time:"17h30–19h", note:"Entraînement club. Arrive reposé, repas 2-3h avant." },
  { day:1, name:"Mardi",    label:"Force bas",        type:"gym",      template:"lower-force",    time:"Matin/midi", note:"Lendemain de rugby : chaîne postérieure, genoux surveillés (Osgood)." },
  { day:2, name:"Mercredi", label:"Rugby",            type:"rugby",    template:null,             time:"17h30–19h", note:"Mobilité légère le matin si besoin." },
  { day:3, name:"Jeudi",    label:"Rugby",            type:"rugby",    template:null,             time:"17h30–19h", note:"3e séance rugby. Dors bien la veille." },
  { day:4, name:"Vendredi", label:"Force haut",       type:"gym",      template:"upper-force",    time:"Matin/midi", note:"Haut du corps + posture + grip." },
  { day:5, name:"Samedi",   label:"Puissance & athlé",type:"gym",      template:"power-athletic", time:"Matin",     note:"Vitesse, détente, agilité. Qualité > volume." },
  { day:6, name:"Dimanche", label:"Mobilité & récup", type:"mobility", template:"health-mobility",time:"Libre",     note:"Souplesse, posture, prévention. La récup fait progresser." }
];

/* -------------------------------------------------------------------
   ÉCHAUFFEMENTS (dont spécifique genou Osgood-Schlatter)
   Chaque item : {name, duration, note}
   ------------------------------------------------------------------- */
const WARMUPS = {
  "echauffement-genou": {
    label: "Échauffement genou (Osgood-Schlatter)",
    source: "Adapté des protocoles de prise en charge conservatrice OSD (Rathleff et al., SOGOOD trial 2024 ; Mass General Brigham).",
    items: [
      { name:"Vélo / rameur léger", duration:"5 min", note:"Augmente la température du tendon rotulien en douceur." },
      { name:"Mobilité cheville (dorsiflexion au mur)", duration:"10/côté", note:"Une cheville raide augmente la charge au genou." },
      { name:"Activation fessiers (monster walk bande)", duration:"2×15", note:"Des fessiers actifs déchargent le genou." },
      { name:"Squats au poids du corps progressifs", duration:"2×10", note:"Amplitude croissante, s'arrêter avant toute douleur >3/10." },
      { name:"Étirement quadriceps doux", duration:"2×20s/côté", note:"Un quadriceps souple réduit la traction sur la tubérosité tibiale." }
    ]
  },
  "echauffement-epaule": {
    label: "Échauffement épaules / posture",
    source: "Principes correctifs upper-crossed syndrome (Janda ; méta-analyses NIH 2024).",
    items: [
      { name:"Rotations d'épaules + cat-cow", duration:"1 min", note:"Réveille la cage thoracique et les scapulas." },
      { name:"Band pull-apart", duration:"2×15", note:"Active rhomboïdes et trapèze moyen." },
      { name:"Wall angel", duration:"2×10", note:"Mobilité thoracique + contrôle scapulaire." },
      { name:"Rotations externes bande", duration:"2×12/bras", note:"Prépare la coiffe des rotateurs." }
    ]
  },
  "echauffement-complet": {
    label: "Échauffement athlétique complet",
    source: "Inspiré des échauffements dynamiques type RAMP (Jeffreys) utilisés en préparation physique.",
    items: [
      { name:"Course progressive / corde à sauter", duration:"3-4 min", note:"Élève la fréquence cardiaque." },
      { name:"Mobilité hanches (90/90, leg swings)", duration:"1-2 min", note:"Amplitude pour sprints et sauts." },
      { name:"Skips, talons-fesses, pas chassés", duration:"2×20m", note:"Prépare le système nerveux." },
      { name:"Accélérations progressives", duration:"3×20m (60-80-90%)", note:"Monte en intensité avant le travail maximal." },
      { name:"Échauffement genou (si sauts/sprints lourds)", duration:"voir note", note:"Ajoute le bloc genou Osgood avant la pliométrie à impact." }
    ]
  }
};

/* -------------------------------------------------------------------
   ROUTINES MOBILITÉ / SOUPLESSE (avec timers de maintien)
   ------------------------------------------------------------------- */
const MOBILITY_ROUTINES = {
  "quotidienne": {
    label: "Routine quotidienne (10 min)",
    desc: "Souplesse générale + décompression. Tous les jours.",
    items: [
      { exId:"thoracic-opener", hold:30, sides:1 },
      { exId:"hip-90-90",       hold:40, sides:2 },
      { exId:"hamstring-stretch",hold:30, sides:2 },
      { exId:"shoulder-dislocate",hold:0, reps:"10 lents" },
      { exId:"pec-stretch",     hold:30, sides:2 },
      { exId:"chin-tuck",       hold:0, reps:"10 (tenir 5s)" }
    ]
  },
  "souplesse-longue": {
    label: "Séance souplesse dédiée (20-25 min)",
    desc: "2×/semaine. Gains d'amplitude durables.",
    items: [
      { exId:"hip-90-90",        hold:60, sides:2 },
      { exId:"hamstring-stretch",hold:45, sides:2 },
      { exId:"thoracic-opener",  hold:45, sides:1 },
      { exId:"pec-stretch",      hold:45, sides:2 },
      { exId:"ankle-dorsiflexion",hold:45,sides:2 },
      { exId:"shoulder-dislocate",hold:0, reps:"2×12 lents" },
      { exId:"upper-trap-stretch",hold:40,sides:2 }
    ]
  }
};

/* -------------------------------------------------------------------
   ROUTINE POSTURE (upper-crossed syndrome)
   Source : Janda 1979 ; méta-analyses NIH/Springer 2024 ; NASM.
   ------------------------------------------------------------------- */
const POSTURE_ROUTINE = {
  label: "Correction posture (anti tête-de-tortue)",
  desc: "Corrige tête en avant + épaules enroulées. Renforce l'arrière, étire l'avant. ~12 min, idéalement quotidien.",
  source: "Upper-crossed syndrome (Janda). Les exercices correctifs améliorent fortement l'alignement cervical/scapulaire (méta-analyses randomisées, NIH PMC10832142 2024 ; NASM).",
  strengthen: ["chin-tuck","wall-angel","prone-ytw","scapular-retraction","band-pull-apart","face-pull"],
  stretch:    ["pec-stretch","upper-trap-stretch"],
  principle: "Fléchisseurs cervicaux profonds + rhomboïdes/trapèze moyen-inférieur + dentelé = à RENFORCER. Pectoraux + trapèze supérieur/SCM/élévateur = à ÉTIRER."
};

/* -------------------------------------------------------------------
   ROUTINES PRÉVENTION / LONGÉVITÉ
   Chevilles, poignets, doigts, cou.
   ------------------------------------------------------------------- */
const PREVENTION_ROUTINES = {
  "chevilles": {
    label: "Chevilles — stabilité & robustesse",
    desc: "Réduit les entorses, améliore l'appui pour sprint/saut.",
    source: "Renforcement excentrique du mollet + proprioception (principes de prévention des entorses, consensus prévention blessures).",
    items: ["single-leg-balance","eccentric-calf-raise","tibialis-raise","ankle-dorsiflexion"]
  },
  "poignets-doigts": {
    label: "Poignets & doigts — grip de fer",
    desc: "Solidité pour les contacts rugby, le grip et la longévité articulaire.",
    items: ["wrist-curl","wrist-rotation","dead-hang","pinch-grip","farmer-carry"]
  },
  "cou-nuque": {
    label: "Cou & nuque — solidité + anti-douleur",
    desc: "Renforce le cou (protection commotions) et soulage les tensions cervicales.",
    source: "Isométries cervicales multi-directionnelles ; chin tuck pour fléchisseurs profonds (protocole upper-crossed).",
    items: ["neck-isometrics","chin-tuck","upper-trap-stretch","scapular-retraction"]
  },
  "genou-osgood": {
    label: "Genou — protocole Osgood-Schlatter",
    desc: "Renforcement et étirements adaptés au tendon rotulien sensible. Guidé par la douleur (acceptable ≤3/10).",
    source: "Prise en charge conservatrice OSD : renforcement quadriceps + étirements quadriceps/ischios, charge progressive guidée par la douleur (SOGOOD trial 2024, PMC11032598 ; Mass General Brigham ; Rathleff 2020).",
    items: ["single-leg-balance","eccentric-calf-raise","hamstring-stretch"],
    protocol: [
      "Règle d'or : la douleur pendant et après l'effort doit rester ≤3/10 et redescendre sous 24h.",
      "Renforce le quadriceps progressivement (le repos total n'est PAS recommandé).",
      "Étire quadriceps et ischios (un quadriceps tendu tire sur la tubérosité tibiale).",
      "Glace 15-20 min après les séances si gêne.",
      "Module le volume de sauts/sprints selon la douleur plutôt que d'arrêter.",
      "Si douleur >3/10 persistante : réduis l'amplitude et la charge, consulte si besoin."
    ]
  }
};

/* -------------------------------------------------------------------
   MÉDITATION / RESPIRATION
   Modules simples pilotés par timer. Aucun contenu audio externe.
   ------------------------------------------------------------------- */
const MEDITATION = {
  sessions: [
    { id:"box", label:"Respiration carrée (box breathing)", desc:"Calme le système nerveux. Avant de dormir ou pour gérer le stress.",
      pattern:[{phase:"Inspire",sec:4},{phase:"Retiens",sec:4},{phase:"Expire",sec:4},{phase:"Retiens",sec:4}], rounds:6,
      source:"Respiration rythmée 4-4-4-4, utilisée pour la régulation du stress." },
    { id:"478", label:"Respiration 4-7-8", desc:"Favorise l'endormissement et la détente.",
      pattern:[{phase:"Inspire (nez)",sec:4},{phase:"Retiens",sec:7},{phase:"Expire (bouche)",sec:8}], rounds:4,
      source:"Technique 4-7-8 (Dr Andrew Weil), relaxation parasympathique." },
    { id:"coherence", label:"Cohérence cardiaque (5-5)", desc:"5 s inspire / 5 s expire pendant 5 min. Récupération et focus.",
      pattern:[{phase:"Inspire",sec:5},{phase:"Expire",sec:5}], rounds:30,
      source:"Respiration à ~6 cycles/min, associée à une meilleure variabilité cardiaque." },
    { id:"focus", label:"Pleine conscience guidée (5 min)", desc:"Ancrage sur la respiration. Avant un match ou une séance.",
      pattern:[{phase:"Respire et observe",sec:300}], rounds:1,
      guided:["Assieds-toi confortablement, dos droit.","Ferme les yeux, relâche les épaules.","Observe ta respiration sans la forcer.","Si l'esprit vagabonde, reviens doucement au souffle.","Termine par 3 respirations profondes."] }
  ]
};

/* -------------------------------------------------------------------
   DESCRIPTION DES QUALITÉS ATHLÉTIQUES (pour la page Athlé / stats)
   ------------------------------------------------------------------- */
const ATHLETIC_QUALITIES = {
  "force-max":   { label:"Force max", icon:"🏋️", desc:"Base de toute performance. Corrélée à la vitesse et au contact." },
  "puissance":   { label:"Puissance", icon:"💥", desc:"Force × vitesse. Le moteur de l'explosivité athlétique." },
  "vitesse":     { label:"Vitesse", icon:"⚡", desc:"Vitesse de pointe. Décisive sur les courses et les débordements." },
  "acceleration":{ label:"Accélération", icon:"🚀", desc:"0-10 m. Qualité clé du demi de mêlée (départ arrêté). (Wisloff et al. 2004)" },
  "detente":     { label:"Détente", icon:"🦘", desc:"Saut vertical/horizontal. Marqueur d'explosivité façon basket/NFL." },
  "agilite":     { label:"Agilité", icon:"🔀", desc:"Changements de direction. 5-10-5, T-test (tests NFL combine)." },
  "endurance":   { label:"Endurance", icon:"🔋", desc:"Capacité à répéter l'effort sans baisse de qualité." },
  "souplesse":   { label:"Souplesse", icon:"🧘", desc:"Amplitude articulaire. Prévient les blessures, améliore la mécanique." },
  "stabilite":   { label:"Stabilité", icon:"⚖️", desc:"Contrôle articulaire et équilibre. Base de la prévention." },
  "prevention":  { label:"Prévention", icon:"🛡️", desc:"Robustesse des zones sensibles (genoux, chevilles, cou)." }
};

/* -------------------------------------------------------------------
   RECOMMANDATIONS NUTRITION autour de la séance (jours d'entraînement).
   Choix VOLONTAIREMENT SIMPLES, peu transformés, qui passent même pour un palais difficile.
   Objectif : gain de masse musculaire + récupération/mobilité/athlétisme.
   Chaque item : {food, why, emoji} ; timing : combien de temps avant/après.
   ------------------------------------------------------------------- */
const NUTRITION_TIMING = {
  intro: "Mange simple et digeste autour de l'effort. Protéines à chaque repas (muscle), glucides autour de la séance (énergie), hydratation constante.",
  blocks: [
    {
      key: "before", label: "Avant la séance", when: "2 à 3 h avant", icon: "🔋",
      goal: "De l'énergie sans lourdeur. Glucides digestes + un peu de protéines.",
      items: [
        { emoji: "🍚", food: "Riz blanc + blanc de poulet", why: "Énergie facile + protéines, très digeste." },
        { emoji: "🍞", food: "Pain + jambon/dinde + banane", why: "Classique, rapide, bien toléré." },
        { emoji: "🥣", food: "Flocons d'avoine + lait + miel", why: "Glucides lents, doux pour l'estomac." },
        { emoji: "🍌", food: "Banane (30-45 min avant si pressé)", why: "Sucre rapide + potassium, zéro préparation." }
      ]
    },
    {
      key: "during", label: "Pendant la séance", when: "si > 60-75 min", icon: "💧",
      goal: "Surtout s'hydrater. Un sucre rapide seulement si la séance est longue/intense.",
      items: [
        { emoji: "💧", food: "Eau (gorgées régulières)", why: "La base. ~500 ml/h d'effort." },
        { emoji: "🍯", food: "Eau + un peu de miel/sirop OU fruits secs", why: "Glucides rapides si séance longue (>75 min)." },
        { emoji: "🧂", food: "Pincée de sel si grosse transpiration", why: "Remplace les électrolytes perdus." }
      ]
    },
    {
      key: "after", label: "Après la séance", when: "dans l'heure", icon: "🛠️",
      goal: "Réparer le muscle (protéines) + refaire le plein (glucides).",
      items: [
        { emoji: "🥛", food: "Skyr/yaourt grec + fruits + miel", why: "Protéines + glucides, simple et frais." },
        { emoji: "🍗", food: "Poulet/œufs + riz ou pâtes + légumes", why: "Le vrai repas de récup complet." },
        { emoji: "🥤", food: "Lait + banane (ou shaker si dispo)", why: "Dépannage rapide si pas le temps de cuisiner." },
        { emoji: "🐟", food: "Saumon/maquereau (1-2×/sem)", why: "Oméga-3 : récup, souplesse articulaire." }
      ]
    }
  ],
  // Aliments « souplesse / mobilité / athlétisme » à intégrer régulièrement
  mobility: {
    label: "Souplesse, mobilité & articulations",
    note: "Rien de magique : une base anti-inflammatoire et assez de protéines/collagène aide tissus et récupération.",
    items: [
      { emoji: "🐟", food: "Poissons gras (saumon, maquereau, sardines)", why: "Oméga-3, récupération et confort articulaire." },
      { emoji: "🫐", food: "Fruits colorés (baies, agrumes)", why: "Vitamine C (collagène) + antioxydants." },
      { emoji: "🥚", food: "Œufs, bouillon d'os, gélatine", why: "Apport en protéines/collagène pour tendons." },
      { emoji: "🥦", food: "Légumes verts + huile d'olive", why: "Micronutriments et bonnes graisses." },
      { emoji: "💧", food: "Hydratation quotidienne", why: "Un tissu hydraté est plus souple et récupère mieux." }
    ]
  },
  rest: "Jour sans séance : garde 3-4 repas avec protéines (muscle), mange des fruits/légumes, hydrate-toi. Pas besoin de surcharger en glucides."
};

/* -------------------------------------------------------------------
   MÉTHODES DE SÉRIES (set schemes) — façons de travailler un exercice.
   Pilotent la génération des séries (nb, reps, charge et son évolution).
   - loadShape : 'flat'|'ascending'|'descending'|'pyramid'|'drop'|'wave'|'cluster'
   - intensity : {pctMin,pctMax} en %1RM (indicatif) OU rpe cible
   - goals     : objectifs pour lesquels la méthode est pertinente (filtrage par jour)
   ------------------------------------------------------------------- */
const SET_SCHEMES = {
  straight:   { label: "Séries droites", short: "Droites", loadShape: "flat", sets: 4, reps: "5", intensity: { pctMin: 80, pctMax: 85 }, goals: ["force", "rugby"], desc: "Même charge à chaque série. Simple et efficace pour la force." },
  ascending:  { label: "Montée en charge", short: "Montée", loadShape: "ascending", sets: 5, reps: "5", intensity: { pctMin: 70, pctMax: 90 }, goals: ["force", "rugby"], desc: "On ajoute du poids à chaque série jusqu'à une série lourde." },
  descending: { label: "Dégressif (back-off)", short: "Dégressif", loadShape: "descending", sets: 4, reps: "6", intensity: { pctMin: 75, pctMax: 85 }, goals: ["force", "sante"], desc: "Série la plus lourde en premier, puis on allège (back-off)." },
  pyramid:    { label: "Pyramide", short: "Pyramide", loadShape: "pyramid", sets: 5, reps: "8/6/4/6/8", intensity: { pctMin: 70, pctMax: 90 }, goals: ["force", "sante"], desc: "Charge qui monte puis redescend ; reps inversement." },
  drop:       { label: "Drop set (dégressif intense)", short: "Drop set", loadShape: "drop", sets: 4, reps: "8+8", intensity: { pctMin: 70, pctMax: 75 }, goals: ["sante"], desc: "Dernière série : on enchaîne en baissant la charge, sans repos. Hypertrophie." },
  wave:       { label: "Vagues (wave loading)", short: "Vagues", loadShape: "wave", sets: 6, reps: "3", intensity: { pctMin: 80, pctMax: 92 }, goals: ["force"], desc: "Mini-cycles montée/descente (ex. 3-2-1, 3-2-1). Potentiation pour la force." },
  cluster:    { label: "Cluster (puissance)", short: "Cluster", loadShape: "flat", sets: 5, reps: "3 (clusters)", intensity: { pctMin: 80, pctMax: 88 }, goals: ["force", "athletisme"], desc: "Reps espacées de 10-20s intra-série : garde la vitesse/puissance barre." },
  emom_power: { label: "Explosif à charge légère", short: "Explosif", loadShape: "flat", sets: 6, reps: "3 explosifs", intensity: { pctMin: 50, pctMax: 65 }, goals: ["athletisme", "rugby"], desc: "Charge modérée, intention maximale de vitesse. Développe la puissance (RFD)." },
  endurance:  { label: "Endurance de force", short: "Endurance", loadShape: "flat", sets: 3, reps: "15", intensity: { pctMin: 55, pctMax: 65 }, goals: ["sante", "endurance"], desc: "Reps élevées, charge modérée. Capacité de travail et tendons." }
};

/* Méthodes suggérées selon l'objectif du template (le 1er = défaut conseillé) */
const SCHEMES_BY_FOCUS = {
  force:      ["straight", "ascending", "wave", "pyramid", "descending"],
  rugby:      ["straight", "ascending", "cluster", "emom_power"],
  athletisme: ["emom_power", "cluster", "straight"],
  sante:      ["descending", "pyramid", "endurance", "drop", "straight"],
  souplesse:  ["endurance", "straight"]
};

/* -------------------------------------------------------------------
   TESTS ATHLÉTIQUES — mesurables, suivis dans le temps.
   better: 'high' = plus c'est grand mieux c'est ; 'low' = plus c'est petit mieux c'est.
   ------------------------------------------------------------------- */
/* Champs :
   - better : 'high' (plus grand = mieux) ou 'low' (plus petit = mieux)
   - repeatable : true = test répété plusieurs fois dans une séance → on peut MOYENNER
                  les essais du jour ; false = une seule mesure par séance → ÉVOLUTION seule.
   - parametric : {key, label, options|range} = la distance/paramètre est au choix
                  (ex. sprint : la distance mesurée), et chaque valeur de paramètre a son propre suivi. */
const ATH_TESTS = {
  // Détente & explosivité (répétables : on garde le meilleur essai, et on peut moyenner la séance)
  vertical:     { label: "Détente verticale", unit: "cm", icon: "🦘", better: "high", repeatable: true, how: "Reach debout vs reach en saut, ou tapis de saut. 3-5 essais, on garde le meilleur." },
  broad:        { label: "Saut en longueur sans élan", unit: "cm", icon: "➡️", better: "high", repeatable: true, how: "Pieds joints, du départ aux talons. 3-5 essais." },
  standingReach:{ label: "Reach debout (bras levé)", unit: "cm", icon: "📏", better: "high", repeatable: false, how: "Mesure de référence pour calculer la détente réelle." },
  // Vitesse — UN seul test paramétrable par distance (fini les 4 tests séparés)
  sprint:       { label: "Sprint", unit: "s", icon: "🚀", better: "low", repeatable: true,
                  parametric: { key: "dist", label: "Distance", unit: "m", options: [10, 20, 30, 40, 60, 100] },
                  how: "Départ arrêté. Choisis la distance mesurée ; chaque distance a son propre suivi. 2-3 essais → meilleur temps." },
  // Agilité
  agility5105:  { label: "Agilité 5-10-5 (pro agility)", unit: "s", icon: "🔀", better: "low", repeatable: true, how: "5 yd d'un côté, 10 de l'autre, 5 retour. 2-3 essais." },
  ttest:        { label: "T-test", unit: "s", icon: "✝️", better: "low", repeatable: true, how: "Avant + chassés + arrière. 2-3 essais." },
  illinois:     { label: "Illinois agility", unit: "s", icon: "🌀", better: "low", repeatable: true, how: "Slalom + lignes droites (10×5 m). 2-3 essais." },
  // Endurance & capacité (one-shot : évolution seule)
  cooper:       { label: "Test de Cooper (12 min)", unit: "m", icon: "🫁", better: "high", repeatable: false, how: "Distance max en 12 min. Estime la VO2max. Une fois par séance." },
  yoyo:         { label: "Yo-Yo / navette (paliers)", unit: "paliers", icon: "🔁", better: "high", repeatable: false, how: "Capacité à répéter l'effort. Une fois." },
  maxPullups:   { label: "Tractions max (une série)", unit: "reps", icon: "💪", better: "high", repeatable: false, how: "Max de tractions strictes d'affilée. Une fois à froid." },
  plankHold:    { label: "Gainage (planche) max", unit: "s", icon: "🧱", better: "high", repeatable: false, how: "Temps de maintien, dos neutre. Une fois." },
  // Souplesse (répétable après échauffement)
  sitreach:     { label: "Souplesse (sit & reach)", unit: "cm", icon: "🧘", better: "high", repeatable: true, how: "Flexion assis, distance mains-pieds. 3 essais, meilleur." },
  shoulderMob:  { label: "Mobilité épaules (dos)", unit: "cm", icon: "🙆", better: "low", repeatable: true, how: "Écart entre les mains dans le dos (plus petit = mieux)." }
};

if (typeof module !== 'undefined') module.exports = {
  EQUIPMENT_PROFILES, TRAINING_FOCUSES, SESSION_TEMPLATES, ROLE_FILTERS,
  DEFAULT_WEEK, WARMUPS, MOBILITY_ROUTINES, POSTURE_ROUTINE,
  PREVENTION_ROUTINES, MEDITATION, ATHLETIC_QUALITIES, ATH_TESTS,
  SET_SCHEMES, SCHEMES_BY_FOCUS, NUTRITION_TIMING
};
