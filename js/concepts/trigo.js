(() => {
const { frac: F, rand, pick, fmt, piFrac, shuffle } = ML;
const T = '<i>θ</i>';
const rad = deg => deg * Math.PI / 180;
const NICE = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'], 180: ['−1', '0'] };

ML.register({
  id: 'trigo', icon: '🌀', title: 'Trigonométrie', category: 'Fonctions', pos: [3, 1],
  summary: 'Cercles, angles et ondes : les fonctions sinus et cosinus.',
  prereqs: [
    { id: 'fonctions', why: 'Sinus et cosinus sont des fonctions dont on étudie la courbe : la sinusoïde.' },
    { id: 'vecteurs', why: 'Le point du cercle unité est un vecteur de longueur 1 dont les coordonnées sont (cos θ ; sin θ).' },
  ],
  vizHint: 'Fais tourner le point sur le cercle (ou appuie sur ▶). Sa hauteur trace la courbe du sinus à droite : une onde naît d\'un cercle !',
  theory: `
    <h2>Mesurer les angles en radians</h2>
    <p>Sur un cercle de rayon 1, un angle se mesure par la <b>longueur de l'arc</b> qu'il intercepte : c'est le <b>radian</b>. Un tour complet fait 2π (le périmètre du cercle).</p>
    <div class="formula">360° = 2π rad &nbsp;&nbsp; 180° = π rad &nbsp;&nbsp; 90° = ${F('π', 2)} &nbsp;&nbsp; 60° = ${F('π', 3)} &nbsp;&nbsp; 45° = ${F('π', 4)} &nbsp;&nbsp; 30° = ${F('π', 6)}</div>

    <h2>Le cercle trigonométrique</h2>
    <div class="def">Sur le cercle de centre O et de rayon 1, le point M associé à l'angle ${T} a pour coordonnées <span class="m">(cos ${T} ; sin ${T})</span>.</div>
    <ul><li><b class="c1">cos ${T}</b> est l'abscisse (projection horizontale),</li><li><b class="c2">sin ${T}</b> est l'ordonnée (hauteur).</li></ul>
    <p><button data-preset="30">30°</button> <button data-preset="45">45°</button> <button data-preset="60">60°</button> <button data-preset="90">90°</button> <button data-preset="150">150°</button></p>
    <p>Comme OM = 1, Pythagore donne la relation fondamentale :</p>
    <div class="formula">cos²${T} + sin²${T} = 1</div>

    <h2>Dans un triangle rectangle</h2>
    <p>Pour un angle aigu d'un triangle rectangle (moyen mnémotechnique : <b>SOH CAH TOA</b>) :</p>
    <div class="formula">sin ${T} = ${F('opposé', 'hypoténuse')} &nbsp;&nbsp; cos ${T} = ${F('adjacent', 'hypoténuse')} &nbsp;&nbsp; tan ${T} = ${F('opposé', 'adjacent')} = ${F('sin ' + T, 'cos ' + T)}</div>
    <div class="example">Une échelle de 5 m fait un angle de 60° avec le sol. Sa hauteur atteinte : 5 × sin 60° ≈ 5 × 0,866 ≈ 4,33 m.</div>

    <h2>Des cercles aux ondes</h2>
    <p>Si le point tourne à vitesse constante, sa hauteur oscille : c'est la courbe <b>sinusoïde</b>. Elle se répète tous les 2π : sin est <b>périodique</b>. <button data-preset="play">Faire tourner</button></p>
    <div class="insight">💡 Le son, la lumière, le courant alternatif, les marées : tout ce qui oscille est décrit par des sinus. Et avec les <b>nombres complexes</b>, cos et sin s'unissent dans <span class="m">e<sup>i${T}</sup> = cos ${T} + <i>i</i> sin ${T}</span>.</div>`,
  bigPicture: `<p>Joseph Fourier a montré au XIXᵉ siècle que <b>n'importe quel signal</b> (une voix, une musique, une image) peut s'écrire comme une somme de sinus. C'est le principe du MP3, du JPEG et de l'égaliseur de ta musique.</p>`,

  viz(root) {
    let th = rad(40), showCos = false;
    const X0 = 1.6;
    const P = { x: Math.cos(th), y: Math.sin(th), constrain: (x, y) => { th = (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI); return [Math.cos(th), Math.sin(th)]; } };
    const plot = new ML.Plot(ML.vizCanvas(root, 280), { xmin: -1.35, xmax: X0 + 2 * Math.PI + 0.3, ymin: -1.3, ymax: 1.3, equal: true }, p => {
      const c = Math.cos(th), s = Math.sin(th), col = p.col;
      p.seg(-1.3, 0, 1.3, 0, { color: col.axis, width: 1 }); p.seg(0, -1.25, 0, 1.25, { color: col.axis, width: 1 });
      p.seg(X0, 0, X0 + 2 * Math.PI + 0.2, 0, { color: col.axis, width: 1 });
      p.seg(X0, -1.15, X0, 1.15, { color: col.axis, width: 1 });
      for (let k = 1; k <= 4; k++) {
        const x = X0 + k * Math.PI / 2;
        p.seg(x, -0.05, x, 0.05, { color: col.axis, width: 1 });
        p.text(x, 0, piFrac(k * Math.PI / 2), { dy: 14, color: col.muted, font: '11px system-ui' });
      }
      p.seg(X0 - 0.05, 1, X0 + 2 * Math.PI, 1, { color: col.grid, width: 1 }); p.seg(X0 - 0.05, -1, X0 + 2 * Math.PI, -1, { color: col.grid, width: 1 });
      p.arc(0, 0, 1, 0, 2 * Math.PI, { color: col.muted, width: 1.5 });
      p.fn(x => Math.sin(x - X0), { from: X0, to: X0 + 2 * Math.PI, color: ML.alpha(col.c2, 0.25), width: 2 });
      if (showCos) p.fn(x => Math.cos(x - X0), { from: X0, to: X0 + 2 * Math.PI, color: ML.alpha(col.c1, 0.6), width: 2, dash: [5, 4] });
      p.fn(x => Math.sin(x - X0), { from: X0, to: X0 + th, color: col.c2, width: 3 });
      p.arc(0, 0, 0.22, 0, th, { color: col.c5, width: 2 });
      p.seg(0, 0, c, s, { color: col.text, width: 2 });
      p.seg(0, 0, c, 0, { color: col.c1, width: 5 });
      p.seg(c, 0, c, s, { color: col.c2, width: 5 });
      p.seg(c, s, X0 + th, s, { color: col.muted, width: 1, dash: [3, 4] });
      p.point(X0 + th, s, { color: col.c2, r: 5 });
      if (showCos) p.point(X0 + th, c, { color: col.c1, r: 4 });
      p.point(c, s, { color: col.c5, r: 8 });
      p.text(c / 2, 0, 'cos', { dy: s >= 0 ? 12 : -12, color: col.c1, font: '700 12px system-ui' });
      p.text(c, s / 2, 'sin', { dx: c >= 0 ? 18 : -18, color: col.c2, font: '700 12px system-ui' });
    });
    plot.draggable([P], () => { anim.stop(); playBtn.innerHTML = '▶ Tourner'; sync(); });
    const anim = ML.loop(dt => { th = (th + dt * 0.9) % (2 * Math.PI); sync(); });
    const ctrls = ML.ctrls(root);
    const sl = ML.slider(ctrls, { label: 'angle', min: 0, max: 360, step: 1, value: 40, fmt: v => v + '°', onInput: v => { anim.stop(); playBtn.innerHTML = '▶ Tourner'; th = rad(v); sync(); } });
    const row = ML.btnRow(ctrls, [{ label: '▶ Tourner', cls: 'primary', onClick: () => toggle() }]);
    const playBtn = row.firstChild;
    ML.toggle(row, '<span class="c1">Afficher la courbe de cos</span>', false, v => { showCos = v; sync(); });
    const toggle = () => { if (anim.running) { anim.stop(); playBtn.innerHTML = '▶ Tourner'; } else { anim.start(); playBtn.innerHTML = '⏸ Pause'; } };
    const out = ML.readout(root);
    function sync() {
      P.x = Math.cos(th); P.y = Math.sin(th);
      const deg = Math.round(th * 180 / Math.PI) % 360;
      sl.value = deg;
      plot.draw();
      const c = Math.cos(th), s = Math.sin(th), nice = NICE[deg];
      out.innerHTML = `<div class="big">${T} = ${deg}° = ${piFrac(rad(deg))} rad</div>
        <div><span class="c1">cos ${T} = ${fmt(c, 3)}</span>${nice ? ` <span class="note">(${nice[0]})</span>` : ''} &nbsp;·&nbsp; <span class="c2">sin ${T} = ${fmt(s, 3)}</span>${nice ? ` <span class="note">(${nice[1]})</span>` : ''}
          &nbsp;·&nbsp; tan ${T} = ${Math.abs(c) < 1e-9 ? 'non définie' : fmt(s / c, 3)}</div>
        <div class="note">cos² + sin² = ${fmt(c * c, 3)} + ${fmt(s * s, 3)} = ${fmt(c * c + s * s, 3)}</div>`;
    }
    sync();
    return {
      preset(name) {
        if (name === 'play') { if (!anim.running) toggle(); return; }
        anim.stop(); playBtn.innerHTML = '▶ Tourner';
        const from = th, to = rad(+name);
        ML.tween(from, to, 700, v => { th = v; sync(); });
      },
    };
  },

  game: {
    title: 'Le manège trigonométrique',
    intro: 'Convertis des angles, retrouve des valeurs remarquables et résous des triangles. Tu peux écrire <b>√3/2</b> ou <b>π/3</b>.',
    generate(d) {
      const type = pick(d < 0.3 ? ['toRad', 'toDeg', 'value'] : d < 0.7 ? ['value', 'circle', 'triangle', 'toRad'] : ['triangle', 'identity', 'circle', 'value']);
      if (type === 'toRad') {
        const all = [30, 45, 60, 90, 120, 135, 150, 180, 270, 360];
        const deg = pick(all), opts = shuffle([deg, ...shuffle(all.filter(x => x !== deg)).slice(0, 3)]);
        return { type: 'choice', prompt: `Combien font <b>${deg}°</b> en radians ?`, choices: opts.map(o => piFrac(rad(o))), answer: opts.indexOf(deg),
          explain: `${deg}° = ${deg} × ${F('π', 180)} = ${piFrac(rad(deg))} rad.` };
      }
      if (type === 'toDeg') {
        const deg = pick([30, 45, 60, 90, 120, 135, 180, 270]);
        return { type: 'number', prompt: `Combien font <b>${piFrac(rad(deg))} rad</b> en degrés ?`, answer: deg, explain: `π rad = 180°, donc ${piFrac(rad(deg))} = ${deg}°.` };
      }
      if (type === 'value') {
        const deg = pick([0, 30, 45, 60, 90, 180]), fn = pick(['cos', 'sin']);
        const v = fn === 'cos' ? Math.cos(rad(deg)) : Math.sin(rad(deg));
        return { type: 'number', placeholder: 'ex. 1/2, √3/2 ou 0,866', prompt: `Que vaut <b>${fn}(${deg}°)</b> ?`, answer: v, tol: 0.005,
          explain: `${fn}(${deg}°) = ${NICE[deg][fn === 'cos' ? 0 : 1]} ≈ ${fmt(v, 3)}. Sur le cercle : c'est ${fn === 'cos' ? 'l\'abscisse' : 'la hauteur'} du point à ${deg}°.` };
      }
      if (type === 'circle') {
        const all = [30, 60, 120, 150, 210, 240, 300, 330, 90, 180, 270, 45, 135];
        const deg = pick(all), opts = shuffle([deg, ...shuffle(all.filter(x => Math.abs(x - deg) >= 30)).slice(0, 3)]);
        return { type: 'choice', prompt: 'Quel angle correspond au point jaune sur le cercle ?',
          render: box => ML.gamePlot(box, { xmin: -1.4, xmax: 1.4, ymin: -1.4, ymax: 1.4, equal: true }, p => {
            p.grid({ xstep: 0.5, ystep: 0.5 }); p.arc(0, 0, 1, 0, 2 * Math.PI, { color: p.col.muted, width: 1.5 });
            const t = rad(deg); p.seg(0, 0, Math.cos(t), Math.sin(t), { color: p.col.text, width: 2 }); p.arc(0, 0, 0.2, 0, t, { color: p.col.c5, width: 2 });
            p.point(Math.cos(t), Math.sin(t), { color: p.col.c5, r: 8 });
          }, 240),
          choices: opts.map(o => `${o}°`), answer: opts.indexOf(deg),
          explain: `Le point a pour coordonnées (${fmt(Math.cos(rad(deg)), 2)} ; ${fmt(Math.sin(rad(deg)), 2)}), ce qui correspond à ${deg}°.` };
      }
      if (type === 'triangle') {
        const h = rand(4, 12), ang = pick([30, 40, 50, 60, 35, 25]), ask = pick(['opposé', 'adjacent']);
        const val = ask === 'opposé' ? h * Math.sin(rad(ang)) : h * Math.cos(rad(ang));
        return { type: 'number', placeholder: 'arrondi au centième', tol: 0.05,
          prompt: `Dans un triangle rectangle, l'hypoténuse mesure <b>${h}</b> et un angle aigu vaut <b>${ang}°</b>. Combien mesure le côté <b>${ask}</b> à cet angle ?`,
          render: box => ML.gamePlot(box, { xmin: -0.5, xmax: 6, ymin: -0.6, ymax: 3.6, equal: true }, p => {
            const L = 5, t = rad(ang), A = [0, 0], B = [L * Math.cos(t), 0], C = [L * Math.cos(t), L * Math.sin(t)];
            p.polygon([A, B, C], { fill: ML.alpha(p.col.c1, 0.1), stroke: p.col.c1 });
            p.arc(0, 0, 0.7, 0, t, { color: p.col.c5, width: 2 });
            p.text(0.95, 0.25, `${ang}°`, { color: p.col.c5, font: '600 13px system-ui' });
            p.text(C[0] / 2 - 0.2, C[1] / 2 + 0.25, `${h}`, { color: p.col.text, font: '700 14px system-ui' });
            p.text(B[0] / 2, 0, ask === 'adjacent' ? '?' : 'adjacent', { dy: 14, color: ask === 'adjacent' ? p.col.c2 : p.col.muted, font: '700 13px system-ui' });
            p.text(B[0], C[1] / 2, ask === 'opposé' ? '?' : 'opposé', { dx: 10, align: 'left', color: ask === 'opposé' ? p.col.c2 : p.col.muted, font: '700 13px system-ui' });
            p.polygon([[B[0] - 0.25, 0], [B[0] - 0.25, 0.25], [B[0], 0.25]], { stroke: p.col.muted, width: 1 });
          }, 220),
          answer: val, explain: `${ask} = hypoténuse × ${ask === 'opposé' ? 'sin' : 'cos'}(${ang}°) = ${h} × ${fmt(ask === 'opposé' ? Math.sin(rad(ang)) : Math.cos(rad(ang)), 3)} ≈ ${fmt(val)}.` };
      }
      const [c, s] = pick([[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]);
      return { type: 'number', prompt: `On sait que <b>cos ${T} = ${fmt(c)}</b> et que ${T} est entre 0 et 90°. Que vaut <b>sin ${T}</b> ?`, answer: s, tol: 0.005,
        explain: `sin² ${T} = 1 − cos² ${T} = 1 − ${fmt(c * c, 4)} = ${fmt(s * s, 4)}, donc sin ${T} = ${fmt(s)} (positif car ${T} est entre 0 et 90°).` };
    },
  },
});
})();
