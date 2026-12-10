const fs = require('fs');
const p = (f) => JSON.parse(fs.readFileSync('c:/project_02/hundred/data/' + f, 'utf8'));
const S = p('settlements.json').settlements;
const C = p('characters.json').characters;
const kinds = {}; const regions = {}; const terr = {}; const tags = {};
for (const s of S) {
  kinds[s.kind] = (kinds[s.kind] || 0) + 1;
  regions[s.region || '?'] = (regions[s.region || '?'] || 0) + 1;
  terr[s.terrain] = (terr[s.terrain] || 0) + 1;
  for (const t of s.tags || []) tags[t] = (tags[t] || 0) + 1;
}
console.log('KINDS', JSON.stringify(kinds));
console.log('REGIONS', JSON.stringify(regions));
console.log('TERRAIN', JSON.stringify(terr));
console.log('TAGS', JSON.stringify(tags));
console.log('HARBOR', S.filter((s) => s.harbor).length);
const roles = {}; for (const c of C) roles[c.role] = (roles[c.role] || 0) + 1;
console.log('ROLES', JSON.stringify(roles));
const sc = p('scenarios.json').scenarios;
for (const s of sc) {
  const live = C.filter((c) => c.birth <= s.year && (c.death === 0 || c.death > s.year) && (c.appear === 0 || c.appear <= s.year));
  const byF = {}; for (const c of live) byF[c.faction] = (byF[c.faction] || 0) + 1;
  console.log('SC', s.year, 'live', live.length, JSON.stringify(byF));
}
console.log('FIELDS', Object.keys(C[0]).join(','));
