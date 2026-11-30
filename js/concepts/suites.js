(() => {
const { frac: F, fracS, rand, randNZ, pick, fmt, shuffle } = ML;
const u = n => `<i>u</i><sub>${n}</sub>`;

ML.register({
  id: 'suites', icon: '🔢', title: 'Suites & limites', category: 'Analyse', pos: [3, 4],
  summary: 'Des listes infinies de nombres, et vers quoi elles se dirigent.',
  prereqs: [
    { id: 'fonctions', why: 'Une suite est une fonction définie seulement sur les entiers : <i>n</i> ↦ <i>u<sub>n</sub></i>.' },
    { id: 'puissances', why: 'Les suites géométriques s\'écrivent avec des puissances : <i>u<sub>n</sub></i> = <i>u</i><sub>0</sub> × <i>q<sup>n</sup></i>.' },
  ],
  vizHint: 'Change le type, le premier terme et la raison. Active les sommes partielles : avec q = 0,5, la somme infinie 1 + ½ + ¼ + … ne dépasse jamais 2 !',
  theory: `
    <h2>Une liste numérotée</h2>
    <div class="def">Une <b>suite</b> (<i>u<sub>n</sub></i>) associe à chaque entier <i>n</i> = 0, 1, 2, … un nombre <i>u<sub>n</sub></i> (le terme de rang <i>n</i>).</div>
    <p>On peut la définir par une <b>formule</b> (<i>u<sub>n</sub></i> = <i>n</i>²) ou par une <b>récurrence</b> : on donne le premier terme et la règle pour passer d'un terme au suivant.</p>

    <h2>Suites arithmétiques : on ajoute</h2>
    <div class="formula">${u('<i>n</i>+1')} = ${u('<i>n</i>')} + <i>r</i> &nbsp;⟹&nbsp; ${u('<i>n</i>')} = ${u(0)} + <i>n</i> × <i>r</i></div>
    <div class="example">2, 5, 8, 11, 14… (<i>r</i> = 3). Le 100ᵉ terme après le départ : 2 + 100 × 3 = 302. <button data-preset="arith">Voir</button></div>
    <p>Les points sont alignés : c'est la version « discrète » d'une <b>fonction affine</b>.</p>

    <h2>Suites géométriques : on multiplie</h2>
    <div class="formula">${u('<i>n</i>+1')} = ${u('<i>n</i>')} × <i>q</i> &nbsp;⟹&nbsp; ${u('<i>n</i>')} = ${u(0)} × <i>q</i><sup><i>n</i></sup></div>
    <div class="example">3, 6, 12, 24, 48… (<i>q</i> = 2) : c'est la version discrète de l'<b>exponentielle</b>.</div>

    <h2>La limite : où va la suite ?</h2>
    <p>Quand <i>n</i> devient très grand, une suite peut :</p>
    <ul>
      <li><b>converger</b> vers un nombre <i>L</i> : ses termes s'en approchent autant qu'on veut (ex. ${F(1, '<i>n</i>')} → 0) ;</li>
      <li><b>diverger vers +∞</b> : elle dépasse n'importe quel nombre (ex. 2<i>n</i> + 1) ;</li>
      <li>n'avoir <b>aucune limite</b> : elle oscille sans se fixer (ex. (−1)<sup><i>n</i></sup>). <button data-preset="oscille">Voir une oscillation</button></li>
    </ul>
    <p>Pour une suite géométrique : si −1 &lt; <i>q</i> &lt; 1, alors <i>q<sup>n</sup></i> → 0 ; si <i>q</i> &gt; 1, <i>q<sup>n</sup></i> → +∞.</p>

    <h2>Additionner une infinité de termes</h2>
    <p>Le paradoxe de Zénon : pour traverser une pièce, il faut d'abord en faire la moitié, puis la moitié du reste, etc. Une infinité d'étapes… et pourtant on arrive !</p>
    <div class="formula">1 + ${F(1, 2)} + ${F(1, 4)} + ${F(1, 8)} + … = 2 &nbsp;&nbsp;&nbsp; et en général &nbsp; 1 + <i>q</i> + <i>q</i>² + … = ${F(1, '1 − <i>q</i>')} &nbsp;(|<i>q</i>| &lt; 1)</div>
    <p><button data-preset="zeno">Voir le paradoxe de Zénon</button></p>
    <p>Et la somme des entiers : <span class="m">1 + 2 + … + <i>n</i> = ${F('<i>n</i>(<i>n</i> + 1)', 2)}</span> (l'astuce du jeune Gauss : associer le premier et le dernier, le deuxième et l'avant-dernier…).</p>
    <div class="insight">💡 La notion de limite est le fondement de l'analyse : la <b>dérivée</b> est une limite de pentes, et l'<b>intégrale</b> une limite de sommes de rectangles.</div>`,
  bigPicture: `<p>Il a fallu plus de 2000 ans, de Zénon à Cauchy (XIXᵉ siècle), pour donner une définition rigoureuse de la limite. Les suites servent aussi à modéliser les populations, les remboursements de prêts, ou à calculer des valeurs comme π avec des milliards de décimales.</p>`,

  viz(root) {
    const st = { type: 'geo', u0: 1, r: 1.5, q: 0.5, sums: false };
    const N = 20;
    const term = n => st.type === 'arith' ? st.u0 + n * st.r : st.u0 * st.q ** n;
    const top = ML.el('div', { class: 'viz-top' }); root.append(top);
    const seg = ML.segmented(top, [{ value: 'arith', label: 'Arithmétique (+ r)' }, { value: 'geo', label: 'Géométrique (× q)' }], st.type, v => { st.type = v; update(); });
    const plot = new ML.Plot(ML.vizCanvas(root, 320), { xmin: -1, xmax: N + 0.8, ymin: -1, ymax: 5 }, p => {
      const vals = [], sums = [];
      let s = 0;
      for (let n = 0; n <= N; n++) { vals.push(term(n)); s += vals[n]; sums.push(s); }
      const all = st.sums ? vals.concat(sums) : vals;
      let lo = Math.min(0, ...all), hi = Math.max(0.5, ...all);
      lo = Math.max(lo, -1e4); hi = Math.min(hi, 1e4);
      const pad = (hi - lo) * 0.12 || 1;
      p.setView({ ymin: lo - pad, ymax: hi + pad });
      p.grid({ xstep: N > 10 ? 2 : 1 });
      const conv = st.type === 'geo' && Math.abs(st.q) < 1;
      if (conv) {
        p.seg(-1, 0, N + 1, 0, { color: p.col.c1, width: 1.5, dash: [6, 5] });
        if (st.sums) { const L = st.u0 / (1 - st.q); p.seg(-1, L, N + 1, L, { color: p.col.c3, width: 1.5, dash: [6, 5] }); p.text(N, L, `limite ${fmt(L)}`, { dy: -10, color: p.col.c3, align: 'right', font: '600 12px system-ui' }); }
      }
      vals.forEach((v, n) => {
        p.seg(n, 0, n, v, { color: ML.alpha(p.col.c1, 0.35), width: 2 });
        p.point(n, v, { color: p.col.c1, r: 4.5, ring: false });
        if (st.sums) p.point(n, sums[n], { color: p.col.c3, r: 4, ring: false });
      });
    });
    const ctrls = ML.ctrls(root);
    const s0 = ML.slider(ctrls, { label: 'premier terme <i>u</i>₀', min: -5, max: 10, step: 0.5, value: st.u0, onInput: v => { st.u0 = v; update(); } });
    const sr = ML.slider(ctrls, { label: 'raison <i>r</i> (+)', min: -2, max: 2, step: 0.1, value: st.r, onInput: v => { st.r = v; update(); } });
    const sq = ML.slider(ctrls, { label: 'raison <i>q</i> (×)', min: -1.5, max: 2, step: 0.05, value: st.q, onInput: v => { st.q = v; update(); } });
    const ts = ML.toggle(ctrls, '<span class="c3">Afficher les sommes partielles S<sub>n</sub> = u₀ + u₁ + … + u<sub>n</sub></span>', st.sums, v => { st.sums = v; update(); });
    const out = ML.readout(root);
    function update() {
      sr.input.closest('.ctrl').style.display = st.type === 'arith' ? '' : 'none';
      sq.input.closest('.ctrl').style.display = st.type === 'geo' ? '' : 'none';
      plot.draw();
      const first = Array.from({ length: 6 }, (_, n) => fmt(term(n), 3)).join(' ; ');
      let behav;
      if (st.type === 'arith') behav = st.r > 0 ? 'r &gt; 0 : la suite diverge vers +∞' : st.r < 0 ? 'r &lt; 0 : la suite diverge vers −∞' : 'r = 0 : suite constante';
      else {
        const q = st.q;
        behav = st.u0 === 0 ? 'u₀ = 0 : la suite est nulle' : Math.abs(q) < 1 ? `|q| &lt; 1 : la suite converge vers 0${q < 0 ? ' en oscillant' : ''}` : q === 1 ? 'q = 1 : suite constante'
          : q === -1 ? 'q = −1 : elle oscille sans limite' : q > 1 ? `q &gt; 1 : elle diverge vers ${st.u0 > 0 ? '+' : '−'}∞` : 'q &lt; −1 : elle oscille de plus en plus fort, sans limite';
      }
      let sum = 0; for (let n = 0; n <= N; n++) sum += term(n);
      out.innerHTML = `<div class="big c1">${st.type === 'arith' ? `${u('<i>n</i>')} = ${fmt(st.u0)} + <i>n</i> × ${fmt(st.r)}` : `${u('<i>n</i>')} = ${fmt(st.u0)} × ${fmt(st.q)}<sup><i>n</i></sup>`}</div>
        <div>Premiers termes : ${first} ; … &nbsp; ${u(20)} = ${fmt(term(20), 4)}</div>
        <div class="note">${behav}</div>
        ${st.sums ? `<div class="c3">S<sub>20</sub> = ${fmt(sum, 4)}${st.type === 'geo' && Math.abs(st.q) < 1 ? ` → la somme infinie vaut ${F(fmt(st.u0), `1 − ${fmt(st.q)}`)} = ${fmt(st.u0 / (1 - st.q), 4)}` : ''}</div>` : ''}`;
    }
    update();
    const set = v => {
      Object.assign(st, v); seg.set(st.type); s0.value = st.u0; sr.value = st.r; sq.value = st.q; ts.value = st.sums; update();
    };
    return {
      preset: name => ({
        arith: () => set({ type: 'arith', u0: 2, r: 1.5, sums: false }), zeno: () => set({ type: 'geo', u0: 1, q: 0.5, sums: true }),
        oscille: () => set({ type: 'geo', u0: 5, q: -0.8, sums: false }),
      })[name](),
    };
  },

  game: {
    title: 'Le code des suites',
    intro: 'Trouve le terme suivant, calcule des termes lointains, des sommes et des limites.',
    generate(d) {
      const type = pick(d < 0.3 ? ['nextA', 'nextG', 'kind'] : d < 0.7 ? ['termA', 'termG', 'nextG', 'limit', 'kind'] : ['limit', 'gauss', 'geoSum', 'termG', 'termA']);
      if (type === 'nextA' || type === 'kind') {
        const kind = type === 'kind' ? pick(['A', 'G', 'N']) : 'A';
        const a = rand(-5, 10), r = randNZ(-6, 8), q = pick([2, 3, -2]);
        let seq;
        if (kind === 'A') seq = [0, 1, 2, 3, 4].map(n => a + n * r);
        else if (kind === 'G') seq = [0, 1, 2, 3, 4].map(n => (Math.abs(a) || 1) * q ** n);
        else seq = [1, 2, 3, 4, 5].map(n => n * n + a);
        if (type === 'kind') {
          return { type: 'choice', prompt: `De quel type est la suite <div class="formula">${seq.slice(0, 4).join(' ; ')} ; …</div>`,
            choices: ['Arithmétique', 'Géométrique', 'Ni l\'une ni l\'autre'], answer: { A: 0, G: 1, N: 2 }[kind],
            explain: kind === 'A' ? `On ajoute ${r} à chaque fois.` : kind === 'G' ? `On multiplie par ${q} à chaque fois.` : 'Les écarts changent (ce sont des carrés décalés) et les quotients aussi.' };
        }
        return { type: 'number', prompt: `Quel est le terme suivant ? <div class="formula">${seq.slice(0, 4).join(' ; ')} ; ?</div>`, answer: seq[4], explain: `On ajoute ${r} à chaque fois : ${seq[3]} + ${r < 0 ? `(${r})` : r} = ${seq[4]}.` };
      }
      if (type === 'nextG') {
        const a = randNZ(1, 5), q = pick([2, 3, -2, 0.5, 10]), seq = [0, 1, 2, 3, 4].map(n => a * 2 ** 4 * q ** n);
        return { type: 'number', prompt: `Quel est le terme suivant ? <div class="formula">${seq.slice(0, 4).map(v => fmt(v)).join(' ; ')} ; ?</div>`, answer: seq[4],
          explain: `On multiplie par ${fmt(q)} à chaque fois : ${fmt(seq[3])} × ${fmt(q)} = ${fmt(seq[4])}.` };
      }
      if (type === 'termA') {
        const u0 = rand(-10, 20), r = randNZ(-5, 7), n = pick([10, 20, 50, 100]);
        return { type: 'number', prompt: `Suite arithmétique : ${u(0)} = ${u0}, raison <i>r</i> = ${r}. Calcule ${u(n)}.`, answer: u0 + n * r,
          explain: `${u(n)} = ${u(0)} + ${n} × <i>r</i> = ${u0} + ${n} × ${r < 0 ? `(${r})` : r} = ${u0 + n * r}.` };
      }
      if (type === 'termG') {
        const u0 = rand(1, 5), q = pick([2, 3, -2]), n = rand(3, 6);
        return { type: 'number', prompt: `Suite géométrique : ${u(0)} = ${u0}, raison <i>q</i> = ${q}. Calcule ${u(n)}.`, answer: u0 * q ** n,
          explain: `${u(n)} = ${u0} × ${q < 0 ? `(${q})` : q}<sup>${n}</sup> = ${u0} × ${q ** n} = ${u0 * q ** n}.` };
      }
      if (type === 'limit') {
        const k = rand(2, 9);
        const cases = shuffle([
          [`${u('<i>n</i>')} = (${F(1, 2)})<sup><i>n</i></sup>`, '0', 'q = ½ est entre −1 et 1 : les puissances tendent vers 0.'],
          [`${u('<i>n</i>')} = ${k}<i>n</i> + 1`, '+∞', 'Elle augmente de ' + k + ' à chaque pas, sans borne.'],
          [`${u('<i>n</i>')} = ${k} + ${F(1, '<i>n</i>')}`, String(k), `${F(1, '<i>n</i>')} tend vers 0, donc la suite tend vers ${k}.`],
          [`${u('<i>n</i>')} = (−1)<sup><i>n</i></sup>`, 'pas de limite', 'Elle alterne entre 1 et −1 sans jamais se fixer.'],
          [`${u('<i>n</i>')} = ${k}<sup><i>n</i></sup>`, '+∞', `q = ${k} &gt; 1 : croissance exponentielle.`],
        ]);
        const [expr, ans, why] = cases[0];
        const choices = ['0', String(k), '+∞', 'pas de limite'];
        return { type: 'choice', prompt: `Quelle est la limite de <div class="formula">${expr}</div> quand <i>n</i> → +∞ ?`, choices, answer: choices.indexOf(ans), explain: why };
      }
      if (type === 'gauss') {
        const n = pick([10, 20, 50, 100, 200]);
        return { type: 'number', prompt: `Calcule <div class="formula">1 + 2 + 3 + … + ${n}</div>`, answer: n * (n + 1) / 2,
          explain: `Formule de Gauss : ${F(`${n} × ${n + 1}`, 2)} = ${n * (n + 1) / 2}.` };
      }
      const qd = pick([2, 3, 4, 5]), a = rand(1, 4);
      return { type: 'number', placeholder: 'ex. 3/2', prompt: `Calcule la somme infinie <div class="formula">${a} + ${fracS(a, qd)} + ${fracS(a, qd * qd)} + ${fracS(a, qd ** 3)} + …</div>`, answer: a * qd / (qd - 1), tol: 1e-6,
        explain: `Suite géométrique de raison ${F(1, qd)} : ${F(a, `1 − ${F(1, qd)}`)} = ${fracS(a * qd, qd - 1)}.` };
    },
  },
});
})();
