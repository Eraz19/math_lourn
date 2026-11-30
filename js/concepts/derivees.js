(() => {
const { frac: F, rand, randNZ, pick, poly, fmt, shuffle, X } = ML;
const FUNCS = [
  { name: '<i>x</i>²', f: x => x * x, df: x => 2 * x, dname: '2<i>x</i>' },
  { name: '<i>x</i>³ − 3<i>x</i>', f: x => x ** 3 - 3 * x, df: x => 3 * x * x - 3, dname: '3<i>x</i>² − 3' },
  { name: 'sin <i>x</i>', f: Math.sin, df: Math.cos, dname: 'cos <i>x</i>' },
  { name: 'e<sup><i>x</i></sup>', f: Math.exp, df: Math.exp, dname: 'e<sup><i>x</i></sup>' },
];

ML.register({
  id: 'derivees', icon: '🎢', title: 'Dérivées', category: 'Analyse', pos: [4, 3.2],
  summary: 'La pente d\'une courbe en chaque point : la vitesse du changement.',
  prereqs: [
    { id: 'fonctions', why: 'La dérivée généralise la pente d\'une droite à n\'importe quelle courbe.' },
    { id: 'suites', why: 'La dérivée est une limite : celle des pentes des sécantes quand les points se rapprochent.' },
  ],
  vizHint: 'Fais glisser le point sur la courbe. Réduis h : la sécante (rose) se colle à la tangente (verte). Active « tracer f′ » pour voir la pente devenir une nouvelle courbe.',
  theory: `
    <h2>Pente moyenne : la sécante</h2>
    <p>Une voiture parcourt 120 km en 2 h : sa vitesse <b>moyenne</b> est 60 km/h. Pour une fonction <i>f</i> entre <i>a</i> et <i>a</i> + <i>h</i>, c'est le <b>taux de variation</b>, la pente de la droite qui relie les deux points (la <em>sécante</em>) :</p>
    <div class="formula">${F('<i>f</i>(<i>a</i> + <i>h</i>) − <i>f</i>(<i>a</i>)', '<i>h</i>')}</div>

    <h2>Pente instantanée : la tangente</h2>
    <p>Mais quelle est la vitesse <b>à un instant précis</b> ? On rapproche les deux points : on fait tendre <i>h</i> vers 0. La sécante devient la <b>tangente</b>. <button data-preset="limite">Faire tendre h vers 0</button></p>
    <div class="def">Le <b>nombre dérivé</b> de <i>f</i> en <i>a</i> est la limite <span class="m"><i>f</i>′(<i>a</i>) = lim<sub><i>h</i>→0</sub> ${F('<i>f</i>(<i>a</i> + <i>h</i>) − <i>f</i>(<i>a</i>)', '<i>h</i>')}</span>. C'est la pente de la tangente à la courbe au point d'abscisse <i>a</i>.</div>
    <div class="example">Pour <i>f</i>(${X}) = ${X}² : ${F('(<i>a</i>+<i>h</i>)² − <i>a</i>²', '<i>h</i>')} = ${F('2<i>ah</i> + <i>h</i>²', '<i>h</i>')} = 2<i>a</i> + <i>h</i> → 2<i>a</i>. Donc <i>f</i>′(<i>a</i>) = 2<i>a</i>.</div>

    <h2>La fonction dérivée</h2>
    <p>En calculant la pente en chaque point, on obtient une nouvelle fonction <i>f</i>′. <button data-preset="trace">Tracer f′</button></p>
    <div class="formula">
      (<i>c</i>)′ = 0 &nbsp;&nbsp; (${X})′ = 1 &nbsp;&nbsp; (${X}<sup><i>n</i></sup>)′ = <i>n</i>${X}<sup><i>n</i>−1</sup><br>
      (<i>u</i> + <i>v</i>)′ = <i>u</i>′ + <i>v</i>′ &nbsp;&nbsp; (<i>k</i>·<i>u</i>)′ = <i>k</i>·<i>u</i>′<br>
      (e<sup>${X}</sup>)′ = e<sup>${X}</sup> &nbsp;&nbsp; (sin ${X})′ = cos ${X} &nbsp;&nbsp; (cos ${X})′ = −sin ${X} &nbsp;&nbsp; (ln ${X})′ = ${F(1, X)}
    </div>
    <div class="example">(3${X}⁴ − 5${X}² + 7)′ = 12${X}³ − 10${X}.</div>

    <h2>À quoi ça sert : lire les variations</h2>
    <ul>
      <li><i>f</i>′ &gt; 0 : <i>f</i> <b>monte</b> ; <i>f</i>′ &lt; 0 : <i>f</i> <b>descend</b>.</li>
      <li><i>f</i>′ = 0 : tangente horizontale, souvent un <b>maximum</b> ou un <b>minimum</b>. <button data-preset="max">Trouver un maximum</button></li>
    </ul>
    <p>C'est l'outil de l'<b>optimisation</b> : trouver la forme de canette qui utilise le moins de métal, le prix qui maximise le bénéfice, le chemin le plus rapide…</p>
    <div class="insight">💡 En physique, la vitesse est la dérivée de la position, et l'accélération la dérivée de la vitesse. L'opération inverse de la dérivation, c'est l'<b>intégration</b>.</div>`,
  bigPicture: `<p>Newton et Leibniz ont inventé le calcul différentiel au XVIIᵉ siècle (et se sont disputé la paternité pendant des années). Avec lui, Newton a expliqué le mouvement des planètes. Les <b>équations différentielles</b> (qui relient une fonction à ses dérivées) décrivent aujourd'hui presque toute la physique, et la « descente de gradient », qui entraîne les intelligences artificielles, est une affaire de dérivées.</p>`,

  viz(root) {
    const st = { k: 1, h: 1.5, trace: false };
    const fn = () => FUNCS[st.k];
    const A = { x: -1.5, y: 0, constrain: x => { x = Math.max(-3.6, Math.min(3.6, x)); return [x, fn().f(x)]; } };
    const top = ML.el('div', { class: 'viz-top' }); root.append(top);
    const seg = ML.segmented(top, FUNCS.map((f, i) => ({ value: String(i), label: f.name })), String(st.k), v => { st.k = +v; update(); });
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -4, xmax: 4, ymin: -4, ymax: 6 }, p => {
      const { f, df } = fn(), a = A.x, h = st.h;
      A.y = f(a);
      p.grid();
      if (st.trace) {
        p.fn(df, { color: ML.alpha(p.col.c5, 0.25), width: 2, dash: [4, 5] });
        p.fn(df, { color: p.col.c5, width: 3, to: a });
        p.point(a, df(a), { color: p.col.c5, r: 5, label: 'f′', labelPos: 'se' });
        p.seg(a, f(a), a, df(a), { color: ML.alpha(p.col.c5, 0.5), width: 1, dash: [3, 3] });
      }
      p.fn(f, { color: p.col.c1, width: 3 });
      const ms = (f(a + h) - f(a)) / h;
      p.line(a, f(a), ms, { color: p.col.c4, width: 2, dash: [7, 5] });
      p.line(a, f(a), df(a), { color: p.col.c3, width: 2.5 });
      p.point(a + h, f(a + h), { color: p.col.c4, r: 5 });
      p.point(a, f(a), { color: p.col.c1, r: 8 });
    });
    plot.draggable([A], update);
    const ctrls = ML.ctrls(root);
    const sh = ML.slider(ctrls, { label: 'écart <i>h</i>', min: 0.01, max: 2.5, step: 0.01, value: st.h, onInput: v => { st.h = v; update(); } });
    const tt = ML.toggle(ctrls, '<span class="c5">Tracer la fonction dérivée <i>f</i>′</span>', st.trace, v => { st.trace = v; update(); });
    const out = ML.readout(root);
    function update() {
      plot.draw();
      const { f, df, name, dname } = fn(), a = A.x, h = st.h, ms = (f(a + h) - f(a)) / h, m = df(a);
      out.innerHTML = `<div><i>f</i>(${X}) = ${name} &nbsp;→&nbsp; <i>f</i>′(${X}) = <span class="c5">${dname}</span></div>
        <div><span class="c4">Pente de la sécante</span> = ${F(`<i>f</i>(${fmt(a + h)}) − <i>f</i>(${fmt(a)})`, fmt(h))} = <b>${fmt(ms, 3)}</b></div>
        <div class="big"><span class="c3">Pente de la tangente</span> <i>f</i>′(${fmt(a)}) = ${fmt(m, 3)}</div>
        <div class="note">Écart sécante/tangente : ${fmt(Math.abs(ms - m), 3)}. ${Math.abs(m) < 0.05 ? 'Tangente horizontale : extremum possible !' : m > 0 ? 'f′ > 0 : la courbe monte ici.' : 'f′ < 0 : la courbe descend ici.'}</div>`;
    }
    update();
    return {
      preset(name) {
        if (name === 'limite') ML.tween(2.2, 0.01, 2500, v => { st.h = v; sh.value = v; update(); });
        if (name === 'trace') { st.trace = true; tt.value = true; ML.tween(-3.6, 3.6, 4000, v => { A.x = v; update(); }); }
        if (name === 'max') { st.k = 1; seg.set('1'); st.h = 0.5; sh.value = 0.5; ML.tween(-2.5, -1, 1500, v => { A.x = v; update(); }); }
      },
    };
  },

  game: {
    title: 'Les montagnes russes',
    intro: 'Dérive des fonctions, calcule des pentes et lis le sens de variation sur un graphique.',
    generate(d) {
      const type = pick(d < 0.3 ? ['power', 'sign', 'linear'] : d < 0.7 ? ['poly', 'sign', 'choiceD', 'speed'] : ['crit', 'poly', 'choiceD', 'sign', 'speed']);
      if (type === 'linear') {
        const a = randNZ(-9, 9), b = rand(-9, 9);
        return { type: 'number', prompt: `Soit <i>f</i>(${X}) = ${poly([[a, X], [b, '']])}. Que vaut <i>f</i>′(${rand(-5, 5)}) ?`, answer: a,
          explain: `Une droite a la même pente partout : <i>f</i>′(${X}) = ${a}.` };
      }
      if (type === 'power') {
        const a = randNZ(-4, 5), n = rand(2, 4), x = rand(-3, 3);
        return { type: 'number', prompt: `Soit <i>f</i>(${X}) = ${poly([[a, `${X}<sup>${n}</sup>`]])}. Calcule <i>f</i>′(${x}).`, answer: a * n * x ** (n - 1),
          explain: `<i>f</i>′(${X}) = ${poly([[a * n, n - 1 > 1 ? `${X}<sup>${n - 1}</sup>` : X]])}, donc <i>f</i>′(${x}) = ${a * n} × ${x < 0 ? `(${x})` : x}${n - 1 > 1 ? `<sup>${n - 1}</sup>` : ''} = ${a * n * x ** (n - 1)}.` };
      }
      if (type === 'poly') {
        const a = randNZ(-3, 3), b = rand(-6, 6), c = rand(-9, 9), x = rand(-4, 4);
        return { type: 'number', prompt: `Soit <i>f</i>(${X}) = ${poly([[a, X + '²'], [b, X], [c, '']])}. Calcule <i>f</i>′(${x}).`, answer: 2 * a * x + b,
          explain: `<i>f</i>′(${X}) = ${poly([[2 * a, X], [b, '']])}, donc <i>f</i>′(${x}) = ${2 * a}×${x < 0 ? `(${x})` : x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${2 * a * x + b}.` };
      }
      if (type === 'crit') {
        const a = randNZ(-3, 3), x0 = rand(-5, 5), b = -2 * a * x0, c = rand(-9, 9);
        return { type: 'number', prompt: `En quelle valeur de ${X} la fonction <i>f</i>(${X}) = ${poly([[a, X + '²'], [b, X], [c, '']])} atteint-elle son ${a > 0 ? 'minimum' : 'maximum'} ?`, answer: x0,
          explain: `<i>f</i>′(${X}) = ${poly([[2 * a, X], [b, '']])} = 0 ⟺ ${X} = ${x0}. La tangente y est horizontale.` };
      }
      if (type === 'speed') {
        const k = rand(1, 5), t = rand(1, 6);
        return { type: 'number', prompt: `Une bille tombe : la distance parcourue est <i>d</i>(<i>t</i>) = ${k === 1 ? '' : k}<i>t</i>² mètres. Quelle est sa <b>vitesse</b> à <i>t</i> = ${t} s (en m/s) ?`, answer: 2 * k * t,
          explain: `La vitesse est la dérivée de la position : <i>v</i>(<i>t</i>) = ${2 * k}<i>t</i>, donc <i>v</i>(${t}) = ${2 * k * t} m/s.` };
      }
      if (type === 'choiceD') {
        const items = shuffle([
          ['<i>x</i>³', ['3<i>x</i>²', '<i>x</i>²', '3<i>x</i>', '<i>x</i>⁴/4']],
          ['5<i>x</i>² + 2<i>x</i>', ['10<i>x</i> + 2', '5<i>x</i> + 2', '10<i>x</i>', '10<i>x</i>² + 2']],
          ['sin <i>x</i>', ['cos <i>x</i>', '−cos <i>x</i>', '−sin <i>x</i>', 'tan <i>x</i>']],
          ['e<sup><i>x</i></sup>', ['e<sup><i>x</i></sup>', '<i>x</i>e<sup><i>x</i>−1</sup>', 'e', 'ln <i>x</i>']],
          ['7', ['0', '7', '1', '7<i>x</i>']],
        ]);
        const [f, opts] = items[0], choices = shuffle(opts);
        return { type: 'choice', prompt: `Quelle est la dérivée de <div class="formula"><i>f</i>(${X}) = ${f}</div>`, choices, answer: choices.indexOf(opts[0]),
          explain: `<i>f</i>′(${X}) = ${opts[0]}.` };
      }
      const A = rand(1, 3), ph = Math.random() * 6, kind = rand(0, 2);
      const base = Math.PI / 2 - ph;
      let x0 = kind === 1 ? base : base + (kind === 0 ? -1.1 : 1.1);
      while (x0 > 3.2) x0 -= 2 * Math.PI; while (x0 < -3.2) x0 += 2 * Math.PI;
      const der = A * Math.cos(x0 + ph), sign = Math.abs(der) < 1e-6 ? 1 : der > 0 ? 0 : 2;
      return { type: 'choice', prompt: 'Au point marqué en jaune, que peut-on dire du nombre dérivé <i>f</i>′(<i>a</i>) ?',
        render: box => ML.gamePlot(box, { xmin: -4, xmax: 4, ymin: -3.6, ymax: 3.6 }, p => {
          p.grid({ labels: false }); p.fn(x => A * Math.sin(x + ph), { color: p.col.c1, width: 3 }); p.point(x0, A * Math.sin(x0 + ph), { color: p.col.c5, r: 8, label: 'a' });
        }, 230),
        choices: ['<i>f</i>′(<i>a</i>) &gt; 0', '<i>f</i>′(<i>a</i>) = 0', '<i>f</i>′(<i>a</i>) &lt; 0'], answer: sign,
        explain: sign === 0 ? 'La courbe monte en ce point : pente positive.' : sign === 1 ? 'C\'est un sommet ou un creux : tangente horizontale, pente nulle.' : 'La courbe descend en ce point : pente négative.' };
    },
  },
});
})();
