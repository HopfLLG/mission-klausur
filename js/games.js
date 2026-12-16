// Spielmodi: Blitz und Fließband (allein) · Duell und Labor-Team (Gruppen) · Exitticket (Schülerseite)
import { h, esc, rich, shuffle, rng, beep, confetti, toast, de } from './util.js';
import { FRAGEN } from './data.js';
import { BEGRIFFE } from './begriffe.js';
import { channel } from './online.js';
import { MOL, molSVG } from './mol.js';

// Tertius, der tertiäre Alkohol: reagiert auf nichts und hält die Tür zu. auf = 0 (zu) bis 1 (offen)
export function tuerSVG(auf = 0, weg = false) {
  const x = weg ? 1 : Math.min(1, Math.max(0, auf)), breit = 96 - 74 * x, dx = -30 * x;
  const kugel = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
  const augen = weg ? '<path d="M-17 -8 l10 8 M-7 -8 l-10 8 M7 -8 l10 8 M17 -8 l-10 8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M-10 17 q10 -9 20 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    : `<circle cx="-12" cy="-3" r="5.5" fill="#fff"/><circle cx="10" cy="-3" r="5.5" fill="#fff"/><circle cx="-14" cy="-3" r="2.4" fill="#222"/><circle cx="8" cy="-3" r="2.4" fill="#222"/><path d="M-20 -14 l13 5 M18 -14 l-13 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-11 ${15} q10 ${x > .5 ? -10 : -5} 20 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 264 200" class="bosssvg tuersvg" role="img" aria-label="${weg ? 'Die Tür ist offen' : 'Tertius hält die Tür zu'}">
  <rect x="20" y="14" width="112" height="172" rx="4" fill="#6b4a2b"/><rect x="28" y="22" width="96" height="164" fill="#bfe3f5"/><circle cx="100" cy="52" r="14" fill="#ffd75e"/><path d="M28 150 q48 -22 96 0 V186 H28Z" fill="#9bbf5a"/>
  <g class="blatt"><rect x="28" y="22" width="${breit}" height="164" fill="#b5762f"/><rect x="${28 + breit * .16}" y="38" width="${breit * .68}" height="54" rx="3" fill="#9c5f22"/><rect x="${28 + breit * .16}" y="108" width="${breit * .68}" height="60" rx="3" fill="#9c5f22"/><circle cx="${28 + breit * .9}" cy="102" r="${Math.max(2.5, 5 - 2 * x)}" fill="#f1dc9b"/></g>
  <rect x="0" y="186" width="264" height="6" rx="3" fill="#cfc3a8"/>
  <g transform="translate(${weg ? 182 : 170 + dx * -.6} ${weg ? 150 : 112})${weg ? ' rotate(80)' : ` rotate(${-9 + 14 * x})`}"><g class="tertius"><g stroke="#8b857c" stroke-width="9" stroke-linecap="round"><line x1="-20" y1="-16" x2="-46" y2="-26"/><line x1="-20" y1="16" x2="-46" y2="20"/><line x1="8" y1="28" x2="16" y2="58"/><line x1="4" y1="-28" x2="8" y2="-52"/></g>
  ${kugel(-50, -28, 13, '#4a4541')}${kugel(-50, 21, 13, '#4a4541')}${kugel(17, 60, 13, '#4a4541')}${kugel(9, -58, 17, '#d9534f')}${kugel(0, 0, 34, '#34302c')}
  <g fill="#fff" font-size="13" font-weight="900" text-anchor="middle"><text x="-50" y="-23">C</text><text x="-50" y="26">C</text><text x="17" y="65">C</text><text x="9" y="-53">OH</text></g>${augen}</g></g></svg>`;
}

const GRUND = BEGRIFFE.filter((b) => !b.x);
const SYM = ['▲', '◆', '●', '■'];

// ---------------------------------------------------------------------
//  Fragen erzeugen (gleicher Seed -> gleiche Fragen auf allen Geräten)
// ---------------------------------------------------------------------
export function termQ(b, rnd, pool = GRUND, reverse = false) {
  const others = shuffle(pool.filter((x) => x.t !== b.t), rnd).slice(0, 3);
  if (!reverse) {
    const o = shuffle([b.t, ...others.map((x) => x.t)], rnd);
    return { q: `Welcher Fachbegriff passt?<br><span class="defq">„${esc(b.d)}“</span>`, o: o.map(esc), a: o.indexOf(b.t), term: b.t };
  }
  const o = shuffle([b.d, ...others.map((x) => x.d)], rnd);
  return { q: `Was bedeutet <b>${esc(b.t)}</b>?`, o: o.map(esc), a: o.indexOf(b.d), term: b.t, long: true };
}
export function conceptQ(f, rnd) {
  const o = shuffle(f[1], rnd);
  return { q: rich(f[0]), o: o.map(rich), a: o.indexOf(f[1][0]) };
}
export function makeQuestions(n, seed) {
  const rnd = rng(seed);
  const fr = shuffle(FRAGEN, rnd), tr = shuffle(GRUND, rnd);
  const out = [];
  for (let i = 0; i < n; i++) out.push(i % 5 === 1 || i % 5 === 3 ? termQ(tr[i % tr.length], rnd) : conceptQ(fr[i % fr.length], rnd));
  return out;
}

const needOnline = (root, ctx) => {
  root.append(h('div', { class: 'card center' }, h('h2', {}, '🔌 Nur mit Anmeldung'),
    h('p', {}, 'Dieser Modus läuft live mit deinem Kurs. Melde dich mit dem Kurscode an.'),
    h('button', { class: 'btn primary', onclick: () => ctx.logout() }, 'Zur Anmeldung')));
};

// =====================================================================
//  BLITZ-RUNDE (allein, 60 Sekunden)
// =====================================================================
export function viewBlitz(root, ctx) {
  const start = h('div', { class: 'card center blitzstart' },
    h('div', { class: 'bigicon' }, '⚡'), h('h2', {}, 'Blitz-Runde'),
    h('p', {}, '60 Sekunden, so viele Fachbegriffe wie möglich. Ab 5 richtigen in Folge zählt jede Antwort doppelt, ab 10 dreifach!'),
    h('p', { class: 'muted' }, `Dein Rekord: ${ctx.S.prog.blitzBest || 0} Punkte`),
    h('button', { class: 'btn primary xl', onclick: () => play() }, 'Start!'));
  root.append(start);
  function play() {
    const pool = GRUND;
    let score = 0, combo = 0, n = 0, right = 0, q, missed = new Set(), left = 60, timer;
    const rnd = rng(Date.now());
    root.innerHTML = '';
    const hud = h('div', { class: 'hud' }, h('span', { class: 'time' }, '60'), h('span', { class: 'combo' }), h('span', { class: 'score' }, '0'));
    const qel = h('div', { class: 'bq' }), opts = h('div', { class: 'bopts' });
    const bar = h('div', { class: 'tbar' }, h('i'));
    root.append(h('div', { class: 'card blitz' }, hud, bar, qel, opts));
    const t0 = Date.now();
    timer = setInterval(() => {
      left = Math.max(0, 60 - (Date.now() - t0) / 1000);
      hud.querySelector('.time').textContent = Math.ceil(left);
      bar.firstChild.style.width = (left / 60) * 100 + '%';
      if (left <= 0) { clearInterval(timer); end(); }
    }, 100);
    ctx.onLeave(() => clearInterval(timer));
    next();
    function next() {
      const b = pool[Math.floor(rnd() * pool.length)];
      q = termQ(b, rnd, pool, rnd() < .35);
      qel.innerHTML = q.q; opts.innerHTML = '';
      q.o.forEach((o, i) => opts.append(h('button', { type: 'button', class: 'bopt' + (q.long ? ' long' : ''), html: o, onclick: (e) => answer(i, e.currentTarget) })));
    }
    function answer(i, el) {
      if (left <= 0) return;
      n++;
      if (i === q.a) {
        combo++; right++; const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1; score += 10 * mult; beep('ok'); el.classList.add('ok');
      } else { combo = 0; missed.add(q.term); beep('bad'); el.classList.add('bad'); opts.children[q.a].classList.add('ok'); }
      hud.querySelector('.score').textContent = score;
      hud.querySelector('.combo').innerHTML = combo >= 5 ? `🔥 ×${combo >= 10 ? 3 : 2} <small>(${combo} in Folge)</small>` : combo ? `${combo} in Folge` : '';
      [...opts.children].forEach((b) => (b.disabled = true));
      setTimeout(next, i === q.a ? 260 : 900);
    }
    function end() {
      const best = Math.max(score, ctx.S.prog.blitzBest || 0), rec = score > (ctx.S.prog.blitzBest || 0) && score > 0;
      ctx.S.prog.blitzBest = best; ctx.save();
      const xp = Math.min(40, Math.round(score / 10));
      ctx.addXP(xp, 'blitz');
      if (rec) confetti();
      root.innerHTML = '';
      const miss = [...missed].map((t) => BEGRIFFE.find((b) => b.t === t));
      root.append(h('div', { class: 'card center' }, h('h2', {}, rec ? '🏆 Neuer Rekord!' : '⏱️ Zeit um!'),
        h('div', { class: 'bigscore' }, score), h('p', {}, `${right} von ${n} richtig · +${xp} XP`),
        miss.length ? h('div', { class: 'review' }, h('h4', {}, 'Diese Begriffe noch einmal ansehen:'), ...miss.map((b) => h('p', {}, h('b', {}, b.t + ': '), b.d))) : '',
        h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => { root.innerHTML = ''; play(); } }, 'Nochmal'), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen'))));
    }
  }
}

// =====================================================================
//  REDOX-DUELL (1 gegen 1, live)
// =====================================================================
export function viewDuelLobby(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  const list = h('div', { class: 'lobbylist' });
  root.append(h('div', { class: 'card' }, h('h2', {}, '⚔️ Redox-Duell'),
    h('p', {}, '10 Fragen, je 12 Sekunden. Ihr spielt gleichzeitig und seht live, wie weit der andere ist. Richtig = 100 Punkte + Tempo-Bonus bis 50.'),
    h('h3', {}, 'Wer ist gerade online?'), list));
  const draw = () => {
    const mem = ctx.lobby?.members().filter((m) => m.key !== ctx.me.player_id) || [];
    list.innerHTML = '';
    if (!mem.length) list.append(h('p', { class: 'muted' }, 'Gerade ist niemand aus deinem Kurs online. Verabredet euch!'));
    mem.sort((a, b) => a.alias.localeCompare(b.alias)).forEach((m) => list.append(h('div', { class: 'lobbyrow' },
      h('span', { class: 'av' }, (m.alias || '?')[0].toUpperCase()), h('b', {}, m.alias), h('small', {}, m.lvl || ''),
      m.status === 'frei' ? h('button', { class: 'btn primary sm', onclick: () => ctx.invite(m) }, 'Herausfordern') : h('span', { class: 'busy' }, m.status === 'duell' ? 'im Duell' : m.status === 'schatz' ? 'auf Schatzsuche' : m.status === 'team' ? 'im Team' : m.status === 'boss' ? 'beim Exitticket' : 'beschäftigt'))));
  };
  draw();
  const iv = setInterval(draw, 3000);
  addEventListener('zmk-lobby', draw);
  ctx.onLeave(() => { clearInterval(iv); removeEventListener('zmk-lobby', draw); });
}

export function runDuel(root, ctx, { id, seed, opp }) {
  const N = 10, SEC = 12;
  const Q = makeQuestions(N, seed);
  let i = -1, total = 0, right = 0, oppI = 0, oppTotal = 0, oppFin = null, myFin = false, tmr, started = false, closed = false, qStart = 0;
  root.innerHTML = '';
  ctx.setStatus('duell');
  const top = h('div', { class: 'duelbar' },
    h('div', { class: 'side me' }, h('b', {}, ctx.me.alias), h('div', { class: 'pbar' }, h('i')), h('span', { class: 'pts' }, '0')),
    h('div', { class: 'vs' }, 'VS'),
    h('div', { class: 'side opp' }, h('b', {}, opp.alias), h('div', { class: 'pbar' }, h('i')), h('span', { class: 'pts' }, '0')));
  const stage = h('div', { class: 'duelstage' }, h('p', { class: 'center big' }, `Warte auf ${esc(opp.alias)} …`));
  root.append(h('div', { class: 'card duel' }, top, stage));
  const L = channel(`zmk-duel-${id}`, ctx.me.player_id, {
    track: () => ({ alias: ctx.me.alias }),
    presence: (st) => { if (!started && Object.keys(st).length >= 2) countdown(); if (started && !st[opp.key] && !oppFin && !closed) { oppFin = { total: oppTotal, left: true }; if (myFin) end(); } },
    msg: (m) => {
      if (m.t === 'p') { oppI = m.i + 1; oppTotal = m.total; upd(); }
      if (m.t === 'fin') { oppFin = { total: m.total }; oppTotal = m.total; oppI = N; upd(); if (myFin) end(); }
    },
  });
  const waitTO = setTimeout(() => { if (!started) { stage.innerHTML = ''; stage.append(h('p', { class: 'center' }, `${opp.alias} ist nicht ins Duell gekommen.`), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele/duell') }, 'Zurück')); cleanup(); } }, 30000);
  ctx.onLeave(cleanup);
  function cleanup() { closed = true; clearTimeout(tmr); clearTimeout(waitTO); L?.close(); ctx.setStatus('frei'); }
  function upd() {
    top.querySelector('.me .pbar i').style.width = ((i + (myFin ? 1 : 0)) / N) * 100 + '%';
    top.querySelector('.me .pts').textContent = total;
    top.querySelector('.opp .pbar i').style.width = (oppI / N) * 100 + '%';
    top.querySelector('.opp .pts').textContent = oppTotal;
  }
  function countdown() {
    started = true; clearTimeout(waitTO);
    let c = 3;
    const tick = () => { stage.innerHTML = `<div class="cd">${c || 'Los!'}</div>`; beep('tick'); if (c-- > 0) tmr = setTimeout(tick, 800); else tmr = setTimeout(next, 600); };
    tick();
  }
  function next() {
    i++;
    if (i >= N) return finish();
    const q = Q[i];
    stage.innerHTML = '';
    const bar = h('div', { class: 'tbar' }, h('i'));
    const opts = h('div', { class: 'qopts' }, ...q.o.map((o, k) => h('button', { type: 'button', class: `qopt c${k}`, html: `<span class="sym">${SYM[k]}</span> ${o}`, onclick: (e) => answer(k, e.currentTarget) })));
    stage.append(h('div', { class: 'qnum' }, `Frage ${i + 1} / ${N}`), bar, h('div', { class: 'qtext', html: q.q }), opts);
    qStart = performance.now();
    requestAnimationFrame(() => { bar.firstChild.style.transition = `width ${SEC}s linear`; bar.firstChild.style.width = '0%'; });
    tmr = setTimeout(() => answer(-1, null), SEC * 1000);
    upd();
  }
  function answer(k, el) {
    clearTimeout(tmr);
    const q = Q[i], ok = k === q.a, sec = (performance.now() - qStart) / 1000;
    const pts = ok ? 100 + Math.round(50 * Math.max(0, 1 - sec / SEC)) : 0;
    total += pts; if (ok) right++;
    beep(ok ? 'ok' : 'bad');
    const btns = [...stage.querySelectorAll('.qopt')]; btns.forEach((b) => (b.disabled = true));
    btns[q.a].classList.add('ok'); if (el && !ok) el.classList.add('bad');
    if (k === -1) stage.append(h('p', { class: 'center warn' }, '⏰ Zeit abgelaufen'));
    L?.send({ t: 'p', i, total });
    upd();
    tmr = setTimeout(next, ok ? 700 : 1500);
  }
  function finish() {
    myFin = true; upd();
    L?.send({ t: 'fin', total });
    stage.innerHTML = `<p class="center big">Fertig! Warte auf ${esc(opp.alias)} …</p>`;
    if (oppFin) end(); else tmr = setTimeout(() => { if (!oppFin) { oppFin = { total: oppTotal, left: true }; end(); } }, 45000);
  }
  function end() {
    if (closed) return;
    clearTimeout(tmr);
    const o = oppFin.total, res = oppFin.left ? 'win' : total > o ? 'win' : total < o ? 'loss' : 'draw';
    const xp = right * 5 + { win: 30, draw: 20, loss: 10 }[res];
    ctx.addXP(xp, 'duell');
    if (res === 'win') { confetti(); beep('win'); }
    stage.innerHTML = '';
    stage.append(h('div', { class: 'center' },
      h('div', { class: 'bigicon' }, res === 'win' ? '🏆' : res === 'draw' ? '🤝' : '💪'),
      h('h2', {}, res === 'win' ? (oppFin.left ? `${opp.alias} hat das Duell verlassen. Sieg!` : 'Gewonnen!') : res === 'draw' ? 'Unentschieden!' : `${opp.alias} gewinnt knapp!`),
      h('p', {}, `${total} : ${o} Punkte · ${right} von ${N} richtig · +${xp} XP`),
      h('details', { class: 'review' }, h('summary', {}, 'Alle Fragen mit Lösung'), ...Q.map((q) => h('p', { html: `${q.q}<br>✅ <b>${q.o[q.a]}</b>` }))),
      h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => ctx.go('#/spiele/duell') }, 'Neues Duell'), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen'))));
    cleanup();
  }
}

// =====================================================================
//  LABOR-TEAM-MISSION (2–4 Personen, jede Rolle sieht andere Infos)
// =====================================================================
const ROLLEN = [
  { id: 'geo', name: 'Bau-Expert:in', icon: '🧩' },
  { id: 'ww', name: 'Labor-Detektiv:in', icon: '🧪' },
  { id: 'en', name: 'Elektronen-Zähler:in', icon: '🔢' },
  { id: 'prog', name: 'Urteils-Profi', icon: '⚖️' },
];
const REGELC = '<b>Regelkarte:</b> C-Atom: je Bindung zu H −I, je Bindung zu O +I (C=O also +II), je Bindung zu C 0.';
// erste Antwort = richtig
export const FAELLE = [
  { t: 'Die Flasche ohne Etikett', intro: 'Im Schrank steht eine Flasche. Darauf steht nur noch: {C3H8O}. Welcher Alkohol ist es?',
    geo: { clue: 'Zur Summenformel {C3H8O} gibt es genau zwei Alkohole: Propan-1-ol (OH am Kettenende) und Propan-2-ol (OH in der Mitte).', q: 'Wie sind die beiden Alkohole einzuordnen?', o: ['Propan-1-ol primär, Propan-2-ol sekundär', 'beide primär', 'Propan-1-ol sekundär, Propan-2-ol tertiär', 'beide sekundär'] },
    ww: { clue: 'Laborprotokoll: Schwarzes Kupferblech im Dampf → rotbraun glänzend. Danach Fehling-Probe: Lösung bleibt tiefblau.', q: 'Was für ein Produkt ist entstanden?', o: ['ein Keton', 'ein Aldehyd', 'gar keins, der Alkohol reagiert nicht', 'ein Alkan'] },
    en: { clue: REGELC, q: 'Wie ändert sich die Oxidationszahl, wenn Propan-2-ol zu Propanon wird?', o: ['0 → +II', '−I → +I', '+I → +III', '0 → +I'] },
    prog: { clue: 'Du hast keine Daten. Frag: Welche Alkohole sind möglich? Was sagt das Labor?', q: 'Was ist in der Flasche?', o: ['Propan-2-ol', 'Propan-1-ol', 'Propanon', '2-Methylpropan-2-ol'] } },
  { t: 'Der stumme Alkohol', intro: 'Ein Alkohol mit {C5H12O} zeigt am heißen Kupfer(II)-oxid keine Reaktion.',
    geo: { clue: 'Auf der Flasche liegt ein Zettel: „2-Methylbutan-2-ol“. Zeichne das Molekül auf!', q: 'Wie viele C-Nachbarn hat das C-Atom mit der OH-Gruppe?', o: ['drei', 'zwei', 'eins', 'keinen'] },
    ww: { clue: 'Laborprotokoll: Kupferblech bleibt schwarz. Geruch unverändert. Fehling-Probe tiefblau.', q: 'Was bedeutet „bleibt schwarz“?', o: ['Kupfer(II)-oxid wurde nicht reduziert, der Alkohol nicht oxidiert', 'Kupfer wurde oxidiert, der Alkohol reduziert', 'Es ist ein Keton entstanden', 'Das Blech war zu sauber'] },
    en: { clue: REGELC, q: 'Welche Oxidationszahl hat das C-Atom mit der OH-Gruppe in 2-Methylbutan-2-ol?', o: ['+I', '−I', '0', '+III'] },
    prog: { clue: 'Regel: Für C=O muss am C-Atom mit der OH-Gruppe ein H-Atom sitzen. Frag nach dem Bau!', q: 'Warum reagiert der Alkohol nicht?', o: ['Er ist tertiär: kein H-Atom am C-Atom mit der OH-Gruppe', 'Er ist primär und deshalb zu stabil', 'Er enthält keine OH-Gruppe', 'Seine Siedetemperatur ist zu niedrig'] } },
  { t: 'Vier oder zwei Elektronen?', intro: 'Ethanol reagiert einmal mit Kupfer(II)-oxid, einmal mit saurer Permanganat-Lösung. Es entstehen verschiedene Produkte.',
    geo: { clue: 'Produkt 1: {CH3}–CHO. Produkt 2: {CH3}–COOH.', q: 'Zu welchen Stoffklassen gehören die Produkte?', o: ['1 Aldehyd, 2 Carbonsäure', '1 Keton, 2 Aldehyd', '1 Alkohol, 2 Carbonsäure', '1 Carbonsäure, 2 Aldehyd'] },
    ww: { clue: 'Laborprotokoll: Versuch A, Kupferblech schwarz → rotbraun, Fehling positiv. Versuch B, violette Lösung → fast farblos, Fehling nach dem Neutralisieren negativ.', q: 'In welchem Versuch wurde das Produkt weiter oxidiert?', o: ['in Versuch B mit Permanganat', 'in Versuch A mit Kupfer(II)-oxid', 'in beiden gleich weit', 'in keinem'] },
    en: { clue: REGELC + ' Frag nach den Formeln der Produkte.', q: 'Wie viele Elektronen gibt ein Ethanol-Molekül in Versuch A und B ab?', o: ['A: 2, B: 4', 'A: 4, B: 2', 'A: 1, B: 2', 'A: 2, B: 5'] },
    prog: { clue: 'Ein {MnO4^-}-Ion nimmt in saurer Lösung 5 Elektronen auf. Frag, wie viele ein Ethanol-Molekül in Versuch B abgibt.', q: 'In welchem Verhältnis reagieren Ethanol und {MnO4^-} in Versuch B?', o: ['5 : 4', '4 : 5', '1 : 1', '5 : 2'] } },
  { t: 'Zwei Flüssigkeiten, zwei Temperaturen', intro: 'Propan-1-ol und Propanal sieden bei 48 °C und 97 °C. Was gehört wozu?',
    geo: { clue: 'Propan-1-ol: {CH3}–{CH2}–{CH2}–OH. Propanal: {CH3}–{CH2}–CHO.', q: 'Welche funktionellen Gruppen liegen vor?', o: ['Propan-1-ol Hydroxygruppe, Propanal Aldehydgruppe', 'beide Hydroxygruppe', 'Propan-1-ol Carboxygruppe, Propanal Ketogruppe', 'beide Aldehydgruppe'] },
    ww: { clue: '<b>Regelkarte Wasserstoffbrücke:</b> H-Atom an O, N oder F gebunden und freies Elektronenpaar an O, N oder F des Nachbarn.', q: 'Zwischen welchen gleichen Molekülen bilden sich Wasserstoffbrücken?', o: ['nur zwischen Propan-1-ol-Molekülen', 'nur zwischen Propanal-Molekülen', 'bei beiden', 'bei keinem'] },
    en: { clue: 'Molare Massen: C 12, H 1, O 16 g/mol. Frag nach den Formeln!', q: 'Ist der Vergleich fair, sind die Moleküle also ähnlich schwer?', o: ['ja, 60 und 58 g/mol', 'nein, 60 und 29 g/mol', 'nein, 74 und 58 g/mol', 'ja, beide genau 60 g/mol'] },
    prog: { clue: 'Siedetemperaturen: 48 °C und 97 °C. Mehr weißt du nicht.', q: 'Welche Zuordnung stimmt mit richtiger Begründung?', o: ['Propan-1-ol 97 °C, weil Wasserstoffbrücken stärker sind als Dipol-Dipol-Kräfte', 'Propanal 97 °C, weil C=O eine Doppelbindung ist', 'Propan-1-ol 48 °C, weil es mehr H-Atome hat', 'Propanal 97 °C, weil es schwerer ist'] } },
  { t: 'Der vorschnelle Beweis', intro: 'Tim sagt: „Das Reinigungsmittel ergibt eine positive Fehling-Probe. Also ist Pentanal drin.“',
    geo: { clue: 'Stoffe im Regal: Ethanal, Propanal, Pentanal, Propanon, Pentan-1-ol.', q: 'Wie viele dieser Stoffe haben eine Aldehydgruppe?', o: ['drei', 'einer', 'zwei', 'fünf'] },
    ww: { clue: 'Laborprotokoll: Reinigungsmittel ziegelrot. Wasser tiefblau. Reines Ethanal ziegelrot. Propanon tiefblau.', q: 'Was zeigt der Vergleich mit Ethanal?', o: ['Auch andere Aldehyde geben dasselbe Ergebnis', 'Ethanal ist ein Keton', 'Die Fehling-Lösung war verdorben', 'Im Reinigungsmittel ist sicher Ethanal'] },
    en: { clue: 'Fehling: R–CHO wird zu R–{COO^-}. ' + REGELC, q: 'Welche Änderung der Oxidationszahlen gehört zur positiven Probe?', o: ['C: +I → +III, Cu: +II → +I', 'C: −I → +I, Cu: +II → 0', 'C: +III → +I, Cu: +I → +II', 'C: 0 → +II, Cu: +II → +I'] },
    prog: { clue: 'Pentanal siedet bei 103 °C. Frag, was das Labor über andere Aldehyde sagt.', q: 'Wie beurteilst du Tims Aussage?', o: ['Ein Aldehyd ist nachgewiesen, aber nicht welcher. Besser: Stoff abtrennen und Siedetemperatur vergleichen', 'Richtig, die Fehling-Probe ist eindeutig für Pentanal', 'Falsch, es ist kein Aldehyd enthalten', 'Richtig, weil Wasser tiefblau bleibt'] } },
];

// =====================================================================
//  MOLEKÜL-FLIESSBAND (allein)
// =====================================================================
export function viewBand(root, ctx) {
  const KL = [['prim', 'primärer Alkohol'], ['sek', 'sekundärer Alkohol'], ['tert', 'tertiärer Alkohol'], ['al', 'Aldehyd'], ['on', 'Keton'], ['saeure', 'Carbonsäure'], ['alkan', 'Alkan']];
  const alle = Object.keys(MOL).filter((k) => !['methanal', 'methansaeure', 'methan'].includes(k));
  root.append(h('div', { class: 'card center' }, h('div', { class: 'bigicon' }, '🏭'), h('h2', {}, 'Molekül-Fließband'),
    h('p', {}, 'Tippe die richtige Stoffklasse an, bevor das Molekül vom Band fällt. Das Band wird schneller. Drei Fehler, dann ist Schluss.'),
    h('p', { class: 'muted' }, `Dein Rekord: ${ctx.S.prog.bandBest || 0} Moleküle`), h('button', { class: 'btn primary xl', onclick: play }, 'Band starten')));
  function play() {
    root.innerHTML = '';
    let n = 0, leben = 3, raf, cur, t0, dauer, zu = false, last = null; const fehler = [];
    const hud = h('div', { class: 'hud' }, h('span', { class: 'herz' }), h('span', { class: 'mitte' })), kiste = h('div', { class: 'kiste' }), band = h('div', { class: 'band' }, kiste, h('div', { class: 'walze' }));
    const knoepfe = h('div', { class: 'bandopts' }, ...KL.map(([k, t]) => h('button', { type: 'button', class: 'bopt', 'data-k': k, onclick: () => antwort(k) }, t)));
    root.append(h('div', { class: 'card bandspiel' }, hud, band, knoepfe, h('p', { class: 'center hint bandfb', 'aria-live': 'polite' })));
    const fb = root.querySelector('.bandfb');
    ctx.onLeave(() => { zu = true; cancelAnimationFrame(raf); });
    neu();
    function zeig() { hud.querySelector('.herz').textContent = '❤️'.repeat(leben) + '🤍'.repeat(3 - leben); hud.querySelector('.mitte').textContent = `${n} sortiert`; }
    function neu() {
      if (zu) return; if (leben <= 0) return ende();
      const g = KL[Math.floor(Math.random() * KL.length)][0], pool = alle.filter((k) => MOL[k].k === g && k !== last); last = cur = pool[Math.floor(Math.random() * pool.length)];
      kiste.innerHTML = molSVG(MOL[cur], { w: 220, still: 1 }); kiste.className = 'kiste'; knoepfe.querySelectorAll('button').forEach((b) => { b.disabled = false; b.classList.remove('ok', 'bad'); });
      dauer = Math.max(3500, 10000 - n * 260); t0 = performance.now(); zeig(); raf = requestAnimationFrame(lauf);
    }
    function lauf(now) { const p = (now - t0) / dauer; kiste.style.left = `${p * 100}%`; if (p >= 1) return antwort(null); raf = requestAnimationFrame(lauf); }
    function antwort(k) {
      cancelAnimationFrame(raf); const m = MOL[cur], ok = k === m.k, bs = [...knoepfe.children]; bs.forEach((b) => (b.disabled = true)); bs.find((b) => b.dataset.k === m.k).classList.add('ok');
      if (ok) { n++; beep('ok'); fb.textContent = `✅ ${m.name}`; } else { leben--; beep('bad'); fehler.push(cur); if (k) bs.find((b) => b.dataset.k === k).classList.add('bad'); kiste.classList.add('faellt'); fb.textContent = `❌ ${m.name} ist ein ${KL.find((x) => x[0] === m.k)[1]}.`; }
      zeig(); setTimeout(neu, ok ? 450 : 1900);
    }
    function ende() {
      const rec = n > (ctx.S.prog.bandBest || 0); ctx.S.prog.bandBest = Math.max(n, ctx.S.prog.bandBest || 0); ctx.save(); const xp = Math.min(40, n * 2); ctx.addXP(xp); if (rec && n) confetti();
      root.innerHTML = '';
      root.append(h('div', { class: 'card center' }, h('h2', {}, rec ? '🏆 Neuer Rekord!' : 'Band gestoppt'), h('div', { class: 'bigscore' }, n), h('p', {}, `Moleküle sortiert · +${xp} XP`),
        h('div', { class: 'review' }, h('h4', {}, 'Noch einmal ansehen:'), h('div', { class: 'reihe' }, ...[...new Set(fehler)].map((id) => h('figure', { class: 'molfig', html: molSVG(MOL[id], { w: 200 }) + `<figcaption>${MOL[id].name}: ${KL.find((x) => x[0] === MOL[id].k)[1]}</figcaption>` })))),
        h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: play }, 'Nochmal'), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen'))));
    }
  }
}

export function viewTeam(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  const codeIn = h('input', { class: 'codein', maxlength: 4, placeholder: 'Code', autocapitalize: 'characters', 'aria-label': 'Team-Code' });
  root.append(h('div', { class: 'card' }, h('h2', {}, '🧑‍🔬 Labor-Team-Mission'),
    h('p', {}, 'Für 2 bis 4 Leute, die zusammensitzen oder telefonieren. Jede Person bekommt eine Rolle mit <b>eigenen Infos</b>, die die anderen nicht sehen. Nur wenn ihr redet und eure Infos zusammenlegt, löst ihr alle 5 Fälle!'.replace(/<\/?b>/g, '')),
    h('div', { class: 'rollen' }, ...ROLLEN.map((r) => h('div', { class: 'rolle' }, h('span', {}, r.icon), r.name))),
    h('div', { class: 'teamstart' },
      h('button', { class: 'btn primary', onclick: () => room(makeCode(), true) }, '➕ Team gründen'),
      h('div', { class: 'joinbox' }, codeIn, h('button', { class: 'btn', onclick: () => { const c = codeIn.value.trim().toUpperCase(); if (c.length === 4) room(c, false); else toast('Der Team-Code hat 4 Zeichen.', 'warn'); } }, 'Beitreten')))));
  function makeCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); }

  function room(code, host) {
    root.innerHTML = '';
    ctx.setStatus('team');
    let started = false, plan = null, ci = -1, answers = {}, score = 0, mine = 0, revealShown = false, closed = false;
    const box = h('div', { class: 'card team' });
    root.append(box);
    const joinedAt = Date.now();
    const L = channel(`zmk-team-${ctx.me.class_id}-${code}`, ctx.me.player_id, {
      track: () => ({ alias: ctx.me.alias, at: joinedAt, host }),
      presence: () => { if (!started) lobby(); else checkAll(); },
      msg: (m) => {
        if (m.t === 'start' && !started) { plan = m; started = true; nextCase(0); }
        if (m.t === 'ans' && started) { answers[`${m.c}-${m.r}`] = m; checkAll(); }
        if (m.t === 'next' && started && m.c > ci) nextCase(m.c);
        if (m.t === 'sync?' && host && started) L.send({ ...plan, t: 'start' });
      },
    });
    ctx.onLeave(() => { closed = true; L?.close(); ctx.setStatus('frei'); });
    L?.ready.then(() => { if (!host) L.send({ t: 'sync?' }); }).catch(() => { box.innerHTML = '<p>⚠️ Live-Verbindung fehlgeschlagen.</p>'; });
    const members = () => L.members().sort((a, b) => a.at - b.at);
    function lobby() {
      if (closed) return;
      const mem = members();
      box.innerHTML = '';
      box.append(h('h2', {}, `Team ${code}`), h('p', {}, host ? 'Sag deinem Team diesen Code:' : 'Warte, bis die Teamleitung startet.'),
        h('div', { class: 'bigcode' }, code),
        h('div', { class: 'lobbylist' }, ...mem.map((m) => h('div', { class: 'lobbyrow' }, h('span', { class: 'av' }, m.alias[0].toUpperCase()), h('b', {}, m.alias), m.host ? h('small', {}, 'Teamleitung') : ''))),
        host ? h('button', { class: 'btn primary xl', disabled: mem.length < 2 || mem.length > 4, onclick: start }, mem.length < 2 ? 'Mindestens 2 Personen' : mem.length > 4 ? 'Höchstens 4 Personen' : `Mission starten (${mem.length} Personen)`) : '');
    }
    function start() {
      const mem = members();
      const roles = {};
      const dist = { 2: [['en', 'ww'], ['geo', 'prog']], 3: [['en', 'prog'], ['geo'], ['ww']], 4: [['en'], ['geo'], ['ww'], ['prog']] }[mem.length];
      mem.forEach((m, k) => (roles[m.key] = dist[k]));
      plan = { t: 'start', roles, names: Object.fromEntries(mem.map((m) => [m.key, m.alias])), order: shuffle(FAELLE.map((_, k) => k)) };
      L.send(plan); started = true; nextCase(0);
    }
    const myRoles = () => plan.roles[ctx.me.player_id] || [];
    const owner = (r) => Object.keys(plan.roles).find((k) => plan.roles[k].includes(r));
    function nextCase(c) {
      ci = c; revealShown = false;
      if (ci >= FAELLE.length) return finale();
      const F = FAELLE[plan.order[ci]];
      box.innerHTML = '';
      box.append(h('div', { class: 'qnum' }, `Fall ${ci + 1} von ${FAELLE.length} · Teampunkte: ${score}`), h('h2', { html: rich(F.t) }), h('p', { class: 'lead', html: rich(F.intro) }));
      const my = h('div', { class: 'myroles' });
      box.append(my, h('div', { class: 'teamwait', 'aria-live': 'polite' }));
      myRoles().forEach((r) => my.append(roleCard(F, r)));
      checkAll();
    }
    function roleCard(F, r, adopted) {
      const R = ROLLEN.find((x) => x.id === r), D = F[r];
      const rnd = rng(plan.order[ci] * 31 + r.length * 7);
      const o = shuffle(D.o.map((_, k) => k), rnd);
      const done = answers[`${ci}-${r}`];
      const card = h('div', { class: 'rolecard' + (adopted ? ' adopted' : '') }, h('div', { class: 'rhead' }, h('span', {}, R.icon), h('b', {}, R.name), adopted ? h('small', {}, '(übernommen)') : ''),
        h('div', { class: 'clue', html: '🔒 Nur du siehst: ' + rich(D.clue) }), h('p', { class: 'q', html: rich(D.q) }));
      const opts = h('div', { class: 'opts' }, ...o.map((k) => h('button', { type: 'button', class: 'opt', html: rich(D.o[k]), disabled: !!done, onclick: () => {
        const ok = k === 0; if (ok) mine++;
        const m = { t: 'ans', c: ci, r, ok, by: ctx.me.alias, pick: D.o[k] };
        answers[`${ci}-${r}`] = m; L.send(m); beep('tick');
        opts.querySelectorAll('button').forEach((b) => (b.disabled = true));
        opts.append(h('p', { class: 'muted' }, '📨 Antwort ans Team geschickt. Auflösung, wenn alle geantwortet haben.'));
        checkAll();
      } })));
      card.append(opts);
      return card;
    }
    function checkAll() {
      if (!started || ci < 0 || ci >= FAELLE.length || closed) return;
      const F = FAELLE[plan.order[ci]];
      const open = ROLLEN.filter((r) => !answers[`${ci}-${r.id}`]);
      const wait = box.querySelector('.teamwait');
      if (!wait) return;
      if (open.length) {
        const present = new Set(L.members().map((m) => m.key));
        wait.innerHTML = '';
        wait.append(h('p', {}, '⏳ Noch offen: ', ...open.map((r) => h('span', { class: 'pill' }, `${r.icon} ${plan.names[owner(r.id)] || '?'}`))));
        open.filter((r) => !present.has(owner(r.id)) && !myRoles().includes(r.id) && !box.querySelector(`.adopt-${r.id}`)).forEach((r) => {
          wait.append(h('button', { class: `btn sm adopt-${r.id}`, onclick: (e) => { e.currentTarget.remove(); box.querySelector('.myroles').append(roleCard(F, r.id, true)); } }, `${r.icon} ${r.name} übernehmen (Person ist weg)`));
        });
        return;
      }
      if (revealShown) return;
      revealShown = true;
      const pts = ROLLEN.filter((r) => answers[`${ci}-${r.id}`].ok).length;
      score += pts;
      beep(pts === 4 ? 'win' : 'ok');
      box.querySelector('.myroles').remove();
      wait.innerHTML = '';
      wait.append(h('div', { class: 'reveal' }, h('h3', {}, pts === 4 ? '🌟 Alles gelöst!' : `${pts} von 4 richtig`),
        ...ROLLEN.map((r) => { const a = answers[`${ci}-${r.id}`], D = F[r.id]; return h('div', { class: 'revrow ' + (a.ok ? 'ok' : 'bad') }, h('span', {}, r.icon), h('div', { html: `${rich(D.q)}<br>${a.ok ? '✅' : '❌'} ${esc(a.by)}: ${rich(a.pick)}${a.ok ? '' : `<br>Richtig: <b>${rich(D.o[0])}</b>`}` })); }),
        host ? h('button', { class: 'btn primary', onclick: () => { L.send({ t: 'next', c: ci + 1 }); nextCase(ci + 1); } }, ci + 1 < FAELLE.length ? 'Nächster Fall ➜' : 'Zum Ergebnis') : h('p', { class: 'muted' }, 'Die Teamleitung klickt weiter.')));
    }
    function finale() {
      const max = FAELLE.length * 4, xp = score * 3 + mine * 4;
      ctx.addXP(xp, 'team');
      if (score >= max * .75) { confetti(); beep('win'); }
      box.innerHTML = '';
      box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, score >= max * .75 ? '🏆' : '🧪'), h('h2', {}, 'Mission beendet!'),
        h('p', {}, `Euer Team hat ${score} von ${max} Aufgaben gelöst (${de((score / max) * 100)} %). Du bekommst +${xp} XP.`),
        h('button', { class: 'btn primary', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen')));
    }
  }
}

// =====================================================================
//  EXITTICKET (Schülerseite, letztes Spiel der Stunde). Die Lehrkraft steuert über lehrer.html.
//  Intern heißt der Modus weiter „boss“, weil die Datenbank ihn unter diesem Namen zählt.
// =====================================================================
export function viewBoss(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  ctx.setStatus('boss');
  let st = null, myAns = {}, xpSum = 0, deadline = 0, tick;
  const box = h('div', { class: 'card boss' }, h('div', { class: 'center' }, h('div', { class: 'bossart wartet', html: tuerSVG(0) }), h('h2', {}, '🚪 Exitticket'), h('p', {}, 'Tertius hält die Tür zu. Nur richtige Antworten drücken sie auf. Warte, bis deine Lehrkraft startet …')));
  root.append(box);
  const L = channel(`zmk-boss-${ctx.me.class_id}`, ctx.me.player_id, {
    track: () => ({ alias: ctx.me.alias, role: 'player' }),
    msg: (m) => { if (m.t === 'state') { st = m; draw(); } },
  });
  L?.ready.then(() => L.send({ t: 'hello', pid: ctx.me.player_id })).catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
  ctx.onLeave(() => { clearInterval(tick); L?.close(); ctx.setStatus('frei'); });
  function hp() { return h('div', { class: 'hp' }, h('div', { class: 'hpbar' }, h('i', { style: `width:${Math.max(0, (st.hp / st.hpMax) * 100)}%` })), h('small', {}, `Tertius hält die Tür: ${Math.max(0, Math.round(st.hp))} / ${st.hpMax} Kraft`)); }
  function draw() {
    clearInterval(tick);
    box.innerHTML = '';
    if (st.phase === 'lobby') { box.append(h('div', { class: 'center' }, h('div', { class: 'bossart wartet', html: tuerSVG(0) }), h('h2', {}, 'Du bist dabei!'), h('p', {}, 'Gleich geht es los. Schau nach vorn an die Tafel.'))); return; }
    if (st.phase === 'q') {
      deadline = Date.now() + st.left;
      const done = myAns[st.i] != null;
      const t = h('div', { class: 'qnum' });
      box.append(hp(), t, h('div', { class: 'qtext', html: st.q }));
      const opts = h('div', { class: 'qopts big' }, ...st.o.map((o, k) => h('button', { type: 'button', class: `qopt c${k}` + (myAns[st.i] === k ? ' sel' : ''), disabled: done, html: `<span class="sym">${SYM[k]}</span> ${o}`, onclick: () => {
        myAns[st.i] = k; L.send({ t: 'ans', pid: ctx.me.player_id, i: st.i, c: k, ms: Math.max(0, deadline - Date.now()) }); beep('tick'); draw();
      } })));
      box.append(opts);
      if (done) box.append(h('p', { class: 'center muted' }, '📨 Antwort abgegeben! Warte auf die Auflösung …'));
      const upd = () => { const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); t.textContent = `Frage ${st.i + 1} / ${st.n} · ⏱️ ${s} s`; };
      upd(); tick = setInterval(upd, 250);
      return;
    }
    if (st.phase === 'reveal') {
      const mine = myAns[st.i], ok = mine === st.a;
      if (st.i !== draw.lastRev) { draw.lastRev = st.i; if (ok) { xpSum += 8; beep('ok'); } else beep('bad'); }
      box.append(hp(), h('div', { class: 'center' }, h('div', { class: 'bigicon' }, mine == null ? '⏰' : ok ? '💪' : '🚪'),
        h('h2', {}, mine == null ? 'Keine Antwort' : ok ? 'Die Tür bewegt sich!' : 'Tertius hält dagegen!'),
        h('p', { html: `Richtig war: <b>${st.o[st.a]}</b>` }), st.ex ? h('p', { class: 'muted', html: st.ex }) : ''));
      return;
    }
    if (st.phase === 'knapp') { box.append(hp(), h('div', { class: 'center' }, h('div', { class: 'bossart', html: tuerSVG(1 - st.hp / st.hpMax) }), h('h2', {}, 'Fast offen!'), h('p', {}, 'Tertius hält noch dagegen. Schau nach vorn, ob es Extrafragen gibt.'))); return; }
    if (st.phase === 'end') {
      if (!draw.ended) { draw.ended = true; const bonus = st.win ? 20 : 5; xpSum += bonus; ctx.addXP(xpSum, 'boss'); if (st.win) { confetti(); beep('win'); } }
      box.append(h('div', { class: 'center' }, h('div', { class: 'bossart', html: tuerSVG(1 - st.hp / (st.hpMax || 1), st.win) }), h('h2', {}, st.win ? 'Die Tür ist offen!' : 'Tertius gibt die Tür frei …'), h('p', {}, `Du bekommst +${xpSum} XP. Bis zum nächsten Mal!`), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen')));
    }
  }
}
