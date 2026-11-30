(() => {
const { frac: F, rand, randNZ, pick, fmt, vec, shuffle } = ML;
const u_ = '<span class="c1"><b>u</b>⃗</span>', v_ = '<span class="c2"><b>v</b>⃗</span>';
const vstr = (x, y) => `(${fmt(x)} ; ${fmt(y)})`;

ML.register({
  id: 'vecteurs', icon: '➡️', title: 'Vecteurs', category: 'Géométrie', pos: [2, 0],
  summary: 'Des flèches qui représentent des déplacements, des forces, des vitesses.',
  prereqs: [
    { id: 'equations', why: 'Les coordonnées d\'un vecteur se calculent et se combinent comme des expressions algébriques.' },
    { id: 'puissances', why: 'La longueur d\'un vecteur utilise des carrés et une racine carrée (Pythagore).' },
  ],
  vizHint: 'Fais glisser les pointes des flèches. Change de mode pour voir la somme, la multiplication par un nombre et le produit scalaire.',
  theory: `
    <h2>Un vecteur est un déplacement</h2>
    <div class="def">Un <b>vecteur</b> est caractérisé par une <b>direction</b>, un <b>sens</b> et une <b>longueur</b> (sa norme). Il ne dépend pas de l'endroit où on le dessine : c'est un déplacement, pas une position.</div>
    <p>Dans un repère, on l'écrit avec ses <b>coordonnées</b> : ${u_} = ${vec(3, 1)} veut dire « 3 vers la droite, 1 vers le haut ». Entre deux points : <span class="m">AB⃗ = (<i>x</i><sub>B</sub> − <i>x</i><sub>A</sub> ; <i>y</i><sub>B</sub> − <i>y</i><sub>A</sub>)</span>.</p>

    <h2>Additionner : enchaîner les déplacements</h2>
    <p>Faire ${u_} puis ${v_}, c'est faire ${u_} + ${v_}. On additionne les coordonnées :</p>
    <div class="formula">${vec('<i>x</i>', '<i>y</i>')} + ${vec("<i>x'</i>", "<i>y'</i>")} = ${vec("<i>x</i> + <i>x'</i>", "<i>y</i> + <i>y'</i>")}</div>
    <p>Géométriquement, c'est la <b>règle du parallélogramme</b> (ou relation de Chasles : AB⃗ + BC⃗ = AC⃗). <button data-preset="somme">Voir</button></p>

    <h2>Multiplier par un nombre</h2>
    <p><span class="m"><i>k</i>${u_}</span> a la même direction que ${u_}, une longueur multipliée par |<i>k</i>|, et le sens inverse si <i>k</i> &lt; 0. <button data-preset="k">Voir</button></p>

    <h2>Longueur : Pythagore</h2>
    <div class="formula">‖${u_}‖ = √(<i>x</i>² + <i>y</i>²)</div>
    <div class="example">‖${vec(3, 4)}‖ = √(9 + 16) = √25 = 5.</div>

    <h2>Produit scalaire : mesurer l'alignement</h2>
    <div class="formula">${u_} · ${v_} = <i>x</i><i>x'</i> + <i>y</i><i>y'</i> = ‖${u_}‖ × ‖${v_}‖ × cos θ</div>
    <p>Il est <b>positif</b> si les vecteurs vont « dans le même sens », <b>négatif</b> s'ils s'opposent, et <b>nul</b> exactement quand ils sont <b>perpendiculaires</b>. <button data-preset="perp">Vecteurs perpendiculaires</button></p>
    <div class="insight">💡 Le cos θ de cette formule est celui de la <b>trigonométrie</b>. Et les <b>nombres complexes</b> sont des vecteurs du plan qu'on sait aussi multiplier entre eux.</div>`,
  bigPicture: `<p>En physique, forces, vitesses et champs électriques sont des vecteurs. En informatique, une image, un son ou même le sens d'un mot (dans une IA) sont représentés par des vecteurs à des centaines de dimensions, et le produit scalaire y mesure la ressemblance.</p>`,

  viz(root) {
    let mode = 'somme', k = 2;
    const u = { x: 3, y: 1, snap: 0.5 }, v = { x: 1, y: 2.5, snap: 0.5 };
    const top = ML.el('div', { class: 'viz-top' }); root.append(top);
    const seg = ML.segmented(top, [{ value: 'somme', label: 'Somme' }, { value: 'k', label: 'k × u' }, { value: 'scal', label: 'Produit scalaire' }], mode, m => { mode = m; update(); });
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -6, xmax: 6, ymin: -5, ymax: 5, equal: true }, p => {
      p.grid({ xstep: 1, ystep: 1 });
      if (mode === 'somme') {
        const sx = u.x + v.x, sy = u.y + v.y;
        p.polygon([[0, 0], [u.x, u.y], [sx, sy], [v.x, v.y]], { fill: ML.alpha(p.col.c3, 0.08) });
        p.arrow(u.x, u.y, sx, sy, { color: ML.alpha(p.col.c2, 0.6), width: 2, dash: [6, 5] });
        p.arrow(v.x, v.y, sx, sy, { color: ML.alpha(p.col.c1, 0.6), width: 2, dash: [6, 5] });
        p.arrow(0, 0, sx, sy, { color: p.col.c3, width: 3.5 });
        p.text(sx, sy, 'u + v', { color: p.col.c3, dx: 10, dy: -10, align: 'left', font: '700 14px system-ui' });
      }
      if (mode === 'k') {
        p.line(0, 0, u.x ? u.y / u.x : 1e6, { color: p.col.grid, width: 1 });
        p.arrow(0, 0, k * u.x, k * u.y, { color: ML.alpha(p.col.c4, 0.85), width: 7, head: 16 });
        p.text(k * u.x, k * u.y, `${fmt(k)} u`, { color: p.col.c4, dx: 10, dy: 14, align: 'left', font: '700 14px system-ui' });
      }
      if (mode === 'scal') {
        const nu = Math.hypot(u.x, u.y) || 1, t = (u.x * v.x + u.y * v.y) / (nu * nu);
        p.line(0, 0, u.x ? u.y / u.x : 1e6, { color: p.col.grid, width: 1 });
        p.seg(v.x, v.y, t * u.x, t * u.y, { color: p.col.muted, width: 1.5, dash: [4, 4] });
        p.seg(0, 0, t * u.x, t * u.y, { color: p.col.c5, width: 6 });
        const a1 = Math.atan2(u.y, u.x), a2 = Math.atan2(v.y, v.x);
        let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        p.arc(0, 0, 0.8, a1, a1 + da, { color: p.col.c5, width: 2 });
      }
      p.arrow(0, 0, u.x, u.y, { color: p.col.c1 });
      p.point(u.x, u.y, { color: p.col.c1, r: 7, label: 'u' });
      if (mode !== 'k') { p.arrow(0, 0, v.x, v.y, { color: p.col.c2 }); p.point(v.x, v.y, { color: p.col.c2, r: 7, label: 'v' }); }
    });
    plot.draggable([u, v], update);
    const ctrls = ML.ctrls(root);
    const ks = ML.slider(ctrls, { label: 'nombre <i>k</i>', min: -2, max: 2.5, step: 0.25, value: k, onInput: val => { k = val; update(); } });
    const out = ML.readout(root);
    function update() {
      v.hidden = mode === 'k';
      ks.input.closest('.ctrl').style.display = mode === 'k' ? '' : 'none';
      plot.draw();
      const nu = Math.hypot(u.x, u.y), nv = Math.hypot(v.x, v.y), dot = u.x * v.x + u.y * v.y;
      const base = `<div>${u_} = ${vstr(u.x, u.y)}, ‖${u_}‖ = √(${fmt(u.x * u.x)} + ${fmt(u.y * u.y)}) ≈ ${fmt(nu)}</div>`;
      if (mode === 'somme') out.innerHTML = base + `<div>${v_} = ${vstr(v.x, v.y)}</div>
        <div class="big c3">u⃗ + v⃗ = (${fmt(u.x)} + ${fmt(v.x)} ; ${fmt(u.y)} + ${fmt(v.y)}) = ${vstr(u.x + v.x, u.y + v.y)}</div>`;
      if (mode === 'k') out.innerHTML = base + `<div class="big c4">${fmt(k)} u⃗ = ${vstr(k * u.x, k * u.y)}</div>
        <div class="note">Longueur × ${fmt(Math.abs(k))}${k < 0 ? ', et le sens est inversé' : ''}${k === 0 ? ' : le vecteur nul !' : ''}</div>`;
      if (mode === 'scal') {
        const cos = nu && nv ? dot / (nu * nv) : 0, deg = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
        out.innerHTML = base + `<div>${v_} = ${vstr(v.x, v.y)}, ‖${v_}‖ ≈ ${fmt(nv)}</div>
          <div class="big c5">u⃗ · v⃗ = ${fmt(u.x)}×${fmt(v.x)} + ${fmt(u.y)}×${fmt(v.y)} = ${fmt(dot)}</div>
          <div>Angle θ ≈ ${fmt(deg, 1)}° · ‖u⃗‖‖v⃗‖cos θ ≈ ${fmt(nu * nv * cos)} ✓</div>
          <div class="note">${Math.abs(dot) < 1e-9 ? '⟂ Produit scalaire nul : les vecteurs sont perpendiculaires !' : dot > 0 ? 'Positif : ils vont plutôt dans le même sens.' : 'Négatif : ils s\'opposent.'}</div>`;
      }
    }
    update();
    const setMode = m => { mode = m; seg.set(m); };
    return {
      preset(name) {
        if (name === 'somme') { setMode('somme'); Object.assign(u, { x: 3, y: 1 }); Object.assign(v, { x: 1, y: 2.5 }); }
        if (name === 'k') { setMode('k'); ML.tween(-2, 2.5, 2500, val => { k = Math.round(val * 4) / 4; ks.value = k; update(); }); }
        if (name === 'perp') { setMode('scal'); Object.assign(u, { x: 3, y: 1 }); Object.assign(v, { x: -1, y: 3 }); }
        update();
      },
    };
  },

  game: {
    title: 'Navigation vectorielle',
    intro: 'Calcule des coordonnées, des longueurs et des produits scalaires.',
    generate(d) {
      const type = pick(d < 0.3 ? ['coordsAB', 'sum', 'norm'] : d < 0.7 ? ['sum', 'norm', 'combo', 'dot'] : ['combo', 'dot', 'perp', 'norm']);
      if (type === 'coordsAB') {
        const ax = rand(-4, 2), ay = rand(-3, 2), bx = rand(-4, 5), by = rand(-3, 4);
        const which = pick(['x', 'y']);
        return { type: 'number', render: box => ML.gamePlot(box, { xmin: -6, xmax: 6, ymin: -5, ymax: 5, equal: true }, p => {
            p.grid({ xstep: 1, ystep: 1 }); p.arrow(ax, ay, bx, by, { color: p.col.c1 });
            p.point(ax, ay, { color: p.col.c2, label: 'A' }); p.point(bx, by, { color: p.col.c1, label: 'B' });
          }),
          prompt: `Quelle est la coordonnée <b>${which}</b> du vecteur AB⃗ ?`, answer: which === 'x' ? bx - ax : by - ay,
          explain: `AB⃗ = (${bx} − ${ax < 0 ? `(${ax})` : ax} ; ${by} − ${ay < 0 ? `(${ay})` : ay}) = ${vstr(bx - ax, by - ay)}.` };
      }
      const a = randNZ(-5, 5), b = rand(-5, 5), c = rand(-5, 5), e = randNZ(-5, 5);
      if (type === 'sum') {
        const which = pick(['x', 'y']);
        return { type: 'number', prompt: `${u_} = ${vec(a, b)} et ${v_} = ${vec(c, e)}. Quelle est la coordonnée <b>${which}</b> de ${u_} + ${v_} ?`,
          answer: which === 'x' ? a + c : b + e, explain: `${u_} + ${v_} = ${vstr(a + c, b + e)}.` };
      }
      if (type === 'combo') {
        const k = randNZ(-3, 3), m = randNZ(-2, 3);
        return { type: 'number', prompt: `${u_} = ${vec(a, b)} et ${v_} = ${vec(c, e)}. Quelle est la coordonnée <b>x</b> de <span class="m">${k}${u_} ${m < 0 ? '−' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}${v_}</span> ?`,
          answer: k * a + m * c, explain: `${k}×${a < 0 ? `(${a})` : a} + ${m < 0 ? `(${m})` : m}×${c < 0 ? `(${c})` : c} = ${k * a} + ${m * c < 0 ? `(${m * c})` : m * c} = ${k * a + m * c}.` };
      }
      if (type === 'norm') {
        let [x, y, n] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [0, 7, 7], [9, 12, 15]]);
        if (Math.random() < 0.5) [x, y] = [y, x];
        x *= pick([1, -1]); y *= pick([1, -1]);
        return { type: 'number', prompt: `Quelle est la longueur (norme) du vecteur ${vec(x, y)} ?`, answer: n,
          explain: `√(${x < 0 ? `(${x})` : x}² + ${y < 0 ? `(${y})` : y}²) = √(${x * x} + ${y * y}) = √${n * n} = ${n}.` };
      }
      if (type === 'dot') {
        return { type: 'number', prompt: `Calcule le produit scalaire ${u_} · ${v_} avec ${u_} = ${vec(a, b)} et ${v_} = ${vec(c, e)}.`,
          answer: a * c + b * e, explain: `${a}×${c < 0 ? `(${c})` : c} + ${b}×${e < 0 ? `(${e})` : e} = ${a * c} + ${b * e < 0 ? `(${b * e})` : b * e} = ${a * c + b * e}.` };
      }
      const perp = Math.random() < 0.5, k = randNZ(-2, 2);
      const [px, py] = perp ? [-b * k, a * k] : [c, e];
      const dot = a * px + b * py;
      return { type: 'choice', prompt: `${u_} = ${vec(a, b)} et ${v_} = ${vec(px, py)} sont-ils perpendiculaires ?`,
        choices: ['Oui', 'Non'], answer: dot === 0 ? 0 : 1,
        explain: `${u_} · ${v_} = ${a}×${px < 0 ? `(${px})` : px} + ${b}×${py < 0 ? `(${py})` : py} = ${dot}. ${dot === 0 ? 'Nul → perpendiculaires.' : 'Non nul → pas perpendiculaires.'}` };
    },
  },
});
})();
