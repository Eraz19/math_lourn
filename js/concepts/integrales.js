(() => {
const { frac: F, fracS, rand, pick, fmt, shuffle, X } = ML;
const FUNCS = [
  { name: '<i>x</i>²/4', f: x => x * x / 4, F: x => x ** 3 / 12 },
  { name: '2 + sin <i>x</i>', f: x => 2 + Math.sin(x), F: x => 2 * x - Math.cos(x) },
  { name: '3 − <i>x</i>', f: x => 3 - x, F: x => 3 * x - x * x / 2 },
  { name: '√(<i>x</i> + 1)', f: x => Math.sqrt(x + 1), F: x => 2 / 3 * (x + 1) ** 1.5 },
];
const INT = (a, b) => `∫<sub>${a}</sub><sup>${b}</sup>`;

ML.register({
  id: 'integrales', icon: '🏔️', title: 'Intégrales', category: 'Analyse', pos: [5, 3.2],
  summary: 'L\'aire sous une courbe, et le lien magique avec les dérivées.',
  prereqs: [
    { id: 'derivees', why: 'Théorème fondamental : intégrer, c\'est l\'opération inverse de dériver (via les primitives).' },
    { id: 'suites', why: 'L\'intégrale est la limite d\'une suite de sommes de rectangles de plus en plus fins.' },
  ],
  vizHint: 'Augmente le nombre de rectangles : la somme se rapproche de l\'aire exacte. Fais glisser les bornes a et b sur l\'axe horizontal.',
  theory: `
    <h2>Mesurer l'aire sous une courbe</h2>
    <p>Comment calculer l'aire d'une zone aux bords courbes ? Idée d'Archimède : la découper en morceaux simples… des <b>rectangles</b>.</p>
    <p>On découpe [<i>a</i> ; <i>b</i>] en <i>n</i> bandes de largeur <span class="m">Δ${X} = ${F('<i>b</i> − <i>a</i>', '<i>n</i>')}</span>, et on additionne les aires des rectangles (hauteur = valeur de <i>f</i>) : c'est une <b>somme de Riemann</b>. <button data-preset="n4">4 rectangles</button></p>
    <div class="formula"><i>S<sub>n</sub></i> = <i>f</i>(${X}<sub>1</sub>)Δ${X} + <i>f</i>(${X}<sub>2</sub>)Δ${X} + … + <i>f</i>(${X}<sub><i>n</i></sub>)Δ${X}</div>

    <h2>Passer à la limite</h2>
    <p>Plus les rectangles sont fins, plus l'approximation est bonne. <button data-preset="n100">Passer à 100 rectangles</button></p>
    <div class="def">L'<b>intégrale</b> de <i>f</i> entre <i>a</i> et <i>b</i> est la limite des sommes de Riemann quand <i>n</i> → ∞ : <span class="m">${INT('<i>a</i>', '<i>b</i>')} <i>f</i>(${X}) d${X}</span>. Le signe ∫ est un S allongé pour « somme », et d${X} rappelle les largeurs infinitésimales.</div>
    <p>Si la courbe passe sous l'axe, l'aire compte <b>négativement</b> : c'est une aire <em>algébrique</em>. <button data-preset="signe">Voir une aire négative</button></p>

    <h2>Le théorème fondamental</h2>
    <p>Calculer des limites de sommes serait épuisant. Heureusement, il existe un raccourci extraordinaire :</p>
    <div class="def">Si <i>F</i> est une <b>primitive</b> de <i>f</i> (c'est-à-dire <i>F</i>′ = <i>f</i>), alors <span class="m">${INT('<i>a</i>', '<i>b</i>')} <i>f</i>(${X}) d${X} = <i>F</i>(<i>b</i>) − <i>F</i>(<i>a</i>)</span>.</div>
    <p>Intuition : si <i>f</i> est une vitesse, l'aire sous sa courbe est la distance parcourue, c'est-à-dire la variation de la position <i>F</i>, dont la dérivée est la vitesse.</p>
    <div class="formula">Primitives : &nbsp; ${X}<sup><i>n</i></sup> → ${F(X + '<sup><i>n</i>+1</sup>', '<i>n</i> + 1')} &nbsp;&nbsp; e<sup>${X}</sup> → e<sup>${X}</sup> &nbsp;&nbsp; cos ${X} → sin ${X} &nbsp;&nbsp; sin ${X} → −cos ${X} &nbsp;&nbsp; ${F(1, X)} → ln ${X}</div>
    <div class="example">${INT(0, 3)} ${X}² d${X} = [${F(X + '³', 3)}]<sub>0</sub><sup>3</sup> = ${F(27, 3)} − 0 = 9.</div>

    <h2>Applications</h2>
    <ul>
      <li><b>Distance</b> à partir d'une vitesse, <b>travail</b> d'une force, <b>énergie</b> consommée.</li>
      <li><b>Volumes</b> : en additionnant des tranches infiniment fines.</li>
      <li><b>Probabilités continues</b> : la probabilité qu'une mesure tombe entre <i>a</i> et <i>b</i> est l'aire sous la courbe de densité (comme la courbe en cloche).</li>
      <li><b>Moyenne</b> d'une fonction : ${F(1, '<i>b</i> − <i>a</i>')} ${INT('<i>a</i>', '<i>b</i>')} <i>f</i>.</li>
    </ul>
    <div class="insight">💡 Dérivée et intégrale sont les deux faces d'une même pièce : l'une découpe le changement en morceaux instantanés, l'autre les additionne pour retrouver le tout.</div>`,
  bigPicture: `<p>Tu as atteint le sommet de ce parcours ! Le théorème fondamental de l'analyse relie les <b>suites</b> (sommes et limites), les <b>fonctions</b>, les <b>dérivées</b> et la géométrie (aires). La suite du voyage : équations différentielles, séries de Fourier, intégrales multiples, probabilités continues… Toutes reposent sur ce que tu viens d'apprendre.</p>`,

  viz(root) {
    const st = { k: 0, n: 6, method: 'mid' };
    const fn = () => FUNCS[st.k];
    const onAxis = x => [Math.max(-0.5, Math.min(5.5, Math.round(x * 4) / 4)), 0];
    const A = { x: 0.5, y: 0, constrain: onAxis }, B = { x: 4, y: 0, constrain: onAxis };
    const top = ML.el('div', { class: 'viz-top' }); root.append(top);
    const seg = ML.segmented(top, FUNCS.map((f, i) => ({ value: String(i), label: f.name })), '0', v => { st.k = +v; update(); });
    const sample = (x0, dx) => st.method === 'left' ? x0 : st.method === 'right' ? x0 + dx : x0 + dx / 2;
    const riemann = () => {
      const { f } = fn(), dx = (B.x - A.x) / st.n;
      let s = 0;
      for (let i = 0; i < st.n; i++) s += f(sample(A.x + i * dx, dx)) * dx;
      return s;
    };
    const plot = new ML.Plot(ML.vizCanvas(root, 320), { xmin: -1, xmax: 6, ymin: -2.5, ymax: 4.5 }, p => {
      const { f } = fn(), dx = (B.x - A.x) / st.n;
      p.grid();
      p.fillUnder(f, A.x, B.x, ML.alpha(p.col.c3, 0.18));
      for (let i = 0; i < st.n; i++) {
        const x0 = A.x + i * dx, hgt = f(sample(x0, dx));
        if (!isFinite(hgt)) continue;
        const col = hgt >= 0 ? p.col.c1 : p.col.c4;
        p.polygon([[x0, 0], [x0 + dx, 0], [x0 + dx, hgt], [x0, hgt]], { fill: ML.alpha(col, 0.3), stroke: col, width: st.n > 40 ? 0.5 : 1.2 });
      }
      p.fn(f, { color: p.col.c5, width: 3 });
      p.point(A.x, 0, { color: p.col.c2, r: 8, label: 'a', labelPos: 'sw' });
      p.point(B.x, 0, { color: p.col.c2, r: 8, label: 'b', labelPos: 'se' });
    });
    plot.draggable([A, B], update);
    const ctrls = ML.ctrls(root);
    const sn = ML.slider(ctrls, { label: 'rectangles <i>n</i>', min: 1, max: 100, step: 1, value: st.n, onInput: v => { st.n = v; update(); } });
    const segM = ML.segmented(ctrls, [{ value: 'left', label: 'Gauche' }, { value: 'mid', label: 'Milieu' }, { value: 'right', label: 'Droite' }], st.method, v => { st.method = v; update(); });
    const out = ML.readout(root);
    function update() {
      plot.draw();
      const { F: P, name } = fn(), exact = P(B.x) - P(A.x), s = riemann();
      out.innerHTML = `<div><i>f</i>(${X}) = ${name} &nbsp;·&nbsp; Δ${X} = ${F(`${fmt(B.x)} − ${fmt(A.x)}`, st.n)} = ${fmt((B.x - A.x) / st.n, 3)}</div>
        <div><span class="c1">Somme des ${st.n} rectangle${st.n > 1 ? 's' : ''}</span> : <b>${fmt(s, 4)}</b></div>
        <div class="big"><span class="c3">${INT(fmt(A.x), fmt(B.x))} <i>f</i>(${X}) d${X} = <i>F</i>(${fmt(B.x)}) − <i>F</i>(${fmt(A.x)}) = ${fmt(exact, 4)}</span></div>
        <div class="note">Erreur : ${fmt(Math.abs(s - exact), 4)} ${st.n >= 50 ? '— presque parfait !' : '— augmente n pour la réduire.'}</div>`;
    }
    update();
    const setN = n => { st.n = n; sn.value = n; update(); };
    return {
      preset(name) {
        if (name === 'n4') setN(4);
        if (name === 'n100') ML.tween(st.n, 100, 2500, v => setN(Math.round(v)));
        if (name === 'signe') { st.k = 2; seg.set('2'); A.x = 0; B.x = 5; segM.set('mid'); st.method = 'mid'; setN(10); }
      },
    };
  },

  game: {
    title: 'L\'arpenteur des courbes',
    intro: 'Estime des aires, trouve des primitives et calcule des intégrales.',
    generate(d) {
      const type = pick(d < 0.3 ? ['rect', 'triangle', 'estimate'] : d < 0.7 ? ['prim', 'power', 'riemann', 'estimate'] : ['power', 'prim', 'sin', 'odd', 'riemann']);
      if (type === 'rect') {
        const k = rand(1, 6), a = rand(0, 3), b = a + rand(1, 5);
        return { type: 'number', prompt: `Calcule <div class="formula">${INT(a, b)} ${k} d${X}</div>`, answer: k * (b - a),
          render: box => ML.gamePlot(box, { xmin: -1, xmax: 9, ymin: -1, ymax: 7 }, p => { p.grid(); p.fillUnder(() => k, a, b, ML.alpha(p.col.c3, 0.35)); p.fn(() => k, { color: p.col.c5 }); }, 200),
          explain: `C'est un rectangle de largeur ${b - a} et de hauteur ${k} : aire = ${k * (b - a)}.` };
      }
      if (type === 'triangle') {
        const b = rand(2, 8);
        return { type: 'number', prompt: `Calcule <div class="formula">${INT(0, b)} ${X} d${X}</div>`, answer: b * b / 2,
          render: box => ML.gamePlot(box, { xmin: -1, xmax: 9, ymin: -1, ymax: 9 }, p => { p.grid(); p.fillUnder(x => x, 0, b, ML.alpha(p.col.c3, 0.35)); p.fn(x => x, { color: p.col.c5 }); }, 200),
          explain: `C'est un triangle de base ${b} et de hauteur ${b} : ${F(`${b} × ${b}`, 2)} = ${fmt(b * b / 2)}. (Ou : [${F(X + '²', 2)}]<sub>0</sub><sup>${b}</sup> = ${fmt(b * b / 2)}.)` };
      }
      if (type === 'estimate') {
        const f = pick([[x => 1 + Math.sin(x) * 0.8 + x * 0.3, '1 + 0,8 sin x + 0,3x', x => x + 0.15 * x * x - 0.8 * Math.cos(x)], [x => 0.4 * x * x - 2 * x + 4, '0,4x² − 2x + 4', x => 0.4 / 3 * x ** 3 - x * x + 4 * x]]);
        const a = 0, b = rand(3, 5), exact = f[2](b) - f[2](a);
        const vals = shuffle([exact, exact * 0.5, exact * 1.6, exact * 2.4]);
        return { type: 'choice', prompt: 'Chaque carreau du quadrillage a une aire de 1. Quelle est la meilleure estimation de l\'aire verte ?',
          render: box => ML.gamePlot(box, { xmin: -0.5, xmax: 6, ymin: -0.5, ymax: 6 }, p => { p.grid({ xstep: 1, ystep: 1 }); p.fillUnder(f[0], a, b, ML.alpha(p.col.c3, 0.4)); p.fn(f[0], { color: p.col.c5 }); }, 230),
          choices: vals.map(v => '≈ ' + fmt(v, 1)), answer: vals.indexOf(exact),
          explain: `L'aire exacte est ${fmt(exact, 2)}. Astuce : compte les carreaux entiers, puis regroupe les morceaux.` };
      }
      if (type === 'prim') {
        const items = shuffle([
          ['2<i>x</i>', ['<i>x</i>²', '2', '2<i>x</i>²', '<i>x</i>²/2']],
          ['<i>x</i>²', ['<i>x</i>³/3', '2<i>x</i>', '<i>x</i>³', '3<i>x</i>²']],
          ['cos <i>x</i>', ['sin <i>x</i>', '−sin <i>x</i>', '−cos <i>x</i>', 'cos² <i>x</i>']],
          ['e<sup><i>x</i></sup>', ['e<sup><i>x</i></sup>', 'e<sup><i>x</i>+1</sup>/(<i>x</i>+1)', '<i>x</i>e<sup><i>x</i></sup>', 'ln <i>x</i>']],
          ['1/<i>x</i>', ['ln <i>x</i>', '−1/<i>x</i>²', 'e<sup><i>x</i></sup>', '<i>x</i>']],
        ]);
        const [f, opts] = items[0], choices = shuffle(opts);
        return { type: 'choice', prompt: `Quelle fonction <i>F</i> est une <b>primitive</b> de <i>f</i>(${X}) = ${f} (c'est-à-dire <i>F</i>′ = <i>f</i>) ?`, choices, answer: choices.indexOf(opts[0]),
          explain: `On vérifie en dérivant : (${opts[0]})′ = ${f}.` };
      }
      if (type === 'power') {
        const a = rand(0, 2), b = a + rand(1, 3);
        return { type: 'number', placeholder: 'ex. 26/3', prompt: `Calcule <div class="formula">${INT(a, b)} ${X}² d${X}</div>`, answer: (b ** 3 - a ** 3) / 3, tol: 1e-6,
          explain: `Primitive ${F(X + '³', 3)} : ${F(b ** 3, 3)} − ${F(a ** 3, 3)} = ${fracS(b ** 3 - a ** 3, 3)}.` };
      }
      if (type === 'sin') {
        return { type: 'number', prompt: `Calcule <div class="formula">${INT(0, 'π')} sin ${X} d${X}</div>`, answer: 2,
          explain: `Primitive −cos ${X} : −cos π − (−cos 0) = 1 + 1 = 2. L'arche du sinus a une aire de 2 exactement !` };
      }
      if (type === 'odd') {
        const k = rand(1, 4);
        return { type: 'choice', prompt: `Que vaut <div class="formula">${INT('−' + k, k)} ${X}³ d${X}</div>`, choices: ['0', fmt(k ** 4 / 2), fmt(k ** 4), '−' + fmt(k ** 4 / 2)], answer: 0,
          render: box => ML.gamePlot(box, { xmin: -5, xmax: 5, ymin: -8, ymax: 8 }, p => { p.grid(); p.fillUnder(x => x ** 3 / 8, -k, k, ML.alpha(p.col.c3, 0.35)); p.fn(x => x ** 3 / 8, { color: p.col.c5 }); }, 200),
          explain: `La courbe est symétrique par rapport à l'origine : l'aire négative à gauche compense exactement l'aire positive à droite. [${F(X + '⁴', 4)}]<sub>−${k}</sub><sup>${k}</sup> = 0.` };
      }
      const b = pick([4, 6]), n = b;
      const sum = Array.from({ length: n }, (_, i) => i).reduce((s, i) => s + i, 0);
      return { type: 'number', prompt: `On approche ${INT(0, b)} ${X} d${X} avec <b>${n} rectangles</b> de largeur 1, en prenant la hauteur à <b>gauche</b> de chaque rectangle. Que vaut cette somme ?`, answer: sum,
        explain: `Hauteurs : ${Array.from({ length: n }, (_, i) => i).join(' + ')} = ${sum}. L'aire exacte est ${b * b / 2} : la méthode « gauche » sous-estime une fonction croissante.` };
    },
  },
});
})();
