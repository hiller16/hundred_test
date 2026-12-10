#!/usr/bin/env node
/* One-off codemod: retarget character `home` fields to ids that exist in
 * data/settlements.json. Run once, then delete. */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'gen_chars.js');
const MAP = {
  WESTMR: 'LONDON', COBHAM: 'WINCHESTER', KENALE: 'WINCHESTER', ARUNDEL: 'WINCHESTER',
  MONTLIM: 'BOURGES', CLISSON: 'NANTES', BRUSSELS: 'LILLE', LORRAIN: 'REIMS',
  ARMAGNAC: 'TOULOUSE', PAMPPEL: 'PAMPELUNE', EDINBURG: 'EDINBURGH',
};
let text = fs.readFileSync(file, 'utf8');
let n = 0;
for (const [from, to] of Object.entries(MAP)) {
  const re = new RegExp('\\|' + from + '\\|(\\d)\\|', 'g');
  text = text.replace(re, (_m, lv) => { n += 1; return '|' + to + '|' + lv + '|'; });
}
fs.writeFileSync(file, text, 'utf8');
console.log('retargeted home fields: ' + n);
