// Moleküle: Aufbau, Strukturformel (SVG), Oxidationszahlen, Namen isomerer Alkohole
// Alles wird aus dem Molekülgraphen berechnet, nichts ist von Hand eingetragen.

const EN = { H: 2.2, C: 2.6, O: 3.4 };
export const ROEM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const roem = (n) => (n === 0 ? '0' : (n > 0 ? '+' : '−') + ROEM[Math.abs(n)]);

// Kette mit n C-Atomen. C1 steht rechts. Optionen: oh/co (Position), me ([Positionen]), end: 'al' | 'saeure'
function kette(n, { oh, co, me = [], end } = {}) {
  const atoms = [], bonds = [], x = {}, q = (p) => me.includes(p);
  x[n] = 0;
  for (let p = n - 1; p >= 1; p--) x[p] = x[p + 1] + (q(p) || q(p + 1) ? 1.75 : 1.08);
  const idx = {};
  for (let p = n; p >= 1; p--) { idx[p] = atoms.push(['C', x[p], 0]) - 1; if (p < n) bonds.push([idx[p + 1], idx[p], 1]); }
  const add = (el, px, py, to, o = 1) => { const i = atoms.push([el, px, py]) - 1; bonds.push([to, i, o]); return i; };
  if (oh) { if (oh === 1) add('O', x[1] + 1.08, 0, idx[1]); else add('O', x[oh], -1.08, idx[oh]); }
  if (co) add('O', x[co], -1.08, idx[co], 2);
  if (end) add('O', x[1], -1.08, idx[1], 2);
  if (end === 'saeure') add('O', x[1] + 1.08, 0, idx[1]);
  const seen = {};
  me.forEach((p) => { seen[p] = (seen[p] || 0) + 1; add('C', x[p], seen[p] === 1 ? 1.08 : -1.08, idx[p]); });
  return { atoms, bonds, c: idx[oh || co || 1] };
}

const K = { alkan: 'Alkan', prim: 'primärer Alkohol', sek: 'sekundärer Alkohol', tert: 'tertiärer Alkohol', al: 'Aldehyd', on: 'Keton', saeure: 'Carbonsäure' };
export const KLASSE = K;
const def = (name, k, hs, n, o) => ({ name, k, hs, ...kette(n, o) });
export const MOL = {
  methan: def('Methan', 'alkan', '{CH4}', 1),
  methanol: def('Methanol', 'prim', '{CH3}–OH', 1, { oh: 1 }),
  methanal: def('Methanal', 'al', 'H–CHO', 1, { end: 'al' }),
  methansaeure: def('Methansäure', 'saeure', 'H–COOH', 1, { end: 'saeure' }),
  ethanol: def('Ethanol', 'prim', '{CH3}–{CH2}–OH', 2, { oh: 1 }),
  ethanal: def('Ethanal', 'al', '{CH3}–CHO', 2, { end: 'al' }),
  ethansaeure: def('Ethansäure', 'saeure', '{CH3}–COOH', 2, { end: 'saeure' }),
  propan: def('Propan', 'alkan', '{CH3}–{CH2}–{CH3}', 3),
  propan1ol: def('Propan-1-ol', 'prim', '{CH3}–{CH2}–{CH2}–OH', 3, { oh: 1 }),
  propan2ol: def('Propan-2-ol', 'sek', '{CH3}–CH(OH)–{CH3}', 3, { oh: 2 }),
  propanal: def('Propanal', 'al', '{CH3}–{CH2}–CHO', 3, { end: 'al' }),
  propanon: def('Propanon', 'on', '{CH3}–CO–{CH3}', 3, { co: 2 }),
  propansaeure: def('Propansäure', 'saeure', '{CH3}–{CH2}–COOH', 3, { end: 'saeure' }),
  butan: def('Butan', 'alkan', '{CH3}–{CH2}–{CH2}–{CH3}', 4),
  tertbutanol: def('2-Methylpropan-2-ol', 'tert', '{(CH3)3}C–OH', 3, { oh: 2, me: [2] }),
  pentan1ol: def('Pentan-1-ol', 'prim', '{CH3}–{(CH2)4}–OH', 5, { oh: 1 }),
  pentan2ol: def('Pentan-2-ol', 'sek', '{CH3}–CH(OH)–{CH2}–{CH2}–{CH3}', 5, { oh: 2 }),
  pentan3ol: def('Pentan-3-ol', 'sek', '{CH3}–{CH2}–CH(OH)–{CH2}–{CH3}', 5, { oh: 3 }),
  pentanal: def('Pentanal', 'al', '{CH3}–{(CH2)3}–CHO', 5, { end: 'al' }),
  pentan3on: def('Pentan-3-on', 'on', '{CH3}–{CH2}–CO–{CH2}–{CH3}', 5, { co: 3 }),
  mebutan2ol: def('2-Methylbutan-2-ol', 'tert', '{(CH3)2}C(OH)–{CH2}–{CH3}', 4, { oh: 2, me: [2] }),
  mebutan1ol: def('3-Methylbutan-1-ol', 'prim', '{(CH3)2}CH–{CH2}–{CH2}–OH', 4, { oh: 1, me: [3] }),
  hexan: def('Hexan', 'alkan', '{CH3}–{(CH2)4}–{CH3}', 6),
};

// Bindungsordnungssumme, H-Anzahl, Oxidationszahl eines schweren Atoms
const VAL = { C: 4, O: 2 };
export function hCount(m, i) { return VAL[m.atoms[i][0]] - m.bonds.reduce((s, [a, b, o]) => s + (a === i || b === i ? o : 0), 0); }
export function oxz(m, i) {
  const el = m.atoms[i][0]; let z = 0;
  m.bonds.forEach(([a, b, o]) => { if (a !== i && b !== i) return; const el2 = m.atoms[a === i ? b : a][0]; if (EN[el2] > EN[el]) z += o; if (EN[el2] < EN[el]) z -= o; });
  return z - hCount(m, i); // C und O sind beide elektronegativer als H
}
export function bindungen(m, i) { // Nachbarn mit Beitrag zur Oxidationszahl
  const el = m.atoms[i][0], out = [];
  m.bonds.forEach(([a, b, o]) => { if (a === i || b === i) { const e2 = m.atoms[a === i ? b : a][0]; out.push({ el: e2, o, z: EN[e2] > EN[el] ? o : EN[e2] < EN[el] ? -o : 0 }); } });
  for (let k = 0; k < hCount(m, i); k++) out.push({ el: 'H', o: 1, z: -1 });
  return out;
}
export function summe(m) {
  let c = 0, hh = 0, o = 0;
  m.atoms.forEach((a, i) => { if (a[0] === 'C') c++; else o++; hh += hCount(m, i); });
  return `C${c > 1 ? c : ''}H${hh}${o ? 'O' + (o > 1 ? o : '') : ''}`;
}

// ---------------------------------------------------------------------
//  Strukturformel mit freien Elektronenpaaren
//  opt: hl (Atomindex markieren) · ox (Oxidationszahl am markierten Atom) · frage ('?' statt Zahl) · e (Elektronenpaare zuordnen) · w (max. Breite)
// ---------------------------------------------------------------------
const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
export function molSVG(m, opt = {}) {
  if (typeof m === 'string') m = MOL[m];
  const S = 46, HD = .78, at = m.atoms.map((a) => a.slice()), bd = m.bonds.map((b) => b.slice()), lp = [];
  m.atoms.forEach(([el, x, y], i) => {
    const used = []; let dbl = null;
    m.bonds.forEach(([a, b, o]) => { if (a !== i && b !== i) return; const n = m.atoms[a === i ? b : a]; const dx = n[1] - x, dy = n[2] - y; const d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; used.push(d); if (o === 2) dbl = d; });
    let free = DIRS.filter((d) => !used.some((u) => u[0] === d[0] && u[1] === d[1]));
    if (el === 'O') { const opp = [-used[0][0], -used[0][1]]; free.sort((p, q) => (q[0] === opp[0] && q[1] === opp[1]) - (p[0] === opp[0] && p[1] === opp[1])); }
    for (let k = 0; k < hCount(m, i); k++) { const d = free.shift(); const j = at.push(['H', x + d[0] * HD, y + d[1] * HD]) - 1; bd.push([i, j, 1]); }
    if (el === 'O') {
      if (dbl) [[-1, dbl[1] ? -dbl[1] : 0], [1, dbl[1] ? -dbl[1] : 0]].forEach(([a, b]) => lp.push([x + a * .27, y + b * .2, a * b > 0 ? -45 : 45]));
      else free.slice(0, 2).forEach((d) => lp.push([x + d[0] * .33, y + d[1] * .33, d[0] ? 90 : 0]));
    }
  });
  const xs = at.map((a) => a[1]), ys = at.map((a) => a[2]), pad = .5, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, W = (Math.max(...xs) + pad - x0) * S, H = (Math.max(...ys) + pad - y0) * S;
  const X = (v) => +((v - x0) * S).toFixed(1), Y = (v) => +((v - y0) * S).toFixed(1);
  const col = { C: '#34302c', H: '#75695d', O: '#c0392b' };
  let s = '';
  if (opt.hl != null) s += `<circle cx="${X(at[opt.hl][1])}" cy="${Y(at[opt.hl][2])}" r="17" fill="#fdeab4" stroke="#e0a326" stroke-width="2"/>`;
  bd.forEach(([a, b, o]) => {
    const [, x1, y1] = at[a], [, x2, y2] = at[b], l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, g = .23;
    (o === 2 ? [-.06, .06] : [0]).forEach((k) => { s += `<line x1="${X(x1 + ux * g - uy * k)}" y1="${Y(y1 + uy * g + ux * k)}" x2="${X(x2 - ux * g - uy * k)}" y2="${Y(y2 - uy * g + ux * k)}" stroke="#4a4541" stroke-width="2.2" stroke-linecap="round"/>`; });
    if (opt.e && (a === opt.hl || b === opt.hl)) {
      const other = a === opt.hl ? b : a, z = EN[at[other][0]] - EN[at[opt.hl][0]], f = (a === opt.hl ? 1 : -1) * (z > 0 ? .17 : z < 0 ? -.17 : 0);
      for (let k = 0; k < o; k++) { const off = o === 2 ? (k ? .17 : -.17) : 0, cx = (x1 + x2) / 2 + ux * f * l - uy * off, cy = (y1 + y2) / 2 + uy * f * l + ux * off; s += [-.06, .06].map((t) => `<circle cx="${X(cx - uy * t)}" cy="${Y(cy + ux * t)}" r="3.4" fill="${z > 0 ? '#c0392b' : z < 0 ? '#2f7d3a' : '#e0a326'}"/>`).join(''); }
    }
  });
  lp.forEach(([x, y, r]) => { s += `<line x1="-6" x2="6" y1="0" y2="0" transform="translate(${X(x)} ${Y(y)}) rotate(${r})" stroke="#c0392b" stroke-width="2.2" stroke-linecap="round"/>`; });
  at.forEach(([el, x, y]) => { s += `<text x="${X(x)}" y="${Y(y) + 6}" text-anchor="middle" fill="${col[el]}" font-size="${el === 'H' ? 15 : 18}" font-weight="900">${el}</text>`; });
  if (opt.hl != null && (opt.ox || opt.frage)) { const t = opt.frage ? '?' : roem(oxz(m, opt.hl)); s += `<g transform="translate(${X(at[opt.hl][1]) + 21} ${Y(at[opt.hl][2]) - 19})"><rect x="-17" y="-10" width="34" height="20" rx="10" fill="#e0a326"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#34302c">${t}</text></g>`; }
  return `<svg class="mol" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="max-width:${Math.min(opt.w || 999, W * (opt.z || .82)).toFixed(0)}px" role="img" aria-label="${opt.still ? 'Strukturformel' : 'Strukturformel von ' + (m.name || 'Molekül')}">${s}</svg>`;
}

// ---------------------------------------------------------------------
//  Molekül-Werkstatt: Alkohol am Graphen erkennen
//  g = { atoms: [['C'|'O', …]], bonds: [[i, j]] } (nur Einfachbindungen, Baum)
// ---------------------------------------------------------------------
function code(adj, i, p) { return '(' + adj[i].filter((j) => j !== p).map((j) => code(adj, j, i)).sort().join('') + ')'; }
function schluessel(g) {
  const adj = g.atoms.map(() => []); g.bonds.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const o = g.atoms.findIndex((a) => a[0] === 'O'), c = adj[o][0], cadj = adj.map((l) => l.filter((j) => g.atoms[j][0] === 'C'));
  return { key: code(cadj, c, -1), grad: cadj[c].length };
}
export const ALKOHOLE = [
  ['Methanol', 1, 1, []], ['Ethanol', 2, 1, []], ['Propan-1-ol', 3, 1, []], ['Propan-2-ol', 3, 2, []],
  ['Butan-1-ol', 4, 1, []], ['Butan-2-ol', 4, 2, []], ['2-Methylpropan-1-ol', 3, 1, [2]], ['2-Methylpropan-2-ol', 3, 2, [2]],
  ['Pentan-1-ol', 5, 1, []], ['Pentan-2-ol', 5, 2, []], ['Pentan-3-ol', 5, 3, []], ['2-Methylbutan-1-ol', 4, 1, [2]], ['3-Methylbutan-1-ol', 4, 1, [3]],
  ['2-Methylbutan-2-ol', 4, 2, [2]], ['3-Methylbutan-2-ol', 4, 2, [3]], ['2,2-Dimethylpropan-1-ol', 3, 1, [2, 2]],
].map(([name, n, oh, me]) => { const m = kette(n, { oh, me }), s = schluessel(m); return { name, n: n + me.length, ...s }; });
export const GRAD = ['primär', 'primär', 'sekundär', 'tertiär'];
export function erkenne(g) { // -> { art, name, grad, formel }
  const nO = g.atoms.filter((a) => a[0] === 'O').length;
  const formel = summe({ atoms: g.atoms, bonds: g.bonds.map(([a, b]) => [a, b, 1]) });
  if (!nO) return { art: 'alkan', formel };
  const o = g.atoms.findIndex((a) => a[0] === 'O');
  if (g.bonds.filter(([a, b]) => a === o || b === o).length > 1) return { art: 'ether', formel };
  const { key, grad } = schluessel(g), f = ALKOHOLE.find((a) => a.key === key);
  return { art: 'alkohol', formel, key, grad: GRAD[grad], name: f?.name };
}
