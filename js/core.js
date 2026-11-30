/* MathLourn — noyau : registre des concepts, utilitaires, graphiques, progression */
'use strict';

const ML = (window.ML = { concepts: [], byId: {}, cleanups: [] });

ML.register = c => { ML.concepts.push(c); ML.byId[c.id] = c; };
ML.dependents = id => ML.concepts.filter(c => c.prereqs.some(p => p.id === id));
ML.ordered = () => ML.concepts.slice().sort((a, b) => a.pos[0] - b.pos[0] || a.pos[1] - b.pos[1]);

// Tout ce qui tourne (animations, observateurs) s'enregistre ici et est arrêté au changement de page.
ML.onCleanup = fn => ML.cleanups.push(fn);
ML.runCleanups = () => {
  for (const fn of ML.cleanups.splice(0)) { try { fn(); } catch (e) { console.error(e); } }
};

/* ---------- Nombres ---------- */
ML.rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
ML.randNZ = (a, b) => { let v; do v = ML.rand(a, b); while (v === 0); return v; };
ML.pick = arr => arr[Math.floor(Math.random() * arr.length)];
ML.shuffle = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
ML.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
ML.round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
// Format français : virgule décimale, vrai signe moins
ML.fmt = (x, d = 2) => {
  if (!isFinite(x)) return x > 0 ? '+∞' : x < 0 ? '−∞' : '—';
  let r = ML.round(x, d);
  if (Object.is(r, -0)) r = 0;
  return String(r).replace('.', ',').replace('-', '−');
};

// Lit une réponse : "3/4", "0,75", "75%", "-2", "π/3", "2pi", "√2/2"
ML.parseNum = s => {
  s = String(s).trim().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  if (!s) return NaN;
  let scale = 1;
  if (s.endsWith('%')) { scale = 0.01; s = s.slice(0, -1); }
  s = s.replace(/π|pi/g, '*' + Math.PI + '*')
       .replace(/(?:√|sqrt)\(?(\d+(?:\.\d+)?)\)?/g, (_, n) => '*' + Math.sqrt(+n) + '*');
  const term = t => {
    let v = 1, any = false;
    for (const p of t.split('*')) {
      if (p === '' || p === '+') continue;
      if (p === '-') { v = -v; continue; }
      const n = Number(p);
      if (!isFinite(n)) return NaN;
      v *= n; any = true;
    }
    return any ? v : NaN;
  };
  const parts = s.split('/');
  if (parts.length > 2) return NaN;
  return (parts.length === 2 ? term(parts[0]) / term(parts[1]) : term(parts[0])) * scale;
};

/* ---------- Écriture mathématique (HTML) ---------- */
ML.frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
// Fraction simplifiée, entier si possible
ML.fracS = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = ML.gcd(n, d); n /= g; d /= g;
  if (d === 1) return ML.fmt(n);
  return (n < 0 ? '−' : '') + ML.frac(Math.abs(n), d);
};
// Polynôme : ML.poly([[3,'x²'],[-2,'x'],[5,'']]) → "3x² − 2x + 5"
ML.poly = terms => {
  let out = '';
  for (const [c, v] of terms) {
    if (!c) continue;
    const abs = Math.abs(c);
    const coef = abs === 1 && v ? '' : ML.fmt(abs);
    out += out ? (c < 0 ? ' − ' : ' + ') + coef + v : (c < 0 ? '−' : '') + coef + v;
  }
  return out || '0';
};
ML.X = '<i>x</i>';
ML.mat = rows => `<span class="mat" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.flat().map(v => `<span>${typeof v === 'number' ? ML.fmt(v) : v}</span>`).join('')}</span>`;
ML.vec = (x, y) => ML.mat([[x], [y]]);
ML.cx = (a, b, d = 2) => {
  a = ML.round(a, d); b = ML.round(b, d);
  if (!b) return ML.fmt(a, d);
  const bi = (Math.abs(b) === 1 ? '' : ML.fmt(Math.abs(b), d)) + '<i>i</i>';
  if (!a) return (b < 0 ? '−' : '') + bi;
  return `${ML.fmt(a, d)} ${b < 0 ? '−' : '+'} ${bi}`;
};
// Angle en radians écrit comme fraction de π quand c'est possible
ML.piFrac = rad => {
  const k = rad / (Math.PI / 12);
  if (Math.abs(k - Math.round(k)) > 1e-6) return ML.fmt(rad, 3);
  let n = Math.round(k), d = 12;
  if (n === 0) return '0';
  const g = ML.gcd(n, d); n /= g; d /= g;
  const num = (n < 0 ? '−' : '') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π';
  return d === 1 ? num : `${num}/${d}`;
};

/* ---------- DOM ---------- */
ML.el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};

ML.vizCanvas = (root, height = 340) => {
  const c = ML.el('canvas', { class: 'viz-canvas', style: `height:${height}px` });
  root.append(c);
  return c;
};
ML.readout = root => { const d = ML.el('div', { class: 'readout' }); root.append(d); return d; };
ML.ctrls = (root, cls = '') => { const d = ML.el('div', { class: 'ctrls ' + cls }); root.append(d); return d; };

ML.slider = (parent, { label, min, max, step = 1, value, fmt = v => ML.fmt(v), onInput }) => {
  const input = ML.el('input', { type: 'range', min, max, step, value });
  const out = ML.el('output');
  parent.append(ML.el('label', { class: 'ctrl' }, ML.el('span', { class: 'ctrl-label', html: label }), input, out));
  const upd = () => { out.innerHTML = fmt(+input.value); };
  input.addEventListener('input', () => { upd(); onInput && onInput(+input.value); });
  upd();
  return { get value() { return +input.value; }, set value(v) { input.value = v; upd(); }, input };
};

ML.toggle = (parent, label, checked, onChange) => {
  const input = ML.el('input', { type: 'checkbox', checked });
  input.addEventListener('change', () => onChange(input.checked));
  parent.append(ML.el('label', { class: 'toggle' }, input, ML.el('span', { html: label })));
  return { get value() { return input.checked; }, set value(v) { input.checked = v; } };
};

ML.segmented = (parent, options, value, onChange) => {
  const wrap = ML.el('div', { class: 'seg' });
  const btns = options.map(o => {
    const b = ML.el('button', { type: 'button', html: o.label, onclick: () => { api.set(o.value); onChange(o.value); } });
    b.dataset.v = o.value;
    wrap.append(b);
    return b;
  });
  const api = { value, set(v) { api.value = v; btns.forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); } };
  api.set(value);
  parent.append(wrap);
  return api;
};

ML.btnRow = (parent, items) => {
  const row = ML.el('div', { class: 'btn-row' });
  for (const it of items) row.append(ML.el('button', { type: 'button', class: 'btn small ' + (it.cls || ''), html: it.label, onclick: it.onClick }));
  parent.append(row);
  return row;
};

/* ---------- Animation ---------- */
ML.loop = fn => {
  let id = null, last = 0;
  const step = t => {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    if (fn(dt) === false) { id = null; return; }
    id = requestAnimationFrame(step);
  };
  const api = {
    start() { if (id == null) { last = 0; id = requestAnimationFrame(step); } },
    stop() { if (id != null) cancelAnimationFrame(id); id = null; },
    get running() { return id != null; },
  };
  ML.onCleanup(api.stop);
  return api;
};
ML.tween = (from, to, ms, onUpdate) => {
  const t0 = performance.now();
  const l = ML.loop(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    onUpdate(from + (to - from) * e, k);
    return k < 1;
  });
  l.start();
  return l;
};

/* ---------- Couleurs ---------- */
ML.palette = () => {
  const s = getComputedStyle(document.documentElement);
  const g = n => s.getPropertyValue('--' + n).trim();
  const p = {};
  for (const n of ['text', 'muted', 'grid', 'axis', 'panel', 'bg', 'border', 'c1', 'c2', 'c3', 'c4', 'c5', 'accent']) p[n] = g(n);
  return p;
};
ML.alpha = (hex, a) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* ---------- Canvas ---------- */
ML.Canvas2D = class {
  constructor(canvas, draw) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.drawFn = draw;
    this.w = 1; this.h = 1;
    this.ro = new ResizeObserver(() => { this.resize(); this.draw(); });
    this.ro.observe(canvas);
    ML.onCleanup(() => this.ro.disconnect());
  }
  resize() {
    const r = this.c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  draw() {
    if (this.w < 2) return;
    this.col = ML.palette();
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.drawFn && this.drawFn(this);
  }
  // Texte en coordonnées pixel
  label(px, py, str, { color = this.col.text, align = 'center', base = 'middle', font = '13px system-ui, sans-serif', bg } = {}) {
    const { ctx } = this;
    ctx.font = font; ctx.textAlign = align; ctx.textBaseline = base;
    if (bg) {
      const m = ctx.measureText(str), w = m.width + 8, h = 18;
      const x = align === 'center' ? px - w / 2 : align === 'right' ? px - w + 4 : px - 4;
      const y = base === 'middle' ? py - h / 2 : base === 'bottom' ? py - h + 2 : py - 2;
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill();
    }
    ctx.fillStyle = color; ctx.fillText(str, px, py);
  }
};

/* Repère cartésien : coordonnées « monde » → pixels */
ML.Plot = class extends ML.Canvas2D {
  constructor(canvas, view, draw) {
    super(canvas, draw);
    this.view = view;
    this.updateView();
  }
  resize() { super.resize(); this.updateView(); }
  setView(v) { this.view = { ...this.view, ...v }; this.updateView(); }
  updateView() {
    const v = this.view;
    if (!v) return;
    Object.assign(this, { xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax });
    if (v.equal) { // même échelle sur les deux axes (cercles ronds)
      const cx = (v.xmin + v.xmax) / 2, cy = (v.ymin + v.ymax) / 2;
      const s = Math.max((v.xmax - v.xmin) / this.w, (v.ymax - v.ymin) / this.h);
      this.xmin = cx - s * this.w / 2; this.xmax = cx + s * this.w / 2;
      this.ymin = cy - s * this.h / 2; this.ymax = cy + s * this.h / 2;
    }
  }
  X(x) { return (x - this.xmin) / (this.xmax - this.xmin) * this.w; }
  Y(y) { return this.h - (y - this.ymin) / (this.ymax - this.ymin) * this.h; }
  toX(px) { return this.xmin + px / this.w * (this.xmax - this.xmin); }
  toY(py) { return this.ymin + (this.h - py) / this.h * (this.ymax - this.ymin); }
  get unit() { return this.w / (this.xmax - this.xmin); }

  static niceStep(range, px) {
    const target = range / Math.max(1, px / 60);
    const p = 10 ** Math.floor(Math.log10(target)), m = target / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  grid({ xstep, ystep, labels = true, xFmt, yFmt } = {}) {
    const { ctx } = this;
    const sx = xstep || ML.Plot.niceStep(this.xmax - this.xmin, this.w);
    const sy = ystep || ML.Plot.niceStep(this.ymax - this.ymin, this.h);
    ctx.lineWidth = 1; ctx.strokeStyle = this.col.grid;
    ctx.beginPath();
    for (let k = Math.ceil(this.xmin / sx); k * sx <= this.xmax; k++) { const X = Math.round(this.X(k * sx)) + 0.5; ctx.moveTo(X, 0); ctx.lineTo(X, this.h); }
    for (let k = Math.ceil(this.ymin / sy); k * sy <= this.ymax; k++) { const Y = Math.round(this.Y(k * sy)) + 0.5; ctx.moveTo(0, Y); ctx.lineTo(this.w, Y); }
    ctx.stroke();
    const X0 = Math.round(this.X(0)) + 0.5, Y0 = Math.round(this.Y(0)) + 0.5;
    ctx.strokeStyle = this.col.axis; ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (X0 >= 0 && X0 <= this.w) { ctx.moveTo(X0, 0); ctx.lineTo(X0, this.h); }
    if (Y0 >= 0 && Y0 <= this.h) { ctx.moveTo(0, Y0); ctx.lineTo(this.w, Y0); }
    ctx.stroke();
    if (!labels) return;
    ctx.fillStyle = this.col.muted; ctx.font = '11px system-ui, sans-serif';
    const ly = Math.min(this.h - 4, Math.max(14, Y0 + 14));
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (let k = Math.ceil(this.xmin / sx); k * sx <= this.xmax; k++) {
      if (k === 0) continue;
      ctx.fillText(xFmt ? xFmt(k * sx) : ML.fmt(k * sx, 4), this.X(k * sx), ly);
    }
    const lx = Math.min(this.w - 4, Math.max(26, X0 - 5));
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let k = Math.ceil(this.ymin / sy); k * sy <= this.ymax; k++) {
      if (k === 0) continue;
      ctx.fillText(yFmt ? yFmt(k * sy) : ML.fmt(k * sy, 4), lx, this.Y(k * sy));
    }
  }

  _stroke(color, width, dash) {
    const { ctx } = this;
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.setLineDash(dash || []);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }
  fn(f, { color = this.col.c1, width = 2.5, dash, from = this.xmin, to = this.xmax } = {}) {
    const { ctx } = this;
    ctx.save(); this._stroke(color, width, dash);
    ctx.beginPath();
    const n = Math.ceil(Math.abs(this.X(to) - this.X(from)) / 1.5) + 1;
    let pen = false, lastY = 0;
    for (let i = 0; i <= n; i++) {
      const x = from + (to - from) * i / n, y = f(x);
      if (!isFinite(y)) { pen = false; continue; }
      const Y = Math.max(-2000, Math.min(this.h + 2000, this.Y(y)));
      if (pen && Math.abs(Y - lastY) > this.h * 3) pen = false; // asymptote
      pen ? ctx.lineTo(this.X(x), Y) : ctx.moveTo(this.X(x), Y);
      pen = true; lastY = Y;
    }
    ctx.stroke(); ctx.restore();
  }
  param(fx, fy, t0, t1, { color = this.col.c1, width = 2.5, dash, n = 200 } = {}) {
    const { ctx } = this;
    ctx.save(); this._stroke(color, width, dash);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n, X = this.X(fx(t)), Y = this.Y(fy(t));
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.stroke(); ctx.restore();
  }
  seg(x1, y1, x2, y2, { color = this.col.text, width = 2, dash } = {}) {
    const { ctx } = this;
    ctx.save(); this._stroke(color, width, dash);
    ctx.beginPath(); ctx.moveTo(this.X(x1), this.Y(y1)); ctx.lineTo(this.X(x2), this.Y(y2)); ctx.stroke();
    ctx.restore();
  }
  // Droite infinie passant par (x0,y0) de pente m
  line(x0, y0, m, opts) { this.seg(this.xmin, y0 + m * (this.xmin - x0), this.xmax, y0 + m * (this.xmax - x0), opts); }
  arrow(x1, y1, x2, y2, { color = this.col.c1, width = 3, head = 11, dash } = {}) {
    const { ctx } = this;
    const X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
    const L = Math.hypot(X2 - X1, Y2 - Y1);
    if (L < 1) return;
    const a = Math.atan2(Y2 - Y1, X2 - X1), hh = Math.min(head, L * 0.6);
    ctx.save(); this._stroke(color, width, dash);
    ctx.beginPath(); ctx.moveTo(X1, Y1);
    ctx.lineTo(X2 - Math.cos(a) * hh * 0.7, Y2 - Math.sin(a) * hh * 0.7); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(X2, Y2);
    ctx.lineTo(X2 - hh * Math.cos(a - 0.42), Y2 - hh * Math.sin(a - 0.42));
    ctx.lineTo(X2 - hh * Math.cos(a + 0.42), Y2 - hh * Math.sin(a + 0.42));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  point(x, y, { color = this.col.c1, r = 5, label, ring = true, labelPos = 'ne' } = {}) {
    const { ctx } = this, X = this.X(x), Y = this.Y(y);
    ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    if (ring) { ctx.lineWidth = 2; ctx.strokeStyle = this.col.panel; ctx.stroke(); }
    if (label) {
      const dx = labelPos.includes('w') ? -8 : 8, dy = labelPos.includes('s') ? 14 : -10;
      this.label(X + dx, Y + dy, label, { color, align: dx < 0 ? 'right' : 'left', font: '600 13px system-ui, sans-serif' });
    }
  }
  text(x, y, str, opts = {}) { this.label(this.X(x) + (opts.dx || 0), this.Y(y) + (opts.dy || 0), str, opts); }
  polygon(pts, { fill, stroke, width = 2, dash } = {}) {
    const { ctx } = this;
    ctx.save(); ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { this._stroke(stroke, width, dash); ctx.stroke(); }
    ctx.restore();
  }
  // Remplit la zone entre la courbe et l'axe des x
  fillUnder(f, a, b, color) {
    const n = 200, pts = [[a, 0]];
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, f(x)]); }
    pts.push([b, 0]);
    this.polygon(pts, { fill: color });
  }
  arc(cx, cy, r, t0, t1, opts) { this.param(t => cx + r * Math.cos(t), t => cy + r * Math.sin(t), t0, t1, { n: 60, ...opts }); }

  // Points déplaçables à la souris / au doigt : objets {x, y, snap?, constrain?(x,y)→[x,y]}
  draggable(points, onChange) {
    const list = () => (typeof points === 'function' ? points() : points);
    let active = null;
    const pos = e => { const r = this.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const near = (px, py) => {
      let best = 24, hit = null;
      for (const p of list()) {
        if (p.hidden) continue;
        const d = Math.hypot(this.X(p.x) - px, this.Y(p.y) - py);
        if (d < best) { best = d; hit = p; }
      }
      return hit;
    };
    this.c.style.touchAction = 'none';
    this.c.addEventListener('pointerdown', e => {
      active = near(...pos(e));
      if (active) { this.c.setPointerCapture(e.pointerId); this.c.style.cursor = 'grabbing'; e.preventDefault(); }
    });
    this.c.addEventListener('pointermove', e => {
      const [px, py] = pos(e);
      if (!active) { this.c.style.cursor = near(px, py) ? 'grab' : ''; return; }
      let x = this.toX(px), y = this.toY(py);
      if (active.snap) { x = Math.round(x / active.snap) * active.snap; y = Math.round(y / active.snap) * active.snap; }
      if (active.constrain) [x, y] = active.constrain(x, y);
      active.x = x; active.y = y;
      onChange && onChange(active);
      this.draw();
    });
    const up = () => { active = null; this.c.style.cursor = ''; };
    this.c.addEventListener('pointerup', up);
    this.c.addEventListener('pointercancel', up);
  }
};

/* ---------- Progression (stockée dans le navigateur) ---------- */
ML.progress = {
  key: 'mathlourn.progress.v1',
  data: (() => { try { return JSON.parse(localStorage.getItem('mathlourn.progress.v1')) || {}; } catch { return {}; } })(),
  peek(id) { return this.data[id] || { read: false, best: 0, plays: 0 }; },
  get(id) { return this.data[id] || (this.data[id] = { read: false, best: 0, plays: 0 }); },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* stockage indisponible */ } },
  markRead(id) { this.get(id).read = true; this.save(); },
  recordGame(id, score, total) {
    const p = this.get(id);
    p.plays++;
    p.best = Math.max(p.best, Math.round(score / total * 100));
    this.save();
  },
  // Concept validé sans faute pendant l'évaluation de départ
  markPlaced(id) { this.get(id).placed = true; this.save(); },
  status(id) {
    const p = this.peek(id);
    if (p.best >= 80 || p.placed) return 'mastered';
    if (p.read || p.plays) return 'started';
    return 'new';
  },
  // Prochain concept conseillé : non maîtrisé et dont tous les prérequis ont été au moins commencés
  suggested() {
    const ready = ML.ordered().filter(c => this.status(c.id) !== 'mastered' && c.prereqs.every(p => this.status(p.id) !== 'new'));
    return (ready.find(c => this.status(c.id) === 'started') || ready[0] || {}).id;
  },
  reset() {
    this.data = {}; this.save();
    try { localStorage.removeItem(ML.placementKey); } catch { /* stockage indisponible */ }
  },
};

/* ---------- Dernière évaluation de départ ---------- */
ML.placementKey = 'mathlourn.placement.v1';
ML.lastPlacement = () => { try { return JSON.parse(localStorage.getItem(ML.placementKey)); } catch { return null; } };
