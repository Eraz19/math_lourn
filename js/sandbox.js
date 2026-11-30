/* MathLourn — bac à sable : outils de visualisation libres, sans exercices ni score.
   Chaque outil : ML.registerTool({ id, icon, title, summary, related?: [idConcept], explain: html, mount(root) → { preset(nom) }? }) */
'use strict';

(() => {
  ML.tools = [];
  ML.toolById = {};
  ML.registerTool = t => { ML.tools.push(t); ML.toolById[t.id] = t; };

  const tags = t => (t.related || []).map(id => ML.byId[id]).filter(Boolean)
    .map(c => `<span class="tag">${c.icon} ${c.title}</span>`).join('');

  ML.renderSandbox = root => {
    root.innerHTML = `<div class="page">
      <h1>Bac à sable</h1>
      <p class="lead">Des outils de visualisation libres, sans exercices ni score : manipule, observe et construis ton intuition à ton rythme.</p>
      <div class="path-grid">${ML.tools.map(t => `
        <a class="card path-card" href="#/sandbox/${t.id}">
          <div class="path-top"><span class="side-icon">${t.icon}</span><span class="pill">Outil</span></div>
          <h3>${t.title}</h3><p>${t.summary}</p>
          <div class="tool-tags">${tags(t)}</div>
        </a>`).join('')}
      </div></div>`;
  };

  ML.renderTool = (root, t) => {
    root.innerHTML = `<div class="page tool-page">
      <a class="back" href="#/sandbox">← Bac à sable</a>
      <header class="concept-head">
        <div class="concept-icon">${t.icon}</div>
        <div class="concept-title"><div class="eyebrow">Outil de visualisation</div><h1>${t.title}</h1><p>${t.summary}</p></div>
        <button class="btn" id="explainBtn" aria-expanded="false">📖 Afficher les explications</button>
      </header>
      <div class="tool-grid">
        <div class="card viz tool-main"><div class="viz-body" id="tool"></div></div>
        <article class="card theory tool-explain" hidden>${t.explain}
          ${(t.related || []).length ? `<h2>Concepts liés</h2><div class="chips">${t.related.map(id => ML.byId[id]).filter(Boolean)
            .map(c => `<a class="chip st-${ML.progress.status(c.id)}" href="#/c/${c.id}"><span>${c.icon}</span>${c.title}</a>`).join('')}</div>` : ''}
        </article>
      </div></div>`;
    // Explications masquées par défaut : l'outil d'abord, la théorie à la demande
    const explain = root.querySelector('.tool-explain'), btn = root.querySelector('#explainBtn');
    btn.onclick = () => {
      const open = explain.hidden;
      explain.hidden = !open;
      root.querySelector('.tool-grid').classList.toggle('with-explain', open);
      btn.setAttribute('aria-expanded', open);
      btn.innerHTML = open ? '✕ Masquer les explications' : '📖 Afficher les explications';
    };
    const el = root.querySelector('#tool');
    let api = null;
    try { api = t.mount(el) || null; } catch (e) { console.error(e); el.textContent = 'Erreur de visualisation.'; }
    root.querySelectorAll('.tool-explain [data-preset]').forEach(b => {
      b.classList.add('try');
      b.addEventListener('click', () => {
        api && api.preset && api.preset(b.dataset.preset);
        root.querySelectorAll('.try.active').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        if (window.innerWidth < 960) el.closest('.viz').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };
})();
