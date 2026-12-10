/* dump scenario ownership for review (dev helper, not part of the build) */
'use strict';
const st = require('../data/settlements.json');
const sc = require('../data/scenarios.json');
const name = {};
st.settlements.forEach((x) => { name[x.id] = x.en; });
for (const s of sc.scenarios) {
  console.log('===== ' + s.year + ' (T_limit ' + s.T_limit + ') =====');
  for (const f of Object.keys(s.ownership)) {
    console.log(f + ' [' + s.ownership[f].length + ']: ' + s.ownership[f].map((x) => name[x] || x).join(', '));
  }
  const owned = new Set([].concat(...Object.values(s.ownership)));
  const free = st.settlements.filter((x) => !owned.has(x.id)).map((x) => x.en);
  console.log('UNOWNED [' + free.length + ']: ' + free.join(', '));
  console.log('');
}
