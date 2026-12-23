/* Tableau à lignes : lignes Seyès, double ligne, carreaux, uni, ardoise */
const FONT = { ar: '"Naskh"', fr: '"Playwrite"' }; const isAr = t => /[\u0600-\u06FF]/.test(t);
const fontsReady = Promise.all([document.fonts.load('40px Playwrite', 'aé'), document.fonts.load('500 40px Naskh', 'بأ'), document.fonts.load('700 20px Baloo', 'aب')]).catch(() => {});
const INKS = ['#0b2f6b', '#e8317f', '#1f8a4f', '#e2452b', '#8b46d6', '#111111'];
function Board(o) {
  const b = Object.assign({ lang: 'fr', mode: 'seyes', dark: false, text: '', u: 20, free: false, onInk() {}, finish: null }, o);
  let strokes = [], cur = null, W = 0, H = 0, ink = b.dark ? '#ffffff' : INKS[0], size = 5, rub = false, img = null;
  const bg = h('canvas'), fg = h('canvas', { 'aria-label': tr('Zone pour écrire', 'مِسَاحَةُ الكِتَابَةِ') }), pad = h('div.pad', {}, bg, fg), bc = bg.getContext('2d'), fc = fg.getContext('2d');
  const line = (x1, y1, x2, y2, c, w, dash) => { bc.strokeStyle = c; bc.lineWidth = w; bc.setLineDash(dash || []); bc.beginPath(); bc.moveTo(x1, y1); bc.lineTo(x2, y2); bc.stroke(); bc.setLineDash([]); };
  function paper() {
    const u = b.u, D = b.dark, thin = D ? 'rgba(255,255,255,.2)' : '#a9cdf2', main = D ? 'rgba(255,255,255,.6)' : '#7a78cf', red = D ? '#ff9dc2' : '#f0588f';
    bc.fillStyle = D ? '#17463a' : '#fff'; bc.fillRect(0, 0, W, H);
    const rtl = b.lang === 'ar', m = b.mode === 'blank' ? 12 : Math.min(48, W * .1), rows = []; const pitch = b.mode === 'double' ? u * 6 : u * 4, first = b.mode === 'double' ? u * 4 : u * 4;
    for (let y = first; y < H - u * .6; y += pitch) rows.push(Math.round(y) + .5);
    if (b.mode === 'seyes') { for (let y = first % u; y < H; y += u) line(0, Math.round(y) + .5, W, Math.round(y) + .5, thin, 1); const x0 = rtl ? W - m : m; for (let x = x0 % (u * 4); x < W; x += u * 4) line(Math.round(x) + .5, 0, Math.round(x) + .5, H, D ? thin : '#b9b7ea', 1); rows.forEach(y => line(0, y, W, y, main, 1.6)); }
    if (b.mode === 'double') rows.forEach(y => { line(0, y - u, W, y - u, thin, 1.2); line(0, y - u * 3, W, y - u * 3, thin, 1, [3, 6]); line(0, y + u * 1.4, W, y + u * 1.4, thin, 1, [3, 6]); line(0, y, W, y, main, 2); });
    if (b.mode === 'grid') for (const v of [0, 1]) for (let p = first % u; p < (v ? W : H); p += u) v ? line(Math.round(p) + .5, 0, Math.round(p) + .5, H, thin, 1) : line(0, Math.round(p) + .5, W, Math.round(p) + .5, thin, 1);
    if (b.mode !== 'blank') line(rtl ? W - m : m, 0, rtl ? W - m : m, H, red, 1.8);
    if (!b.text) return;
    const ar = isAr(b.text), lg = ar ? 'ar' : 'fr'; let fs = 100; bc.font = `${ar ? 500 : 400} 100px ${FONT[lg]}`; const xh = bc.measureText(ar ? 'ص' : 'x').actualBoundingBoxAscent || 50; fs = (ar ? u * 1.35 : u) / xh * 100;
    bc.font = `${ar ? 500 : 400} ${fs}px ${FONT[lg]}`; const tw = bc.measureText(b.text).width; const room = W - m - 24; if (tw > room) { fs *= room / tw; bc.font = `${ar ? 500 : 400} ${fs}px ${FONT[lg]}`; }
    const w = bc.measureText(b.text).width, gap = Math.max(u * 1.2, w * .25), base = D ? '255,255,255' : '11,47,107'; bc.textBaseline = 'alphabetic'; bc.direction = ar ? 'rtl' : 'ltr'; bc.textAlign = rtl ? 'right' : 'left';
    const use = b.mode === 'blank' || b.mode === 'grid' ? [Math.round(H * .3)] : rows;
    use.forEach((y, r) => { let x = rtl ? W - m - 12 : m + 12, k = 0; while (rtl ? x - w > 4 : x + w < W - 4) { const a = k === 0 ? (r === 0 ? .95 : .34) : (r === 0 ? .26 : r === 1 && k < 3 ? .16 : 0); if (!a) break; bc.fillStyle = `rgba(${base},${a})`; bc.fillText(b.text, x, y); x += (rtl ? -1 : 1) * (w + gap); k++; } if (k === 0 && r === 0) { bc.fillStyle = `rgba(${base},.4)`; bc.fillText(b.text, x, y); } });
  }
  function drawStroke(s, from = 0) { const p = s.p; fc.globalCompositeOperation = s.rub ? 'destination-out' : 'source-over'; fc.strokeStyle = fc.fillStyle = s.c; fc.lineCap = fc.lineJoin = 'round';
    if (p.length === 1) { fc.beginPath(); fc.arc(p[0][0], p[0][1], s.w / 2, 0, 7); fc.fill(); return; }
    for (let i = Math.max(1, from); i < p.length; i++) { const a = p[i - 1], c = p[i], z = p[i - 2] || a; fc.lineWidth = s.w; fc.beginPath(); fc.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); fc.quadraticCurveTo(a[0], a[1], (a[0] + c[0]) / 2, (a[1] + c[1]) / 2); fc.stroke(); if (i === p.length - 1) { fc.beginPath(); fc.moveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); fc.lineTo(c[0], c[1]); fc.stroke(); } } }
  const redraw = () => { fc.clearRect(0, 0, W, H); strokes.forEach(s => drawStroke(s)); };
  function fit() { const r = pad.getBoundingClientRect(); if (!r.width || !r.height) return; const d = Math.min(3, devicePixelRatio || 1); W = r.width; H = r.height; for (const c of [bg, fg]) { c.width = W * d; c.height = H * d; } bc.setTransform(d, 0, 0, d, 0, 0); fc.setTransform(d, 0, 0, d, 0, 0); paper(); redraw(); }
  const ro = new ResizeObserver(fit); ro.observe(pad); onLeave(() => ro.disconnect()); fontsReady.then(fit);
  const at = e => { const r = fg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  fg.addEventListener('pointerdown', e => { if (cur) return; e.preventDefault(); try { fg.setPointerCapture(e.pointerId); } catch (x) {} cur = { id: e.pointerId, c: ink, w: rub ? size * 5 : size, rub, p: [at(e)] }; drawStroke(cur); });
  fg.addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; const n = cur.p.length; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(v => cur.p.push(at(v))); drawStroke(cur, n); });
  const end = e => { if (!cur || e.pointerId !== cur.id) return; strokes.push(cur); cur = null; redraw(); b.onInk(strokes.filter(s => !s.rub).length); };
  fg.addEventListener('pointerup', end); fg.addEventListener('pointercancel', end);
  const bar = h('div.tools', { role: 'toolbar', 'aria-label': tr('Outils du tableau', 'أَدَوَاتُ السَّبُّورَةِ') });
  const tool = (ic, label, f) => h('button.tool', { 'aria-label': label, title: label, tap: f }, icon(ic));
  const penB = h('div.inks', {}, (b.dark ? ['#ffffff', '#ffd75e', '#ff9dc2', '#9be7ff', '#a8f0b4'] : INKS).map(c => h('button.ink', { 'aria-label': tr('Couleur', 'لَوْن'), css: { '--k': c }, tap: e => { ink = c; rub = false; mark(); } })));
  const sizes = h('div.inks', {}, [3, 5, 9].map(s => h('button.nib', { 'aria-label': tr('Épaisseur ', 'سُمْك ') + s, 'data-s': s, css: { '--d': s * 1.7 + 3 + 'px' }, tap: () => { size = s; mark(); } })));
  const er = tool('eraser', tr('Gomme', 'مِمْحَاة'), () => { rub = !rub; mark(); });
  function mark() { [...penB.children].forEach(x => x.setAttribute('aria-pressed', !rub && x.style.getPropertyValue('--k') === ink)); [...sizes.children].forEach(x => x.setAttribute('aria-pressed', +x.dataset.s === size)); er.setAttribute('aria-pressed', rub); }
  bar.append(penB, sizes, h('div.inks', {}, er, tool('undo', tr('Annuler', 'تَرَاجُع'), () => { strokes.pop(); redraw(); }), tool('trash', tr('Tout effacer', 'مَسْحُ الكُلِّ'), () => { strokes = []; redraw(); }), tool('small', tr('Lignes plus petites', 'أَسْطُرٌ أَصْغَرُ'), () => { b.u = Math.max(10, b.u - 4); fit(); }), tool('big', tr('Lignes plus grandes', 'أَسْطُرٌ أَكْبَرُ'), () => { b.u = Math.min(44, b.u + 4); fit(); })));
  mark();
  if (b.finish) bar.append(h('button.fin', { tap: b.finish }, icon('check'), tr("J'ai fini !", 'اِنْتَهَيْتُ!')));
  const shot = () => { const c = h('canvas'); c.width = bg.width; c.height = bg.height; const x = c.getContext('2d'); x.drawImage(bg, 0, 0); x.drawImage(fg, 0, 0); return c.toDataURL('image/png'); };
  if (!HOSTED) bar.children[2].append(tool('save', tr("Enregistrer l'image", 'حِفْظُ الصُّورَةِ'), () => { const a = h('a', { href: shot(), download: 'tableau-arij.png' }); a.click(); }), tool('print', tr('Imprimer', 'طِبَاعَة'), () => { $('#printimg')?.remove(); const i = h('img', { id: 'printimg', src: shot(), alt: '' }); i.onload = () => window.print(); document.body.append(i); }));
  return { el: h('div.board' + (b.dark ? '.slate' : ''), {}, pad, bar), set(p) { Object.assign(b, p); fit(); }, b };
}
/* Tracé guidé d'une grande lettre : chaque morceau (point compris) doit être couvert */
function Trace(ch, lang, done) {
  const cv = h('canvas', { 'aria-label': tr('Trace la lettre', 'تَتَبَّعِ الحَرْفَ') }), pc = h('div.meter', {}, h('i')), box = h('div.trace', {}, cv), g = cv.getContext('2d'); let W = 0, cells = [], pts = [], cur = null, fin = false, pen = 24, strokes = [], glyph;
  function fit() { const r = box.getBoundingClientRect(); if (r.width < 40) return; const d = Math.min(2, devicePixelRatio || 1); W = Math.min(r.width, r.height); cv.width = cv.height = W * d; cv.style.width = cv.style.height = W + 'px'; g.setTransform(d, 0, 0, d, 0, 0); strokes = [];
    const f = s => `${lang === 'ar' ? 500 : 400} ${s}px ${FONT[lang]}`; g.font = f(200); g.direction = lang === 'ar' ? 'rtl' : 'ltr'; g.textAlign = 'left'; let m = g.measureText(ch); const bw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, bh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, s = 200 * W * .68 / Math.max(bw, bh); g.font = f(s); m = g.measureText(ch);
    const x = W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y = W / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, fat = W * (lang === 'ar' ? .018 : .05); pen = W * (lang === 'ar' ? .085 : .08);
    glyph = (c, col, lw, dash) => { c.font = f(s); c.direction = lang === 'ar' ? 'rtl' : 'ltr'; c.textAlign = 'left'; c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = col; c.setLineDash(dash || []); c.lineWidth = lw; c.strokeText(ch, x, y); if (!dash) c.fillText(ch, x, y); c.setLineDash([]); };
    const o = h('canvas'); o.width = o.height = Math.round(W); const oc = o.getContext('2d', { willReadFrequently: true }); glyph(oc, '#000', fat); const px = oc.getImageData(0, 0, o.width, o.height).data, st = Math.max(4, Math.round(W / 80)), G = {}; cells = [];
    for (let yy = 0; yy < o.height; yy += st) for (let xx = 0; xx < o.width; xx += st) if (px[(yy * o.width + xx) * 4 + 3] > 120) { const c = { x: xx, y: yy, on: 0, g: -1 }; G[xx / st + '_' + yy / st] = c; cells.push(c); }
    let n = 0; for (const c of cells) if (c.g < 0) { const q = [c]; c.g = n; while (q.length) { const k = q.pop(); for (const a of [-1, 0, 1]) for (const e of [-1, 0, 1]) { const z = G[(k.x / st + a) + '_' + (k.y / st + e)]; if (z && z.g < 0) { z.g = n; q.push(z); } } } n++; }
    box.fat = fat; draw(); }
  function draw() { g.clearRect(0, 0, W, W); glyph(g, '#cfe2fb', box.fat); g.lineCap = g.lineJoin = 'round'; for (const s of strokes) { g.strokeStyle = g.fillStyle = '#e8317f'; g.lineWidth = pen; g.beginPath(); g.moveTo(...s[0]); s.forEach(p => g.lineTo(...p)); if (s.length === 1) g.lineTo(s[0][0] + .1, s[0][1]); g.stroke(); } glyph(g, 'rgba(11,47,107,.55)', 1.6, [5, 7]); }
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const cover = p => { for (const c of cells) if (!c.on && (c.x - p[0]) ** 2 + (c.y - p[1]) ** 2 < (pen * .62) ** 2) c.on = 1; };
  const score = () => { const gr = {}; cells.forEach(c => { (gr[c.g] = gr[c.g] || [0, 0])[1]++; gr[c.g][0] += c.on; }); const v = Object.values(gr).filter(a => a[1] > 2).map(a => a[0] / a[1]); const t = cells.filter(c => c.on).length / (cells.length || 1); pc.firstChild.style.width = Math.min(100, t / .86 * 100) + '%'; if (!fin && t > .84 && v.every(x => x > .55)) { fin = true; done(); } };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [at(e)]; strokes.push(cur); cover(cur[0]); draw(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; const p = at(e), q = cur[cur.length - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 6); for (let i = 1; i <= n; i++) cover([q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n]); cur.push(p); draw(); });
  const up = () => { if (cur) { cur = null; score(); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const ro = new ResizeObserver(fit); ro.observe(box); onLeave(() => ro.disconnect()); fontsReady.then(fit);
  return h('div.col.grow', {}, box, h('div.row', {}, pc, h('button.tool', { 'aria-label': tr('Recommencer', 'مِنْ جَدِيدٍ'), tap: () => { fin = false; pc.firstChild.style.width = 0; fit(); } }, icon('again'))));
}
