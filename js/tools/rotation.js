(() => {
const { piFrac, mat } = ML;
const T = '<i>θ</i>', A = '<i>α</i>', v = '<b>v</b>', v2 = '<b>v′</b>';
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const snapDeg = a => rad(Math.round(deg(a)));  // arrondi au degré : évite les 0,1° parasites
const norm = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };  // → ]−π ; π]
// Toutes les valeurs affichées ont exactement 2 décimales (virgule française, vrai signe moins)
const f2 = x => { const s = x.toFixed(2); return (s === '-0.00' ? '0.00' : s).replace('.', ',').replace('-', '−'); };
// Angle en degrés suivi de sa valeur en radians : fraction de π pour les multiples de 15°, sinon 2 décimales
const ang = a => {
  const k = a / (Math.PI / 12), exact = Math.abs(k - Math.round(k)) < 1e-6;
  return `${f2(deg(a))}° <span class="muted">= ${exact ? piFrac(a) : f2(a)} rad</span>`;
};
const pt = (x, y) => `(${f2(x)} ; ${f2(y)})`;
const par = x => f2(x).startsWith('−') ? `(${f2(x)})` : f2(x);
const INIT = { r: 4, al: 0, th: 90 };

ML.registerTool({
  id: 'rotation', icon: '🔄', title: 'Rotation d\'un vecteur',
  summary: 'Faire tourner un vecteur dans le cercle trigonométrique et voir comment cos θ et sin θ donnent ses nouvelles coordonnées.',
  related: ['trigo', 'vecteurs', 'matrices', 'complexes'],
  explain: `
    <h2>Un vecteur, c'est un point sur un cercle</h2>
    <p>Un vecteur ${v} = (<i>x</i> ; <i>y</i>) a une <b>longueur</b> <i>r</i> = √(<i>x</i>² + <i>y</i>²) et fait un <b>angle</b> ${A} avec l'axe des <i>x</i>. Sa pointe est donc sur le cercle de rayon <i>r</i>, à l'angle ${A}, comme sur le cercle trigonométrique, mais agrandi <i>r</i> fois :</p>
    <div class="formula">${v} = (<i>r</i> cos ${A} ; <i>r</i> sin ${A})</div>

    <h2>Tourner, c'est ajouter un angle</h2>
    <p>Faire tourner ${v} d'un angle ${T} ne change pas sa longueur : la pointe glisse sur le même cercle, et son angle passe de ${A} à ${A} + ${T}.</p>
    <div class="formula">${v2} = (<i>r</i> cos(${A} + ${T}) ; <i>r</i> sin(${A} + ${T}))</div>
    <p>Les pointillés de la figure montrent les <b>projections</b> de ${v2} sur les axes : on lit directement <i>x′</i> sur l'axe horizontal et <i>y′</i> sur l'axe vertical.</p>
    <p><button data-preset="axe">Cas le plus simple : v sur l'axe des x</button> Avec ${A} = 0, on retrouve exactement le cercle trigonométrique : ${v2} = (<i>r</i> cos ${T} ; <i>r</i> sin ${T}).</p>

    <h2>Le sens de rotation</h2>
    <p>Un angle <b>positif</b> fait tourner dans le sens inverse des aiguilles d'une montre (le « sens trigonométrique »). Un angle <b>négatif</b> fait tourner dans le sens des aiguilles d'une montre.
      <button data-preset="90">+90°</button> <button data-preset="-90">−90°</button></p>

    <h2>Calculer sans connaître l'angle α</h2>
    <p>Les formules d'addition du cosinus et du sinus donnent :</p>
    <div class="formula">cos(${A} + ${T}) = cos ${A} cos ${T} − sin ${A} sin ${T}<br>sin(${A} + ${T}) = sin ${A} cos ${T} + cos ${A} sin ${T}</div>
    <p>En multipliant par <i>r</i>, et comme <i>r</i> cos ${A} = <i>x</i> et <i>r</i> sin ${A} = <i>y</i> :</p>
    <div class="formula"><i>x′</i> = <i>x</i> cos ${T} − <i>y</i> sin ${T}<br><i>y′</i> = <i>x</i> sin ${T} + <i>y</i> cos ${T}</div>
    <p>Il suffit donc de connaître cos ${T} et sin ${T}, qu'on lit sur le cercle unité. <button data-preset="unit">Afficher le cercle unité</button></p>

    <h2>Angles remarquables</h2>
    <ul>
      <li>${T} = 90° : cos = 0 et sin = 1, donc (<i>x</i> ; <i>y</i>) devient (−<i>y</i> ; <i>x</i>). <button data-preset="90">Voir</button></li>
      <li>${T} = 180° : cos = −1 et sin = 0, donc (<i>x</i> ; <i>y</i>) devient (−<i>x</i> ; −<i>y</i>), le demi-tour. <button data-preset="180">Voir</button></li>
      <li>Un tour complet (360°) ramène le vecteur à sa place. <button data-preset="play">Faire tourner</button></li>
    </ul>

    <h2>La même idée ailleurs</h2>
    <ul>
      <li><b>Matrices</b> : les deux formules s'écrivent ${mat([['cos θ', '−sin θ'], ['sin θ', 'cos θ']])} × ${v}.</li>
      <li><b>Nombres complexes</b> : si ${v} = <i>x</i> + <i>iy</i>, tourner de ${T}, c'est multiplier par cos ${T} + <i>i</i> sin ${T} = e<sup><i>i</i>θ</sup>.</li>
    </ul>`,

  mount(root) {
    // r et α sont la source de vérité : v en est déduit, ce qui évite d'accumuler les erreurs d'arrondi
    const st = { r: INIT.r, al: rad(INIT.al), th: rad(INIT.th), proj: true, trail: true, unit: false, hl: null };  // hl : vecteur survolé ('v' ou 'v2')
    const setV = () => { V.x = st.r * Math.cos(st.al); V.y = st.r * Math.sin(st.al); };
    // La pointe de v glisse sur son cercle : on change sa direction, pas sa longueur (réglée par le curseur du rayon)
    // L'angle α est arrondi au degré : sur l'axe des x, y vaut alors exactement 0
    const onCircle = (x, y) => {
      st.al = snapDeg(Math.atan2(y, x));
      setV();
      return [V.x, V.y];
    };
    const V = { x: 0, y: 0, constrain: onCircle };
    setV();
    const rot = t => [V.x * Math.cos(t) - V.y * Math.sin(t), V.x * Math.sin(t) + V.y * Math.cos(t)];
    // La pointe de v′ glisse sur le cercle : θ = (angle de la souris) − α, arrondi au degré comme α
    const R = { x: 0, y: 0, constrain: (x, y) => {
      st.th = snapDeg(norm(Math.atan2(y, x) - st.al));
      return rot(st.th);
    } };

    // Disposition : tuiles de résultats à gauche, figure et contrôles à droite
    const grid = ML.el('div', { class: 'tiles' }), stage = ML.el('div', { class: 'rot-stage' });
    root.append(ML.el('div', { class: 'rot-layout' }, grid, stage));

    const plot = new ML.Plot(ML.vizCanvas(stage, 540), { xmin: -5.2, xmax: 5.2, ymin: -5.2, ymax: 5.2, equal: true }, p => {
      const col = p.col, r = st.r, al = st.al;
      const bg = ML.alpha(col.panel, 0.85), font = '700 13px system-ui';
      [R.x, R.y] = rot(st.th);
      p.grid({ xstep: 1, ystep: 1 });
      p.arc(0, 0, r, 0, 2 * Math.PI, { color: col.muted, width: 1.5, dash: [4, 5] });

      if (st.unit) {
        p.arc(0, 0, 1, 0, 2 * Math.PI, { color: ML.alpha(col.c5, 0.7), width: 1.5 });
        p.point(Math.cos(st.th), Math.sin(st.th), { color: col.c5, r: 5 });
        p.text(Math.cos(st.th), Math.sin(st.th), '(cos θ ; sin θ)', { color: col.c5, font: '600 12px system-ui', bg, dx: 8, dy: -12, align: 'left' });
      }
      if (st.trail) p.arc(0, 0, r, al, al + st.th, { color: ML.alpha(col.c3, 0.5), width: 5 });

      // angles : α depuis l'axe des x, θ de v vers v′
      p.arc(0, 0, 0.55, 0, al, { color: ML.alpha(col.c1, 0.8), width: 1.5 });
      // Étiquette α avec sa valeur ; pour un petit α, décalée sous (ou sur) l'axe des x pour ne pas couvrir v
      const ma = al / 2, aRight = Math.cos(ma) >= 0, small = Math.abs(al) < rad(20);
      p.text(0.8 * Math.cos(ma), 0.8 * Math.sin(ma), 'α = ' + f2(deg(al)) + '°',
        { color: col.c1, font, bg, align: aRight ? 'left' : 'right', dx: aRight ? -4 : 4, dy: small ? (al >= 0 ? 14 : -14) : 0 });
      const rt = Math.min(1.3, r * 0.6);
      p.arc(0, 0, rt, al, al + st.th, { color: col.c5, width: 2.5 });
      // Étiquette θ avec sa valeur, poussée vers l'extérieur de l'arc pour ne pas couvrir les vecteurs
      const mid = al + st.th / 2, right = Math.cos(mid) >= 0;
      p.text((rt + 0.25) * Math.cos(mid), (rt + 0.25) * Math.sin(mid), 'θ = ' + f2(deg(st.th)) + '°',
        { color: col.c5, font, bg, align: right ? 'left' : 'right', dx: right ? -4 : 4 });

      if (st.proj) {
        p.seg(R.x, R.y, R.x, 0, { color: col.muted, width: 1.3, dash: [3, 4] });
        p.seg(R.x, R.y, 0, R.y, { color: col.muted, width: 1.3, dash: [3, 4] });
        p.seg(0, 0, R.x, 0, { color: col.c4, width: 6 });
        p.seg(0, 0, 0, R.y, { color: col.c2, width: 6 });
        p.text(R.x / 2, 0, 'x′ = ' + f2(R.x), { color: col.c4, font, bg, dy: R.y >= 0 ? 16 : -16 });
        p.text(0, R.y / 2, 'y′ = ' + f2(R.y), { color: col.c2, font, bg, dx: R.x >= 0 ? -10 : 10, align: R.x >= 0 ? 'right' : 'left' });  // texte plus long : aligné pour ne pas couvrir l'axe
      }

      // Halo sous le vecteur survolé (sur la figure ou via son panneau)
      if (st.hl === 'v') p.seg(0, 0, V.x, V.y, { color: ML.alpha(col.c1, 0.3), width: 14 });
      if (st.hl === 'v2') p.seg(0, 0, R.x, R.y, { color: ML.alpha(col.c3, 0.3), width: 14 });
      p.arrow(0, 0, V.x, V.y, { color: col.c1, width: 3 });
      p.text(V.x, V.y, 'v', { color: col.c1, font: '700 15px system-ui', bg, dx: 10, dy: -12, align: 'left' });
      p.arrow(0, 0, R.x, R.y, { color: col.c3, width: 4 });
      p.text(R.x, R.y, 'v′', { color: col.c3, font: '700 15px system-ui', bg, dx: 10, dy: 14, align: 'left' });
      p.point(V.x, V.y, { color: col.c1, r: st.hl === 'v' ? 9 : 7 });
      p.point(R.x, R.y, { color: col.c3, r: st.hl === 'v2' ? 10 : 8 });
    });
    // Pendant un glisser, le vecteur manipulé reste mis en avant même si la souris s'en éloigne
    let dragging = null;
    plot.draggable([V, R], pt => { dragging = pt === V ? 'v' : 'v2'; setHl(dragging); update(); });

    // Survol croisé : un vecteur de la figure ↔ son panneau
    const setHl = k => {
      if (st.hl === k) return;
      st.hl = k;
      t1.classList.toggle('hl', k === 'v');
      t3.classList.toggle('hl', k === 'v2');
      plot.draw();
    };
    // Distance en pixels entre la souris et le segment origine → pointe
    const distSeg = (px, py, x, y) => {
      const ax = plot.X(0), ay = plot.Y(0), bx = plot.X(x) - ax, by = plot.Y(y) - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * bx + (py - ay) * by) / (bx * bx + by * by || 1)));
      return Math.hypot(px - ax - t * bx, py - ay - t * by);
    };
    const hover = e => {
      const b = plot.c.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      const dv = distSeg(px, py, V.x, V.y), d2 = distSeg(px, py, R.x, R.y);
      setHl(Math.min(dv, d2) > 12 ? null : dv < d2 ? 'v' : 'v2');
    };
    plot.c.addEventListener('pointermove', e => { if (!dragging) hover(e); });
    plot.c.addEventListener('pointerup', e => { dragging = null; hover(e); });
    plot.c.addEventListener('pointercancel', () => { dragging = null; setHl(null); });
    plot.c.addEventListener('pointerleave', () => { if (!dragging) setHl(null); });

    const anim = ML.loop(dt => { st.th = norm(st.th + dt * 0.8); update(); });
    // À la pause, θ est arrondi au degré pour ne pas garder une valeur comme 90,1°
    const stopAnim = () => {
      if (anim.running) { anim.stop(); st.th = norm(snapDeg(st.th)); update(); }
      playBtn.innerHTML = '▶ Faire tourner';
    };
    const startAnim = () => { anim.start(); playBtn.innerHTML = '⏸ Pause'; };
    plot.c.addEventListener('pointerdown', stopAnim);

    const ctrls = ML.ctrls(stage);
    const sl = ML.slider(ctrls, { label: 'angle θ', min: -180, max: 180, step: 1, value: INIT.th, fmt: d => f2(d) + '°', onInput: d => { stopAnim(); st.th = rad(d); update(); } });
    const row = ML.btnRow(ctrls, [
      { label: '▶ Faire tourner', cls: 'primary', onClick: () => anim.running ? stopAnim() : startAnim() },
      { label: '↺ Réinitialiser', onClick: () => preset('reset') },
    ]);
    const playBtn = row.firstChild;
    const toggles = ML.el('div', { class: 'btn-row' });
    ctrls.append(toggles);
    const tg = {
      proj: ML.toggle(toggles, 'Projections sur les axes', st.proj, b => { st.proj = b; update(); }),
      trail: ML.toggle(toggles, 'Trace de la rotation', st.trail, b => { st.trail = b; update(); }),
      unit: ML.toggle(toggles, 'Cercle unité', st.unit, b => { st.unit = b; update(); }),
    };

    // Panneau de résultats : des tuiles construites une fois, dont on ne met à jour que les valeurs
    // reset : { tip, fn } ajoute une petite icône ↺ qui remet les valeurs de la tuile par défaut
    const tile = (cls, title, tip, reset) => {
      const t = ML.el('div', { class: 'tile ' + cls });
      const icons = ML.el('span', { class: 'tile-icons' });
      if (reset) {
        const b = ML.el('button', { class: 'tile-reset', type: 'button', 'aria-label': reset.tip, 'data-tip': reset.tip }, '↺');
        b.addEventListener('click', reset.fn);
        icons.append(b);
      }
      icons.append(ML.el('span', { class: 'tip-icon', tabindex: 0, 'data-tip': tip }, '?'));
      t.append(ML.el('div', { class: 'tile-head' }, ML.el('span', { html: title }), icons));
      grid.append(t);
      return t;
    };
    const line = (t, label, tip) => {
      const val = ML.el('span', { class: 'tile-val' });
      t.append(ML.el('div', { class: 'tile-row', tabindex: 0, 'data-tip': tip }, ML.el('span', { class: 'tile-label', html: label }), val));
      return val;
    };
    const t0 = tile('gen', 'Informations générales', 'Ce qui ne change pas pendant la rotation.',
      { tip: `Remettre le rayon à ${INIT.r}`, fn: () => { st.r = INIT.r; setV(); update(); } });
    const o = {
      r: line(t0, 'Rayon <i>r</i>', 'Rayon du cercle en pointillés : c\'est la longueur de v, et aussi celle de v′, car une rotation ne change jamais la longueur d\'un vecteur. r = √(x² + y²). Règle-le avec le curseur.'),
    };
    // Curseur du rayon, entre l'intitulé et la valeur : agrandit ou réduit v sans changer sa direction
    const rIn = ML.el('input', { type: 'range', class: 'tile-range', min: 0.5, max: 4.5, step: 0.01, value: INIT.r, 'aria-label': 'Rayon r' });
    o.r.before(rIn);
    rIn.addEventListener('input', () => {
      st.r = +rIn.value;
      setV();
      update();
    });
    const t1 = tile('c1', `Vecteur de départ ${v}`, 'Le vecteur que tu fais tourner. Fais glisser sa pointe bleue pour changer sa direction ; sa longueur se règle avec le curseur du rayon.',
      { tip: 'Remettre l\'angle α à 0°', fn: () => { st.al = 0; setV(); update(); } });
    Object.assign(o, {
      v: line(t1, 'Coordonnées', 'Déplacement horizontal (x) puis vertical (y) depuis l\'origine.'),
      al: line(t1, `Angle ${A}`, 'Angle entre l\'axe des x et le vecteur, compté dans le sens inverse des aiguilles d\'une montre.'),
    });
    const t3 = tile('c3', `Vecteur tourné ${v2}`, 'Le résultat de la rotation : même longueur que v, angle augmenté de θ.',
      { tip: 'Remettre l\'angle α + θ à 90° (en changeant θ)', fn: () => tweenTo(Math.round(deg(norm(rad(90) - st.al)))) });
    Object.assign(o, {
      v2: line(t3, 'Coordonnées', 'x′ et y′ : ce sont les longueurs rose et orange lues sur les axes.'),
      al2: line(t3, `Angle ${A} + ${T}`, 'L\'angle de départ plus l\'angle de rotation (ramené entre −180° et 180°).'),
    });
    const t2 = tile('c5', 'Rotation', 'De combien on fait tourner le vecteur. Règle-le avec le curseur ou en faisant glisser la pointe verte.');
    Object.assign(o, {
      th: line(t2, `Angle ${T}`, 'Positif : sens inverse des aiguilles d\'une montre. Négatif : sens des aiguilles d\'une montre.'),
      cos: line(t2, `cos ${T}`, 'Abscisse du point d\'angle θ sur le cercle unité (rayon 1). Active « Cercle unité » pour le voir.'),
      sin: line(t2, `sin ${T}`, 'Ordonnée du point d\'angle θ sur le cercle unité (rayon 1).'),
    });
    for (const [t, k] of [[t1, 'v'], [t3, 'v2']]) {
      t.addEventListener('mouseenter', () => setHl(k));
      t.addEventListener('mouseleave', () => setHl(null));
    }
    const t4 = tile('calc', 'Le calcul pas à pas', 'Comment obtenir les coordonnées de v′ à partir de x, y, cos θ et sin θ, sans avoir besoin de l\'angle α.');
    Object.assign(o, {
      x2: line(t4, '<span class="c4"><i>x′</i></span> = <i>x</i> cos θ − <i>y</i> sin θ', 'On remplace x, y, cos θ et sin θ par leurs valeurs.'),
      y2: line(t4, '<span class="c2"><i>y′</i></span> = <i>x</i> sin θ + <i>y</i> cos θ', 'On remplace x, y, cos θ et sin θ par leurs valeurs.'),
    });

    function update() {
      plot.draw();
      const r = st.r, al = st.al, c = Math.cos(st.th), s = Math.sin(st.th), d = deg(st.th);
      const [x2, y2] = rot(st.th), dr = Math.round(d);
      sl.value = dr;
      o.v.innerHTML = pt(V.x, V.y);
      o.r.innerHTML = f2(r);
      if (+rIn.value !== r) rIn.value = r;
      o.al.innerHTML = ang(al);
      o.th.innerHTML = ang(st.th);
      o.cos.innerHTML = f2(c);
      o.sin.innerHTML = f2(s);
      o.v2.innerHTML = pt(x2, y2);
      o.al2.innerHTML = ang(norm(al + st.th));
      o.x2.innerHTML = `${f2(V.x)} × ${par(c)} − ${par(V.y)} × ${par(s)} = <b>${f2(x2)}</b>`;
      o.y2.innerHTML = `${f2(V.x)} × ${par(s)} + ${par(V.y)} × ${par(c)} = <b>${f2(y2)}</b>`;
    }
    update();

    const tweenTo = d => { stopAnim(); ML.tween(st.th, rad(d), 900, a => { st.th = a; update(); }); };
    function preset(name) {
      if (name === 'play') { if (!anim.running) startAnim(); return; }
      if (name === 'reset') {
        stopAnim();
        Object.assign(st, { r: INIT.r, al: rad(INIT.al), th: rad(INIT.th), proj: true, trail: true, unit: false });
        for (const k in tg) tg[k].value = st[k];
        setV();
        update();
        return;
      }
      if (name === 'unit') { st.unit = true; tg.unit.value = true; update(); return; }
      if (name === 'axe') { st.al = 0; setV(); tweenTo(40); return; }
      tweenTo(+name);
    }
    return { preset };
  },
});
})();
