#!/usr/bin/env node
/*
 * tests/run.js -- 《百合與雄獅》 acceptance runner (docs/acceptance.md).
 * Node built-ins only. Prints one PASS/FAIL line per check so the environment can
 * diff "passed before / failing now", and exits non-zero when anything fails.
 *
 *   node hundred/tests/run.js                 # fast group (< 30 s)
 *   node hundred/tests/run.js --full          # + browser, AI simulation, long scenarios
 *   node hundred/tests/run.js data map        # only the named groups
 *
 * Groups and where they live:
 *   spec        speccheck S/A/M/C/T/G/E  (tools/speccheck.js)
 *   data        casting + map graph invariants (tools/charstats.js, tools/checkdata.js, tools/check_scen.js)
 *   lang        writing system of the docs (tools/big5check.js)
 *   formulas    F 組（tests/formulas.js）        —— built in M1
 *   battle      B 組（tests/battle.js）          —— built in M1
 *   determinism D 組（tests/determinism.js）     —— built in M1
 *   ai          M 組（tools/sim.js + tests/ai.js）—— built in M3
 *   scenarios   S 組（tests/browser.js scenario）  —— built in M4
 *   browser     U 組（tests/browser.js）           —— built in M4
 *   build       X 組（tools/build.js + tools/check.js）—— built in M5
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TOOLS = path.join(ROOT, 'tools');
const argv = process.argv.slice(2);
const full = argv.includes('--full');
const verbose = argv.includes('--verbose') || true;
const wanted = argv.filter((a) => !a.startsWith('--'));
/* Current milestone progress: planning = 0, M1 = 1, … Raise this at each
 * milestone acceptance. A group whose build-milestone has passed but is
 * still SKIP counts as FAIL (docs/acceptance.md, 里程碑欄). */
const MILESTONE = 0;

let passed = 0;
const failures = [];
const skipped = [];

function say(line) { console.log(line); }

function record(id, name, ok, detail) {
  if (ok) passed += 1; else failures.push(id + ' ' + name + ' :: ' + detail);
  if (ok ? verbose : true) say((ok ? 'PASS ' : 'FAIL ') + id + ' — ' + name + (detail ? ' :: ' + detail : ''));
}

function skip(id, name, why, ms) {
  if (typeof ms === 'number' && MILESTONE >= ms) {
    record(id, name, false, '已屆 M' + ms + ' 但測試仍 SKIP（' + why + '）');
    return;
  }
  skipped.push(id + ' ' + name);
  say('SKIP ' + id + ' — ' + name + ' :: ' + why);
}

function run(file, args) {
  return execFileSync(process.execPath, [file].concat(args || []),
    { encoding: 'utf8', timeout: 180000 });
}

function tool(name, args) { return run(path.join(TOOLS, name), args); }
function has(file) { return fs.existsSync(path.join(ROOT, file)); }

/** run a checker and forward its PASS/FAIL lines, counting them here */
function forward(id, name, file, args) {
  let out = '';
  let crashed = null;
  try {
    out = run(path.join(ROOT, file), args);
  } catch (e) {
    crashed = e;
    out = (e.stdout || '') + (e.stderr || '');
  }
  let seen = 0;
  for (const line of out.split('\n')) {
    if (/^(PASS|FAIL) /.test(line)) { seen += 1; say(line); }
  }
  const failedLines = out.split('\n').filter((l) => l.startsWith('FAIL ')).length;
  if (seen === 0) {
    record(id, name, !crashed, crashed ? String(crashed.message).split('\n')[0] : out.trim().split('\n').slice(-1)[0]);
  } else {
    record(id, name + '（' + (seen - failedLines) + '/' + seen + ' 項）', !crashed && failedLines === 0,
      failedLines ? failedLines + ' 項失敗' : '全部通過');
  }
}

const groups = {
  spec: () => forward('spec', 'speccheck 規格檢核（S/A/M/C/T/G/E）', 'tools/speccheck.js', ['--verbose']),
  data: () => {
    forward('A-data', '資料完整性（speccheck A 群）', 'tools/speccheck.js', ['--verbose', '--only', 'A']);
    let out;
    try { out = tool('charstats.js'); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); record('A07', '每劇本每可玩勢力 ≥ 3 位可指揮人物', false, 'charstats 非零結束'); return; }
    const okChar = /charstats: OK/.test(out);
    const mins = [...out.matchAll(/playable: (.*)/g)].map((m) => m[1]);
    record('A07', '每劇本每可玩勢力 ≥ 3 位可指揮人物', okChar, okChar ? mins.join(' | ') : out.slice(0, 200));

    try { out = tool('checkdata.js'); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
    const asym = (out.match(/asymmetric edges: (\d+)/) || [])[1];
    const deg = (out.match(/degree: min (\d+) max (\d+)/) || []).slice(1).map(Number);
    const conn = (out.match(/connected \(land\+sea\): (\d+)\/(\d+)/) || []).slice(1).map(Number);
    const hops = (out.match(/longest land hop-chain: (\d+)/) || [])[1];
    const bad = [];
    if (asym !== '0') bad.push('asymmetric=' + asym);
    if (!(deg.length === 2 && deg[0] >= 1 && deg[1] <= 6)) bad.push('degree=' + (deg[1] || '?'));
    if (!(conn.length === 2 && conn[0] === conn[1])) bad.push('connected=' + conn.join('/'));
    record('A08', '據點圖對稱、度 1–6、含海路連通', bad.length === 0,
      bad.length ? bad.join(', ') : 'edges symmetric、max degree ' + deg[1] + '、' + conn[0] + '/' + conn[1] + ' 連通、最長內陸 ' + hops + ' 跳');

    let scOut = '';
    let scBad = null;
    try { scOut = tool('check_scen.js'); } catch (e) { scBad = e; scOut = (e.stdout || '') + (e.stderr || ''); }
    const comps = parseInt((scOut.match(/connected components: (\d+)/) || [])[1], 10);
    record('A09', '劇本領地可解析且地圖分區合理', !scBad && comps >= 1 && comps <= 2,
      scBad ? String(scBad.message).split('\n')[0] : '陸地分量 ' + comps + '（島＋大陸，由海路相連）');
  },
  lang: () => {
    const out = tool('big5check.js');
    const m = out.match(/big5check: (\d+) problem chars across (\d+) files/);
    const n = m ? parseInt(m[1], 10) : -1;
    record('L01', '文件用字為繁體（Big5 全集掃描）', n === 0,
      n === 0 ? '0 處非繁體字（Big5 外 CJK 全檢）' : n + ' 處（' + out.split('\n')[0].slice(0, 100) + '）');
  },
  /* v4 審查 8c：檢查器自己的破壞性自我測試（speccheck 太寬就會在這裡紅） */
  selftest: () => forward('ST', 'speccheck 破壞性自我測試（刪定義式／清空驗收欄必須變紅）', 'tools/speccheck_selftest.js'),
  formulas: () => skip('F', '公式單元測試（tests/formulas.js）', 'M1 建立（§4–§7 每條公式 3 個案例）', 1),
  battle: () => skip('B', '戰鬥測試（tests/battle.js）', 'M1 建立（B-01…B-17，§13.3C）', 1),
  determinism: () => skip('D', '確定性（tests/determinism.js）', 'M1 建立（同種子重播 30 季）', 1),
  ai: () => full ? skip('M', 'AI 模擬（tools/sim.js）', 'M3 建立（8 種子 × 120 季）', 3) : null,
  scenarios: () => full ? skip('S-scen', '劇本長跑（tests/browser.js scenario）', 'M1 起（60 季）／M3 完整（三劇本＋T_limit）', 1) : null,
  browser: () => full ? skip('U', '畫面進出與點擊數（tests/browser.js）', 'M4 建立（無頭瀏覽器）', 4) : null,
  build: () => full ? skip('X', '單檔交付體檢（tools/build.js）', 'M5 建立（dist/index.html）', 5) : null,
};

const order = wanted.length ? wanted : ['spec', 'selftest', 'data', 'lang', 'formulas', 'battle', 'determinism'].concat(full ? ['ai', 'scenarios', 'browser', 'build'] : []);
for (const g of order) {
  if (!groups[g]) { record('GRP', '群組名稱可辨識（' + g + '）', false, 'run.js 不認識此群組（拼錯或尚未實作）'); continue; }
  groups[g]();
}

say('');
say(passed + ' passed, ' + failures.length + ' failed' + (skipped.length ? ', ' + skipped.length + ' skipped' : '') +
  (full ? ' [full]' : ' [fast]'));
if (failures.length) {
  say('HUNDRED TESTS FAILED');
  for (const f of failures) say('  - ' + f);
  process.exit(1);
}
say('hundred tests: OK');
