// Makes crosswords for Kryssord, as dense as it can: many crossings and little empty space. From
// the repo root:
//   node tools/make-kryssord.mjs [--count 3] [--words 16] [--size 11] [--seconds 20] [--seed 1] [--append]
// The words come from a pool: the other modes' data (capitals and countries in FLAGG, rivers in
// ELVER, MGP, Hotel Cæsar, the government, the bydeler and the T-bane stations), with the clue made
// from the same data, and the extra words in tools/kryssord-ord.txt. Words already in
// data/kryssord.js are left out, and so are those used earlier in the same run, so every
// crossword gets new ones. No group of categories takes more than a quarter of a crossword (the
// capitals and the countries are one group), so the clues are mixed.
// The search is a beam search: it keeps the best layouts so far (--beam), and grows each with
// every word that can cross it, scored by crossings, letters and the size of the grid; then it
// starts again with a new seed until the time (--seconds) is up, and keeps the best. --size is
// the most cells across and down (11 fits a phone); --words how many words.
// It prints each crossword, and with --append writes it at the end of KRYSSORD in data/kryssord.js
// with the next id. Check with node tools/check-kryssord.mjs, and read the clues before publishing.
import { readFileSync, writeFileSync } from 'node:fs';

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i < 0 ? def : process.argv[i + 1]; };
const COUNT = +arg('count', 1), WORDS = +arg('words', 16), SIZE = +arg('size', 11), SECONDS = +arg('seconds', 20);
const BEAM = +arg('beam', 30), APPEND = process.argv.includes('--append');
let seed = +arg('seed', 1);
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };   // repeatable

// ---- The pool ----
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const D = new Function('L', ['data/flagg.js', 'data/elver.js', 'data/mgp.js', 'data/caesar.js', 'data/statsrad.js', 'data/bydeler.js', 'data/tbane.js', 'data/kryssord.js'].map(read).join('\n')
  + '\nreturn {FLAGG, ELVER, MGP, CAESAR, STATSRAD, OLD, TBANE, KRYSSORD};')((nb, nn) => ({ nb, nn }));
const nb = x => typeof x === 'object' ? x.nb : x, nn = x => typeof x === 'object' ? x.nn : x;
const up = s => s.toLocaleUpperCase('nb');
const ok = s => /^[A-ZÆØÅ]{3,}$/.test(s);
const gen = s => /[sxz]$/.test(s) ? s + '\'' : s + 's';   // bokmål genitive
const pool = new Map();   // answer -> {a, nb, nn, cat}; the first one in wins
const add = (a, cat, cb, cn = cb) => { a = up(a); if (ok(a) && !pool.has(a)) pool.set(a, { a, cat, nb: cb, nn: cn }); };

for (const l of read('tools/kryssord-ord.txt').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue;
  const [a, cat, cb, cn] = l.split('|'); add(a, cat, cb, cn || cb);
}
for (const f of D.FLAGG) {
  if (!f.k) continue;
  add(f.k, 'hovedstad', `Hovedstaden i ${nb(f.n)}`, `Hovudstaden i ${nn(f.n)}`);
  if (nb(f.n) === nn(f.n)) add(nb(f.n), 'land', `Landet med hovedstaden ${f.k}`, `Landet med hovudstaden ${f.k}`);
}
for (const e of D.ELVER) {
  // The best known city (cq) on no other river in the list, or else two of them
  const known = e.cq || e.c, only = known.filter(c => !D.ELVER.some(o => o !== e && o.c.includes(c)));
  const by = only.length ? only[0] : known.slice(0, 2).join(' og ');
  add(e.n, 'elv', `Elva gjennom ${by}`);
}
// Only artists with a one-word name: from a longer one there is no telling a surname (Alexander
// Rybak) from a band (Wig Wam) or a first name (Carl Espen)
for (const m of D.MGP) {
  const s = nb(m.s);
  if (m.a.includes(' ')) continue;
  if (m.e === 'x') add(m.a, 'mgp', `Vant MGP i ${m.y} med «${s}», men Eurovision ble avlyst`, `Vann MGP i ${m.y} med «${s}», men Eurovision vart avlyst`);
  else add(m.a, 'mgp', `Sang for Norge i Eurovision i ${m.y} med «${s}»`, `Song for Noreg i Eurovision i ${m.y} med «${s}»`);
}
for (const c of D.CAESAR.filter(c => c.top)) {
  add(c.r.split(' ')[0], 'caesar', `${gen(c.a)} rolle i Hotel Cæsar (fornavn)`, `Rolla til ${c.a} i Hotel Cæsar (førenamn)`);
  add(c.a.split(' ').at(-1), 'caesar', `Spilte ${c.r} i Hotel Cæsar (etternavn)`, `Spelte ${c.r} i Hotel Cæsar (etternamn)`);
}
for (const s of D.STATSRAD) add(s.n.split(' ').at(-1), 'regjering', `${nb(s.p)} (etternavn)`, `${nn(s.p)} (etternamn)`);
for (const b of D.OLD) {
  const parts = nb(b.note).replace(/\.$/, '').split(/, | og /).filter(p => p !== b.name);
  add(b.name, 'bydel', `Oslo-bydel med ${parts[0]} og ${parts[1]}`);
}
for (const dirs of Object.values(D.TBANE.lines)) for (const seq of dirs) seq.forEach((i, j) => {
  if (j && j < seq.length - 1) { const n = D.TBANE.st; add(n[i][0], 'tbane', `T-banestasjon mellom ${n[seq[j - 1]][0]} og ${n[seq[j + 1]][0]}`); }
});

const used = new Set(D.KRYSSORD.flatMap(k => k.words.map(o => o.a)));
console.log(`${pool.size} ord i poolen, ${[...pool.keys()].filter(a => used.has(a)).length} av dem er brukt fra før`);

// ---- The search ----
// A layout: cells 'x,y' -> {ch, dirs}, the words placed, and its bounding box
function place(s, w, x, y, d) {
  const cells = new Map(s.cells), dx = d === 'a' ? 1 : 0, dy = 1 - dx;
  [...w.a].forEach((ch, i) => { const k = `${x + dx * i},${y + dy * i}`, c = cells.get(k); cells.set(k, { ch, dirs: (c ? c.dirs : '') + d }); });
  const n = [...w.a].length;
  const box = [Math.min(s.box[0], x), Math.min(s.box[1], y), Math.max(s.box[2], x + dx * (n - 1)), Math.max(s.box[3], y + dy * (n - 1))];
  const g = group(w.cat), cats = { ...s.cats, [g]: (s.cats[g] || 0) + 1 };
  return { cells, words: [...s.words, { w, x, y, d }], box, cats, cross: s.cross, used: new Set(s.used).add(w.a) };
}
// How many letters word w crosses if put at x, y in direction d; -1 if it can't go there
function fits(s, w, x, y, d) {
  const L = [...w.a], dx = d === 'a' ? 1 : 0, dy = 1 - dx, g = k => s.cells.get(k);
  if (g(`${x - dx},${y - dy}`) || g(`${x + dx * L.length},${y + dy * L.length}`)) return -1;
  const bx = [Math.min(s.box[0], x), Math.min(s.box[1], y), Math.max(s.box[2], x + dx * (L.length - 1)), Math.max(s.box[3], y + dy * (L.length - 1))];
  if (bx[2] - bx[0] >= SIZE || bx[3] - bx[1] >= SIZE) return -1;
  let cross = 0;
  for (let i = 0; i < L.length; i++) {
    const cx = x + dx * i, cy = y + dy * i, c = g(`${cx},${cy}`);
    if (c) { if (c.ch !== L[i] || c.dirs.includes(d)) return -1; cross++; }
    else if (g(`${cx + dy},${cy + dx}`) || g(`${cx - dy},${cy - dx}`)) return -1;   // no letters alongside
  }
  return cross === L.length ? -1 : cross;
}
const area = s => (s.box[2] - s.box[0] + 1) * (s.box[3] - s.box[1] + 1);
const score = s => 6 * s.cross + s.cells.size - 0.35 * area(s);
const CAP = Math.max(2, Math.ceil(WORDS / 4));
const GROUP = { hovedstad: 'geo', land: 'geo' }, group = c => GROUP[c] || c;

function run(words) {
  const first = words.filter(w => [...w.a].length >= 6);
  let beam = [];
  for (let i = 0; i < BEAM; i++) {
    const w = first[Math.floor(rnd() * first.length)];
    beam.push(place({ cells: new Map(), words: [], box: [0, 0, 0, 0], cats: {}, cross: 0, used: new Set() }, w, 0, 0, rnd() < .5 ? 'a' : 'd'));
  }
  for (let n = 1; n < WORDS; n++) {
    const next = [], seen = new Set();
    for (const s of beam) {
      // A sample of the words, so each step stays quick
      const cand = words.filter(w => !s.used.has(w.a) && (s.cats[group(w.cat)] || 0) < CAP && rnd() < 0.5);
      for (const w of cand) {
        const L = [...w.a];
        for (const [k, c] of s.cells) {
          const [px, py] = k.split(',').map(Number);
          for (let i = 0; i < L.length; i++) {
            if (L[i] !== c.ch) continue;
            for (const d of c.dirs.length === 2 ? [] : [c.dirs === 'a' ? 'd' : 'a']) {
              const x = d === 'a' ? px - i : px, y = d === 'd' ? py - i : py, r = fits(s, w, x, y, d);
              if (r < 1) continue;
              const t = place(s, w, x, y, d); t.cross += r;
              const sig = [...t.used].sort().join() + area(t);
              if (seen.has(sig)) continue;
              seen.add(sig); next.push(t);
            }
          }
        }
      }
    }
    if (!next.length) break;
    next.sort((a, b) => score(b) - score(a) + (rnd() - .5) * 0.5);
    beam = next.slice(0, BEAM);
  }
  return beam.filter(s => s.words.length === WORDS).sort((a, b) => score(b) - score(a))[0];
}

function make(words) {
  let best = null; const end = Date.now() + SECONDS * 1000, t0 = Date.now(); let runs = 0;
  while (Date.now() < end || !best) {
    const s = run(words); runs++;
    if (s && (!best || score(s) > score(best))) best = s;
    if (Date.now() - t0 > SECONDS * 3000) break;
  }
  return best && { ...best, runs };
}

// ---- Out ----
const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
let src = read('data/kryssord.js'), nextId = D.KRYSSORD.length + 1;
for (let k = 0; k < COUNT; k++) {
  const words = [...pool.values()].filter(w => !used.has(w.a));
  const s = make(words);
  if (!s) { console.log('Fant ikke noe kryssord med så mange ord. Prøv færre (--words) eller større (--size).'); break; }
  const [x0, y0] = s.box, W = s.box[2] - x0 + 1, H = s.box[3] - y0 + 1;
  console.log(`\nkryssord ${k + 1}: ${s.words.length} ord, ${W}×${H}, ${s.cells.size} ruter (${Math.round(100 * s.cells.size / W / H)} % fylt), ${s.cross} kryss, ${s.runs} forsøk`);
  for (let y = 0; y < H; y++) console.log('  ' + Array.from({ length: W }, (_, x) => s.cells.get(`${x + x0},${y + y0}`)?.ch || '·').join(' '));
  const rows = s.words.map(o => ({ x: o.x - x0, y: o.y - y0, d: o.d, w: o.w })).sort((a, b) => a.y - b.y || a.x - b.x || (a.d < b.d ? -1 : 1));
  for (const o of rows) console.log(`  ${o.w.a.padEnd(12)} ${o.w.nb}`);
  const id = 'k' + String(nextId++).padStart(2, '0');
  const js = `  {id:'${id}',w:${W},h:${H},words:[\n` + rows.map(o =>
    `    {x:${o.x},y:${o.y},d:'${o.d}',a:'${o.w.a}',c:${o.w.nb === o.w.nn ? q(o.w.nb) : `L(${q(o.w.nb)},${q(o.w.nn)})`}},`).join('\n') + '\n  ]},\n';
  src = src.replace(/\];\s*$/, js + '];\n');
  s.used.forEach(a => used.add(a));
}
if (APPEND) { writeFileSync(new URL('../data/kryssord.js', import.meta.url), src); console.log('\nLagt til i data/kryssord.js'); }
