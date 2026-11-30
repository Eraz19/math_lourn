(() => {
const { frac: F, fracS, rand, pick, fmt, shuffle } = ML;

const EXP = {
  coin: { name: 'Pièce', outcomes: ['Pile', 'Face'], p: () => 1 / 2, roll: () => rand(0, 1), track: 0 },
  die: { name: 'Dé', outcomes: ['1', '2', '3', '4', '5', '6'], p: () => 1 / 6, roll: () => rand(0, 5), track: 5 },
  two: { name: 'Deux dés (somme)', outcomes: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], p: i => (6 - Math.abs(i + 2 - 7)) / 36, roll: () => rand(1, 6) + rand(1, 6) - 2, track: 5 },
};

ML.register({
  id: 'probas', icon: '🎲', title: 'Probabilités', category: 'Hasard', pos: [1, 4],
  summary: 'Mesurer les chances qu\'un événement se produise.',
  prereqs: [{ id: 'fractions', why: 'Une probabilité est une fraction : cas favorables / cas possibles.' }],
  vizHint: 'Lance beaucoup de fois : les fréquences observées (barres) se rapprochent des probabilités théoriques (traits). C\'est la loi des grands nombres.',
  theory: `
    <h2>Le hasard se mesure</h2>
    <div class="def">Pour une expérience où toutes les issues sont <b>équiprobables</b> :
      <div class="formula" style="margin:6px 0 0">P(A) = ${F('nombre de cas favorables', 'nombre de cas possibles')}</div></div>
    <div class="example">Avec un dé, P(« obtenir un nombre pair ») = ${F(3, 6)} = ${F(1, 2)} (issues 2, 4, 6 sur 6).</div>
    <p>Une probabilité est toujours entre <b>0</b> (impossible) et <b>1</b> (certain). On l'écrit aussi en pourcentage : ${F(1, 4)} = 25 %.</p>

    <h2>Fréquence et loi des grands nombres</h2>
    <p>Si on lance une pièce 10 fois, on n'obtient pas forcément 5 piles. Mais plus on répète l'expérience, plus la <b>fréquence observée</b> se rapproche de la probabilité.</p>
    <p><button data-preset="coin">Lancer une pièce</button> <button data-preset="die">Lancer un dé</button></p>
    <div class="insight">💡 C'est ce qui permet aux casinos et aux assurances de prévoir leurs gains : sur un grand nombre de parties, le hasard devient prévisible.</div>

    <h2>Événement contraire</h2>
    <p>« Non A » se produit exactement quand A ne se produit pas :</p>
    <div class="formula">P(non A) = 1 − P(A)</div>
    <div class="example">P(« ne pas faire 6 ») = 1 − ${F(1, 6)} = ${F(5, 6)}.</div>

    <h2>Événements indépendants</h2>
    <p>Si deux expériences ne s'influencent pas, les probabilités <b>se multiplient</b> :</p>
    <div class="formula">P(A et B) = P(A) × P(B)</div>
    <div class="example">Deux piles de suite : ${F(1, 2)} × ${F(1, 2)} = ${F(1, 4)}. Un double six : ${F(1, 6)} × ${F(1, 6)} = ${F(1, 36)}.</div>
    <p>Avec deux dés, la somme 7 est la plus probable : 6 combinaisons sur 36 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1). <button data-preset="two">Voir la somme de deux dés</button></p>

    <h2>Espérance : la moyenne à long terme</h2>
    <p>L'<b>espérance</b> est la valeur moyenne obtenue si on répète l'expérience énormément : on pondère chaque valeur par sa probabilité.</p>
    <div class="formula">E = <i>x</i><sub>1</sub>·<i>p</i><sub>1</sub> + <i>x</i><sub>2</sub>·<i>p</i><sub>2</sub> + …</div>
    <div class="example">Dé : E = (1+2+3+4+5+6) × ${F(1, 6)} = 3,5. Un jeu qui rapporte 12 € si on fait 6 (et 0 sinon) a une espérance de 12 × ${F(1, 6)} = 2 €.</div>`,
  bigPicture: `<p>Les probabilités sont nées au XVIIᵉ siècle d'une question de jeu posée à Pascal et Fermat. Aujourd'hui elles sont partout : physique quantique, météo, intelligence artificielle, finance. Quand les issues deviennent continues (une taille, un temps), les sommes deviennent des <b>intégrales</b> et apparaît la célèbre courbe en cloche, qui utilise l'<b>exponentielle</b>.</p>`,

  viz(root) {
    let kind = 'die', counts, n, last, history;
    const reset = () => { counts = EXP[kind].outcomes.map(() => 0); n = 0; last = null; history = []; };
    const top = ML.el('div', { class: 'viz-top' });
    root.append(top);
    const seg = ML.segmented(top, Object.entries(EXP).map(([k, e]) => ({ value: k, label: e.name })), kind, v => { kind = v; reset(); update(); });

    const hist = new ML.Canvas2D(ML.vizCanvas(root, 220), p => {
      const { ctx, w, h, col } = p, E = EXP[kind], k = E.outcomes.length;
      const pad = 34, bw = (w - pad - 10) / k, maxP = Math.max(...E.outcomes.map((_, i) => E.p(i)));
      const ymax = Math.min(1, Math.max(maxP * 1.6, ...counts.map(c => n ? c / n * 1.1 : 0)));
      const Y = v => h - 26 - v / ymax * (h - 46);
      ctx.strokeStyle = col.grid; ctx.fillStyle = col.muted; ctx.font = '11px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const step = ML.Plot.niceStep(ymax, h - 40);
      for (let v = 0; v <= ymax + 1e-9; v += step) { ctx.beginPath(); ctx.moveTo(pad, Y(v)); ctx.lineTo(w - 6, Y(v)); ctx.stroke(); ctx.fillText(fmt(v * 100, 0) + '%', pad - 4, Y(v)); }
      E.outcomes.forEach((o, i) => {
        const x = pad + i * bw + bw * 0.15, f = n ? counts[i] / n : 0;
        ctx.fillStyle = i === E.track ? col.c2 : ML.alpha(col.c1, 0.8);
        ctx.beginPath(); ctx.roundRect(x, Y(f), bw * 0.7, Y(0) - Y(f), [4, 4, 0, 0]); ctx.fill();
        ctx.strokeStyle = col.c5; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x - 3, Y(E.p(i))); ctx.lineTo(x + bw * 0.7 + 3, Y(E.p(i))); ctx.stroke();
        p.label(x + bw * 0.35, h - 12, o, { color: last === i ? col.text : col.muted, font: (last === i ? '700 ' : '') + '12px system-ui' });
      });
    });
    const run = new ML.Plot(ML.vizCanvas(root, 140), { xmin: 0, xmax: 10, ymin: 0, ymax: 1 }, p => {
      const E = EXP[kind], pt = E.p(E.track);
      const N = Math.max(10, history.length ? history[history.length - 1][0] : 10);
      p.setView({ xmin: -N * 0.06, xmax: N * 1.02, ymin: -0.05, ymax: Math.min(1.05, pt * 2.6) });
      p.grid({ labels: true });
      p.seg(0, pt, N, pt, { color: p.col.c5, width: 2, dash: [6, 5] });
      if (history.length > 1) {
        const { ctx } = p; ctx.strokeStyle = p.col.c2; ctx.lineWidth = 2; ctx.beginPath();
        history.forEach(([x, y], i) => i ? ctx.lineTo(p.X(x), p.Y(y)) : ctx.moveTo(p.X(x), p.Y(y)));
        ctx.stroke();
      }
      p.label(p.w - 8, 12, `fréquence de « ${E.outcomes[E.track]} » selon le nombre de lancers`, { align: 'right', color: p.col.muted, font: '11px system-ui' });
    });

    const throwN = k => {
      const E = EXP[kind];
      for (let i = 0; i < k; i++) {
        last = E.roll(); counts[last]++; n++;
        // historique sous-échantillonné pour garder la courbe légère
        if (n < 200 || n % Math.ceil(n / 200) === 0) history.push([n, counts[E.track] / n]);
      }
      update();
    };
    let auto = null;
    const ctrls = ML.ctrls(root);
    ML.btnRow(ctrls, [
      { label: 'Lancer ×1', onClick: () => throwN(1) },
      { label: '×10', onClick: () => throwN(10) },
      { label: '×100', onClick: () => throwN(100) },
      { label: '×1000', onClick: () => throwN(1000) },
      { label: '▶ En continu', cls: 'primary', onClick: e => {
        if (auto && auto.running) { auto.stop(); e.currentTarget.innerHTML = '▶ En continu'; return; }
        auto = auto || ML.loop(() => { throwN(Math.max(1, Math.floor(n / 60))); });
        auto.start(); e.currentTarget.innerHTML = '⏸ Pause';
      } },
      { label: '↺', onClick: () => { reset(); update(); } },
    ]);
    const out = ML.readout(root);
    function update() {
      hist.draw(); run.draw();
      const E = EXP[kind], t = E.track, pt = E.p(t);
      out.innerHTML = `<div><b>${n}</b> lancer${n > 1 ? 's' : ''}${last != null ? ` · dernier résultat : <b>${E.outcomes[last]}</b>` : ''}</div>
        <div><span class="c2">Fréquence de « ${E.outcomes[t]} »</span> : ${n ? fmt(counts[t] / n * 100, 1) + ' %' : '—'}
         &nbsp;·&nbsp; <span class="c5">probabilité théorique</span> : ${fracS(Math.round(pt * 36), 36)} ≈ ${fmt(pt * 100, 1)} %</div>
        <div class="note">${n < 30 ? 'Avec peu de lancers, les écarts sont grands…' : n < 1000 ? 'Ça se rapproche…' : 'Avec des milliers de lancers, fréquence ≈ probabilité.'}</div>`;
    }
    reset(); update();
    return { preset(name) { kind = name; seg.set(name); reset(); throwN(name === 'two' ? 500 : 30); } };
  },

  game: {
    title: 'Le casino des probabilités',
    intro: 'Calcule des probabilités (fraction, décimal ou pourcentage acceptés) et des espérances.',
    generate(d) {
      const num = (prompt, ans, explain) => ({ type: 'number', prompt, answer: ans, tol: 0.006, explain, placeholder: 'ex. 1/6, 0,25 ou 25 %' });
      const pool = d < 0.35 ? ['die', 'urn', 'compl'] : d < 0.7 ? ['urn', 'compl', 'indep', 'die', 'two'] : ['two', 'indep', 'esp', 'compare', 'atleast'];
      const type = pick(pool);
      if (type === 'die') {
        const ev = pick([
          ['un 6', 1, '6'], ['un nombre pair', 3, '2, 4, 6'], ['un nombre supérieur ou égal à 5', 2, '5, 6'],
          ['un multiple de 3', 2, '3, 6'], ['un nombre premier', 3, '2, 3, 5'], ['un nombre inférieur à 5', 4, '1, 2, 3, 4']]);
        return num(`On lance un dé équilibré à 6 faces. Quelle est la probabilité d'obtenir <b>${ev[0]}</b> ?`, ev[1] / 6,
          `Cas favorables : ${ev[2]} → ${F(ev[1], 6)} = ${fracS(ev[1], 6)}.`);
      }
      if (type === 'urn') {
        const r = rand(1, 9), b = rand(1, 9), g = d > 0.3 ? rand(0, 5) : 0;
        return num(`Une urne contient <b>${r} boules rouges</b>, <b>${b} bleues</b>${g ? ` et <b>${g} vertes</b>` : ''}. On tire une boule au hasard. Probabilité qu'elle soit <b>rouge</b> ?`,
          r / (r + b + g), `${r} rouges sur ${r + b + g} boules : ${F(r, r + b + g)}${ML.gcd(r, r + b + g) > 1 ? ' = ' + fracS(r, r + b + g) : ''}.`);
      }
      if (type === 'compl') {
        const p = rand(1, 19) * 5;
        return num(`La probabilité qu'il pleuve demain est de <b>${p} %</b>. Quelle est la probabilité qu'il <b>ne pleuve pas</b> ?`, 1 - p / 100,
          `Événement contraire : 1 − ${fmt(p / 100)} = ${fmt(1 - p / 100)} (soit ${100 - p} %).`);
      }
      if (type === 'indep') {
        const k = rand(2, d > 0.7 ? 5 : 3);
        return Math.random() < 0.5
          ? num(`On lance une pièce <b>${k} fois</b>. Probabilité d'obtenir <b>Pile à chaque fois</b> ?`, 0.5 ** k, `Lancers indépendants : (${F(1, 2)})<sup>${k}</sup> = ${F(1, 2 ** k)}.`)
          : num(`On lance <b>deux dés</b>. Probabilité d'obtenir <b>deux 6</b> ?`, 1 / 36, `${F(1, 6)} × ${F(1, 6)} = ${F(1, 36)} ≈ 2,8 %.`);
      }
      if (type === 'two') {
        const s = rand(2, 12), c = 6 - Math.abs(s - 7);
        return num(`On lance deux dés et on additionne. Probabilité que la somme fasse <b>${s}</b> ?`, c / 36,
          `${c} combinaison${c > 1 ? 's' : ''} sur 36 : ${F(c, 36)}${ML.gcd(c, 36) > 1 ? ' = ' + fracS(c, 36) : ''}.`);
      }
      if (type === 'atleast') {
        return num(`On lance une pièce <b>3 fois</b>. Probabilité d'obtenir <b>au moins une fois Face</b> ?`, 7 / 8,
          `Le contraire de « au moins un Face » est « que des Pile » : 1 − ${F(1, 8)} = ${F(7, 8)}.`);
      }
      if (type === 'esp') {
        const g = pick([6, 12, 18, 24, 30]);
        return { type: 'number', prompt: `Un jeu : on lance un dé, on gagne <b>${g} €</b> si on fait 6, rien sinon. Quel est le gain moyen (espérance) par partie, en € ?`,
          answer: g / 6, tol: 0.01, explain: `E = ${g} × ${F(1, 6)} + 0 × ${F(5, 6)} = ${fmt(g / 6)} €. Si la partie coûte plus cher, on perd en moyenne !` };
      }
      const opts = shuffle([['Faire 7 avec deux dés', 6 / 36], ['Faire 12 avec deux dés', 1 / 36], ['Faire Pile deux fois de suite', 1 / 4], ['Tirer un as dans un jeu de 52 cartes', 4 / 52]]);
      const best = opts.reduce((m, o, i) => o[1] > opts[m][1] ? i : m, 0);
      return { type: 'choice', prompt: 'Lequel de ces événements est le <b>plus probable</b> ?', choices: opts.map(o => o[0]), answer: best,
        explain: opts.map(o => `${o[0]} : ${fmt(o[1] * 100, 1)} %`).join('<br>') };
    },
  },
});
})();
