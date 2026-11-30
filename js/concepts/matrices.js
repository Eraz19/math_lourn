(() => {
const { rand, randNZ, pick, fmt, mat, vec, shuffle } = ML;

const SHAPE = [[0, 0], [0, 2], [1.3, 2], [1.3, 1.6], [0.45, 1.6], [0.45, 1.15], [1.05, 1.15], [1.05, 0.75], [0.45, 0.75], [0.45, 0]];
const NAMED = {
  identite: { m: [1, 0, 0, 1], name: 'Identité (ne rien faire)' },
  rotation: { m: [Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, Math.SQRT1_2], name: 'Rotation de 45°' },
  rot90: { m: [0, -1, 1, 0], name: 'Rotation de 90°' },
  cisaillement: { m: [1, 1, 0, 1], name: 'Cisaillement' },
  symetrie: { m: [1, 0, 0, -1], name: 'Symétrie par rapport à l\'axe des x' },
  agrandir: { m: [2, 0, 0, 2], name: 'Agrandissement ×2' },
  etirer: { m: [2, 0, 0, 0.5], name: 'Étirement horizontal, écrasement vertical' },
  aplatir: { m: [1, 2, 0.5, 1], name: 'Déterminant nul : tout s\'écrase sur une droite' },
};

ML.register({
  id: 'matrices', icon: '🔲', title: 'Matrices & transformations', category: 'Algèbre linéaire', pos: [3, 0],
  summary: 'Des tableaux de nombres qui déforment l\'espace : rotations, symétries, étirements.',
  prereqs: [
    { id: 'vecteurs', why: 'Une matrice agit sur des vecteurs : ses colonnes sont les images des vecteurs de base.' },
    { id: 'equations', why: 'Un système d\'équations s\'écrit M·X = B ; le résoudre revient à inverser la matrice.' },
  ],
  vizHint: 'Fais glisser les pointes rouge (image de i⃗) et verte (image de j⃗) : tout le quadrillage suit. L\'aire du parallélogramme jaune est le déterminant.',
  theory: `
    <h2>Une matrice transforme le plan</h2>
    <p>Une matrice 2×2 est un tableau de 4 nombres <span class="m">M = ${mat([['<i>a</i>', '<i>b</i>'], ['<i>c</i>', '<i>d</i>']])}</span>. Elle agit sur un vecteur en le transformant :</p>
    <div class="formula">${mat([['<i>a</i>', '<i>b</i>'], ['<i>c</i>', '<i>d</i>']])} ${vec('<i>x</i>', '<i>y</i>')} = ${vec('<i>ax</i> + <i>by</i>', '<i>cx</i> + <i>dy</i>')}</div>
    <div class="example">${mat([[2, 1], [0, 3]])} ${vec(1, 2)} = ${vec('2×1 + 1×2', '0×1 + 3×2')} = ${vec(4, 6)}.</div>

    <h2>Le secret : regarder les colonnes</h2>
    <p>Les vecteurs de base sont <span class="m">i⃗ = (1 ; 0)</span> et <span class="m">j⃗ = (0 ; 1)</span>. Calcule M·i⃗ : on obtient la <b>première colonne</b> (<i>a</i> ; <i>c</i>). Et M·j⃗ donne la <b>deuxième colonne</b> (<i>b</i> ; <i>d</i>).</p>
    <div class="def">Les colonnes d'une matrice indiquent <b>où vont les vecteurs de base</b>. Comme tout vecteur est une combinaison <i>x</i>·i⃗ + <i>y</i>·j⃗, cela suffit à connaître toute la transformation. Les droites restent droites et l'origine ne bouge pas : c'est une transformation <b>linéaire</b>.</div>

    <h2>Une galerie de transformations</h2>
    <ul>
      <li>Rotation d'angle θ : ${mat([['cos θ', '−sin θ'], ['sin θ', 'cos θ']])} <button data-preset="rotation">Rotation 45°</button></li>
      <li>Cisaillement ${mat([[1, 1], [0, 1]])} <button data-preset="cisaillement">Voir</button></li>
      <li>Symétrie ${mat([[1, 0], [0, -1]])} <button data-preset="symetrie">Voir</button></li>
      <li>Agrandissement ${mat([[2, 0], [0, 2]])} <button data-preset="agrandir">Voir</button> &nbsp;·&nbsp; Identité ${mat([[1, 0], [0, 1]])} <button data-preset="identite">Revenir</button></li>
    </ul>

    <h2>Le déterminant : un facteur d'aire</h2>
    <div class="formula">det M = <i>ad</i> − <i>bc</i></div>
    <p>Le carré unité (aire 1) devient un parallélogramme d'aire <b>|det M|</b>. Toutes les aires sont multipliées par ce facteur. Si det &lt; 0, la figure est <b>retournée</b> (comme dans un miroir).</p>
    <p>Si <b>det M = 0</b>, le plan est écrasé sur une droite : on perd de l'information et on ne peut plus revenir en arrière. <button data-preset="aplatir">Voir l'écrasement</button></p>

    <h2>Enchaîner et inverser</h2>
    <p>Appliquer B puis A correspond au <b>produit matriciel</b> AB (attention, AB ≠ BA en général : tourner puis étirer n'est pas pareil qu'étirer puis tourner). La matrice <b>inverse</b> M⁻¹ défait la transformation ; elle existe exactement quand det M ≠ 0.</p>
    <div class="insight">💡 Un système comme { 2<i>x</i> + <i>y</i> = 5 ; <i>x</i> − <i>y</i> = 1 } s'écrit M·X = B. Il a une solution unique si et seulement si det M ≠ 0.</div>`,
  bigPicture: `<p>Les matrices sont le moteur caché des jeux vidéo (chaque rotation de caméra est une matrice), de la compression d'images, du moteur de recherche de Google et des réseaux de neurones, qui ne sont essentiellement que d'énormes multiplications de matrices.</p>`,

  viz(root) {
    const I = { x: 1, y: 0, snap: 0.25 }, J = { x: 0, y: 1, snap: 0.25 };
    const M = (x, y) => [I.x * x + J.x * y, I.y * x + J.y * y];
    const plot = new ML.Plot(ML.vizCanvas(root, 360), { xmin: -4, xmax: 4, ymin: -3.5, ymax: 3.5, equal: true }, p => {
      p.grid({ xstep: 1, ystep: 1, labels: false });
      for (let k = -8; k <= 8; k++) {
        p.seg(...M(k, -8), ...M(k, 8), { color: ML.alpha(p.col.c1, k ? 0.25 : 0.6), width: k ? 1 : 1.5 });
        p.seg(...M(-8, k), ...M(8, k), { color: ML.alpha(p.col.c1, k ? 0.25 : 0.6), width: k ? 1 : 1.5 });
      }
      const det = I.x * J.y - J.x * I.y;
      p.polygon([[0, 0], M(1, 0), M(1, 1), M(0, 1)], { fill: ML.alpha(p.col.c5, 0.3), stroke: p.col.c5, width: 1.5 });
      p.polygon(SHAPE.map(([x, y]) => [x + 0.2, y + 0.2]), { stroke: ML.alpha(p.col.muted, 0.5), width: 1.5, dash: [4, 4] });
      p.polygon(SHAPE.map(([x, y]) => M(x + 0.2, y + 0.2)), { fill: ML.alpha(p.col.c2, 0.55), stroke: p.col.c2, width: 2 });
      const [cx, cy] = M(0.5, 0.5);
      p.text(cx, cy, `aire ${fmt(det)}`, { color: p.col.text, font: '600 12px system-ui', bg: ML.alpha(p.col.panel, 0.8) });
      p.arrow(0, 0, I.x, I.y, { color: p.col.c4, width: 3.5 });
      p.arrow(0, 0, J.x, J.y, { color: p.col.c3, width: 3.5 });
      p.point(I.x, I.y, { color: p.col.c4, r: 7, label: 'M·i' });
      p.point(J.x, J.y, { color: p.col.c3, r: 7, label: 'M·j' });
    });
    plot.draggable([I, J], update);
    const out = ML.readout(root);
    const r = v => fmt(v, 2);
    function update() {
      plot.draw();
      const det = I.x * J.y - J.x * I.y;
      out.innerHTML = `<div class="big">M = ${mat([[`<span class="c4">${r(I.x)}</span>`, `<span class="c3">${r(J.x)}</span>`], [`<span class="c4">${r(I.y)}</span>`, `<span class="c3">${r(J.y)}</span>`]])}
          &nbsp; det M = ${r(I.x)}×${r(J.y)} − ${r(J.x)}×${r(I.y)} = <b class="c5">${r(det)}</b></div>
        <div class="note">${Math.abs(det) < 1e-9 ? '⚠ det = 0 : le plan est écrasé sur une droite (ou un point). Transformation non inversible.'
          : det < 0 ? `Les aires sont multipliées par ${r(Math.abs(det))} et la figure est retournée (det &lt; 0).`
          : `Les aires sont multipliées par ${r(det)}.`}</div>`;
    }
    update();
    let tw = null;
    return {
      preset(name) {
        const from = [I.x, J.x, I.y, J.y], to = NAMED[name].m;
        tw && tw.stop();
        tw = ML.tween(0, 1, 900, t => {
          [I.x, J.x, I.y, J.y] = from.map((f, i) => f + (to[i] - f) * t);
          update();
        });
      },
    };
  },

  game: {
    title: 'L\'atelier des transformations',
    intro: 'Calcule des produits matrice × vecteur et des déterminants, et reconnais les transformations.',
    generate(d) {
      const type = pick(d < 0.3 ? ['apply', 'det', 'which'] : d < 0.7 ? ['apply', 'det', 'which', 'area'] : ['which', 'invertible', 'product', 'area']);
      const a = rand(-3, 4), b = rand(-3, 3), c = rand(-3, 3), e = rand(-3, 4);
      if (type === 'apply') {
        const x = rand(-3, 3), y = rand(-3, 3), which = pick(['première', 'deuxième']);
        const res = which === 'première' ? a * x + b * y : c * x + e * y;
        return { type: 'number', prompt: `Calcule la <b>${which}</b> coordonnée de <div class="formula">${mat([[a, b], [c, e]])} ${vec(x, y)}</div>`, answer: res,
          explain: `${which === 'première' ? `${a}×${x} + ${b}×${y}` : `${c}×${x} + ${e}×${y}`} = ${res}. Résultat complet : ${vec(a * x + b * y, c * x + e * y)}.` };
      }
      if (type === 'det' || type === 'area') {
        const det = a * e - b * c;
        return type === 'det'
          ? { type: 'number', prompt: `Calcule le déterminant de <div class="formula">${mat([[a, b], [c, e]])}</div>`, answer: det, explain: `det = ${a}×${e} − ${b}×${c} = ${a * e} − ${b * c < 0 ? `(${b * c})` : b * c} = ${det}.` }
          : { type: 'number', prompt: `Le carré unité (aire 1) est transformé par ${mat([[a, b], [c, e]])}. Quelle est l'<b>aire</b> de la figure obtenue ?`, answer: Math.abs(det),
              explain: `Aire = |det| = |${a}×${e} − ${b}×${c}| = |${det}| = ${Math.abs(det)}.` };
      }
      if (type === 'invertible') {
        const k = randNZ(-3, 3), sing = Math.random() < 0.5;
        const m = sing ? [a || 1, b, k * (a || 1), k * b] : [a, b, c, e];
        const det = m[0] * m[3] - m[1] * m[2];
        return { type: 'choice', prompt: `La transformation ${mat([[m[0], m[1]], [m[2], m[3]]])} est-elle <b>inversible</b> (peut-on revenir en arrière) ?`,
          choices: ['Oui', 'Non'], answer: det !== 0 ? 0 : 1, explain: `det = ${m[0]}×${m[3]} − ${m[1]}×${m[2]} = ${det}. ${det ? 'Non nul → inversible.' : 'Nul → le plan est écrasé, pas d\'inverse.'}` };
      }
      if (type === 'product') {
        const p = rand(-2, 3), q = rand(-2, 2), r = rand(-2, 2), s = rand(-2, 3);
        return { type: 'number', prompt: `Calcule le coefficient en haut à gauche du produit <div class="formula">${mat([[a, b], [c, e]])} × ${mat([[p, q], [r, s]])}</div>`,
          answer: a * p + b * r, explain: `Ligne 1 de la première × colonne 1 de la seconde : ${a}×${p} + ${b}×${r} = ${a * p + b * r}.` };
      }
      const keys = shuffle(['rot90', 'cisaillement', 'symetrie', 'agrandir', 'etirer']).slice(0, 4);
      const ans = rand(0, 3), m = NAMED[keys[ans]].m;
      return { type: 'choice', prompt: 'La forme pointillée a été transformée en la forme orange. Quelle matrice a été utilisée ?',
        render: box => ML.gamePlot(box, { xmin: -3, xmax: 4.2, ymin: -2.6, ymax: 4.7, equal: true }, p => {
          p.grid({ xstep: 1, ystep: 1, labels: false });
          p.polygon(SHAPE.map(([x, y]) => [x + 0.2, y + 0.2]), { stroke: p.col.muted, width: 2, dash: [5, 4] });
          p.polygon(SHAPE.map(([x, y]) => [m[0] * (x + 0.2) + m[1] * (y + 0.2), m[2] * (x + 0.2) + m[3] * (y + 0.2)]), { fill: ML.alpha(p.col.c2, 0.55), stroke: p.col.c2 });
        }),
        choices: keys.map(k => { const n = NAMED[k].m; return mat([[n[0], n[1]], [n[2], n[3]]]); }), answer: ans,
        explain: `C'est : <b>${NAMED[keys[ans]].name}</b>. Astuce : la 1ʳᵉ colonne indique où va (1 ; 0), la 2ᵉ où va (0 ; 1).` };
    },
  },
});
})();
