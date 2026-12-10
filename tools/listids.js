#!/usr/bin/env node
/* listids.js -- print all character ids (for adding new rows without typos). */
'use strict';
const fs = require('fs');
const path = require('path');
const chars = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'characters.json'), 'utf8')).characters;
if (process.argv[2] === '--settlements') {
  const st = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'settlements.json'), 'utf8')).settlements;
  console.log(st.map((s) => s.id).join(' '));
  process.exit(0);
}
const want = process.argv.slice(2);
if (want.length) {
  for (const w of want) {
    const hit = chars.filter((c) => c.id.includes(w) || c.en.toUpperCase().includes(w));
    console.log(w + ': ' + (hit.map((c) => c.id + '(' + c.faction + ',' + c.birth + '-' + c.death + ')').join(' ') || 'NONE'));
  }
} else {
  const by = {};
  for (const c of chars) (by[c.faction] = by[c.faction] || []).push(c.id);
  for (const k of Object.keys(by).sort()) console.log(k + ' [' + by[k].length + ']: ' + by[k].join(' '));
}
