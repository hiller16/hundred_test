#!/usr/bin/env node
/*
 * checkdata.js -- development console for the map graph.
 * Reports region counts, degree range, symmetry and connectivity
 * (land edges plus sea routes), and the longest shortest-path.
 *
 * Usage: node hundred/tools/checkdata.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DATA = path.resolve(__dirname, '..', 'data');
const settle = JSON.parse(fs.readFileSync(path.join(DATA, 'settlements.json'), 'utf8')).settlements;
const rules = JSON.parse(fs.readFileSync(path.join(DATA, 'rules.json'), 'utf8'));

const byId = new Map(settle.map((s) => [s.id, s]));

// ---- symmetry ----
let asym = 0;
for (const s of settle) {
  for (const n of s.neighbors) {
    if (!byId.has(n)) { console.log('UNKNOWN NEIGHBOR ' + s.id + ' -> ' + n); asym++; continue; }
    if (!byId.get(n).neighbors.includes(s.id)) { console.log('ASYM ' + s.id + ' -> ' + n); asym++; }
  }
}

// ---- degrees ----
const deg = settle.map((s) => s.neighbors.length);
const lo = Math.min(...deg), hi = Math.max(...deg);
const thin = settle.filter((s) => s.neighbors.length <= 1).map((s) => s.id + ':' + s.neighbors.join('/'));

// ---- kinds ----
const kinds = {};
for (const s of settle) kinds[s.kind] = (kinds[s.kind] || 0) + 1;

// ---- connectivity (land + sea) ----
const adj = new Map(settle.map((s) => [s.id, new Set(s.neighbors)]));
for (const r of rules.sea.routes) {
  if (!byId.has(r.from) || !byId.has(r.to)) { console.log('BAD ROUTE ' + r.from + '-' + r.to); continue; }
  adj.get(r.from).add(r.to);
  adj.get(r.to).add(r.from);
}
const seen = new Set(['LONDON']);
const q = ['LONDON'];
while (q.length) {
  const c = q.shift();
  for (const n of adj.get(c)) if (!seen.has(n)) { seen.add(n); q.push(n); }
}
const orphans = settle.filter((s) => !seen.has(s.id)).map((s) => s.id);

// ---- longest shortest path (land only) ----
function bfs(start) {
  const d = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const c = queue.shift();
    for (const n of byId.get(c).neighbors) if (!d.has(n)) { d.set(n, d.get(c) + 1); queue.push(n); }
  }
  return d;
}
let worst = { km: 0 };
for (const s of settle) {
  const d = bfs(s.id);
  for (const [t, v] of d) if (v > worst.km) worst = { from: s.id, to: t, km: v };
}

console.log('settlements: ' + settle.length + '  kinds: ' + JSON.stringify(kinds));
console.log('asymmetric edges: ' + asym);
console.log('degree: min ' + lo + ' max ' + hi + (thin.length ? '  thin: ' + thin.join(', ') : ''));
console.log('connected (land+sea): ' + seen.size + '/' + settle.length + (orphans.length ? '  orphans: ' + orphans.join(',') : ''));
console.log('longest land hop-chain: ' + worst.km + ' (' + worst.from + ' -> ' + worst.to + ')');
