// =====================================================================
//  Inhalte: Mission Klausur (Chemie EF): Alkohole und ihre Oxidationsprodukte
//  Schreibweise: {H2O} wird als Formel gesetzt, {MnO4^-} mit hochgestellter Ladung.
//  Bei mc-Aufgaben und FRAGEN ist immer die ERSTE Antwort richtig (Reihenfolge wird gemischt).
//  Die Übungsstoffe sind bewusst andere als in der Klausur.
// =====================================================================
import { molSVG, MOL } from './mol.js';

const M = (id, o = {}) => molSVG(MOL[id], { w: 230, ...o });
const MB = (id, o = {}) => `<figure class="molfig">${molSVG(MOL[id], { w: 230, ...o })}<figcaption>${o.cap || MOL[id].name}</figcaption></figure>`;
const eq = (s) => `<div class="eq">${s}</div>`;

// ---------------------------------------------------------------------
//  Stoffe für das Kräfte-Labor (ähnliche molare Masse, Siedetemperaturen in °C, gerundet)
//  k: 0 = nur Van-der-Waals-Kräfte · 1 = zusätzlich Dipol-Dipol-Kräfte · 2 = zusätzlich Wasserstoffbrücken
// ---------------------------------------------------------------------
export const SIEDE = [
  { id: 'butan', sdp: -1, m: 58, k: 0, why: 'Butan-Moleküle sind unpolar. Zwischen ihnen wirken nur Van-der-Waals-Kräfte.' },
  { id: 'propanal', sdp: 48, m: 58, k: 1, why: 'Die C=O-Bindung ist polar. Es gibt aber kein H-Atom an einem O-Atom, also keine Wasserstoffbrücken zwischen Propanal-Molekülen.' },
  { id: 'propanon', sdp: 56, m: 58, k: 1, why: 'Die Carbonylgruppe macht das Molekül zum Dipol. Ohne O–H-Gruppe bilden Propanon-Moleküle untereinander keine Wasserstoffbrücken.' },
  { id: 'propan1ol', sdp: 97, m: 60, k: 2, why: 'Die Hydroxygruppe hat ein stark positiv polarisiertes H-Atom und freie Elektronenpaare am O-Atom: Wasserstoffbrücken.' },
  { id: 'ethansaeure', sdp: 118, m: 60, k: 2, why: 'Zwei Ethansäure-Moleküle halten über zwei Wasserstoffbrücken gleichzeitig zusammen (Dimer). Deshalb siedet Ethansäure noch höher als Propan-1-ol.' },
];
export const KRAFT = ['Van-der-Waals-Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'];

// Farben beim Tüpfelversuch
export const MNFARBEN = [
  { id: 'violett', name: 'violett', col: '#7a2e8e', t: '{MnO4^-}, Mn(+VII)' },
  { id: 'blau', name: 'blau', col: '#3568b8', t: '' },
  { id: 'gruen', name: 'grün', col: '#2f8f4e', t: '{MnO4^2-}, Mn(+VI)' },
  { id: 'braun', name: 'braun', col: '#8a5a2b', t: '{MnO2}, Mn(+IV)' },
];
export const FELDER = [
  { id: 'A', mol: 'propan1ol', name: 'Propan-1-ol', soll: ['gruen', 'braun'] },
  { id: 'B', mol: 'propan2ol', name: 'Propan-2-ol', soll: ['blau', 'gruen'] },
  { id: 'C', mol: 'tertbutanol', name: 'tert-Butanol', soll: ['violett', 'violett'] },
];

const REIHE = `<div class="reihe">${MB('propan1ol', { hl: MOL.propan1ol.c, ox: 1, cap: 'primärer Alkohol' })}<span class="pf">➜</span>${MB('propanal', { hl: MOL.propanal.c, ox: 1, cap: 'Aldehyd' })}<span class="pf">➜</span>${MB('propansaeure', { hl: MOL.propansaeure.c, ox: 1, cap: 'Carbonsäure' })}</div>
  <div class="reihe">${MB('propan2ol', { hl: MOL.propan2ol.c, ox: 1, cap: 'sekundärer Alkohol' })}<span class="pf">➜</span>${MB('propanon', { hl: MOL.propanon.c, ox: 1, cap: 'Keton' })}<span class="pf x">✕</span></div>
  <div class="reihe">${MB('tertbutanol', { hl: MOL.tertbutanol.c, ox: 1, cap: 'tertiärer Alkohol' })}<span class="pf x">✕</span></div>`;

const hb = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3f6fa0" stroke-width="3.5" stroke-dasharray="3 6" stroke-linecap="round"/>`;
const T = (x, y, t, c = '#34302c', s = 17) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="900" fill="${c}">${t}</text>`;
const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4a4541" stroke-width="2.4"/>`;
export const PAAR = {
  0: `<svg viewBox="0 0 360 120" class="paar" role="img" aria-label="Zwei unpolare Ketten, dazwischen schwache Van-der-Waals-Kräfte">${[28, 92].map((y) => `<path d="M60 ${y} l60 -14 l60 14 l60 -14 l60 14" fill="none" stroke="#6b645c" stroke-width="5" stroke-linejoin="round"/>`).join('')}${[90, 150, 210, 270].map((x) => `<line x1="${x}" x2="${x}" y1="34" y2="76" stroke="#b9b2a6" stroke-width="2" stroke-dasharray="2 5"/>`).join('')}</svg>`,
  1: `<svg viewBox="0 0 360 120" class="paar" role="img" aria-label="Zwei Carbonylgruppen, δ+ am C-Atom zieht δ− am O-Atom des Nachbarn an">${T(90, 66, 'C')}${T(90, 20, 'O', '#c0392b')}<path d="M86 26 V50 M94 26 V50" stroke="#4a4541" stroke-width="2.4"/>${L(60, 78, 80, 66)}${L(100, 66, 120, 78)}${T(114, 18, 'δ−', '#c0392b', 14)}${T(66, 56, 'δ+', '#2f6aa3', 14)}${T(250, 66, 'C')}${T(250, 110, 'O', '#c0392b')}<path d="M246 72 V94 M254 72 V94" stroke="#4a4541" stroke-width="2.4"/>${L(220, 50, 240, 60)}${L(260, 60, 280, 50)}${T(274, 112, 'δ−', '#c0392b', 14)}${T(278, 72, 'δ+', '#2f6aa3', 14)}${hb(104, 22, 236, 56)}${hb(106, 66, 236, 102)}</svg>`,
  2: `<svg viewBox="0 0 360 120" class="paar" role="img" aria-label="Wasserstoffbrücke zwischen zwei Hydroxygruppen">${T(40, 66, 'R')}${L(52, 60, 78, 60)}${T(92, 66, 'O', '#c0392b')}${L(106, 60, 130, 60)}${T(142, 66, 'H')}${T(142, 44, 'δ+', '#2f6aa3', 14)}${hb(156, 60, 222, 60)}${T(240, 66, 'O', '#c0392b')}${T(240, 40, 'δ−', '#c0392b', 14)}${L(240, 74, 240, 92)}${T(240, 110, 'H')}${L(254, 60, 284, 60)}${T(298, 66, 'R')}</svg>`,
  3: `<svg viewBox="0 0 360 130" class="paar" role="img" aria-label="Carbonsäure-Dimer mit zwei Wasserstoffbrücken">${T(40, 70, 'R')}${L(52, 65, 80, 65)}${T(92, 71, 'C')}${T(122, 32, 'O', '#c0392b')}<path d="M98 52 L112 36 M104 56 L118 40" stroke="#4a4541" stroke-width="2.4"/>${T(122, 110, 'O', '#c0392b')}${L(100, 76, 114, 96)}${L(134, 104, 152, 104)}${T(164, 110, 'H')}${hb(176, 104, 226, 104)}${T(240, 110, 'O', '#c0392b')}${T(270, 71, 'C')}<path d="M258 78 L246 94 M264 82 L252 98" stroke="#4a4541" stroke-width="2.4"/>${T(240, 32, 'O', '#c0392b')}${L(262, 54, 248, 38)}${L(228, 27, 210, 27)}${T(198, 33, 'H')}${hb(136, 27, 186, 27)}${L(282, 65, 308, 65)}${T(320, 70, 'R')}</svg>`,
};

// ---------------------------------------------------------------------
//  STATIONEN
//  Schritt-Typen: info · lab · task · exp
//  Aufgaben-Typen: mc · cls · pick · order · gap · match · self (Freitext mit Selbstkontrolle)
// ---------------------------------------------------------------------
const KR = ['Alkan', 'Alkohol', 'Aldehyd', 'Keton', 'Carbonsäure'];
const OX = (...a) => a;
export const STATIONEN = [
  {
    id: 'start', nr: 0, icon: '🧭', titel: 'Einsatzbesprechung', kurz: 'Operatoren, Beobachtung und Deutung', min: 8,
    ziel: 'Du weißt, was Operatoren verlangen, und trennst Beobachtung und Deutung.',
    steps: [
      { k: 'info', h: 'Dein Weg durch die Mission', html: `<p class="lead">Ein Alkohol, drei mögliche Schicksale: Er wird zum Aldehyd, zum Keton oder er bleibt, was er ist.</p>
        <div class="two"><div><h4>Das kannst du am Ende</h4><ul><li>isomere Alkohole zeichnen, benennen und einordnen</li><li>Versuche mit Kupfer(II)-oxid und Fehling-Lösung auswerten</li><li>Redoxschemata mit Oxidationszahlen aufstellen</li><li>Siedetemperaturen mit zwischenmolekularen Kräften erklären</li><li>prüfen, ob ein Nachweis wirklich etwas beweist</li></ul></div>
        <div><h4>Wenig Zeit?</h4><ul><li><b>60 Minuten:</b> Stationen 2, 3 und 4</li><li><b>Noch 60 Minuten:</b> Stationen 5, 7 und 8</li><li><b>Zum Schluss:</b> Station 10 auf Papier</li></ul><p class="note">Alle Stationen sind offen. Du kannst dort anfangen, wo du unsicher bist.</p></div></div>` },
      { k: 'task', t: 'match', q: 'Was verlangt der Operator? Ordne zu.',
        pairs: [['Gib an', 'Ergebnis ohne Erklärung nennen'], ['Beschreibe', 'Beobachtetes schildern ohne Deutung'], ['Erkläre', 'auf Regeln und Gesetze zurückführen'], ['Begründe', 'eine Aussage mit Belegen stützen'], ['Beurteile', 'ein Urteil fällen und fachlich absichern']],
        ex: 'Stehen zwei Operatoren in einer Aufgabe, brauchst du auch zwei Teile in der Antwort. „Beschreibe und deute“ heißt: erst was du siehst, dann was es bedeutet.' },
      { k: 'task', t: 'cls', q: 'Beobachtung oder Deutung?', cats: ['Beobachtung', 'Deutung'],
        items: [['Das Kupferblech wird schwarz.', 0], ['Kupfer wird oxidiert.', 1], ['Es riecht stechend.', 0], ['Es ist ein Aldehyd entstanden.', 1], ['Ein ziegelroter Niederschlag fällt aus.', 0], ['Kupfer(II)-Ionen werden zu Kupfer(I)-Ionen reduziert.', 1], ['Die violette Lösung wird farblos.', 0]],
        ex: 'Eine Beobachtung nimmst du mit den Sinnen oder einem Messgerät wahr. Stoffnamen, Teilchen und Reaktionen gehören in die Deutung.' },
      { k: 'task', t: 'mc', q: 'Aufgabe: „Begründe deine Zuordnung mit allen Beobachtungen.“ Welche Antwort zu einer unbekannten Probe bringt die meisten Punkte?',
        opts: ['Propan-2-ol: Das Blech wird rotbraun, also wurde der Alkohol oxidiert. Fehling ist negativ, also entstand ein Keton.', 'Die Probe ist Propan-2-ol, weil das die einzige logische Möglichkeit ist und alle Beobachtungen genau dazu passen.', 'Das Blech wird in der Flamme schwarz und im Alkoholdampf wieder rotbraun und glänzend. Die Fehling-Probe bleibt tiefblau. Über dem Glas riecht es nach Lösemittel.', 'Die Probe ist Propan-2-ol, denn sekundäre Alkohole sind sekundär gebaut und reagieren daher anders als primäre Alkohole.'], a: 0,
        fb: { 1: 'Hier fehlt die Verbindung: Welche Beobachtung zeigt was?', 2: 'Das sind nur Beobachtungen. Zuordnung und Schlussfolgerung fehlen.', 3: 'Keine Beobachtung wird genutzt. Das ist keine Begründung.' },
        ex: 'Muster für jede Begründung: <b>Beobachtung → Bedeutung → Schlussfolgerung</b>.' },
    ],
  },
  {
    id: 'werkstatt', nr: 1, icon: '🧩', titel: 'Molekül-Werkstatt', kurz: 'Isomere Alkohole bauen, benennen, einordnen', min: 15,
    ziel: 'Du zeichnest isomere Alkohole, benennst sie nach IUPAC und ordnest sie als primär, sekundär oder tertiär ein.',
    steps: [
      { k: 'info', h: 'Gleiche Summenformel, anderer Bau', html: `<p><b>Isomere</b> haben dieselbe Summenformel, aber einen anderen Molekülbau. Für {C3H8O} gibt es zwei Alkohole:</p>
        <div class="reihe">${MB('propan1ol')}${MB('propan2ol')}</div>
        <div class="merk"><b>Primär, sekundär oder tertiär?</b> Suche das C-Atom mit der OH-Gruppe und zähle, an wie viele <b>andere C-Atome</b> es gebunden ist: eins (oder keins) = primär, zwei = sekundär, drei = tertiär.</div>
        <h4>So benennst du einen Alkohol</h4><ol class="rules"><li>Längste C-Kette <b>mit der OH-Gruppe</b> suchen: Stammname.</li><li>So nummerieren, dass die OH-Gruppe die <b>kleinste</b> Nummer bekommt.</li><li>Seitenketten mit Nummer nach vorn: <b>2-Methyl</b>butan-<b>2</b>-ol.</li></ol>` },
      { k: 'lab', lab: 'bau', h: '🔬 Baukasten', auftrag: 'Baue beide Alkohole mit {C3H8O} und dann je einen primären, sekundären und tertiären Alkohol mit {C5H12O}. Nach jedem Bau benennst du dein Molekül.' },
      { k: 'task', t: 'cls', q: 'Primär, sekundär oder tertiär?', cats: ['primär', 'sekundär', 'tertiär'], wide: true,
        items: [[M('pentan3ol', { still: 1 }), 1], [M('mebutan1ol', { still: 1 }), 0], [M('mebutan2ol', { still: 1 }), 2], [M('ethanol', { still: 1 }), 0]],
        ex: 'Lass dich von Verzweigungen nicht täuschen: 3-Methylbutan-1-ol ist verzweigt, aber die OH-Gruppe sitzt am Kettenende. Es ist ein primärer Alkohol.' },
      { k: 'task', t: 'mc', q: `Wie heißt dieser Alkohol nach IUPAC? ${M('mebutan2ol', { still: 1 })}`,
        opts: ['2-Methylbutan-2-ol', '3-Methylbutan-3-ol', '2-Ethylpropan-2-ol', 'Pentan-2-ol'], a: 0,
        fb: { 1: 'Nummeriere von der Seite, von der die OH-Gruppe die kleinere Nummer bekommt.', 2: 'Die längste Kette hat hier 4 C-Atome, nicht 3.', 3: 'Pentan-2-ol ist unverzweigt. Hier gibt es eine Seitenkette.' } },
      { k: 'task', t: 'pick', q: 'Isomere oder nicht? Vergleiche die Summenformeln.',
        items: [{ l: 'Propan-1-ol und Propan-2-ol', o: ['Isomere', 'keine Isomere'], a: 0 }, { l: 'Propanal und Propanon', o: ['Isomere', 'keine Isomere'], a: 0 }, { l: 'Ethanol und Ethanal', o: ['Isomere', 'keine Isomere'], a: 1 }, { l: 'Pentan-2-ol und 2-Methylbutan-2-ol', o: ['Isomere', 'keine Isomere'], a: 0 }, { l: 'Propan-1-ol und Propansäure', o: ['Isomere', 'keine Isomere'], a: 1 }],
        ex: 'Propanal und Propanon haben beide {C3H6O}: Isomere können sogar zu verschiedenen Stoffklassen gehören.' },
    ],
  },
  {
    id: 'oxzahl', nr: 2, icon: '🔢', titel: 'Oxidationszahlen', kurz: 'Elektronen verteilen und mitzählen', min: 12,
    ziel: 'Du bestimmst Oxidationszahlen in organischen Molekülen und in Kupfer- und Manganverbindungen.',
    steps: [
      { k: 'info', h: 'Wem gehören die Elektronen?', html: `<p>Tu so, als bekäme bei jeder Bindung das <b>elektronegativere</b> Atom beide Elektronen. EN: H 2,2 · C 2,6 · O 3,4. Dann vergleichst du mit den 4 Außenelektronen des C-Atoms.</p>
        <div class="reihe">${MB('ethanol', { hl: MOL.ethanol.c, ox: 1, e: 1, w: 300, cap: 'Ethanol: 2 · (−I) von H, +I von O = −I' })}</div>
        <div class="merk"><b>Schnellregel für ein C-Atom:</b> jede Bindung zu H zählt −I, jede Bindung zu O zählt +I (C=O also +II), jede Bindung zu C zählt 0. Alles addieren, fertig.</div>
        <p><b>Bei Ionen und Salzen:</b> O hat meist −II, H meist +I. Die Summe aller Oxidationszahlen ergibt die Ladung. Beispiel {MnO4^-}: Mn + 4 · (−II) = −1, also Mn <b>+VII</b>. Elemente wie Cu haben 0.</p>` },
      { k: 'lab', lab: 'oxz', h: '🔬 Elektronen-Zähler', auftrag: 'Bestimme <b>8 Oxidationszahlen</b>. Mit „Elektronen zeigen“ siehst du, wem die Bindungselektronen zugeteilt werden.' },
      { k: 'task', t: 'order', q: 'Ordne nach steigender Oxidationszahl des C-Atoms, das die funktionelle Gruppe trägt.', items: ['Ethanol {CH3}–{CH2}–OH', 'Propan-2-ol {CH3}–CH(OH)–{CH3}', 'Ethanal {CH3}–CHO', 'Propanon {CH3}–CO–{CH3}', 'Ethansäure {CH3}–COOH'],
        ex: '−I · 0 · +I · +II · +III. Bei jedem Oxidationsschritt steigt die Oxidationszahl um 2, es werden also 2 Elektronen abgegeben.' },
      { k: 'task', t: 'pick', q: 'Oxidation, Reduktion oder keins von beiden?',
        items: [{ l: 'C-Atom: −I → +I', o: OX('Oxidation', 'Reduktion', 'keins'), a: 0 }, { l: 'Cu: +II → 0', o: OX('Oxidation', 'Reduktion', 'keins'), a: 1 }, { l: 'Mn: +VII → +II', o: OX('Oxidation', 'Reduktion', 'keins'), a: 1 }, { l: 'Cu: 0 → +II', o: OX('Oxidation', 'Reduktion', 'keins'), a: 0 }, { l: 'O im Wasser-Molekül: −II → −II', o: OX('Oxidation', 'Reduktion', 'keins'), a: 2 }],
        ex: 'Oxidation: Elektronenabgabe, die Oxidationszahl steigt. Reduktion: Elektronenaufnahme, die Oxidationszahl sinkt.' },
    ],
  },
  {
    id: 'kupfer', nr: 3, icon: '🔥', titel: 'Kupferlabor', kurz: 'Welcher Alkohol reagiert mit Kupfer(II)-oxid?', min: 15,
    ziel: 'Du beschreibst und deutest die Farbänderungen am Kupferblech und identifizierst unbekannte Alkohole.',
    steps: [
      { k: 'info', h: 'Schwarz heißt: Oxidationsmittel bereit', html: `<p>Heißes Kupfer reagiert an der Luft zu schwarzem <b>Kupfer(II)-oxid</b>. Hält man das heiße, schwarze Blech in Alkoholdampf, kann das Kupfer(II)-oxid den Alkohol <b>oxidieren</b>. Dabei wird es selbst zu rotbraunem Kupfer <b>reduziert</b>.</p>${eq('2 Cu + {O2} → 2 CuO')}
        ${REIHE}
        <p class="note">Heißes Kupfer(II)-oxid führt primäre Alkohole zum Aldehyd. Die Weiteroxidation zur Carbonsäure gelingt zum Beispiel mit Fehling-Lösung (Station 5) oder Permanganat (Station 7).</p>
        <div class="merk">Das C-Atom mit der OH-Gruppe braucht <b>mindestens ein H-Atom</b>, damit aus C–OH eine C=O-Gruppe werden kann. Tertiäre Alkohole haben dort keines. Sie werden unter diesen Bedingungen nicht oxidiert.</div>` },
      { k: 'lab', lab: 'kupfer', h: '🔬 Kupferblech im Alkoholdampf', auftrag: 'Teste alle <b>vier bekannten Alkohole</b> (erhitzen, in den Dampf halten, Fehling-Probe). Kläre dann im <b>Detektivfall</b>, was in den drei Flaschen ohne Etikett ist.' },
      { k: 'task', t: 'gap', q: 'Beschreibe und deute den Versuch mit Propan-1-ol.',
        text: 'Beobachtung: Das Blech wird in der Flamme [schwarz|rotbraun|grün]. Im Alkoholdampf wird es wieder [rotbraun glänzend|schwarz|weiß]. Deutung: In der Flamme wird Kupfer durch [Sauerstoff aus der Luft|den Alkohol|Wasserdampf] zu Kupfer(II)-oxid [oxidiert|reduziert]. Im Dampf wird das Kupfer(II)-oxid zu Kupfer [reduziert|oxidiert]. Propan-1-ol wird dabei zu [Propanal|Propanon|Propan] [oxidiert|reduziert].' },
      { k: 'task', t: 'cls', q: 'Was entsteht bei der Reaktion mit heißem Kupfer(II)-oxid?', cats: ['Aldehyd', 'Keton', 'keine Reaktion'],
        items: [['Pentan-1-ol', 0], ['Pentan-3-ol', 1], ['2-Methylbutan-2-ol', 2], ['3-Methylbutan-1-ol', 0], ['Propan-2-ol', 1]],
        ex: 'Primär → Aldehyd, sekundär → Keton, tertiär → keine Oxidation.' },
      { k: 'task', t: 'mc', q: 'Eine Probe färbt das schwarze Blech rotbraun. Danach bleibt die Fehling-Probe tiefblau. Was lässt sich sicher sagen?',
        opts: ['Der Alkohol wurde oxidiert, aber nicht zu einem Aldehyd. Er ist sekundär.', 'Der Alkohol wurde nicht oxidiert. Er ist tertiär.', 'Der Alkohol wurde bis zu einem Aldehyd oxidiert. Er ist also primär.', 'Die Probe enthält gar keinen Alkohol.'], a: 0,
        fb: { 1: 'Dann wäre das Blech schwarz geblieben.', 2: 'Ein Aldehyd hätte einen ziegelroten Niederschlag ergeben.', 3: 'Der Farbwechsel zeigt, dass etwas oxidiert wurde.' } },
    ],
  },
  {
    id: 'redox', nr: 4, icon: '⚖️', titel: 'Redox-Schmiede', kurz: 'Teilgleichungen und Gesamtgleichung mit CuO', min: 18,
    ziel: 'Du stellst ein vollständiges Redoxschema auf: Oxidation, Reduktion, Gesamtgleichung, Oxidationszahlen.',
    steps: [
      { k: 'info', h: 'In fünf Schritten zur Teilgleichung', html: `<ol class="rules"><li><b>Edukt und Produkt</b> hinschreiben: {CH3}–{CH2}–OH → {CH3}–CHO</li><li><b>Oxidationszahlen</b> bestimmen: C von −I nach +I</li><li><b>Elektronen</b> ergänzen: Differenz 2, also + 2 {e^-} auf der Produktseite (Oxidation = Abgabe)</li><li><b>Ladungen ausgleichen:</b> sauer mit {H^+}, basisch mit {OH^-}</li><li><b>Atome ausgleichen</b> mit {H2O} und kontrollieren</li></ol>
        <div class="two"><div class="pill w"><h4>sauer ausgeglichen</h4>${eq('{C2H5OH} → {CH3CHO} + 2 {H^+} + 2 {e^-}')}${eq('CuO + 2 {H^+} + 2 {e^-} → Cu + {H2O}')}</div><div class="pill b"><h4>basisch ausgeglichen</h4>${eq('{C2H5OH} + 2 {OH^-} → {CH3CHO} + 2 {H2O} + 2 {e^-}')}${eq('CuO + {H2O} + 2 {e^-} → Cu + 2 {OH^-}')}</div></div>
        <p>Beide Wege führen zur selben Gesamtgleichung:</p>${eq('{C2H5OH} + CuO → {CH3CHO} + Cu + {H2O}')}
        <div class="merk">In der <b>Gesamtgleichung</b> kürzen sich {e^-}, {H^+} und {OH^-} heraus. Steht dort noch ein Elektron, stimmt etwas nicht.<br><b>Oxidationsmittel</b> = wird selbst reduziert (CuO). <b>Reduktionsmittel</b> = wird selbst oxidiert (Alkohol).</div>` },
      { k: 'lab', lab: 'redoxa', h: '🔬 Gleichungs-Waage', auftrag: 'Bringe <b>mindestens 4 Gleichungen</b> ins Gleichgewicht. Die Waage zählt Atome und Ladungen auf beiden Seiten.' },
      { k: 'task', t: 'pick', q: 'Propan-1-ol reagiert mit Kupfer(II)-oxid zu Propanal, Kupfer und Wasser. Gib die Oxidationszahlen an.',
        items: [{ l: 'C1 in Propan-1-ol', o: OX('−I', '0', '+I'), a: 0 }, { l: 'C1 in Propanal', o: OX('−I', '+I', '+III'), a: 1 }, { l: 'Cu in CuO', o: OX('0', '+I', '+II'), a: 2 }, { l: 'Cu im Blech', o: OX('0', '+I', '+II'), a: 0 }] },
      { k: 'task', t: 'cls', q: 'Dieselbe Reaktion: Wer ist was?', cats: ['Oxidationsmittel', 'Reduktionsmittel', 'weder noch'],
        items: [['Kupfer(II)-oxid', 0], ['Propan-1-ol', 1], ['Wasser (Produkt)', 2]], ex: 'Gesucht sind immer <b>Edukte</b>. Das Oxidationsmittel nimmt Elektronen auf, das Reduktionsmittel gibt sie ab.' },
      { k: 'task', t: 'mc', q: 'Welche Gesamtgleichung für Propan-2-ol mit Kupfer(II)-oxid ist richtig?',
        opts: ['{CH3}–CH(OH)–{CH3} + CuO → {CH3}–CO–{CH3} + Cu + {H2O}', '{CH3}–CH(OH)–{CH3} + CuO → {CH3}–{CH2}–CHO + Cu + {H2O}', '{CH3}–CH(OH)–{CH3} + CuO → {CH3}–CO–{CH3} + Cu + 2 {H^+}', '{CH3}–CH(OH)–{CH3} + 2 CuO → {CH3}–CO–{CH3} + {Cu2O} + {H2O}'], a: 0,
        fb: { 1: 'Das wäre Propanal. Die C=O-Gruppe entsteht dort, wo die OH-Gruppe saß.', 2: 'Ladungen prüfen: links 0, rechts 2+. {H^+} darf in der Gesamtgleichung nicht übrig bleiben.', 3: 'Am Blech entsteht rotbraunes Kupfer. Zähle außerdem die O-Atome.' } },
      { k: 'task', t: 'self', pts: 6, q: 'Schreibe das vollständige Redoxschema für <b>Pentan-1-ol</b> und Kupfer(II)-oxid auf Papier: beide Teilgleichungen, Gesamtgleichung, Oxidationszahlen, Oxidations- und Reduktionsmittel. Kontrolliere dich dann selbst.',
        check: [[1, 'Oxidation: {C4H9}–{CH2}–OH → {C4H9}–CHO + 2 {H^+} + 2 {e^-}'], [1, 'Reduktion: CuO + 2 {H^+} + 2 {e^-} → Cu + {H2O}'], [1, 'Gesamt: {C4H9}–{CH2}–OH + CuO → {C4H9}–CHO + Cu + {H2O}'], [1, 'C-Atom mit der OH-Gruppe: −I → +I'], [1, 'Kupfer: +II → 0'], [1, 'Oxidationsmittel: CuO, Reduktionsmittel: Pentan-1-ol']], ex: 'Basisch ausgeglichene Teilgleichungen sind genauso richtig.' },
    ],
  },
  {
    id: 'fehling', nr: 5, icon: '🧪', titel: 'Fehling-Labor', kurz: 'Aldehyde nachweisen und den Nachweis verstehen', min: 12,
    ziel: 'Du führst die Fehling-Probe durch, erklärst sie mit Oxidationszahlen und begründest, warum Ketone nicht reagieren.',
    steps: [
      { k: 'info', h: 'Aldehyde verraten sich', html: `<p>Aldehyde lassen sich leicht zu Carbonsäuren weiteroxidieren. In der alkalischen Fehling-Lösung liegt danach das Säure-Anion vor, das Carboxylat-Ion.</p>${eq('R–CHO + 2 {Cu^2+} + 5 {OH^-} → R–{COO^-} + {Cu2O} + 3 {H2O}')}
        <div class="reihe">${MB('propanal', { hl: MOL.propanal.c, ox: 1, cap: 'Propanal: H-Atom am Carbonyl-C-Atom' })}${MB('propanon', { hl: MOL.propanon.c, ox: 1, cap: 'Propanon: zwei C-Nachbarn, kein H-Atom' })}</div>` },
      { k: 'lab', lab: 'fehling', h: '🔬 Fehling-Probe', auftrag: 'Führe die Fehling-Probe mit <b>mindestens 5 Proben</b> durch. Eine davon soll Wasser sein: Das ist deine Blindprobe.' },
      { k: 'task', t: 'pick', q: 'Fehling-Probe mit Propanal: Welche Oxidationszahlen gehören dazu?',
        items: [{ l: 'C-Atom der Aldehydgruppe vorher', o: OX('−I', '+I', '+III'), a: 1 }, { l: 'dasselbe C-Atom im Carboxylat-Ion', o: OX('+I', '+II', '+III'), a: 2 }, { l: 'Cu in {Cu^2+}', o: OX('0', '+I', '+II'), a: 2 }, { l: 'Cu in {Cu2O}', o: OX('0', '+I', '+II'), a: 1 }],
        ex: 'Das C-Atom wird oxidiert (+I → +III, 2 Elektronen). Zwei Kupfer(II)-Ionen nehmen je 1 Elektron auf (+II → +I). Deshalb steht in der Gleichung eine 2 vor {Cu^2+}.' },
      { k: 'task', t: 'mc', q: 'Warum zeigt Propanon keine positive Fehling-Probe?',
        opts: ['Am Carbonyl-C-Atom sitzt kein H-Atom. Propanon wird hier nicht oxidiert und kann {Cu^2+} nicht reduzieren.', 'Propanon enthält keine polare Bindung und löst sich deshalb nicht in der Fehling-Lösung.', 'Propanon reduziert {Cu^2+} sofort bis zum Kupfer, darum sieht man keinen Niederschlag.', 'Propanon enthält im Gegensatz zu Propanal keine C=O-Gruppe und kann deshalb keine Elektronen an {Cu^2+} abgeben.'], a: 0,
        fb: { 1: 'Die Carbonylgruppe ist polar. Propanon mischt sich sogar gut mit Wasser.', 2: 'Dann würde sich die blaue Farbe ändern. Die Lösung bleibt aber tiefblau.', 3: 'Doch, Ketone haben eine C=O-Gruppe. Sie sitzt nur nicht am Kettenende.' } },
      { k: 'task', t: 'order', q: 'Bringe die Arbeitsschritte in die richtige Reihenfolge.', items: ['Fehling-Lösung I und II mischen', 'Probe zugeben', 'im Wasserbad erwärmen', 'Farbe beobachten und mit der Blindprobe vergleichen'] },
    ],
  },
  {
    id: 'tuepfel', nr: 6, icon: '🥽', titel: 'Tüpfel-Challenge', kurz: 'Echter Versuch: Alkohole und Permanganat', min: 35, echt: true,
    ziel: 'Du oxidierst drei Alkohole auf der Tüpfelplatte und erklärst die Farben mit Oxidationszahlen.',
    steps: [
      { k: 'info', h: 'Euer Auftrag im echten Labor', html: `<p class="lead">Drei Alkohole, ein Oxidationsmittel, drei Tropfen. Wer reagiert?</p>
        <div class="two"><div><h4>Material (pro Gruppe)</h4><ul><li>Tüpfelplatte oder Tüpfelraster, weißes Papier als Unterlage</li><li>Tropfpipetten (eine pro Flüssigkeit!)</li><li>Propan-1-ol, Propan-2-ol, tert-Butanol (2-Methylpropan-2-ol)</li><li>Natronlauge, c = 0,1 mol/L</li><li>Kaliumpermanganat-Lösung, c = 0,02 mol/L</li></ul></div>
        <div><h4>⚠️ Sicherheit</h4><ul><li><b>Schutzbrille</b> tragen, Haare zusammenbinden.</li><li>Alle drei Alkohole sind <b>leicht entzündbar</b>: keine offene Flamme im Raum.</li><li>Permanganat macht braune Flecken auf Haut und Kleidung. Spritzer sofort abspülen.</li><li>Reste in den <b>Behälter für Schwermetalle</b>, nicht in den Ausguss.</li><li>Es gilt, was eure Lehrkraft ansagt.</li></ul></div></div>
        <p class="note">Versuch nach: „Die Oxidation von primären, sekundären und tertiären Alkoholen“, <a href="https://lncu.de/material/die-oxidation-von-primaeren-sekundaeren-und-tertiaeren-alkoholen/" target="_blank" rel="noopener">LNCU.de</a>, CC BY-SA 4.0, angepasst. <b>Nur im Chemieraum mit Lehrkraft, nicht zu Hause!</b></p>` },
      { k: 'task', t: 'pick', nocount: true, q: 'Deine Vermutung: Was passiert mit der violetten Lösung?',
        items: [{ l: 'Feld A: Propan-1-ol', o: OX('Farbe ändert sich', 'bleibt violett'), a: 0 }, { l: 'Feld B: Propan-2-ol', o: OX('Farbe ändert sich', 'bleibt violett'), a: 0 }, { l: 'Feld C: tert-Butanol', o: OX('Farbe ändert sich', 'bleibt violett'), a: 1 }], ex: 'Denke an Station 3: Tertiäre Alkohole haben am C-Atom mit der OH-Gruppe kein H-Atom.' },
      { k: 'exp', h: '🥽 Versuch durchführen und Farben eintragen', steps: ['Reagenz <b>frisch</b> ansetzen: 10 mL Natronlauge + 11,5 mL Wasser + 1 mL Kaliumpermanganat-Lösung mischen (reicht für viele Gruppen).', 'Je <b>1 Tropfen</b> Reagenz auf die Felder A, B und C geben.', 'Dazu je <b>1 Tropfen</b> Alkohol: A Propan-1-ol, B Propan-2-ol, C tert-Butanol.', 'Jedes Feld gut mischen, jedes mit einem <b>sauberen</b> Stäbchen.', 'Farbe <b>sofort</b> und nach <b>30 Minuten</b> eintragen. In der Wartezeit geht es mit den Aufgaben weiter.'] },
      { k: 'info', h: 'Farben lesen: Mangan verrät seine Oxidationszahl', html: `<div class="mn"><div style="--c:#7a2e8e"><b>{MnO4^-}</b><span>Permanganat</span><b>+VII</b><i>violett</i></div><div style="--c:#2f8f4e"><b>{MnO4^2-}</b><span>Manganat(VI)</span><b>+VI</b><i>grün</i></div><div style="--c:#3568b8"><b>{MnO4^3-}</b><span>Manganat(V)</span><b>+V</b><i>blau</i></div><div style="--c:#8a5a2b"><b>{MnO2}</b><span>Mangan(IV)-oxid</span><b>+IV</b><i>braun</i></div></div>
        <p>Je weiter die Farbe „nach unten“ wandert, desto mehr Elektronen hat das Mangan vom Alkohol aufgenommen.</p>
        <p class="note">Achtung: Ein Gemisch aus Violett und Grün sieht ebenfalls blau aus. Blau kann also auch bedeuten, dass erst ein Teil des Permanganats reagiert hat.</p>` },
      { k: 'task', t: 'pick', q: 'Auswertung: Bestimme die Oxidationszahl des Mangans.',
        items: [{ l: '{MnO4^-} (violett)', o: OX('+IV', '+VI', '+VII'), a: 2 }, { l: '{MnO4^2-} (grün)', o: OX('+IV', '+VI', '+VII'), a: 1 }, { l: '{MnO2} (braun)', o: OX('+II', '+IV', '+VI'), a: 1 }],
        ex: 'Rechnung für {MnO4^2-}: Mn + 4 · (−II) = −2, also Mn = +VI.' },
      { k: 'task', t: 'mc', q: 'Welche Teilgleichung beschreibt den Farbwechsel von Violett nach Braun in <b>alkalischer</b> Lösung?',
        opts: ['{MnO4^-} + 2 {H2O} + 3 {e^-} → {MnO2} + 4 {OH^-}', '{MnO4^-} + 4 {H^+} → {MnO2} + 2 {H2O} + 3 {e^-}', '{MnO4^-} + {e^-} → {MnO4^2-}', '{MnO2} + 4 {OH^-} → {MnO4^-} + 2 {H2O} + 3 {e^-}'], a: 0,
        fb: { 1: 'In alkalischer Lösung gleicht man mit {OH^-} aus. Außerdem müssen Elektronen aufgenommen werden.', 2: 'Das beschreibt den Wechsel von Violett nach Grün.', 3: 'Das ist die Gegenrichtung, also eine Oxidation.' }, ex: 'Mn: +VII → +IV, also 3 Elektronen. Ladungen: links −1 − 3 = −4, rechts −4.' },
      { k: 'task', t: 'mc', q: 'Bei einer Gruppe ändert sich die Farbe auch in Feld C. Was ist die beste Reaktion darauf?',
        opts: ['Verunreinigung prüfen, mit sauberem Material wiederholen', 'Das Ergebnis im Protokoll weglassen, weil es nicht zur Theorie passt und nur verwirrt', 'Schließen, dass tertiäre Alkohole doch zu Ketonen oxidiert werden', 'Mehr Permanganat zugeben, bis Feld C wieder violett ist'], a: 0,
        fb: { 1: 'Messwerte streicht man nicht einfach. Man sucht die Ursache und wiederholt.', 2: 'Dafür müsste eine C–C-Bindung brechen. Erst mögliche Fehlerquellen prüfen!', 3: 'Das verdeckt den Fehler nur.' }, ex: 'Das Reagenz ist stark verdünnt. Schon Spuren eines anderen Alkohols oder schmutzige Pipetten verändern die Farbe. Auch die Autoren der Anleitung berichten davon.' },
      { k: 'task', t: 'self', pts: 4, q: 'Erkläre in 3 bis 5 Sätzen, warum sich Propan-1-ol und tert-Butanol im Versuch unterschiedlich verhalten. Nutze Molekülbau und Oxidationszahlen.',
        check: [[1, 'Propan-1-ol ist primär, tert-Butanol ist tertiär.'], [1, 'In Propan-1-ol trägt das C-Atom mit der OH-Gruppe H-Atome. Es kann oxidiert werden (−I → +I im Propanal, +III in der Propansäure).'], [1, 'Permanganat-Ionen nehmen die Elektronen auf und werden reduziert. Deshalb ändert sich die Farbe.'], [1, 'In tert-Butanol trägt dieses C-Atom kein H-Atom, sondern drei C-Nachbarn. Es wird nicht oxidiert, die Lösung bleibt violett.']] },
    ],
  },
  {
    id: 'saeure', nr: 7, icon: '🍷', titel: 'Vom Wein zum Essig', kurz: 'Oxidation bis zur Carbonsäure mit Permanganat', min: 15,
    ziel: 'Du formulierst die Oxidation eines primären Alkohols zur Carbonsäure und gleichst die Elektronen zweier Teilgleichungen aus.',
    steps: [
      { k: 'info', h: 'Vier Elektronen statt zwei', html: `<p>Mit einem starken Oxidationsmittel wie Permanganat geht die Oxidation vom Alkohol über den Aldehyd bis zur Carbonsäure. Das C-Atom steigt von −I auf +III: <b>4 Elektronen</b>.</p>
        <div class="reihe">${MB('ethanol', { hl: MOL.ethanol.c, ox: 1 })}<span class="pf">➜</span>${MB('ethansaeure', { hl: MOL.ethansaeure.c, ox: 1 })}</div>
        <p>Das zweite O-Atom der Carboxygruppe kommt aus einem <b>Wasser-Molekül</b>:</p>${eq('{C2H5OH} + {H2O} → {CH3COOH} + 4 {H^+} + 4 {e^-}')}
        <h4>Zwei Teilgleichungen addieren</h4><p>Die Zahl der abgegebenen und aufgenommenen Elektronen muss gleich sein. Nutze das kleinste gemeinsame Vielfache.</p>
        <p><b>Beispiel Eisen:</b> {MnO4^-} + 8 {H^+} + 5 {e^-} → {Mn^2+} + 4 {H2O} nimmt 5 Elektronen auf, {Fe^2+} → {Fe^3+} + {e^-} gibt 1 ab. Also die Eisen-Gleichung mal 5:</p>${eq('{MnO4^-} + 8 {H^+} + 5 {Fe^2+} → {Mn^2+} + 4 {H2O} + 5 {Fe^3+}')}
        <div class="merk">Nach dem Addieren <b>kürzen</b>: Was links und rechts steht ({e^-}, {H^+}, {H2O}), wird gegeneinander aufgerechnet.</div>` },
      { k: 'lab', lab: 'redoxb', h: '🔬 Gleichungs-Waage für Profis', auftrag: 'Löse <b>mindestens 3 Gleichungen</b>. Bei der Gesamtgleichung helfen dir die Elektronenzahlen 4 und 5.' },
      { k: 'task', t: 'mc', q: 'Die Oxidation gibt 4 Elektronen ab, die Reduktion nimmt 5 Elektronen auf. Womit multiplizierst du?',
        opts: ['Oxidation mal 5, Reduktion mal 4', 'Oxidation mal 4, Reduktion mal 5', 'beide mal 20', 'Oxidation mal 1, Reduktion mal 1'], a: 0, fb: { 1: 'Das ergibt 16 und 25 Elektronen, also keinen Ausgleich.', 2: 'Nicht die Gleichungen mal 20, sondern auf insgesamt 20 Elektronen bringen.' }, ex: '5 · 4 = 20 und 4 · 5 = 20.' },
      { k: 'task', t: 'mc', q: 'Ethanol wird in eine schwefelsaure Permanganat-Lösung getropft. Die violette Farbe verblasst. Warum?',
        opts: ['Violette {MnO4^-}-Ionen werden zu nahezu farblosen {Mn^2+}-Ionen reduziert.', 'Ethanol verdünnt die Lösung so stark, dass man die Farbe nicht mehr sieht.', 'Violette {MnO4^-}-Ionen werden zu farblosen {Mn^2+}-Ionen oxidiert.', 'Die entstandene Ethansäure bleicht den violetten Farbstoff aus, ohne selbst zu reagieren.'], a: 0, fb: { 1: 'Ein Tropfen verdünnt kaum.', 2: 'Mn geht von +VII nach +II. Die Oxidationszahl sinkt: Das ist eine Reduktion.', 3: 'Säure ist schon vorher da und ändert die Farbe nicht.' } },
      { k: 'task', t: 'self', pts: 5, q: '<b>Propan-1-ol</b> wird mit Permanganat in saurer Lösung zu Propansäure oxidiert. Stelle Oxidationsteilgleichung und Gesamtgleichung auf Papier auf. Reduktion: {MnO4^-} + 8 {H^+} + 5 {e^-} → {Mn^2+} + 4 {H2O}',
        check: [[1, 'C-Atom: −I → +III'], [2, '{C2H5}–{CH2}–OH + {H2O} → {C2H5}–COOH + 4 {H^+} + 4 {e^-}'], [1, 'Elektronenausgleich: Oxidation mal 5, Reduktion mal 4 (20 {e^-})'], [1, '5 {C2H5}–{CH2}–OH + 4 {MnO4^-} + 12 {H^+} → 5 {C2H5}–COOH + 4 {Mn^2+} + 11 {H2O}']], ex: 'Kontrolle der Ladung: links −4 + 12 = +8, rechts 4 · (+2) = +8.' },
    ],
  },
  {
    id: 'kraefte', nr: 8, icon: '🌡️', titel: 'Kräfte-Labor', kurz: 'Funktionelle Gruppen und Siedetemperaturen', min: 15,
    ziel: 'Du erkennst funktionelle Gruppen und erklärst Siedetemperaturen mit zwischenmolekularen Wechselwirkungen.',
    steps: [
      { k: 'info', h: 'Gruppe bestimmt Kraft, Kraft bestimmt Siedetemperatur', html: `<table class="tab"><tr><th>Stoffklasse</th><th>funktionelle Gruppe</th><th>Kräfte zwischen den Molekülen</th></tr>
        <tr><td>Alkane</td><td>keine</td><td>nur Van-der-Waals-Kräfte</td></tr><tr><td>Aldehyde</td><td>Aldehydgruppe –CHO</td><td>+ Dipol-Dipol-Kräfte</td></tr><tr><td>Ketone</td><td>Ketogruppe &gt;C=O</td><td>+ Dipol-Dipol-Kräfte</td></tr><tr><td>Alkohole</td><td>Hydroxygruppe –OH</td><td>+ Wasserstoffbrücken</td></tr><tr><td>Carbonsäuren</td><td>Carboxygruppe –COOH</td><td>+ Wasserstoffbrücken, oft zwei zugleich (Dimer)</td></tr></table>
        <div class="reihe">${PAAR[1]}${PAAR[2]}${PAAR[3]}</div>
        <div class="merk"><b>Van-der-Waals-Kräfte wirken immer.</b> Vergleiche nur Moleküle mit ähnlicher molarer Masse. Dann gilt: je stärker die Anziehung, desto mehr Energie braucht man zum Trennen der Moleküle und desto höher ist die Siedetemperatur.</div>` },
      { k: 'lab', lab: 'siede', h: '🔬 Kräfte-Labor', auftrag: 'Bestimme für alle <b>fünf Stoffe</b> die Kräfte zwischen den Molekülen. Sage dann die Reihenfolge beim <b>Heizversuch</b> voraus.' },
      { k: 'task', t: 'cls', q: 'Welche Stoffklasse?', cats: KR,
        items: [['{CH3}–{CH2}–CHO', 2], ['{CH3}–{CH2}–COOH', 4], ['{CH3}–CO–{CH3}', 3], ['{CH3}–CH(OH)–{CH3}', 1], ['{CH3}–{(CH2)4}–{CH3}', 0]],
        ex: 'CHO steht für die Aldehydgruppe, nicht für eine OH-Gruppe. CO mitten in der Kette ist ein Keton.' },
      { k: 'task', t: 'match', src: 'nach einer Schulbuchaufgabe, Stoffe angepasst', q: 'Ordne die Siedetemperaturen zu.', pairs: [['2-Methylbutan-2-ol (verzweigt, 1 OH-Gruppe)', '102 °C'], ['Pentan-1-ol (unverzweigt, 1 OH-Gruppe)', '138 °C'], ['Butan-1,2,3,4-tetraol (4 OH-Gruppen)', '330 °C']],
        ex: 'Viele OH-Gruppen bilden viele Wasserstoffbrücken. Verzweigte Moleküle sind kompakter und haben eine kleinere Berührungsfläche, deshalb sind ihre Van-der-Waals-Kräfte schwächer.' },
      { k: 'task', t: 'gap', q: 'Musterantwort: Warum siedet Propan-1-ol (97 °C) höher als Propanon (56 °C)?',
        text: 'Beide Stoffe haben eine ähnliche [molare Masse|Dichte|Farbe], deshalb sind die Van-der-Waals-Kräfte [ähnlich stark|sehr verschieden]. Propanon-Moleküle sind wegen der Carbonylgruppe Dipole. Zwischen ihnen wirken zusätzlich [Dipol-Dipol-Kräfte|Wasserstoffbrücken|Ionenbindungen]. Propan-1-ol-Moleküle haben eine Hydroxygruppe und bilden [Wasserstoffbrücken|Elektronenpaarbindungen|keine Anziehung]. Diese sind [stärker|schwächer]. Um die Moleküle zu trennen, ist [mehr|weniger] Energie nötig, also ist die Siedetemperatur höher.',
        ex: 'Vollständig ist die Erklärung erst mit allen drei Teilen: Kräfte bei Stoff 1, Kräfte bei Stoff 2, Folge für die Siedetemperatur.' },
      { k: 'task', t: 'mc', q: 'Welches Stoffpaar unterscheidet sich <b>nicht</b> in der Art der zwischenmolekularen Kräfte?', opts: ['Propanal und Propanon', 'Butan und Propanal', 'Propanon und Propan-1-ol', 'Butan und Ethansäure'], a: 0, ex: 'Aldehyde und Ketone: bei beiden Van-der-Waals- und Dipol-Dipol-Kräfte.' },
    ],
  },
  {
    id: 'beweis', nr: 9, icon: '🕵️', titel: 'Beweis-Labor', kurz: 'Was beweist ein Nachweis wirklich?', min: 12,
    ziel: 'Du prüfst Aussagen mit Blind- und Vergleichsproben und planst aussagekräftige Nachweise.',
    steps: [
      { k: 'info', h: 'Drei Fragen an jeden Nachweis', html: `<ol class="rules"><li><b>Blindprobe:</b> Was passiert <b>ohne</b> den gesuchten Stoff? Ist das Ergebnis dasselbe, beweist der Test nichts.</li><li><b>Spezifisch?</b> Reagieren auch <b>andere</b> Stoffe so? Dann zeigt der Test nur eine Stoffgruppe oder Eigenschaft an.</li><li><b>Referenz:</b> Stimmt eine Eigenschaft der abgetrennten Probe mit der des <b>reinen Stoffs</b> überein?</li></ol>
        <table class="tab"><tr><th>Methode</th><th>zeigt</th></tr><tr><td>Universalindikator</td><td>nur: Lösung ist sauer, neutral oder alkalisch</td></tr><tr><td>Fehling-Probe</td><td>Stoffe mit Aldehydgruppe, nicht welcher Aldehyd</td></tr><tr><td>Geruch</td><td>Hinweis, aber subjektiv</td></tr><tr><td>Siedetemperatur des gereinigten Stoffs</td><td>typisch für einen Reinstoff, Vergleich mit Referenzwert</td></tr><tr><td>Chromatografie mit Referenz</td><td>trennt Gemische und vergleicht mit dem reinen Stoff</td></tr></table>` },
      { k: 'lab', lab: 'beweis', h: '🔬 Beweis oder Irrtum?', auftrag: 'Prüfe <b>mindestens 3 Behauptungen</b>. Führe erst Probe und Vergleichsversuche durch, dann urteile.' },
      { k: 'task', t: 'cls', q: 'Was zeigt eine stoffspezifische Eigenschaft und was nicht?', cats: ['stoffspezifisch', 'nicht spezifisch'],
        items: [['Siedetemperatur des abgetrennten Reinstoffs', 0], ['Lösung ist sauer', 1], ['Chromatogramm neben reiner Referenz', 0], ['positive Fehling-Probe', 1], ['brennbar', 1]] },
      { k: 'task', t: 'order', q: 'Baue ein gutes Urteil auf.', items: ['Was zeigt der Test wirklich?', 'Was zeigt die Vergleichsprobe?', 'Urteil: Ist die Aussage haltbar?', 'Besserer Nachweis mit Referenz und erwartetem Ergebnis'], ex: 'Das passt für fast jede Aufgabe mit „Beurteile“ und „Plane“.' },
    ],
  },
  {
    id: 'probe', nr: 10, icon: '🏁', titel: 'Generalprobe', kurz: 'Freie Antworten auf Papier, mit Erwartungshorizont', min: 50,
    ziel: 'Du formulierst vollständige Antworten und bewertest sie mit einem Erwartungshorizont.',
    steps: [
      { k: 'info', h: 'So läuft die Generalprobe', html: `<p class="lead">Papier, Stift, Periodensystem. Handy danach nur noch zum Vergleichen.</p><ol class="rules"><li>Aufgabe lesen, Operatoren unterstreichen.</li><li>Antwort <b>auf Papier</b> schreiben, Stichworte reichen nicht.</li><li>Erwartungshorizont öffnen und <b>ehrlich</b> abhaken, was wirklich dasteht.</li></ol><p>7 Aufgaben, zusammen 31 Punkte, Richtwert 45 bis 50 Minuten. Am Ende siehst du, welche Station du wiederholen solltest. Die Punkte sieht nur du, sie zählen nicht für die Note.</p>` },
      { k: 'task', t: 'self', pts: 5, zu: 'werkstatt', q: '<b>1 · Alkohole</b><br>Zeichne die Strukturformeln der zwei isomeren Alkohole mit der Summenformel {C3H8O} und <b>eines</b> tertiären Alkohols mit der Summenformel {C5H12O}. Gib ihre IUPAC-Namen an und ordne sie als primär, sekundär oder tertiär ein.',
        check: [[1.5, `drei richtige Strukturformeln <div class="reihe mini">${M('propan1ol')}${M('propan2ol')}${M('mebutan2ol')}</div>`], [1.5, 'Propan-1-ol, Propan-2-ol, 2-Methylbutan-2-ol'], [2, 'Propan-1-ol primär, Propan-2-ol sekundär, 2-Methylbutan-2-ol tertiär, passend zur Zahl der C-Nachbarn']] },
      { k: 'task', t: 'self', pts: 3, zu: 'kupfer', q: '<b>2 · Kupfernetz</b><br>Ein Kupferdrahtnetz wird in der Brennerflamme schwarz. Im Dampf von Propan-1-ol wird das heiße Netz wieder rotbraun, im Dampf von 2-Methylbutan-2-ol bleibt es schwarz. Deute die Beobachtungen.',
        check: [[1, 'Kupfer wird in der Flamme von Luftsauerstoff zu schwarzem Kupfer(II)-oxid oxidiert.'], [1, 'Propan-1-ol (primär) wird zu Propanal oxidiert, Kupfer(II)-oxid wird dabei zu Kupfer reduziert.'], [1, '2-Methylbutan-2-ol ist tertiär: kein H-Atom am C-Atom mit der OH-Gruppe, keine Oxidation.']] },
      { k: 'task', t: 'self', pts: 6, zu: 'redox', q: '<b>3 · Redoxschema</b><br>Stelle für die Reaktion von Propan-2-ol mit Kupfer(II)-oxid Oxidations- und Reduktionsteilgleichung und die Gesamtgleichung auf. Gib die Oxidationszahlen der Atome an, bei denen sie sich ändern, und benenne Oxidations- und Reduktionsmittel.',
        check: [[1, '{CH3}–CH(OH)–{CH3} → {CH3}–CO–{CH3} + 2 {H^+} + 2 {e^-}'], [1, 'CuO + 2 {H^+} + 2 {e^-} → Cu + {H2O}'], [1, '{CH3}–CH(OH)–{CH3} + CuO → {CH3}–CO–{CH3} + Cu + {H2O}'], [1, 'mittleres C-Atom: 0 → +II'], [1, 'Kupfer: +II → 0'], [1, 'Oxidationsmittel CuO, Reduktionsmittel Propan-2-ol']], ex: 'Mit {OH^-} ausgeglichene Teilgleichungen sind gleichwertig.' },
      { k: 'task', t: 'self', pts: 4, zu: 'fehling', q: '<b>4 · Zwei Isomere, eine Probe</b><br>Propanal und Propanon haben beide die Summenformel {C3H6O}. Nur Propanal ergibt mit Fehling-Lösung einen ziegelroten Niederschlag. Erkläre den Unterschied mithilfe von Oxidationszahlen und Molekülbau.',
        check: [[1, 'Propanal: C-Atom der Aldehydgruppe wird oxidiert, +I → +III.'], [1, 'Kupfer wird reduziert, +II in {Cu^2+} → +I in {Cu2O} (ziegelrot).'], [1, 'Propanon ist ein Keton: kein H-Atom am Carbonyl-C-Atom, nur C-Nachbarn.'], [1, 'Propanon wird unter diesen Bedingungen nicht oxidiert, also wird {Cu^2+} nicht reduziert. Die Lösung bleibt tiefblau.']] },
      { k: 'task', t: 'self', pts: 4, zu: 'kraefte', q: '<b>5 · Siedetemperaturen</b><br>Butan siedet bei −1 °C, Propanon bei 56 °C und Ethansäure bei 118 °C. Die molaren Massen sind fast gleich (58 bis 60 g/mol). Erkläre die Unterschiede.',
        check: [[1, 'Butan: unpolare Moleküle, nur Van-der-Waals-Kräfte.'], [1, 'Propanon: zusätzlich Dipol-Dipol-Kräfte durch die polare C=O-Gruppe.'], [1, 'Ethansäure: zusätzlich Wasserstoffbrücken über die Carboxygruppe, zwei je Molekülpaar.'], [1, 'Stärkere Anziehung: mehr Energie zum Trennen der Moleküle, also höhere Siedetemperatur.']] },
      { k: 'task', t: 'self', pts: 5, zu: 'saeure', q: '<b>6 · Ethanol im Alkoholtester</b><br>Ethanol wird von Permanganat-Ionen in saurer Lösung zu Ethansäure oxidiert. Formuliere die Oxidationsteilgleichung, stelle mit {MnO4^-} + 8 {H^+} + 5 {e^-} → {Mn^2+} + 4 {H2O} die Gesamtgleichung auf und erkläre die Farbänderung.',
        check: [[1, '{CH3}–{CH2}–OH + {H2O} → {CH3}–COOH + 4 {H^+} + 4 {e^-}'], [1, 'C-Atom: −I → +III, also 4 Elektronen'], [1, 'Ausgleich auf 20 Elektronen: Oxidation mal 5, Reduktion mal 4'], [1, '5 {CH3}–{CH2}–OH + 4 {MnO4^-} + 12 {H^+} → 5 {CH3}–COOH + 4 {Mn^2+} + 11 {H2O}'], [1, 'Violette {MnO4^-}-Ionen werden verbraucht, es entstehen nahezu farblose {Mn^2+}-Ionen.']] },
      { k: 'task', t: 'self', pts: 4, zu: 'beweis', q: '<b>7 · Nagellackentferner</b><br>Max testet einen Nagellackentferner: „Die Fehling-Probe bleibt blau. Also ist das Lösemittel Propanon.“ Beurteile die Aussage und plane einen aussagekräftigen Nachweis.',
        check: [[1, 'Die negative Probe zeigt nur: Es ist kein Aldehyd nachweisbar. Auch Wasser, Alkohole oder andere Ketone bleiben blau.'], [1, 'Urteil: Die Aussage ist so nicht haltbar, Propanon ist möglich, aber nicht bewiesen.'], [1, 'Plan: Lösemittel durch Destillation abtrennen und die Siedetemperatur messen (oder chromatografisch mit reinem Propanon vergleichen).'], [1, 'Erwartung: Siedetemperatur bei etwa 56 °C wie bei reinem Propanon spricht für Propanon.']] },
      { k: 'info', h: '📒 Merkkarte zum Ausdrucken', merk: true, html: `<div class="merkkarte"><h4>Vom Alkohol zur Carbonsäure</h4><ol>
        <li><b>Primär</b> (−I) → Aldehyd (+I) → Carbonsäure (+III). <b>Sekundär</b> (0) → Keton (+II). <b>Tertiär:</b> keine Oxidation.</li>
        <li><b>Oxidationszahl am C-Atom:</b> je H −I, je Bindung zu O +I, je C 0.</li>
        <li><b>CuO</b> (schwarz) + 2 {H^+} + 2 {e^-} → Cu (rotbraun) + {H2O}</li>
        <li><b>Fehling:</b> Aldehyd + {Cu^2+} (tiefblau) → Carboxylat + {Cu2O} (ziegelrot). Ketone reagieren nicht.</li>
        <li><b>Permanganat, sauer:</b> {MnO4^-} (violett) + 8 {H^+} + 5 {e^-} → {Mn^2+} (fast farblos) + 4 {H2O}</li>
        <li><b>Teilgleichung:</b> Stoffe → Oxidationszahlen → {e^-} → {H^+} oder {OH^-} → {H2O} → Kontrolle.</li>
        <li><b>Kräfte:</b> Van-der-Waals &lt; + Dipol-Dipol (C=O) &lt; + Wasserstoffbrücken (O–H), bei ähnlicher molarer Masse.</li>
        <li><b>Nachweis:</b> Blindprobe? Spezifisch? Vergleich mit Referenz?</li></ol></div>` },
    ],
  },
];

// Freischaltung: alles offen, die Reihenfolge ist nur eine Empfehlung
export const FREI = Object.fromEntries(STATIONEN.map((s) => [s.id, []]));

export const LEVEL = [
  [0, 'Laborpraktikant:in', '🥼'], [150, 'Molekül-Baumeister:in', '🧩'], [350, 'Elektronen-Zähler:in', '🔢'],
  [650, 'Redox-Schmied:in', '⚖️'], [1000, 'Nachweis-Detektiv:in', '🕵️'], [1500, 'Klausur-Profi', '🏆'],
];

// ---------------------------------------------------------------------
//  Beweis-Labor
// ---------------------------------------------------------------------
export const BEWEISE = [
  { id: 'wasser', t: 'Wasser am Kupferblech', claim: 'Beim Versuch mit Ethanol und Kupfer(II)-oxid färbt sich Wassertestpapier über dem Glas blau. Also ist bei der Reaktion Wasser entstanden.',
    runs: [['Probe: heißes Kupfer(II)-oxid im Dampf von Brennspiritus', 'Testpapier blau', '#3568b8'], ['Blindprobe: nur Brennspiritusdampf, ohne Kupfer(II)-oxid', 'Testpapier blau', '#3568b8'], ['Vergleich: wasserfreies Ethanol, ohne Kupfer(II)-oxid', 'Testpapier bleibt hell', '#e9edd2']],
    urteil: ['Nicht haltbar: Auch ohne Reaktion wird das Papier blau, weil Brennspiritus schon Wasser enthält.', 'Haltbar: Das Papier wird blau, und laut Gleichung entsteht Wasser.', 'Widerlegt: Bei der Reaktion entsteht nachweislich kein Wasser.'],
    besser: ['Versuch mit wasserfreiem Ethanol und trockenem Gerät wiederholen. Wird das Papier nur mit Kupfer(II)-oxid blau, ist Wasser entstanden.', 'Mehr Brennspiritus verwenden, damit das Papier kräftiger blau wird.', 'Universalindikator nehmen, denn Wasser ist neutral.'] },
  { id: 'essig', t: 'Säure im alten Wein', claim: 'Der offene Wein färbt Universalindikatorpapier rot. Also ist Ethansäure entstanden.',
    runs: [['Probe: Wein, drei Wochen offen', 'Papier rot', '#c8402f'], ['Blindprobe: frisch geöffneter Wein', 'Papier rot', '#cf5136'], ['Vergleich: Zitronensaft', 'Papier rot', '#c8402f']],
    urteil: ['Nicht haltbar: Schon frischer Wein ist sauer, und der Indikator unterscheidet Säuren nicht.', 'Haltbar: Rotes Indikatorpapier zeigt eindeutig Ethansäure an.', 'Widerlegt: In offenem Wein kann keine Ethansäure entstehen.'],
    besser: ['Säure durch Destillation abtrennen und die Siedetemperatur mit der von reiner Ethansäure (118 °C) vergleichen.', 'Den pH-Wert mit einem genaueren pH-Meter messen.', 'Mehr Wein auf das Papier tropfen und länger warten.'] },
  { id: 'aldehyd', t: 'Fehling-Probe und Propanal', claim: 'Die Fehling-Probe ist ziegelrot. Also enthält die Flasche Propanal.',
    runs: [['Probe: Inhalt der Flasche', 'ziegelroter Niederschlag', '#b5452c'], ['Blindprobe: Wasser', 'bleibt tiefblau', '#2446a8'], ['Vergleich: reines Ethanal', 'ziegelroter Niederschlag', '#b5452c']],
    urteil: ['Teilweise haltbar: Die Probe zeigt einen Aldehyd an, aber nicht, dass es Propanal ist.', 'Haltbar: Die Blindprobe bleibt blau, also ist es sicher Propanal.', 'Nicht haltbar: Fehling reagiert mit jedem Stoff, sogar mit Wasser.'],
    besser: ['Siedetemperatur des gereinigten Stoffs messen und mit Propanal (48 °C) und Ethanal (20 °C) vergleichen.', 'Die Fehling-Probe mit mehr Lösung wiederholen.', 'Prüfen, ob die Flüssigkeit brennbar ist.'] },
  { id: 'alkohol', t: 'Permanganat und Traubensaft', claim: 'Das Getränk entfärbt saure Permanganat-Lösung. Also enthält es Ethanol.',
    runs: [['Probe: Getränk', 'violett → farblos', '#f3edf4'], ['Blindprobe: Wasser', 'bleibt violett', '#7a2e8e'], ['Vergleich: alkoholfreier Traubensaft', 'violett → farblos', '#f3edf4']],
    urteil: ['Nicht haltbar: Auch andere oxidierbare Stoffe wie die in Traubensaft entfärben Permanganat.', 'Haltbar: Wasser entfärbt nicht, also kann es nur Ethanol sein.', 'Widerlegt: Ethanol reagiert nicht mit Permanganat.'],
    besser: ['Getränk destillieren und prüfen, ob bei etwa 78 °C eine Flüssigkeit wie reines Ethanol übergeht.', 'Stärker konzentrierte Permanganat-Lösung verwenden.', 'Den Versuch zweimal wiederholen und den Mittelwert bilden.'] },
];

// ---------------------------------------------------------------------
//  Fragenpool für Duell, Schatzsuche und Exitticket (erste Option = richtig)
// ---------------------------------------------------------------------
export const FRAGEN = [
  ['Welche funktionelle Gruppe haben Alkohole?', ['Hydroxygruppe –OH', 'Carboxygruppe –COOH', 'Aldehydgruppe –CHO', 'Ketogruppe >C=O']],
  ['Welche funktionelle Gruppe haben Carbonsäuren?', ['Carboxygruppe –COOH', 'Hydroxygruppe –OH', 'Aldehydgruppe –CHO', 'Ketogruppe >C=O']],
  ['Wozu wird ein sekundärer Alkohol oxidiert?', ['Keton', 'Aldehyd', 'Carbonsäure', 'Alkan']],
  ['Wozu wird ein primärer Alkohol zuerst oxidiert?', ['Aldehyd', 'Keton', 'Alkan', 'tertiärer Alkohol']],
  ['Welcher Alkohol wird von CuO nicht oxidiert?', ['2-Methylbutan-2-ol', 'Pentan-1-ol', 'Propan-2-ol', 'Ethanol']],
  ['Welche Farbe hat Kupfer(II)-oxid?', ['schwarz', 'rotbraun', 'ziegelrot', 'tiefblau']],
  ['Welche Farbe hat Kupfer(I)-oxid bei der Fehling-Probe?', ['ziegelrot', 'schwarz', 'tiefblau', 'violett']],
  ['Was weist die Fehling-Probe nach?', ['Aldehyde', 'Ketone', 'tertiäre Alkohole', 'Alkane']],
  ['Oxidationszahl des C-Atoms mit der OH-Gruppe in Ethanol?', ['−I', '+I', '0', '+III']],
  ['Oxidationszahl des mittleren C-Atoms in Propan-2-ol?', ['0', '−I', '+I', '+II']],
  ['Oxidationszahl des Carbonyl-C-Atoms in Propanon?', ['+II', '0', '+I', '+III']],
  ['Oxidationszahl des C-Atoms der Aldehydgruppe?', ['+I', '−I', '+II', '+III']],
  ['Oxidationszahl des C-Atoms der Carboxygruppe in Ethansäure?', ['+III', '+I', '+II', '+IV']],
  ['Oxidationszahl von Mn in {MnO4^-}?', ['+VII', '+IV', '+II', '−I']],
  ['Oxidationszahl von Cu in {Cu2O}?', ['+I', '+II', '0', '−I']],
  ['Oxidationszahl von Cu in CuO?', ['+II', '+I', '0', '−II']],
  ['Was passiert mit dem Oxidationsmittel?', ['Es wird reduziert.', 'Es wird oxidiert.', 'Es bleibt unverändert.', 'Es gibt Elektronen ab.']],
  ['Was passiert bei einer Oxidation?', ['Elektronenabgabe', 'Elektronenaufnahme', 'Protonenaufnahme', 'Neutronenabgabe']],
  ['Alkohol reagiert mit CuO. Wer ist das Reduktionsmittel?', ['der Alkohol', 'CuO', 'Cu', 'Wasser']],
  ['Wie viele Elektronen gibt ein Alkohol-Molekül auf dem Weg zum Aldehyd ab?', ['2', '1', '4', '5']],
  ['Wie viele Elektronen gibt ein Ethanol-Molekül auf dem Weg zur Ethansäure ab?', ['4', '2', '5', '1']],
  ['Was darf in der Gesamtgleichung nie stehen?', ['{e^-}', '{H2O}', 'Cu', '{Mn^2+}']],
  ['Womit gleicht man Ladungen im basischen Milieu aus?', ['{OH^-}', '{H^+}', '{Na^+}', '{e^-}']],
  ['{MnO4^-} wird in saurer Lösung zu …', ['{Mn^2+}, nahezu farblos', '{MnO2}, violett', '{MnO4^2-}, farblos', 'Mn, rotbraun']],
  ['Welcher Stoff siedet am höchsten?', ['Ethansäure', 'Propanon', 'Propanal', 'Butan']],
  ['Welcher Stoff siedet am niedrigsten?', ['Butan', 'Propanal', 'Propan-1-ol', 'Ethansäure']],
  ['Zwischen welchen Molekülen gibt es Wasserstoffbrücken?', ['Propan-1-ol', 'Propanon', 'Propanal', 'Butan']],
  ['Welche Kräfte wirken zwischen allen Molekülen?', ['Van-der-Waals-Kräfte', 'Wasserstoffbrücken', 'Dipol-Dipol-Kräfte', 'Ionenbindungen']],
  ['Was sind Isomere?', ['gleiche Summenformel, anderer Bau', 'gleiche Siedetemperatur', 'gleiche Stoffklasse', 'gleicher Name']],
  ['Welcher Stoff ist ein Isomer von Propanal?', ['Propanon', 'Propan-1-ol', 'Propansäure', 'Propan']],
  ['Wie viele Alkohole gibt es mit der Summenformel {C3H8O}?', ['2', '1', '3', '4']],
  ['Was ist Pentan-3-ol?', ['ein sekundärer Alkohol', 'ein primärer Alkohol', 'ein tertiärer Alkohol', 'ein Keton']],
  ['Was ist 3-Methylbutan-1-ol?', ['ein primärer Alkohol', 'ein sekundärer Alkohol', 'ein tertiärer Alkohol', 'ein Aldehyd']],
  ['Wozu dient eine Blindprobe?', ['Sie zeigt das Ergebnis ohne den gesuchten Stoff.', 'Sie macht die Farbe kräftiger.', 'Sie ersetzt die Messung.', 'Sie wird mit geschlossenen Augen durchgeführt.']],
  ['Was zeigt rotes Universalindikatorpapier?', ['Die Lösung ist sauer.', 'Es ist Ethansäure da.', 'Es ist ein Aldehyd da.', 'Die Lösung ist alkalisch.']],
  ['Was passt am besten als Identitätsnachweis für eine Flüssigkeit?', ['Siedetemperatur mit Referenz vergleichen', 'Farbe ansehen', 'pH-Wert messen', 'Brennprobe']],
  ['Warum reagiert Propanon nicht mit Fehling-Lösung?', ['kein H-Atom am Carbonyl-C-Atom', 'keine C=O-Gruppe', 'zu hohe Siedetemperatur', 'nicht wasserlöslich']],
  ['Das Kupferblech wird in der Flamme schwarz. Was passiert?', ['Cu wird oxidiert.', 'Cu wird reduziert.', 'CuO wird reduziert.', 'Cu schmilzt.']],
  ['Kupferblech: schwarz → rotbraun. Was passiert?', ['CuO wird zu Cu reduziert.', 'Cu wird zu CuO oxidiert.', 'CuO schmilzt.', 'Cu wird zu {Cu2O} oxidiert.']],
  ['„Beschreibe“ heißt:', ['Beobachtetes schildern ohne Deutung', 'Ursachen nennen', 'ein Urteil fällen', 'eine Gleichung aufstellen']],
];
