#!/usr/bin/env node
/*
 * charstats.js -- the casting numbers the design docs quote (docs/design/11.1,
 * docs/design/10.0), computed from data/*.json, plus the playability floor
 * (acceptance A07): every playable faction must start each scenario with at
 * least MIN_COMMANDERS characters of level >= 2 (2 field armies + 1 garrison).
 *
 * On-stage rule (docs/design/11.1): (appear === 0 ? birth + appear_offset : appear) <= year
 * and death >= year (a death during the scenario year happens after the spring start).
 * Both this tool and tools/gen_chars.js read cast_bounds, so the rule cannot drift.
 *
 * Usage: node hundred/tools/charstats.js [--json]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const DATA = path.resolve(__dirname, '..', 'data');
const read = (n) => JSON.parse(fs.readFileSync(path.join(DATA, n), 'utf8'));
const chars = read('characters.json').characters;
const OFF = read('rules.json').cast_bounds.appear_offset;
const scenarios = read('scenarios.json').scenarios;
const playable = read('factions.json').factions.filter((f) => f.playable).map((f) => f.id);
const MIN_COMMANDERS = 3;

const onStage = (year) => chars.filter((c) =>
  (c.appear === 0 ? c.birth + OFF : c.appear) <= year && (c.death === 0 || c.death >= year));

const problems = [];
const report = { total: chars.length, appear_offset: OFF, min_commanders: MIN_COMMANDERS, scenarios: {} };
for (const sc of scenarios) {
  const live = onStage(sc.year);
  const byFac = {}, cmd = {};
  for (const c of live) {
    byFac[c.faction] = (byFac[c.faction] || 0) + 1;
    if (c.level >= 2) cmd[c.faction] = (cmd[c.faction] || 0) + 1;
  }
  report.scenarios[sc.year] = {
    on_stage: live.length,
    commanders: Object.values(cmd).reduce((a, b) => a + b, 0),
    per_faction: byFac,
    per_faction_commanders: cmd,
  };
  for (const f of playable) {
    const n = cmd[f] || 0;
    if (n < MIN_COMMANDERS) problems.push(sc.year + ' ' + f + ': ' + n + ' commanders < ' + MIN_COMMANDERS);
    if (!live.some((c) => c.faction === f)) problems.push(sc.year + ' ' + f + ': no one on stage');
  }
}
const hist = chars.filter((c) => c.historical).length;
report.historical = hist;
report.fictional = chars.length - hist;
report.eras = chars.reduce((o, c) => (o[c.era] = (o[c.era] || 0) + 1, o), {});

if (process.argv.includes('--json')) console.log(JSON.stringify(report));
else {
  console.log('total ' + report.total + '  historical ' + hist + '  fictional ' + report.fictional +
    '  (' + (100 * hist / report.total).toFixed(1) + '% / ' + (100 * report.fictional / report.total).toFixed(1) + '%)');
  console.log('eras: ' + JSON.stringify(report.eras));
  for (const sc of scenarios) {
    const r = report.scenarios[sc.year];
    console.log('S' + sc.year + ' on_stage=' + r.on_stage + ' commanders=' + r.commanders +
      '  playable: ' + playable.map((f) => f + '=' + (r.per_faction_commanders[f] || 0)).join(' '));
  }
}
if (problems.length) {
  console.log('CHARSTATS FAIL');
  for (const p of problems) console.log('  - ' + p);
  process.exit(1);
}
if (!process.argv.includes('--json')) {
  console.log('charstats: OK — ' + scenarios.length + ' scenarios x ' + playable.length +
    ' playable factions, each >= ' + MIN_COMMANDERS + ' commanders (appear_offset ' + OFF + ')');
}

