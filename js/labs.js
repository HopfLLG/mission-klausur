// Virtuelle Labore. renderLab(box, id, onProgress) -> { destroy() }
//  onProgress(anzahl) meldet den Fortschritt; LAB_NEED = benötigte Anzahl
import { h, rich, plain, beep, shuffle, toast } from './util.js';
import { MOL, KLASSE, molSVG, oxz, bindungen, roem, erkenne, ALKOHOLE } from './mol.js';
import { SIEDE, KRAFT, PAAR, MNFARBEN, FELDER, BEWEISE } from './data.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const LAB_NEED = { bau: 5, oxz: 8, kupfer: 5, redoxa: 4, fehling: 5, redoxb: 3, siede: 6, beweis: 3 };
export function renderLab(box, id, onProgress) {
  const alive = { on: true };
  const root = h('div', { class: 'lab lab-' + id }); box.append(root);
  ({ bau, oxz: oxzLab, kupfer, redoxa: (b, p) => waage(b, p, GL_A), redoxb: (b, p) => waage(b, p, GL_B), fehling, siede, beweis })[id](root, onProgress, alive);
  return { destroy() { alive.on = false; } };
}
const btn = (label, on, cls = 'btn') => h('button', { type: 'button', class: cls, onclick: on }, label);
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 150) : ms));
const say = (el, kind, html) => { el.className = 'labout ' + kind; el.innerHTML = html; };

// =====================================================================
//  1) Baukasten: isomere Alkohole
// =====================================================================
function bau(root, onProgress) {
  const AUF = [
    { t: 'erster Alkohol {C3H8O}', ok: (e) => e.formel === 'C3H8O' }, { t: 'zweiter Alkohol {C3H8O}', ok: (e) => e.formel === 'C3H8O' },
    { t: 'primärer Alkohol {C5H12O}', ok: (e) => e.formel === 'C5H12O' && e.grad === 'primär' }, { t: 'sekundärer Alkohol {C5H12O}', ok: (e) => e.formel === 'C5H12O' && e.grad === 'sekundär' }, { t: 'tertiärer Alkohol {C5H12O}', ok: (e) => e.formel === 'C5H12O' && e.grad === 'tertiär' },
  ].map((a) => ({ ...a, done: null }));
  const G = 66, NX = 8, NY = 5;
  let at, bd, sel, tool = 'C', quiz = false;
  const val = (i) => (at[i][0] === 'C' ? 4 : 2) - bd.filter(([a, b]) => a === i || b === i).length;
  const ziele = h('div', { class: 'ziele' });
  const cv = h('div', { class: 'bauplatz' });
  const tC = btn('⚫ C-Atom', () => { tool = 'C'; draw(); }, 'tog'), tO = btn('🔴 OH-Gruppe', () => { tool = 'O'; draw(); }, 'tog');
  const undo = btn('↶ Zurück', () => { if (quiz || at.length < 2) return; at.pop(); bd.pop(); sel = Math.min(sel, at.length - 1); if (at[sel][0] === 'O') sel = bd.length ? bd[bd.length - 1][0] : 0; draw(); }, 'btn sm');
  const neu = btn('🧽 Neu', () => reset(), 'btn sm');
  const fertig = btn('✔ Fertig gebaut', pruefe, 'btn primary sm');
  const info = h('span', { class: 'formel' });
  const out = h('div', { class: 'labout', 'aria-live': 'polite' });
  root.append(ziele, h('div', { class: 'bauleiste' }, tC, tO, undo, neu, info, fertig), h('p', { class: 'hint' }, 'Tippe ein C-Atom an (gelb), dann einen gestrichelten Platz daneben. Die H-Atome ergänzt der Baukasten.'), cv, out);
  reset();
  function reset() { quiz = false; at = [['C', 2, 2]]; bd = []; sel = 0; tool = 'C'; out.className = 'labout'; out.innerHTML = ''; draw(); }
  function draw() {
    const hasO = at.some((a) => a[0] === 'O');
    if (hasO && tool === 'O') tool = 'C';
    tC.setAttribute('aria-pressed', tool === 'C'); tO.setAttribute('aria-pressed', tool === 'O'); tO.disabled = hasO;
    const P = (v) => v * G + G / 2; let s = '';
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) s += `<circle cx="${P(x)}" cy="${P(y)}" r="2.5" fill="#d9cfb8"/>`;
    bd.forEach(([a, b]) => { s += `<line x1="${P(at[a][1])}" y1="${P(at[a][2])}" x2="${P(at[b][1])}" y2="${P(at[b][2])}" stroke="#4a4541" stroke-width="4"/>`; });
    if (!quiz && at[sel][0] === 'C' && val(sel) > 0) [[1, 0], [-1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
      const x = at[sel][1] + dx, y = at[sel][2] + dy;
      if (x < 0 || y < 0 || x >= NX || y >= NY || at.some((a) => a[1] === x && a[2] === y)) return;
      s += `<g class="gplatz" data-x="${x}" data-y="${y}" tabindex="0" role="button" aria-label="${tool === 'C' ? 'C-Atom' : 'OH-Gruppe'} hier anhängen"><circle cx="${P(x)}" cy="${P(y)}" r="23" fill="#fff" stroke="${tool === 'C' ? '#4a4541' : '#c0392b'}" stroke-width="2.5" stroke-dasharray="5 5"/><text x="${P(x)}" y="${P(y) + 6}" text-anchor="middle" class="plus">+</text></g>`;
    });
    at.forEach(([el, x, y], i) => {
      const n = val(i), t = el === 'O' ? 'OH' : 'C' + (n ? 'H' : '');
      s += `<g class="katom" data-i="${i}" tabindex="0" role="button" aria-label="${el === 'O' ? 'OH-Gruppe' : 'C-Atom'}"><circle cx="${P(x)}" cy="${P(y)}" r="24" fill="${el === 'O' ? '#f7d9d5' : i === sel && !quiz ? '#fdeab4' : '#f1ead9'}" stroke="${el === 'O' ? '#c0392b' : i === sel && !quiz ? '#e0a326' : '#4a4541'}" stroke-width="2.5"/><text x="${P(x)}" y="${P(y) + 6}" text-anchor="middle">${t}${el === 'C' && n > 1 ? `<tspan font-size="11" dy="4">${n}</tspan>` : ''}</text></g>`;
    });
    cv.innerHTML = `<svg viewBox="0 0 ${NX * G} ${NY * G}" aria-label="Bauplatz">${s}</svg>`;
    const act = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
    cv.querySelectorAll('.gplatz').forEach((g) => act(g, () => { const i = at.push([tool, +g.dataset.x, +g.dataset.y]) - 1; bd.push([sel, i]); if (tool === 'C') sel = i; beep('tick'); draw(); }));
    cv.querySelectorAll('.katom').forEach((g) => act(g, () => { if (quiz) return; if (at[+g.dataset.i][0] === 'C') { sel = +g.dataset.i; draw(); } }));
    info.innerHTML = rich(`{${erkenne({ atoms: at, bonds: bd }).formel}}`);
    ziele.innerHTML = ''; AUF.forEach((a) => ziele.append(h('span', { class: 'zielchip' + (a.done ? ' ok' : ''), html: (a.done ? `✅ ${a.done}` : '⬜ ' + rich(a.t)) })));
    fertig.disabled = quiz;
  }
  function pruefe() {
    const e = erkenne({ atoms: at, bonds: bd });
    if (e.art !== 'alkohol') return say(out, 'warn', 'Deinem Molekül fehlt noch die OH-Gruppe.');
    if (AUF.some((a) => a.done === e.name)) return say(out, 'warn', 'Dieses Molekül hast du schon. Es sieht vielleicht anders gezeichnet aus, ist aber <b>dasselbe</b>: Verfolge die C-Kette.');
    const auf = AUF.find((a) => !a.done && a.ok(e));
    if (!auf) return say(out, 'warn', rich(`{${e.formel}} (${e.grad}) wird gerade nicht gesucht. Vergleiche mit den offenen Aufträgen oben.`));
    quiz = true; draw(); out.className = 'labout'; out.innerHTML = '';
    const pool = shuffle(ALKOHOLE.filter((a) => a.name !== e.name && a.n === (e.formel === 'C3H8O' ? 3 : 5))).concat(shuffle(ALKOHOLE.filter((a) => [2, 5].includes(a.n) && a.name !== e.name)));
    const names = shuffle([e.name, ...new Set(pool.map((a) => a.name))].slice(0, 4));
    let okN = false, okG = false;
    const hinweis = h('p', { class: 'hint' });
    const frage = (t, opts, right, hint, cb) => h('div', { class: 'quizrow' }, h('b', {}, t), h('div', { class: 'seg' }, ...opts.map((o) => { const b = h('button', { type: 'button', class: 'sb', onclick: () => { if (o === right) { b.parentNode.querySelectorAll('button').forEach((x) => (x.disabled = true)); b.classList.add('sel'); beep('ok'); cb(); } else { b.disabled = true; b.classList.add('falsch'); beep('bad'); hinweis.textContent = hint; } } }, o); return b; })));
    const weiter = () => { if (!okN || !okG) return; auf.done = e.name; onProgress(AUF.filter((a) => a.done).length); const alle = AUF.every((a) => a.done); say(out, 'good', `✅ <b>${e.name}</b>, ein ${e.grad}er Alkohol.${alle ? ' Alle Aufträge erledigt!' : ''}`); out.append(btn('Nächstes Molekül', reset, 'btn sm')); draw(); };
    out.append(frage('Wie heißt es?', names, e.name, 'Suche die längste C-Kette mit der OH-Gruppe und nummeriere so, dass die OH-Gruppe die kleinste Nummer bekommt.', () => { okN = true; weiter(); }),
      frage('Es ist …', ['primär', 'sekundär', 'tertiär'], e.grad, 'Zähle die C-Nachbarn des C-Atoms mit der OH-Gruppe.', () => { okG = true; weiter(); }), hinweis, h('button', { type: 'button', class: 'linkbtn', onclick: () => { quiz = false; out.innerHTML = ''; draw(); } }, 'Doch noch umbauen'));
  }
}

// =====================================================================
//  2) Elektronen-Zähler
// =====================================================================
const ANORG = [
  { f: '{MnO4^-}', el: 'Mn', z: 7, why: 'Mn + 4 · (−II) = −1, also Mn = +VII' }, { f: '{Mn^2+}', el: 'Mn', z: 2, why: 'Bei einatomigen Ionen ist die Oxidationszahl gleich der Ladung.' },
  { f: 'CuO', el: 'Cu', z: 2, why: 'Cu + (−II) = 0, also Cu = +II' }, { f: '{Cu2O}', el: 'Cu', z: 1, why: '2 · Cu + (−II) = 0, also Cu = +I' },
  { f: 'Cu (Blech)', el: 'Cu', z: 0, why: 'Elemente haben immer die Oxidationszahl 0.' }, { f: '{MnO2}', el: 'Mn', z: 4, why: 'Mn + 2 · (−II) = 0, also Mn = +IV' }, { f: '{MnO4^2-}', el: 'Mn', z: 6, why: 'Mn + 4 · (−II) = −2, also Mn = +VI' },
];
function oxzLab(root, onProgress) {
  const leicht = shuffle(['methanol', 'ethanol', 'propan2ol', 'ethanal']), schwer = shuffle(['propanon', 'ethansaeure', 'propan1ol', 'propanal', 'tertbutanol', 'propansaeure', 'methansaeure', 'pentan3on', 'mebutan2ol']);
  const an = shuffle(ANORG); let q = [];
  const refill = () => { q = [...leicht.slice(0, 3), an[0], schwer[0], schwer[1], an[1], schwer[2], an[2], schwer[3], ...shuffle([...an.slice(3), ...schwer.slice(4), leicht[3]])]; };
  refill();
  let n = 0, cur, e = false;
  const fig = h('div', { class: 'oxfig' }), out = h('div', { class: 'labout', 'aria-live': 'polite' }), frage = h('p', { class: 'q' });
  const eb = btn('⚡ Elektronen zeigen', () => { e = !e; eb.setAttribute('aria-pressed', e); draw(); }, 'tog');
  const keys = h('div', { class: 'oxkeys' }, ...[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((z) => btn(roem(z), () => pick(z), 'oxkey')));
  root.append(frage, fig, h('div', { class: 'togs' }, eb), keys, out);
  next();
  function next() { if (!q.length) refill(); cur = q.shift(); out.className = 'labout'; out.innerHTML = ''; keys.querySelectorAll('button').forEach((b) => { b.disabled = false; b.classList.remove('ok', 'bad'); }); draw(); }
  function draw() {
    if (typeof cur === 'string') {
      const m = MOL[cur]; eb.hidden = false;
      frage.innerHTML = `Welche Oxidationszahl hat das markierte C-Atom in <b>${m.name}</b>?`;
      fig.innerHTML = molSVG(m, { hl: m.c, frage: 1, e, w: 380 }) + (e ? '<p class="note"><span class="pkt" style="--c:#2f7d3a"></span> zählt zum C-Atom · <span class="pkt" style="--c:#c0392b"></span> zählt zum O-Atom · <span class="pkt" style="--c:#e0a326"></span> geteilt</p>' : '');
    } else { eb.hidden = true; frage.innerHTML = `Welche Oxidationszahl hat <b>${cur.el}</b>?`; fig.innerHTML = `<div class="anorg">${rich(cur.f)}</div>`; }
  }
  function rechnung() {
    if (typeof cur !== 'string') return cur.why;
    const b = bindungen(MOL[cur], MOL[cur].c), g = {};
    b.forEach((x) => { const k = x.el === 'O' ? (x.o === 2 ? 'C=O' : 'C–O') : 'C–' + x.el; (g[k] ??= { n: 0, z: x.z }).n++; });
    return Object.entries(g).map(([k, v]) => `${v.n} × ${k}: ${roem(v.z * v.n)}`).join(' · ');
  }
  function pick(z) {
    const soll = typeof cur === 'string' ? oxz(MOL[cur], MOL[cur].c) : cur.z;
    const b = [...keys.children].find((x) => x.textContent === roem(z));
    if (z !== soll) { b.disabled = true; b.classList.add('bad'); beep('bad'); say(out, 'warn', typeof cur === 'string' ? 'Noch nicht. Gehe alle vier Bindungen des C-Atoms durch: zu H −I, zu O +I (C=O zählt doppelt), zu C 0.' : 'Noch nicht. Die Summe aller Oxidationszahlen ergibt die Ladung, O zählt −II.'); return; }
    n++; onProgress(n); beep('ok'); b.classList.add('ok'); keys.querySelectorAll('button').forEach((x) => (x.disabled = true));
    say(out, 'good', `✅ ${roem(soll)}. ${rechnung()}`); out.append(btn('Nächstes Teilchen ➜', next, 'btn sm'));
  }
}

// =====================================================================
//  3) Kupferlabor
// =====================================================================
const GERUCH = { prim: 'stechend', sek: 'lösemittelartig', tert: 'unverändert' };
function kupfer(root, onProgress, alive) {
  const BEK = ['ethanol', 'propan1ol', 'propan2ol', 'mebutan2ol'].map((id) => ({ id, t: MOL[id].name }));
  const FALL = shuffle(['pentan1ol', 'pentan3ol', 'tertbutanol']).map((id, i) => ({ id, t: 'Flasche ' + 'KLM'[i], geheim: true }));
  const res = {}, fertig = (s) => res[s.id]?.fehling != null, bekFertig = () => BEK.every(fertig); let cur = BEK[0], blech = 'cu', busy = false, geloest = false;
  const chips = h('div', { class: 'stoffchips' });
  const scene = h('div', { class: 'kuscene', html: `<svg viewBox="0 0 560 260" role="img" aria-label="Gasbrenner, Kupferblech in der Tiegelzange und Becherglas mit Alkohol">
    <rect x="0" y="236" width="560" height="10" rx="5" fill="#d9cfb8"/>
    <g><rect x="84" y="150" width="22" height="76" fill="#8a847c"/><rect x="62" y="224" width="66" height="12" rx="4" fill="#6b645c"/><path class="flamme" d="M95 62 C122 102 114 130 108 150 H82 C76 130 68 102 95 62Z" fill="#6fa8dc"/><path class="flamme f2" d="M95 104 C106 122 104 138 101 150 H89 C86 138 84 122 95 104Z" fill="#cfe7fb"/></g>
    <g><path d="M380 130 V226 Q380 236 390 236 H480 Q490 236 490 226 V130" fill="#fff" fill-opacity=".5" stroke="#7d776f" stroke-width="3.5"/><path d="M382 208 H488 V226 Q488 234 480 234 H390 Q382 234 382 226Z" fill="#dcecf5"/><g class="dampf" stroke="#b9d3e2" stroke-width="4" fill="none" stroke-linecap="round"><path d="M410 196 q-8 -14 0 -28 t0 -28"/><path d="M436 196 q8 -14 0 -28 t0 -28"/><path d="M462 196 q-8 -14 0 -28 t0 -28"/></g><text x="435" y="226" text-anchor="middle" class="svgt" id="glas"></text></g>
    <g class="blech"><path d="M0 0 L0 -56 M8 0 L8 -56" stroke="#8a847c" stroke-width="5" stroke-linecap="round"/><rect x="-24" y="-4" width="56" height="62" rx="4" class="cu"/><path class="glanz" d="M-12 4 L-18 48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g></svg>` });
  const bl = scene.querySelector('.blech'), cu = scene.querySelector('.cu'), glanz = scene.querySelector('.glanz');
  const move = (x, y) => { bl.style.transform = `translate(${x}px,${y}px)`; };
  const farbe = (b) => { blech = b; cu.style.fill = b === 'cu' ? '#c8744a' : '#2a2624'; glanz.style.opacity = b === 'cu' ? .6 : 0; };
  const bF = btn('🔥 In die Flamme', () => run(async () => { move(91, 66); await wait(1500); farbe('cuo'); await wait(500); move(260, 80); say(out, '', 'Das Blech ist jetzt <b>schwarz</b>: Kupfer(II)-oxid. Es ist heiß und einsatzbereit.'); }));
  const bD = btn('💨 In den Alkoholdampf', () => run(async () => {
    const war = blech; move(431, 120); await wait(1500);
    if (war === 'cu') { move(260, 80); return say(out, 'warn', 'Nichts passiert. Auf dem blanken Blech ist kein Kupfer(II)-oxid, also fehlt das Oxidationsmittel. Erhitze das Blech zuerst.'); }
    const m = MOL[cur.id], r = (res[cur.id] ??= {}); r.blech = m.k !== 'tert';
    if (r.blech) farbe('cu'); await wait(500); move(260, 80);
    say(out, '', r.blech ? `Das Blech wird <b>rotbraun glänzend</b>. Geruch über dem Glas: <b>${GERUCH[m.k]}</b>.` : `Das Blech <b>bleibt schwarz</b>. Der Geruch ist <b>unverändert</b>.`); table();
  }));
  const bT = btn('🧪 Fehling-Probe', () => run(async () => {
    const r = res[cur.id]; if (!r) return say(out, 'warn', 'Halte zuerst das heiße, schwarze Blech in den Dampf. Sonst gibt es noch kein Produkt zum Testen.');
    const pos = MOL[cur.id].k === 'prim'; out.className = 'labout'; out.innerHTML = '<span class="mini-rg" style="--c:#2446a8"></span> Im Wasserbad …'; await wait(1100);
    r.fehling = pos; say(out, '', `<span class="mini-rg" style="--c:${pos ? '#b5452c' : '#2446a8'}"></span> ${pos ? '<b>Ziegelroter Niederschlag.</b>' : 'Die Lösung bleibt <b>tiefblau</b>.'}${cur.geheim ? '' : ' ' + deute(cur.id)}`); table(); fort();
  }));
  const out = h('div', { class: 'labout', 'aria-live': 'polite' }, 'Wähle einen Alkohol und starte mit der Flamme.');
  const tab = h('div', { class: 'tblwrap' }), fall = h('div', { class: 'fall' });
  root.append(chips, scene, h('div', { class: 'row-btns' }, bF, bD, bT), out, tab, fall);
  farbe('cu'); move(260, 80); wahl(BEK[0]); table(); fort();
  function deute(id) { const m = MOL[id]; return m.k === 'prim' ? `${m.name} ist primär: Es ist ein <b>Aldehyd</b> entstanden.` : m.k === 'sek' ? `${m.name} ist sekundär: Es ist ein <b>Keton</b> entstanden.` : `${m.name} ist tertiär: Es wurde <b>nicht oxidiert</b>.`; }
  async function run(f) { if (busy) return; busy = true; root.querySelectorAll('.row-btns .btn').forEach((b) => (b.disabled = true)); await f(); if (!alive.on) return; busy = false; root.querySelectorAll('.row-btns .btn').forEach((b) => (b.disabled = false)); }
  function wahl(s) { if (busy) return; cur = s; scene.querySelector('#glas').textContent = s.geheim ? s.t : s.t; chipsDraw(); }
  function chipsDraw() { chips.innerHTML = ''; [...BEK, ...(bekFertig() ? FALL : [])].forEach((s) => chips.append(h('button', { type: 'button', class: 'stoffchip' + (s === cur ? ' sel' : ''), onclick: () => { wahl(s); if (!busy) say(out, '', `${s.t} steht bereit. Das Blech ist ${blech === 'cu' ? 'blank' : 'schwarz'}.`); } }, (s.geheim ? '❓ ' : '') + s.t + (res[s.id]?.fehling != null ? ' ✓' : '')))); }
  function table() {
    const zeile = (s) => { const r = res[s.id] || {}, m = MOL[s.id]; return `<tr><td>${s.t}</td><td>${r.blech == null ? '?' : r.blech ? 'schwarz → rotbraun' : 'bleibt schwarz'}</td><td>${r.blech == null ? '?' : GERUCH[m.k]}</td><td>${r.fehling == null ? '?' : r.fehling ? '<span class="mini-rg" style="--c:#b5452c"></span> ziegelrot' : '<span class="mini-rg" style="--c:#2446a8"></span> tiefblau'}</td></tr>`; };
    tab.innerHTML = `<table class="tab"><tr><th>Probe</th><th>Kupferblech</th><th>Geruch danach</th><th>Fehling-Probe</th></tr>${[...BEK, ...(bekFertig() ? FALL : [])].map(zeile).join('')}</table>`;
  }
  function fort() {
    chipsDraw(); onProgress(BEK.filter(fertig).length + (geloest ? 1 : 0));
    if (!bekFertig() || fall.childNodes.length) return;
    table();
    const opts = shuffle(FALL.map((f) => MOL[f.id].name));
    const sel = FALL.map((f) => h('select', { class: 'gap', 'aria-label': f.t }, h('option', { value: '' }, '…'), ...opts.map((o) => h('option', { value: o }, o))));
    const fb = h('div', { class: 'labout', 'aria-live': 'polite' });
    fall.append(h('h4', {}, '🕵️ Detektivfall: drei Flaschen ohne Etikett'), h('p', {}, `In den Flaschen sind ${opts.slice(0, 2).join(', ')} und ${opts[2]}. Teste sie oben und ordne zu.`),
      h('div', { class: 'fallrow' }, ...FALL.map((f, i) => h('label', {}, h('b', {}, f.t + ': '), sel[i]))),
      btn('Zuordnung prüfen', () => {
        if (!FALL.every(fertig)) return say(fb, 'warn', 'Teste erst alle drei Flaschen vollständig. Raten zählt nicht als Begründung.');
        const ok = FALL.filter((f, i) => sel[i].value === MOL[f.id].name).length;
        if (ok < 3) { beep('bad'); return say(fb, 'warn', `${ok} von 3 richtig. Gehe so vor: Reagiert das Blech? Wenn nein: tertiär. Wenn ja: Was sagt die Fehling-Probe?`); }
        geloest = true; beep('win'); say(fb, 'good', '✅ Fall gelöst! ' + FALL.map((f) => `<b>${f.t}</b>: ${MOL[f.id].name} (${GERUCH[MOL[f.id].k]}, ${KLASSE[MOL[f.id].k]})`).join(' · ')); fort();
      }, 'btn primary'), fb);
    toast('🕵️ Detektivfall freigeschaltet');
  }
}

// =====================================================================
//  4) Gleichungs-Waage
//  Stoff: [Formel, {Atome}, Ladung, fest?] · start: Anfangswert · Lösung in sol (nur für Tests)
// =====================================================================
const F = {
  EtOH: ['{C2H5OH}', { C: 2, H: 6, O: 1 }, 0], EtAl: ['{CH3CHO}', { C: 2, H: 4, O: 1 }, 0], EtS: ['{CH3COOH}', { C: 2, H: 4, O: 2 }, 0],
  P2: ['{CH3}–CH(OH)–{CH3}', { C: 3, H: 8, O: 1 }, 0], Pon: ['{CH3}–CO–{CH3}', { C: 3, H: 6, O: 1 }, 0], PAl: ['{C2H5CHO}', { C: 3, H: 6, O: 1 }, 0], PS: ['{C2H5COO^-}', { C: 3, H: 5, O: 2 }, -1],
  H: ['{H^+}', { H: 1 }, 1], OH: ['{OH^-}', { O: 1, H: 1 }, -1], W: ['{H2O}', { H: 2, O: 1 }, 0], e: ['{e^-}', {}, -1],
  CuO: ['CuO', { Cu: 1, O: 1 }, 0], Cu: ['Cu', { Cu: 1 }, 0], Cu2: ['{Cu^2+}', { Cu: 1 }, 2], Cu2O: ['{Cu2O}', { Cu: 2, O: 1 }, 0],
  MnO4: ['{MnO4^-}', { Mn: 1, O: 4 }, -1], Mn2: ['{Mn^2+}', { Mn: 1 }, 2],
};
export const GL_A = [
  { t: 'Oxidation: Ethanol → Ethanal (sauer)', l: [['EtOH', 1, 1]], r: [['EtAl', 1, 1], ['H', 0], ['e', 0]], sol: [1, 1, 2, 2], tip: 'Das C-Atom geht von −I nach +I. Wie viele Elektronen sind das? Gleiche dann die Ladung mit {H^+} aus.', ex: 'Oxidationszahl −I → +I: 2 Elektronen werden abgegeben.' },
  { t: 'Reduktion: Kupfer(II)-oxid → Kupfer (sauer)', l: [['CuO', 1, 1], ['H', 0], ['e', 0]], r: [['Cu', 1, 1], ['W', 0]], sol: [1, 2, 2, 1, 1], tip: 'Cu geht von +II nach 0. Das O-Atom aus CuO landet im Wasser.', ex: 'Oxidationszahl +II → 0: 2 Elektronen werden aufgenommen.' },
  { t: 'Gesamtgleichung: Teilgleichungen addieren und kürzen', l: [['EtOH', 1, 1], ['CuO', 1, 1], ['H', 2], ['e', 2]], r: [['EtAl', 1, 1], ['Cu', 1, 1], ['W', 1], ['H', 2], ['e', 2]], sol: [1, 1, 0, 0, 1, 1, 1, 0, 0], kurz: true, tip: 'Was auf beiden Seiten steht, wird gestrichen: Setze es auf 0.', ex: '{C2H5OH} + CuO → {CH3CHO} + Cu + {H2O}' },
  { t: 'Oxidation: Propan-2-ol → Propanon (basisch)', l: [['P2', 1, 1], ['OH', 0]], r: [['Pon', 1, 1], ['W', 0], ['e', 0]], sol: [1, 2, 1, 2, 2], tip: 'C geht von 0 nach +II. Gleiche die Ladung links mit {OH^-} aus, dann die H-Atome mit {H2O}.', ex: 'Oxidationszahl 0 → +II: 2 Elektronen werden abgegeben.' },
  { t: 'Reduktion: Kupfer(II)-oxid → Kupfer (basisch)', l: [['CuO', 1, 1], ['W', 0], ['e', 0]], r: [['Cu', 1, 1], ['OH', 0]], sol: [1, 1, 2, 1, 2], tip: 'Erst die 2 Elektronen, dann die Ladung rechts mit {OH^-} ausgleichen.', ex: 'Dieselben Elektronen wie im sauren Milieu, nur anders ausgeglichen.' },
];
export const GL_B = [
  { t: 'Oxidation: Ethanol → Ethansäure (sauer)', l: [['EtOH', 1, 1], ['W', 0]], r: [['EtS', 1, 1], ['H', 0], ['e', 0]], sol: [1, 1, 1, 4, 4], tip: 'C geht von −I nach +III. Das zusätzliche O-Atom kommt aus einem Wasser-Molekül.', ex: '−I → +III: 4 Elektronen werden abgegeben.' },
  { t: 'Reduktion: Permanganat → Mangan(II) (sauer)', l: [['MnO4', 1, 1], ['H', 0], ['e', 0]], r: [['Mn2', 1, 1], ['W', 0]], sol: [1, 8, 5, 1, 4], tip: 'Mn geht von +VII nach +II. Vier O-Atome werden zu Wasser.', ex: '+VII → +II: 5 Elektronen werden aufgenommen.' },
  { t: 'Gesamtgleichung: Ethanol und Permanganat', l: [['EtOH', 1], ['MnO4', 1], ['H', 1]], r: [['EtS', 1], ['Mn2', 1], ['W', 1]], sol: [5, 4, 12, 5, 4, 11], tip: '4 {e^-} mal 5 = 5 {e^-} mal 4. Also 5 Ethanol und 4 Permanganat. Danach {H^+} (32 − 20) und {H2O} (16 − 5) kürzen.', ex: '5 · 4 = 4 · 5 = 20 Elektronen.' },
  { t: 'Fehling-Probe: Propanal (alkalisch)', l: [['PAl', 1], ['Cu2', 1], ['OH', 1]], r: [['PS', 1], ['Cu2O', 1], ['W', 1]], sol: [1, 2, 5, 1, 1, 3], tip: 'Ein {Cu2O} braucht 2 {Cu^2+}. Gleiche danach die Ladung mit {OH^-} aus.', ex: 'C: +I → +III (2 Elektronen), 2 Cu: +II → +I.' },
];
export function bilanz(g, k) { // Summen je Seite
  const S = [{}, {}], Q = [0, 0]; let i = 0;
  [g.l, g.r].forEach((side, s) => side.forEach(([id]) => { const [, at, q] = F[id], c = k[i++]; for (const a in at) S[s][a] = (S[s][a] || 0) + c * at[a]; Q[s] += c * q; }));
  const el = [...new Set([...g.l, ...g.r].flatMap(([id]) => Object.keys(F[id][1])))];
  return { el, S, Q, ok: el.every((a) => (S[0][a] || 0) === (S[1][a] || 0)) && Q[0] === Q[1] };
}
const ggt = (a, b) => (b ? ggt(b, a % b) : a);
export function geloest(g, k) {
  if (!bilanz(g, k).ok || !k.some((x) => x)) return false;
  if (g.kurz) return g.l.every(([id], i) => { const j = g.r.findIndex(([x]) => x === id); return j < 0 || !(k[i] && k[g.l.length + j]); });
  return k.every((x) => x > 0) && k.reduce(ggt) === 1;
}
function waage(root, onProgress, LIST) {
  const done = new Set(); let gi = 0, k;
  const tabs = h('div', { class: 'ziele' }), titel = h('h4', {}), glg = h('div', { class: 'gleichung' }), bal = h('div', { class: 'tblwrap' }), out = h('div', { class: 'labout', 'aria-live': 'polite' });
  root.append(tabs, titel, glg, bal, h('div', { class: 'row-btns' }, btn('💡 Tipp', () => say(out, 'warn', rich(LIST[gi].tip)), 'btn sm'), btn('↺ Zurücksetzen', () => load(gi), 'btn ghost sm')), out);
  load(0);
  function load(i) { gi = i; const g = LIST[i]; k = [...g.l, ...g.r].map((x) => x[1]); out.className = 'labout'; out.innerHTML = ''; draw(); }
  function draw() {
    const g = LIST[gi], fertig = geloest(g, k);
    tabs.innerHTML = ''; LIST.forEach((x, i) => tabs.append(h('button', { type: 'button', class: 'zielchip' + (done.has(i) ? ' ok' : '') + (i === gi ? ' sel' : ''), onclick: () => load(i) }, `${done.has(i) ? '✅' : i + 1 + '.'} ${x.t.split(':')[0]}`)));
    titel.textContent = g.t; glg.innerHTML = '';
    let idx = 0;
    [g.l, g.r].forEach((side, s) => {
      if (s) glg.append(h('span', { class: 'pfeil' }, '→'));
      side.forEach(([id, , fest], j) => {
        const me = idx++; if (j) glg.append(h('span', { class: 'plus' }, '+'));
        const set = (d) => { k[me] = Math.max(0, Math.min(40, k[me] + d)); beep('tick'); draw(); };
        glg.append(h('span', { class: 'spez' + (k[me] === 0 ? ' null' : '') }, fest ? '' : h('span', { class: 'step' }, h('button', { type: 'button', 'aria-label': 'mehr ' + plain(F[id][0]), onclick: () => set(1) }, '+'), h('b', {}, k[me]), h('button', { type: 'button', 'aria-label': 'weniger ' + plain(F[id][0]), onclick: () => set(-1) }, '−')), h('span', { class: 'f', html: rich(F[id][0]) })));
      });
    });
    const b = bilanz(g, k), q = (z) => (z > 0 ? '+' : z < 0 ? '−' : '') + Math.abs(z);
    bal.innerHTML = `<table class="tab bil"><tr><th></th>${b.el.map((a) => `<th>${a}</th>`).join('')}<th>Ladung</th></tr>${[0, 1].map((s) => `<tr><td>${s ? 'rechts' : 'links'}</td>${b.el.map((a) => `<td class="${(b.S[0][a] || 0) === (b.S[1][a] || 0) ? 'ok' : 'bad'}">${b.S[s][a] || 0}</td>`).join('')}<td class="${b.Q[0] === b.Q[1] ? 'ok' : 'bad'}">${q(b.Q[s])}</td></tr>`).join('')}</table>`;
    if (fertig) {
      if (!done.has(gi)) { done.add(gi); beep('ok'); onProgress(done.size); return draw(); }
      say(out, 'good', '⚖️ Im Gleichgewicht! ' + rich(g.ex));
      const nx = LIST.findIndex((_, i) => !done.has(i)); if (nx >= 0) out.append(btn('Nächste Gleichung ➜', () => load(nx), 'btn sm'));
    } else if (b.ok && g.kurz) say(out, 'warn', rich('Atome und Ladungen stimmen, aber es ist noch nicht gekürzt: {H^+} und {e^-} stehen auf beiden Seiten.'));
    else if (b.ok && k.every((x) => x > 0)) say(out, 'warn', 'Das Verhältnis stimmt, aber die Zahlen lassen sich noch kürzen.');
    else if (out.classList.contains('good') || b.ok) { out.className = 'labout'; out.innerHTML = ''; }
  }
}

// =====================================================================
//  5) Fehling-Labor
// =====================================================================
function fehling(root, onProgress, alive) {
  const PROBEN = [['Wasser (Blindprobe)', null], ...['propanal', 'propanon', 'ethanal', 'propan1ol', 'pentan3on', 'pentanal'].map((id) => [MOL[id].name, id])];
  const res = new Map(); let s = { I: 0, II: 0, p: null, warm: false }, busy = false;
  const sc = h('div', { class: 'fescene', html: `<svg viewBox="0 0 420 270" role="img" aria-label="Reagenzglas und Wasserbad"><rect x="0" y="252" width="420" height="10" rx="5" fill="#d9cfb8"/>
    <g><path d="M250 150 V240 Q250 252 262 252 H378 Q390 252 390 240 V150" fill="#e4f1f9" stroke="#7d776f" stroke-width="3.5"/><path d="M252 172 H388" stroke="#9fcbe6" stroke-width="4"/><text x="320" y="268" text-anchor="middle" class="svgt" dy="-26">Wasserbad 70 °C</text><g class="blasen" fill="#fff" stroke="#9fcbe6"><circle cx="280" cy="214" r="5"/><circle cx="318" cy="200" r="4"/><circle cx="356" cy="220" r="6"/></g></g>
    <g class="rg"><clipPath id="rgc"><path d="M-21 -70 V70 A21 21 0 0 0 21 70 V-70Z"/></clipPath><g clip-path="url(#rgc)"><rect class="liq" x="-22" y="92" width="44" height="200"/><rect class="nd" x="-22" y="92" width="44" height="60" fill="#b5452c"/></g><path d="M-26 -72 H-21 V70 A21 21 0 0 0 21 70 V-72 H26" fill="none" stroke="#7d776f" stroke-width="3.5"/></g></svg>` });
  const rg = sc.querySelector('.rg'), liq = sc.querySelector('.liq'), nd = sc.querySelector('.nd');
  const out = h('div', { class: 'labout', 'aria-live': 'polite' }), tab = h('div', { class: 'tblwrap' });
  const sel = h('select', { class: 'stoffsel', 'aria-label': 'Probe wählen' }, ...PROBEN.map(([n], i) => h('option', { value: i }, n)));
  const b1 = btn('Fehling I', () => add('I'), 'btn sm fe1'), b2 = btn('Fehling II', () => add('II'), 'btn sm'), b3 = btn('Probe zugeben', probe, 'btn sm'), b4 = btn('♨️ Ins Wasserbad', heiz, 'btn primary sm'), b5 = btn('🧽 Neues Reagenzglas', reset, 'btn ghost sm');
  root.append(h('div', { class: 'fegrid' }, sc, h('div', { class: 'fectl' }, h('b', {}, 'Arbeitsplatz'), h('div', { class: 'seg2' }, b1, b2), h('label', {}, 'Probe: ', sel), b3, b4, b5, out)), tab);
  reset(); table();
  function look() {
    const n = s.I + s.II + (s.p ? .6 : 0), col = s.I && s.II ? '#2446a8' : s.I ? '#9fd0ee' : '#eef2ee';
    liq.style.transform = `translateY(${-n * 34}px)`; liq.style.fill = s.rot ? '#b76a4c' : col; nd.style.transform = `translateY(${s.rot ? -26 : 0}px)`; rg.style.transform = s.warm ? 'translate(320px,130px)' : 'translate(110px,140px)';
  }
  function reset() { if (busy) return; s = { I: 0, II: 0, p: null, warm: false, rot: false }; look(); say(out, '', 'Stelle zuerst die Fehling-Lösung aus gleichen Teilen I und II her.'); const nx = PROBEN.findIndex(([n]) => !res.has(n)); if (nx >= 0) sel.value = nx; }
  function add(x) { if (busy || s.warm) return; if (s[x]) return say(out, 'warn', 'Davon ist schon genug im Glas. Es sollen gleiche Volumina sein.'); s[x] = 1; look(); beep('tick'); say(out, '', s.I && s.II ? 'Die Mischung wird <b>tiefblau</b>. Jetzt kommt die Probe dazu.' : x === 'I' ? rich('Hellblau: {Cu^2+}-Ionen in Wasser.') : 'Farblos: alkalische Kaliumnatriumtartrat-Lösung.'); }
  function probe() { if (busy || s.warm) return; if (!(s.I && s.II)) return say(out, 'warn', 'Erst Fehling I und II mischen, sonst fehlt ein Teil des Nachweisreagenz.'); if (s.p) return say(out, 'warn', 'Es ist schon eine Probe im Glas.'); s.p = PROBEN[+sel.value]; look(); beep('tick'); say(out, '', `${s.p[0]} zugegeben. Noch keine Farbänderung. Jetzt erwärmen!`); }
  async function heiz() {
    if (busy || s.warm) return; if (!s.p) return say(out, 'warn', 'Es fehlt noch die Probe.');
    busy = true; s.warm = true; look(); say(out, '', 'Im Wasserbad …'); await wait(2200); if (!alive.on) return;
    const m = s.p[1] && MOL[s.p[1]], pos = m?.k === 'al'; s.rot = pos; look(); await wait(700); if (!alive.on) return; busy = false; beep(pos ? 'ok' : 'tick');
    say(out, pos ? 'good' : '', pos ? rich(`<b>Ziegelroter Niederschlag</b> von {Cu2O}. Die Aldehydgruppe wurde oxidiert (+I → +III), {Cu^2+} wurde reduziert (+II → +I).`) : !m ? 'Die Lösung bleibt <b>tiefblau</b>. Ohne Aldehyd passiert nichts: So sieht „negativ“ aus.' : `Die Lösung bleibt <b>tiefblau</b>. ${m.name} ist ein ${KLASSE[m.k]} und hat keine Aldehydgruppe.`);
    res.set(s.p[0], pos); onProgress(res.size); table();
  }
  function table() { tab.innerHTML = `<table class="tab"><tr><th>Probe</th><th>Stoffklasse</th><th>Ergebnis</th></tr>${PROBEN.map(([n, id]) => `<tr><td>${n}</td><td>${res.has(n) ? (id ? KLASSE[MOL[id].k] : '–') : '?'}</td><td>${res.has(n) ? (res.get(n) ? '<span class="mini-rg" style="--c:#b5452c"></span> ziegelrot' : '<span class="mini-rg" style="--c:#2446a8"></span> tiefblau') : '?'}</td></tr>`).join('')}</table>`; }
}

// =====================================================================
//  6) Kräfte-Labor
// =====================================================================
function siede(root, onProgress, alive) {
  let gelaufen = false; const ok = new Set();
  const cards = h('div', { class: 'skarten' }), heiz = h('div', { class: 'heiz' });
  root.append(h('h4', {}, 'Teil 1: Welche Kräfte wirken zwischen den Molekülen?'), h('p', { class: 'hint' }, 'Wähle alle Kräfte, die zwischen gleichen Molekülen wirken.'), cards, heiz);
  const prog = () => onProgress(ok.size + (gelaufen ? 1 : 0));
  shuffle(SIEDE).forEach((s) => {
    const m = MOL[s.id], on = new Set(), fb = h('div', { class: 'labout', 'aria-live': 'polite' });
    const bs = KRAFT.map((k, i) => { const b = btn(k, () => { if (ok.has(s.id)) return; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); }, 'tog'); b.setAttribute('aria-pressed', 'false'); return b; });
    const chk = btn('Prüfen', () => {
      const soll = s.k === 0 ? [0] : s.k === 1 ? [0, 1] : [0, 2], zusatz = s.k === 2 && on.has(1) && on.has(0) && on.has(2);
      if (zusatz || (on.size === soll.length && soll.every((x) => on.has(x)))) { ok.add(s.id); chk.remove(); bs.forEach((b) => (b.disabled = true)); beep('ok'); fb.className = 'labout good'; fb.innerHTML = `✅ ${s.why}${zusatz ? ' (Dipol-Dipol-Kräfte wirken auch, entscheidend sind hier die Wasserstoffbrücken.)' : ''}${PAAR[s.id === 'ethansaeure' ? 3 : s.k]}`; prog(); if (ok.size === SIEDE.length) race(); } else { beep('bad'); say(fb, 'warn', !on.has(0) ? 'Van-der-Waals-Kräfte wirken zwischen allen Molekülen.' : s.k === 2 ? 'Schau auf die O–H-Bindung.' : s.k === 1 ? (on.has(2) ? 'Für Wasserstoffbrücken braucht es ein H-Atom, das an O, N oder F gebunden ist.' : 'Ist die C=O-Bindung polar?') : 'Alkan-Moleküle haben keine funktionelle Gruppe und sind unpolar.'); }
    }, 'btn sm primary');
    cards.append(h('div', { class: 'skarte' }, h('b', {}, m.name), h('small', {}, `${s.m} g/mol`), h('div', { html: molSVG(m, { w: 190 }) }), h('div', { class: 'togs' }, ...bs), chk, fb));
  });
  function race() {
    const SUB = shuffle(SIEDE); let seq = [];
    const tubes = h('div', { class: 'tubes' }, ...SUB.map((s) => h('button', { type: 'button', class: 'tube', 'data-id': s.id, onclick: () => { if (gelaufen || seq.includes(s.id)) return; seq.push(s.id); beep('tick'); upd(); } }, h('span', { class: 'rang' }), h('span', { class: 'glas' }, h('i')), h('b', {}, MOL[s.id].name), h('small', { class: 'sdp' }))));
    const th = h('div', { class: 'thermo' }, '−20 °C'), fb = h('div', { class: 'labout', 'aria-live': 'polite' });
    const start = btn('🔥 Heizen', lauf, 'btn primary hot'), re = btn('↺ Neu tippen', () => { seq = []; upd(); }, 'btn ghost');
    heiz.append(h('h4', {}, 'Teil 2: Heizversuch'), h('p', { class: 'hint' }, 'Tippe die Stoffe in der Reihenfolge an, in der sie sieden. Wer siedet zuerst?'), th, tubes, h('div', { class: 'row-btns' }, start, re), fb); upd();
    heiz.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    function upd() { tubes.querySelectorAll('.tube').forEach((t) => { const p = seq.indexOf(t.dataset.id); t.querySelector('.rang').textContent = p < 0 ? '?' : p + 1; t.classList.toggle('sel', p >= 0); }); start.disabled = seq.length < SUB.length; }
    async function lauf() {
      start.disabled = re.disabled = true; gelaufen = true;
      for (let T = -20; T <= 125 && alive.on; T += 1) { th.textContent = `${T < 0 ? '−' : ''}${Math.abs(T)} °C`; SIEDE.forEach((s) => { if (s.sdp === T) { const t = tubes.querySelector(`[data-id="${s.id}"]`); t.classList.add('kocht'); t.querySelector('.sdp').textContent = `siedet: ${String(s.sdp).replace('-', '−')} °C`; beep('tick'); } }); if (!reduce) await wait(32); }
      if (!alive.on) return; const r = SIEDE.map((s) => s.id), hit = seq.filter((id, i) => r[i] === id).length;
      beep(hit === 5 ? 'win' : 'ok'); say(fb, hit >= 3 ? 'good' : 'warn', `${hit === 5 ? '🎯 Perfekte Vorhersage!' : `${hit} von 5 Plätzen richtig.`} Butan (nur Van-der-Waals) &lt; Propanal und Propanon (+ Dipol-Dipol) &lt; Propan-1-ol (+ Wasserstoffbrücken) &lt; Ethansäure (zwei Wasserstoffbrücken je Molekülpaar).`); prog();
    }
  }
}

// =====================================================================
//  7) Beweis-Labor
// =====================================================================
function beweis(root, onProgress) {
  const done = new Set(); let ci = 0;
  const tabs = h('div', { class: 'ziele' }), box = h('div', {}); root.append(tabs, box); load(0);
  function draw() { tabs.innerHTML = ''; BEWEISE.forEach((b, i) => tabs.append(h('button', { type: 'button', class: 'zielchip' + (done.has(i) ? ' ok' : '') + (i === ci ? ' sel' : ''), onclick: () => load(i) }, `${done.has(i) ? '✅' : i + 1 + '.'} ${b.t}`))); }
  function load(i) {
    ci = i; draw(); const B = BEWEISE[i]; let seen = 0;
    const teil2 = h('div', {}), runs = h('div', { class: 'runs' }, ...B.runs.map(([t, r, c]) => { const el = h('button', { type: 'button', class: 'runbtn', onclick: () => { if (el.disabled) return; el.disabled = true; el.querySelector('.ergeb').textContent = r; el.style.setProperty('--c', c); el.classList.add('auf'); beep('tick'); if (++seen === B.runs.length) urteil(); } }, h('span', { class: 'fleck' }), h('span', {}, h('b', {}, t), h('span', { class: 'ergeb' }, 'Antippen zum Durchführen'))); return el; }));
    box.innerHTML = ''; box.append(h('blockquote', { class: 'claim' }, '„' + B.claim + '“'), runs, teil2);
    const wahl = (titel, opts, cb) => { const fb = h('div', { class: 'labout', 'aria-live': 'polite' }); const d = h('div', { class: 'wahl' }, h('h4', {}, titel), h('div', { class: 'opts' }, ...shuffle(opts.map((o, k) => [o, k])).map(([o, k]) => { const b = h('button', { type: 'button', class: 'opt', onclick: () => { if (k === 0) { b.classList.add('ok'); d.querySelectorAll('.opt').forEach((x) => (x.disabled = true)); beep('ok'); fb.remove(); cb(); } else { b.classList.add('bad'); b.disabled = true; beep('bad'); say(fb, 'warn', 'Vergleiche noch einmal alle drei Versuchsergebnisse: Was kommt auch ohne den gesuchten Stoff oder bei anderen Stoffen heraus?'); } } }, o); return b; })), fb); teil2.append(d); };
    function urteil() { wahl('Dein Urteil über die Aussage', B.urteil, () => wahl('Welcher Nachweis ist aussagekräftiger?', B.besser, () => { done.add(i); onProgress(done.size); draw(); const nx = BEWEISE.findIndex((_, k) => !done.has(k)); const g = h('div', { class: 'labout good' }, '✅ Fall geprüft! '); if (nx >= 0) g.append(btn('Nächste Behauptung ➜', () => load(nx), 'btn sm')); teil2.append(g); })); }
  }
}

// =====================================================================
//  Tüpfel-Challenge: Beobachtungen aus dem echten Versuch
// =====================================================================
const FARB = [...MNFARBEN, { id: 'andere', name: 'andere', col: 'repeating-linear-gradient(45deg,#fff 0 5px,#c9bfa9 5px 8px)' }];
export function renderExp(box, step, { saved, onSave, onLeave }) {
  const v = structuredClone(saved || {}); v.f ||= { A: [], B: [], C: [] };
  box.append(h('div', { class: 'expsteps' }, h('h4', {}, 'Durchführung'), h('ol', {}, ...step.steps.map((s) => h('li', { html: s })))));
  const uhr = h('span', { class: 'uhr' }), ub = btn('⏱️ 30 Minuten starten', () => { v.t0 = v.t0 ? null : Date.now(); onSave(v, false); tick(); }, 'btn sm');
  const tick = () => { ub.textContent = v.t0 ? 'Uhr zurücksetzen' : '⏱️ 30 Minuten starten'; if (!v.t0) { uhr.textContent = ''; return; } const r = 1800 - Math.floor((Date.now() - v.t0) / 1000); uhr.textContent = r > 0 ? `noch ${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')} min` : '⏰ 30 Minuten sind um: Farben eintragen!'; };
  const iv = setInterval(tick, 1000); onLeave(() => clearInterval(iv));
  const grid = h('div', { class: 'tuepfel' }), out = h('div', { class: 'labout', 'aria-live': 'polite' });
  const save = btn('💾 Beobachtungen speichern', () => { v.quelle ||= 'eigen'; onSave(v, true); beep('ok'); zeig(); }, 'btn primary');
  const ohne = h('button', { type: 'button', class: 'linkbtn', onclick: () => { FELDER.forEach((f) => (v.f[f.id] = [...f.soll])); v.quelle = 'lncu'; onSave(v, true); draw(); zeig(); } }, 'Wir konnten nicht experimentieren: mit den Daten aus der Anleitung arbeiten');
  box.append(h('div', { class: 'uhrzeile' }, ub, uhr), grid, h('div', { class: 'tfoot' }, save), out, ohne);
  tick(); draw(); if (voll()) zeig();
  function voll() { return FELDER.every((f) => v.f[f.id][0] && v.f[f.id][1]); }
  function draw() {
    grid.innerHTML = '';
    FELDER.forEach((f) => grid.append(h('div', { class: 'feld' }, h('div', { class: 'feldkopf' }, h('span', { class: 'mulde', style: `background:${FARB.find((x) => x.id === (v.f[f.id][1] || v.f[f.id][0]))?.col || '#fff'}` }), h('b', {}, `Feld ${f.id}`), h('small', {}, f.name)),
      ...['sofort', 'nach 30 min'].map((t, i) => h('div', { class: 'farbzeile' }, h('span', {}, t), ...FARB.map((c) => h('button', { type: 'button', class: 'farbe' + (v.f[f.id][i] === c.id ? ' sel' : ''), style: `--c:${c.col}`, title: c.name, 'aria-label': `Feld ${f.id}, ${t}: ${c.name}`, 'aria-pressed': String(v.f[f.id][i] === c.id), onclick: () => { v.f[f.id][i] = c.id; v.quelle = 'eigen'; onSave(v, false); draw(); } })), h('em', {}, FARB.find((x) => x.id === v.f[f.id][i])?.name || ''))))));
    save.disabled = !voll();
  }
  function zeig() {
    const nm = (id) => FARB.find((x) => x.id === id).name, ab = FELDER.filter((f) => f.soll.some((s, i) => s !== v.f[f.id][i]));
    out.className = 'labout good';
    out.innerHTML = `${v.quelle === 'lncu' ? '📄 Das sind die in der Anleitung (LNCU) erwarteten Beobachtungen.' : '💾 Gespeichert! Vergleich mit der Anleitung (LNCU):'}<table class="tab"><tr><th>Feld</th><th>${v.quelle === 'lncu' ? 'sofort' : 'ihr: sofort / 30 min'}</th><th>${v.quelle === 'lncu' ? 'nach 30 min' : 'Anleitung: sofort / 30 min'}</th></tr>${FELDER.map((f) => v.quelle === 'lncu' ? `<tr><td>${f.id} ${f.name}</td><td>${nm(f.soll[0])}</td><td>${nm(f.soll[1])}</td></tr>` : `<tr><td>${f.id} ${f.name}</td><td>${v.f[f.id].map(nm).join(' / ')}</td><td>${f.soll.map(nm).join(' / ')}</td></tr>`).join('')}</table>${v.quelle !== 'lncu' && ab.length ? '<p>Abweichungen sind hier normal und kein Fehler von euch: Der Versuch ist empfindlich. Wichtig ist der Vergleich: Reagieren A und B schneller als C? Überlegt, was die Ursache sein kann.</p>' : ''}`;
  }
}
