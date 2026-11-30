// =====================================================================
// EXERCISE_DB — Base de données d'exercices (FR)
// Profil cible : demi de mêlée rugby, 1m78 ~65kg.
// Objectifs : force rugby, athlétisme (vitesse/détente/agilité type basket/NFL),
//             santé/longévité/souplesse.
// Contraintes médicales : Osgood-Schlatter aux deux genoux (tendon rotulien
//             sensible). kneeImpact est renseigné honnêtement ; osgoodNote
//             présent dès que l'impact genou est élevé.
// Renforcement spécifique : chevilles, poignets, doigts/grip, cou.
// Posture : correction upper-crossed syndrome (tête en avant, épaules enroulées).
//
// Schéma de chaque exercice :
//   name, category, patterns[], muscles[], primaryMuscle, equipment[],
//   equipmentProfiles[], level, feel, cues[], tempo, sets, reps, rest,
//   baseWeight, progressionRate, kneeImpact, osgoodNote, videoUrl,
//   athleticQualities[], variants[]
// =====================================================================

const EXERCISE_DB = {

  // ===================================================================
  // FORCE — MEMBRES INFÉRIEURS
  // ===================================================================

  "squat-barre": {
    name: "Squat barre (back squat)",
    category: "force",
    patterns: ["squat"],
    muscles: ["Quadriceps", "Fessiers", "Ischio-jambiers", "Core"],
    primaryMuscle: "Quadriceps",
    equipment: ["barre", "rack"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Effort dans les cuisses et fessiers. Si tu sens surtout le bas du dos, tu te penches trop en avant (barre qui dérive devant le milieu du pied).",
    cues: ["Pieds largeur d'épaules, orteils ouverts 15-30°", "Barre sur les trapèzes, pas la nuque", "Gaine le tronc comme avant un plaquage", "Descends hanches et genoux ensemble, genoux suivent la ligne des orteils", "Pousse le sol pour remonter, pas de dérive du bassin"],
    tempo: "3-1-X",
    sets: "4", reps: "5", rest: 180,
    baseWeight: 40, progressionRate: 2.5,
    kneeImpact: "modere",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/ultWZbUMPL8",
    athleticQualities: ["force-max", "puissance", "stabilite"],
    variants: [
      { name: "Goblet squat (haltère/kettlebell)", equipment: ["halteres", "kettlebell"], equipmentProfiles: ["maison-halteres"] },
      { name: "Squat gobelet au poids du corps (box squat partiel)", equipment: ["aucun", "box"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "front-squat": {
    name: "Front squat (squat avant)",
    category: "force",
    patterns: ["squat"],
    muscles: ["Quadriceps", "Core", "Haut du dos", "Fessiers"],
    primaryMuscle: "Quadriceps",
    equipment: ["barre", "rack"],
    equipmentProfiles: ["salle"],
    level: "avance",
    feel: "Quadriceps et gainage antérieur très sollicités. Si tu bascules vers l'avant et que les coudes tombent, le haut du dos a cédé.",
    cues: ["Barre sur les deltoïdes antérieurs, pas sur la gorge", "Coudes hauts tout au long du mouvement", "Tronc le plus vertical possible", "Descends contrôlé, talons ancrés au sol", "Remonte en gardant la poitrine haute"],
    tempo: "3-1-X",
    sets: "4", reps: "5", rest: 180,
    baseWeight: 30, progressionRate: 2.5,
    kneeImpact: "modere",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max", "stabilite"],
    variants: [
      { name: "Front squat aux haltères (sur les épaules)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Goblet squat kettlebell", equipment: ["kettlebell"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "deadlift": {
    name: "Soulevé de terre (deadlift)",
    category: "force",
    patterns: ["hinge"],
    muscles: ["Ischio-jambiers", "Fessiers", "Érecteurs spinaux", "Trapèzes", "Core"],
    primaryMuscle: "Chaîne postérieure",
    equipment: ["barre"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Tout le corps. Le dos reste plat et gainé ; l'effort vient des jambes qui poussent le sol, pas du dos qui tire.",
    cues: ["Barre au milieu du pied, tibias à ~2cm", "Prise un peu plus large que les hanches", "Hanches plus hautes qu'un squat, poitrine haute", "Dos plat, verrouille les lats (serre la barre vers toi)", "Pousse le sol, verrouille hanches et genoux ensemble"],
    tempo: "2-1-X",
    sets: "4", reps: "4", rest: 240,
    baseWeight: 50, progressionRate: 5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/op9kVnSso6Q",
    athleticQualities: ["force-max", "puissance"],
    variants: [
      { name: "Soulevé de terre aux haltères", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Soulevé de terre kettlebell (sumo)", equipment: ["kettlebell"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "rdl": {
    name: "Soulevé de terre roumain (RDL)",
    category: "force",
    patterns: ["hinge"],
    muscles: ["Ischio-jambiers", "Fessiers", "Érecteurs spinaux", "Core"],
    primaryMuscle: "Ischio-jambiers",
    equipment: ["barre"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Étirement profond à l'arrière des cuisses. Le bas du dos stabilise, il n'est pas moteur. Peu d'impact sur le tendon rotulien : excellent pour Osgood-Schlatter.",
    cues: ["Barre glisse contre les cuisses tout du long", "Les hanches reculent d'abord (charnière, pas squat)", "Dos plat, légère flexion de genou fixe", "Descends jusqu'à l'étirement des ischios (mi-tibia)", "Pousse les hanches vers l'avant pour remonter"],
    tempo: "3-1-2",
    sets: "3", reps: "8", rest: 120,
    baseWeight: 30, progressionRate: 2.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/JCXUYuzwNrM",
    athleticQualities: ["force-max", "prevention"],
    variants: [
      { name: "RDL aux haltères", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "RDL unilatéral (une jambe) au poids du corps", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "hip-thrust": {
    name: "Hip thrust (barre)",
    category: "force",
    patterns: ["hinge"],
    muscles: ["Fessiers", "Ischio-jambiers", "Core"],
    primaryMuscle: "Fessiers",
    equipment: ["barre", "banc"],
    equipmentProfiles: ["salle"],
    level: "debutant",
    feel: "90% de l'effort dans les fessiers. Serre fort en haut. Mouvement très sûr pour les genoux : idéal Osgood-Schlatter.",
    cues: ["Omoplates posées sur le banc", "Barre sur les hanches avec une protection (coussin)", "Pieds à plat, tibias verticaux en haut", "Pousse par les talons, verrouille les fessiers", "Menton rentré, ne creuse pas le bas du dos"],
    tempo: "2-1-2",
    sets: "3", reps: "10", rest: 90,
    baseWeight: 20, progressionRate: 2.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/SEdqd1n0cvg",
    athleticQualities: ["force-max", "puissance", "prevention"],
    variants: [
      { name: "Hip thrust une jambe au poids du corps", equipment: ["aucun", "banc"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Glute bridge haltère au sol", equipment: ["halteres"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "bulgarian-squat": {
    name: "Bulgarian split squat",
    category: "force",
    patterns: ["lunge"],
    muscles: ["Quadriceps", "Fessiers", "Fléchisseurs de hanche", "Stabilisateurs"],
    primaryMuscle: "Quadriceps",
    equipment: ["halteres", "banc"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "intermediaire",
    feel: "Quadriceps et fessier de la jambe avant. Si tu sens surtout le fléchisseur de la hanche arrière, rapproche le pied avant du banc.",
    cues: ["Pied arrière posé sur le banc (dessus du pied)", "Pied avant à ~70cm du banc", "Descends verticalement, genou avant au-dessus de la cheville", "Tronc légèrement incliné vers l'avant", "Genou avant reste dans l'axe, ne rentre pas"],
    tempo: "3-0-2",
    sets: "3", reps: "8/jambe", rest: 90,
    baseWeight: 8, progressionRate: 2,
    kneeImpact: "modere",
    osgoodNote: "Si le tendon rotulien tire, réduis l'amplitude (ne descends pas sous 90°) et garde le tibia plus vertical ; progresse seulement si la douleur reste ≤3/10.",
    videoUrl: "https://www.youtube.com/embed/2C-uNgKwPLE",
    athleticQualities: ["force-max", "stabilite", "prevention"],
    variants: [
      { name: "Split squat statique au poids du corps", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Bulgarian avec kettlebell en goblet", equipment: ["kettlebell", "banc"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "lunge-marche": {
    name: "Fente marchée lestée",
    category: "force",
    patterns: ["lunge"],
    muscles: ["Quadriceps", "Fessiers", "Fléchisseurs de hanche", "Stabilisateurs"],
    primaryMuscle: "Quadriceps",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "intermediaire",
    feel: "Quadriceps avant et fessier à chaque pas. Le tronc reste vertical. Contrôle l'atterrissage du genou arrière.",
    cues: ["Grand pas vers l'avant", "Genou avant s'arrête à 90°, ne dépasse pas les orteils", "Genou arrière effleure le sol sans claquer", "Pousse sur le talon avant pour enchaîner", "Haltères le long du corps, épaules basses"],
    tempo: "2-0-2",
    sets: "3", reps: "12/jambe", rest: 90,
    baseWeight: 8, progressionRate: 2,
    kneeImpact: "modere",
    osgoodNote: "Pose le genou arrière en douceur (pas de choc au sol) et raccourcis l'amplitude si le tendon rotulien chauffe ; privilégie la fente arrière (reverse lunge) qui charge moins le tendon.",
    videoUrl: "https://www.youtube.com/embed/L8fvypPrzzs",
    athleticQualities: ["force-max", "agilite", "stabilite"],
    variants: [
      { name: "Fente arrière (reverse lunge) au poids du corps", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Fente marchée kettlebells", equipment: ["kettlebell"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "step-up": {
    name: "Montée sur box (step-up)",
    category: "force",
    patterns: ["lunge", "squat"],
    muscles: ["Quadriceps", "Fessiers", "Stabilisateurs"],
    primaryMuscle: "Fessiers",
    equipment: ["box", "halteres"],
    equipmentProfiles: ["salle", "maison-halteres", "terrain"],
    level: "debutant",
    feel: "Fessier et quadriceps de la jambe qui monte. Ne pousse pas avec la jambe au sol : tout vient de la jambe sur la box.",
    cues: ["Pose tout le pied sur une box à hauteur genou", "Pousse par le talon de la jambe haute", "Monte sans élan de la jambe basse", "Verrouille la hanche en haut, tronc droit", "Redescends lentement, contrôle l'excentrique"],
    tempo: "2-0-2",
    sets: "3", reps: "10/jambe", rest: 75,
    baseWeight: 6, progressionRate: 2,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max", "stabilite", "prevention"],
    variants: [
      { name: "Step-up au poids du corps (marche/chaise stable)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Step-up kettlebell en rack", equipment: ["kettlebell", "box"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "nordic-curl": {
    name: "Nordic curl (ischio-jambiers)",
    category: "force",
    patterns: ["hinge"],
    muscles: ["Ischio-jambiers", "Fessiers", "Core"],
    primaryMuscle: "Ischio-jambiers",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "avance",
    feel: "Brûlure intense à l'arrière des cuisses pendant la descente. C'est l'excentrique le plus efficace pour blinder les ischios (prévention claquage, utile pour les sprints).",
    cues: ["Genoux sur un coussin, chevilles bloquées solidement", "Corps gainé en ligne (pas de cassure à la hanche)", "Descends le plus lentement possible (6-8s)", "Amortis la fin avec les mains au sol", "Pousse avec les mains pour revenir, pas de triche"],
    tempo: "5-0-1",
    sets: "3", reps: "6", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/d1CIV3SXEAY",
    athleticQualities: ["force-max", "prevention", "vitesse"],
    variants: [
      { name: "Leg curl avec bande élastique", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Sliders hamstring curl (au sol)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "calf-raise": {
    name: "Extension mollets debout",
    category: "force",
    patterns: ["isometric"],
    muscles: ["Gastrocnémiens", "Soléaire"],
    primaryMuscle: "Mollets",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Contraction complète du mollet en haut, étirement contrôlé en bas. Clé pour la détente et la restitution élastique à la course.",
    cues: ["Avant-pieds sur une marche, talons dans le vide", "Monte le plus haut possible sur la pointe", "Pause 1s en contraction maximale", "Descends lentement jusqu'à l'étirement complet", "Garde les genoux tendus (cible les gastrocnémiens)"],
    tempo: "2-1-2",
    sets: "4", reps: "15", rest: 60,
    baseWeight: 10, progressionRate: 2,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max", "detente", "prevention"],
    variants: [
      { name: "Extension mollets une jambe au poids du corps", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Extension mollets assis (soléaire) haltère sur genou", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  // ===================================================================
  // FORCE — HAUT DU CORPS
  // ===================================================================

  "bench-press": {
    name: "Développé couché barre",
    category: "force",
    patterns: ["push-h"],
    muscles: ["Pectoraux", "Triceps", "Deltoïdes antérieurs"],
    primaryMuscle: "Pectoraux",
    equipment: ["barre", "banc", "rack"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Effort dans les pectoraux. Si l'avant des épaules domine ou chauffe, resserre les omoplates et abaisse-les.",
    cues: ["Prise un peu plus large que les épaules", "Omoplates serrées et abaissées, petite cambrure", "Pieds ancrés au sol", "Descends la barre au bas du sternum, coudes ~45°", "Pousse en léger arc vers la verticale des épaules"],
    tempo: "3-1-X",
    sets: "4", reps: "6", rest: 180,
    baseWeight: 30, progressionRate: 2.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/rT7DgCr-3pg",
    athleticQualities: ["force-max", "puissance"],
    variants: [
      { name: "Développé couché haltères", equipment: ["halteres", "banc"], equipmentProfiles: ["maison-halteres"] },
      { name: "Pompes (push-up) lestées ou non", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "incline-db-press": {
    name: "Développé incliné haltères",
    category: "force",
    patterns: ["push-h"],
    muscles: ["Pectoraux supérieurs", "Deltoïdes antérieurs", "Triceps"],
    primaryMuscle: "Pectoraux supérieurs",
    equipment: ["halteres", "banc"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Haut des pectoraux et avant des épaules. Amplitude plus grande qu'à la barre : descends jusqu'à l'étirement sans douleur d'épaule.",
    cues: ["Banc incliné à 30-45°", "Omoplates serrées, dos appuyé", "Descends les haltères au niveau des clavicules", "Coudes à ~45°, pas écartés à 90°", "Rapproche légèrement les haltères en haut sans les cogner"],
    tempo: "3-0-2",
    sets: "3", reps: "10", rest: 90,
    baseWeight: 14, progressionRate: 2,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max"],
    variants: [
      { name: "Pompes pieds surélevés", equipment: ["aucun", "box"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Développé incliné barre", equipment: ["barre", "banc", "rack"], equipmentProfiles: ["salle"] }
    ]
  },

  "overhead-press": {
    name: "Développé militaire debout",
    category: "force",
    patterns: ["push-v"],
    muscles: ["Deltoïdes antérieurs et médians", "Triceps", "Trapèzes", "Core"],
    primaryMuscle: "Épaules",
    equipment: ["barre"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Épaules et triceps. Le core gaine ; si tu creuses le bas du dos, le gainage a lâché.",
    cues: ["Prise largeur d'épaules, coudes légèrement devant la barre", "Serre les fessiers et les abdos (pas de cambrure)", "Rentre la tête quand la barre passe le front", "Verrouille les coudes, barre au-dessus de la nuque", "Descends contrôlé vers les clavicules"],
    tempo: "2-1-2",
    sets: "3", reps: "8", rest: 120,
    baseWeight: 20, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/2yjwXTZQDDI",
    athleticQualities: ["force-max", "stabilite"],
    variants: [
      { name: "Développé épaules haltères", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Pike push-up (pompe en V)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "tractions": {
    name: "Tractions (pull-up)",
    category: "force",
    patterns: ["pull-v"],
    muscles: ["Grand dorsal", "Biceps", "Rhomboïdes", "Trapèze moyen"],
    primaryMuscle: "Grand dorsal",
    equipment: ["barre-traction"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "intermediaire",
    feel: "L'effort vient du dos, pas des bras. Pense à amener les coudes vers les hanches plutôt qu'à tirer avec les mains.",
    cues: ["Prise un peu plus large que les épaules, paumes vers l'avant", "Départ bras tendus, épaules abaissées", "Abaisse les omoplates avant de tirer", "Menton au-dessus de la barre, poitrine vers la barre", "Descente contrôlée ~3s, amplitude complète"],
    tempo: "2-1-3",
    sets: "4", reps: "6-8", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/eGo4IYlbE5g",
    athleticQualities: ["force-max", "prevention"],
    variants: [
      { name: "Tractions assistées à la bande élastique", equipment: ["barre-traction", "bande"], equipmentProfiles: ["salle", "maison-halteres"] },
      { name: "Tirage vertical à la poulie", equipment: ["poulie", "machine"], equipmentProfiles: ["salle"] }
    ]
  },

  "rowing-barre": {
    name: "Rowing barre (barbell row)",
    category: "force",
    patterns: ["pull-h"],
    muscles: ["Grand dorsal", "Rhomboïdes", "Biceps", "Érecteurs spinaux"],
    primaryMuscle: "Grand dorsal",
    equipment: ["barre"],
    equipmentProfiles: ["salle"],
    level: "intermediaire",
    feel: "Le dos est le moteur, les bras les câbles. Serre les omoplates en fin de tirage. Travail postural clé pour contrer les épaules enroulées.",
    cues: ["Tronc penché à ~45°, dos plat", "Regard vers le sol un peu devant toi", "Tire la barre vers le bas-ventre", "Coudes près du corps, omoplates serrées", "Descente contrôlée, ne lâche pas la charge"],
    tempo: "2-1-2",
    sets: "3", reps: "8", rest: 120,
    baseWeight: 30, progressionRate: 2.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/kBWAon7ItDw",
    athleticQualities: ["force-max", "prevention"],
    variants: [
      { name: "Rowing haltère un bras (appui sur banc)", equipment: ["halteres", "banc"], equipmentProfiles: ["maison-halteres"] },
      { name: "Rowing inversé (inverted row) sur barre/TRX", equipment: ["trx", "barre-traction"], equipmentProfiles: ["poids-du-corps", "salle"] }
    ]
  },

  "dips": {
    name: "Dips (barres parallèles)",
    category: "force",
    patterns: ["push-h", "push-v"],
    muscles: ["Pectoraux inférieurs", "Triceps", "Deltoïdes antérieurs"],
    primaryMuscle: "Triceps / Pectoraux bas",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "poids-du-corps"],
    level: "intermediaire",
    feel: "Inclinaison vers l'avant = plus de pectoraux ; buste vertical = plus de triceps. Ne laisse pas les épaules monter vers les oreilles.",
    cues: ["Bras tendus en départ, épaules basses", "Descends jusqu'à ce que l'épaule passe sous le coude", "Garde les épaules basses et verrouillées", "Pousse vers le haut sans à-coups", "Contrôle la descente 2-3s"],
    tempo: "2-1-2",
    sets: "3", reps: "10", rest: 90,
    baseWeight: 0, progressionRate: 2.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/2z8JmcrW-As",
    athleticQualities: ["force-max", "puissance"],
    variants: [
      { name: "Dips sur banc (bench dips)", equipment: ["banc"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Dips assistés à la bande", equipment: ["bande"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "db-curl": {
    name: "Curl biceps haltères",
    category: "force",
    patterns: ["pull-v"],
    muscles: ["Biceps", "Brachial", "Avant-bras"],
    primaryMuscle: "Biceps",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Contraction sur le biceps, coudes fixes. Si tu balances le tronc, la charge est trop lourde.",
    cues: ["Debout, coudes collés aux côtes", "Monte sans bouger les épaules", "Supine (rotation paume vers le haut) en montant", "Contracte en haut 1s", "Descente contrôlée, extension complète"],
    tempo: "2-1-2",
    sets: "3", reps: "12", rest: 60,
    baseWeight: 8, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max", "prevention"],
    variants: [
      { name: "Curl à la bande élastique", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Curl marteau (hammer)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "triceps-extension": {
    name: "Extension triceps à la poulie",
    category: "force",
    patterns: ["push-v"],
    muscles: ["Triceps"],
    primaryMuscle: "Triceps",
    equipment: ["poulie", "corde"],
    equipmentProfiles: ["salle"],
    level: "debutant",
    feel: "Brûlure sur l'arrière du bras. Coudes verrouillés le long du corps : seuls les avant-bras bougent.",
    cues: ["Corde à la poulie haute, prise neutre", "Coudes collés aux côtes, fixes", "Étends jusqu'à verrouillage, écarte la corde en bas", "Remonte contrôlé sans ouvrir les coudes", "Garde le tronc gainé, pas de bascule"],
    tempo: "2-1-2",
    sets: "3", reps: "12", rest: 60,
    baseWeight: 15, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max"],
    variants: [
      { name: "Extension triceps au-dessus de la tête (haltère)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Extension triceps à la bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "pull-up-chin": {
    name: "Rowing inversé lesté (inverted row)",
    category: "force",
    patterns: ["pull-h"],
    muscles: ["Rhomboïdes", "Trapèze moyen", "Grand dorsal", "Biceps"],
    primaryMuscle: "Haut du dos",
    equipment: ["barre-traction"],
    equipmentProfiles: ["salle", "poids-du-corps"],
    level: "debutant",
    feel: "Milieu du dos entre les omoplates. Excellent anti-posture enroulée : la ligne de tirage horizontale rééquilibre les épaules.",
    cues: ["Allongé sous une barre basse, corps gainé en ligne", "Prise largeur d'épaules", "Tire la poitrine vers la barre", "Serre les omoplates en fin de tirage", "Garde fessiers et abdos contractés (pas de hanches qui tombent)"],
    tempo: "2-1-2",
    sets: "3", reps: "12", rest: 75,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["force-max", "prevention"],
    variants: [
      { name: "Rowing inversé au TRX", equipment: ["trx"], equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"] },
      { name: "Rowing haltères buste penché", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  // ===================================================================
  // PUISSANCE / PLIOMÉTRIE
  // ===================================================================

  "push-press": {
    name: "Push press (poussé-jeté)",
    category: "puissance",
    patterns: ["push-v", "jump"],
    muscles: ["Épaules", "Triceps", "Quadriceps", "Core"],
    primaryMuscle: "Épaules / puissance",
    equipment: ["barre"],
    equipmentProfiles: ["salle"],
    level: "avance",
    feel: "Un dip court et explosif des jambes lance la barre, les épaules finissent. Transfert de puissance du sol vers le haut.",
    cues: ["Barre sur les clavicules, coudes devant", "Dip rapide (quart de squat), tronc vertical", "Explose vers le haut, extension complète", "Verrouille les coudes au-dessus de la tête", "Réceptionne jambes semi-fléchies, stable"],
    tempo: "X",
    sets: "4", reps: "5", rest: 180,
    baseWeight: 20, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/iaBVSJm78ko",
    athleticQualities: ["puissance", "force-max"],
    variants: [
      { name: "Push press aux haltères", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Push press kettlebells", equipment: ["kettlebell"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "kb-swing": {
    name: "Kettlebell swing",
    category: "puissance",
    patterns: ["hinge", "jump"],
    muscles: ["Fessiers", "Ischio-jambiers", "Core", "Épaules"],
    primaryMuscle: "Fessiers (puissance)",
    equipment: ["kettlebell"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "intermediaire",
    feel: "Le swing vient d'un coup de hanche explosif, pas des bras. Les fessiers claquent en haut. Peu d'impact genou : idéal pour la puissance quand les sauts sont limités par Osgood-Schlatter.",
    cues: ["Charnière de hanche, kettlebell entre les jambes", "Projette les hanches vers l'avant avec force", "Bras relâchés, la cloche flotte jusqu'aux épaules", "Verrouille fessiers et abdos en haut", "Laisse la cloche redescendre, recharge la hanche"],
    tempo: "X",
    sets: "4", reps: "12", rest: 90,
    baseWeight: 16, progressionRate: 2,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["puissance", "endurance", "prevention"],
    variants: [
      { name: "Swing avec haltère tenu à deux mains", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Hip hinge explosif à la bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "box-jump": {
    name: "Box jump (saut sur box)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Quadriceps", "Fessiers", "Mollets", "Système nerveux"],
    primaryMuscle: "Chaîne extensrice",
    equipment: ["box"],
    equipmentProfiles: ["salle", "terrain"],
    level: "intermediaire",
    feel: "Explosion totale, atterrissage silencieux. Monter sur une box limite le choc à la réception, ce qui protège le tendon rotulien.",
    cues: ["Départ demi-squat, bras en arrière", "Lance les bras et explose vers le haut", "Atterris en squat léger sur toute la box", "Redescends en marchant, ne saute pas en arrière", "Qualité avant quantité, repos complet entre reps"],
    tempo: "Explosif",
    sets: "4", reps: "5", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Choisis une box qui te permet un atterrissage amorti sans claquer les genoux ; descends toujours en marchant (jamais en sautant) pour éviter le choc excentrique sur le tendon rotulien. Stoppe si douleur >3/10.",
    videoUrl: "https://www.youtube.com/embed/52r_Ul5k03g",
    athleticQualities: ["detente", "puissance", "acceleration"],
    variants: [
      { name: "Saut vertical sans box (reach)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Box jump bas pour technique d'atterrissage", equipment: ["box"], equipmentProfiles: ["salle", "terrain"] }
    ]
  },

  "jump-squat": {
    name: "Jump squat lesté",
    category: "pliometrie",
    patterns: ["jump", "squat"],
    muscles: ["Quadriceps", "Fessiers", "Mollets", "Système nerveux"],
    primaryMuscle: "Chaîne extensrice",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "avance",
    feel: "Explosion maximale vers le haut, atterrissage amorti. L'atterrissage, répété, est très exigeant pour le tendon rotulien.",
    cues: ["Descente rapide à mi-squat (pas en profondeur)", "Explose vers le haut, extension complète", "Atterris plante de pied puis talons", "Genoux fléchis à la réception pour absorber", "Repos complet entre les reps (qualité nerveuse)"],
    tempo: "X",
    sets: "4", reps: "4", rest: 180,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "Commence sans charge et volume faible. Atterris en douceur avec une bonne flexion de genou et évite les squats profonds à l'impact. Si le tendon rotulien est douloureux (>3/10) le jour même ou le lendemain, remplace par kettlebell swing ou box jump bas.",
    videoUrl: "https://www.youtube.com/embed/CVaEhXotL7M",
    athleticQualities: ["detente", "puissance", "vitesse"],
    variants: [
      { name: "Jump squat au poids du corps", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Squat tempo explosif concentrique (sans décoller)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "broad-jump": {
    name: "Saut en longueur sans élan (broad jump)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Fessiers", "Ischio-jambiers", "Quadriceps", "Mollets"],
    primaryMuscle: "Chaîne extensrice (horizontal)",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain", "salle", "poids-du-corps"],
    level: "intermediaire",
    feel: "Projection horizontale maximale, comme un départ de sprint. La réception demande d'absorber vers l'avant.",
    cues: ["Demi-squat, bras armés en arrière", "Projette les hanches vers l'avant et le haut", "Extension complète cheville-genou-hanche", "Atterris les deux pieds, genoux fléchis, dos droit", "Stabilise 1s avant le saut suivant"],
    tempo: "Explosif",
    sets: "4", reps: "4", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "La réception horizontale charge fortement le tendon rotulien. Atterris mou, absorbe en reculant les hanches et limite le volume. Progresse uniquement si la douleur reste ≤3/10 ; sinon privilégie les sauts avec atterrissage sur box.",
    videoUrl: "",
    athleticQualities: ["detente", "acceleration", "puissance"],
    variants: [
      { name: "Saut horizontal sous-maximal (3/4 effort)", equipment: ["terrain"], equipmentProfiles: ["terrain", "poids-du-corps"] },
      { name: "Standing triple extension (sans décoller, intention)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "med-ball-slam": {
    name: "Medicine ball slam",
    category: "puissance",
    patterns: ["rotation", "push-v"],
    muscles: ["Core", "Grand dorsal", "Épaules", "Chaîne antérieure"],
    primaryMuscle: "Core (puissance)",
    equipment: ["medecine-ball"],
    equipmentProfiles: ["salle", "terrain"],
    level: "debutant",
    feel: "Décharge explosive de tout le tronc vers le sol. Zéro impact genou : bon substitut de puissance les jours où les genoux sont sensibles.",
    cues: ["Ballon au-dessus de la tête, sur la pointe des pieds", "Claque le ballon au sol à pleine force", "Fléchis les hanches en accompagnant", "Ramasse et recharge immédiatement", "Souffle à l'impact (gainage)"],
    tempo: "Explosif",
    sets: "4", reps: "8", rest: 75,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["puissance", "endurance"],
    variants: [
      { name: "Medicine ball rotational throw (contre un mur)", equipment: ["medecine-ball"], equipmentProfiles: ["salle", "terrain"] },
      { name: "Chest pass explosif (contre un mur)", equipment: ["medecine-ball"], equipmentProfiles: ["salle", "terrain"] }
    ]
  },

  "skater-jump": {
    name: "Skater jump (bonds latéraux)",
    category: "pliometrie",
    patterns: ["jump", "lunge"],
    muscles: ["Fessiers (moyen)", "Quadriceps", "Mollets", "Stabilisateurs cheville"],
    primaryMuscle: "Fessier moyen / latéral",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain", "salle", "poids-du-corps"],
    level: "intermediaire",
    feel: "Poussée latérale et réception sur une jambe. Le fessier moyen freine l'affaissement du genou vers l'intérieur : clé agilité et prévention.",
    cues: ["Bondis latéralement d'une jambe à l'autre", "Atterris souple sur l'avant-pied puis talon", "Genou d'appui dans l'axe, ne rentre pas", "Stabilise 1s avant de repartir", "Buste légèrement penché, bras qui équilibrent"],
    tempo: "Explosif",
    sets: "3", reps: "10/côté", rest: 90,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Contrôle bien l'atterrissage unipodal (pas d'affaissement du genou) et réduis la distance du bond si le tendon rotulien tire ; vise la qualité, pas la hauteur.",
    videoUrl: "",
    athleticQualities: ["agilite", "detente", "prevention"],
    variants: [
      { name: "Skater step (sans saut, contrôle latéral)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Bonds latéraux par-dessus une ligne basse", equipment: ["terrain"], equipmentProfiles: ["terrain"] }
    ]
  },

  // ===================================================================
  // ATHLÉTISME (vitesse / accélération / agilité)
  // ===================================================================

  "sprint-accel": {
    name: "Sprints d'accélération (20-30m)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Fessiers", "Ischio-jambiers", "Quadriceps", "Mollets"],
    primaryMuscle: "Chaîne postérieure (vitesse)",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain"],
    level: "intermediaire",
    feel: "Puissance au sol et projection vers l'avant. Les premiers appuis sont longs et puissants, puis la fréquence augmente.",
    cues: ["Départ incliné vers l'avant, un pied décalé", "Pousse fort le sol vers l'arrière", "Montée progressive du buste (pas de redressement brutal)", "Bras actifs, avant-arrière, mains relâchées", "Récup complète entre les sprints (qualité nerveuse)"],
    tempo: "Explosif",
    sets: "6", reps: "25m", rest: 180,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Échauffe progressivement et évite les démarrages à froid. Si le tendon rotulien est irrité, réduis le volume et la vitesse de départ ; les sprints lancés (sans départ explosif) sollicitent moins le tendon.",
    videoUrl: "",
    athleticQualities: ["vitesse", "acceleration", "puissance"],
    variants: [
      { name: "Sprints en côte légère (moins d'impact, plus de force)", equipment: ["terrain"], equipmentProfiles: ["terrain"] },
      { name: "Sprints avec gilet lesté léger", equipment: ["gilet-leste", "terrain"], equipmentProfiles: ["terrain"] }
    ]
  },

  "resisted-sprint": {
    name: "Sprint résisté (bande / traîneau)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Fessiers", "Ischio-jambiers", "Quadriceps", "Mollets"],
    primaryMuscle: "Accélération",
    equipment: ["bande", "terrain"],
    equipmentProfiles: ["terrain"],
    level: "intermediaire",
    feel: "La résistance t'oblige à des appuis longs et puissants, exactement comme les 5 premiers mètres d'un départ rugby.",
    cues: ["Bande/traîneau accroché à la taille", "Grand angle d'inclinaison vers l'avant", "Pousse fort, appuis longs et complets", "Bras amples pour accompagner la fréquence", "Garde le gainage, ne te casse pas en deux"],
    tempo: "Explosif",
    sets: "5", reps: "15m", rest: 150,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "La charge au départ augmente la contrainte sur le genou ; garde une résistance modérée et arrête si le tendon rotulien devient douloureux (>3/10).",
    videoUrl: "",
    athleticQualities: ["acceleration", "puissance", "vitesse"],
    variants: [
      { name: "Sprint résisté avec partenaire (maintien manuel)", equipment: ["terrain"], equipmentProfiles: ["terrain"] },
      { name: "Marche en poussée de traîneau lourd", equipment: ["terrain"], equipmentProfiles: ["terrain"] }
    ]
  },

  "pro-agility-5-10-5": {
    name: "5-10-5 (pro agility / navette)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Fessiers", "Quadriceps", "Mollets", "Stabilisateurs cheville"],
    primaryMuscle: "Agilité / changement de direction",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain"],
    level: "intermediaire",
    feel: "Décélération puis réaccélération. Le changement de direction demande d'abaisser le centre de gravité et de pousser fort sur la jambe extérieure.",
    cues: ["Pars au milieu, sprinte 5m, touche la ligne", "Abaisse les hanches pour freiner (pas sur jambe tendue)", "Pousse fort sur la jambe extérieure pour repartir", "Sprinte 10m, touche, reviens 5m", "Garde le buste bas dans les virages"],
    tempo: "Explosif",
    sets: "6", reps: "1 navette", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "Les décélérations sont la principale contrainte pour le tendon rotulien. Commence à vitesse réduite, soigne la technique de freinage (hanches basses, pas genou en avant), et limite le volume. Stoppe si douleur >3/10.",
    videoUrl: "",
    athleticQualities: ["agilite", "vitesse", "acceleration"],
    variants: [
      { name: "Navette à vitesse contrôlée (technique de freinage)", equipment: ["terrain"], equipmentProfiles: ["terrain"] },
      { name: "T-test (parcours en T)", equipment: ["terrain"], equipmentProfiles: ["terrain"] }
    ]
  },

  "ladder-drills": {
    name: "Échelle de rythme (ladder drills)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Mollets", "Fléchisseurs de hanche", "Stabilisateurs cheville"],
    primaryMuscle: "Coordination / fréquence d'appuis",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain", "salle", "poids-du-corps"],
    level: "debutant",
    feel: "Appuis rapides et légers sur l'avant-pied. C'est de la coordination et de la vivacité, pas de la force : zéro impact pour les genoux.",
    cues: ["Reste sur l'avant-pied, appuis courts", "Bras actifs pour accompagner la cadence", "Regard devant, pas sur tes pieds", "Monte la cadence progressivement, sans sacrifier la propreté", "Garde les hanches basses et stables"],
    tempo: "Continu",
    sets: "4", reps: "2 passages/motif", rest: 60,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["agilite", "vitesse", "prevention"],
    variants: [
      { name: "Motifs dessinés à la craie/lignes au sol", equipment: ["terrain"], equipmentProfiles: ["terrain", "poids-du-corps"] },
      { name: "Fast feet sur place (sans échelle)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "bounding": {
    name: "Bondissements (bounding)",
    category: "athletisme",
    patterns: ["jump", "sprint"],
    muscles: ["Fessiers", "Ischio-jambiers", "Mollets", "Quadriceps"],
    primaryMuscle: "Puissance de foulée",
    equipment: ["terrain"],
    equipmentProfiles: ["terrain"],
    level: "avance",
    feel: "Foulées exagérées, projection vers l'avant et le haut. Travaille la restitution élastique et la puissance de course.",
    cues: ["Pousse fort et projette-toi en avant à chaque appui", "Cherche le temps de suspension, grande amplitude", "Attaque le sol avec l'avant-pied sous le bassin", "Bras amples en opposition", "Enchaîne les bonds en rythme"],
    tempo: "Explosif",
    sets: "4", reps: "20m", rest: 150,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "Chaque réception charge le tendon rotulien de façon répétée. Introduis ce travail prudemment, sur surface souple, à volume faible. Si le tendon est sensible, remplace par des skips (montée de genoux) à faible amplitude.",
    videoUrl: "",
    athleticQualities: ["detente", "puissance", "vitesse"],
    variants: [
      { name: "A-skips / montée de genoux (faible impact)", equipment: ["terrain"], equipmentProfiles: ["terrain"] },
      { name: "Foulées bondissantes sous-maximales", equipment: ["terrain"], equipmentProfiles: ["terrain"] }
    ]
  },

  // ===================================================================
  // CORE / ANTI-ROTATION
  // ===================================================================

  "planche": {
    name: "Planche (plank)",
    category: "core",
    patterns: ["isometric"],
    muscles: ["Transverse", "Grand droit", "Épaules", "Fessiers"],
    primaryMuscle: "Core (anti-extension)",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps", "terrain"],
    level: "debutant",
    feel: "Tout le corps en tension, ventre rentré (pas bombé). Si les hanches tombent ou cambrent, le gainage a lâché.",
    cues: ["Coudes sous les épaules", "Corps en ligne droite tête-talons", "Rentre le nombril, verrouille les abdos", "Serre les fessiers, menton rentré", "Respire normalement, ne bloque pas"],
    tempo: "Statique",
    sets: "3", reps: "45-60s", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/pSHjTRCQxIw",
    athleticQualities: ["stabilite", "prevention"],
    variants: [
      { name: "Planche sur les mains (bras tendus)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Planche lestée (disque sur le dos)", equipment: ["halteres"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "side-plank": {
    name: "Planche latérale",
    category: "core",
    patterns: ["isometric"],
    muscles: ["Obliques", "Carré des lombes", "Fessier moyen", "Épaule"],
    primaryMuscle: "Obliques / anti-inclinaison",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps", "terrain"],
    level: "debutant",
    feel: "Côté du tronc et hanche haute qui lutte pour ne pas tomber. Renforce la stabilité latérale utile aux changements de direction.",
    cues: ["Coude sous l'épaule, corps aligné de profil", "Hanches hautes, ne laisse pas le bassin tomber", "Empile les pieds ou décale-les pour l'équilibre", "Serre les fessiers et les obliques", "Respire, tiens la position"],
    tempo: "Statique",
    sets: "3", reps: "30-40s/côté", rest: 30,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["stabilite", "prevention"],
    variants: [
      { name: "Planche latérale genoux au sol (régression)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Planche latérale avec abduction de hanche", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "pallof-press": {
    name: "Pallof press (anti-rotation)",
    category: "core",
    patterns: ["rotation", "isometric"],
    muscles: ["Core (anti-rotation)", "Obliques", "Épaules", "Fessiers"],
    primaryMuscle: "Core anti-rotation",
    equipment: ["poulie"],
    equipmentProfiles: ["salle"],
    level: "debutant",
    feel: "La poulie veut te faire tourner, tes abdos résistent. Exactement la contrainte d'un plaquage ou d'un cadrage.",
    cues: ["Debout de profil par rapport à la poulie", "Poignée au sternum, les deux mains", "Pousse les bras devant et tiens sans tourner", "Garde les hanches et épaules face à l'avant", "Reviens lentement, reste gainé"],
    tempo: "2-3-2",
    sets: "3", reps: "12/côté", rest: 60,
    baseWeight: 8, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/AH_QZLm_0-s",
    athleticQualities: ["stabilite", "prevention"],
    variants: [
      { name: "Pallof press à la bande élastique", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Pallof press en demi-genou", equipment: ["poulie"], equipmentProfiles: ["salle"] }
    ]
  },

  "dead-bug": {
    name: "Dead bug (anti-extension)",
    category: "core",
    patterns: ["isometric"],
    muscles: ["Transverse", "Grand droit", "Fléchisseurs de hanche"],
    primaryMuscle: "Core profond",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Bas du dos collé au sol grâce aux abdos profonds. Si le dos se creuse quand tu étends les membres, tu as perdu le gainage.",
    cues: ["Allongé, bras au plafond, hanches/genoux à 90°", "Colle le bas du dos au sol tout du long", "Étends un bras et la jambe opposée lentement", "Reviens contrôlé, enchaîne l'autre côté", "Expire en étendant, ne cambre jamais"],
    tempo: "3-0-3",
    sets: "3", reps: "8/côté", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["stabilite", "prevention"],
    variants: [
      { name: "Dead bug lesté (haltère léger dans les mains)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Dead bug avec maintien d'une bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "hollow-hold": {
    name: "Hollow hold (gainage creusé)",
    category: "core",
    patterns: ["isometric"],
    muscles: ["Grand droit", "Transverse", "Fléchisseurs de hanche"],
    primaryMuscle: "Core (anti-extension)",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "poids-du-corps", "terrain"],
    level: "intermediaire",
    feel: "Abdos en feu, bas du dos plaqué au sol. La tension doit être continue sur toute la ligne antérieure.",
    cues: ["Bas du dos collé au sol en permanence", "Épaules et jambes décollées, corps en banane", "Bras tendus vers l'arrière près des oreilles", "Jambes tendues basses (plus c'est bas, plus c'est dur)", "Respire petit, garde la tension"],
    tempo: "Statique",
    sets: "3", reps: "20-30s", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["stabilite"],
    variants: [
      { name: "Hollow hold genoux pliés (régression)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Hollow rock (bascule contrôlée)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "russian-twist": {
    name: "Russian twist lesté",
    category: "core",
    patterns: ["rotation"],
    muscles: ["Obliques", "Transverse", "Fléchisseurs de hanche"],
    primaryMuscle: "Obliques",
    equipment: ["medecine-ball"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Obliques sur les côtés du ventre. Si tu sens le bas du dos, remonte le buste et garde le dos droit.",
    cues: ["Assis, buste à ~45°, talons légers au sol", "Tiens un poids à deux mains devant le sternum", "La rotation vient du tronc, pas des bras", "Touche de chaque côté, contrôlé", "Garde le dos long, pas d'enroulement lombaire"],
    tempo: "2-0-2",
    sets: "3", reps: "20 (total)", rest: 60,
    baseWeight: 5, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/JyUqwkVpsi8",
    athleticQualities: ["stabilite"],
    variants: [
      { name: "Russian twist au poids du corps (pieds au sol)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Rotation à la bande (chop)", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  // ===================================================================
  // MOBILITÉ / SOUPLESSE
  // ===================================================================

  "hip-90-90": {
    name: "Mobilité hanches 90/90",
    category: "mobilite",
    patterns: ["rotation"],
    muscles: ["Rotateurs de hanche", "Fessiers", "Fléchisseurs de hanche"],
    primaryMuscle: "Hanches (rotation)",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement dans la fesse (jambe avant) et l'avant de la hanche (jambe arrière). Débloque la rotation interne/externe pour les changements de direction.",
    cues: ["Assis, jambe avant à 90°, jambe arrière à 90°", "Dos long, poitrine haute", "Penche-toi doucement sur la jambe avant", "Passe d'un côté à l'autre en pivotant les genoux", "Reste actif, va chercher l'amplitude progressivement"],
    tempo: "Statique",
    sets: "2", reps: "8 passages/côté", rest: 30,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "agilite", "prevention"],
    variants: [
      { name: "90/90 avec rotations actives (lift-off)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Fente avec rotation thoracique (world's greatest stretch)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "hamstring-stretch": {
    name: "Étirement ischio-jambiers (actif)",
    category: "mobilite",
    patterns: ["hinge"],
    muscles: ["Ischio-jambiers", "Mollets"],
    primaryMuscle: "Ischio-jambiers",
    equipment: ["bande"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement progressif à l'arrière de la cuisse. Ne force pas en bout de course : respire et laisse le muscle lâcher.",
    cues: ["Allongé, une bande/sangle au pied", "Jambe tendue monte vers le plafond", "Garde l'autre jambe au sol, dos neutre", "Approche la jambe sans arrondir le dos", "Tiens 30s puis change, respire lentement"],
    tempo: "Statique",
    sets: "2", reps: "30s/jambe", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention"],
    variants: [
      { name: "Étirement ischios debout (pied surélevé)", equipment: ["box"], equipmentProfiles: ["salle", "terrain"] },
      { name: "Jefferson curl léger (mobilité chargée)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "thoracic-opener": {
    name: "Ouverture thoracique (rotation / extension)",
    category: "mobilite",
    patterns: ["rotation"],
    muscles: ["Rachis thoracique", "Grand dorsal", "Pectoraux"],
    primaryMuscle: "Thoracique",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Ouverture dans le haut du dos et la cage thoracique. Combat directement la posture voûtée du upper-crossed syndrome.",
    cues: ["À 4 pattes ou en side-lying, une main derrière la tête", "Ouvre le coude vers le plafond en tournant le buste", "Le mouvement vient du milieu du dos, pas du bas", "Suis le coude du regard", "Expire en ouvrant, enchaîne lentement"],
    tempo: "Continu",
    sets: "2", reps: "10/côté", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention"],
    variants: [
      { name: "Extension thoracique sur rouleau (foam roller)", equipment: ["aucun"], equipmentProfiles: ["salle", "maison-halteres"] },
      { name: "Open book en side-lying", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "shoulder-dislocate": {
    name: "Passe d'épaules à la bande (shoulder dislocate)",
    category: "mobilite",
    patterns: ["rotation"],
    muscles: ["Épaules", "Pectoraux", "Haut du dos"],
    primaryMuscle: "Épaules (mobilité)",
    equipment: ["bande"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement à l'avant des épaules et des pectoraux quand la bande passe au-dessus et derrière. Ouvre les épaules enroulées.",
    cues: ["Prise large sur une bande/bâton", "Passe lentement au-dessus de la tête puis derrière", "Garde les bras tendus tout du long", "Élargis la prise si c'est trop raide", "Ne force pas, va seulement jusqu'à la tension confortable"],
    tempo: "Continu",
    sets: "2", reps: "10", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention"],
    variants: [
      { name: "Passe d'épaules avec un bâton/manche", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Étirement épaules au chambranle de porte", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "ankle-dorsiflexion": {
    name: "Mobilité cheville (dorsiflexion au mur)",
    category: "mobilite",
    patterns: ["isometric"],
    muscles: ["Mollets", "Soléaire", "Tibial antérieur"],
    primaryMuscle: "Cheville (dorsiflexion)",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement à l'arrière de la cheville/mollet, le genou avance vers le mur sans décoller le talon. Une bonne dorsiflexion décharge le genou au squat.",
    cues: ["Pied à ~10cm du mur, talon ancré", "Pousse le genou vers le mur par-dessus les orteils", "Talon ne décolle jamais", "Recule le pied progressivement pour gagner de l'amplitude", "Compare les deux chevilles, travaille la plus raide"],
    tempo: "Continu",
    sets: "2", reps: "10/cheville", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention", "stabilite"],
    variants: [
      { name: "Dorsiflexion lestée (haltère sur le genou)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Mobilisation cheville avec bande (talon tiré)", equipment: ["bande"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  // ===================================================================
  // PRÉVENTION / LONGÉVITÉ — chevilles, poignets, doigts/grip, cou
  // ===================================================================

  "single-leg-balance": {
    name: "Équilibre unipodal (proprioception cheville)",
    category: "prevention",
    patterns: ["isometric"],
    muscles: ["Stabilisateurs cheville", "Fessier moyen", "Core"],
    primaryMuscle: "Cheville (stabilité)",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps", "terrain"],
    level: "debutant",
    feel: "La cheville et le pied travaillent en micro-ajustements pour te stabiliser. Prévention directe des entorses et meilleure réception de saut.",
    cues: ["Debout sur une jambe, genou légèrement fléchi", "Fixe un point devant toi", "Garde la hanche de niveau (pas d'affaissement)", "Progresse les yeux fermés ou sur surface molle", "Tiens 30s, change de jambe"],
    tempo: "Statique",
    sets: "3", reps: "30s/jambe", rest: 30,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["stabilite", "prevention", "agilite"],
    variants: [
      { name: "Équilibre sur coussin/surface instable", equipment: ["aucun"], equipmentProfiles: ["salle", "maison-halteres"] },
      { name: "Équilibre avec reaches (toucher le sol à 3 points)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] }
    ]
  },

  "eccentric-calf-raise": {
    name: "Mollets excentriques (descente lente)",
    category: "prevention",
    patterns: ["isometric"],
    muscles: ["Gastrocnémiens", "Soléaire", "Tendon d'Achille"],
    primaryMuscle: "Mollets / tendon",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Descente lente et contrôlée qui charge le tendon. Blinde le tendon d'Achille et la restitution élastique pour la course et les sauts.",
    cues: ["Avant-pieds sur une marche, monte sur deux pieds", "Transfère sur une jambe en haut", "Descends sur UNE jambe le plus lentement possible (4-5s)", "Amplitude complète jusqu'à l'étirement", "Remonte à deux jambes, répète"],
    tempo: "5-0-1",
    sets: "3", reps: "12/jambe", rest: 60,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "detente", "force-max"],
    variants: [
      { name: "Mollets excentriques lestés (haltère/sac)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Mollets excentriques soléaire (genou fléchi)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "tibialis-raise": {
    name: "Tibialis raise (releveur du pied)",
    category: "prevention",
    patterns: ["isometric"],
    muscles: ["Tibial antérieur"],
    primaryMuscle: "Tibial antérieur",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Brûlure sur l'avant du tibia en relevant les orteils. Protège des périostites et améliore le contrôle de la décélération (shin splints).",
    cues: ["Dos au mur, talons à ~30cm", "Appuie le dos pour stabiliser", "Relève les orteils/avant-pieds le plus haut possible", "Pause 1s en haut, descends lentement", "Garde les jambes tendues"],
    tempo: "2-1-3",
    sets: "3", reps: "20", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Tibialis raise lesté (poids sur le pied/bande)", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Toe taps assis (fréquence)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "wrist-curl": {
    name: "Flexion/extension poignets (charge légère)",
    category: "prevention",
    patterns: ["isometric"],
    muscles: ["Fléchisseurs et extenseurs du poignet", "Avant-bras"],
    primaryMuscle: "Poignets / avant-bras",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Travail ciblé des avant-bras. Progression lente et contrôlée : le but est de densifier et blinder les poignets, pas de charger lourd.",
    cues: ["Avant-bras posé sur la cuisse/banc, poignet dans le vide", "Enroule le poignet vers le haut (flexion), amplitude complète", "Retourne la main pour l'extension (paume vers le bas)", "Mouvement lent, sans à-coups", "Charge légère, haut volume"],
    tempo: "2-1-2",
    sets: "3", reps: "15 (chaque sens)", rest: 45,
    baseWeight: 2, progressionRate: 0.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention"],
    variants: [
      { name: "Flexion/extension poignets à la bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Wrist roller (enrouleur de poignet)", equipment: ["aucun"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "wrist-rotation": {
    name: "Rotations de poignet / pronation-supination",
    category: "prevention",
    patterns: ["rotation"],
    muscles: ["Avant-bras (pronateurs/supinateurs)", "Poignet"],
    primaryMuscle: "Poignets (rotation)",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Rotation contrôlée de l'avant-bras. Renforce les poignets dans tous les plans, utile pour les prises et la robustesse articulaire.",
    cues: ["Avant-bras appuyé, tiens un haltère par une extrémité", "Tourne lentement paume vers le haut puis vers le bas", "Garde le coude fixe", "Amplitude complète, contrôle les deux sens", "Charge très légère, pas de douleur"],
    tempo: "2-0-2",
    sets: "3", reps: "12/sens", rest: 45,
    baseWeight: 2, progressionRate: 0.5,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention"],
    variants: [
      { name: "Rotations avec marteau léger (déséquilibré)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Rotations poignet à la bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "farmer-carry": {
    name: "Farmer carry (marche lestée)",
    category: "prevention",
    patterns: ["carry"],
    muscles: ["Trapèzes", "Avant-bras / grip", "Core", "Tout le corps"],
    primaryMuscle: "Grip / core",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Brûlure dans les avant-bras et les trapèzes, le core lutte contre l'inclinaison. Renforce le grip (doigts) et la posture sous charge, parfait pour les collisions rugby.",
    cues: ["Haltères lourds dans chaque main", "Tronc droit, épaules basses et en arrière", "Pas réguliers, ne te dandine pas", "Regard droit devant", "Respiration contrôlée, grip ferme tout du long"],
    tempo: "Continu",
    sets: "3", reps: "20m", rest: 90,
    baseWeight: 16, progressionRate: 2,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/Fkzk_RqlYig",
    athleticQualities: ["prevention", "force-max", "stabilite"],
    variants: [
      { name: "Suitcase carry (une main, anti-inclinaison)", equipment: ["kettlebell", "halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Farmer carry kettlebells", equipment: ["kettlebell"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "dead-hang": {
    name: "Dead hang (suspension / grip)",
    category: "prevention",
    patterns: ["carry", "isometric"],
    muscles: ["Avant-bras / grip", "Grand dorsal", "Épaules"],
    primaryMuscle: "Grip / doigts",
    equipment: ["barre-traction"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Les doigts et avant-bras tiennent tout le corps. Décompresse aussi les épaules et la colonne. Construit un grip solide pour les plaquages et rucks.",
    cues: ["Suspends-toi bras tendus, prise ferme", "Épaules actives (légèrement engagées, pas totalement relâchées)", "Corps gainé, pas de balancement", "Respire, tiens le plus longtemps possible", "Progresse le temps de suspension semaine après semaine"],
    tempo: "Statique",
    sets: "3", reps: "30-45s", rest: 60,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "force-max"],
    variants: [
      { name: "Dead hang une main (progression)", equipment: ["barre-traction"], equipmentProfiles: ["salle", "poids-du-corps"] },
      { name: "Suspension sur serviette (grip renforcé)", equipment: ["barre-traction"], equipmentProfiles: ["salle", "poids-du-corps"] }
    ]
  },

  "pinch-grip": {
    name: "Pince (pinch grip) — préhension des doigts",
    category: "prevention",
    patterns: ["carry", "isometric"],
    muscles: ["Fléchisseurs des doigts", "Pouce", "Avant-bras"],
    primaryMuscle: "Doigts / pince",
    equipment: ["halteres"],
    equipmentProfiles: ["salle", "maison-halteres"],
    level: "debutant",
    feel: "Les doigts et le pouce pincent le poids. Développe la force de préhension fine (doigts), complémentaire du grip global.",
    cues: ["Pince un/deux disques lisses entre doigts et pouce", "Tiens à bout de bras le long du corps", "Garde le poignet neutre, épaule basse", "Tiens le temps imparti, ne laisse pas glisser", "Augmente progressivement la charge/durée"],
    tempo: "Statique",
    sets: "3", reps: "20-30s", rest: 60,
    baseWeight: 5, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention"],
    variants: [
      { name: "Pince avec haltères (plateaux)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Grip crush (serrage d'un objet dur)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "neck-isometrics": {
    name: "Isométries de cou (3 directions)",
    category: "prevention",
    patterns: ["isometric"],
    muscles: ["Fléchisseurs et extenseurs cervicaux", "SCM", "Trapèze"],
    primaryMuscle: "Cou",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Le cou résiste à la pression de ta main dans chaque direction, sans bouger. Un cou solide réduit le risque de commotion au rugby.",
    cues: ["Main sur le front : pousse, le cou résiste (flexion)", "Main derrière la tête : résiste (extension)", "Main sur la tempe : résiste de chaque côté (latéral)", "Tiens 5-6s par poussée, sans mouvement de tête", "Intensité progressive, jamais de douleur vive"],
    tempo: "Statique",
    sets: "2", reps: "6-8s × 3 directions", rest: 30,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Isométries de cou avec une bande élastique", equipment: ["bande"], equipmentProfiles: ["salle", "maison-halteres"] },
      { name: "Appui tête contre un mur (statique)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  // ===================================================================
  // POSTURE — upper-crossed syndrome (tête en avant, épaules enroulées)
  // ===================================================================

  "face-pull": {
    name: "Face pull (poulie haute)",
    category: "posture",
    patterns: ["pull-h"],
    muscles: ["Deltoïdes postérieurs", "Rhomboïdes", "Trapèze moyen/inférieur", "Rotateurs externes"],
    primaryMuscle: "Épaule postérieure",
    equipment: ["poulie", "corde"],
    equipmentProfiles: ["salle"],
    level: "debutant",
    feel: "Arrière des épaules et entre les omoplates. Antidote direct aux épaules enroulées : reconstruit l'équilibre avant/arrière de l'épaule.",
    cues: ["Corde à hauteur du visage, poulie haute", "Tire vers le front en écartant les mains", "Coudes à hauteur d'épaules ou un peu plus haut", "Finis avec les pouces pointant derrière toi", "Mouvement lent, sans élan ni cambrure"],
    tempo: "2-2-2",
    sets: "3", reps: "15", rest: 60,
    baseWeight: 10, progressionRate: 1.25,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "https://www.youtube.com/embed/rep-qVOkqgk",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Face pull à la bande élastique", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Band pull-apart hauteur visage", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "band-pull-apart": {
    name: "Band pull-apart (écartement de bande)",
    category: "posture",
    patterns: ["pull-h"],
    muscles: ["Rhomboïdes", "Trapèze moyen", "Deltoïdes postérieurs"],
    primaryMuscle: "Haut du dos",
    equipment: ["bande"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Serrage entre les omoplates. Exercice parfait pour les pauses actives au cours de la journée afin d'ouvrir les épaules.",
    cues: ["Bande tenue devant toi, bras tendus à hauteur d'épaules", "Écarte la bande en serrant les omoplates", "Garde les épaules basses (pas vers les oreilles)", "Bras restent tendus, poignets neutres", "Reviens contrôlé, répète sans élan"],
    tempo: "2-1-2",
    sets: "3", reps: "20", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Pull-apart en pronation (W pull-apart)", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Reverse fly aux haltères (buste penché)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "wall-angel": {
    name: "Wall angel (ange au mur)",
    category: "posture",
    patterns: ["push-v"],
    muscles: ["Trapèze inférieur", "Rhomboïdes", "Rotateurs externes", "Thoracique"],
    primaryMuscle: "Stabilisateurs scapulaires",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Travail entre les omoplates et à l'arrière des bras, en gardant tout plaqué au mur. Révèle les restrictions thoraciques et d'épaule.",
    cues: ["Dos, fesses, nuque et bras collés au mur", "Bras en W (coudes bas), paumes vers l'avant", "Glisse les bras vers le haut en gardant le contact", "Ne décolle ni le bas du dos ni les poignets", "Descends lentement, qualité avant amplitude"],
    tempo: "3-0-3",
    sets: "3", reps: "10", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "souplesse", "stabilite"],
    variants: [
      { name: "Wall slide avec une bande autour des poignets", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] },
      { name: "Wall angel allongé au sol (floor angel)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "prone-ytw": {
    name: "Prone Y-T-W (sur le ventre)",
    category: "posture",
    patterns: ["pull-h"],
    muscles: ["Trapèze inférieur et moyen", "Rhomboïdes", "Deltoïdes postérieurs"],
    primaryMuscle: "Trapèze inférieur",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Les fixateurs bas de l'omoplate travaillent pour décoller les bras. Reconnecte le trapèze inférieur, souvent faible dans l'upper-crossed syndrome.",
    cues: ["Allongé sur le ventre, front posé/ en l'air léger", "Y : bras en diagonale pouces en haut, décolle", "T : bras à l'horizontale, serre les omoplates", "W : coudes pliés bas, mains vers les hanches", "Décolle par le dos, pas par la nuque, tiens 2s"],
    tempo: "2-2-2",
    sets: "3", reps: "8 (chaque lettre)", rest: 45,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Y-T-W avec mini-haltères (très légers)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] },
      { name: "Y-T-W sur banc incliné", equipment: ["banc"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "scapular-retraction": {
    name: "Rétraction scapulaire (serrage d'omoplates)",
    category: "posture",
    patterns: ["pull-h", "isometric"],
    muscles: ["Rhomboïdes", "Trapèze moyen"],
    primaryMuscle: "Rétracteurs scapulaires",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Serrage net entre les deux omoplates, épaules qui restent basses. Réentraîne le geste postural de base à répéter souvent dans la journée.",
    cues: ["Debout ou assis, bras le long du corps", "Serre les omoplates l'une vers l'autre", "Garde les épaules basses, pas haussées", "Tiens 5s, ne cambre pas le bas du dos", "Relâche lentement, répète"],
    tempo: "Statique",
    sets: "3", reps: "15 (tenir 5s)", rest: 30,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention", "stabilite"],
    variants: [
      { name: "Scapular pull (suspension à la barre, épaules actives)", equipment: ["barre-traction"], equipmentProfiles: ["salle", "poids-du-corps"] },
      { name: "Rétraction avec bande (tirage court)", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "pec-stretch": {
    name: "Étirement pectoraux (chambranle / coin)",
    category: "posture",
    patterns: ["isometric"],
    muscles: ["Pectoraux", "Deltoïde antérieur"],
    primaryMuscle: "Pectoraux",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement à l'avant de l'épaule et de la poitrine. Relâche les pectoraux raccourcis qui tirent les épaules vers l'avant.",
    cues: ["Avant-bras appuyé sur un chambranle, coude à ~90°", "Avance doucement d'un pas, tourne le buste à l'opposé", "Garde l'épaule basse, pas haussée", "Reste dans une tension confortable, sans douleur", "Tiens 30s, change de bras, varie la hauteur du coude"],
    tempo: "Statique",
    sets: "2", reps: "30s/côté", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention"],
    variants: [
      { name: "Étirement pectoraux au sol (foam roller le long du rachis)", equipment: ["aucun"], equipmentProfiles: ["salle", "maison-halteres"] },
      { name: "Étirement pectoraux dans un coin de mur (deux bras)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "chin-tuck": {
    name: "Chin tuck (rétraction cervicale)",
    category: "posture",
    patterns: ["isometric"],
    muscles: ["Fléchisseurs cervicaux profonds"],
    primaryMuscle: "Cou profond",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Allongement de l'arrière du cou et léger double menton. Corrige la tête en avant en réactivant les fléchisseurs profonds du cou.",
    cues: ["Rentre le menton vers la gorge (double menton)", "Garde le regard horizontal, ne bascule pas la tête", "Grandis l'arrière du crâne vers le haut", "Tiens 5-10s, relâche", "À faire assis au bureau plusieurs fois par jour"],
    tempo: "Statique",
    sets: "3", reps: "10 (tenir 8s)", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["prevention"],
    variants: [
      { name: "Chin tuck allongé sur le dos (plus exigeant)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Chin tuck avec résistance de bande", equipment: ["bande"], equipmentProfiles: ["maison-halteres", "poids-du-corps"] }
    ]
  },

  "upper-trap-stretch": {
    name: "Étirement trapèze supérieur / SCM",
    category: "posture",
    patterns: ["isometric"],
    muscles: ["Trapèze supérieur", "Sterno-cléido-mastoïdien", "Élévateur de la scapula"],
    primaryMuscle: "Trapèze supérieur / cou",
    equipment: ["aucun"],
    equipmentProfiles: ["salle", "maison-halteres", "poids-du-corps"],
    level: "debutant",
    feel: "Étirement sur le côté et l'avant du cou. Relâche les tensions du trapèze supérieur et du SCM, suractifs dans l'upper-crossed syndrome.",
    cues: ["Assis, une main tient le bord de la chaise (épaule basse)", "Incline la tête du côté opposé (trapèze)", "Pour le SCM, ajoute une légère rotation vers le haut", "Guide doucement avec l'autre main, sans tirer fort", "Respire, tiens 30s sans forcer"],
    tempo: "Statique",
    sets: "2", reps: "30s/côté", rest: 20,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["souplesse", "prevention"],
    variants: [
      { name: "Étirement élévateur de la scapula (regard vers l'aisselle)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] },
      { name: "Auto-massage trapèze (balle)", equipment: ["aucun"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "power-clean": {
    name: "Épaulé (power clean)",
    category: "puissance",
    patterns: ["hinge", "jump"],
    muscles: ["Chaîne postérieure", "Trapèzes", "Épaules", "Quadriceps"],
    primaryMuscle: "Puissance explosive (triple extension)",
    equipment: ["barre", "rack"],
    equipmentProfiles: ["salle"],
    level: "avance",
    feel: "Explosion totale du sol : chevilles-genoux-hanches s'étendent d'un coup. La barre « flotte » puis tu te glisses dessous. Le mouvement roi pour la puissance athlétique (NFL).",
    cues: ["Barre sur le milieu du pied, dos plat, épaules devant la barre", "1er tirage régulier jusqu'aux genoux", "Explosion violente des hanches (triple extension)", "Hausse les épaules puis passe les coudes vite devant", "Réceptionne en quart de squat, coudes hauts"],
    tempo: "Explosif",
    sets: "5", reps: "3", rest: 180,
    baseWeight: 40, progressionRate: 2.5,
    kneeImpact: "modere",
    osgoodNote: "La réception en flexion charge le genou : amortis et limite la profondeur si gêne. Reste sur des charges techniques, pas maximales.",
    videoUrl: "",
    athleticQualities: ["puissance", "force-max", "detente"],
    variants: [
      { name: "Épaulé suspendu (hang clean, départ aux genoux)", equipment: ["barre"], equipmentProfiles: ["salle"] },
      { name: "Épaulé haltères (dumbbell clean)", equipment: ["halteres"], equipmentProfiles: ["maison-halteres"] }
    ]
  },

  "depth-jump": {
    name: "Saut en contrebas (depth jump)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Quadriceps", "Mollets", "Fessiers", "Système nerveux"],
    primaryMuscle: "Pliométrie réactive (cycle étirement-raccourcissement)",
    equipment: ["box"],
    equipmentProfiles: ["salle", "terrain"],
    level: "avance",
    feel: "Tu descends d'une box, et à l'instant où tu touches le sol tu rebondis le plus vite et haut possible. Développe la réactivité pure — le temps de contact au sol doit être minimal.",
    cues: ["Box basse au début (20-30 cm)", "Descends (ne saute pas vers le bas), atterris sur l'avant des pieds", "Minimise le temps de contact : rebondis instantanément", "Atterris doux au second saut, genoux fléchis", "Qualité maximale, récup complète entre reps"],
    tempo: "Explosif",
    sets: "4", reps: "4", rest: 150,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "Impact élevé sur le tendon rotulien. À réserver si les genoux sont asymptomatiques. Commence très bas (20 cm), faible volume, stoppe si douleur >3/10. Sinon remplace par des pogo hops au sol.",
    videoUrl: "",
    athleticQualities: ["detente", "puissance", "vitesse"],
    variants: [
      { name: "Pogo hops au sol (faible impact)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Saut sur box (concentrique seul, genou préservé)", equipment: ["box"], equipmentProfiles: ["salle", "terrain"] }
    ]
  },

  "single-leg-hop": {
    name: "Bonds sur une jambe (single-leg hop)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Quadriceps", "Fessiers", "Mollets", "Stabilisateurs cheville"],
    primaryMuscle: "Puissance & stabilité unilatérale",
    equipment: ["aucun"],
    equipmentProfiles: ["terrain", "poids-du-corps", "salle"],
    level: "intermediaire",
    feel: "Enchaîne des bonds sur une seule jambe, en contrôlant chaque réception. Révèle et corrige les asymétries gauche/droite, clé pour la vitesse et la prévention.",
    cues: ["Bonds vers l'avant sur une jambe, bras pour l'équilibre", "Atterris sur l'avant du pied, genou légèrement fléchi", "Stabilise 1s si débutant, enchaîne si avancé", "Même distance des deux côtés = symétrie", "Garde le genou aligné (pas vers l'intérieur)"],
    tempo: "Explosif",
    sets: "3", reps: "5/jambe", rest: 90,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Charge le genou en réception unilatérale. Réduis la distance et le nombre de bonds si gêne ; privilégie la stabilité à l'explosivité au début.",
    videoUrl: "",
    athleticQualities: ["detente", "stabilite", "prevention"],
    variants: [
      { name: "Sauts latéraux sur une jambe (contrôle)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Hop & hold (réception tenue 2s)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "lateral-bound": {
    name: "Bonds latéraux (skater max)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Fessiers", "Quadriceps", "Adducteurs/abducteurs", "Mollets"],
    primaryMuscle: "Puissance latérale",
    equipment: ["aucun"],
    equipmentProfiles: ["terrain", "poids-du-corps", "salle"],
    level: "intermediaire",
    feel: "Projection latérale maximale d'un pied à l'autre, comme un patineur. Développe la puissance de changement de direction (crossover basket, cadrage rugby).",
    cues: ["Pousse fort sur la jambe extérieure vers le côté", "Réceptionne sur l'autre jambe, absorbe en fléchissant", "Stabilise puis renvoie dans l'autre sens", "Gagne en distance latérale à chaque séance", "Buste stable, regard devant"],
    tempo: "Explosif",
    sets: "3", reps: "6/côté", rest: 90,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Décélération latérale exigeante pour le genou. Amortis bien, réduis l'amplitude si gêne.",
    videoUrl: "",
    athleticQualities: ["agilite", "detente", "puissance"],
    variants: [
      { name: "Skater sous-maximal (contrôle)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Bond latéral avec maintien 1s", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps"] }
    ]
  },

  "t-test-agility": {
    name: "T-test (agilité multidirectionnelle)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Jambes", "Système nerveux"],
    primaryMuscle: "Agilité & changements de direction",
    equipment: ["corde"],
    equipmentProfiles: ["terrain"],
    level: "intermediaire",
    feel: "Parcours en T : sprint avant, pas chassés latéraux des deux côtés, puis retour arrière. Test de référence d'agilité (combine). Chronométré.",
    cues: ["Sprint avant 10m jusqu'au cône central", "Pas chassés 5m à gauche, touche le cône", "Pas chassés 10m à droite, touche", "Reviens au centre, puis course arrière 10m", "Reste bas, ne croise pas les pieds en chassé"],
    tempo: "Explosif",
    sets: "4", reps: "1 (chrono)", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Décélérations et pivots sollicitent le genou. Échauffe bien, pose des appuis francs, stoppe si douleur.",
    videoUrl: "",
    athleticQualities: ["agilite", "vitesse", "acceleration"],
    variants: [
      { name: "Parcours simplifié (3 cônes)", equipment: ["corde"], equipmentProfiles: ["terrain"] },
      { name: "Aller-retour latéral seul (chassés)", equipment: ["aucun"], equipmentProfiles: ["terrain", "poids-du-corps"] }
    ]
  },

  "flying-sprint": {
    name: "Sprint lancé (vitesse max)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Ischio-jambiers", "Fessiers", "Mollets", "Système nerveux"],
    primaryMuscle: "Vitesse de pointe",
    equipment: ["aucun"],
    equipmentProfiles: ["terrain"],
    level: "intermediaire",
    feel: "Après 15-20m de mise en action progressive, tu cours à vitesse maximale sur 20-30m « lancés ». Travaille la vitesse pure (différente de l'accélération départ arrêté).",
    cues: ["Monte en vitesse progressivement sur 15-20m", "Zone de vitesse max : relâché, grande fréquence", "Épaules basses, bras rythment le mouvement", "Griffe le sol vers l'arrière (ne cherche pas à « pousser loin »)", "Décélère progressivement, jamais brutalement"],
    tempo: "Explosif",
    sets: "4", reps: "1 (20-30m lancés)", rest: 180,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "modere",
    osgoodNote: "Le sprint à haute vitesse est globalement sûr pour le genou (peu d'impact frontal), mais échauffe ischios et quadriceps. Gère le volume.",
    videoUrl: "",
    athleticQualities: ["vitesse", "acceleration"],
    variants: [
      { name: "Montée de fréquence (wickets)", equipment: ["aucun"], equipmentProfiles: ["terrain"] },
      { name: "Sprint en côte légère (sécurité ischios)", equipment: ["aucun"], equipmentProfiles: ["terrain"] }
    ]
  },

  "hurdle-hops": {
    name: "Sauts de haies (hurdle hops)",
    category: "pliometrie",
    patterns: ["jump"],
    muscles: ["Quadriceps", "Mollets", "Fessiers"],
    primaryMuscle: "Pliométrie verticale réactive",
    equipment: ["aucun"],
    equipmentProfiles: ["terrain", "salle"],
    level: "intermediaire",
    feel: "Enchaîne des sauts par-dessus des obstacles bas, pieds joints, avec un temps de contact au sol minimal. Rigidité et réactivité pour la détente.",
    cues: ["Obstacles bas au départ (15-20 cm)", "Saute à deux pieds, genoux vers la poitrine", "Atterris et rebondis aussitôt (contact court)", "Bras synchronisés avec le saut", "Reste gainé, buste droit"],
    tempo: "Explosif",
    sets: "4", reps: "5-6 haies", rest: 120,
    baseWeight: 0, progressionRate: 0,
    kneeImpact: "eleve",
    osgoodNote: "Sauts répétés = charge élevée sur la tubérosité tibiale. Utilise des obstacles très bas, peu de répétitions, et remplace par des pogo hops si douleur >3/10.",
    videoUrl: "",
    athleticQualities: ["detente", "puissance", "stabilite"],
    variants: [
      { name: "Pogo hops (sans obstacle, faible impact)", equipment: ["aucun"], equipmentProfiles: ["poids-du-corps", "terrain"] },
      { name: "Sauts de haies latéraux", equipment: ["aucun"], equipmentProfiles: ["terrain", "salle"] }
    ]
  },

  "mb-rotational-throw": {
    name: "Lancer rotatif (medicine ball)",
    category: "puissance",
    patterns: ["rotation"],
    muscles: ["Obliques", "Core", "Hanches", "Épaules"],
    primaryMuscle: "Puissance rotationnelle",
    equipment: ["medecine-ball"],
    equipmentProfiles: ["salle", "maison-halteres", "terrain"],
    level: "intermediaire",
    feel: "Tu projettes la balle contre un mur en pivotant hanches et tronc, comme une passe rugby puissante ou un shoot. Transfert de force par la rotation — essentiel au contact et à la passe.",
    cues: ["De profil face au mur, pieds largeur d'épaules", "Arme en rotation côté opposé au mur", "Pivote hanches puis tronc, projette la balle fort", "Le mouvement part des hanches, pas des bras", "Rattrape et enchaîne, ou reset selon l'intensité"],
    tempo: "Explosif",
    sets: "3", reps: "8/côté", rest: 90,
    baseWeight: 4, progressionRate: 1,
    kneeImpact: "faible",
    osgoodNote: "",
    videoUrl: "",
    athleticQualities: ["puissance", "agilite"],
    variants: [
      { name: "Lancer sans mur (projection au sol/partenaire)", equipment: ["medecine-ball"], equipmentProfiles: ["terrain", "maison-halteres"] },
      { name: "Chop avec bande élastique (si pas de ballon)", equipment: ["bande"], equipmentProfiles: ["salle", "maison-halteres"] }
    ]
  },

  "sled-push": {
    name: "Poussée de traîneau (sled push)",
    category: "athletisme",
    patterns: ["sprint"],
    muscles: ["Quadriceps", "Fessiers", "Mollets", "Core"],
    primaryMuscle: "Accélération & puissance horizontale",
    equipment: ["machine"],
    equipmentProfiles: ["salle", "terrain"],
    level: "intermediaire",
    feel: "Tu pousses un traîneau chargé sur 10-20m. Reproduit exactement l'angle du corps en accélération / poussée en mêlée. Faible impact articulaire, haute intensité.",
    cues: ["Bras tendus, corps incliné vers l'avant (ligne tête-talons)", "Pousse par grandes foulées puissantes", "Extension complète de la hanche à chaque pas", "Regard au sol devant toi, gainage constant", "Charge modérée pour rester explosif"],
    tempo: "Explosif",
    sets: "4", reps: "15-20m", rest: 150,
    baseWeight: 20, progressionRate: 5,
    kneeImpact: "faible",
    osgoodNote: "Excellent choix avec un genou sensible : peu d'impact, pas de phase excentrique traumatisante. Alternative idéale aux sauts les jours de gêne.",
    videoUrl: "",
    athleticQualities: ["acceleration", "puissance", "force-max"],
    variants: [
      { name: "Tirage de traîneau (marche arrière, quadriceps)", equipment: ["machine"], equipmentProfiles: ["salle", "terrain"] },
      { name: "Sprint résisté avec bande (si pas de traîneau)", equipment: ["bande"], equipmentProfiles: ["terrain", "maison-halteres"] }
    ]
  }

};

if (typeof module !== 'undefined') module.exports = { EXERCISE_DB };
