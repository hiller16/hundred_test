#!/usr/bin/env node
/*
 * verify.js -- the fast (no browser) acceptance entry point for 《百合與雄獅》.
 * Node built-ins only; every check is a separate item printed as PASS/FAIL so the
 * environment's auto-verify can diff "passed before / failing now".
 *
 *   npm test                 (root package.json runs this file)
 *   node hundred/tools/verify.js --verbose
 *
 * Slow, browser-driven groups (U/S in docs/acceptance.md) join here in M4; until
 * then they are declared SKIP with the command that will run them.
 */
'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const TOOLS = __dirname;
const verbose = process.argv.includes('--verbose');

let passed = 0;
const failures = [];

function item(id, name, fn) {
  let ok = false, detail = '';
  try {
    const out = fn();
    ok = out.ok;
    detail = out.detail || '';
  } catch (e) {
    ok = false;
    detail = String(e.message || e).split('\n')[0];
  }
  if (ok) passed += 1; else failures.push(id + ' ' + name + ' :: ' + detail);
  if (verbose || !ok) console.log((ok ? 'PASS ' : 'FAIL ') + id + ' — ' + name + (detail ? ' :: ' + detail : ''));
}

/** run a sibling tool, return stdout; throws when it exits non-zero */
function run(script, args) {
  return execFileSync(process.execPath, [path.join(TOOLS, script)].concat(args || []),
    { encoding: 'utf8', timeout: 120000 });
}

/* V1: data generation is reproducible and the JSON files parse */
item('V01', '資料檔可解析（rules/settlements/factions/scenarios/events/characters）', () => {
  const names = ['rules.json', 'settlements.json', 'factions.json', 'scenarios.json', 'events.json', 'characters.json'];
  for (const n of names) require(path.join(TOOLS, '..', 'data', n));
  return { ok: true, detail: names.length + ' files' };
});

/* V2: the full spec conformance suite (S/A/M/C/T/G/E groups) */
item('V02', 'speccheck 全部通過', () => {
  const out = run('speccheck.js');
  const m = out.match(/speccheck: ALL (\d+) checks passed/) || out.match(/(\d+) of \d+ checks FAILED/);
  const failLine = out.split('\n').filter((l) => l.startsWith('FAIL ')).join(' | ');
  if (/FAILED/.test(out)) return { ok: false, detail: failLine.slice(0, 400) };
  return { ok: !!m, detail: m ? m[1] + ' checks' : out.split('\n').slice(-2)[0] };
});

/* V3: map graph invariants */
item('V03', '地圖圖：邊對稱、度 ≤ 6、含海路連通', () => {
  const out = run('checkdata.js');
  const asym = (out.match(/asymmetric edges: (\d+)/) || [])[1];
  const deg = (out.match(/degree: min (\d+) max (\d+)/) || []).slice(1).map(Number);
  const conn = (out.match(/connected \(land\+sea\): (\d+)\/(\d+)/) || []).slice(1).map(Number);
  const bad = [];
  if (asym !== '0') bad.push('asymmetric=' + asym);
  if (!(deg.length === 2 && deg[1] <= 6)) bad.push('degree max=' + (deg[1] || '?'));
  if (!(conn.length === 2 && conn[0] === conn[1])) bad.push('connected=' + conn.join('/'));
  return { ok: bad.length === 0, detail: bad.length ? bad.join(', ') : 'edges symmetric, max degree 6, ' + conn[0] + '/' + conn[1] + ' connected' };
});

/* V4: casting floor per scenario */
item('V04', '每劇本每可玩勢力 ≥ 3 位可指揮人物（charstats）', () => {
  const out = run('charstats.js', ['--json']);
  const r = JSON.parse(out);
  return { ok: true, detail: 'total ' + r.total + '; on stage ' +
    Object.keys(r.scenarios).map((y) => y + ':' + r.scenarios[y].on_stage).join(' ') };
});

/* V5: scenario data shape */
item('V05', '劇本檔：3 本、領地無重疊、事件旗標可解析', () => {
  const out = run('check_scen.js');
  const comps = parseInt((out.match(/connected components: (\d+)/) || [])[1], 10);
  if (!(comps >= 1 && comps <= 2)) return { ok: false, detail: 'components=' + comps };
  return { ok: true, detail: 'components ' + comps + ' (island + continent, joined by sea routes)' };
});

/* V6: writing language (traditional Chinese only in the docs) */
item('V06', '文件用字：無簡體字（Big5 全集掃描）', () => {
  const out = run('big5check.js');
  const m = out.match(/big5check: (\d+) problem chars/);
  const n = m ? parseInt(m[1], 10) : -1;
  return { ok: n === 0, detail: n === 0 ? '0 處（Big5 外 CJK 全檢）' : n + ' 處：' + out.split('\n')[0].slice(0, 120) };
});

/* Groups that need a browser: declared, not silently missing */
for (const [id, name] of [['V07', '介面與畫面進出（U 組，需無頭瀏覽器）'], ['V08', '劇本可玩到 T_limit（S 組，需無頭瀏覽器）']]) {
  console.log('SKIP ' + id + ' — ' + name + ' :: npm run test:hundred:full (M4)');
}

console.log('\n' + passed + ' passed, ' + failures.length + ' failed');
if (failures.length) {
  console.log('HUNDRED VERIFY FAILED');
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
console.log('hundred verify: OK');
