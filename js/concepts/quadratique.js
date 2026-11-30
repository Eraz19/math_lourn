(() => {
const { frac: F, rand, randNZ, pick, poly, fmt, shuffle, X } = ML;
const X2 = '<i>x</i>²';
const D = 'Δ';

ML.register({
  id: 'quadratique', icon: '🏹', title: 'Polynômes du 2nd degré', category: 'Fonctions', pos: [3, 2],
  summary: 'Les paraboles : trajectoires, optimisation et la formule du discriminant.',
  prereqs: [
    { id: 'fonctions', why: 'Une parabole est le graphique d\'une fonction ; ses racines sont ses zéros.' },
    { id: 'puissances', why: 'Le terme en <i>x</i>² et la racine carrée de Δ sont au cœur des formules.' },
  ],
  vizHint: 'Joue avec a, b et c : le sommet (jaune), l\'axe de symétrie et les racines (rose) bougent. Regarde Δ décider du nombre de racines.',
  theory: `
    <h2>La forme de la parabole</h2>
    <div class="def">Un polynôme du second degré s'écrit <span class="m"><i>f</i>(${X}) = <i>a</i>${X2} + <i>b</i>${X} + <i>c</i></span> avec <i>a</i> ≠ 0. Sa courbe est une <b>parabole</b>.</div>
    <ul>
      <li>Si <b><i>a</i> &gt; 0</b>, elle est tournée vers le haut (∪) ; si <b><i>a</i> &lt; 0</b>, vers le bas (∩). <button data-preset="a-neg">a négatif</button></li>
      <li><b><i>c</i></b> est l'endroit où elle coupe l'axe vertical : <i>f</i>(0) = <i>c</i>.</li>
      <li>Elle est symétrique par rapport à un axe vertical passant par son <b>sommet</b>, situé en <span class="m">${X} = −${F('<i>b</i>', '2<i>a</i>')}</span>.</li>
    </ul>
    <div class="example">Un ballon lancé suit une parabole tournée vers le bas : le sommet est la hauteur maximale.</div>

    <h2>Le discriminant Δ</h2>
    <p>Pour trouver les <b>racines</b> (les ${X} tels que <i>f</i>(${X}) = 0, là où la parabole coupe l'axe horizontal), on calcule :</p>
    <div class="formula">${D} = <i>b</i>² − 4<i>ac</i></div>
    <ul>
      <li><b>${D} &gt; 0</b> : deux racines <span class="m">${X}<sub>1,2</sub> = ${F('−<i>b</i> ± √' + D, '2<i>a</i>')}</span> <button data-preset="delta-pos">Voir</button></li>
      <li><b>${D} = 0</b> : une racine double <span class="m">${X}<sub>0</sub> = −${F('<i>b</i>', '2<i>a</i>')}</span> (le sommet touche l'axe) <button data-preset="delta-zero">Voir</button></li>
      <li><b>${D} &lt; 0</b> : aucune racine réelle (la parabole ne touche pas l'axe) <button data-preset="delta-neg">Voir</button></li>
    </ul>
    <div class="example"><i>f</i>(${X}) = ${X2} − ${X} − 6 : ${D} = 1 + 24 = 25, √${D} = 5, racines ${F('1 + 5', 2)} = 3 et ${F('1 − 5', 2)} = −2.</div>

    <h2>D'où vient la formule ? La forme canonique</h2>
    <p>En « complétant le carré », on peut toujours écrire :</p>
    <div class="formula"><i>a</i>${X2} + <i>b</i>${X} + <i>c</i> = <i>a</i>(${X} − <i>α</i>)² + <i>β</i> &nbsp; avec <i>α</i> = −${F('<i>b</i>', '2<i>a</i>')}, <i>β</i> = <i>f</i>(<i>α</i>)</div>
    <p>(<i>α</i> ; <i>β</i>) est le sommet. Résoudre <i>a</i>(${X} − <i>α</i>)² + <i>β</i> = 0 donne (${X} − <i>α</i>)² = −<i>β</i>/<i>a</i>, et il ne reste qu'à prendre une racine carrée : c'est exactement d'où sortent Δ et le ±.</p>

    <h2>La forme factorisée</h2>
    <p>Quand il y a deux racines <i>x</i><sub>1</sub> et <i>x</i><sub>2</sub> : <span class="m"><i>f</i>(${X}) = <i>a</i>(${X} − <i>x</i><sub>1</sub>)(${X} − <i>x</i><sub>2</sub>)</span>. Le produit nul montre bien que <i>f</i> s'annule en <i>x</i><sub>1</sub> et <i>x</i><sub>2</sub>.</p>
    <div class="insight">💡 Quand Δ &lt; 0, √Δ « n'existe pas »… sauf si on invente un nombre <i>i</i> tel que <i>i</i>² = −1. C'est la naissance des <b>nombres complexes</b> ! Et le sommet, où la pente est nulle, se retrouve avec les <b>dérivées</b>.</div>`,
  bigPicture: `<p>Les Babyloniens résolvaient déjà des équations du second degré il y a 4000 ans pour calculer des surfaces de champs. Les paraboles sont partout : jets d'eau, antennes paraboliques et phares (qui concentrent les rayons en un point), trajectoire des projectiles.</p>`,

  viz(root) {
    const st = { a: 1, b: -1, c: -6 };
    const f = x => st.a * x * x + st.b * x + st.c;
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -7, xmax: 7, ymin: -9, ymax: 9 }, p => {
      p.grid();
      const { a, b, c } = st;
      if (a === 0) { p.line(0, c, b, { color: p.col.c1, width: 3 }); return; }
      const al = -b / (2 * a), be = f(al), dl = b * b - 4 * a * c;
      p.seg(al, p.ymin, al, p.ymax, { color: p.col.c5, width: 1.5, dash: [6, 5] });
      p.fn(f, { color: p.col.c1, width: 3 });
      p.point(0, c, { color: p.col.c2, label: `c = ${fmt(c)}`, labelPos: 'nw' });
      p.point(al, be, { color: p.col.c5, r: 7, label: `S(${fmt(al)} ; ${fmt(be)})`, labelPos: a > 0 ? 'se' : 'ne' });
      if (dl >= 0) for (const r of new Set([(-b - Math.sqrt(dl)) / (2 * a), (-b + Math.sqrt(dl)) / (2 * a)])) p.point(r, 0, { color: p.col.c4, r: 7 });
    });
    const ctrls = ML.ctrls(root);
    const s = {
      a: ML.slider(ctrls, { label: '<i>a</i>', min: -3, max: 3, step: 0.25, value: st.a, onInput: v => { st.a = v; update(); } }),
      b: ML.slider(ctrls, { label: '<i>b</i>', min: -6, max: 6, step: 0.5, value: st.b, onInput: v => { st.b = v; update(); } }),
      c: ML.slider(ctrls, { label: '<i>c</i>', min: -8, max: 8, step: 0.5, value: st.c, onInput: v => { st.c = v; update(); } }),
    };
    const out = ML.readout(root);
    function update() {
      plot.draw();
      const { a, b, c } = st;
      if (a === 0) { out.innerHTML = `<div class="big c4">a = 0 : ce n'est plus une parabole mais une droite !</div><div><i>f</i>(${X}) = ${poly([[b, X], [c, '']])}</div>`; return; }
      const dl = b * b - 4 * a * c, al = -b / (2 * a), be = f(al);
      const roots = dl > 0 ? `deux racines : <span class="c4">${fmt((-b - Math.sqrt(dl)) / (2 * a))}</span> et <span class="c4">${fmt((-b + Math.sqrt(dl)) / (2 * a))}</span>`
        : dl === 0 ? `une racine double : <span class="c4">${fmt(al)}</span>` : 'aucune racine réelle (deux racines complexes !)';
      out.innerHTML = `<div class="big c1"><i>f</i>(${X}) = ${poly([[a, X2], [b, X], [c, '']])}</div>
        <div>${D} = (${fmt(b)})² − 4×${fmt(a)}×${fmt(c)} = <b>${fmt(dl)}</b> → ${roots}</div>
        <div>Forme canonique : ${fmt(a)}(${X} ${al < 0 ? '+' : '−'} ${fmt(Math.abs(al))})² ${be < 0 ? '−' : '+'} ${fmt(Math.abs(be))} · <span class="c5">sommet (${fmt(al)} ; ${fmt(be)})</span></div>
        <div class="note">${a > 0 ? `Tournée vers le haut : minimum ${fmt(be)} atteint en ${X} = ${fmt(al)}.` : `Tournée vers le bas : maximum ${fmt(be)} atteint en ${X} = ${fmt(al)}.`}</div>`;
    }
    update();
    const set = v => { Object.assign(st, v); for (const k in v) s[k].value = v[k]; update(); };
    return {
      preset: name => ({
        'delta-pos': () => set({ a: 1, b: -1, c: -6 }), 'delta-zero': () => set({ a: 1, b: -4, c: 4 }),
        'delta-neg': () => set({ a: 1, b: 2, c: 3 }), 'a-neg': () => set({ a: -1, b: 2, c: 3 }),
      })[name](),
    };
  },

  game: {
    title: 'Le tir parabolique',
    intro: 'Calcule des discriminants, des sommets et des racines, et lis des paraboles.',
    generate(d) {
      const type = pick(d < 0.3 ? ['delta', 'count', 'graph'] : d < 0.7 ? ['delta', 'vertex', 'count', 'roots', 'graph'] : ['roots', 'vertex', 'graph', 'max']);
      if (type === 'delta' || type === 'count') {
        const a = randNZ(-3, 3), b = rand(-6, 6), c = rand(-6, 6), dl = b * b - 4 * a * c;
        const f = `<div class="formula"><i>f</i>(${X}) = ${poly([[a, X2], [b, X], [c, '']])}</div>`;
        const calc = `${D} = (${b})² − 4×${a < 0 ? `(${a})` : a}×${c < 0 ? `(${c})` : c} = ${b * b} − ${4 * a * c < 0 ? `(${4 * a * c})` : 4 * a * c} = ${dl}`;
        return type === 'delta'
          ? { type: 'number', prompt: `Calcule le discriminant ${D} de ${f}`, answer: dl, explain: calc + '.' }
          : { type: 'choice', prompt: `Combien de racines réelles a ${f}`, choices: ['0', '1', '2'], answer: dl < 0 ? 0 : dl === 0 ? 1 : 2,
              explain: `${calc} ${dl < 0 ? '&lt; 0 → aucune racine.' : dl === 0 ? '= 0 → une racine double.' : '&gt; 0 → deux racines.'}` };
      }
      if (type === 'vertex') {
        const a = randNZ(-3, 3), al = rand(-4, 4), b = -2 * a * al, c = rand(-6, 6);
        return { type: 'number', prompt: `Quelle est l'abscisse du <b>sommet</b> de <div class="formula"><i>f</i>(${X}) = ${poly([[a, X2], [b, X], [c, '']])}</div>`, answer: al,
          explain: `${X} = −${F('<i>b</i>', '2<i>a</i>')} = −${F(fmt(b), fmt(2 * a))} = ${al}.` };
      }
      if (type === 'roots' || type === 'max') {
        let r1 = rand(-6, 5), r2 = rand(r1 + 1, 7);
        const a = type === 'max' ? -1 : pick([1, 1, 2, -1]), b = -a * (r1 + r2), c = a * r1 * r2;
        if (type === 'max') {
          const al = (r1 + r2) / 2, be = -(al - r1) * (al - r2);
          return { type: 'number', prompt: `Une balle suit la trajectoire <i>h</i>(${X}) = ${poly([[a, X2], [b, X], [c, '']])}. Quelle est sa <b>hauteur maximale</b> ?`, answer: be, tol: 1e-6,
            explain: `Le sommet est en ${X} = −${F('<i>b</i>', '2<i>a</i>')} = ${fmt(al)}, et <i>h</i>(${fmt(al)}) = ${fmt(be)}.` };
        }
        const dl = b * b - 4 * a * c;
        return { type: 'number', prompt: `Donne la <b>plus grande racine</b> de <div class="formula">${poly([[a, X2], [b, X], [c, '']])} = 0</div>`, answer: r2,
          explain: `${D} = ${dl}, √${D} = ${Math.sqrt(dl)}. Racines : ${F(`${-b} ± ${Math.sqrt(dl)}`, 2 * a)}, soit ${r1} et ${r2}. Forme factorisée : ${a === 1 ? '' : a === -1 ? '−' : a}(${poly([[1, X], [-r1, '']])})(${poly([[1, X], [-r2, '']])}).` };
      }
      const a = pick([-1.5, -1, -0.5, 0.5, 1, 1.5]), al = rand(-3, 3), be = pick([-3, -2, 2, 3, 0]) * (Math.random() < 0.5 ? 1 : -1);
      const dl = be === 0 ? 0 : -be / a > 0 ? 1 : -1;
      const opts = ['<i>a</i> &gt; 0 et Δ &gt; 0', '<i>a</i> &gt; 0 et Δ &lt; 0', '<i>a</i> &lt; 0 et Δ &gt; 0', '<i>a</i> &lt; 0 et Δ &lt; 0'];
      if (dl === 0) {
        return { type: 'choice', prompt: 'Combien de racines a la fonction représentée ?', choices: ['0', '1', '2'], answer: 1,
          render: box => ML.gamePlot(box, { xmin: -7, xmax: 7, ymin: -7, ymax: 7 }, p => { p.grid(); p.fn(x => a * (x - al) ** 2, { color: p.col.c1, width: 3 }); }),
          explain: 'Le sommet touche l\'axe horizontal : une racine double (Δ = 0).' };
      }
      const ans = (a > 0 ? 0 : 2) + (dl > 0 ? 0 : 1);
      return { type: 'choice', prompt: 'Que peut-on dire de cette parabole ?', choices: opts, answer: ans,
        render: box => ML.gamePlot(box, { xmin: -7, xmax: 7, ymin: -7, ymax: 7 }, p => { p.grid(); p.fn(x => a * (x - al) ** 2 + be, { color: p.col.c1, width: 3 }); }),
        explain: `Elle est tournée vers le ${a > 0 ? 'haut (<i>a</i> &gt; 0)' : 'bas (<i>a</i> &lt; 0)'} et ${dl > 0 ? 'coupe l\'axe deux fois (Δ &gt; 0)' : 'ne touche pas l\'axe (Δ &lt; 0)'}.` };
    },
  },
});
})();
