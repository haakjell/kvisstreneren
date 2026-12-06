// Checks the crosswords in data/kryssord.js, from the repo root: node tools/check-kryssord.mjs
// For each crossword: every word fits in the grid; where words cross, the letters agree; every run
// of two letters or more, across and down, is a word in the list (no stray words where letters
// touch); all the words hang together; the answers are capital letters only; and every clue is
// there in both bokmål and nynorsk. The ids must be unique. Prints a line per crossword, and
// exits with 1 if anything is wrong.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../data/kryssord.js', import.meta.url), 'utf8');
// L() gives both languages, so both clues can be checked
const KRYSSORD = new Function('L', src + '\nreturn KRYSSORD;')((nb, nn) => ({ nb, nn }));

let bad = 0;
const err = (k, msg) => { console.log(`  ${k.id}: ${msg}`); bad++; };
const ids = new Set();

KRYSSORD.forEach((k, n) => {
  const before = bad;
  if (ids.has(k.id)) err(k, 'samme id som et annet kryssord');
  ids.add(k.id);
  const grid = Array.from({ length: k.h }, () => Array(k.w).fill(null));
  const starts = new Set();
  for (const o of k.words) {
    const letters = [...o.a];
    if (!/^\p{Lu}+$/u.test(o.a)) err(k, `${o.a}: bare store bokstaver`);
    if (letters.length < 2) err(k, `${o.a}: for kort`);
    if (o.d !== 'a' && o.d !== 'd') err(k, `${o.a}: d må være 'a' eller 'd'`);
    const c = typeof o.c === 'string' ? { nb: o.c, nn: o.c } : o.c;
    if (!c || !c.nb || !c.nn) err(k, `${o.a}: mangler hint på bokmål eller nynorsk`);
    if (starts.has(`${o.x},${o.y},${o.d}`)) err(k, `${o.a}: to ord starter i samme rute og retning`);
    starts.add(`${o.x},${o.y},${o.d}`);
    letters.forEach((ch, i) => {
      const x = o.x + (o.d === 'a' ? i : 0), y = o.y + (o.d === 'd' ? i : 0);
      if (x < 0 || y < 0 || x >= k.w || y >= k.h) { err(k, `${o.a}: går utenfor rutenettet`); return; }
      if (grid[y][x] && grid[y][x] !== ch) err(k, `${o.a}: ${ch} krysser ${grid[y][x]} i rute ${x},${y}`);
      grid[y][x] = ch;
    });
  }
  // Every run of letters, across and down, must be one of the words
  const words = new Set(k.words.map(o => `${o.x},${o.y},${o.d},${o.a}`));
  const runs = (d) => {
    const [W, H] = d === 'a' ? [k.w, k.h] : [k.h, k.w];
    for (let j = 0; j < H; j++) {
      let i = 0;
      while (i < W) {
        const at = i => d === 'a' ? grid[j][i] : grid[i][j];
        if (!at(i)) { i++; continue; }
        let s = '', i0 = i;
        while (i < W && at(i)) s += at(i++);
        if ([...s].length < 2) continue;
        const [x, y] = d === 'a' ? [i0, j] : [j, i0];
        if (!words.has(`${x},${y},${d},${s}`)) err(k, `«${s}» (${d === 'a' ? 'vannrett' : 'loddrett'} fra ${x},${y}) er ikke et ord i lista`);
      }
    }
  };
  runs('a'); runs('d');
  // All the letters hang together
  const cells = [];
  grid.forEach((r, y) => r.forEach((ch, x) => { if (ch) cells.push(`${x},${y}`); }));
  const seen = new Set([cells[0]]), todo = [cells[0]];
  while (todo.length) {
    const [x, y] = todo.pop().split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = `${x + dx},${y + dy}`;
      if (grid[y + dy]?.[x + dx] && !seen.has(p)) { seen.add(p); todo.push(p); }
    }
  }
  if (seen.size !== cells.length) err(k, 'ordene henger ikke sammen');
  // Every row and column is used
  if (grid.some(r => r.every(ch => !ch)) || grid[0].some((_, x) => grid.every(r => !r[x]))) err(k, 'tom rad eller kolonne: gjør rutenettet mindre');
  const cross = cells.filter(p => { const [x, y] = p.split(',').map(Number); return (grid[y][x - 1] || grid[y][x + 1]) && (grid[y - 1]?.[x] || grid[y + 1]?.[x]); }).length;
  if (bad === before) console.log(`nr. ${n + 1} (${k.id}): ${k.words.length} ord, ${k.w}×${k.h}, ${cells.length} ruter, ${cross} kryss – ok`);
});
if (bad) { console.log(`${bad} feil`); process.exit(1); }
