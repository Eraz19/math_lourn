(() => {
const { frac: F, fracS, rand, pick, gcd, fmt } = ML;

// Dessine a/b sous forme de « pizzas » dans la bande [x0, x0+w]
function pies(p, a, b, x0, w, color) {
  const { ctx, h, col } = p;
  const n = Math.max(1, Math.ceil(a / b));
  const gap = w / n, r = Math.min(h * 0.34, gap * 0.42);
  let left = a;
  for (let k = 0; k < n; k++) {
    const cx = x0 + gap * (k + 0.5), cy = h * 0.44;
    for (let s = 0; s < b; s++) {
      const t0 = -Math.PI / 2 + s / b * 2 * Math.PI, t1 = t0 + 2 * Math.PI / b;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, t0, t1); ctx.closePath();
      ctx.fillStyle = left > 0 ? color : ML.alpha(color, 0.1);
      ctx.fill();
      ctx.strokeStyle = col.bg; ctx.lineWidth = b > 1 ? 2 : 0; if (b > 1) ctx.stroke();
      left--;
    }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

ML.register({
  id: 'fractions', icon: '🍕', title: 'Fractions & proportions', category: 'Nombres', pos: [0, 1.2],
  summary: 'Partager, comparer et calculer avec des parts d\'un tout.',
  prereqs: [],
  vizHint: 'Change les numérateurs et dénominateurs : observe quand deux fractions différentes donnent exactement la même part.',
  theory: `
    <h2>Une fraction, c'est un partage</h2>
    <div class="def">La fraction <span class="m">${F('<i>a</i>', '<i>b</i>')}</span> signifie : on coupe un tout en <b>b</b> parts égales (le <em>dénominateur</em>) et on en prend <b>a</b> (le <em>numérateur</em>).</div>
    <div class="example">${F(3, 4)} d'une pizza : on la coupe en 4 et on garde 3 parts. <button data-preset="trois-quarts">Voir</button></div>
    <p>Une fraction est aussi une <b>division</b> : ${F(3, 4)} = 3 ÷ 4 = 0,75. Si le numérateur dépasse le dénominateur, on a plus d'un tout : ${F(7, 4)} = 1,75. <button data-preset="plus-que-un">Voir</button></p>

    <h2>Fractions équivalentes</h2>
    <p>Multiplier (ou diviser) le haut et le bas <b>par le même nombre</b> ne change pas la valeur : on découpe simplement les parts plus finement.</p>
    <div class="formula">${F(1, 2)} = ${F(2, 4)} = ${F(3, 6)} = ${F(50, 100)}</div>
    <p><b>Simplifier</b>, c'est diviser en haut et en bas par le plus grand diviseur commun : ${F(12, 18)} = ${F('12 ÷ 6', '18 ÷ 6')} = ${F(2, 3)}. <button data-preset="equiv">Comparer 1/2 et 3/6</button></p>

    <h2>Calculer avec des fractions</h2>
    <ul>
      <li><b>Additionner</b> : il faut le <em>même dénominateur</em> (on ne peut additionner que des parts de même taille).
        <div class="formula">${F(1, 3)} + ${F(1, 4)} = ${F(4, 12)} + ${F(3, 12)} = ${F(7, 12)}</div>
        <button data-preset="somme">Voir la somme</button></li>
      <li><b>Multiplier</b> : haut × haut, bas × bas. « La moitié de trois quarts » : ${F(1, 2)} × ${F(3, 4)} = ${F(3, 8)}.</li>
      <li><b>Diviser</b> par une fraction, c'est multiplier par son <em>inverse</em> : ${F(2, 3)} ÷ ${F(4, 5)} = ${F(2, 3)} × ${F(5, 4)} = ${F(10, 12)} = ${F(5, 6)}.</li>
    </ul>

    <h2>Comparer</h2>
    <p>Pour comparer ${F('<i>a</i>', '<i>b</i>')} et ${F('<i>c</i>', '<i>d</i>')}, on compare les <b>produits en croix</b> <span class="m"><i>a</i>×<i>d</i></span> et <span class="m"><i>c</i>×<i>b</i></span> (c'est mettre les deux fractions au même dénominateur <i>b</i>×<i>d</i>).</p>
    <div class="example">${F(2, 3)} ou ${F(3, 5)} ? 2×5 = 10 et 3×3 = 9, donc ${F(2, 3)} &gt; ${F(3, 5)}.</div>

    <h2>Proportions et pourcentages</h2>
    <p>Un <b>pourcentage</b> est une fraction sur 100 : 25 % = ${F(25, 100)} = ${F(1, 4)}. Pour prendre <i>x</i> % d'une quantité <i>N</i>, on calcule ${F('<i>x</i>', 100)} × <i>N</i>.</p>
    <div class="example">15 % de 80 = 0,15 × 80 = 12.</div>
    <p>Deux grandeurs sont <b>proportionnelles</b> quand leur quotient est constant. Si ${F('<i>a</i>', '<i>b</i>')} = ${F('<i>c</i>', '<i>d</i>')}, alors <span class="m"><i>a</i>×<i>d</i> = <i>b</i>×<i>c</i></span> : c'est la règle de trois.</p>
    <div class="insight">💡 Une <b>probabilité</b> est une fraction entre 0 et 1, et résoudre une <b>équation</b> demande souvent de manipuler des fractions : ce chapitre est la porte d'entrée de tout le reste.</div>`,
  bigPicture: `<p>Les fractions sont les <b>nombres rationnels</b>. Les Grecs pensaient que toute longueur s'écrivait comme une fraction… jusqu'à découvrir que √2 (la diagonale d'un carré de côté 1) n'en est pas une ! C'est ainsi que sont apparus les nombres irrationnels, puis les nombres réels, et plus tard les nombres complexes.</p>`,

  viz(root) {
    const st = { a: 3, b: 4, c: 2, d: 3 };
    const cv = new ML.Canvas2D(ML.vizCanvas(root, 230), p => {
      pies(p, st.a, st.b, 0, p.w / 2, p.col.c1);
      pies(p, st.c, st.d, p.w / 2, p.w / 2, p.col.c2);
      p.ctx.strokeStyle = p.col.border; p.ctx.beginPath(); p.ctx.moveTo(p.w / 2, 14); p.ctx.lineTo(p.w / 2, p.h - 14); p.ctx.stroke();
      p.label(p.w / 4, p.h - 22, `${st.a} / ${st.b}`, { color: p.col.c1, font: '700 17px system-ui' });
      p.label(p.w * 3 / 4, p.h - 22, `${st.c} / ${st.d}`, { color: p.col.c2, font: '700 17px system-ui' });
    });
    const ctrls = ML.ctrls(root, 'two');
    const g1 = ML.el('div', { class: 'ctrl-group' }, ML.el('div', { class: 'ctrl-title c1' }, 'Fraction 1'));
    const g2 = ML.el('div', { class: 'ctrl-group' }, ML.el('div', { class: 'ctrl-title c2' }, 'Fraction 2'));
    ctrls.append(g1, g2);
    const s = {
      a: ML.slider(g1, { label: 'haut', min: 0, max: 24, value: st.a, onInput: v => { st.a = v; update(); } }),
      b: ML.slider(g1, { label: 'bas', min: 1, max: 12, value: st.b, onInput: v => { st.b = v; update(); } }),
      c: ML.slider(g2, { label: 'haut', min: 0, max: 24, value: st.c, onInput: v => { st.c = v; update(); } }),
      d: ML.slider(g2, { label: 'bas', min: 1, max: 12, value: st.d, onInput: v => { st.d = v; update(); } }),
    };
    const out = ML.readout(root);
    const line = (a, b, cls) => {
      const simp = gcd(a, b) > 1 ? ` = ${fracS(a, b)} <span class="note">(simplifiée)</span>` : '';
      return `<div><span class="${cls}">${F(a, b)}</span>${simp} = ${fmt(a / b, 3)} = ${fmt(a / b * 100, 1)} %</div>`;
    };
    function update() {
      cv.draw();
      const { a, b, c, d } = st, cmp = a * d - c * b, sign = cmp < 0 ? '&lt;' : cmp > 0 ? '&gt;' : '=';
      out.innerHTML = line(a, b, 'c1') + line(c, d, 'c2') +
        `<div>Comparaison : <span class="c1">${F(a, b)}</span> <b>${sign}</b> <span class="c2">${F(c, d)}</span> <span class="note">car ${a}×${d} = ${a * d} ${sign} ${c}×${b} = ${c * b}</span></div>` +
        `<div>Somme : ${F(a * d, b * d)} + ${F(c * b, b * d)} = ${F(a * d + c * b, b * d)} = ${fracS(a * d + c * b, b * d)}</div>` +
        `<div>Produit : ${F(a * c, b * d)} = ${fracS(a * c, b * d)}</div>`;
    }
    update();
    const set = v => { Object.assign(st, v); for (const k in v) s[k].value = v[k]; update(); };
    return {
      preset(name) {
        ({ 'trois-quarts': () => set({ a: 3, b: 4, c: 6, d: 8 }), 'plus-que-un': () => set({ a: 7, b: 4, c: 1, d: 1 }),
           equiv: () => set({ a: 1, b: 2, c: 3, d: 6 }), somme: () => set({ a: 1, b: 3, c: 1, d: 4 }) })[name]();
      },
    };
  },

  game: {
    title: 'Le duel des fractions',
    intro: 'Compare, simplifie et calcule. Tu peux répondre avec une fraction (ex. <b>7/12</b>) ou un nombre décimal.',
    generate(d) {
      const type = pick(d < 0.3 ? ['compare', 'simplify', 'percent'] : d < 0.7 ? ['compare', 'simplify', 'add', 'percent', 'mult'] : ['add', 'mult', 'divide', 'percent', 'compare']);
      if (type === 'compare') {
        let a, b, c, e;
        do { b = rand(2, 9 + Math.round(d * 3)); e = rand(2, 9 + Math.round(d * 3)); a = rand(1, b + 2); c = rand(1, e + 2); } while (b === e && a === c);
        const cmp = a * e - c * b;
        return {
          type: 'choice', prompt: `Quelle est la bonne comparaison ?<div class="formula">${F(a, b)} &nbsp;?&nbsp; ${F(c, e)}</div>`,
          choices: ['&lt;', '=', '&gt;'], answer: cmp < 0 ? 0 : cmp === 0 ? 1 : 2,
          explain: `Produits en croix : ${a}×${e} = ${a * e} et ${c}×${b} = ${c * b}. (${F(a, b)} ≈ ${fmt(a / b, 3)}, ${F(c, e)} ≈ ${fmt(c / e, 3)})`,
        };
      }
      if (type === 'simplify') {
        let n, m;
        do { m = rand(3, 12); n = rand(1, m - 1); } while (gcd(n, m) !== 1);
        const k = rand(2, d < 0.5 ? 5 : 9);
        return {
          type: 'number', placeholder: 'forme irréductible, ex. 2/3',
          prompt: `Écris cette fraction sous forme irréductible :<div class="formula">${F(n * k, m * k)}</div>`,
          check: s => { const r = s.replace(/\s/g, '').match(/^(\d+)\/(\d+)$/); return !!r && +r[1] === n && +r[2] === m; },
          explain: `On divise en haut et en bas par ${k} : ${F(n * k, m * k)} = ${F(n, m)}. ${n} et ${m} n'ont plus de diviseur commun.`,
        };
      }
      if (type === 'percent') {
        const pct = pick([10, 20, 25, 50, 75, 5, 15, 30, 40, 60]), N = rand(2, 20) * 20;
        return {
          type: 'number', prompt: `Combien font <b>${pct} %</b> de <b>${N}</b> ?`, answer: pct * N / 100,
          explain: `${pct} % de ${N} = ${F(pct, 100)} × ${N} = ${fmt(pct * N / 100)}.`,
        };
      }
      const b = rand(2, 9), e = rand(2, 9), a = rand(1, b + (d > 0.8 ? 3 : 0)), c = rand(1, e);
      if (type === 'add') {
        return {
          type: 'number', placeholder: 'ex. 7/12', prompt: `Calcule :<div class="formula">${F(a, b)} + ${F(c, e)}</div>`, answer: a / b + c / e, tol: 1e-9,
          explain: `Même dénominateur ${b * e} : ${F(a * e, b * e)} + ${F(c * b, b * e)} = ${F(a * e + c * b, b * e)} = ${fracS(a * e + c * b, b * e)}.`,
        };
      }
      if (type === 'mult') {
        return {
          type: 'number', placeholder: 'ex. 3/8', prompt: `Calcule :<div class="formula">${F(a, b)} × ${F(c, e)}</div>`, answer: a * c / (b * e), tol: 1e-9,
          explain: `Haut × haut et bas × bas : ${F(a * c, b * e)} = ${fracS(a * c, b * e)}.`,
        };
      }
      return {
        type: 'number', placeholder: 'ex. 5/6', prompt: `Calcule :<div class="formula">${F(a, b)} ÷ ${F(c, e)}</div>`, answer: (a / b) / (c / e), tol: 1e-9,
        explain: `Diviser = multiplier par l'inverse : ${F(a, b)} × ${F(e, c)} = ${F(a * e, b * c)} = ${fracS(a * e, b * c)}.`,
      };
    },
  },
});
})();
