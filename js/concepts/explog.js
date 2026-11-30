(() => {
const { frac: F, rand, pick, fmt, X } = ML;
const sup = (b, e) => `${b}<sup>${e}</sup>`;
const NS = [1, 2, 3, 5, 10, 20, 50, 100, 1000, 10000, 100000, 1000000];

ML.register({
  id: 'explog', icon: '🚀', title: 'Exponentielle & logarithme', category: 'Fonctions', pos: [3, 3],
  summary: 'La croissance explosive et son inverse, qui compte les chiffres.',
  prereqs: [
    { id: 'fonctions', why: 'exp et ln sont des fonctions ; l\'une est la réciproque de l\'autre (leurs courbes sont symétriques).' },
    { id: 'puissances', why: 'L\'exponentielle prolonge les puissances à tous les exposants réels ; ses règles en découlent.' },
  ],
  vizHint: 'Fais glisser le point bleu sur la courbe exponentielle : son reflet vert sur le logarithme échange x et y, par symétrie autour de la droite y = x.',
  theory: `
    <h2>La croissance exponentielle</h2>
    <p>Une quantité est <b>exponentielle</b> quand elle est <b>multipliée</b> par le même facteur à chaque étape (au lieu d'augmenter d'une même quantité).</p>
    <div class="example">Une population de bactéries double toutes les heures : 1, 2, 4, 8, 16… après 10 h : ${sup(2, 10)} = 1024 ; après 20 h : plus d'un million !</div>
    <p>La fonction <span class="m"><i>f</i>(${X}) = ${sup('<i>b</i>', X)}</span> prolonge les puissances à tous les réels. <button data-preset="2">Base 2</button> <button data-preset="10">Base 10</button></p>

    <h2>Le nombre e ≈ 2,718</h2>
    <p>Placez 1 € à 100 % d'intérêts par an. Si les intérêts sont versés <i>n</i> fois par an, on obtient <span class="m">(1 + ${F(1, '<i>n</i>')})<sup><i>n</i></sup></span> €. Quand <i>n</i> devient immense, ce nombre se stabilise vers <b>e ≈ 2,71828…</b></p>
    <div class="def">La fonction <b>exponentielle</b> <span class="m">exp(${X}) = ${sup('e', X)}</span> est la seule fonction égale à sa propre pente (sa dérivée) et valant 1 en 0. <button data-preset="e">Base e</button></div>
    <div class="formula">${sup('e', '<i>a</i>+<i>b</i>')} = ${sup('e', '<i>a</i>')} × ${sup('e', '<i>b</i>')} &nbsp;&nbsp; ${sup('e', 0)} = 1 &nbsp;&nbsp; ${sup('e', '−<i>a</i>')} = ${F(1, sup('e', '<i>a</i>'))}</div>

    <h2>Le logarithme : la question inverse</h2>
    <p>« À quelle puissance élever 10 pour obtenir 1000 ? » Réponse : 3. On écrit <span class="m">log<sub>10</sub>(1000) = 3</span>.</p>
    <div class="def"><span class="m">ln</span> (logarithme népérien) est la réciproque de exp : <span class="m">ln(${sup('e', X)}) = ${X}</span> et <span class="m">${sup('e', 'ln ' + X)} = ${X}</span> pour ${X} &gt; 0.</div>
    <p>Il transforme les multiplications en additions (c'est ce qui le rendait si précieux avant les calculatrices) :</p>
    <div class="formula">ln(<i>a</i> × <i>b</i>) = ln <i>a</i> + ln <i>b</i> &nbsp;&nbsp; ln(${sup('<i>a</i>', '<i>n</i>')}) = <i>n</i> ln <i>a</i> &nbsp;&nbsp; ln 1 = 0</div>
    <p>Les courbes de exp et ln sont <b>symétriques</b> par rapport à la droite <i>y</i> = ${X} : échanger ${X} et <i>y</i>, c'est inverser la fonction.</p>
    <div class="example">log<sub>10</sub> compte (presque) les chiffres : log<sub>10</sub>(100) = 2, log<sub>10</sub>(1 000 000) = 6. Les séismes (échelle de Richter), les sons (décibels) et l'acidité (pH) sont mesurés en logarithmes.</div>

    <h2>Croissance et décroissance</h2>
    <p>Intérêts composés : un capital <i>C</i> placé à <i>t</i> % pendant <i>n</i> ans devient <span class="m"><i>C</i> × (1 + <i>t</i>/100)<sup><i>n</i></sup></span>. La radioactivité est une <b>décroissance</b> exponentielle : la moitié des atomes disparaît à chaque « demi-vie ».</p>
    <div class="insight">💡 exp est égale à sa propre <b>dérivée</b> : c'est pour ça qu'elle décrit tout ce qui grandit proportionnellement à sa taille. Avec les <b>nombres complexes</b>, elle cache même les fonctions cos et sin.</div>`,
  bigPicture: `<p>« L'exponentielle est la force la plus puissante de l'univers », dit une citation (apocryphe) attribuée à Einstein à propos des intérêts composés. L'intuition humaine est linéaire : nous sous-estimons systématiquement les croissances exponentielles (épidémies, technologies, dettes).</p>`,

  viz(root) {
    const st = { b: Math.E, n: 4 };
    const A = { x: 1, y: Math.E, constrain: x => { x = Math.max(-4, Math.min(2.2, x)); return [x, st.b ** x]; } };
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -4.5, xmax: 7, ymin: -4.5, ymax: 7, equal: true }, p => {
      p.grid({ xstep: 1, ystep: 1 });
      p.fn(x => x, { color: p.col.muted, width: 1.5, dash: [6, 5] });
      p.fn(x => st.b ** x, { color: p.col.c1, width: 3 });
      p.fn(x => Math.log(x) / Math.log(st.b), { color: p.col.c3, width: 3, from: 0.0005 });
      A.y = st.b ** A.x;
      p.seg(A.x, A.y, A.y, A.x, { color: p.col.c5, width: 1.5, dash: [4, 4] });
      p.point(A.x, A.y, { color: p.col.c1, r: 8, label: `(${fmt(A.x)} ; ${fmt(A.y)})`, labelPos: 'nw' });
      p.point(A.y, A.x, { color: p.col.c3, r: 7, label: `(${fmt(A.y)} ; ${fmt(A.x)})`, labelPos: 'se' });
      p.point(0, 1, { color: p.col.c1, r: 4 }); p.point(1, 0, { color: p.col.c3, r: 4 });
      p.label(p.w - 10, 16, 'y = x', { align: 'right', color: p.col.muted, font: '12px system-ui' });
    });
    plot.draggable([A], update);
    const ctrls = ML.ctrls(root);
    const sb = ML.slider(ctrls, { label: 'base <i>b</i>', min: 1.2, max: 10, step: 0.01, value: st.b, fmt: v => Math.abs(v - Math.E) < 0.006 ? 'e' : fmt(v), onInput: v => { st.b = v; update(); } });
    const sn = ML.slider(ctrls, { label: 'n (le nombre e)', min: 0, max: NS.length - 1, step: 1, value: st.n, fmt: i => NS[i].toLocaleString('fr-FR'), onInput: v => { st.n = v; update(); } });
    const out = ML.readout(root);
    const bs = () => Math.abs(st.b - Math.E) < 0.006 ? 'e' : fmt(st.b);
    function update() {
      plot.draw();
      const n = NS[st.n];
      out.innerHTML = `<div class="big"><span class="c1">${sup(bs(), fmt(A.x))} = ${fmt(A.y, 3)}</span> &nbsp;⟺&nbsp; <span class="c3">log<sub>${bs()}</sub>(${fmt(A.y, 3)}) = ${fmt(A.x)}</span></div>
        <div class="note">Le logarithme répond à : « à quelle puissance élever ${bs()} pour obtenir ${fmt(A.y, 3)} ? »</div>
        <div>(1 + 1/${n.toLocaleString('fr-FR')})<sup>${n.toLocaleString('fr-FR')}</sup> = <b>${fmt((1 + 1 / n) ** n, 6)}</b> <span class="note">→ e = 2,718282… quand n grandit</span></div>`;
    }
    update();
    return {
      preset(name) {
        const to = name === 'e' ? Math.E : +name;
        ML.tween(st.b, to, 800, v => { st.b = v; sb.value = v; update(); });
      },
    };
  },

  game: {
    title: 'Fusée exponentielle',
    intro: 'Manipule exponentielles et logarithmes, et calcule des croissances.',
    generate(d) {
      const type = pick(d < 0.3 ? ['log10', 'log2', 'lnexp'] : d < 0.7 ? ['log2', 'expRule', 'lnRule', 'double', 'lnexp'] : ['halflife', 'compound', 'lnRule', 'expRule', 'double']);
      if (type === 'log10') {
        const k = rand(-3, 6);
        return { type: 'number', prompt: `Calcule <div class="formula">log<sub>10</sub>(${fmt(10 ** k, 4).replace(/\B(?=(\d{3})+$)/g, ' ')})</div>`, answer: k,
          explain: `${fmt(10 ** k, 4)} = ${sup(10, fmt(k))}, donc log<sub>10</sub> vaut ${fmt(k)}.` };
      }
      if (type === 'log2') {
        const k = rand(2, 10);
        return { type: 'number', prompt: `Trouve ${X} tel que <div class="formula">${sup(2, X)} = ${2 ** k}</div>`, answer: k, explain: `${2 ** k} = ${sup(2, k)} (on divise ${k} fois par 2 pour arriver à 1). Donc ${X} = log<sub>2</sub>(${2 ** k}) = ${k}.` };
      }
      if (type === 'lnexp') {
        const k = rand(-5, 9);
        return Math.random() < 0.5
          ? { type: 'number', prompt: `Calcule <div class="formula">ln(${sup('e', fmt(k))})</div>`, answer: k, explain: `ln et exp sont réciproques : ln(${sup('e', fmt(k))}) = ${fmt(k)}.` }
          : { type: 'number', prompt: `Calcule <div class="formula">${sup('e', `ln ${Math.abs(k) + 1}`)}</div>`, answer: Math.abs(k) + 1, explain: `exp défait ln : ${sup('e', `ln ${Math.abs(k) + 1}`)} = ${Math.abs(k) + 1}.` };
      }
      if (type === 'expRule') {
        const a = rand(-4, 7), b = rand(-4, 7);
        return { type: 'number', prompt: `Complète : <div class="formula">${sup('e', fmt(a))} × ${sup('e', fmt(b))} = ${sup('e', '?')}</div>`, answer: a + b, explain: `On additionne les exposants : ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.` };
      }
      if (type === 'lnRule') {
        const a = rand(2, 9), b = rand(2, 9);
        return Math.random() < 0.5
          ? { type: 'number', prompt: `Complète : <div class="formula">ln ${a} + ln ${b} = ln(?)</div>`, answer: a * b, explain: `ln transforme les produits en sommes : ln ${a} + ln ${b} = ln(${a} × ${b}) = ln ${a * b}.` }
          : { type: 'number', prompt: `Complète : <div class="formula">ln(${sup(a, b)}) = ? × ln ${a}</div>`, answer: b, explain: `ln(${sup('<i>a</i>', '<i>n</i>')}) = <i>n</i> ln <i>a</i>, donc ${b}.` };
      }
      if (type === 'double') {
        const T = rand(2, 6), n = rand(2, 6);
        return { type: 'number', prompt: `Une population <b>double tous les ${T} ans</b>. Par combien est-elle multipliée au bout de <b>${T * n} ans</b> ?`, answer: 2 ** n,
          explain: `${T * n} ans = ${n} doublements : ${sup(2, n)} = ${2 ** n}.` };
      }
      if (type === 'halflife') {
        const m0 = pick([160, 320, 640, 800, 1000, 1200]), T = rand(2, 8), n = rand(1, 4);
        return { type: 'number', prompt: `Une substance radioactive a une demi-vie de <b>${T} ans</b>. Il y en a <b>${m0} g</b>. Combien en reste-t-il après <b>${T * n} ans</b> (en g) ?`,
          answer: m0 / 2 ** n, explain: `${n} demi-vie${n > 1 ? 's' : ''} : ${m0} × (${F(1, 2)})<sup>${n}</sup> = ${fmt(m0 / 2 ** n)} g.` };
      }
      const C = pick([1000, 2000, 5000]), t = pick([10, 20, 5]), n = rand(2, 3), res = C * (1 + t / 100) ** n;
      return { type: 'number', tol: 0.01, prompt: `On place <b>${C} €</b> à <b>${t} %</b> d'intérêts composés par an. Combien aura-t-on après <b>${n} ans</b> (en €) ?`, answer: res,
        explain: `${C} × ${fmt(1 + t / 100)}<sup>${n}</sup> = ${fmt(res)} €. Les intérêts produisent eux-mêmes des intérêts.` };
    },
  },
});
})();
