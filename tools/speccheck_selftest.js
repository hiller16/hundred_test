#!/usr/bin/env node
/*
 * speccheck_selftest.js — destructive self-tests for tools/speccheck.js
 * (v4 審查 item 8c).
 *
 * The reviewer broke two things on a copy of the docs and speccheck still said
 * "all green". Both breaks are now pinned here, so the checker has to prove it
 * still catches them:
 *
 *   D1  delete the definition `ransom_base = 60 + might/2 + lead/3 + admin/4`
 *       from §5.5 (leaving the name mentioned in prose) → SC-M:vars must FAIL.
 *       A "definition" here means `name = …` or a definition table cell, not a
 *       passing mention (v4 審查 8a tightened this).
 *   D2  clear the acceptance-ID cell of the `INT-TAX` row in trace.md §2
 *       → SC-C02b must FAIL (SC-C02 alone only proves the code appears).
 *   D3  put the inland castle `GUIINES` (harbor = 0) back into
 *       `rules.json.sea.zones.channel.ports` → SC-G04 must FAIL
 *       （v4 審查 item 7 的遺留：海區港口清單混入非港口）。
 *
 * Each mutation is applied to a copy of docs/ (and, for D3, data/) under hundred/_selftest/
 * (git-ignored); data files are read from the real place. Run:
 *   node hundred/tools/speccheck_selftest.js
 * Exit code is non-zero when any self-test does not FAIL as required.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const HUNDRED = path.resolve(__dirname, '..');
const SRC_DOCS = path.join(HUNDRED, 'docs');
const SRC_DATA = path.join(HUNDRED, 'data');   // v5（ST-D3）：資料面的破壞也要能量測

const TMP = path.join(HUNDRED, '_selftest');
const SPECCHECK = path.join(__dirname, 'speccheck.js');

function freshCopy(name, withData) {
  const dest = path.join(TMP, name, 'docs');
  const ddir = path.join(TMP, name, 'data');
  fs.rmSync(path.join(TMP, name), { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(SRC_DOCS, dest, { recursive: true });
  if (withData) fs.cpSync(SRC_DATA, ddir, { recursive: true });
  return { docs: dest, data: withData ? ddir : SRC_DATA };
}
function readIn(dir, rel) { return fs.readFileSync(path.join(dir, rel), 'utf8'); }
function writeIn(dir, rel, text) { fs.writeFileSync(path.join(dir, rel), text, 'utf8'); }

/** run speccheck against a docs copy and return the ids of the FAIL lines */
function runSpeccheck(dir, group, dataDir) {
  const args = [SPECCHECK, '--docs', dir, '--only', group];
  if (dataDir) args.push('--data', dataDir);
  let out = '';
  try {
    out = execFileSync(process.execPath, args,
      { encoding: 'utf8', timeout: 120000 });
  } catch (e) {
    out = (e.stdout || '') + (e.stderr || '');
  }
  const failed = [];
  for (const line of out.split(/\r?\n/)) {
    /* printed shape: "FAIL <group> <id> — <name> :: <detail>" */
    if (/^FAIL\s/.test(line)) failed.push(line);
  }
  return { failed, out };
}

const tests = [
  {
    id: 'ST-D1', name: '刪掉 ransom_base 的定義式 → SC-M:vars 必須 FAIL',
    group: 'M',
    apply(dir) {
      const rel = path.join('design', '05-officers.md');
      const src = readIn(dir, rel);
      const cut = src.replace('`ransom_base = 60 + might/2 + lead/3 + admin/4`', '既有 `ransom_base`（本破壞已刪定義式）');
      if (cut === src) throw new Error('找不到要刪的定義式（05 章文字改過了，請更新本自測）');
      writeIn(dir, rel, cut);
    },
    expect: 'SC-M:vars',
  },
  {
    id: 'ST-D2', name: '清空 trace.md 中 INT-TAX 列的驗收欄 → SC-C02b 必須 FAIL',
    group: 'C',
    apply(dir) {
      const rel = 'trace.md';
      const lines = readIn(dir, rel).split(/\r?\n/);
      const i = lines.findIndex((l) => /^\s*\|\s*`INT-TAX`/.test(l));
      if (i < 0) throw new Error('找不到 INT-TAX 列（trace.md 格式改過了，請更新本自測）');
      const cells = lines[i].split('|');
      const codeIdx = cells.findIndex((c) => /`INT-TAX`/.test(c));
      const accIdx = codeIdx + 3;            // code | 名稱 | WP | 驗收 ID
      if (!/U02/.test(cells[accIdx] || '')) throw new Error('INT-TAX 列的驗收欄不在預期位置（索引 ' + accIdx + '）');
      cells[accIdx] = '  ';                   // 清空，等於「這條指令沒掛驗收」
      lines[i] = cells.join('|');
      writeIn(dir, rel, lines.join('\n'));
    },
    expect: 'SC-C02b',
  },
  {
    id: 'ST-D3', name: '把內陸城堡 GUIINES（harbor=0）放回 channel 港口清單 → SC-G04 必須 FAIL',
    group: 'G', usesData: true,
    apply(docsDir, data) {
      const src = JSON.parse(readIn(data, 'rules.json'));
      const ports = src.sea.zones.channel.ports;
      if (ports.includes('GUIINES')) throw new Error('channel 名單已含 GUIINES（本自測的前提是「已移除」，請更新本自測）');
      ports.push('GUIINES');
      writeIn(data, 'rules.json', JSON.stringify(src, null, 2) + '\n');
    },
    expect: 'SC-G04',
  },
];

let bad = 0;
fs.mkdirSync(TMP, { recursive: true });
for (const t of tests) {
  let dir, res;
  try {
    dir = freshCopy(t.id, !!t.usesData);
    t.apply(dir.docs, dir.data);
    res = runSpeccheck(dir.docs, t.group, t.usesData ? dir.data : null);
  } catch (e) {
    console.log('FAIL ' + t.id + ' — ' + t.name + ' :: ' + e.message);
    bad += 1;
    continue;
  }
  const caught = res.failed.some((l) => l.includes(t.expect));
  const clean = runSpeccheck(SRC_DOCS, t.group).failed.length === 0;
  if (!clean) {
    console.log('FAIL ' + t.id + ' — ' + t.name + ' :: 未破壞的 docs 在 ' + t.group + ' 群已有失敗（'
      + runSpeccheck(SRC_DOCS, t.group).failed.join(',') + '），自測結果不可信');
    bad += 1;
  } else if (caught) {
    console.log('PASS ' + t.id + ' — ' + t.name + '（破壞後 ' + t.expect + ' 如期 FAIL）');
  } else {
    console.log('FAIL ' + t.id + ' — ' + t.name + ' :: 破壞後 ' + t.expect + ' 仍通過（檢查器太寬）');
    console.log('       破壞後的 FAIL 行：' + (res.failed.length ? res.failed.slice(0, 3).join(' ‖ ').slice(0, 300) : '（無任何 FAIL）'));
    bad += 1;
  }
  fs.rmSync(path.join(TMP, t.id), { recursive: true, force: true });
}

console.log('');
console.log(bad === 0 ? 'speccheck selftest: OK (' + tests.length + ' destructive cases caught)'
  : 'speccheck selftest: ' + bad + ' of ' + tests.length + ' FAILED');
process.exit(bad === 0 ? 0 : 1);
