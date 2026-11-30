(() => {
const { frac: F, fracS, rand, randNZ, pick, poly, fmt, shuffle, X } = ML;
const lin = (a, b) => `<i>y</i> = ${poly([[a, X], [b, '']])}`;

ML.register({
  id: 'fonctions', icon: '📈', title: 'Fonctions & droites', category: 'Fonctions', pos: [2, 2],
  summary: 'Des machines qui transforment un nombre en un autre, et leurs graphiques.',
  prereqs: [{ id: 'equations', why: 'Trouver où une fonction vaut 0, ou où deux droites se croisent, revient à résoudre une équation.' }],
  vizHint: 'Fais glisser le point bleu le long de la droite. Le triangle jaune montre la pente : quand x avance de 1, y monte de a.',
  theory: `
    <h2>Une fonction est une machine</h2>
    <div class="def">Une <b>fonction</b> <i>f</i> associe à chaque nombre ${X} (l'entrée) un unique nombre <i>f</i>(${X}) (la sortie, ou <em>image</em>).</div>
    <div class="example">Si <i>f</i>(${X}) = 2${X} + 1, alors <i>f</i>(3) = 2×3 + 1 = 7. La machine « double puis ajoute 1 » transforme 3 en 7.</div>

    <h2>Le graphique : voir une fonction</h2>
    <p>On place tous les points de coordonnées (${X} ; <i>f</i>(${X})). L'ensemble de ces points forme la <b>courbe représentative</b> de <i>f</i>. Lire un graphique, c'est lire la fonction d'un coup d'œil.</p>

    <h2>Fonctions affines : les droites</h2>
    <div class="def">Une fonction <b>affine</b> s'écrit <span class="m"><i>f</i>(${X}) = <i>a</i>${X} + <i>b</i></span>. Son graphique est une <b>droite</b>.</div>
    <ul>
      <li><b><i>a</i></b> est la <b>pente</b> (coefficient directeur) : quand ${X} augmente de 1, <i>f</i>(${X}) augmente de <i>a</i>. Si <i>a</i> &gt; 0 la droite monte, si <i>a</i> &lt; 0 elle descend. <button data-preset="pente">Faire varier a</button> <button data-preset="plat">a = 0</button></li>
      <li><b><i>b</i></b> est l'<b>ordonnée à l'origine</b> : la droite coupe l'axe vertical en (0 ; <i>b</i>). Si <i>b</i> = 0, c'est une situation de <b>proportionnalité</b>. <button data-preset="origine">b = 0</button></li>
    </ul>
    <p>Entre deux points A(${X}<sub>A</sub> ; <i>y</i><sub>A</sub>) et B(${X}<sub>B</sub> ; <i>y</i><sub>B</sub>) de la droite :</p>
    <div class="formula"><i>a</i> = ${F('Δ<i>y</i>', 'Δ<i>x</i>')} = ${F('<i>y</i><sub>B</sub> − <i>y</i><sub>A</sub>', '<i>x</i><sub>B</sub> − <i>x</i><sub>A</sub>')}</div>
    <div class="example">La droite passe par (1 ; 3) et (4 ; 9) : <i>a</i> = ${F('9 − 3', '4 − 1')} = 2.</div>

    <h2>Zéro et intersections</h2>
    <p>Le <b>zéro</b> de <i>f</i> est la valeur de ${X} où <i>f</i>(${X}) = 0 : là où la courbe coupe l'axe horizontal. Pour une droite : <i>a</i>${X} + <i>b</i> = 0 donne ${X} = −${F('<i>b</i>', '<i>a</i>')}.</p>
    <p>Deux droites se coupent là où <i>f</i>(${X}) = <i>g</i>(${X}) : on retrouve la résolution d'une équation, ou d'un système ! <button data-preset="intersection">Ajouter une deuxième droite</button></p>
    <div class="insight">💡 La pente est l'idée la plus importante de ce chapitre : pour les courbes qui ne sont pas des droites, la <b>dérivée</b> donnera la pente en chaque point.</div>`,
  bigPicture: `<p>Les fonctions sont le langage de la science : la position d'une planète en fonction du temps, le prix en fonction de la quantité, la température en fonction de l'altitude… Toutes les familles qui suivent (paraboles, exponentielles, sinusoïdes) sont des fonctions avec leur forme caractéristique.</p>`,

  viz(root) {
    const st = { a: 1, b: 1, g: false };
    const f = x => st.a * x + st.b, ga = -0.5, gb = 2;
    const P = { x: 2, y: f(2), constrain: x => { x = Math.max(-5.5, Math.min(5.5, x)); return [x, f(x)]; } };
    const plot = new ML.Plot(ML.vizCanvas(root, 340), { xmin: -6, xmax: 6, ymin: -6, ymax: 6, equal: true }, p => {
      p.grid({ xstep: 1, ystep: 1 });
      if (st.g) {
        p.line(0, gb, ga, { color: p.col.c4, width: 2.5 });
        if (st.a !== ga) { const xi = (gb - st.b) / (st.a - ga); p.point(xi, f(xi), { color: p.col.c4, r: 6, label: `(${fmt(xi)} ; ${fmt(f(xi))})` }); }
      }
      p.line(0, st.b, st.a, { color: p.col.c1, width: 3 });
      P.y = f(P.x);
      p.seg(P.x, P.y, P.x + 1, P.y, { color: p.col.c5, width: 2, dash: [5, 4] });
      p.seg(P.x + 1, P.y, P.x + 1, P.y + st.a, { color: p.col.c5, width: 2.5 });
      p.text(P.x + 0.5, P.y, '1', { color: p.col.c5, dy: st.a >= 0 ? 12 : -12, font: '600 13px system-ui' });
      p.text(P.x + 1, P.y + st.a / 2, `a = ${fmt(st.a)}`, { color: p.col.c5, align: 'left', dx: 8, font: '600 13px system-ui' });
      p.point(0, st.b, { color: p.col.c2, label: `b = ${fmt(st.b)}`, labelPos: 'nw' });
      if (st.a !== 0) p.point(-st.b / st.a, 0, { color: p.col.c3, label: 'zéro', labelPos: 'se' });
      p.point(P.x, P.y, { color: p.col.c1, r: 8, label: `(${fmt(P.x, 1)} ; ${fmt(P.y, 1)})` });
    });
    plot.draggable([P], update);
    const ctrls = ML.ctrls(root);
    const s = {
      a: ML.slider(ctrls, { label: 'pente <i>a</i>', min: -4, max: 4, step: 0.25, value: st.a, onInput: v => { st.a = v; update(); } }),
      b: ML.slider(ctrls, { label: 'ordonnée <i>b</i>', min: -5, max: 5, step: 0.5, value: st.b, onInput: v => { st.b = v; update(); } }),
    };
    const tg = ML.toggle(ctrls, '<span class="c4">Afficher <i>g</i>(<i>x</i>) = −0,5<i>x</i> + 2</span> et l\'intersection', st.g, v => { st.g = v; update(); });
    const out = ML.readout(root);
    function update() {
      plot.draw();
      const { a, b } = st;
      out.innerHTML = `<div class="big c1"><i>f</i>(${X}) = ${poly([[a, X], [b, '']])}</div>
        <div><i>f</i>(${fmt(P.x, 1)}) = ${fmt(a)} × ${fmt(P.x, 1)} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b))} = <b>${fmt(f(P.x), 2)}</b></div>
        <div class="note">${a > 0 ? 'a > 0 : la droite monte' : a < 0 ? 'a < 0 : la droite descend' : 'a = 0 : la droite est horizontale (fonction constante)'}${a !== 0 ? ` · zéro en ${X} = −${F(fmt(b), fmt(a))} = ${fmt(-b / a)}` : ''}</div>
        ${st.g ? `<div class="c4">${a === ga ? 'Droites parallèles : pas d\'intersection (l\'équation n\'a pas de solution).' : `Intersection : on résout ${poly([[a, X], [b, '']])} = −0,5${X} + 2 → ${X} = ${fmt((gb - b) / (a - ga))}`}</div>` : ''}`;
    }
    update();
    const set = v => { Object.assign(st, v); for (const k in v) if (s[k]) s[k].value = v[k]; update(); };
    return {
      preset(name) {
        if (name === 'pente') ML.tween(-3, 3, 2500, v => set({ a: Math.round(v * 4) / 4 }));
        if (name === 'plat') set({ a: 0 });
        if (name === 'origine') set({ b: 0 });
        if (name === 'intersection') { tg.value = true; set({ g: true }); }
      },
    };
  },

  game: {
    title: 'Détective des droites',
    intro: 'Lis des graphiques, calcule des images, des pentes et des intersections.',
    generate(d) {
      const type = pick(d < 0.3 ? ['eval', 'readEq', 'slope'] : d < 0.7 ? ['readEq', 'slope', 'zero', 'eval', 'readVal'] : ['zero', 'inter', 'slope', 'readEq']);
      if (type === 'eval') {
        const a = randNZ(-5, 5), b = rand(-9, 9), x = rand(-4, 6);
        return { type: 'number', prompt: `Soit <i>f</i>(${X}) = ${poly([[a, X], [b, '']])}. Calcule <b><i>f</i>(${x})</b>.`, answer: a * x + b,
          explain: `<i>f</i>(${x}) = ${a} × ${x < 0 ? `(${x})` : x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x + b}.` };
      }
      if (type === 'readEq' || type === 'readVal') {
        const a = pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3]), b = rand(-4, 4);
        const render = box => ML.gamePlot(box, { xmin: -6, xmax: 6, ymin: -6, ymax: 6, equal: true }, p => {
          p.grid({ xstep: 1, ystep: 1 }); p.line(0, b, a, { color: p.col.c1, width: 3 });
        });
        if (type === 'readVal') {
          const x = pick([-2, -1, 1, 2, 3].filter(x => Math.abs(a * x + b) <= 5));
          return { type: 'number', render, prompt: `D'après le graphique, combien vaut <b><i>f</i>(${x ?? 0})</b> ?`, answer: a * (x ?? 0) + b,
            explain: `On part de ${X} = ${x ?? 0} sur l'axe horizontal, on monte jusqu'à la droite et on lit <i>y</i> = ${fmt(a * (x ?? 0) + b)}.` };
        }
        const cands = [[a, b], [-a, b], [a, -b], [b || 1, a], [a * 2, b], [a, b + 1]];
        const seen = new Set(), opts = [];
        for (const c of cands) { const k = c.join(','); if (!seen.has(k)) { seen.add(k); opts.push(c); } }
        const choices = shuffle(opts.slice(0, 4));
        return { type: 'choice', render, prompt: 'Quelle est l\'équation de cette droite ?', choices: choices.map(([p, q]) => lin(p, q)),
          answer: choices.findIndex(c => c[0] === a && c[1] === b),
          explain: `Elle coupe l'axe vertical en ${fmt(b)} (donc <i>b</i> = ${fmt(b)}) et quand ${X} avance de 1, <i>y</i> varie de ${fmt(a)} (donc <i>a</i> = ${fmt(a)}).` };
      }
      if (type === 'slope') {
        const x1 = rand(-5, 3), x2 = x1 + rand(1, 4), a = randNZ(-3, 3), y1 = rand(-5, 5), y2 = y1 + a * (x2 - x1);
        return { type: 'number', prompt: `Une droite passe par A(${x1} ; ${y1}) et B(${x2} ; ${y2}). Quelle est sa <b>pente</b> ?`, answer: a,
          explain: `<i>a</i> = ${F(`${y2} − ${y1 < 0 ? `(${y1})` : y1}`, `${x2} − ${x1 < 0 ? `(${x1})` : x1}`)} = ${F(y2 - y1, x2 - x1)} = ${a}.` };
      }
      if (type === 'zero') {
        const a = randNZ(-5, 5), z = rand(-6, 6), b = -a * z;
        return { type: 'number', prompt: `Pour quelle valeur de ${X} a-t-on <i>f</i>(${X}) = 0, avec <i>f</i>(${X}) = ${poly([[a, X], [b, '']])} ?`, answer: z,
          explain: `${poly([[a, X], [b, '']])} = 0 ⟺ ${a}${X} = ${fmt(-b)} ⟺ ${X} = ${z}.` };
      }
      let a, c; do { a = randNZ(-4, 4); c = randNZ(-4, 4); } while (a === c);
      const xi = rand(-4, 4), b = rand(-5, 5), dd = a * xi + b - c * xi;
      return { type: 'number', prompt: `En quelle abscisse ${X} se croisent les droites <i>y</i> = ${poly([[a, X], [b, '']])} et <i>y</i> = ${poly([[c, X], [dd, '']])} ?`, answer: xi,
        explain: `On résout ${poly([[a, X], [b, '']])} = ${poly([[c, X], [dd, '']])} : ${fmt(a - c)}${X} = ${fmt(dd - b)}, donc ${X} = ${xi}.` };
    },
  },
});
})();
