/* check scenario ownership: counts, unknown ids, reachability (dev helper) */
'use strict';
const fs = require('fs');
const path = require('path');
const st = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'settlements.json'), 'utf8'));
const sc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'scenarios.json'), 'utf8'));
const ids = new Set(st.settlements.map((x) => x.id));
const en = {};
st.settlements.forEach((x) => { en[x.id] = x.en; });

for (const s of sc.scenarios) {
  const total = st.settlements.length;
  const bad = [];
  const counts = {};
  const byFac = {};
  const ids2 = Object.keys(s.ownership);
  for (const sid of ids2) {
    const f = s.ownership[sid];
    if (!ids.has(sid)) bad.push(sid + ':' + f);
    counts[f] = (counts[f] || 0) + 1;
    (byFac[f] = byFac[f] || []).push(en[sid] || sid);
  }
  console.log(s.year + ': total=' + total + ' assigned=' + ids2.length + ' unknown=' + bad.length +
    ' unowned=' + (total - ids2.length));
  console.log('  ' + JSON.stringify(counts));
  for (const f of Object.keys(byFac)) console.log('  ' + f + ': ' + byFac[f].join(', '));
  const seen = new Set(ids2);
  const unowned = st.settlements.filter((x) => !seen.has(x.id)).map((x) => x.en);
  if (bad.length) console.log('  UNKNOWN ' + bad.join(','));
  if (unowned.length) console.log('  UNOWNED ' + unowned.join(', '));
}

// reachability: every settlement graph must be connected? report components
const adj = {};
st.settlements.forEach((x) => { adj[x.id] = x.neighbors; });
const seenAll = new Set();
const comps = [];
for (const id of Object.keys(adj)) {
  if (seenAll.has(id)) continue;
  const stack = [id], comp = [];
  seenAll.add(id);
  while (stack.length) {
    const cur = stack.pop();
    comp.push(cur);
    for (const nb of adj[cur]) if (!seenAll.has(nb)) { seenAll.add(nb); stack.push(nb); }
  }
  comps.push(comp);
}
console.log('connected components: ' + comps.length + (comps.length > 1 ? ' -> ' + comps.map((c) => c.map((x) => en[x]).join('/')).join(' | ') : ''));
