// Lehrerseite: Klassen, Übersicht, Schatzsuche und Exitticket (Beamer). Das Passwort bleibt nur im Arbeitsspeicher.
import { $, h, esc, de, toast, confetti, beep } from './util.js';
import { STATIONEN, LEVEL } from './data.js';
import { api, channel, errText } from './online.js';
import { makeQuestions, tuerSVG } from './games.js';
import { leitungOnline, kanal, KURS, MAX_KURS, mmss, sortiert, platz, ereignis } from './schatz.js';

let PW = '';
const main = $('#main');
const studentURL = new URL('index.html', location.href).href.replace(/index\.html$/, '');
const lvl = (xp) => { let i = 0; while (i + 1 < LEVEL.length && xp >= LEVEL[i + 1][0]) i++; return LEVEL[i]; };
let cleanup = () => {};
function screen() { cleanup(); cleanup = () => {}; main.innerHTML = ''; }

// ---------------------------------------------------------------------
function viewLogin() {
  screen();
  const pw = h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Lehrer-Passwort' });
  const err = h('p', { class: 'err' });
  main.append(h('form', { class: 'card login narrow', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = '';
    try { const cls = await api.tClasses(pw.value); PW = pw.value; viewClasses(cls); } catch (e2) { err.textContent = errText(e2); }
  } }, h('h2', {}, '🔐 Lehrerseite'), h('p', { class: 'muted' }, 'Dasselbe Lehrer-Passwort wie beim Vokabelduell.'), h('label', {}, 'Passwort', pw), err, h('button', { class: 'btn primary xl' }, 'Anmelden')));
  pw.focus();
}

// ---------------------------------------------------------------------
async function viewClasses(cls) {
  screen();
  if (!cls) { try { cls = await api.tClasses(PW); } catch (e) { return toast(errText(e), 'warn'); } }
  const name = h('input', { placeholder: 'z. B. CH-EF' }), code = h('input', { placeholder: 'z. B. aldehyd' });
  main.append(h('div', { class: 'card' }, h('h2', {}, 'Meine Kurse und Klassen'),
    cls.length ? h('div', { class: 'classlist' }, ...cls.map((c) => h('div', { class: 'classrow' },
      h('div', {}, h('b', {}, c.name), h('small', {}, `Kurscode: `, h('code', {}, c.code), ` · ${c.players} angemeldet`)),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn primary', onclick: () => viewSchatzKurs(c) }, '💰 Schatzsuche'),
        h('button', { class: 'btn primary', onclick: () => viewBoss(c) }, '🚪 Exitticket'),
        h('button', { class: 'btn', onclick: () => viewOverview(c) }, '📊 Übersicht'),
        h('button', { class: 'btn ghost sm', title: 'Klasse löschen', onclick: async () => { if (!confirm(`Klasse ${c.name} mit allen Spielständen löschen?`)) return; try { viewClasses(await api.tDeleteClass(PW, c.id)); } catch (e) { toast(errText(e), 'warn'); } } }, '🗑'))))) : h('p', { class: 'muted' }, 'Noch kein Kurs angelegt.')),
  h('form', { class: 'card addclass', onsubmit: async (e) => {
    e.preventDefault();
    try { viewClasses(await api.tAddClass(PW, name.value, code.value)); toast('Kurs angelegt'); } catch (e2) { toast(errText(e2), 'warn'); }
  } }, h('h3', {}, '➕ Neuer Kurs'), h('div', { class: 'inline' }, h('label', {}, 'Name', name), h('label', {}, 'Kurscode (für die Schüler:innen)', code), h('button', { class: 'btn primary' }, 'Anlegen'))),
  h('div', { class: 'card' }, h('h3', {}, 'So kommen die Schüler:innen hinein'), h('p', {}, 'Adresse: ', h('a', { href: studentURL, target: '_blank' }, studentURL)), h('p', { class: 'muted' }, 'Dann Kurscode, Vorname oder Spitzname und eine eigene 4-stellige PIN eingeben. Alle Stationen, Labore und Spiele sind sofort offen. Die Liste zeigt auch Klassen aus „Mission Molekül“, weil beide Seiten dieselbe Datenbank nutzen.')));
}

// ---------------------------------------------------------------------
async function viewOverview(c) {
  screen();
  const box = h('div', { class: 'card' });
  main.append(h('p', {}, h('button', { class: 'btn ghost sm', onclick: () => viewClasses() }, '← Kurse')), box);
  async function load() {
    let d;
    try { d = await api.tOverview(PW, c.id); } catch (e) { box.innerHTML = esc(errText(e)); return; }
    const P = d.players;
    box.innerHTML = '';
    box.append(h('div', { class: 'ovhead' }, h('h2', {}, `📊 ${c.name}`), h('span', { class: 'muted' }, `${P.length} Schüler:innen · aktualisiert ${new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`), h('button', { class: 'btn sm', onclick: load }, '↻')));
    const st = STATIONEN;
    const tbl = h('table', { class: 'ovtab' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Name'), h('th', {}, 'XP'), ...st.map((s) => h('th', { title: s.titel }, s.icon)), h('th', { title: 'Duell · Team · Exitticket · Blitz' }, '🎮'), h('th', {}, 'zuletzt'), h('th', {}, ''))),
      h('tbody', {}, ...P.map((p) => h('tr', {},
        h('td', {}, h('b', {}, p.alias)), h('td', {}, `${lvl(p.xp)[2]} ${p.xp}`),
        ...st.map((s) => { const n = p.stations?.[s.id]; return h('td', { class: 'stc' }, n == null ? '·' : '★'.repeat(n) || '✓'); }),
        h('td', { class: 'small' }, ['duell', 'team', 'boss', 'blitz'].map((g) => p.games?.[g] || 0).join(' · ')),
        h('td', { class: 'small' }, new Date(p.last_seen).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
        h('td', {}, h('button', { class: 'iconbtn', title: 'Eintrag entfernen (z. B. unpassender Name)', onclick: async () => { if (!confirm(`${p.alias} entfernen?`)) return; try { await api.tRemove(PW, p.id); load(); } catch (e) { toast(errText(e), 'warn'); } } }, '✕'))))));
    box.append(h('h3', {}, 'Fortschritt'), h('div', { class: 'tblwrap' }, tbl), h('p', { class: 'note' }, 'Sterne je Station (★ ab 50 %, ★★ ab 75 %, ★★★ ab 90 % gelöst). XP und Sterne sind Übungsrückmeldungen, keine Bewertung.'));
  }
  load();
  const iv = setInterval(load, 20000);
  cleanup = () => clearInterval(iv);
}

// ---------------------------------------------------------------------
//  Exitticket (Beamer): letztes Spiel der Stunde, Tertius hält die Tür zu
// ---------------------------------------------------------------------
function viewBoss(c) {
  screen();
  let N = 5, SEC = 25;
  const setup = h('div', { class: 'card center' }, h('div', { class: 'bossart', html: tuerSVG(0) }), h('h2', {}, `🚪 Exitticket: ${c.name} gegen Tertius`),
    h('p', {}, 'Das letzte Spiel, bevor alle gehen dürfen. Tertius ist ein tertiärer Alkohol: Er reagiert auf nichts und hält die Tür zu. Alle öffnen am Handy „Spiele → Exitticket“. Jede richtige Antwort drückt die Tür auf, schnelle Antworten drücken stärker. Liegen weniger als 40 % richtig, drückt er zurück.'),
    h('div', { class: 'inline center' },
      h('label', {}, 'Fragen ', h('select', { onchange: (e) => (N = +e.target.value) }, ...[3, 5, 8, 10].map((n) => h('option', { value: n, selected: n === N }, n)))),
      h('label', {}, 'Sekunden pro Frage ', h('select', { onchange: (e) => (SEC = +e.target.value) }, ...[15, 20, 25, 30, 40].map((n) => h('option', { value: n, selected: n === SEC }, n))))),
    h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: () => open() }, 'Exitticket öffnen'), h('button', { class: 'btn ghost', onclick: () => viewClasses() }, 'Zurück')));
  main.append(setup);
  function open() {
    screen();
    const Q = makeQuestions(N, Math.floor(Math.random() * 2 ** 31));
    let st = { t: 'state', phase: 'lobby' }, hp = 0, hpMax = 0, answers = {}, tmr, tick, qEnd = 0, i = -1;
    const tuer = (cls) => h('div', { class: 'bossart ' + cls, html: tuerSVG(hpMax ? 1 - hp / hpMax : 0, st.phase === 'end' && st.win) });
    const stage = h('div', { class: 'card bossstage' });
    main.append(stage);
    const L = channel(`zmk-boss-${c.id}`, 'host', {
      track: () => ({ role: 'host' }),
      presence: () => draw(),
      msg: (m) => {
        if (m.t === 'hello') push();
        if (m.t === 'ans' && st.phase === 'q' && m.i === i && !answers[m.pid]) { answers[m.pid] = { c: m.c, ms: m.ms }; draw(); if (Object.keys(answers).length >= players().length) reveal(); }
      },
    });
    L?.ready.then(() => push()).catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
    cleanup = () => { clearTimeout(tmr); clearInterval(tick); try { L.send(st.phase === 'end' ? st : { t: 'state', phase: 'end', win: false, hp, hpMax }); } catch { /* egal */ } setTimeout(() => L?.close(), 150); };
    const players = () => (L ? L.members().filter((m) => m.role === 'player') : []);
    const push = () => { if (st.phase === 'q') st.left = Math.max(0, qEnd - Date.now()); L?.send(st); };
    function start() {
      const n = Math.max(1, players().length);
      hpMax = hp = Math.max(20, Math.round(n * N * 10 * 0.6));
      next();
    }
    function next() {
      i++;
      if (i >= N || hp <= 0) return end();
      answers = {};
      qEnd = Date.now() + SEC * 1000;
      st = { t: 'state', phase: 'q', i, n: N, q: Q[i].q, o: Q[i].o, hp, hpMax };
      push(); draw();
      clearTimeout(tmr); tmr = setTimeout(reveal, SEC * 1000 + 400);
    }
    function reveal() {
      if (st.phase !== 'q') return;
      clearTimeout(tmr);
      const q = Q[i], counts = [0, 0, 0, 0];
      let dmg = 0, right = 0;
      Object.values(answers).forEach((a) => { counts[a.c]++; if (a.c === q.a) { right++; dmg += 10 + Math.round(5 * Math.min(1, a.ms / (SEC * 1000))); } });
      const total = Math.max(1, players().length), rate = right / total;
      let heal = 0;
      if (rate < .4) heal = Math.round(hpMax * .05);
      hp = Math.min(hpMax, Math.max(0, hp - dmg + heal));
      st = { t: 'state', phase: 'reveal', i, n: N, q: q.q, o: q.o, a: q.a, hp, hpMax, counts, dmg, heal, right, total };
      push(); draw();
      beep(dmg ? 'ok' : 'bad');
    }
    function extra() { Q.push(...makeQuestions(3, Math.floor(Math.random() * 2 ** 31))); N += 3; next(); }
    function end(gehen = false) {
      if (hp > 0 && !gehen) { st = { t: 'state', phase: 'knapp', hp, hpMax }; push(); draw(); return; }
      st = { t: 'state', phase: 'end', win: hp <= 0, hp, hpMax };
      push(); draw();
      if (hp <= 0) { confetti(160); beep('win'); }
    }
    function draw() {
      clearInterval(tick);
      stage.innerHTML = '';
      const pl = players();
      const hpbar = () => h('div', { class: 'hp big' }, h('div', { class: 'hpbar' }, h('i', { style: `width:${hpMax ? (hp / hpMax) * 100 : 100}%` })), h('small', {}, hpMax ? `Tertius hält die Tür: ${hp} / ${hpMax} Kraft` : ''));
      if (st.phase === 'lobby') {
        stage.append(h('div', { class: 'bosslobby' },
          h('div', {}, tuer('wartet'), h('h2', {}, 'Tertius hält die Tür zu!')),
          h('div', {}, h('p', { class: 'big' }, 'Handy raus! Öffnet:'), h('p', { class: 'url' }, studentURL), h('p', { class: 'big' }, 'Kurscode: ', h('code', { class: 'bigc' }, c.code), ' → Spiele → 🚪 Exitticket'),
            h('p', { class: 'big' }, `${pl.length} dabei`), h('div', { class: 'names' }, ...pl.map((p) => h('span', { class: 'pill' }, p.alias))),
            h('button', { class: 'btn primary xl', disabled: !pl.length, onclick: start }, pl.length ? `💪 Tür aufdrücken (${N} Fragen)` : 'Warte auf Spieler:innen …'))));
        return;
      }
      if (st.phase === 'q') {
        const tl = h('div', { class: 'qnum big' });
        stage.append(h('div', { class: 'bosstop' }, tuer('sm'), hpbar()), tl, h('div', { class: 'qtext beam', html: st.q }),
          h('div', { class: 'qopts beam' }, ...st.o.map((o, k) => h('div', { class: `qopt c${k}`, html: `<span class="sym">${['▲', '◆', '●', '■'][k]}</span> ${o}` }))),
          h('div', { class: 'row-btns' }, h('span', { class: 'big' }, `📨 ${Object.keys(answers).length} / ${pl.length} Antworten`), h('button', { class: 'btn', onclick: reveal }, 'Auflösen')));
        const u = () => { tl.textContent = `Frage ${st.i + 1} / ${st.n} · ⏱️ ${Math.max(0, Math.ceil((qEnd - Date.now()) / 1000))} s`; };
        u(); tick = setInterval(u, 250);
        return;
      }
      if (st.phase === 'reveal') {
        const mx = Math.max(1, ...st.counts);
        stage.append(h('div', { class: 'bosstop' }, tuer('sm' + (st.dmg ? ' hit' : '')), hpbar()),
          h('div', { class: 'qtext beam', html: st.q }),
          h('div', { class: 'bars' }, ...st.o.map((o, k) => h('div', { class: `barrow ${k === st.a ? 'ok' : ''}` }, h('span', { class: `sym c${k}` }, ['▲', '◆', '●', '■'][k]), h('div', { class: 'barbox' }, h('i', { class: `c${k}`, style: `width:${(st.counts[k] / mx) * 100}%` }), h('span', { html: o })), h('b', {}, st.counts[k])))),
          h('p', { class: 'big center' }, `💪 ${st.dmg} Kraft weggedrückt · ${st.right} von ${st.total} richtig${st.heal ? ` · Tertius drückt um ${st.heal} zurück!` : ''}`),
          h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: next }, hp <= 0 ? '🚪 Die Tür geht auf!' : st.i + 1 < st.n ? 'Nächste Frage ➜' : 'Zum Ergebnis')));
        return;
      }
      if (st.phase === 'knapp') {
        stage.append(h('div', { class: 'center' }, tuer('gross wartet'), h('h2', { class: 'huge' }, 'Fast offen!'), hpbar(), h('p', { class: 'big' }, `Tertius hat noch ${hp} Kraft. Schafft ihr ihn mit 3 Extrafragen?`),
          h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: extra }, '💪 3 Extrafragen'), h('button', { class: 'btn', onclick: () => end(true) }, 'Für heute reicht es: Tür auf'))));
        return;
      }
      if (st.phase === 'end') {
        stage.append(h('div', { class: 'center' }, h('div', { class: 'bossart gross', html: tuerSVG(1, true) }),
          h('h2', { class: 'huge' }, st.win ? '🎉 Die Tür ist offen!' : '🚪 Tertius gibt die Tür frei'),
          h('p', { class: 'big' }, st.win ? 'Exitticket geschafft. Ihr dürft gehen!' : `Er hatte noch ${hp} Kraft. Nächstes Mal schafft ihr ihn!`),
          h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => viewBoss(c) }, 'Neues Exitticket'), h('button', { class: 'btn', onclick: () => viewClasses() }, 'Zu den Kursen'))));
      }
    }
    draw();
  }
}

// ---------------------------------------------------------------------
//  Schatzsuche mit dem ganzen Kurs (Beamer)
// ---------------------------------------------------------------------
function viewSchatzKurs(c) {
  screen();
  let MIN = 5;
  main.append(h('div', { class: 'card center' }, h('div', { class: 'bigicon' }, '💰'), h('h2', {}, `Schatzsuche: ${c.name}`),
    h('p', {}, 'Alle öffnen am Handy „Spiele → Schatzsuche → Mit dem Kurs“. Jede richtige Antwort öffnet eine Truhe: Gold, ×2, ×3, Verlust, klauen oder tauschen. Am Ende gewinnt, wer das meiste Gold hat.'),
    h('div', { class: 'inline center' }, h('label', {}, 'Dauer ', h('select', { onchange: (e) => (MIN = +e.target.value) }, ...[3, 5, 8, 10].map((n) => h('option', { value: n, selected: n === MIN }, `${n} Minuten`))))),
    h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: () => open() }, 'Raum öffnen'), h('button', { class: 'btn ghost', onclick: () => viewClasses() }, 'Zurück'))));
  function open() {
    screen();
    const stage = h('div', { class: 'card bossstage' }); main.append(stage);
    let phase = '', uhr, liste, feed;
    const H = leitungOnline({ name: kanal(c.id, KURS), key: 'host', track: { role: 'host' }, max: MAX_KURS, aendert: zeig });
    H.ready.catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
    const iv = setInterval(() => { if (uhr && H.phase === 'lauf') uhr.textContent = mmss(H.ende - Date.now()); }, 250);
    cleanup = () => { clearInterval(iv); H.zu(); };
    zeig(H.stand());
    function zeig(s) {
      const p = sortiert(s.p), mx = Math.max(1, p[0]?.[2] || 0);
      if (s.phase === 'lobby') {
        phase = 'lobby'; stage.innerHTML = '';
        stage.append(h('div', { class: 'bosslobby' }, h('div', { class: 'center' }, h('div', { class: 'bigicon wob' }, '💰'), h('h2', {}, 'Schatzsuche')),
          h('div', {}, h('p', { class: 'big' }, 'Handy raus! Öffnet:'), h('p', { class: 'url' }, studentURL), h('p', { class: 'big' }, 'Kurscode: ', h('code', { class: 'bigc' }, c.code), ' → Spiele → 💰 Schatzsuche → Mit dem Kurs'),
            h('p', { class: 'big' }, `${p.length} dabei`), h('div', { class: 'names' }, ...p.map((x) => h('span', { class: 'pill' }, x[1]))),
            h('button', { class: 'btn primary xl', disabled: p.length < 2, onclick: () => H.start(MIN) }, p.length < 2 ? 'Mindestens 2 Personen' : `💰 Starten (${MIN} Minuten)`))));
        return;
      }
      if (s.phase === 'lauf') {
        if (phase !== 'lauf') {
          phase = 'lauf'; stage.innerHTML = ''; uhr = h('b', { class: 'huge' }, mmss(s.left)); liste = h('ol', { class: 'goldliste beam' }); feed = h('ul', { class: 'goldev' });
          stage.append(h('div', { class: 'ovhead' }, h('h2', {}, '💰 Schatzsuche'), uhr, h('button', { class: 'btn sm', onclick: () => { if (confirm('Runde jetzt beenden und auswerten?')) H.stopp(); } }, 'Vorzeitig beenden')), h('div', { class: 'goldbeam' }, liste, h('div', {}, h('h3', {}, 'Gerade passiert'), feed)));
        }
        liste.innerHTML = ''; liste.append(...p.slice(0, 10).map((x) => h('li', {}, h('span', {}, x[2] > 0 && x[2] === p[0][2] ? '👑' : platz(p, x[2])), h('b', {}, x[1]), h('i', {}, x[2].toLocaleString('de-DE')), h('u', { style: `width:${(x[2] / mx) * 100}%` }))));
        feed.innerHTML = ''; feed.append(...[...H.ev].reverse().slice(0, 8).map((e) => h('li', {}, ereignis(e))));
        return;
      }
      if (phase === 'ende') return;
      phase = 'ende'; stage.innerHTML = ''; confetti(160); beep('win');
      const sieger = p.filter((x) => x[2] === p[0]?.[2]).map((x) => x[1]).join(' und ');
      stage.append(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, '🏆'), h('h2', { class: 'huge' }, p[0]?.[2] ? `${sieger} ${p[0][2] === p[1]?.[2] ? 'haben' : 'hat'} den größten Schatz!` : 'Niemand hat Gold gefunden.')),
        h('ol', { class: 'goldliste beam' }, ...p.slice(0, 10).map((x) => h('li', {}, h('span', {}, ['🥇', '🥈', '🥉'][platz(p, x[2]) - 1] || platz(p, x[2])), h('b', {}, x[1]), h('i', {}, x[2].toLocaleString('de-DE')), h('u', { style: `width:${(x[2] / mx) * 100}%` })))),
        h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => H.neu() }, 'Neue Runde'), h('button', { class: 'btn', onclick: () => viewBoss(c) }, '🚪 Weiter zum Exitticket'), h('button', { class: 'btn', onclick: () => viewClasses() }, 'Zu den Kursen')));
    }
  }
}

viewLogin();
