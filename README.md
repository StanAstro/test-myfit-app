# 💪 MyFit — Performance & Santé

> Application web (PWA) de suivi d'entraînement personnalisée : performance rugby, athlétisme (vitesse/détente/agilité façon basket & NFL), mobilité, souplesse, prévention et santé. Pensée autour d'un profil avec maladie d'Osgood-Schlatter (genoux) et travail postural.

**Un seul fichier `index.html` autonome · Aucun serveur · Aucun compte · Données 100% locales · Gratuit · Fonctionne hors-ligne**

---

## Nouveautés v8 (remplacement d'exercices, méthodes de séries, nutrition autour de la séance)

- **Remplacer un exercice** (blessure, matériel différent, envie de changer), dans le programme **et** en pleine séance :
  - propose les **variantes** du mouvement (même exercice, autre matériel/charge) ;
  - propose d'**autres exercices du même rôle** (ex. remplacer un squat par un mouvement moins traumatisant pour le genou) — triés « genou-friendly » en premier si l'Osgood-Schlatter est activé ;
  - mémorise l'original (bouton **Revenir en arrière**), et le remplacement choisi sur le programme est **repris tel quel** au lancement de la séance.
- **Méthodes de séries selon l'objectif du jour** : séries droites, montée en charge, dégressif (back-off), pyramide, drop set, vagues, cluster, explosif à charge légère, endurance. L'app **propose la méthode adaptée** au but du template (force / puissance / santé…) et calcule les charges en **%1RM** quand ton record est connu (avec fatigue et deload pris en compte).
- **Nutrition autour de la séance** : un guide d'**aliments simples** (même pour un palais difficile) **avant / pendant / après**, plus une liste « souplesse / mobilité / articulations ». Contextualisé selon que le jour est un jour d'entraînement ou de repos. Repères honnêtes, pas un avis médical.

---

## Nouveautés v7 (thème clair/sombre, UX, refonte des tests athlé)

- **Thème clair / sombre / système** : switch dans le profil et bouton rapide sur l'accueil. Respecte le réglage du téléphone par défaut, mémorise ton choix. Toutes les couleurs (y compris les graphiques et les toasts) suivent le thème ; contrastes vérifiés WCAG AA.
- **Interface plus accueillante** : salutation selon l'heure, cartes plus douces (ombres légères en clair), contrôle segmenté élégant, et un **bouton Retour cohérent sur chaque écran** pour ne jamais se sentir bloqué.
- **Tests athlétiques repensés** (suite à retour utilisateur) :
  - **Sprint unique et paramétrable** : tu choisis la distance mesurée (10/20/30/40/60/100 m) au lieu de tests figés ; chaque distance a son propre suivi, bien ordonnée.
  - **Plusieurs essais par séance** pour les tests répétables (détente, sprint, agilité, souplesse) : l'app garde ton **meilleur** essai et note la **moyenne** de la séance.
  - **Évolution vs moyenne** : les tests « one-shot » (Cooper, tractions max, gainage…) ne sont pas moyennés, on suit seulement l'évolution ; les tests répétables affichent meilleur + moyenne.
  - **Historique daté + courbe** pour chaque test (et chaque distance de sprint), avec le meilleur de tous les temps mis en avant.
  - Migration automatique des anciens sprints (`sprint30` → `sprint 30 m`) sans perte de données.

---

## Nouveautés v6 (profondeur, UX, science du corps)

- **UX des minuteurs refaite** : correction du bug où les boutons d'un chrono en cours (Suivant / Arrêter / Technique) pouvaient rater un tap (les contrôles étaient recréés ~60×/s). Désormais contrôles **statiques** + **anneau de progression** + boutons ronds ergonomiques avec **Pause/Reprise** sur tous les minuteurs (routine, méditation, Tabata/EMOM, étirements).
- **Retour en arrière partout** : pile de navigation + bouton **Retour** cohérent sur chaque sous-page.
- **Vérification complète du flux séance** : une suite de test dédiée (`test/session-flow.js`) pilote les vrais handlers et vérifie chaque bouton (valider série, +/− série, pattern, repos auto, +15s, TUT) et chaque chrono (séance, repos, TUT, chrono libre, intervalles, maintien) + pause/reprise.
- **Plus d'athlétisme** : 68 exercices (+9), dont épaulé, depth jump, bonds uni/latéraux, sauts de haies, lancers rotatifs, sprint lancé, poussée de traîneau, T-test. Page Athlé réorganisée par qualité (accélération, vitesse, détente, agilité, puissance).
- **Plus de tests athlétiques** : 16 tests suivis (détente, longueur, sprints 10/20/30/40, 5-10-5, T-test, Illinois, Cooper, Yo-Yo, tractions max, gainage max, souplesse, mobilité épaules).
- **Projections de capacités** : régression linéaire sur ton historique → 1RM, qualités athlétiques et poids projetés à +8 semaines, avec un indice de fiabilité (R²). Affiché quand la tendance est réelle.
- **Composition corporelle & longévité** (onglet Stats → Corps) : masse grasse (méthode ruban U.S. Navy), masse maigre/musculaire, FFMI, IMC, VO2max estimé et « âge de forme ». **Honnête sur les limites** : ce sont des estimations, pas des mesures cliniques ; la densité osseuse n'est pas estimable par une app (DEXA requis).
- **Stats enrichies** : courbes de progression du 1RM par exercice, barres de volume par muscle, charge d'entraînement hebdomadaire, courbes des qualités athlétiques (axe inversé pour les sprints), évolution de la composition corporelle.

---

## Optimisations v5 (fiabilité, offline, outils, accessibilité)

- **Hors-ligne réel** : un **service worker** (`sw.js`) met en cache l'app, Chart.js et les polices à la première visite en ligne ; les visites suivantes fonctionnent sans réseau. Les vidéos YouTube restent en ligne uniquement (vie privée).
- **Zéro perte de données** : chaque séance/import crée un **snapshot automatique** horodaté (5 conservés). Si le stockage est plein, la séance n'est **pas** perdue (export proposé). Données corrompues → restauration auto depuis le dernier snapshot + avertissement.
- **Nouveaux écrans** : **Journal des séances** (historique détaillé, suppression), **Bibliothèque** des 59 exercices (recherche + filtres catégorie/matériel), **Outils** (table %1RM, échauffement en rampe, calculateur de disques), **Éditeur de semaine** (type + modèle par jour).
- **Deload appliqué** : quand il est détecté, les charges prescrites sont réellement réduites de 10 % (plus seulement un conseil).
- **Variété** : le moteur fait tourner les exercices pour éviter la monotonie (priorise ce qui a été le moins fait récemment).
- **Accessibilité** : éléments cliquables opérables au clavier (rôle bouton, Enter/Espace), libellés ARIA, focus visible, feuilles modales fermables par Échap, toasts annoncés aux lecteurs d'écran, contraste du texte secondaire relevé, `prefers-reduced-motion` respecté.
- **Robustesse** : barre d'objectif poids sans division par zéro, chrono de séance arrêté à la navigation (plus de fuite de batterie), chrono d'exécution (TUT) fonctionnel, audio des minuteurs réveillé au premier geste (iOS), Epley centralisé (une seule source), migration v3→v4 complète (PR reconstruits depuis l'historique).

---

## Ce qui a changé (refonte v4)

| Domaine | Avant | Maintenant |
|---|---|---|
| Exercices | 20 | **59**, documentés, filtrables par matériel, avec variantes |
| Programmes | Semaine figée | **Moteur adaptatif** : s'adapte au matériel du jour, à la fatigue et à la santé |
| Santé | Posture seule | **Osgood-Schlatter**, chevilles, poignets, doigts, cou/nuque + posture, sourcés |
| Records (PR) | 1RM estimé | **3 niveaux** : force par exercice×matériel · qualités athlétiques · regroupement par muscle |
| Chronos | Repos + chrono | **Repos auto, chrono libre, chrono d'exécution (TUT), EMOM/Tabata/intervalles, minuteur d'étirement** |
| Athlétisme | Indices calculés | Section dédiée + **tests** (détente, sprints 10/20/40m, agilité 5-10-5, souplesse) |
| Mobilité / Méditation | — | **Routines guidées au minuteur** + module respiration (box, 4-7-8, cohérence cardiaque) |
| IA | Appel API externe (clé exposée, fuite de données) | **Coach local** : tous les calculs sur l'appareil, **0 donnée envoyée** |

---

## Usage & confidentialité

- **Toutes tes données restent sur ton appareil** (localStorage). Rien n'est envoyé sur Internet.
- Le repo GitHub reste **privé**.
- L'app est un **fichier `index.html` autonome** : ouvrable en local, ou déployable tel quel sur n'importe quel hébergement HTTPS (GitHub Pages public, Cloudflare Pages…) le jour où tu veux l'icône plein écran sur iPhone.
- Sauvegarde : **Profil → Exporter** (fichier JSON) ; range-le dans iCloud/Drive. **Importer (fusionner)** pour restaurer.

> Pour une installation plein écran + hors-ligne sur iPhone (icône sur l'écran d'accueil), il faut servir l'app via une URL HTTPS. Depuis un repo privé, sans créer de compte, l'option gratuite est GitHub Pages (qui nécessite un repo public), sinon Cloudflare/Netlify (qui nécessitent un compte). En l'état, l'app s'ouvre dans le navigateur et conserve tes données.

---

## Navigation

5 onglets : **Accueil · Programme · Entraîner · Stats · Plus**
- **Entraîner** regroupe : séance du jour, athlétisme & tests, mobilité, posture, prévention, méditation, chronos.
- **Plus** donne accès à : journal des séances, records, bibliothèque, outils, nutrition, méditation, prévention, posture, mobilité, athlétisme, profil/données.

---

## Programme adaptatif

Chaque séance salle est générée dynamiquement à partir de **templates** (force bas, force haut, puissance & athlé, full body, santé & mobilité) :

1. Tu choisis le **matériel disponible** du jour (salle / haltères-maison / poids du corps / terrain).
2. Le moteur sélectionne les exercices qui correspondent, ou leur **variante** adaptée au matériel.
3. Si l'Osgood-Schlatter est activé dans ton profil, les exercices à **fort impact genou** sont dépriorisés et accompagnés d'une note d'adaptation.
4. Un **échauffement spécifique** est proposé (dont un bloc genou dédié).
5. Le **coach local** donne un conseil en fonction de ta fatigue et de ton matériel.

---

## Santé & sources scientifiques

Le contenu santé s'appuie sur des références reconnues :

- **Osgood-Schlatter** — prise en charge conservatrice, renforcement du quadriceps + étirements quadriceps/ischios, **charge progressive guidée par la douleur** (acceptable ≤3/10). Sources : SOGOOD trial 2024 (NIH PMC11032598), protocole Mass General Brigham, Rathleff et al. 2020.
- **Posture (upper-crossed syndrome, Janda)** — renforcer fléchisseurs cervicaux profonds + rhomboïdes/trapèze moyen-inférieur + dentelé ; étirer pectoraux + trapèze supérieur/SCM. Les exercices correctifs améliorent fortement l'alignement (méta-analyses randomisées, NIH PMC10832142 2024 ; NASM).
- **Force → vitesse** — corrélation documentée entre force au squat et vitesse/accélération (Wisloff et al. 2004).

> Ces contenus sont informatifs et ne remplacent pas un avis médical. En cas de douleur persistante au genou (>3/10), réduis la charge et consulte.

---

## Chronos & minuteurs

- **Repos** (auto au check d'une série, +15s, bip de fin)
- **Chrono libre** avec tours
- **Chrono d'exécution de série** (time-under-tension)
- **Intervalles** : Tabata 20/10, EMOM, ou custom (effort/repos/tours)
- **Minuteur d'étirement/mobilité** : séquence de maintiens avec changement de position

---

## Records (PR) à 3 niveaux

1. **Force** par combinaison **exercice × matériel** (le squat barre ≠ goblet haltère), avec poids, reps et **1RM estimé** (Epley). Détection automatique après chaque séance + ajout manuel.
2. **Qualités athlétiques** : détente verticale/longueur, sprints 10/20/40m, agilité 5-10-5, souplesse (sit & reach).
3. **Vue par muscle** : tes records regroupés par groupe musculaire.

---

## Architecture technique

```
index.html        Fichier autonome généré (CSS + données + JS inline)
sw.js             Service worker (cache offline : app + Chart.js + polices)
manifest.json     Manifeste PWA
build.js          Assemble index.html + expose stripExports() (réutilisé par les tests)
src/
  shell.html      Structure HTML + emplacements CSS/JS
  app.css         Styles (thème sombre, focus clavier, reduced-motion)
data/
  exercise-db.js  59 exercices (muscles, cues, matériel, variantes, impact genou, sources)
  programs.js     Templates de séance, routines mobilité/posture/prévention, méditation
js/
  core.js         Storage (localStorage, snapshots, migration) + ProgramEngine + Coach + outils halté
  timers.js       Tous les chronos/minuteurs (+ réveil audio iOS)
  animations.js   Animations SVG (8 exercices clés) + AnimController
  ui.js           Nav, accueil, programme, bibliothèque, éditeur de semaine, helper a11y
  ui2.js          Séance, chronos, records, athlé, routines, méditation
  ui3.js          Stats, nutrition, profil, journal, outils, fiche exercice, init + SW
test/
  smoke.js        Test de non-régression (exécute toutes les pages + flux séance + outils)
```

### Développement

```bash
node build.js      # régénère index.html depuis les sources
node test/smoke.js # test de fumée (doit afficher ✅ SMOKE TEST PASSED)
```

Zéro framework · Zéro bundler · JavaScript vanilla · Chart.js (CDN, mis en cache offline) pour les graphiques.

---

*Données 100% locales · Aucun abonnement · Coach local (aucune donnée envoyée)*
