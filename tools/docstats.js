#!/usr/bin/env node
/* docstats.js -- print the numbers the design docs must agree with.
 * Everything here is derived from data/*.json so that docs/design/*.md can be
 * checked against the shipped data (docs/design/00 §全域約定).
 * Usage: node tools/docstats.js            */
'use strict';
const fs = require('fs');
const path = require('path');
const D = (n) => JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', n), 'utf8'));

const sets = D('settlements.json').settlements;
const chars = D('characters.json').characters;
const facs = D('factions.json');
const scen = D('scenarios.json').scenarios;
const evs = Array.isArray(D('events.json')) ? D('events.json') : D('events.json').events;

const REGIONS = {
  '英格蘭與威爾士': ['LONDON', 'WINCHESTER', 'WINDSOR', 'SOUTHAMPTON', 'PLYMOUTH', 'BRISTOL', 'GLOUCESTER', 'OXFORD', 'HEREFORD', 'CHESTER', 'NOTTINGHAM', 'NORFOLK', 'YORK'],
  '北邊區': ['NEWCASTLE', 'CARLISLE', 'BERWICK', 'DUNBAR'],
  '蘇格蘭': ['EDINBURGH', 'STIRLING', 'PERTH', 'ABERDEEN', 'INVERNESS', 'GLASGOW'],
  '低地與阿圖瓦': ['CALAIS', 'GUIINES', 'BOULOGNE', 'SAINTOMER', 'SLUIS', 'BRUGES', 'GHENT', 'YPRES', 'LILLE'],
  '皮卡第、法蘭西島與香檳': ['AMIENS', 'ABBEVILLE', 'SAINTQUENTIN', 'CAMBRAI', 'ARRAS', 'PARIS', 'SAINTDENIS', 'REIMS', 'SOISSONS', 'LAON', 'TROYES', 'MONTEREAU'],
  '諾曼第': ['HARFLEUR', 'ARQUES', 'ROUEN', 'EVREUX', 'CAEN', 'BAYEUX', 'STLO', 'COUTANCES', 'CHERBOURG', 'MONTSAINTMICHEL'],
  '盧瓦爾與中心': ['ORLEANS', 'JARGEAU', 'MEUNG', 'CHARTRES', 'DREUX', 'BOURGES', 'TOURS'],
  '布列塔尼': ['NANTES', 'RENNES', 'VANNES', 'SAINTMALO', 'GUINGAMP', 'BREST'],
  '吉耶納與普瓦圖': ['LA ROCHELLE', 'POITIERS', 'LIMOGES', 'ANGOULEME', 'PERIGUEUX', 'BORDEAUX', 'AGEN', 'BAYONNE'],
  '勃艮第與自由伯國': ['DIJON', 'SALINS', 'GRAY', 'BESANCON', 'PONTARLIER'],
  '南部與羅納河谷': ['NEVERS', 'TOULOUSE', 'CARCASSONNE', 'MONTPELLIER', 'AVIGNON', 'MARSEILLE'],
  '伊比利邊境': ['SANTSEBASTIAN', 'PAMPELUNE', 'SJPP', 'BURGOS', 'VITORIA'],
};

const kinds = {};
for (const s of sets) kinds[s.kind] = (kinds[s.kind] || 0) + 1;
const assigned = new Set(Object.values(REGIONS).flat());
console.log('settlements: total=' + sets.length + '  by kind=' + JSON.stringify(kinds));
console.log('regions: ' + Object.entries(REGIONS).map(([k, v]) => k + '=' + v.length).join('  '));
console.log('region list sum=' + assigned.size + '  unassigned=' + sets.filter((s) => !assigned.has(s.id)).map((s) => s.id).join(',') );
let asym = 0, maxDeg = 0;
const by = Object.fromEntries(sets.map((s) => [s.id, s]));
for (const s of sets) { maxDeg = Math.max(maxDeg, s.neighbors.length); for (const n of s.neighbors) if (!by[n] || !by[n].neighbors.includes(s.id)) asym++; }
console.log('adjacency: asymmetric-or-unknown=' + asym + '  maxDegree=' + maxDeg);

console.log('factions: ' + (facs.factions || facs).map((f) => f.id + (f.playable ? '*' : '')).join(' '));
console.log('characters: total=' + chars.length + '  historical=' + chars.filter((c) => c.historical).length + '  fictional=' + chars.filter((c) => !c.historical).length);
for (const s of scen) {
  const y = s.year;
  const own = {};
  const o = s.ownership || s.owners || {};
  for (const k of Object.keys(o)) own[o[k]] = (own[o[k]] || 0) + 1;
  const adults = chars.filter((c) => (c.appear === 0 ? c.birth + 18 : c.appear) <= y && (c.death === 0 || c.death >= y));
  console.log('scenario ' + (s.id || s.key || y) + ' year=' + y + ' turns=' + (s.turn_limit || s.T_limit) + ' holdings=' + JSON.stringify(own));
  console.log('   adults at start=' + adults.length + '  by faction=' + JSON.stringify(adults.reduce((a, c) => (a[c.faction] = (a[c.faction] || 0) + 1, a), {})));
}
console.log('events: ' + evs.length + '  史實=' + evs.filter((e) => e.hist === '史實').length + '  改寫/虛構=' + evs.filter((e) => e.hist !== '史實').length);
const routes = (facs.sea_routes || facs.routes || (facs.rules && facs.rules.sea_routes) || null);
console.log('sea routes in factions.json: ' + (routes ? routes.length : 'none (see docs/design/03 §3.6)'));
