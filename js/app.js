/* MathLourn — navigation et pages */
'use strict';

(() => {
  const app = document.getElementById('app');
  const STATUS = { new: 'À découvrir', started: 'En cours', mastered: 'Maîtrisé' };

  ML.updateStats = () => {
    const n = ML.concepts.length;
    const mastered = ML.concepts.filter(c => ML.progress.status(c.id) === 'mastered').length;
    const read = ML.concepts.filter(c => ML.progress.peek(c.id).read).length;
    document.getElementById('globalStats').innerHTML =
      `<span title="Leçons lues">📖 ${read}/${n}</span><span title="Concepts maîtrisés (≥ 80 % au jeu)">🏆 ${mastered}/${n}</span>`;
  };

  const chip = (c, why) => `<a class="chip st-${ML.progress.status(c.id)}" href="#/c/${c.id}"><span>${c.icon}</span>${c.title}</a>${why ? `<p class="why">${why}</p>` : ''}`;

  /* ---------- Accueil : carte ---------- */
  function renderHome() {
    const sugg = ML.byId[ML.progress.suggested()];
    const placement = ML.lastPlacement();
    app.innerHTML = `
      <section class="hero">
        <div>
          <h1>Comprendre les maths, <span class="grad">concept par concept</span></h1>
          <p class="lead">Chaque case est un concept : une <b>leçon</b> avec une <b>visualisation interactive</b> pour voir les idées bouger, et un <b>jeu</b> pour les appliquer.
          Les flèches montrent sur quoi chaque concept s'appuie : survole une case pour voir ses connexions.</p>
          ${placement ? `<p class="muted small">🧭 Évaluation de départ faite le ${new Date(placement.date).toLocaleDateString('fr-FR')}. <a href="#/evaluation">La refaire</a></p>`
          : `<div class="place-cta"><a class="btn primary" href="#/evaluation">🧭 Faire l'évaluation de départ</a>
              <span class="muted small">Tu connais déjà certains chapitres ? Valide-les en quelques exercices pour savoir où commencer.</span></div>`}
        </div>
        ${sugg ? `<a class="card sugg-card" href="#/c/${sugg.id}">
          <div class="eyebrow">★ Prochaine étape conseillée</div>
          <div class="sugg-title"><span>${sugg.icon}</span> ${sugg.title}</div>
          <p>${sugg.summary}</p><span class="btn primary small">Commencer →</span></a>`
        : `<div class="card sugg-card"><div class="sugg-title">🏆 Tout est maîtrisé !</div><p>Rejoue les jeux pour garder la main.</p></div>`}
      </section>
      <div class="map-layout">
        <div class="card map-wrap"><div class="map-scroll" id="map"></div>
          <div class="legend">
            <span><i class="dot st-new"></i>À découvrir</span><span><i class="dot st-started"></i>En cours</span>
            <span><i class="dot st-mastered"></i>Maîtrisé</span><span>→ « s'appuie sur »</span>
          </div>
        </div>
        <aside class="card map-side" id="side"></aside>
      </div>`;
    const side = document.getElementById('side');
    const showSide = id => {
      const c = ML.byId[id];
      if (!c) {
        side.innerHTML = `<h3>Comment ça marche ?</h3>
          <ol class="howto"><li><b>Choisis un concept</b> sur la carte (commence à gauche).</li>
          <li><b>Apprends</b> la théorie en manipulant la visualisation à côté.</li>
          <li><b>Pratique</b> avec le jeu : 80 % pour maîtriser le concept.</li>
          <li><b>Explore les connexions</b> : chaque idée en éclaire d'autres.</li></ol>
          <p class="muted">Ta progression est enregistrée dans ce navigateur.</p>`;
        return;
      }
      const p = ML.progress.peek(c.id), st = ML.progress.status(c.id);
      const deps = ML.dependents(c.id);
      side.innerHTML = `
        <div class="side-head"><span class="side-icon">${c.icon}</span><div><div class="eyebrow">${c.category}</div><h3>${c.title}</h3></div></div>
        <span class="pill st-${st}">${STATUS[st]}</span>
        <p>${c.summary}</p>
        <div class="side-stats"><span>${p.read ? '✅' : '⬜'} Leçon</span><span>🎯 Meilleur score : ${p.best} %</span>${p.placed ? '<span>🧭 Validé par l\'évaluation</span>' : ''}</div>
        ${c.prereqs.length ? `<h4>S'appuie sur</h4><div class="chips">${c.prereqs.map(q => chip(ML.byId[q.id], q.why)).join('')}</div>` : '<h4>Point de départ</h4><p class="muted">Aucun prérequis : idéal pour commencer.</p>'}
        ${deps.length ? `<h4>Ouvre la voie à</h4><div class="chips">${deps.map(d => chip(d)).join('')}</div>` : ''}
        <div class="btn-row"><a class="btn primary" href="#/c/${c.id}">📖 Apprendre</a><a class="btn" href="#/c/${c.id}/play">🎮 Jouer</a></div>`;
    };
    ML.renderMap(document.getElementById('map'), showSide);
    showSide(null);
  }

  /* ---------- Parcours : liste ---------- */
  function renderPath() {
    const cols = {};
    for (const c of ML.ordered()) (cols[c.pos[0]] = cols[c.pos[0]] || []).push(c);
    app.innerHTML = `<div class="page">
      <h1>Parcours</h1>
      <p class="lead">Tous les concepts, du plus fondamental au plus avancé. Pas besoin de suivre l'ordre strictement : la carte indique les prérequis utiles.</p>
      ${Object.entries(cols).map(([k, list]) => `
        <h2 class="path-col">${+k + 1}. ${ML.COLUMNS[k]}</h2>
        <div class="path-grid">${list.map(c => {
          const st = ML.progress.status(c.id), p = ML.progress.peek(c.id);
          return `<a class="card path-card st-${st}" href="#/c/${c.id}">
            <div class="path-top"><span class="side-icon">${c.icon}</span><span class="pill st-${st}">${STATUS[st]}</span></div>
            <h3>${c.title}</h3><p>${c.summary}</p>
            <div class="meter"><div style="width:${p.best}%"></div></div>
            <div class="muted small">${p.read ? 'Leçon lue · ' : ''}Meilleur score ${p.best} %</div></a>`;
        }).join('')}</div>`).join('')}
      <div class="reset-zone"><button class="btn danger small" id="reset">Réinitialiser ma progression</button></div>
    </div>`;
    document.getElementById('reset').onclick = () => {
      if (confirm('Effacer toute ta progression ?')) { ML.progress.reset(); route(); }
    };
  }

  /* ---------- Page d'un concept ---------- */
  function renderConcept(c, tab) {
    const order = ML.ordered(), idx = order.indexOf(c);
    const prev = order[idx - 1], next = order[idx + 1];
    const deps = ML.dependents(c.id);
    const missing = c.prereqs.filter(p => ML.progress.status(p.id) === 'new').map(p => ML.byId[p.id]);
    const tools = ML.tools.filter(t => (t.related || []).includes(c.id));

    app.innerHTML = `<div class="page concept">
      <a class="back" href="#/">← Carte des concepts</a>
      <header class="concept-head">
        <div class="concept-icon">${c.icon}</div>
        <div class="concept-title"><div class="eyebrow">${c.category}</div><h1>${c.title}</h1><p>${c.summary}</p></div>
        <div id="cstatus"></div>
      </header>
      <nav class="tabs" role="tablist">
        <button data-tab="learn">📖 Apprendre</button>
        <button data-tab="play">🎮 Pratiquer</button>
        <button data-tab="links">🔗 Connexions</button>
      </nav>
      <section class="tab-pane" data-pane="learn">
        ${missing.length ? `<div class="notice">💡 Ce concept s'appuie sur ${missing.map(m => `<a href="#/c/${m.id}">${m.icon} ${m.title}</a>`).join(', ')}, que tu n'as pas encore vu. Tu peux continuer, mais un détour pourrait aider !</div>` : ''}
        <div class="learn-grid">
          <article class="card theory">${c.theory}
            <div class="theory-end"><button class="btn primary" id="readBtn"></button></div>
          </article>
          <aside class="card viz">
            <div class="viz-head">🔭 Visualisation interactive</div>
            <div class="viz-body" id="viz"></div>
            ${c.vizHint ? `<p class="viz-hint">${c.vizHint}</p>` : ''}
          </aside>
        </div>
      </section>
      <section class="tab-pane" data-pane="play"><div id="game" class="game-root"></div></section>
      <section class="tab-pane" data-pane="links">
        <div class="links-grid">
          <div class="card"><h3>⬅ S'appuie sur</h3>
            ${c.prereqs.length ? c.prereqs.map(p => `<div class="link-item">${chip(ML.byId[p.id], p.why)}</div>`).join('') : '<p class="muted">Rien : c\'est un point de départ.</p>'}</div>
          <div class="card"><h3>Ouvre la voie à ➡</h3>
            ${deps.length ? deps.map(d => `<div class="link-item">${chip(d, d.prereqs.find(p => p.id === c.id).why)}</div>`).join('') : '<p class="muted">C\'est un sommet du parcours… pour l\'instant !</p>'}</div>
        </div>
        ${c.bigPicture ? `<div class="card big-picture"><h3>🌌 Vue d'ensemble</h3>${c.bigPicture}</div>` : ''}
        ${tools.length ? `<div class="card big-picture"><h3>🧪 Outils du bac à sable</h3>
          <div class="chips">${tools.map(t => `<a class="chip" href="#/sandbox/${t.id}"><span>${t.icon}</span>${t.title}</a>`).join('')}</div></div>` : ''}
      </section>
      <nav class="prevnext">
        ${prev ? `<a class="btn" href="#/c/${prev.id}">← ${prev.icon} ${prev.title}</a>` : '<span></span>'}
        ${next ? `<a class="btn" href="#/c/${next.id}">${next.icon} ${next.title} →</a>` : '<span></span>'}
      </nav>
    </div>`;

    const statusBox = document.getElementById('cstatus');
    const readBtn = document.getElementById('readBtn');
    const refresh = () => {
      const st = ML.progress.status(c.id), p = ML.progress.peek(c.id);
      statusBox.innerHTML = `<span class="pill st-${st}">${STATUS[st]}</span><div class="muted small">Meilleur score : ${p.best} %</div>`;
      readBtn.innerHTML = p.read ? '✓ Leçon lue — passer à la pratique →' : '✓ J\'ai compris, je passe à la pratique';
      ML.updateStats();
    };
    readBtn.onclick = () => { ML.progress.markRead(c.id); refresh(); show('play'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    ML.onGameEnd = refresh;
    refresh();

    // Visualisation + boutons « ▶ » de la leçon qui la pilotent
    const vizEl = document.getElementById('viz');
    let vizApi = null;
    try { vizApi = c.viz(vizEl) || null; } catch (e) { console.error(e); vizEl.textContent = 'Erreur de visualisation.'; }
    app.querySelectorAll('.theory [data-preset]').forEach(b => {
      b.classList.add('try');
      b.addEventListener('click', () => {
        vizApi && vizApi.preset && vizApi.preset(b.dataset.preset);
        app.querySelectorAll('.try.active').forEach(t => t.classList.remove('active'));
        b.classList.add('active');
        if (window.innerWidth < 960) vizEl.closest('.viz').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    let gameStarted = false;
    const show = t => {
      app.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
      app.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('on', p.dataset.pane === t));
      if (t === 'play' && !gameStarted) { gameStarted = true; ML.runGame(document.getElementById('game'), c); }
      history.replaceState(null, '', `#/c/${c.id}${t === 'learn' ? '' : '/' + t}`);
    };
    app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => show(b.dataset.tab));
    show(['learn', 'play', 'links'].includes(tab) ? tab : 'learn');
  }

  /* ---------- Routeur ---------- */
  function route() {
    ML.runCleanups();
    ML.runGameCleanups();
    ML.onGameEnd = null;
    const [page, id, tab] = location.hash.replace(/^#\/?/, '').split('/');
    if (page === 'c' && ML.byId[id]) renderConcept(ML.byId[id], tab);
    else if (page === 'parcours') renderPath();
    else if (page === 'evaluation') ML.renderPlacement(app);
    else if (page === 'sandbox') ML.toolById[id] ? ML.renderTool(app, ML.toolById[id]) : ML.renderSandbox(app);
    else renderHome();
    const navPage = ['parcours', 'evaluation', 'sandbox'].includes(page) ? page : '';
    document.querySelectorAll('.topbar nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + navPage));
    ML.updateStats();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
