/* MathLourn — évaluation de départ : repère les concepts déjà maîtrisés pour savoir où commencer.
   Règle : un concept n'est validé qu'avec un sans-faute sur des questions de difficulté croissante. */
'use strict';

(() => {
  const DIFFS = [0.2, 0.5, 0.75, 1];
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const LABEL = {
    passed: ['✅', 'Validé', 'st-mastered'],
    known: ['🏆', 'Déjà maîtrisé', 'st-mastered'],
    failed: ['📖', 'À apprendre', 'st-started'],
    skipped: ['🔒', 'Non testé', 'st-new'],
    untested: ['⏸', 'Non testé', 'st-new'],
  };

  ML.renderPlacement = root => {
    const order = ML.ordered();
    let results, idx, qi, prompts;

    const intro = () => {
      const last = ML.lastPlacement();
      root.innerHTML = `<div class="page placement">
        <div class="card place-intro">
          <div class="game-badge">🧭</div>
          <h1>Évaluation de départ</h1>
          <p class="lead">Quelques exercices pour repérer les concepts que tu maîtrises déjà, et commencer ton apprentissage au bon endroit.</p>
          <ul class="place-rules">
            <li>🎯 <b>${DIFFS.length} questions par concept</b>, de plus en plus difficiles, dans l'ordre de la carte.</li>
            <li>✅ Un concept n'est validé que si <b>toutes les réponses sont justes</b>. À la première erreur, on passe au concept suivant.</li>
            <li>🔒 Si un prérequis n'est pas validé, les concepts qui en dépendent ne sont pas testés : il faut d'abord consolider la base.</li>
            <li>🤷 Ne devine pas : utilise <b>« Je ne sais pas »</b>. Un concept validé par chance te ferait sauter une leçon utile.</li>
            <li>📝 Pas de correction pendant l'évaluation : tes erreurs sont expliquées à la fin.</li>
          </ul>
          <p class="muted small">Les concepts déjà maîtrisés grâce aux jeux ne sont pas re-testés, et l'évaluation n'efface rien : elle ne fait qu'ajouter des concepts validés. Durée : de 5 à 30 minutes selon ton niveau.</p>
          ${last ? `<p class="muted small">Dernière évaluation : ${new Date(last.date).toLocaleDateString('fr-FR')} · ${last.passed} concept(s) validé(s).</p>` : ''}
          <button class="btn primary big" id="placeGo">Commencer l'évaluation</button>
        </div></div>`;
      root.querySelector('#placeGo').onclick = begin;
    };

    const begin = () => { results = {}; idx = -1; nextConcept(); };

    // Un prérequis compte s'il vient d'être validé ou s'il était déjà maîtrisé
    const isOk = id => results[id] ? ['passed', 'known'].includes(results[id].status) : ML.progress.status(id) === 'mastered';

    const nextConcept = () => {
      while (++idx < order.length) {
        const c = order[idx];
        if (ML.progress.status(c.id) === 'mastered') { results[c.id] = { status: 'known' }; continue; }
        const missing = c.prereqs.filter(p => !isOk(p.id));
        if (missing.length) { results[c.id] = { status: 'skipped', missing: missing.map(p => p.id) }; continue; }
        results[c.id] = { status: 'testing', correct: 0 };
        qi = 0; prompts = new Set();
        return ask();
      }
      finish();
    };

    const ask = () => {
      ML.runGameCleanups();
      const c = order[idx];
      let q, tries = 0;
      do q = c.game.generate(DIFFS[qi]); while (prompts.has(q.prompt) && ++tries < 10);
      prompts.add(q.prompt);

      const done = order.filter(o => results[o.id] && results[o.id].status !== 'testing').length;
      root.innerHTML = '';
      const page = ML.el('div', { class: 'page placement' });
      page.append(ML.el('div', { class: 'game-head' },
        ML.el('div', { class: 'game-progress' }, ML.el('div', { style: `width:${done / order.length * 100}%` })),
        ML.el('div', { class: 'game-meta' },
          ML.el('span', {}, `Concept ${idx + 1} / ${order.length}`),
          ML.el('span', { class: 'dots', title: 'Questions réussies sur ce concept', html: DIFFS.map((_, k) => `<i class="${k < qi ? 'on' : k === qi ? 'cur' : ''}"></i>`).join('') }))));
      const card = ML.el('div', { class: 'card game-card' });
      card.append(ML.el('div', { class: 'place-concept' },
        ML.el('span', { class: 'side-icon' }, c.icon),
        ML.el('div', {}, ML.el('div', { class: 'eyebrow' }, c.category), ML.el('h3', {}, c.title)),
        ML.el('span', { class: 'muted small' }, `Question ${qi + 1} / ${DIFFS.length}`)));
      page.append(card);
      root.append(page);

      const api = ML.mountQuestion(card, q, (good, given) => {
        const r = results[c.id];
        if (good) {
          r.correct++;
          if (++qi >= DIFFS.length) { r.status = 'passed'; nextConcept(); } else ask();
          return;
        }
        r.status = 'failed';
        r.mistake = { prompt: q.prompt, explain: q.explain, visual: !!q.render,
          given: given == null ? null : q.type === 'choice' ? given : esc(given) };
        nextConcept();
      }, { reveal: false });
      card.append(ML.el('div', { class: 'btn-row place-actions' },
        ML.el('button', { class: 'btn small', onclick: () => api.submit(false, null) }, '🤷 Je ne sais pas'),
        ML.el('button', { class: 'btn small ghost', onclick: () => { if (confirm('Arrêter l\'évaluation ? Les concepts déjà validés seront conservés.')) finish(); } }, '⏹ Arrêter ici')));
    };

    const finish = () => {
      ML.runGameCleanups();
      const st = c => { const s = results[c.id] && results[c.id].status; return !s || s === 'testing' ? 'untested' : s; };
      const passed = order.filter(c => st(c) === 'passed');
      passed.forEach(c => ML.progress.markPlaced(c.id));
      try { localStorage.setItem(ML.placementKey, JSON.stringify({ date: Date.now(), passed: passed.length })); } catch { /* stockage indisponible */ }
      ML.updateStats();

      const count = s => order.filter(c => st(c) === s).length;
      const sugg = ML.byId[ML.progress.suggested()];
      const rows = order.map(c => {
        const s = st(c), r = results[c.id] || {}, [ic, lab, cls] = LABEL[s];
        const detail = {
          passed: `${DIFFS.length}/${DIFFS.length} sans faute`,
          known: 'Maîtrisé avant l\'évaluation',
          failed: `${r.correct}/${DIFFS.length} avant la première erreur`,
          skipped: `Prérequis à apprendre d'abord : ${(r.missing || []).map(id => ML.byId[id].title).join(', ')}`,
          untested: 'Évaluation arrêtée avant ce concept',
        }[s];
        return `<a class="place-row" href="#/c/${c.id}"><span class="pr-ic">${ic}</span>
          <span class="pr-t"><b>${c.icon} ${c.title}</b><span class="muted small">${detail}</span></span>
          <span class="pill ${cls}">${lab}</span></a>`;
      }).join('');
      const mistakes = order.filter(c => results[c.id] && results[c.id].mistake);

      root.innerHTML = `<div class="page placement">
        <div class="card place-summary">
          <div class="game-badge">🧭</div>
          <h1>Résultats de l'évaluation</h1>
          <div class="place-stats">
            <div><b class="c3">${passed.length}</b><span>validé${passed.length > 1 ? 's' : ''} aujourd'hui</span></div>
            <div><b>${count('known')}</b><span>déjà maîtrisé${count('known') > 1 ? 's' : ''}</span></div>
            <div><b class="c2">${count('failed')}</b><span>à apprendre</span></div>
            <div><b class="muted">${count('skipped') + count('untested')}</b><span>non testé${count('skipped') + count('untested') > 1 ? 's' : ''}</span></div>
          </div>
          ${sugg ? `<a class="card sugg-card place-start" href="#/c/${sugg.id}">
              <div class="eyebrow">★ Commence ton apprentissage ici</div>
              <div class="sugg-title"><span>${sugg.icon}</span> ${sugg.title}</div>
              <p>${sugg.summary}</p><span class="btn primary small">Ouvrir la leçon →</span></a>`
            : '<p class="end-msg">🏆 Tous les concepts sont maîtrisés, bravo !</p>'}
        </div>
        <h2 class="path-col">Concept par concept</h2>
        <div class="place-list">${rows}</div>
        ${mistakes.length ? `<h2 class="path-col">Tes erreurs, expliquées</h2>
          <div class="place-mistakes">${mistakes.map(c => { const m = results[c.id].mistake; return `
            <div class="card mistake">
              <div class="eyebrow">${c.icon} ${c.title}</div>
              <div class="game-prompt">${m.prompt}</div>
              ${m.visual ? '<p class="muted small">(La question comportait une illustration.)</p>' : ''}
              <p><b>Ta réponse :</b> ${m.given == null ? '<i>Je ne sais pas</i>' : m.given}</p>
              <div class="feedback show ko"><div class="fb-text">${m.explain || ''}</div></div>
              <a class="btn small" href="#/c/${c.id}">📖 Apprendre ce concept</a>
            </div>`; }).join('')}</div>` : ''}
        <div class="btn-row center"><a class="btn primary" href="#/">Voir ma carte</a><button class="btn" id="placeAgain">↻ Refaire l'évaluation</button></div>
      </div>`;
      root.querySelector('#placeAgain').onclick = intro;
      window.scrollTo(0, 0);
    };

    intro();
  };
})();
