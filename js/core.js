/* Outils communs : DOM, voix, sons, étoiles, texte arabe */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, p, ...kids) {
  const [t, ...cl] = tag.split('.'); const e = document.createElement(t || 'div');
  if (cl.length) e.className = cl.join(' ');
  for (const k in p || {}) { const v = p[k]; if (v == null || (v === false && !k.startsWith('aria'))) continue;
    if (k === 'on') for (const ev in v) e.addEventListener(ev, v[ev]);
    else if (k === 'css') for (const c in v) e.style.setProperty(c, v[c]);
    else if (k === 'html') e.innerHTML = v; else if (k === 'tap') e.addEventListener('click', v);
    else e.setAttribute(k, v === true && !k.startsWith('aria') ? '' : v); }
  kids.flat().forEach(k => k != null && k !== false && e.append(k)); return e;
}
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => [...Array(n).keys()];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOSTED = window.top !== window || /claude/.test(location.hostname);

/* sauvegarde sur l'appareil */
let S = { done: {}, ui: 'ar', mute: false, last: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem('arij') || '{}')); } catch (e) {}
/* une seule langue à la fois : tr(français, arabe) */
const tr = (fr, ar) => S.ui === 'ar' ? ar : fr;
const save = () => { try { localStorage.setItem('arij', JSON.stringify(S)); } catch (e) {} };
const countDone = pre => Object.keys(S.done).filter(k => k.startsWith(pre)).length;

/* minuteries annulées quand on change d'écran */
let trash = []; const later = (f, ms) => { const t = setTimeout(f, ms); trash.push(() => clearTimeout(t)); return t; };
const onLeave = f => trash.push(f); const cleanup = () => { trash.forEach(f => f()); trash = []; try { speechSynthesis.cancel(); } catch (e) {} };
const loop = f => { let id, last = performance.now(), on = true; const t = n => { if (!on) return; f(Math.min(50, n - last)); last = n; id = requestAnimationFrame(t); }; id = requestAnimationFrame(t); const stop = () => { on = false; cancelAnimationFrame(id); }; onLeave(stop); return stop; };

/* icônes */
const I = { home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', left: '<path d="M15 5 8 12l7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6m0-6-5 6"/>', pen: '<path d="m4 20 1-5L16 4l4 4L9 19z"/>', eraser: '<path d="m8 20-5-5L14 4l7 7-9 9zM9 9l7 7M8 20h13"/>', undo: '<path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', save: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>', print: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>', check: '<path d="m5 13 4.500 4.500L19 7"/>', cross: '<path d="M6 6l12 12M18 6 6 18"/>', star: '<path fill="currentColor" d="m12 3 2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>', play: '<path fill="currentColor" d="M7 4v16l13-8z"/>', again: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>', big: '<path d="M12 5v14M5 12h14"/>', small: '<path d="M5 12h14"/>' };
I.menu = '<path d="M4 7h16M4 12h16M4 17h16"/>';
const icon = n => h('span.i', { html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>` });

/* images */
const keyOf = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).filter(x => x !== 'fe0f').join('-');
const SHAPES = { circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="13" y="13" width="74" height="74" rx="5"/>', triangle: '<path d="M50 11 91 84H9z"/>', rect: '<rect x="6" y="25" width="88" height="50" rx="5"/>', star: '<path d="m50 7 13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 39l31-4z"/>', heart: '<path d="M50 88C12 62 6 42 12 28c8-18 30-16 38 2 8-18 30-20 38-2 6 14 0 34-38 60z"/>', diamond: '<path d="M50 6 84 50 50 94 16 50z"/>', oval: '<ellipse cx="50" cy="50" rx="31" ry="43"/>', hexa: '<path d="M28 12h44l22 38-22 38H28L6 50z"/>', moon: '<path d="M64 8a43 43 0 1 0 26 60A36 36 0 0 1 64 8z"/>' };
const SHC = { circle: '#e8317f', square: '#1768d1', triangle: '#ffb800', rect: '#1f9a58', star: '#ffb800', heart: '#e23a3a', diamond: '#8b46d6', oval: '#12a5b5', hexa: '#f07a1a', moon: '#5866d8' };
function art(c, cls = '') {
  if (typeof c === 'number') return h('span.num' + cls, {}, String(c));
  if (c.startsWith('s:')) { const n = c.slice(2); return h('span.pic' + cls, { html: `<svg viewBox="0 0 100 100"><g fill="${SHC[n]}" stroke="#fff" stroke-width="5" stroke-linejoin="round">${SHAPES[n]}</g></svg>` }); }
  if (c.startsWith('d:')) { const n = +c.slice(2), col = ['#e8317f', '#1768d1', '#1f9a58', '#f07a1a', '#8b46d6', '#12a5b5', '#e23a3a'][n - 1];
    return h('span.pic' + cls, { html: `<svg viewBox="0 0 100 100"><rect x="10" y="16" width="80" height="76" rx="12" fill="#fff" stroke="#c9d8ee" stroke-width="2"/><path d="M10 40V28a12 12 0 0 1 12-12h56a12 12 0 0 1 12 12v12z" fill="${col}"/><path d="M30 8v16M70 8v16" stroke="#0b2f6b" stroke-width="6" stroke-linecap="round"/><g fill="${col}">${range(7).map(i => `<circle cx="${20 + i * 10}" cy="81" r="${i < n ? 4 : 2}" opacity="${i < n ? 1 : .35}"/>`).join('')}</g><text x="50" y="71" font-size="32" font-weight="700" text-anchor="middle" fill="${col}" font-family="Baloo">${n}</text></svg>` }); }
  if (c.startsWith('m:')) { const n = +c.slice(2), col = `hsl(${n * 30 + 200} 70% 42%)`; return h('span.pic' + cls, { html: `<svg viewBox="0 0 100 100"><rect x="10" y="16" width="80" height="76" rx="12" fill="#fff" stroke="#c9d8ee" stroke-width="2"/><path d="M10 42V28a12 12 0 0 1 12-12h56a12 12 0 0 1 12 12v14z" fill="${col}"/><path d="M30 8v16M70 8v16" stroke="#0b2f6b" stroke-width="6" stroke-linecap="round"/><text x="50" y="82" font-size="42" font-weight="700" text-anchor="middle" fill="${col}" font-family="Baloo">${n}</text></svg>` }); }
  return h('img.pic' + cls, { src: `art/${keyOf(c)}.webp`, alt: '', draggable: 'false', decoding: 'async' });
}

/* vraie photo quand elle existe (PHOTO : 0 = photo pleine, 1 = photo détourée), sinon dessin */
function im(c, cls = '') { const k = typeof c === 'string' ? keyOf(c) : ''; return k in PHOTO ? h('img.pic' + (PHOTO[k] ? '.cut' : '.ph') + cls, { src: `photo/${k}.webp`, alt: '', draggable: 'false', decoding: 'async' }) : art(c, cls); }

/* voix */
let voices = []; const loadV = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
loadV(); try { speechSynthesis.addEventListener('voiceschanged', loadV); } catch (e) {}
let warned = {};
function say(text, lang, quiet) {
  if (S.mute || !text) return; try {
    const v = voices.filter(v => v.lang.toLowerCase().startsWith(lang));
    if (voices.length && !v.length) { if (!quiet && !warned[lang]) { warned[lang] = 1; toast(lang === 'ar' ? 'لَا يُوجَدُ صَوْتٌ عَرَبِيٌّ فِي هَذَا الجِهَازِ. أَضِفْهُ مِنَ الإِعْدَادَاتِ.' : "Cet appareil n'a pas de voix française. Ajoute-la dans ses réglages."); } return; }
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text)); u.lang = lang === 'ar' ? 'ar-SA' : 'fr-FR';
    const best = v.find(x => /google|natural|premium|enhanced|amélie|audrey|majed|maged/i.test(x.name)) || v[0]; if (best) u.voice = best;
    u.rate = .8; u.pitch = 1.1; speechSynthesis.speak(u);
  } catch (e) {}
}
/* sons */
let AC; const tone = (f, t = 0, d = .18, type = 'sine', g = .16) => { if (S.mute) return; try { AC = AC || new (window.AudioContext || webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), v = AC.createGain(), n = AC.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(g, n + .015); v.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(v).connect(AC.destination); o.start(n); o.stop(n + d + .02); } catch (e) {} };
const snd = { ok() { tone(660, 0); tone(880, .09); tone(1320, .18, .3); }, no() { tone(230, 0, .16, 'triangle'); tone(180, .1, .22, 'triangle'); }, pop() { tone(520, 0, .08, 'triangle'); tone(940, .03, .09); }, win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .35)); }, tap() { tone(740, 0, .07, 'triangle', .08); }, clap() { if (S.mute) return; try { tone(1, 0, .02, 'sine', .001); const n = AC.sampleRate * 2.6, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let k = 0; k < 150; k++) { const s = Math.floor(Math.random() * (n - 2000)), g = .5 * (1 - s / n) + .1; for (let i = 0; i < 900; i++) d[s + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / 130); } const o = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .7; v.gain.value = .35; o.buffer = b; o.connect(f).connect(v).connect(AC.destination); o.start(AC.currentTime + .35); } catch (e) {} }, fanfare() { [[523, 0], [523, .14], [523, .28], [784, .42], [659, .7], [784, .84], [1047, 1]].forEach(([f, t]) => { tone(f, t, .34, 'triangle', .16); tone(f / 2, t, .3, 'sine', .1); }); snd.clap(); }, welcome() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .22, .5, 'triangle', .1)); } };

function toast(t) { const e = h('div.toast', { role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), 4500); }
/* pétales de jasmin */
const petalSVG = c => `<svg viewBox="0 0 40 40"><g fill="${c}">${range(5).map(i => `<ellipse cx="20" cy="9" rx="6.500" ry="9.500" transform="rotate(${i * 72} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="4.500" fill="#ffc21f"/></svg>`;
function petals(n = 26) { if (calm) return; const box = h('div.petals', { 'aria-hidden': 'true' }); range(n).forEach(i => box.append(h('i', { css: { left: rnd(100) + '%', '--s': 18 + rnd(26) + 'px', '--x': rnd(160) - 80 + 'px', 'animation-duration': 1.4 + Math.random() * 1.6 + 's', 'animation-delay': Math.random() * .5 + 's' }, html: petalSVG(pick(['#fff', '#ff8fbd', '#e8317f', '#ffd75e'])) }))); document.body.append(box); setTimeout(() => box.remove(), 3800); }

/* texte arabe : joindre les lettres même quand elles sont colorées ou séparées */
const MARK = /[\u064B-\u0652\u0670]/, ZWJ = '\u200d', NOJOIN = 'اأإآٱدذرزوؤةىء';
const bareAr = s => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
const norm = (s, lang) => lang === 'ar' ? bareAr(s).replace(/[أإآٱ]/g, 'ا') : s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const joins = c => c && /[\u0620-\u064A]/.test(c) && !NOJOIN.includes(c);
function clusters(w) { const o = []; for (const c of w) MARK.test(c) && o.length ? o[o.length - 1] += c : o.push(c); return o; }
const forms = c => joins(c) ? [c, c + 'ـ', 'ـ' + c + 'ـ', 'ـ' + c] : [c, c, 'ـ' + c, 'ـ' + c];
/* affiche un mot en coloriant (hide=false) ou en cachant (hide=true) la lettre */
function word(w, lang, ch, hide) {
  const e = h('span.w.' + lang, { lang });
  if (!ch) { e.textContent = w; return e; }
  if (lang === 'fr') { let hid = false; for (const c of w) { const hit = norm(c, 'fr') === ch && !(hide && hid); if (hit) hid = true; e.append(hit ? (hide ? h('b.hole', {}, '?') : h('b', {}, c)) : c); } return e; }
  const cl = clusters(w); let hid = false; const t = norm(ch, 'ar');
  for (let i = 0; i < cl.length; i++) {
    let c = cl[i], hit = norm(c, 'ar') === t && !(hide && hid), end = i;
    if (!hide && norm(c, 'ar')[0] === 'ل' && cl[i + 1] && norm(cl[i + 1], 'ar') === 'ا') { hit = hit || t === 'ا'; end = i + 1; c += cl[end]; }
    if (hit) hid = true;
    const pre = i > 0 && joins(bareAr(cl[i - 1]).slice(-1)), post = joins(bareAr(cl[end]).slice(-1)) && cl[end + 1] && /[\u0621-\u064A]/.test(cl[end + 1][0]) && cl[end + 1][0] !== 'ء';
    if (hit && hide) e.append(h('b.hole', {}, '؟')); else if (hit) e.append(h('b', {}, (pre ? ZWJ : '') + c + (post ? ZWJ : '')));
    else { const nextHit = cl[end + 1] && norm(cl[end + 1], 'ar') === t, prevHit = i > 0 && norm(cl[i - 1], 'ar') === t; e.append((pre && prevHit ? ZWJ : '') + c + (post && nextHit ? ZWJ : '')); }
    i = end;
  } return e;
}
const bare = w => w.replace(/^(une |un |les |le |la |des |l')/i, '');
/* tous les mots illustrés du site, pour les questions et les réponses pièges */
const POOL = { ar: [], fr: [] };
(() => { const add = (lang, i, w) => { const n = norm(lang === 'fr' ? bare(w) : w, lang); if (typeof i === 'string' && !POOL[lang].some(x => x.n === n)) POOL[lang].push({ i, w, n, lang }); };
  AR_LETTERS.forEach(l => l[2].forEach(x => add('ar', x[0], x[1]))); FR_LETTERS.forEach(l => l[2].forEach(x => add('fr', x[0], x[1])));
  THEMES.filter(t => !t.flat && t.id !== 'nums').forEach(t => t.items.forEach(x => { add('fr', x[0], x[1]); add('ar', x[0], x[2]); })); })();
const SIM = { ar: ['بتثني', 'جحخ', 'دذرزو', 'سشصض', 'طظ', 'عغ', 'فق', 'كلأ', 'مهو'], fr: ['bdpq', 'mnuh', 'ijlt', 'ceo', 'aogq', 'vwyx', 'fkt', 'srz'] };
function others(ch, lang, n) { const all = (lang === 'ar' ? AR_LETTERS : FR_LETTERS).map(l => l[0]).filter(c => c !== ch); const near = shuffle((SIM[lang].filter(g => g.includes(ch)).join('')).split('').filter(c => c !== ch && all.includes(c))); return [...new Set([...near, ...shuffle(all)])].slice(0, n); }
