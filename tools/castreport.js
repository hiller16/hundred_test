#!/usr/bin/env node
/* castreport.js -- per-scenario roster coverage check.
 * Prints, for each scenario start year and window, how many characters are on
 * stage, broken down by faction, so the designer can see whether a faction has
 * enough commanders at kick-off (docs/design/10).
 * Usage: node tools/castreport.js [years...]   default 1337 1415 1429        */
'use strict';
const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'characters.json'), 'utf8'));
const chars = data.characters;
const years = process.argv.slice(2).map(Number);
const ys = years.length ? years : [1337, 1415, 1429];
const WINDOW = { 1337: 60, 1415: 30, 1429: 24 };   // years of play (T_limit / 4)

const adultAt = (c, y) => (c.appear === 0 ? c.birth + 18 : c.appear) <= y && (c.death === 0 || c.death >= y);
const inWindow = (c, y) => {
  const start = c.appear === 0 ? c.birth + 18 : c.appear;
  return start <= y + WINDOW[y] && (c.death === 0 || c.death >= y);
};

for (const y of ys) {
  const now = chars.filter((c) => adultAt(c, y));
  const win = chars.filter((c) => inWindow(c, y));
  const byFac = {};
  const byFacWin = {};
  for (const c of now) byFac[c.faction] = (byFac[c.faction] || 0) + 1;
  for (const c of win) byFacWin[c.faction] = (byFacWin[c.faction] || 0) + 1;
  console.log('=== ' + y + ' (' + WINDOW[y] + 'y window) start-adults=' + now.length + '  in-window=' + win.length);
  console.log('   start : ' + JSON.stringify(byFac));
  console.log('   window: ' + JSON.stringify(byFacWin));
}
console.log('total: ' + chars.length + '  historical: ' + chars.filter((c) => c.historical).length + '  fictional: ' + chars.filter((c) => !c.historical).length);
