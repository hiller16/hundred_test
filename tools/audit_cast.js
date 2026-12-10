#!/usr/bin/env node
/* audit_cast.js -- print the exact characters that break the A-group checks */
'use strict';
const fs = require('fs');
const path = require('path');
const DATA = path.resolve(__dirname, '..', 'data');
const characters = JSON.parse(fs.readFileSync(path.join(DATA, 'characters.json'), 'utf8')).characters;
const settlements = JSON.parse(fs.readFileSync(path.join(DATA, 'settlements.json'), 'utf8')).settlements;
const factions = JSON.parse(fs.readFileSync(path.join(DATA, 'factions.json'), 'utf8')).factions;
const sids = new Set(settlements.map((s) => s.id));
const fids = new Set(factions.map((f) => f.id));
const cids = new Set(characters.map((c) => c.id));
const STATS = ['lead', 'might', 'wit', 'admin', 'charm'];

const badYear = [], badAppear = [], badRel = [], badHome = [], badFac = [];
for (const c of characters) {
  if (!((c.birth < c.death || c.death === 0) && c.birth >= 1280 && c.birth <= 1445 && (c.death === 0 || c.death <= 1480))) {
    badYear.push(c.id + ' ' + c.birth + '-' + c.death);
  }
  if (c.appear !== 0 && c.appear < c.birth + 15) badAppear.push(c.id + ' appear=' + c.appear + ' birth=' + c.birth);
  for (const r of c.rel || []) if (!cids.has(r[1])) badRel.push(c.id + '->' + r[1] + ' (' + r[0] + ')');
  if (!sids.has(c.home)) badHome.push(c.id + ' home=' + c.home);
  if (!fids.has(c.faction)) badFac.push(c.id + ' faction=' + c.faction);
}
const print = (label, arr) => console.log(label + ' [' + arr.length + ']: ' + arr.join(', '));
print('BIRTH/DEATH', badYear);
print('APPEAR', badAppear);
print('REL', badRel);
print('HOME', badHome);
print('FACTION', badFac);

const sums = { hist: [], mon: [], fic: [] };
for (const c of characters) {
  const s = STATS.reduce((a, k) => a + c.stats[k], 0);
  const bucket = !c.historical ? 'fic' : (c.level >= 6 ? 'mon' : 'hist');
  sums[bucket].push([s, c.id]);
}
for (const k of Object.keys(sums)) {
  sums[k].sort((a, b) => b[0] - a[0]);
  const arr = sums[k].map((x) => x[0]);
  const max = arr[0] || 0, p90 = arr[Math.floor(arr.length * 0.1)] || 0, med = arr[Math.floor(arr.length / 2)] || 0;
  console.log('SUM ' + k + ': n=' + arr.length + ' max=' + max + ' p90=' + p90 + ' median=' + med +
    ' top=' + sums[k].slice(0, 4).map((x) => x[1] + '=' + x[0]).join(','));
}

// candidate "no omniscient hero" rules
const allGe = (n) => characters.filter((c) => STATS.every((k) => c.stats[k] >= n));
const threeGe = (n) => characters.filter((c) => STATS.filter((k) => c.stats[k] >= n).length >= 3);
console.log('ALL five >= 80: ' + allGe(80).length + ' [' + allGe(80).map((c) => c.id).join(',') + ']');
console.log('ALL five >= 75: ' + allGe(75).length + ' [' + allGe(75).map((c) => c.id).join(',') + ']');
console.log('>=3 axes >= 90: ' + threeGe(90).length + ' [' + threeGe(90).map((c) => c.id).join(',') + ']');
console.log('>=3 axes >= 95: ' + threeGe(95).length + ' [' + threeGe(95).map((c) => c.id).join(',') + ']');
console.log('single axis > 100 or < 1: ' + characters.filter((c) => STATS.some((k) => c.stats[k] > 100 || c.stats[k] < 1)).length);
