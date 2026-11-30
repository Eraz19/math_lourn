(() => {
const { frac: F, fracS, rand, randNZ, pick, poly, fmt, X } = ML;

const side = (x, n) => x && n ? `${x === 1 ? '' : x}x + ${n}` : x ? `${x === 1 ? '' : x}x` : `${n}`;

ML.register({
  id: 'equations', icon: '⚖️', title: 'Équations & algèbre', category: 'Algèbre', pos: [1, 0.6],
  summary: 'Trouver l\'inconnue en gardant l\'égalité en équilibre.',
  prereqs: [{ id: 'fractions', why: 'Les solutions sont souvent des fractions, et on divise les deux membres pour isoler <i>x</i>.' }],
  vizHint: 'Les boîtes bleues pèsent chacune x (inconnu), les poids orange pèsent 1. Isole une seule boîte x sans faire pencher la balance !',
  theory: `
    <h2>Une égalité avec une inconnue</h2>
    <div class="def">Une <b>équation</b> est une égalité contenant une inconnue (souvent ${X}). <b>Résoudre</b>, c'est trouver la ou les valeurs de ${X} qui rendent l'égalité vraie.</div>
    <div class="example"><span class="m">3${X} + 2 = ${X} + 8</span> : pour ${X} = 3, on a 3×3 + 2 = 11 et 3 + 8 = 11. ✓ Donc 3 est solution.</div>

    <h2>Le principe de la balance</h2>
    <p>Une équation est une <b>balance en équilibre</b>. Pour la garder équilibrée, on doit faire <b>exactement la même chose des deux côtés</b> :</p>
    <ul><li>ajouter ou soustraire le même nombre (ou la même quantité de ${X}) ;</li><li>multiplier ou diviser par le même nombre <b>non nul</b>.</li></ul>
    <p><button data-preset="exemple">Résoudre 3x + 2 = x + 8 sur la balance</button> <button data-preset="triche">Que se passe-t-il si on triche ?</button></p>

    <h2>La méthode pas à pas</h2>
    <div class="formula">
      3${X} + 2 = ${X} + 8<br>
      <span class="muted small">(− ${X} des deux côtés)</span> &nbsp; 2${X} + 2 = 8<br>
      <span class="muted small">(− 2 des deux côtés)</span> &nbsp; 2${X} = 6<br>
      <span class="muted small">(÷ 2 des deux côtés)</span> &nbsp; ${X} = 3
    </div>
    <p>L'idée : regrouper les ${X} d'un côté, les nombres de l'autre, puis diviser par le coefficient de ${X}. En général :</p>
    <div class="formula"><i>a</i>${X} + <i>b</i> = <i>c</i> &nbsp;⟺&nbsp; ${X} = ${F('<i>c</i> − <i>b</i>', '<i>a</i>')} &nbsp;&nbsp;(<i>a</i> ≠ 0)</div>
    <div class="insight">💡 Toujours <b>vérifier</b> en remplaçant ${X} par la solution dans l'équation de départ.</div>

    <h2>Développer et factoriser</h2>
    <p>La <b>distributivité</b> permet de transformer les expressions : <span class="m"><i>k</i>(<i>a</i> + <i>b</i>) = <i>ka</i> + <i>kb</i></span>.</p>
    <div class="example">2(${X} + 3) = 14 → 2${X} + 6 = 14 → 2${X} = 8 → ${X} = 4.</div>
    <p>Le <b>produit nul</b> : si <i>A</i> × <i>B</i> = 0, alors <i>A</i> = 0 ou <i>B</i> = 0. Ainsi (${X} − 2)(${X} + 3) = 0 a deux solutions : 2 et −3. C'est la clé des équations du second degré.</p>

    <h2>Systèmes : deux inconnues</h2>
    <p>Avec deux inconnues, il faut deux équations. On peut <b>substituer</b> :</p>
    <div class="example"><span class="m"><i>x</i> + <i>y</i> = 10</span> et <span class="m"><i>x</i> − <i>y</i> = 2</span>. On additionne : 2<i>x</i> = 12, donc <i>x</i> = 6, puis <i>y</i> = 4.</div>
    <div class="insight">💡 Graphiquement, chaque équation est une <b>droite</b>, et la solution est leur <b>point d'intersection</b> (voir Fonctions). Pour de gros systèmes, on utilise les <b>matrices</b>.</div>`,
  bigPicture: `<p>Le mot « algèbre » vient de l'arabe <i>al-jabr</i> (« la remise en place »), du titre d'un livre d'al-Khwârizmî (IXᵉ siècle) qui décrivait justement ces opérations faites des deux côtés. Son nom a donné le mot « algorithme ».</p>`,

  viz(root) {
    let eq, xv, hist, angle = 0;
    const weight = () => (eq.rx * xv + eq.rn) - (eq.lx * xv + eq.ln);
    const cv = new ML.Canvas2D(ML.vizCanvas(root, 300), p => {
      const { ctx, w, h, col } = p;
      const cx = w / 2, by = 82, L = Math.min(w * 0.36, 210), hang = 112;
      const pw = Math.min(150, L * 0.9), s = Math.min(18, pw / 7.5);
      // pied
      ctx.fillStyle = col.border;
      ctx.beginPath(); ctx.moveTo(cx, by); ctx.lineTo(cx - 26, h - 18); ctx.lineTo(cx + 26, h - 18); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.roundRect(cx - 60, h - 20, 120, 10, 5); ctx.fill();
      const ends = [[cx - L * Math.cos(angle), by - L * Math.sin(angle)], [cx + L * Math.cos(angle), by + L * Math.sin(angle)]];
      ctx.strokeStyle = col.muted; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...ends[0]); ctx.lineTo(...ends[1]); ctx.stroke();
      ctx.fillStyle = col.text; ctx.beginPath(); ctx.arc(cx, by, 6, 0, Math.PI * 2); ctx.fill();
      [[eq.lx, eq.ln], [eq.rx, eq.rn]].forEach(([nx, nn], k) => {
        const [ex, ey] = ends[k], py = ey + hang;
        ctx.strokeStyle = col.muted; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - pw / 2, py); ctx.moveTo(ex, ey); ctx.lineTo(ex + pw / 2, py); ctx.stroke();
        ctx.fillStyle = col.muted; ctx.beginPath(); ctx.roundRect(ex - pw / 2 - 6, py, pw + 12, 6, 3); ctx.fill();
        const items = [...Array(nx).fill('x'), ...Array(nn).fill('1')];
        const perRow = Math.floor(pw / (s + 3));
        items.forEach((it, i) => {
          const r = Math.floor(i / perRow), c = i % perRow, inRow = Math.min(perRow, items.length - r * perRow);
          const ix = ex - (inRow * (s + 3)) / 2 + c * (s + 3) + s / 2 + 1.5, iy = py - (r + 0.5) * (s + 3);
          if (it === 'x') {
            ctx.fillStyle = col.c1; ctx.beginPath(); ctx.roundRect(ix - s / 2, iy - s / 2, s, s, 4); ctx.fill();
            p.label(ix, iy + 1, 'x', { color: '#fff', font: `italic 700 ${s * 0.7}px Georgia, serif` });
          } else {
            ctx.fillStyle = col.c2; ctx.beginPath(); ctx.arc(ix, iy, s * 0.42, 0, Math.PI * 2); ctx.fill();
            p.label(ix, iy + 1, '1', { color: '#fff', font: `700 ${s * 0.55}px system-ui` });
          }
        });
      });
      const bal = weight() === 0;
      p.label(cx, 26, `${side(eq.lx, eq.ln)}  ${bal ? '=' : '≠'}  ${side(eq.rx, eq.rn)}`, { color: bal ? col.text : col.c4, font: '600 20px Georgia, serif' });
    });
    const anim = ML.loop(dt => {
      const target = Math.max(-0.3, Math.min(0.3, weight() * 0.05));
      angle += (target - angle) * Math.min(1, dt * 7);
      cv.draw();
      return Math.abs(target - angle) > 0.0005;
    });

    const ctrls = ML.ctrls(root);
    const out = ML.readout(root);
    const opBoth = ML.btnRow(ctrls, [
      { label: '−1 des deux côtés', onClick: () => op(e => { e.ln--; e.rn--; }, e => e.ln > 0 && e.rn > 0) },
      { label: '−x des deux côtés', onClick: () => op(e => { e.lx--; e.rx--; }, e => e.lx > 0 && e.rx > 0) },
      { label: '÷ des deux côtés', onClick: () => { const k = divisor(); if (k) op(e => { for (const key in e) e[key] /= k; }, () => true); } },
    ]);
    ML.btnRow(ctrls, [
      { label: '−1 à gauche seulement', onClick: () => op(e => { e.ln--; }, e => e.ln > 0) },
      { label: '−1 à droite seulement', onClick: () => op(e => { e.rn--; }, e => e.rn > 0) },
      { label: '↶ Annuler', onClick: () => { if (hist.length) { eq = hist.pop(); update(); } } },
      { label: '🎲 Nouvelle équation', cls: 'primary', onClick: () => { fresh(); update(); } },
    ]);
    const divBtn = opBoth.children[2];

    // Diviseur possible : quand un côté n'a que des x et que tout est divisible
    function divisor() {
      const k = eq.rx === 0 ? eq.lx : eq.lx === 0 ? eq.rx : 0;
      return k > 1 && [eq.lx, eq.ln, eq.rx, eq.rn].every(v => v % k === 0) ? k : 0;
    }
    function op(fn, ok) {
      if (!ok(eq)) { out.insertAdjacentHTML('beforeend', '<div class="note c4">Impossible : il n\'y a rien à retirer de ce côté.</div>'); return; }
      hist.push({ ...eq }); fn(eq); update();
    }
    function fresh(spec) {
      if (spec) {
        xv = spec.xv;
        eq = { ...spec.eq };
      } else {
        xv = rand(1, 5);
        const a = rand(2, 3), c = rand(0, a - 1), b = rand(0, 6);
        eq = { lx: a, ln: b, rx: c, rn: (a - c) * xv + b };
      }
      hist = [];
    }
    function update() {
      const k = divisor();
      divBtn.innerHTML = k ? `÷ ${k} des deux côtés` : '÷ des deux côtés';
      divBtn.disabled = !k;
      const wgt = weight();
      const solved = wgt === 0 && ((eq.lx === 1 && eq.ln === 0 && eq.rx === 0) || (eq.rx === 1 && eq.rn === 0 && eq.lx === 0));
      out.innerHTML = wgt !== 0
        ? `<div class="big c4">⚠ La balance penche !</div><div>Tu n'as pas fait la même chose des deux côtés : l'égalité est fausse. Clique sur « Annuler ».</div>`
        : solved ? `<div class="big c3">🎉 x = ${xv}</div><div class="note">Vérification dans l'équation de départ : chaque côté pèse le même poids quand chaque boîte vaut ${xv}.</div>`
        : `<div class="big">Équilibre ✓</div><div class="note">Objectif : obtenir une seule boîte x seule d'un côté. Retire ce qui est en trop… des deux côtés.</div>`;
      anim.start();
    }
    fresh(); update();
    return {
      preset(name) {
        if (name === 'exemple') { fresh({ xv: 3, eq: { lx: 3, ln: 2, rx: 1, rn: 8 } }); update(); }
        if (name === 'triche') { hist.push({ ...eq }); if (eq.ln > 0) eq.ln--; else eq.rn--; update(); }
      },
    };
  },

  game: {
    title: 'Chasseur d\'inconnues',
    intro: 'Résous chaque équation et donne la valeur de <i>x</i>. Les dernières ont parfois des solutions négatives ou fractionnaires.',
    generate(d) {
      const level = d < 0.25 ? 0 : d < 0.5 ? 1 : d < 0.75 ? 2 : 3;
      const q = (prompt, ans, explain, placeholder) => ({ type: 'number', prompt: `Résous : <div class="formula">${prompt}</div>`, answer: ans, tol: 1e-9, explain, placeholder: placeholder || 'x = ?' });
      if (level === 0) {
        if (Math.random() < 0.5) {
          const x = rand(-3, 15), a = rand(2, 15);
          return q(`${X} + ${a} = ${x + a}`, x, `On retire ${a} des deux côtés : ${X} = ${x + a} − ${a} = ${fmt(x)}.`);
        }
        const a = rand(2, 9), x = rand(-4, 10);
        return q(`${a}${X} = ${fmt(a * x)}`, x, `On divise par ${a} des deux côtés : ${X} = ${F(fmt(a * x), a)} = ${fmt(x)}.`);
      }
      if (level === 1) {
        const a = rand(2, 9), b = randNZ(-12, 12), x = rand(-5, 9), c = a * x + b;
        return q(`${poly([[a, X], [b, '']])} = ${fmt(c)}`, x,
          `${b > 0 ? '−' : '+'} ${Math.abs(b)} des deux côtés : ${a}${X} = ${fmt(c - b)}, puis ÷ ${a} : ${X} = ${fmt(x)}.`);
      }
      if (level === 2) {
        let a, c; do { a = rand(2, 9); c = rand(1, 8); } while (a === c);
        const x = rand(-5, 8), b = randNZ(-10, 10), dd = a * x + b - c * x;
        return q(`${poly([[a, X], [b, '']])} = ${poly([[c, X], [dd, '']])}`, x,
          `On regroupe : ${fmt(a - c)}${X} = ${fmt(dd - b)}, donc ${X} = ${F(fmt(dd - b), fmt(a - c))} = ${fmt(x)}.`);
      }
      if (Math.random() < 0.5) {
        const a = rand(2, 5), b = randNZ(-6, 6), x = rand(-4, 8);
        return q(`${a}(${poly([[1, X], [b, '']])}) = ${fmt(a * (x + b))}`, x,
          `On développe : ${poly([[a, X], [a * b, '']])} = ${fmt(a * (x + b))}, donc ${a}${X} = ${fmt(a * x)} et ${X} = ${fmt(x)}.`);
      }
      let a, b, c; do { a = rand(2, 9); b = randNZ(-9, 9); c = rand(-15, 20); } while ((c - b) % a === 0);
      return q(`${poly([[a, X], [b, '']])} = ${c}`, (c - b) / a,
        `${a}${X} = ${fmt(c - b)}, donc ${X} = ${fracS(c - b, a)} ≈ ${fmt((c - b) / a, 3)}.`, 'une fraction, ex. 7/3');
    },
  },
});
})();
