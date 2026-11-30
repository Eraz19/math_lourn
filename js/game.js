/* MathLourn — moteur de jeu commun à tous les concepts.
   Chaque concept fournit game.generate(difficulte ∈ [0,1]) qui renvoie une question :
   { prompt: html, render?(el), type: 'number' | 'choice', answer, tol?, check?(texte), choices?, explain: html } */
'use strict';

// Affiche l'énoncé et la zone de réponse dans card. onSubmit(ok, reponseDonnee) est appelé une seule fois.
// reveal : surligner la bonne réponse des QCM après coup (désactivé pendant l'évaluation).
ML.mountQuestion = (card, q, onSubmit, { reveal = true } = {}) => {
  let answered = false;
  card.append(ML.el('div', { class: 'game-prompt', html: q.prompt }));
  if (q.render) { const box = ML.el('div', { class: 'game-visual' }); card.append(box); q.render(box); }
  const answerBox = ML.el('div', { class: 'game-answer' + (q.type === 'choice' ? ' choices' : '') });
  card.append(answerBox);

  const submit = (ok, given, btn) => {
    if (answered) return;
    answered = true;
    if (q.type === 'choice') {
      [...answerBox.children].forEach((b, k) => {
        b.disabled = true;
        if (reveal && k === q.answer) b.classList.add('correct');
        else if (reveal && b === btn) b.classList.add('wrong');
      });
    }
    onSubmit(ok, given);
  };

  if (q.type === 'choice') {
    q.choices.forEach((c, k) => answerBox.append(
      ML.el('button', { class: 'btn choice', html: c, onclick: e => submit(k === q.answer, c, e.currentTarget) })));
  } else {
    const input = ML.el('input', { class: 'num-input', type: 'text', placeholder: q.placeholder || 'Ta réponse', autocomplete: 'off', spellcheck: 'false' });
    const go = ML.el('button', { class: 'btn primary' }, 'Valider');
    const check = () => {
      if (answered || !input.value.trim()) return;
      const v = input.value;
      const ok = q.check ? q.check(v) : Math.abs(ML.parseNum(v) - q.answer) <= (q.tol ?? 1e-6);
      input.disabled = true; go.disabled = true;
      if (reveal) input.classList.add(ok ? 'correct' : 'wrong');
      submit(ok, v);
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    go.onclick = check;
    answerBox.append(input, go);
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  return { submit };
};

ML.runGame = (root, concept) => {
  const G = concept.game, total = G.rounds || 10;
  let i, score, streak;

  const intro = () => {
    const best = ML.progress.peek(concept.id).best;
    root.innerHTML = '';
    root.append(ML.el('div', { class: 'card game-intro' },
      ML.el('div', { class: 'game-badge' }, '🎮'),
      ML.el('h2', {}, G.title),
      ML.el('p', { html: G.intro }),
      ML.el('ul', { class: 'game-facts' },
        ML.el('li', {}, `${total} questions, de plus en plus difficiles`),
        ML.el('li', {}, 'Réponses acceptées : 3/4, 0,75, 75 %, π/3, √2/2…'),
        ML.el('li', {}, best ? `Ton meilleur score : ${best} %` : 'Atteins 80 % pour maîtriser ce concept')),
      ML.el('button', { class: 'btn primary big', onclick: begin }, 'Commencer')));
  };

  const begin = () => { i = 0; score = 0; streak = 0; next(); };

  const next = () => {
    if (i >= total) return finish();
    ML.runGameCleanups();
    const q = G.generate(total > 1 ? i / (total - 1) : 0);
    root.innerHTML = '';

    const scoreEl = ML.el('span', {}, `Score ${score}`);
    const streakEl = ML.el('span', { class: 'streak' }, streak >= 2 ? `🔥 ${streak} d'affilée` : '');
    root.append(ML.el('div', { class: 'game-head' },
      ML.el('div', { class: 'game-progress' }, ML.el('div', { style: `width:${i / total * 100}%` })),
      ML.el('div', { class: 'game-meta' }, ML.el('span', {}, `Question ${i + 1} / ${total}`), streakEl, scoreEl)));

    const card = ML.el('div', { class: 'card game-card' });
    root.append(card);
    const fb = ML.el('div', { class: 'feedback' });
    ML.mountQuestion(card, q, ok => {
      if (ok) { score++; streak++; } else streak = 0;
      scoreEl.textContent = `Score ${score}`;
      streakEl.textContent = streak >= 2 ? `🔥 ${streak} d'affilée` : '';
      fb.className = 'feedback show ' + (ok ? 'ok' : 'ko');
      const title = ok ? ML.pick(['Bravo !', 'Exact !', 'Parfait !', 'Bien vu !', 'Excellent !']) : 'Pas tout à fait…';
      fb.innerHTML = `<div class="fb-title">${ok ? '✅' : '💡'} ${title}</div><div class="fb-text">${q.explain || ''}</div>`;
      const nb = ML.el('button', { class: 'btn primary', onclick: () => { i++; next(); } }, i + 1 < total ? 'Question suivante →' : 'Voir mon résultat');
      fb.append(ML.el('div', { class: 'fb-actions' }, nb));
      setTimeout(() => nb.focus(), 50);
    });
    card.append(fb);
  };

  const finish = () => {
    ML.runGameCleanups();
    const before = ML.progress.status(concept.id);
    ML.progress.recordGame(concept.id, score, total);
    const pct = Math.round(score / total * 100);
    const newlyMastered = before !== 'mastered' && ML.progress.status(concept.id) === 'mastered';
    const msg = pct === 100 ? 'Sans faute, impressionnant !' : pct >= 80 ? 'Concept maîtrisé !' : pct >= 50 ? 'Bien joué, encore un peu d\'entraînement.' : 'Relis la leçon et joue avec la visualisation, puis réessaie.';
    root.innerHTML = '';
    const card = ML.el('div', { class: 'card game-end' },
      ML.el('div', { class: 'big-score' }, `${score} / ${total}`),
      ML.el('div', { class: 'score-ring', style: `--p:${pct}` }, ML.el('span', {}, `${pct} %`)),
      ML.el('p', { class: 'end-msg' }, msg));
    if (newlyMastered) {
      const unlocked = ML.dependents(concept.id).filter(d => d.prereqs.every(p => ML.progress.status(p.id) !== 'new'));
      card.append(ML.el('div', { class: 'unlock', html: `🏆 <b>${concept.title}</b> est maîtrisé !` +
        (unlocked.length ? `<br>Tu es prêt·e pour : ${unlocked.map(u => `<a href="#/c/${u.id}">${u.icon} ${u.title}</a>`).join(', ')}` : '') }));
    }
    card.append(ML.el('div', { class: 'btn-row center' },
      ML.el('button', { class: 'btn primary', onclick: begin }, '↻ Rejouer'),
      ML.el('a', { class: 'btn', href: '#/' }, 'Carte des concepts')));
    root.append(card);
    ML.updateStats && ML.updateStats();
    ML.onGameEnd && ML.onGameEnd();
  };

  intro();
};

// Les visuels des questions créent des canvas : on les nettoie à chaque question
ML.gameCleanups = [];
ML.runGameCleanups = () => {
  const saved = ML.cleanups;
  ML.cleanups = ML.gameCleanups;
  ML.runCleanups();
  ML.cleanups = saved;
};
// Crée un repère pour l'illustration d'une question (nettoyé à la question suivante)
ML.gamePlot = (box, view, draw, height = 260) => {
  const saved = ML.cleanups;
  ML.cleanups = ML.gameCleanups;
  const p = new ML.Plot(ML.vizCanvas(box, height), view, draw);
  ML.cleanups = saved;
  return p;
};
