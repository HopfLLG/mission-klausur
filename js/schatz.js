// Schatzsuche nach dem Muster „Chasse au trésor“ aus dem Vokabelduell:
// richtige Antwort -> eine von drei Truhen -> Gold, ×2, ×3, Verlust, leer, klauen oder tauschen.
// Ein Gerät ist die Spielleitung (Lehrerseite oder wer den Raum gründet) und führt das Goldkonto.
// Spieler:innen reden über einen eigenen Kanal mit ihr; sie schickt alle 2 s einen Gesamtstand.
// So bleiben es auch bei 30 Leuten wenige Live-Nachrichten, und es ist kein neues SQL nötig.
import { h, esc, shuffle, beep, confetti, toast, de } from './util.js';
import { makeQuestions } from './games.js';
import { channel } from './online.js';

const SYM = ['▲', '◆', '●', '■'];
const TAKT = 2000, MAX_RAUM = 8, MAX_KURS = 40;
export const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const kanal = (cls, code) => `zmk-schatz-${cls}-${code}`;
export const KURS = 'KURS';

// Wahrscheinlichkeiten wie im Vokabelduell
const BETRAG = [10, 15, 20, 25, 30, 40, 50, 75, 100];
const gewinn = () => ({ k: 'gain', amt: BETRAG[Math.floor(Math.random() * BETRAG.length)] });
export function ziehe() {
  const r = Math.random() * 100;
  if (r < 44) return gewinn();
  if (r < 54) return { k: 'double' };
  if (r < 58) return { k: 'triple' };
  if (r < 66) return { k: 'lose', pct: 25 };
  if (r < 70) return { k: 'lose', pct: 50 };
  if (r < 81) return { k: 'nothing' };
  if (r < 90) return { k: 'steal', pct: 10 };
  if (r < 95) return { k: 'steal', pct: 25 };
  return { k: 'swap' };
}
const INFO = {
  gain: (c) => ['💰', `+${c.amt}`, `${c.amt} Gold gefunden!`, 'gut'],
  double: () => ['✨', '×2', 'Dein Gold wird verdoppelt!', 'gut'],
  triple: () => ['🌟', '×3', 'Dein Gold wird verdreifacht!', 'gut'],
  lose: (c) => ['💸', `−${c.pct} %`, `Oh nein! Du verlierst ${c.pct} % deines Goldes.`, 'schlecht'],
  nothing: () => ['🕸️', 'leer', 'Leer. Diesmal passiert nichts.', 'neutral'],
  steal: (c) => ['🦊', `${c.pct} %`, `Du darfst jemandem ${c.pct} % Gold klauen!`, 'gold'],
  swap: () => ['🔄', 'Tausch', 'Du darfst dein Gold mit jemandem tauschen!', 'gold'],
};
const solo = (k, g) => (k === 'double' ? g * 2 : k === 'triple' ? g * 3 : g);
const TRUHE = `<svg class="truhe-svg" viewBox="0 0 100 86" aria-hidden="true"><g><rect x="10" y="38" width="80" height="44" rx="7" fill="#9c5f22"/><rect x="10" y="38" width="80" height="7" fill="#7d4a18"/><rect x="22" y="38" width="9" height="44" fill="#d9b86c"/><rect x="69" y="38" width="9" height="44" fill="#d9b86c"/></g><g class="deckel"><path d="M10 40 V30 Q10 10 50 10 Q90 10 90 30 V40 Z" fill="#b5762f"/><path d="M22 40 V15.5 Q26 13 31 12 V40 Z" fill="#e3c57c"/><path d="M69 12 Q74 13 78 15.5 V40 H69 Z" fill="#e3c57c"/></g><rect class="schloss" x="43" y="33" width="14" height="17" rx="3.5" fill="#f1dc9b" stroke="#a8843c" stroke-width="2"/></svg>`;

export const ereignis = (e) => ({
  steal: `🦊 ${e.a} klaut ${e.b} ${de(e.amt)} Gold`, swap: `🔄 ${e.a} tauscht mit ${e.b}`, double: `✨ ${e.a}: Gold ×2 (+${de(e.amt)})`,
  triple: `🌟 ${e.a}: Gold ×3 (+${de(e.amt)})`, lose: `💸 ${e.a} verliert ${de(e.amt)} Gold`,
}[e.k] || '');
export const sortiert = (p) => [...p].sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1]));
// gleicher Goldstand = gleicher Platz
export const platz = (p, gold) => 1 + p.filter((x) => x[2] > gold).length;

// ---------------------------------------------------------------------
//  Spielleitung: Goldkonto, Uhr, Ereignisse (unabhängig vom Netz)
// ---------------------------------------------------------------------
export function leitung({ rund = () => {}, max = MAX_RAUM } = {}) {
  const P = new Map();
  const H = { phase: 'lobby', rd: Date.now(), min: 5, ende: 0, ev: [], evn: 0, P };
  const stand = () => ({ t: 'stand', phase: H.phase, rd: H.rd, min: H.min, left: H.phase === 'lauf' ? Math.max(0, H.ende - Date.now()) : 0, p: [...P].map(([k, p]) => [k, p.alias, p.gold, p.n]), ev: H.ev.slice(-6) });
  H.stand = stand;
  H.rein = (pid, alias) => { if (P.has(pid)) return true; if (P.size >= max || H.phase === 'ende') return false; P.set(pid, { alias: String(alias).slice(0, 24), gold: 0, n: 0, res: {} }); rund(stand()); return true; };
  H.raus = (pid) => { if (H.phase === 'lobby' && P.delete(pid)) rund(stand()); };
  const merke = (k, a, b, amt) => { H.ev.push({ i: ++H.evn, k, a: a.alias, b: b?.alias, bp: b ? [...P].find(([, x]) => x === b)[0] : undefined, amt }); H.ev = H.ev.slice(-30); };
  function buche(p, op) {
    const g0 = p.gold, t = op.b && P.get(op.b);
    if (op.k === 'gain') p.gold += Math.min(100, Math.max(0, op.amt | 0));
    if (op.k === 'double' || op.k === 'triple') p.gold = solo(op.k, g0);
    if (op.k === 'lose') p.gold -= Math.floor((g0 * op.pct) / 100);
    if (op.k === 'steal' && t && t !== p) { const a = Math.floor((t.gold * op.pct) / 100); t.gold -= a; p.gold += a; if (a) merke('steal', p, t, a); return a; }
    if (op.k === 'swap' && t && t !== p) { p.gold = t.gold; t.gold = g0; merke('swap', p, t, p.gold - g0); return p.gold - g0; }
    const d = p.gold - g0; if (d && op.k !== 'gain') merke(op.k, p, null, Math.abs(d));
    return d;
  }
  // Nachricht eines Spielers; Rückgabe = Antwort nur an diese Person
  H.post = (pid, m) => {
    if (m.t === 'hallo') { if (!H.rein(pid, m.alias)) return { t: 'voll' }; const p = P.get(pid); return { t: 'du', rd: H.rd, gold: p.gold, n: p.n, stand: stand() }; }
    const p = P.get(pid); if (!p || m.t !== 'ops' || m.rd !== H.rd) return null;
    // doppelt geschickte Vorgänge zählen nur einmal
    for (const op of m.ops) if (op.n > p.n && H.phase === 'lauf') { p.res[op.n] = buche(p, op); p.n = op.n; }
    return { t: 'ok', rd: H.rd, n: p.n, gold: p.gold, res: Object.fromEntries(m.ops.map((o) => [o.n, p.res[o.n] ?? 0])) };
  };
  H.start = (min) => { H.min = min; H.ende = Date.now() + min * 60000; H.phase = 'lauf'; rund(stand()); };
  H.stopp = () => { if (H.phase !== 'lauf') return; H.ende = Math.min(H.ende, Date.now()); };
  H.neu = () => { H.phase = 'lobby'; H.rd = Date.now(); H.ev = []; for (const p of P.values()) Object.assign(p, { gold: 0, n: 0, res: {} }); rund(stand()); };
  // 1,5 s Nachlauf, damit die letzte Truhe noch ankommt
  let bis = 0;
  const iv = setInterval(() => { if (H.phase === 'lauf' && Date.now() > H.ende + 1500) { H.phase = 'ende'; rund(stand()); } if (Date.now() - bis >= TAKT) { bis = Date.now(); rund(stand()); } }, 250);
  H.zu = () => clearInterval(iv);
  H.bots = (namen) => { namen.forEach((n, i) => H.rein('bot' + i, n)); namen.forEach((_, i) => { const p = P.get('bot' + i); const los = () => { p.to = setTimeout(() => { if (H.phase === 'lauf' && Math.random() < .7) zug(p, 'bot' + i); los(); }, 7000 + Math.random() * 6000); }; los(); }); const z = H.zu; H.zu = () => { z(); P.forEach((p) => clearTimeout(p.to)); }; };
  function zug(p, pid) {
    const c = p.gold ? ziehe() : gewinn(), andere = [...P].filter(([k, x]) => k !== pid && x.gold > 0);
    if (c.k === 'steal' || c.k === 'swap') { if (!andere.length) return; c.b = andere[Math.floor(Math.random() * andere.length)][0]; if (c.k === 'swap' && P.get(c.b).gold < p.gold) return; }
    buche(p, c);
  }
  return H;
}

// Spielleitung ans Netz hängen. lokal = Empfänger für die eigene Person (wenn sie mitspielt)
export function leitungOnline({ name, key, track, max, lokal, aendert = () => {} }) {
  const priv = new Map(); let L, zu = false;
  const H = leitung({ max, rund: (s) => { if (L?.bereit) L.send(s); lokal?.(s); aendert(s); } });
  L = channel(name, key, { track: () => track, presence: () => {
    if (zu || !L) return;
    const da = L.members().filter((m) => m.role === 'player' && m.key !== key), ids = new Set(da.map((m) => m.key));
    for (const m of da) if (!priv.has(m.key)) { const c = channel(`${name}-${m.key}`, 'leitung', { msg: (x) => { if (x.v !== 'p') return; const a = H.post(m.key, x); if (a) c.send({ ...a, v: 'l' }); } }); priv.set(m.key, c); c?.ready.catch(() => { priv.delete(m.key); }); }
    for (const [k, c] of priv) if (!ids.has(k)) { c?.close(); priv.delete(k); H.raus(k); }
  } });
  H.ready = L ? L.ready.then(() => { L.bereit = true; L.send(H.stand()); }) : Promise.reject(new Error('offline'));
  const z = H.zu; H.zu = () => { if (zu) return; zu = true; z(); try { if (L?.bereit) L.send({ t: 'schluss' }); } catch { /* egal */ } priv.forEach((c) => c?.close()); setTimeout(() => L?.close(), 150); };
  return H;
}

// ---------------------------------------------------------------------
//  Auswahl: Kurs, eigener Raum, allein
// ---------------------------------------------------------------------
export function viewSchatz(root, ctx) {
  const on = ctx.online();
  const codeIn = h('input', { class: 'codein', maxlength: 4, placeholder: 'Code', autocapitalize: 'characters', 'aria-label': 'Raum-Code' });
  root.append(h('div', { class: 'card' }, h('h2', {}, '💰 Schatzsuche'),
    h('p', {}, 'Antworte richtig und öffne eine von drei Truhen. Darin steckt Gold, ×2, ×3, ein Verlust oder gar nichts. Mit Glück darfst du Gold klauen oder tauschen. Wer am Ende das meiste Gold hat, gewinnt.'),
    h('p', { class: 'muted' }, 'Falsche Antworten kosten kein Gold. Die richtige Lösung wird immer gezeigt.'),
    h('div', { class: 'wege' },
      h('div', { class: 'weg' }, h('b', {}, '🎓 Mit dem Kurs'), h('p', {}, 'Deine Lehrkraft startet das Spiel am Beamer.'), h('button', { class: 'btn primary', disabled: !on, onclick: () => gast(KURS) }, 'Mitmachen')),
      h('div', { class: 'weg' }, h('b', {}, '👥 Mit Freund:innen'), h('p', {}, `2 bis ${MAX_RAUM} Personen, auch von zu Hause.`), h('button', { class: 'btn primary', disabled: !on, onclick: gruende }, 'Raum gründen'),
        h('div', { class: 'joinbox' }, codeIn, h('button', { class: 'btn', disabled: !on, onclick: () => { const c = codeIn.value.trim().toUpperCase(); if (/^[A-Z0-9]{4}$/.test(c) && c !== KURS) gast(c); else toast('Der Raum-Code hat 4 Zeichen.', 'warn'); } }, 'Beitreten'))),
      h('div', { class: 'weg' }, h('b', {}, '🤖 Allein üben'), h('p', {}, '3 Minuten gegen drei Bots, auch ohne Anmeldung.'), h('button', { class: 'btn primary', onclick: allein }, 'Losspielen'))),
    on ? '' : h('p', { class: 'note' }, 'Für das Spiel mit anderen brauchst du eine Anmeldung mit Kurscode.')));

  const ichId = on ? ctx.me.player_id : 'ich', alias = ctx.me?.alias || 'Du';
  function allein() {
    let sp; const H = leitung({ rund: (s) => sp?.(s), max: 4 });
    sp = spiel({ modus: 'solo', an: (m) => { const a = H.post(ichId, m); if (a) queueMicrotask(() => sp(a)); }, H });
    H.rein(ichId, alias); H.bots(['🤖 Bunsen', '🤖 Liebig', '🤖 Fehling']); H.start(3);
    ctx.onLeave(() => H.zu());
  }
  function gruende() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join('');
    let sp; const H = leitungOnline({ name: kanal(ctx.me.class_id, code), key: ichId, track: { role: 'player', chef: true, alias }, max: MAX_RAUM, lokal: (s) => sp?.(s) });
    sp = spiel({ modus: 'raum', code, H, an: (m) => { const a = H.post(ichId, m); if (a) queueMicrotask(() => sp(a)); } });
    H.ready.catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
    H.rein(ichId, alias); sp(H.stand());
    ctx.setStatus('schatz'); ctx.onLeave(() => { H.zu(); ctx.setStatus('frei'); });
  }
  function gast(code) {
    const name = kanal(ctx.me.class_id, code); let sp, dabei = false, bereit = false, zu = false;
    const priv = channel(`${name}-${ichId}`, ichId, { msg: (m) => { if (m.v !== 'l') return; if (m.t === 'du') dabei = true; sp(m); if (m.t === 'du') sp(m.stand); } });
    const L = channel(name, ichId, { track: () => ({ role: 'player', alias }), msg: (m) => { if (m.t === 'stand' && !m.p.some((x) => x[0] === ichId)) { dabei = false; hallo(); } sp(m); } });
    sp = spiel({ modus: code === KURS ? 'kurs' : 'raum', code, an: (m) => { if (bereit) priv.send({ ...m, v: 'p' }); } });
    const hallo = () => { if (bereit && !dabei && !zu) priv.send({ t: 'hallo', alias, v: 'p' }); };
    const iv = setInterval(hallo, 2500);
    Promise.all([priv?.ready, L?.ready]).then(() => { bereit = true; hallo(); }).catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
    ctx.setStatus('schatz'); ctx.onLeave(() => { zu = true; clearInterval(iv); priv?.close(); L?.close(); ctx.setStatus('frei'); });
  }

  // -------------------------------------------------------------------
  //  Oberfläche einer spielenden Person. Rückgabe: Empfänger für Nachrichten
  // -------------------------------------------------------------------
  function spiel({ modus, code, an, H }) {
    let rd = null, phase = null, gold = 0, n = 0, offen = [], ende = 0, liste = [], Q = [], qi = 0, richtig = 0, falsch = [], gesehen = 0, evGesehen = null, stufe = '', lobbySig = '', gewertet = false, zeitAus = false, letzter = Date.now(), tot = false, min = 5;
    const warte = {}; const timer = new Set();
    const spaeter = (f, ms) => { const t = setTimeout(() => { timer.delete(t); if (!tot) f(); }, ms); timer.add(t); };
    root.innerHTML = '';
    const box = h('div', { class: 'card schatz' }); root.append(box);
    let uhr, goldEl, platzEl, top, feed, buehne;
    const iv = setInterval(takt, 250);
    ctx.onLeave(() => { tot = true; clearInterval(iv); timer.forEach(clearTimeout); });
    if (modus !== 'solo' && !H) wartebild(code === KURS ? 'Warte, bis deine Lehrkraft die Schatzsuche öffnet …' : `Suche Raum ${code} …`);

    function wartebild(t) { box.innerHTML = ''; box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon wob' }, '💰'), h('h2', {}, 'Schatzsuche'), h('p', {}, t), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zurück'))); }
    function empfang(m) {
      if (tot) return;
      if (m.t === 'voll') { wartebild('Der Raum ist voll oder die Runde ist schon vorbei.'); return; }
      if (m.t === 'schluss') { if (phase === 'lauf') abschluss(true); else if (phase !== 'ende') { phase = null; wartebild('Die Spielleitung hat den Raum geschlossen.'); } return; }
      if (m.t === 'du') { if (m.rd !== rd) reset(m.rd); gold = m.gold; n = Math.max(n, m.n); return; }
      if (m.t === 'ok') {
        if (m.rd !== rd) return;
        offen = offen.filter((o) => o.n > m.n);
        for (const [k, v] of Object.entries(m.res)) if (warte[k]) { const f = warte[k]; delete warte[k]; f(v); }
        if (!offen.length) setzeGold(m.gold);
        return;
      }
      if (m.t !== 'stand') return;
      letzter = Date.now();
      if (m.rd !== rd) reset(m.rd);
      liste = m.p; min = m.min;
      const ich = liste.find((x) => x[0] === ichId);
      if (ich && !offen.length && ich[3] >= n) setzeGold(ich[2]);
      if (m.phase === 'lauf') { const e = Date.now() + m.left; if (!ende || Math.abs(e - ende) > 700) ende = e; }
      if (!ich && phase !== 'lauf') return; // noch nicht aufgenommen: Wartebild bleibt stehen
      if (m.phase === 'lobby') { phase = 'lobby'; lobby(); return; }
      if (m.phase === 'lauf') { if (phase !== 'lauf') los(); if (phase === 'lauf') { meldungen(m.ev); zeigeListe(); } return; }
      if (m.phase === 'ende' && phase === 'lauf') abschluss(false);
    }
    function reset(r) { timer.forEach(clearTimeout); timer.clear(); rd = r; gold = 0; n = 0; offen = []; ende = 0; richtig = 0; falsch = []; qi = 0; gewertet = false; zeitAus = false; evGesehen = null; lobbySig = ''; phase = null; for (const k in warte) delete warte[k]; Q = makeQuestions(80, Math.floor(Math.random() * 2 ** 31)); }
    function lobby() {
      const sig = liste.map((x) => x[1]).join('|'); if (sig === lobbySig) return; lobbySig = sig;
      const wahl = h('select', { 'aria-label': 'Dauer' }, ...[3, 5, 8].map((x) => h('option', { value: x, selected: x === 5 }, `${x} Minuten`)));
      box.innerHTML = '';
      box.append(h('h2', {}, code === KURS ? '💰 Schatzsuche mit dem Kurs' : '💰 Schatzsuche'));
      if (code !== KURS) box.append(h('p', {}, H ? 'Sag deinen Mitspieler:innen diesen Code:' : 'Warte, bis die Spielleitung startet.'), h('div', { class: 'bigcode' }, code));
      else box.append(h('p', { class: 'big' }, 'Du bist dabei! Gleich geht es los.'));
      box.append(h('p', { class: 'muted' }, `${liste.length} dabei`), h('div', { class: 'names' }, ...liste.map((x) => h('span', { class: 'pill' }, x[1]))));
      if (H) box.append(h('div', { class: 'inline' }, h('label', {}, 'Dauer', wahl), h('button', { class: 'btn primary xl', disabled: liste.length < 2, onclick: () => H.start(+wahl.value) }, liste.length < 2 ? 'Mindestens 2 Personen' : `Schatzsuche starten (${liste.length})`)), h('p', { class: 'note' }, 'Lass diese Seite offen: Dein Gerät leitet das Spiel.'));
    }
    function los() {
      phase = 'lauf'; box.innerHTML = '';
      uhr = h('b', {}); goldEl = h('b', {}, de(gold)); platzEl = h('b', {}, '–');
      top = h('ol', { class: 'goldliste' }); feed = h('p', { class: 'goldfeed', 'aria-live': 'polite' }); buehne = h('div', { class: 'goldbuehne' });
      box.append(h('div', { class: 'goldkopf' }, h('div', {}, h('small', {}, 'Zeit'), uhr), h('div', { class: 'mein' }, h('small', {}, 'Dein Gold'), goldEl), h('div', {}, h('small', {}, 'Platz'), platzEl)), top, feed, buehne);
      beep('tick'); frage(); zeigeListe(); takt();
    }
    function takt() {
      if (phase !== 'lauf') return;
      const left = ende - Date.now(); uhr.textContent = mmss(left); uhr.parentNode.classList.toggle('eng', left < 20000);
      if (left <= 0 && !zeitAus) { zeitAus = true; stufe = 'aus'; buehne.innerHTML = '<p class="center big">⏱️ Zeit um! Das Gold wird gezählt …</p>'; }
      if (offen.length && Date.now() - gesehen > 2500) schick();
      if (Date.now() - letzter > 15000) abschluss(true);
    }
    function schick() { gesehen = Date.now(); an({ t: 'ops', rd, ops: offen }); }
    function op(o) { o.n = ++n; offen.push(o); schick(); return o.n; }
    function setzeGold(g) { if (g === gold) return; const auf = g > gold; gold = g; if (goldEl) { goldEl.textContent = de(g); goldEl.className = ''; void goldEl.offsetWidth; goldEl.className = auf ? 'auf' : 'ab'; } const ich = liste.find((x) => x[0] === ichId); if (ich) ich[2] = g; if (phase === 'lauf') zeigeListe(); }
    function zeigeListe() {
      const s = sortiert(liste), i = s.findIndex((x) => x[0] === ichId); platzEl.textContent = i < 0 ? '–' : `${platz(liste, gold)}/${s.length}`;
      const z = i > 3 ? [...s.slice(0, 3), s[i]] : s.slice(0, 4); top.innerHTML = '';
      top.append(...z.map((x) => h('li', { class: x[0] === ichId ? 'me' : '' }, h('span', {}, x[2] > 0 && platz(liste, x[2]) === 1 ? '👑' : platz(liste, x[2])), h('b', {}, x[1]), h('i', {}, de(x[2])))));
    }
    function meldungen(ev) {
      const neu = ev.filter((e) => e.i > (evGesehen ?? 0)); if (evGesehen === null) { evGesehen = ev.at(-1)?.i || 0; return; }
      if (!neu.length) return; evGesehen = neu.at(-1).i; feed.textContent = ereignis(neu.at(-1));
      neu.filter((e) => e.bp === ichId).forEach((e) => { toast(e.k === 'steal' ? `🦊 ${esc(e.a)} klaut dir ${de(e.amt)} Gold!` : `🔄 ${esc(e.a)} hat mit dir getauscht!`, 'warn'); beep('bad'); });
    }
    function frage() {
      if (zeitAus || phase !== 'lauf') return;
      stufe = 'frage'; const q = Q[qi++ % Q.length]; buehne.innerHTML = '';
      const opts = h('div', { class: 'qopts' }, ...q.o.map((o, k) => h('button', { type: 'button', class: `qopt c${k}`, html: `<span class="sym">${SYM[k]}</span><span>${o}</span>`, onclick: (e) => {
        if (stufe !== 'frage') return; stufe = 'pause';
        [...opts.children].forEach((b) => (b.disabled = true)); opts.children[q.a].classList.add('ok');
        if (k === q.a) { richtig++; beep('ok'); spaeter(truhen, 450); return; }
        e.currentTarget.classList.add('bad'); beep('bad'); if (!falsch.includes(q)) falsch.push(q);
        buehne.append(h('p', { class: 'goldmsg neutral', html: `Richtig ist: <b>${q.o[q.a]}</b>` }), h('button', { class: 'btn primary', onclick: frage }, 'Nächste Frage ➜'));
      } })));
      buehne.append(h('div', { class: 'qnum' }, `Frage ${qi}`), h('div', { class: 'qtext', html: q.q }), opts);
    }
    function andere() { return liste.filter((x) => x[0] !== ichId); }
    function truhen() {
      if (zeitAus || phase !== 'lauf') return;
      stufe = 'truhe'; buehne.innerHTML = '';
      const msg = h('p', { class: 'goldmsg', 'aria-live': 'polite' }), tit = h('h3', { class: 'center' }, 'Richtig! Wähle eine Truhe:');
      const reihe = h('div', { class: 'truhen' }, ...[0, 1, 2].map((i) => h('button', { type: 'button', class: 'truhe', 'aria-label': `Truhe ${i + 1}`, html: `<span class="inhalt"></span>${TRUHE}`, onclick: () => oeffne(i) })));
      buehne.append(tit, reihe, msg);
      function oeffne(i) {
        if (stufe !== 'truhe' || zeitAus) return; stufe = 'pause';
        let c = gold > 0 ? ziehe() : gewinn(); // ohne Gold wären ×2 oder Tausch sinnlos
        if ((c.k === 'steal' || c.k === 'swap') && !andere().some((x) => x[2] > 0)) c = gewinn();
        [...reihe.children].forEach((el, k) => { const x = INFO[(k === i ? c : (c['x' + k] = ziehe())).k](k === i ? c : c['x' + k]); el.disabled = true; el.classList.add('offen', k === i ? 'meine' : 'fremd', x[3]); el.querySelector('.inhalt').innerHTML = `<i>${x[0]}</i><b>${x[1]}</b>`; });
        const inf = INFO[c.k](c); tit.textContent = 'Das war in den Truhen:'; msg.textContent = inf[2]; msg.className = 'goldmsg ' + inf[3];
        beep(inf[3] === 'gut' ? 'win' : inf[3] === 'schlecht' ? 'bad' : 'tick');
        if (c.k === 'steal' || c.k === 'swap') return spaeter(() => ziele(c), 1400);
        const alt = gold; let neu = alt;
        if (c.k === 'gain') neu = alt + c.amt; else if (c.k === 'lose') neu = alt - Math.floor((alt * c.pct) / 100); else neu = solo(c.k, alt);
        if (c.k !== 'nothing') { setzeGold(neu); op(c.k === 'gain' ? { k: 'gain', amt: c.amt } : c.k === 'lose' ? { k: 'lose', pct: c.pct } : { k: c.k }); }
        if (c.k === 'triple') confetti(60);
        spaeter(frage, 1700);
      }
    }
    function ziele(c) {
      if (zeitAus || phase !== 'lauf') return;
      stufe = 'ziel'; buehne.innerHTML = ''; const klau = c.k === 'steal', msg = h('p', { class: 'goldmsg', 'aria-live': 'polite' });
      const l = h('div', { class: 'zielliste' }, ...sortiert(andere()).map((x) => h('button', { type: 'button', class: 'zielp', onclick: () => {
        if (stufe !== 'ziel') return; stufe = 'pause'; [...l.children].forEach((b) => (b.disabled = true));
        const nr = op(klau ? { k: 'steal', pct: c.pct, b: x[0] } : { k: 'swap', b: x[0] }); let fertig = false;
        const weiter = () => { if (!fertig) { fertig = true; spaeter(frage, 1500); } };
        warte[nr] = (amt) => { msg.className = 'goldmsg ' + (amt >= 0 ? 'gut' : 'schlecht'); msg.textContent = klau ? (amt ? `+${de(amt)} Gold von ${x[1]}!` : `${x[1]} hatte kein Gold.`) : `Getauscht mit ${x[1]}!`; beep(amt >= 0 ? 'ok' : 'bad'); weiter(); };
        spaeter(() => { if (!fertig) { msg.textContent = 'Die Verbindung hakt. Weiter geht’s!'; weiter(); } }, 7000);
      } }, h('b', {}, x[1]), h('span', {}, `${de(x[2])} 💰`), h('small', { class: klau || x[2] > gold ? 'plus' : 'minus' }, klau ? `+${de(Math.floor((x[2] * c.pct) / 100))}` : x[2] > gold ? '▲' : '▼'))));
      buehne.append(h('h3', { class: 'center' }, klau ? `🦊 Wem klaust du ${c.pct} %?` : '🔄 Mit wem tauschst du?'), h('p', { class: 'center muted' }, klau ? 'Tippe eine Person an.' : `Du hast ${de(gold)} Gold. Danach hast du das Gold der anderen Person.`), l, msg);
    }
    function abschluss(abbruch) {
      phase = 'ende'; const ich = liste.find((x) => x[0] === ichId); if (ich) gold = ich[2];
      const s = sortiert(liste), pl = platz(liste, gold), hinter = liste.filter((x) => x[2] < gold).length;
      // XP vor allem für richtige Antworten, damit Glück die Rangliste nicht bestimmt
      const xp = Math.min(45, richtig * 3) + (modus === 'solo' ? 0 : Math.min(35, hinter * 5));
      if (!gewertet) { gewertet = true; ctx.addXP(xp); if (pl === 1 && gold > 0) { confetti(); beep('win'); } }
      box.innerHTML = '';
      box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, !gold ? '💰' : pl === 1 ? '🏆' : pl <= 3 ? '🥳' : '💰'), h('h2', {}, abbruch ? 'Die Runde wurde beendet' : !gold ? 'Diesmal kein Gold' : pl === 1 ? 'Du hast den größten Schatz!' : `Platz ${pl} von ${s.length}`),
        h('p', {}, `${de(gold)} Gold · ${richtig} ${richtig === 1 ? 'richtige Antwort' : 'richtige Antworten'} · +${xp} XP`)),
      h('ol', { class: 'goldliste lang' }, ...s.slice(0, 10).map((x) => h('li', { class: x[0] === ichId ? 'me' : '' }, h('span', {}, (x[2] > 0 && ['🥇', '🥈', '🥉'][platz(liste, x[2]) - 1]) || platz(liste, x[2])), h('b', {}, x[1]), h('i', {}, de(x[2]))))),
      falsch.length ? h('div', { class: 'review' }, h('h4', {}, 'Noch einmal ansehen:'), ...falsch.map((q) => h('p', { html: `${q.q}<br>✅ <b>${q.o[q.a]}</b>` }))) : '',
      h('div', { class: 'row-btns' }, H ? h('button', { class: 'btn primary', onclick: () => { if (modus === 'solo') { H.neu(); H.start(3); } else H.neu(); } }, 'Neue Runde') : '', h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen')),
      !H && !abbruch ? h('p', { class: 'note center' }, 'Startet die Spielleitung eine neue Runde, bist du automatisch dabei.') : '');
    }
    return empfang;
  }
}
export { MAX_KURS };
