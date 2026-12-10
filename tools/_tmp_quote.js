// one-off: convert ROWS entries from '...' to `...` so that apostrophes in
// names (d'Armagnac, L'Isle-Adam) do not break the string literals.
const fs = require('fs');
const p = 'c:/project_02/hundred/tools/gen_chars.js';
const src = fs.readFileSync(p, 'utf8');
const eol = src.includes('\r\n') ? '\r\n' : '\n';
const lines = src.split(/\r?\n/);
let start = -1, end = -1;
for (let i = 0; i < lines.length; i++) {
  if (start < 0 && lines[i].trim().startsWith('const ROWS')) { start = i + 1; continue; }
  if (start > 0 && lines[i].trim() === '];') { end = i; break; }
}
if (start < 0 || end < 0) { console.log('ROWS block not found'); process.exit(1); }
let conv = 0, skip = 0;
for (let i = start; i < end; i++) {
  const t = lines[i].trim();
  if (t === '' || t.startsWith('//')) continue;
  if (!t.startsWith("'")) { skip += 1; console.log('SKIP ' + (i + 1) + ': ' + t.slice(0, 50)); continue; }
  let inner = t.slice(1);
  if (inner.endsWith("',")) inner = inner.slice(0, -2);
  else if (inner.endsWith("'")) inner = inner.slice(0, -1);
  lines[i] = '  `' + inner + '`,';
  conv += 1;
}
fs.writeFileSync(p, lines.join(eol), 'utf8');
console.log('rows block lines ' + (start + 1) + '..' + (end) + ' converted=' + conv + ' skipped=' + skip);
