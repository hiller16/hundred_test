// one-off analysis: list row ids and suggest matches for broken rel targets.
const fs = require('fs');
const t = fs.readFileSync('c:/project_02/hundred/tools/gen_chars.js', 'utf8');
const rows = t.split(/\r?\n/).filter((l) => /^\s+`[A-Za-z0-9_]+\|/.test(l));
const ids = rows.map((l) => l.trim().slice(1).split('|')[0]);
console.log('rows=' + ids.length);
console.log(ids.join(' '));

const BROKEN = ['BEKGESCLIN', 'BOCICAUM', 'BONLUX', 'BOUCICM', 'CASHER3', 'CATVALOIS', 'CHARLESD', 'CHARLESDB', 'CHARLESIII', 'CLEVESA', 'CLIQUET', 'COBHAM2', 'CROUEAN', 'EDWARDOF', 'HENRYV', 'ISABELBA', 'JOHNBOUR', 'JOHNDIVB', 'LOGODIE', 'LOUISANC', 'LOUISXI', 'LOUISXII', 'La TREM', 'MARIEANJ', 'MARYBEAU', 'NEWCASTLE', 'RICOART', 'ROBERTII', 'VJOHNIV'];
function lev(a, b) {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
console.log('--- broken rel targets (closest existing ids) ---');
for (const b of BROKEN) {
  const ranked = ids.map((id) => [lev(b.toUpperCase(), id), id]).sort((x, y) => x[0] - y[0]).slice(0, 3);
  console.log(b + ' -> ' + ranked.map((r) => r[1] + '(' + r[0] + ')').join(', '));
}
