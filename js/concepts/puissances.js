(() => {
const { frac: F, rand, pick, fmt } = ML;
const sup = (b, e) => `${b}<sup>${e}</sup>`;

ML.register({
  id: 'puissances', icon: '⚡', title: 'Puissances & racines', category: 'Nombres', pos: [0, 3],
  summary: 'Multiplier un nombre par lui-même, et l\'opération inverse.',
  prereqs: [],
  vizHint: 'Chaque pas vers la droite multiplie la barre par la base. Les barres orange et rose se multiplient pour donner la verte.',
  theory: `
    <h2>Une multiplication répétée</h2>
    <div class="def"><span class="m">${sup('<i>a</i>', '<i>n</i>')} = <i>a</i> × <i>a</i> × … × <i>a</i></span> (<i>n</i> facteurs). On lit « <i>a</i> puissance <i>n</i> » ; <i>n</i> est l'<em>exposant</em>.</div>
    <div class="example">${sup(2, 5)} = 2×2×2×2×2 = 32 &nbsp;·&nbsp; ${sup(10, 3)} = 1000 &nbsp;·&nbsp; ${sup(5, 2)} = 25 (« 5 au carré »)</div>
    <p>Ça grandit très vite : c'est la <b>croissance exponentielle</b>. <button data-preset="double">Doubler à chaque pas</button></p>

    <h2>Les règles de calcul</h2>
    <p>Elles se retrouvent toutes en comptant les facteurs :</p>
    <div class="formula">
      ${sup('<i>a</i>', '<i>m</i>')} × ${sup('<i>a</i>', '<i>n</i>')} = ${sup('<i>a</i>', '<i>m</i>+<i>n</i>')}<br>
      ${F(sup('<i>a</i>', '<i>m</i>'), sup('<i>a</i>', '<i>n</i>'))} = ${sup('<i>a</i>', '<i>m</i>−<i>n</i>')} &nbsp;&nbsp;
      (${sup('<i>a</i>', '<i>m</i>')})<sup><i>n</i></sup> = ${sup('<i>a</i>', '<i>m</i>×<i>n</i>')}
    </div>
    <div class="example">${sup(2, 2)} × ${sup(2, 3)} = (2×2)×(2×2×2) = ${sup(2, 5)} : on additionne les exposants. <button data-preset="produit">Voir</button></div>

    <h2>Exposant zéro et exposants négatifs</h2>
    <p>Suivons le motif en divisant par 2 à chaque pas vers la gauche :</p>
    <div class="formula">${sup(2, 3)} = 8 → ${sup(2, 2)} = 4 → ${sup(2, 1)} = 2 → ${sup(2, 0)} = 1 → ${sup(2, '−1')} = ${F(1, 2)} → ${sup(2, '−2')} = ${F(1, 4)}</div>
    <div class="def"><span class="m">${sup('<i>a</i>', 0)} = 1</span> et <span class="m">${sup('<i>a</i>', '−<i>n</i>')} = ${F(1, sup('<i>a</i>', '<i>n</i>'))}</span> (pour <i>a</i> ≠ 0).</div>
    <p>Avec une base entre 0 et 1, c'est l'inverse : la suite <b>diminue</b>. <button data-preset="moitie">Base ½</button></p>

    <h2>Racine carrée</h2>
    <div class="def"><span class="m">√<i>a</i></span> est le nombre positif dont le carré vaut <i>a</i>. Ainsi √49 = 7 car 7² = 49.</div>
    <p>La racine est une puissance « un demi » : <span class="m">√<i>a</i> = ${sup('<i>a</i>', '1/2')}</span>, puisque ${sup('<i>a</i>', '1/2')} × ${sup('<i>a</i>', '1/2')} = ${sup('<i>a</i>', 1)}. On a aussi √(<i>a</i>×<i>b</i>) = √<i>a</i> × √<i>b</i>.</p>
    <div class="warn">⚠ √(<i>a</i> + <i>b</i>) n'est <b>pas</b> √<i>a</i> + √<i>b</i> : √(9+16) = √25 = 5, alors que √9 + √16 = 7.</div>

    <h2>Notation scientifique</h2>
    <p>Pour écrire des nombres géants ou minuscules : un nombre entre 1 et 10 multiplié par une puissance de 10.</p>
    <div class="example">Vitesse de la lumière ≈ 300 000 000 m/s = 3 × ${sup(10, 8)} &nbsp;·&nbsp; 0,0005 = 5 × ${sup(10, '−4')}</div>
    <div class="insight">💡 Les carrés donnent les <b>paraboles</b>, la racine donne la longueur des <b>vecteurs</b> (Pythagore), et les puissances à exposant réel deviennent la fonction <b>exponentielle</b>.</div>`,
  bigPicture: `<p>La question « à quelle puissance faut-il élever 10 pour obtenir 1000 ? » mène au <b>logarithme</b>. Et l'exposant peut même devenir un nombre complexe : <span class="m">e<sup>iπ</sup> = −1</span>.</p>`,

  viz(root) {
    const st = { a: 2, m: 2, n: 3 };
    const N0 = -3, N1 = 6;
    const plot = new ML.Plot(ML.vizCanvas(root, 320), { xmin: N0 - 0.7, xmax: N1 + 0.7, ymin: 0, ymax: 10 }, p => {
      let top = 0;
      for (let n = N0; n <= N1; n++) top = Math.max(top, st.a ** n);
      p.setView({ ymin: -top * 0.1, ymax: top * 1.18 });
      p.grid({ xstep: 1, ystep: ML.Plot.niceStep(top * 1.3, p.h) });
      p.fn(x => st.a ** x, { color: p.col.muted, width: 1.2, dash: [4, 5] });
      const bw = 0.32;
      for (let n = N0; n <= N1; n++) {
        const v = st.a ** n;
        const color = n === st.m + st.n ? p.col.c3 : n === st.m ? p.col.c2 : n === st.n ? p.col.c4 : p.col.c1;
        p.polygon([[n - bw, 0], [n + bw, 0], [n + bw, v], [n - bw, v]], { fill: ML.alpha(color, 0.75) });
        p.text(n, v, fmt(v, v < 1 ? 3 : 1), { dy: -10, color: p.col.text, font: '11px system-ui' });
      }
      p.label(10, 14, `y = ${fmt(st.a)}ˣ`, { align: 'left', color: p.col.muted, font: '600 13px system-ui' });
    });
    const ctrls = ML.ctrls(root);
    const s = {
      a: ML.slider(ctrls, { label: 'base <i>a</i>', min: 0.5, max: 2.5, step: 0.05, value: st.a, onInput: v => { st.a = v; update(); } }),
      m: ML.slider(ctrls, { label: '<span class="c2">exposant <i>m</i></span>', min: 0, max: 3, value: st.m, onInput: v => { st.m = v; update(); } }),
      n: ML.slider(ctrls, { label: '<span class="c4">exposant <i>n</i></span>', min: 0, max: 3, value: st.n, onInput: v => { st.n = v; update(); } }),
    };
    const out = ML.readout(root);
    function update() {
      plot.draw();
      const { a, m, n } = st;
      out.innerHTML = `
        <div class="big"><span class="c2">${sup(fmt(a), m)}</span> × <span class="c4">${sup(fmt(a), n)}</span> = <span class="c3">${sup(fmt(a), m + n)}</span>
          &nbsp;→&nbsp; ${fmt(a ** m, 3)} × ${fmt(a ** n, 3)} = ${fmt(a ** (m + n), 3)}</div>
        <div>${sup(fmt(a), 0)} = 1 &nbsp;·&nbsp; ${sup(fmt(a), -1)} = ${F(1, fmt(a))} = ${fmt(1 / a, 3)} &nbsp;·&nbsp; √${fmt(a)} = ${sup(fmt(a), '1/2')} ≈ ${fmt(Math.sqrt(a), 3)}</div>
        <div class="note">${a > 1 ? `Chaque pas à droite multiplie par ${fmt(a)} : ça explose.` : a < 1 ? `Base &lt; 1 : chaque pas divise, ça tend vers 0.` : 'Base 1 : rien ne change !'}</div>`;
    }
    update();
    const set = v => { Object.assign(st, v); for (const k in v) s[k].value = v[k]; update(); };
    return { preset: name => ({ double: () => set({ a: 2, m: 1, n: 1 }), moitie: () => set({ a: 0.5, m: 0, n: 0 }), produit: () => set({ a: 2, m: 2, n: 3 }) })[name]() };
  },

  game: {
    title: 'La tour des puissances',
    intro: 'Calcule des puissances, applique les règles et manipule la notation scientifique.',
    generate(d) {
      const type = pick(d < 0.3 ? ['calc', 'sqrt', 'mult'] : d < 0.7 ? ['calc', 'mult', 'pow', 'div', 'neg', 'sqrt'] : ['pow', 'div', 'neg', 'sci', 'mult', 'zero']);
      const x = '<i>x</i>';
      if (type === 'calc') {
        const a = rand(2, 5), n = rand(2, a === 2 ? 6 : 4);
        return { type: 'number', prompt: `Calcule <div class="formula">${sup(a, n)}</div>`, answer: a ** n, explain: `${sup(a, n)} = ${Array(n).fill(a).join(' × ')} = ${a ** n}.` };
      }
      if (type === 'sqrt') {
        const k = rand(2, 15);
        return { type: 'number', prompt: `Calcule <div class="formula">√${k * k}</div>`, answer: k, explain: `${k} × ${k} = ${k * k}, donc √${k * k} = ${k}.` };
      }
      if (type === 'mult') {
        const m = rand(2, 9), n = rand(2, 9);
        return { type: 'number', prompt: `Complète : <div class="formula">${sup(x, m)} × ${sup(x, n)} = ${sup(x, '?')}</div>`, answer: m + n, explain: `On additionne les exposants : ${m} + ${n} = ${m + n}.` };
      }
      if (type === 'pow') {
        const m = rand(2, 6), n = rand(2, 5);
        return { type: 'number', prompt: `Complète : <div class="formula">(${sup(x, m)})<sup>${n}</sup> = ${sup(x, '?')}</div>`, answer: m * n, explain: `${n} paquets de ${m} facteurs : ${m} × ${n} = ${m * n}.` };
      }
      if (type === 'div') {
        const m = rand(2, 9), n = rand(2, 12);
        return { type: 'number', prompt: `Complète : <div class="formula">${F(sup(x, m), sup(x, n))} = ${sup(x, '?')}</div>`, answer: m - n, explain: `On soustrait les exposants : ${m} − ${n} = ${fmt(m - n)}.` };
      }
      if (type === 'zero') {
        const a = rand(2, 999);
        return { type: 'number', prompt: `Calcule <div class="formula">${sup(a, 0)}</div>`, answer: 1, explain: `Tout nombre non nul à la puissance 0 vaut 1 (${sup(a, 1)} ÷ ${a} = ${sup(a, 0)} = 1).` };
      }
      if (type === 'neg') {
        const a = pick([2, 3, 4, 5, 10]), n = rand(1, a === 10 ? 3 : 2);
        return { type: 'number', placeholder: 'ex. 1/8 ou 0,125', prompt: `Calcule <div class="formula">${sup(a, '−' + n)}</div>`, answer: a ** -n, tol: 1e-9, explain: `${sup(a, '−' + n)} = ${F(1, sup(a, n))} = ${F(1, a ** n)} = ${fmt(a ** -n, 4)}.` };
      }
      const c = rand(11, 99) / 10, e = pick([-4, -3, -2, 2, 3, 4, 5, 6]);
      const num = e > 0 ? String(Math.round(c * 10 ** e)).replace(/\B(?=(\d{3})+$)/g, ' ') : fmt(c * 10 ** e, 6);
      return { type: 'number', prompt: `Notation scientifique : <div class="formula">${num} = ${fmt(c)} × ${sup(10, '?')}</div>`, answer: e,
        explain: `On décale la virgule de ${Math.abs(e)} rang${Math.abs(e) > 1 ? 's' : ''} vers la ${e > 0 ? 'gauche' : 'droite'} : ${num} = ${fmt(c)} × ${sup(10, fmt(e))}.` };
    },
  },
});
})();
