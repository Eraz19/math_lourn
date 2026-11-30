# ∑ MathLourn

**Apprendre les maths concept par concept**, avec une leçon, une visualisation interactive et un jeu pour chaque notion.

MathLourn est une application web en français qui couvre les mathématiques du collège à la fin du lycée, à travers 14 concepts allant des fractions aux intégrales. Les concepts sont reliés entre eux par une **carte de prérequis** : on voit sur quoi chaque notion s'appuie et ce qu'elle permet de comprendre ensuite.

- 🗺️ **Carte interactive** des concepts et de leurs liens
- 📖 **Leçons** illustrées par des visualisations qu'on manipule (curseurs, points déplaçables, animations)
- 🎮 **Jeux** de 10 questions générées aléatoirement, de difficulté croissante, avec correction expliquée
- 🧭 **Évaluation de départ** pour valider les chapitres déjà connus et savoir où commencer
- 🧪 **Bac à sable** : outils de visualisation libres, sans score
- 💾 Progression enregistrée **dans le navigateur**, sans compte ni serveur

> **Zéro dépendance** : HTML, CSS et JavaScript natifs. Pas de framework, pas de build, pas de `npm install`.

![Carte des concepts](docs/screenshots/01-carte.png)

---

## Sommaire

- [Installation et lancement](#installation-et-lancement)
- [Utilisation de l'application](#utilisation-de-lapplication)
  - [La carte des concepts](#1-la-carte-des-concepts)
  - [La page d'un concept](#2-la-page-dun-concept)
  - [Le parcours](#3-le-parcours)
  - [L'évaluation de départ](#4-lévaluation-de-départ)
  - [Le bac à sable](#5-le-bac-à-sable)
  - [Progression et réponses acceptées](#6-progression-et-réponses-acceptées)
- [Les concepts couverts](#les-concepts-couverts)
- [Structure du code](#structure-du-code)
- [Architecture](#architecture)
- [Ajouter du contenu](#ajouter-du-contenu)
- [Tests](#tests)

---

## Installation et lancement

Aucune installation n'est nécessaire : il suffit d'un navigateur récent (Chrome, Firefox, Edge, Safari).

### Option 1 : ouvrir directement le fichier

```bash
git clone <url-du-repo> math_lourn
cd math_lourn
```

Puis ouvrir `index.html` dans le navigateur (double-clic, ou `xdg-open index.html` sous Linux, `open index.html` sous macOS).

### Option 2 : via un petit serveur local (recommandé)

Certains navigateurs limitent le `localStorage` pour les pages `file://`. Un serveur local évite ce problème :

```bash
cd math_lourn
python3 -m http.server 8000
```

Puis aller sur <http://localhost:8000>.

N'importe quel serveur statique convient (`npx serve`, l'extension *Live Server* de VS Code, etc.). Le site peut aussi être déployé tel quel sur GitHub Pages, Netlify ou tout hébergement de fichiers statiques.

---

## Utilisation de l'application

La barre du haut donne accès aux quatre sections (**Carte**, **Parcours**, **Évaluation**, **Bac à sable**) et affiche à droite les compteurs globaux : 📖 leçons lues et 🏆 concepts maîtrisés.

### 1. La carte des concepts

C'est la page d'accueil (capture ci-dessus).

- Les concepts sont rangés en **6 colonnes**, du plus fondamental au plus avancé : *Fondations → Algèbre & hasard → Fonctions & géométrie → Grandes familles → Analyse & structures → Sommet*.
- Chaque **flèche** signifie « s'appuie sur ». Survoler une case met en évidence ses prérequis et les concepts qu'elle débloque.
- La **couleur** d'une case indique son statut (à découvrir, en cours, maîtrisé), la petite barre montre le meilleur score au jeu, et l'étoile **★ conseillé** signale la prochaine étape recommandée.
- **Cliquer** sur une case ouvre le panneau latéral : résumé, prérequis (avec l'explication du lien), concepts débloqués, et boutons *Apprendre* / *Jouer*.

### 2. La page d'un concept

Chaque concept a trois onglets.

**📖 Apprendre** : la leçon à gauche, la visualisation interactive à droite. Les boutons `▶` dans le texte placent la visualisation dans une configuration précise (par exemple « ▶ 30° » en trigonométrie). Un bandeau prévient si un prérequis n'a pas encore été vu. Le bouton en bas de la leçon la marque comme lue.

![Leçon et visualisation interactive](docs/screenshots/02-lecon.png)

**🎮 Pratiquer** : un jeu de 10 questions générées aléatoirement, de plus en plus difficiles (QCM ou réponse numérique). Chaque réponse est suivie d'une correction détaillée. Un score de **80 % ou plus** rend le concept *maîtrisé*.

| Question | Correction après une erreur |
|---|---|
| ![Question de jeu](docs/screenshots/03-jeu.png) | ![Correction expliquée](docs/screenshots/04-jeu-correction.png) |

**🔗 Connexions** : les concepts sur lesquels celui-ci s'appuie, ceux qu'il ouvre (avec à chaque fois *pourquoi*), une « vue d'ensemble » (histoire, applications) et les outils du bac à sable associés.

![Onglet Connexions](docs/screenshots/05-connexions.png)

Les boutons en bas de page permettent de passer au concept précédent ou suivant.

### 3. Le parcours

La liste de tous les concepts, colonne par colonne, avec statut, barre de score et état de la leçon. Le bouton **Réinitialiser ma progression** en bas de page efface tout.

![Parcours](docs/screenshots/06-parcours.png)

### 4. L'évaluation de départ

Pour ne pas refaire ce qu'on sait déjà :

- **4 questions par concept**, de difficulté croissante, dans l'ordre de la carte ;
- un concept n'est validé qu'avec un **sans-faute** ; à la première erreur, on passe au suivant ;
- si un prérequis n'est pas validé, les concepts qui en dépendent **ne sont pas testés** ;
- le bouton **« Je ne sais pas »** évite de valider un concept par chance ;
- aucune correction pendant l'évaluation : les erreurs sont **expliquées à la fin**.

L'évaluation n'efface rien, elle ne fait qu'ajouter des concepts validés. Les concepts déjà maîtrisés via les jeux ne sont pas re-testés.

| Règles | Résultats |
|---|---|
| ![Évaluation de départ](docs/screenshots/07-evaluation.png) | ![Résultats de l'évaluation](docs/screenshots/08-evaluation-resultats.png) |

### 5. Le bac à sable

Des outils de visualisation libres, sans exercices ni score. Chaque outil affiche ses explications à la demande et renvoie vers les concepts liés.

![Bac à sable](docs/screenshots/09-bac-a-sable.png)

Outil disponible pour l'instant : **🔄 Rotation d'un vecteur**. On fait tourner un vecteur sur un cercle et on suit en direct ses coordonnées, l'angle, cos θ, sin θ et le calcul pas à pas de la formule de rotation.

![Outil Rotation d'un vecteur](docs/screenshots/10-outil-rotation.png)

### 6. Progression et réponses acceptées

**Statuts d'un concept :**

| Statut | Condition |
|---|---|
| À découvrir | ni leçon lue, ni partie jouée |
| En cours | leçon lue ou au moins une partie jouée |
| Maîtrisé | meilleur score ≥ 80 %, ou validé par l'évaluation de départ |

La **prochaine étape conseillée** est le premier concept non maîtrisé dont tous les prérequis ont au moins été commencés (en priorité un concept déjà « en cours »).

**Formats de réponse acceptés** pour les questions numériques : `3/4`, `0,75`, `0.75`, `75%`, `-2`, `π/3`, `2pi`, `√2/2`, `sqrt(2)/2`…

**Stockage :** tout est enregistré dans le `localStorage` du navigateur (clés `mathlourn.progress.v1` et `mathlourn.placement.v1`). La progression est donc propre à chaque navigateur et à chaque appareil.

---

## Les concepts couverts

| | Concept | Catégorie | S'appuie sur | Jeu |
|---|---|---|---|---|
| 🍕 | Fractions & proportions | Nombres | — | Le duel des fractions |
| ⚡ | Puissances & racines | Nombres | — | La tour des puissances |
| ⚖️ | Équations & algèbre | Algèbre | Fractions | Chasseur d'inconnues |
| 🎲 | Probabilités | Hasard | Fractions | Le casino des probabilités |
| ➡️ | Vecteurs | Géométrie | Équations, Puissances | Navigation vectorielle |
| 📈 | Fonctions & droites | Fonctions | Équations | Détective des droites |
| 🔲 | Matrices & transformations | Algèbre linéaire | Vecteurs, Équations | L'atelier des transformations |
| 🌀 | Trigonométrie | Fonctions | Fonctions, Vecteurs | Le manège trigonométrique |
| 🏹 | Polynômes du 2nd degré | Fonctions | Fonctions, Puissances | Le tir parabolique |
| 🚀 | Exponentielle & logarithme | Fonctions | Fonctions, Puissances | Fusée exponentielle |
| 🔢 | Suites & limites | Analyse | Fonctions, Puissances | Le code des suites |
| 🌌 | Nombres complexes | Nombres | Polynômes, Vecteurs, Trigonométrie | Voyage dans le plan complexe |
| 🎢 | Dérivées | Analyse | Fonctions, Suites | Les montagnes russes |
| 🏔️ | Intégrales | Analyse | Dérivées, Suites | L'arpenteur des courbes |

Graphe des prérequis (une flèche A → B signifie « B s'appuie sur A ») :

```mermaid
flowchart LR
  fractions[🍕 Fractions] --> equations[⚖️ Équations]
  fractions --> probas[🎲 Probabilités]
  equations --> fonctions[📈 Fonctions]
  equations --> vecteurs[➡️ Vecteurs]
  puissances[⚡ Puissances] --> vecteurs
  vecteurs --> matrices[🔲 Matrices]
  equations --> matrices
  fonctions --> trigo[🌀 Trigonométrie]
  vecteurs --> trigo
  fonctions --> quadratique[🏹 2nd degré]
  puissances --> quadratique
  fonctions --> explog[🚀 Exp & log]
  puissances --> explog
  fonctions --> suites[🔢 Suites]
  puissances --> suites
  quadratique --> complexes[🌌 Complexes]
  vecteurs --> complexes
  trigo --> complexes
  fonctions --> derivees[🎢 Dérivées]
  suites --> derivees
  derivees --> integrales[🏔️ Intégrales]
  suites --> integrales
```

---

## Structure du code

```
math_lourn/
├── index.html              # Point d'entrée : barre de navigation + chargement des scripts
├── _test.html              # Page de tests automatiques (à ouvrir dans le navigateur)
├── css/
│   └── style.css           # Tout le style : thème (variables CSS), carte, leçons, jeux…
├── js/
│   ├── core.js             # Noyau : objet global ML, utilitaires, rendu math, canvas, progression
│   ├── game.js             # Moteur de jeu commun (questions, score, série, correction)
│   ├── map.js              # Carte SVG des concepts et de leurs liens
│   ├── placement.js        # Évaluation de départ
│   ├── sandbox.js          # Bac à sable : registre et pages des outils
│   ├── app.js              # Routeur (#/…) et pages : accueil, parcours, concept
│   ├── concepts/           # Un fichier par concept (leçon + visualisation + jeu)
│   │   ├── fractions.js    ├── puissances.js   ├── equations.js
│   │   ├── probas.js       ├── vecteurs.js     ├── fonctions.js
│   │   ├── matrices.js     ├── trigo.js        ├── quadratique.js
│   │   ├── explog.js       ├── suites.js       ├── complexes.js
│   │   ├── derivees.js     └── integrales.js
│   └── tools/
│       └── rotation.js     # Outil « Rotation d'un vecteur » du bac à sable
└── docs/
    └── screenshots/        # Captures d'écran utilisées dans ce README
```

### Rôle de chaque module

| Fichier | Contenu principal |
|---|---|
| [js/core.js](js/core.js) | `ML.register` (registre des concepts), nombres (`rand`, `gcd`, `fmt` au format français, `parseNum` pour lire les réponses), écriture mathématique en HTML (`frac`, `poly`, `mat`, `vec`, `cx`, `piFrac`), helpers DOM (`el`, `slider`, `toggle`, `segmented`, `btnRow`), animations (`loop`, `tween`), classes canvas `ML.Canvas2D` et `ML.Plot` (repère, courbes, flèches, points déplaçables), et `ML.progress` (statuts, prochaine étape, sauvegarde). |
| [js/game.js](js/game.js) | `ML.mountQuestion` (affiche un énoncé et sa zone de réponse) et `ML.runGame` (déroulé d'une partie : intro, 10 questions, feedback, écran de fin, déblocages). |
| [js/map.js](js/map.js) | `ML.renderMap` : génère la carte en SVG à partir des positions `pos` et des `prereqs`, gère le survol et la sélection. |
| [js/placement.js](js/placement.js) | `ML.renderPlacement` : l'évaluation de départ (règles, déroulé, résultats, erreurs expliquées). |
| [js/sandbox.js](js/sandbox.js) | `ML.registerTool`, `ML.renderSandbox`, `ML.renderTool`. |
| [js/app.js](js/app.js) | Routeur par hash et rendu des pages accueil, parcours et concept. |

---

## Architecture

- **Application à page unique sans build.** `index.html` charge les scripts dans l'ordre avec de simples balises `<script>` : d'abord le noyau (`core.js`, `game.js`), puis les concepts, puis la carte, l'évaluation, le bac à sable et ses outils, et enfin `app.js` qui démarre le routeur.
- **Un objet global `ML`** (`window.ML`) sert d'espace de noms. Chaque fichier de concept appelle `ML.register({...})` et chaque outil `ML.registerTool({...})`. Ajouter un concept revient donc à créer un fichier et à l'inclure dans `index.html`.
- **Routage par hash** :

  | URL | Page |
  |---|---|
  | `#/` | Carte (accueil) |
  | `#/parcours` | Parcours |
  | `#/evaluation` | Évaluation de départ |
  | `#/sandbox` | Liste des outils |
  | `#/sandbox/<id>` | Un outil (ex. `#/sandbox/rotation`) |
  | `#/c/<id>` | Leçon d'un concept (ex. `#/c/trigo`) |
  | `#/c/<id>/play` | Jeu d'un concept |
  | `#/c/<id>/links` | Connexions d'un concept |

- **Nettoyage automatique.** Les animations (`ML.loop`) et les observateurs de redimensionnement s'enregistrent via `ML.onCleanup` ; tout est arrêté à chaque changement de page. Les illustrations des questions de jeu ont leur propre pile (`ML.gamePlot`, `ML.runGameCleanups`), vidée à chaque question.
- **Visualisations en Canvas 2D** via `ML.Plot`, qui convertit les coordonnées mathématiques en pixels, gère le HiDPI et le redimensionnement, et fournit des points déplaçables à la souris ou au doigt.
- **Thème** défini par des variables CSS (`--c1`… `--c5`, `--text`, `--grid`…), relues par les canvas via `ML.palette()`.

---

## Ajouter du contenu

### Ajouter un concept

1. Créer `js/concepts/mon-concept.js` :

```js
'use strict';
(() => {
const { frac: F, rand, pick } = ML;

ML.register({
  id: 'mon-concept',            // identifiant unique, utilisé dans les URL
  icon: '🧩',
  title: 'Mon concept',
  category: 'Analyse',
  pos: [3, 5],                  // [colonne 0-5, ligne] sur la carte
  summary: 'Une phrase de résumé.',
  prereqs: [                    // concepts dont celui-ci dépend, avec la raison
    { id: 'fonctions', why: 'Explique en une phrase pourquoi ce prérequis est utile.' },
  ],
  vizHint: 'Conseil affiché sous la visualisation.',
  theory: `
    <h2>Titre</h2>
    <p>Texte de la leçon… <button data-preset="exemple">Voir</button></p>`,
  bigPicture: `<p>Histoire, applications… (onglet Connexions)</p>`,

  // Visualisation : dessine dans root, renvoie éventuellement { preset(nom) }
  // pour réagir aux boutons data-preset de la leçon.
  viz(root) {
    const plot = new ML.Plot(ML.vizCanvas(root), { xmin: -5, xmax: 5, ymin: -3, ymax: 3 }, p => {
      p.grid();
      p.fn(x => Math.sin(x));
    });
    return { preset(name) { /* … */ plot.draw(); } };
  },

  game: {
    title: 'Nom du jeu',
    intro: 'Ce que le joueur va faire.',
    // rounds: 10,                // nombre de questions (10 par défaut)
    // d ∈ [0, 1] : difficulté, de 0 (1re question) à 1 (dernière)
    generate(d) {
      const a = rand(1, 5 + Math.round(d * 10));
      return {
        type: 'number',           // ou 'choice' avec choices: [...] et answer: index
        prompt: `Combien vaut ${a} × 2 ?`,
        answer: a * 2,
        // tol: 0.01,             // tolérance optionnelle
        // check: txt => …,       // validation personnalisée optionnelle
        // render: box => …,      // illustration optionnelle (utiliser ML.gamePlot)
        explain: `${a} × 2 = ${a * 2}.`,
      };
    },
  },
});
})();
```

2. Ajouter `<script src="js/concepts/mon-concept.js"></script>` dans [index.html](index.html) (et dans [_test.html](_test.html)), **après** `game.js` et **avant** `map.js`.

La carte, le parcours, l'évaluation, les statistiques et les liens « s'appuie sur / ouvre la voie à » se mettent à jour automatiquement.

### Ajouter un outil au bac à sable

Créer `js/tools/mon-outil.js` et l'inclure après `sandbox.js` :

```js
ML.registerTool({
  id: 'mon-outil', icon: '🧪', title: 'Mon outil',
  summary: 'Ce que permet l\'outil.',
  related: ['trigo', 'vecteurs'],     // concepts liés (affichés en tags et dans leurs onglets Connexions)
  explain: `<h2>Explications</h2><p>… <button data-preset="cas1">▶ Cas 1</button></p>`,
  mount(root) {
    // construire l'outil dans root
    return { preset(name) { /* … */ } };
  },
});
```

---

## Tests

Le fichier [_test.html](_test.html) contient une suite de tests de bout en bout qui s'exécute dans le navigateur. Avec le serveur local lancé, ouvrir <http://localhost:8000/_test.html>. À la fin, le titre de l'onglet devient `DONE` et un rapport s'affiche en bas de page, entre `RESULT` et `END`.

La suite vérifie notamment :

- `ML.parseNum` sur différents formats de réponse ;
- la validité de tous les prérequis déclarés ;
- **400 questions générées par concept**, sur toute la plage de difficulté (pas de `undefined`/`NaN`, choix de QCM distincts, bonne réponse acceptée une fois formatée « à la française ») ;
- l'affichage de chaque page de concept, de ses boutons `▶` et d'une partie complète ;
- la carte, le parcours et chaque outil du bac à sable ;
- l'évaluation de départ (tout faux, puis tout juste).

La progression réelle enregistrée dans le navigateur est sauvegardée avant les tests puis restaurée.

Un rapport sans erreur liste seulement les compteurs (`concepts: 14`, `map nodes: 14, edges: …`, `placement pass-all: mastered=14/14`…). Toute autre ligne signale un problème.
