#!/usr/bin/env node
// Rebuilds the map of the US states (data/stater-map.js, const STATER_MAP) from us-atlas
// (states-albers-10m.json: the Census Bureau's 1:10m boundaries, already projected to Albers USA
// with Alaska and Hawaii as insets, ISC licence), fetched straight from the npm registry.
//
//   node tools/update-stater.mjs                 fetch us-atlas and rewrite data/stater-map.js
//   node tools/update-stater.mjs states.json     use a saved states-albers-10m.json instead
//
// The arcs are simplified one by one (Douglas–Peucker), so the border two states share stays
// the same line in both. Per state it writes the path, a point near its middle (l) and the
// middle and size of its bounding box (m, s), which the mode uses to ring the small states.
// Run from anywhere; see CLAUDE.md.

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, 'data/stater-map.js');
const die = msg => { console.error('update-stater: ' + msg); process.exit(1); };
const TOL = 0.6;      // simplification, in map units (the map is 975 wide)

// FIPS code → postal code. 11 is Washington, D.C., drawn but not a state.
const FIPS = {'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA',
  '15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI',
  '27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND',
  '39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA',
  '53':'WA','54':'WV','55':'WI','56':'WY'};

let topo;
const src = process.argv[2];
if (src) topo = JSON.parse(readFileSync(resolve(process.cwd(), src), 'utf8'));
else {
  const meta = await (await fetch('https://registry.npmjs.org/us-atlas/latest')).json();
  const tar = gunzipSync(Buffer.from(await (await fetch(meta.dist.tarball)).arrayBuffer()));
  // A plain tar: 512-byte headers, the name first and the size in octal at 124
  for (let p = 0; p + 512 <= tar.length;) {
    const name = tar.toString('utf8', p, p + 100).replace(/\0.*$/s, '');
    const size = parseInt(tar.toString('utf8', p + 124, p + 136).replace(/\0.*$/s, '').trim() || '0', 8);
    if (!name) break;
    if (name.endsWith('/states-albers-10m.json')) { topo = JSON.parse(tar.toString('utf8', p + 512, p + 512 + size)); break; }
    p += 512 + Math.ceil(size / 512) * 512;
  }
  if (!topo) die('fant ikke states-albers-10m.json i us-atlas ' + meta.version);
  console.log('us-atlas ' + meta.version);
}

// Decode the quantized, delta-encoded arcs
const [sx, sy] = topo.transform.scale, [tx, ty] = topo.transform.translate;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });

function simplify(pts) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let far = -1, md = TOL;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      const d = len ? Math.abs(dy * px - dx * py + bx * ay - by * ax) / len : Math.hypot(px - ax, py - ay);
      if (d > md) { md = d; far = i; }
    }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const simple = arcs.map(simplify);
const arc = i => i >= 0 ? simple[i] : simple[~i].slice().reverse();
const ring = ids => ids.flatMap((i, k) => k ? arc(i).slice(1) : arc(i));
const n1 = v => Math.round(v * 10) / 10;

const out = {};
for (const g of topo.objects.states.geometries) {
  const code = FIPS[g.id]; if (!code) die('ukjent FIPS-kode ' + g.id);
  const polys = g.type === 'Polygon' ? [g.arcs] : g.arcs;
  let d = '', minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, big = null, bigA = 0;
  for (const poly of polys) for (const [k, ids] of poly.entries()) {
    const pts = ring(ids); if (pts.length < 4) continue;
    let a = 0;
    pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; a += x * y2 - x2 * y;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    if (!k && Math.abs(a) > bigA) { bigA = Math.abs(a); big = pts; }
    d += 'M' + pts.slice(0, -1).map(([x, y]) => n1(x) + ',' + n1(y)).join('L') + 'Z';
  }
  // The middle: the centroid of the largest ring
  let cx = 0, cy = 0, A = 0;
  big.forEach(([x, y], i) => { const [x2, y2] = big[(i + 1) % big.length], f = x * y2 - x2 * y; A += f; cx += (x + x2) * f; cy += (y + y2) * f; });
  out[code] = {d, l: [n1(cx / (3 * A)), n1(cy / (3 * A))], m: [n1((minX + maxX) / 2), n1((minY + maxY) / 2)], s: n1(Math.max(maxX - minX, maxY - minY))};
}
if (Object.keys(out).length !== 51) die('fant ' + Object.keys(out).length + ' delstater, ventet 50 og D.C.');

const sorted = Object.fromEntries(Object.keys(out).sort().map(k => [k, out[k]]));
writeFileSync(target, `// The map of the US states, generated by tools/update-stater.mjs from us-atlas (states-albers-10m,
// US Census Bureau, ISC licence). Do not edit by hand. Albers USA: Alaska and Hawaii are insets.
// Per state (postal code): d the path, l a point near the middle (for the name), m the middle of its
// bounding box and s its size (for the ring round a small state).
// DC is Washington, D.C.: drawn, but not a state.
const STATER_MAP={vb:'0 0 975 610',st:${JSON.stringify(sorted)}};
`);
console.log('skrev data/stater-map.js (' + Math.round(readFileSync(target).length / 1024) + ' kB)');
