#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const d = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'characters.json'), 'utf8'));
const sc = require('../data/scenarios.json').scenarios;
const sets = require('../data/settlements.json').settlements;
const zh = Object.fromEntries(sets.map((s) => [s.id, s.en]));
const terr = {};
for (const s of sets) terr[s.terrain] = (terr[s.terrain] || 0) + 1;
console.log('terrain vocabulary: ' + JSON.stringify(terr));
for (const s of sc) {
  console.log('=== scenario ' + s.year);
  const groups = {};
  for (const [id, owner] of Object.entries(s.ownership)) (groups[owner] = groups[owner] || []).push(zh[id] || id);
  for (const [f, list] of Object.entries(groups)) console.log('  ' + f + ' (' + list.length + '): ' + list.join(', '));
}
const rows0 = d.characters.filter((c) => c.birth <= 1118).sort((a, b) => a.faction.localeCompare(b.faction) || a.birth - b.birth);
for (const c of rows) console.log(c.faction.padEnd(9) + String(c.birth).padStart(4) + '-' + String(c.death).padEnd(4) + ' ' + c.id.padEnd(12) + c.role.padEnd(10) + 'lvl' + c.level + '  ' + c.en);
console.log('count birth<=1318: ' + rows.length);
const ids = d.characters.map((c) => c.id).join(' ');
console.log('already has: ' + ['EUDESIV', 'ALPHONSOXI', 'JOANNAV', 'PETERIV', 'JOHNIII', 'BENEDIX', 'GROSMONT', 'ROBCASSEL', 'PHILIPVI', 'EDWARD3', 'DAVIDII', 'ARTJAC'].filter((k) => ids.includes(k)).join(', '));
