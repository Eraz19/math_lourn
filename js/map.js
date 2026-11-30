/* MathLourn — carte interactive des concepts et de leurs relations */
'use strict';

(() => {
  const NODE_W = 188, NODE_H = 56, COL_W = 222, ROW_H = 100, PAD_X = 118, PAD_Y = 84;
  ML.COLUMNS = ['Fondations', 'Algèbre & hasard', 'Fonctions & géométrie', 'Grandes familles', 'Analyse & structures', 'Sommet'];

  const pos = c => ({ x: PAD_X + c.pos[0] * COL_W, y: PAD_Y + c.pos[1] * ROW_H });

  const wrap = t => {
    if (t.length <= 18) return [t];
    const mid = t.length / 2;
    let best = -1;
    for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
  };

  ML.renderMap = (container, onSelect) => {
    const cs = ML.concepts;
    const maxCol = Math.max(...cs.map(c => c.pos[0])), maxRow = Math.max(...cs.map(c => c.pos[1]));
    const W = PAD_X * 2 + maxCol * COL_W, H = PAD_Y + 50 + maxRow * ROW_H;
    const suggested = ML.progress.suggested();

    let heads = '';
    for (let k = 0; k <= maxCol; k++) {
      heads += `<text class="col-head" x="${PAD_X + k * COL_W}" y="30" text-anchor="middle">${ML.COLUMNS[k] || ''}</text>`;
    }

    let edges = '';
    for (const c of cs) for (const p of c.prereqs) {
      const a = pos(ML.byId[p.id]), b = pos(c);
      const x1 = a.x + NODE_W / 2, x2 = b.x - NODE_W / 2 - 4, dx = (x2 - x1) * 0.5;
      edges += `<path class="edge" data-from="${p.id}" data-to="${c.id}" d="M${x1},${a.y} C${x1 + dx},${a.y} ${x2 - dx},${b.y} ${x2},${b.y}" marker-end="url(#arrow)"><title>${ML.byId[p.id].title} → ${c.title} : ${p.why.replace(/<[^>]+>/g, '')}</title></path>`;
    }

    let nodes = '';
    for (const c of cs) {
      const { x, y } = pos(c), st = ML.progress.status(c.id), best = ML.progress.peek(c.id).best;
      const lines = wrap(c.title), x0 = x - NODE_W / 2, y0 = y - NODE_H / 2;
      const ty = lines.length === 1 ? [y + 1] : [y - 8, y + 9];
      nodes += `<g class="node st-${st}${c.id === suggested ? ' suggested' : ''}" data-id="${c.id}" tabindex="0" role="button" aria-label="${c.title}">
        <rect class="box" x="${x0}" y="${y0}" width="${NODE_W}" height="${NODE_H}" rx="14"/>
        <text class="icon" x="${x0 + 24}" y="${y + 1}">${c.icon}</text>
        ${lines.map((l, i) => `<text class="title" x="${x0 + 46}" y="${ty[i]}">${l}</text>`).join('')}
        <rect class="bar-bg" x="${x0 + 46}" y="${y0 + NODE_H - 9}" width="${NODE_W - 60}" height="3" rx="1.5"/>
        <rect class="bar" x="${x0 + 46}" y="${y0 + NODE_H - 9}" width="${(NODE_W - 60) * best / 100}" height="3" rx="1.5"/>
        ${st === 'mastered' ? `<circle class="badge" cx="${x0 + NODE_W - 4}" cy="${y0 + 4}" r="10"/><text class="badge-t" x="${x0 + NODE_W - 4}" y="${y0 + 5}">✓</text>` : ''}
        ${c.id === suggested ? `<text class="sugg-t" x="${x}" y="${y0 - 8}">★ conseillé</text>` : ''}
      </g>`;
    }

    container.innerHTML = `<svg class="map-svg" viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * 0.72)}px">
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="arrow-head" d="M0,0 L10,5 L0,10 z"/></marker></defs>
      ${heads}<g class="edges">${edges}</g><g class="nodes">${nodes}</g></svg>`;

    const svg = container.querySelector('svg');
    const focus = id => {
      svg.classList.add('focus');
      const related = new Set([id]);
      svg.querySelectorAll('.edge').forEach(e => {
        const on = e.dataset.from === id || e.dataset.to === id;
        e.classList.toggle('hl', on);
        e.classList.toggle('hl-in', e.dataset.to === id);
        if (on) { related.add(e.dataset.from); related.add(e.dataset.to); }
      });
      svg.querySelectorAll('.node').forEach(n => n.classList.toggle('hl', related.has(n.dataset.id)));
    };
    const unfocus = () => {
      svg.classList.remove('focus');
      svg.querySelectorAll('.hl').forEach(n => n.classList.remove('hl', 'hl-in'));
      if (svg.dataset.sel) focus(svg.dataset.sel);
    };
    svg.querySelectorAll('.node').forEach(n => {
      n.addEventListener('mouseenter', () => focus(n.dataset.id));
      n.addEventListener('mouseleave', unfocus);
      const sel = () => {
        svg.querySelectorAll('.node.sel').forEach(s => s.classList.remove('sel'));
        n.classList.add('sel');
        svg.dataset.sel = n.dataset.id;
        focus(n.dataset.id);
        onSelect(n.dataset.id);
      };
      n.addEventListener('click', sel);
      n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
    });
  };
})();
