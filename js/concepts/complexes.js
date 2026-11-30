(() => {
const { frac: F, rand, randNZ, pick, fmt, cx, shuffle } = ML;
const I = '<i>i</i>';
const deg = r => fmt(r * 180 / Math.PI, 1) + '°';

ML.register({
  id: 'complexes', icon: '🌌', title: 'Nombres complexes', category: 'Nombres', pos: [4, 1],
  summary: 'Un nombre i tel que i² = −1 : multiplier devient tourner.',
  prereqs: [
    { id: 'quadratique', why: 'Quand Δ &lt; 0, les racines existent quand même… à condition d\'accepter √(−1).' },
    { id: 'vecteurs', why: 'Un complexe est un point/vecteur du plan ; l\'addition est celle des vecteurs.' },
    { id: 'trigo', why: 'La forme polaire utilise le module et l\'angle : <i>z</i> = <i>r</i>(cos θ + <i>i</i> sin θ).' },
  ],
  vizHint: 'Fais glisser z₁ (bleu) et z₂ (orange). En mode multiplication, les angles s\'additionnent et les longueurs se multiplient. Essaie z₂ = i !',
  theory: `
    <h2>Inventer √(−1)</h2>
    <p>L'équation <span class="m"><i>x</i>² + 1 = 0</span> n'a pas de solution réelle (Δ = −4 &lt; 0). Au XVIᵉ siècle, des mathématiciens italiens osent quand même calculer avec un nombre « imaginaire » :</p>
    <div class="def">${I} est un nombre tel que <span class="m">${I}² = −1</span>. Un <b>nombre complexe</b> s'écrit <span class="m"><i>z</i> = <i>a</i> + <i>b</i>${I}</span>, où <i>a</i> est la <em>partie réelle</em> et <i>b</i> la <em>partie imaginaire</em>.</div>
    <p>Avec lui, <b>toute</b> équation du second degré a des solutions : si Δ &lt; 0, les racines sont <span class="m">${F('−<i>b</i> ± <i>i</i>√(−Δ)', '2<i>a</i>')}</span>.</p>

    <h2>Le plan complexe</h2>
    <p><i>a</i> + <i>b</i>${I} est le point de coordonnées (<i>a</i> ; <i>b</i>) : les réels sont sur l'axe horizontal, les « imaginaires purs » sur l'axe vertical.</p>
    <ul>
      <li><b>Addition</b> = addition de vecteurs : (2 + 3${I}) + (1 − ${I}) = 3 + 2${I}. <button data-preset="add">Voir</button></li>
      <li><b>Module</b> |<i>z</i>| = √(<i>a</i>² + <i>b</i>²) : la distance à l'origine.</li>
      <li><b>Argument</b> θ : l'angle avec l'axe horizontal.</li>
    </ul>

    <h2>Multiplier, c'est tourner</h2>
    <p>On développe normalement en remplaçant ${I}² par −1 :</p>
    <div class="formula">(<i>a</i> + <i>b</i>${I})(<i>c</i> + <i>d</i>${I}) = (<i>ac</i> − <i>bd</i>) + (<i>ad</i> + <i>bc</i>)${I}</div>
    <p>Mais géométriquement, il se passe quelque chose de magique :</p>
    <div class="def">Quand on multiplie deux complexes, les <b>modules se multiplient</b> et les <b>arguments s'additionnent</b>.</div>
    <p>Multiplier par ${I} (module 1, angle 90°), c'est donc <b>tourner d'un quart de tour</b>. Et ${I} × ${I} = deux quarts de tour = demi-tour = −1 ! <button data-preset="i">Multiplier par i</button> <button data-preset="rot">Tourner de 30°</button></p>
    <div class="example">${I}¹ = ${I}, ${I}² = −1, ${I}³ = −${I}, ${I}⁴ = 1 : un tour complet en 4 étapes.</div>

    <h2>La formule d'Euler</h2>
    <p>Un complexe de module <i>r</i> et d'argument θ s'écrit <span class="m"><i>z</i> = <i>r</i>(cos θ + ${I} sin θ)</span>. Euler a découvert que :</p>
    <div class="formula">e<sup>${I}θ</sup> = cos θ + ${I} sin θ &nbsp;&nbsp;⟹&nbsp;&nbsp; e<sup>${I}π</sup> + 1 = 0</div>
    <p>Cette dernière égalité réunit les cinq nombres les plus importants des mathématiques (0, 1, e, ${I}, π). La règle « les angles s'additionnent » devient simplement e<sup>${I}α</sup> × e<sup>${I}β</sup> = e<sup>${I}(α+β)</sup> : les propriétés des puissances !</p>
    <div class="insight">💡 Les complexes réunissent <b>trigonométrie</b>, <b>exponentielle</b>, <b>vecteurs</b> et <b>équations</b> en une seule structure. C'est l'un des plus beaux carrefours des mathématiques.</div>`,
  bigPicture: `<p>« Imaginaires » à l'origine, les complexes sont aujourd'hui indispensables : électricité (courant alternatif), traitement du signal, mécanique quantique (la fonction d'onde est complexe), et ils dessinent les célèbres fractales comme l'ensemble de Mandelbrot.</p>`,

  viz(root) {
    let mode = 'mul';
    const lim = (x, y) => { const r = Math.hypot(x, y); return r > 2.4 ? [x * 2.4 / r, y * 2.4 / r] : [x, y]; };
    const z1 = { x: 2, y: 1, snap: 0.25, constrain: lim }, z2 = { x: 0.5, y: 1.5, snap: 0.25, constrain: lim };
    const top = ML.el('div', { class: 'viz-top' }); root.append(top);
    const seg = ML.segmented(top, [{ value: 'add', label: 'Addition z₁ + z₂' }, { value: 'mul', label: 'Multiplication z₁ × z₂' }], mode, m => { mode = m; update(); });
    const res = () => mode === 'add' ? [z1.x + z2.x, z1.y + z2.y] : [z1.x * z2.x - z1.y * z2.y, z1.x * z2.y + z1.y * z2.x];
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -6.2, xmax: 6.2, ymin: -6.2, ymax: 6.2, equal: true }, p => {
      p.grid({ xstep: 1, ystep: 1, yFmt: y => fmt(y) + 'i' });
      p.arc(0, 0, 1, 0, 2 * Math.PI, { color: p.col.border, width: 1.5, dash: [3, 4] });
      const [rx, ry] = res();
      if (mode === 'add') {
        p.polygon([[0, 0], [z1.x, z1.y], [rx, ry], [z2.x, z2.y]], { fill: ML.alpha(p.col.c3, 0.08) });
        p.seg(z1.x, z1.y, rx, ry, { color: ML.alpha(p.col.c2, 0.6), dash: [5, 4] });
        p.seg(z2.x, z2.y, rx, ry, { color: ML.alpha(p.col.c1, 0.6), dash: [5, 4] });
      } else {
        const t1 = Math.atan2(z1.y, z1.x), t2 = Math.atan2(z2.y, z2.x);
        p.arc(0, 0, 0.7, 0, t1, { color: p.col.c1, width: 2.5 });
        p.arc(0, 0, 0.95, 0, t2, { color: p.col.c2, width: 2.5 });
        p.arc(0, 0, 1.25, 0, t1 + t2, { color: p.col.c3, width: 2.5 });
      }
      p.arrow(0, 0, rx, ry, { color: p.col.c3, width: 3.5 });
      p.text(rx, ry, mode === 'add' ? 'z₁ + z₂' : 'z₁ × z₂', { dx: 10, dy: -10, align: 'left', color: p.col.c3, font: '700 14px system-ui' });
      p.arrow(0, 0, z1.x, z1.y, { color: p.col.c1 }); p.point(z1.x, z1.y, { color: p.col.c1, r: 7, label: 'z₁' });
      p.arrow(0, 0, z2.x, z2.y, { color: p.col.c2 }); p.point(z2.x, z2.y, { color: p.col.c2, r: 7, label: 'z₂' });
    });
    plot.draggable([z1, z2], update);
    const out = ML.readout(root);
    const polar = (x, y) => `|z| = ${fmt(Math.hypot(x, y))}, θ = ${deg(Math.atan2(y, x))}`;
    function update() {
      plot.draw();
      const [rx, ry] = res();
      out.innerHTML = `<div><span class="c1">z₁ = ${cx(z1.x, z1.y)}</span> <span class="note">(${polar(z1.x, z1.y)})</span></div>
        <div><span class="c2">z₂ = ${cx(z2.x, z2.y)}</span> <span class="note">(${polar(z2.x, z2.y)})</span></div>
        <div class="big c3">${mode === 'add' ? 'z₁ + z₂' : 'z₁ × z₂'} = ${cx(rx, ry)}</div>
        <div class="note">${mode === 'add' ? 'Parties réelles et imaginaires s\'additionnent, comme des vecteurs.'
          : `Modules : ${fmt(Math.hypot(z1.x, z1.y))} × ${fmt(Math.hypot(z2.x, z2.y))} = ${fmt(Math.hypot(rx, ry))} · Angles : ${deg(Math.atan2(z1.y, z1.x))} + ${deg(Math.atan2(z2.y, z2.x))} = ${deg(Math.atan2(z1.y, z1.x) + Math.atan2(z2.y, z2.x))}`}</div>`;
    }
    update();
    const set = (m, a, b) => { mode = m; seg.set(m); Object.assign(z1, a); Object.assign(z2, b); update(); };
    return {
      preset: name => ({
        add: () => set('add', { x: 2, y: 3 }, { x: 1, y: -1 }),
        i: () => set('mul', { x: 2, y: 1 }, { x: 0, y: 1 }),
        rot: () => set('mul', { x: 2, y: 0.5 }, { x: Math.cos(Math.PI / 6), y: Math.sin(Math.PI / 6) }),
      })[name](),
    };
  },

  game: {
    title: 'Voyage dans le plan complexe',
    intro: 'Additionne, multiplie, calcule des modules et des puissances de <i>i</i>.',
    generate(d) {
      const type = pick(d < 0.3 ? ['add', 'powi', 'mod'] : d < 0.7 ? ['mul', 'mod', 'powi', 'conj', 'roti'] : ['mul', 'arg', 'roots', 'roti', 'conj']);
      const a = randNZ(-5, 5), b = randNZ(-5, 5), c = randNZ(-5, 5), e = randNZ(-5, 5);
      const z = (x, y) => `(${cx(x, y)})`;
      if (type === 'add') {
        const part = pick(['réelle', 'imaginaire']);
        return { type: 'number', prompt: `Quelle est la partie <b>${part}</b> de <div class="formula">${z(a, b)} + ${z(c, e)}</div>`, answer: part === 'réelle' ? a + c : b + e,
          explain: `${z(a, b)} + ${z(c, e)} = ${cx(a + c, b + e)}.` };
      }
      if (type === 'powi') {
        const n = rand(2, d > 0.5 ? 30 : 8), opts = ['1', I, '−1', '−' + I], ans = [0, 1, 2, 3][n % 4];
        return { type: 'choice', prompt: `Que vaut <div class="formula">${I}<sup>${n}</sup></div>`, choices: opts, answer: ans,
          explain: `Les puissances de ${I} tournent par cycle de 4 : ${n} = 4×${Math.floor(n / 4)} + ${n % 4}, donc ${I}<sup>${n}</sup> = ${I}<sup>${n % 4}</sup> = ${opts[ans]}.` };
      }
      if (type === 'mod') {
        let [x, y, m] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [0, 3, 3]]);
        if (Math.random() < 0.5) [x, y] = [y, x];
        x *= pick([1, -1]); y *= pick([1, -1]);
        return { type: 'number', prompt: `Calcule le module de <div class="formula">${cx(x, y)}</div>`, answer: m, explain: `|z| = √(${x * x} + ${y * y}) = √${m * m} = ${m}.` };
      }
      if (type === 'mul') {
        const part = pick(['réelle', 'imaginaire']);
        return { type: 'number', prompt: `Quelle est la partie <b>${part}</b> de <div class="formula">${z(a, b)} × ${z(c, e)}</div>`, answer: part === 'réelle' ? a * c - b * e : a * e + b * c,
          explain: `(${a}×${c} − ${b}×${e}) + (${a}×${e} + ${b}×${c})${I} = ${cx(a * c - b * e, a * e + b * c)}. (Le −${b * e < 0 ? `(${b * e})` : b * e} vient de ${I}² = −1.)` };
      }
      if (type === 'conj') {
        return { type: 'number', prompt: `Calcule <div class="formula">${z(a, b)} × ${z(a, -b)}</div>`, answer: a * a + b * b,
          explain: `C'est <i>z</i> × <i>z̄</i> = <i>a</i>² + <i>b</i>² = ${a * a} + ${b * b} = ${a * a + b * b} : un nombre réel (le module au carré).` };
      }
      if (type === 'roti') {
        return { type: 'number', render: box => ML.gamePlot(box, { xmin: -6, xmax: 6, ymin: -6, ymax: 6, equal: true }, p => {
            p.grid({ xstep: 1, ystep: 1 }); p.arrow(0, 0, a, b, { color: p.col.c1 }); p.point(a, b, { color: p.col.c1, label: 'z' });
          }, 240),
          prompt: `Voici <i>z</i> = ${cx(a, b)}. Multiplier par ${I} le fait tourner de 90°. Quelle est la <b>partie réelle</b> de ${I}<i>z</i> ?`, answer: -b,
          explain: `${I}(${cx(a, b)}) = ${a}${I} + ${b}${I}² = ${cx(-b, a)}. Le point (${a} ; ${b}) va en (${-b} ; ${a}) : un quart de tour.` };
      }
      if (type === 'arg') {
        const opts = [['1', '0°'], [I, '90°'], ['−1', '180°'], ['−' + I, '−90°'], ['1 + ' + I, '45°'], ['−1 + ' + I, '135°']];
        const [zz, ans] = pick(opts);
        const choices = shuffle([ans, ...shuffle(['0°', '45°', '90°', '135°', '180°', '−90°'].filter(c => c !== ans)).slice(0, 3)]);
        return { type: 'choice', prompt: `Quel est l'argument (l'angle) de <div class="formula">${zz}</div>`, choices, answer: choices.indexOf(ans),
          explain: `Place ${zz} dans le plan complexe : il fait un angle de ${ans} avec l'axe des réels positifs.` };
      }
      const k = rand(1, 5), s = rand(-3, 3);
      return { type: 'number', prompt: `Les racines de <i>x</i>² ${s ? (s > 0 ? `− ${2 * s}` : `+ ${-2 * s}`) + '<i>x</i> ' : ''}+ ${s * s + k * k} = 0 s'écrivent ${s ? s : ''} ± <i>b</i>${I}. Que vaut <i>b</i> (positif) ?`, answer: k,
        explain: `Δ = ${4 * s * s} − ${4 * (s * s + k * k)} = ${-4 * k * k} &lt; 0. Racines : ${F(`${2 * s} ± ${I}√${4 * k * k}`, 2)} = ${s ? s : ''} ± ${k}${I}.` };
    },
  },
});
})();
