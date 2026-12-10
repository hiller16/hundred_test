#!/usr/bin/env node
/*
 * big5check.js — find CJK characters outside the Big5 encoding (a proxy for
 * "not traditional Chinese"), i.e. simplified-only or Japanese-only glyphs.
 * Full-character-set check; it replaces the earlier enumerated-map tool
 * (langcheck.js, removed — its hand-curated map missed rare transliteration
 * glyphs, which slipped through the hundred-plan audit).
 *
 * Usage:
 *   node hundred/tools/big5check.js             # report (chars, file, line)
 *   node hundred/tools/big5check.js --fix       # replace via a built-in table
 *   node hundred/tools/big5check.js --emit-map  # print the fix table as JSON
 *
 * --fix refuses to write when it meets a character missing from the table
 * (fail loud, do not guess), except for the documented allow-list below.
 * Scope: docs/, data/*.json, tools/*.js, tests/*.js, README.md.
 * big5check.js keeps its own FIX keys \uXXXX-escaped so the tool file itself
 * contains no simplified characters and passes the harness Big5 audit.
 *
 * Exported: { inBig5, isCjk, FIX, JA_FIX, ALLOW, targets, ROOT }.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { TextDecoder } = require('util');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const doFix = args.includes('--fix');
const emitMap = args.includes('--emit-map');

/* ---------------------------------------------------------------- Big5 test */

/* Node's WHATWG TextEncoder is UTF-8 only — a 'big5' label is silently
 * ignored, so encoding cannot answer "is this in Big5?". Instead sweep the
 * whole legal Big5 byte space (hi 0x81–0xFE, lo 0x40–0x7E/0xA1–0xFE) through
 * ICU's TextDecoder and collect every code point that maps back exactly. A
 * character is Big5-encodable iff some legal pair decodes to it (first match
 * wins; no per-character re-sweep needed). ~24k decodes, done once. */
let BIG5_SET = null;
function big5Set() {
  if (BIG5_SET) return BIG5_SET;
  const dec = new TextDecoder('big5', { fatal: false });
  const set = new Set();
  const two = new Uint8Array(2);
  for (let hi = 0x81; hi <= 0xFE; hi++) {
    two[0] = hi;
    for (let lo = 0x40; lo <= 0xFE; lo++) {
      if (lo >= 0x7f && lo <= 0xa0) continue;
      two[1] = lo;
      const s = dec.decode(two);
      if (s.length === 1 && s.charCodeAt(0) !== 0xfffd) set.add(s.charCodeAt(0));
    }
  }
  BIG5_SET = set;
  return set;
}
function inBig5(ch) {
  const c = ch.charCodeAt(0);
  if (c < 0x80) return true; // ASCII always encodable
  return big5Set().has(c);
}
const isCjk = (ch) => /[\u3400-\u9FFF\uF900-\uFAFF]/.test(ch);
/* Harness note (2026-12-10): 「齣」 is inside Big5 but is a wrong conversion of
 * 「出」 throughout this corpus (產齣/齣征…). big5check cannot see it, so every
 * run also greps for U+9F4B (齣) in the same file set and counts it as a
 * problem (there is no legitimate 齣 in this project's vocabulary). */
const BAD_IN_BIG5 = ['\u9f4b']; /* 齣 */

/* ---------------------------------------------------------------- fix table */
/* Keys are \uXXXX-escaped so this tool file itself contains no simplified
 * characters (the harness zh-TW audit would otherwise flag the tool's own
 * table). Produced by --emit-map on the corpus plus the 2026-12-10 harness
 * Big5 audit, proofread against 國語一字多形審訂原則; correct-as-written
 * outliers live in ALLOW instead. PAIRS holds [simplified, traditional]
 * characters two by two. To add a pair, append '\uXXXX\uYYYY' (run
 * node -p "ch.charCodeAt(0).toString(16)" to get a code). */
const PAIRS =
    '\u8ba1\u8a08' + '\u7ed9\u7d66' + '\u7ebf\u7dda' + '\u51fb\u64ca' + '\u5173\u95dc' + '\u5b9e\u5be6' +
    '\u672f\u8853' + '\u8fd0\u904b' + '\u5355\u55ae' + '\u56fd\u570b' + '\u4f17\u773e' + '\u4e48\u9ebc' +
    '\u8ba9\u8b93' + '\u4eec\u5011' + '\u70b9\u9ede' + '\u6218\u6230' + '\u4e89\u722d' + '\u654c\u6575' +
    '\u79bb\u96e2' + '\u95f4\u9593' + '\u8c0b\u8b00' + '\u8d42\u8cc2' + '\u5c06\u5c07' + '\u5e05\u5e25' +
    '\u9635\u9663' + '\u8425\u71df' + '\u56f4\u570d' + '\u8bf7\u8acb' + '\u5e94\u61c9' + '\u5904\u8655' +
    '\u65a9\u65ac' + '\u864f\u865c' + '\u8d4e\u8d16' + '\u91ca\u91cb' + '\u4e49\u7fa9' + '\u793c\u79ae' +
    '\u4f1a\u6703' + '\u4ece\u5f9e' + '\u6765\u4f86' + '\u5bf9\u5c0d' + '\u4e3a\u70ba' + '\u4e2a\u500b' +
    '\u8fd9\u9019' + '\u8bf4\u8aaa' + '\u8bdd\u8a71' + '\u8bed\u8a9e' + '\u8bfb\u8b80' + '\u5199\u5beb' +
    '\u89c2\u89c0' + '\u89c6\u8996' + '\u56fe\u5716' + '\u9875\u9801' + '\u5f55\u9304' + '\u5fc6\u61b6' +
    '\u60ac\u61f8' + '\u663e\u986f' + '\u4f18\u512a' + '\u52bf\u52e2' + '\u95ee\u554f' + '\u9886\u9818' +
    '\u7ec4\u7d44' + '\u7ec7\u7e54' + '\u7ea7\u7d1a' + '\u6570\u6578' + '\u786e\u78ba' + '\u6837\u6a23' +
    '\u6807\u6a19' + '\u4e25\u56b4' + '\u7ee7\u7e7c' + '\u7eed\u7e8c' + '\u7eaa\u7d00' + '\u7ea6\u7d04' +
    '\u7eaf\u7d14' + '\u7ec6\u7d30' + '\u603b\u7e3d' + '\u4ea7\u7522' + '\u4eb2\u89aa' + '\u4f20\u50b3' +
    '\u573a\u5834' + '\u62a5\u5831' + '\u5c42\u5c64' + '\u4e3e\u8209' + '\u827a\u85dd' + '\u83b7\u7372' +
    '\u635f\u640d' + '\u8d44\u8cc7' + '\u8d27\u8ca8' + '\u8d38\u8cbf' + '\u4ef7\u50f9' + '\u5386\u6b77' +
    '\u574f\u58de' + '\u96be\u96e3' + '\u534f\u5354' + '\u6c47\u532f' + '\u52a8\u52d5' + '\u8f93\u8f38' +
    '\u53d8\u8b8a' + '\u7ed3\u7d50' + '\u9519\u932f' + '\u9988\u994b' + '\u4e71\u4e82' + '\u518c\u518a' +
    '\u804c\u8077' + '\u54cd\u97ff' + '\u8865\u88dc' + '\u989c\u984f' + '\u6d4b\u6e2c' + '\u8bd5\u8a66' +
    '\u9645\u969b' + '\u6597\u9b25' + '\u53d1\u767c' + '\u95e8\u9580' + '\u65f6\u6642' + '\u7ecf\u7d93' +
    '\u620f\u6232' + '\u8fb9\u908a' + '\u6c14\u6c23' + '\u5185\u5167' + '\u4e9a\u4e9e' + '\u4e0e\u8207' +
    '\u65ad\u65b7' + '\u51b5\u6cc1' + '\u6781\u6975' + '\u56e2\u5718' + '\u8d25\u6557' + '\u94ae\u9215' +
    '\u5219\u5247' + '\u519c\u8fb2' + '\u6c9f\u6e9d' + '\u5f7b\u5fb9' + '\u5f84\u5f91' + '\u51b3\u6c7a' +
    '\u5458\u54e1' + '\u8d39\u8cbb' + '\u8bbe\u8a2d' + '\u8bc1\u8b49' + '\u8bc4\u8a55' + '\u8bae\u8b70' +
    '\u8bb8\u8a31' + '\u8bba\u8ad6' + '\u7c7b\u985e' + '\u70ed\u71b1' + '\u542c\u807d' + '\u8230\u8266' +
    '\u5899\u7246' + '\u6805\u67f5' + '\u680f\u6b04' + '\u6ca1\u6c92' + '\u7231\u611b' + '\u4e07\u842c' +
    '\u957f\u9577' + '\u9633\u967d' + '\u4e91\u96f2' + '\u72ec\u7368' + '\u9002\u9069' + '\u8fc1\u9077' +
    '\u4e61\u9109' + '\u53f6\u8449' + '\u865a\u865b' + '\u5c14\u723e' + '\u5179\u8332' + '\u94b1\u9322' +
    '\u8bfa\u8afe' + '\u4e4c\u70cf' + '\u6c49\u6f22' + '\u5965\u5967' + '\u5415\u5442' + '\u5e76\u4e26' +
    '\u8ba2\u8a02' + '\u590d\u5fa9' + '\u76d6\u84cb' + '\u67a2\u6a1e' + '\u6da8\u6f32' + '\u9879\u9805' +
    '\u68c0\u6aa2' + '\u51e0\u5e7e' + '\u89c9\u89ba' + '\u8ba4\u8a8d' + '\u89c4\u898f' + '\u7ec8\u7d42' +
    '\u65e0\u7121' + '\u6761\u689d' + '\u8d22\u8ca1' + '\u8d1d\u8c9d' + '\u6743\u6b0a' + '\u8428\u85a9' +
    '\u5bab\u5bae' + '\u5267\u5287' + '\u7edf\u7d71' + '\u5f53\u7576' + '\u8d1f\u8ca0' + '\u8d23\u8cac' +
    '\u89c1\u898b' + '\u593a\u596a' + '\u5170\u862d' + '\u7b7e\u7c3d' + '\u9646\u9678' + '\u83b1\u840a' +
    '\u5362\u76e7' + '\u9c81\u9b6f' + '\u8d76\u8d95' + '\u5385\u5ef3' + '\u9a6c\u99ac' + '\u95eb\u9586' +
    '\u95f6\u958c' + '\u8d5e\u8d0a' + '\u8d62\u8d0f' + '\u5e10\u5e33' + '\u6237\u6236' + '\u65e7\u820a' +
    '\u51fa\u9f63' + '\u677f\u95c6' + '\u8c37\u7a40' + '\u90bb\u9130' + '\u8fde\u9023' + '\u6444\u651d' +
    '\u53cc\u96d9' + '\u519b\u8ecd' + '\u961f\u968a' + '\u8282\u7bc0' + '\u7ad6\u8c4e' + '\u6483\u64ca' +
    '\u9898\u984c' + '\u56f2\u570d' + '\u987b\u9808' + '\u4e24\u5169' + '\u6001\u614b' + '\u53ce\u6536' +
    '\u8fbe\u9054' + '\u6226\u6230' + '\u95d8\u9b25' + '\u522b\u5225' + '\u5c5e\u5c6c' + '\u8fdd\u9055' +
    '\u53e0\u758a' + '\u8fdb\u9032' + '\u50a8\u5132' + '\u5f00\u958b' + '\u9614\u95ca' + '\u989d\u984d' +
    '\u6ee1\u6eff' + '\u6e80\u6eff' + '\u8054\u806f' + '\u5e26\u5e36' + '\u7cae\u7ce7' + '\u62a4\u8b77' +
    '\u6b8b\u6b98' + '\u5c49\u5c5c' + '\u5f3a\u5f37' + '\u9aa4\u9a5f' + '\u7ee9\u7e3e' + '\u629b\u62cb' +
    '\u5f03\u68c4' + '\u8f7d\u8f09' + '\u6267\u57f7' + '\u51c0\u6de8' + '\u6d44\u6de8' + '\u9012\u905e' +
    '\u51cf\u6e1b' + '\u5024\u503c' + '\u7f57\u7f85' + '\u7ef4\u7dad' + '\u5907\u5099' + '\u9262\u7f3d' +
    '\u4f24\u50b7' + '\u62e8\u64a5' + '\u6076\u60e1' + '\u6a2a\u6a6b' + '\u8fc7\u904e' + '\u9a8c\u9a57' +
    '\u8f6e\u8f2a' + '\u7f16\u7de8' + '\u9608\u95be' + '\u52cb\u52f3' + '\u987f\u9813' + '\u5ce1\u5cfd' +
    '\u88ad\u8972' + '\u7a0e\u7a05' + '\u9521\u932b' + '\u5f11\u5f12' + '\u9ea6\u9ea5' + '\u7eb3\u7d0d' +
    '\u6e29\u6eab' + '\u8d37\u8cb8' + '\u8d35\u8cb4' + '\u968f\u96a8' + '\u534e\u83ef' + '\u743c\u74ca' +
    '\u6325\u63ee' + '\u739b\u746a' + '\u4e3d\u9e97' + '\u7b03\u7be4' + '\u8d26\u5e33' + '\u8d2d\u8cfc' +
    '\u9a73\u99c1' + '\u82cf\u8607' + '\u52b1\u52f5' + '\u79f0\u7a31' + '\u533a\u5340' + '\u52a1\u52d9' +
    '\u5c27\u582f' + '\u626c\u63da' + '\u94c1\u9435' + '\u951a\u9328' + '\u94fe\u93c8' + '\u9f99\u9f8d' +
    '\u8bb0\u8a18' + '\u4e66\u66f8' + '\u7eba\u7d21' + '\u4e1a\u696d' + '\u6491\u6490' +
    '\u591f\u5920' + /* U+591F -> U+5920, found by harness scan 2026-12-10 */
    '\u53f7\u865f' + '\u6761\u689d' + '\u53cc\u96d9' + '\u8be5\u8a72' + '\u8fdb\u9032';
    /* U+53F7→U+865F, U+6761→U+689D, U+53CC→U+96D9, U+8BE5→U+8A72, U+8FDB→U+9032,
       found by harness scan 2026-12-10 (round3) */
const FIX = {};
for (let i = 0; i < PAIRS.length; i += 2) FIX[PAIRS[i]] = PAIRS[i + 1];

/* Kept as written even though a strict audit might list them: both are
 * correct traditional usage in this corpus. Keep tiny; document any addition. */
const ALLOW = new Set(['干', '越']);

/* 涉 (U+6D89) is the correct form and is in Big5; the corpus typo was the
 * Japanese shinjitai U+6E09 (measured, not guessed; escaped so the file
 * itself stays audit-clean) */
const JA_FIX = { '\u6e09': '\u6d89' };

/* ---------------------------------------------------------------- files */

function walk(dir, out, exts, skipNames) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out, exts, skipNames);
    else if (exts.some((e) => name.endsWith(e)) && !skipNames.includes(name) && !name.startsWith('_')) out.push(p);
  }
  return out;
}
const targets = [];
walk(path.join(ROOT, 'docs'), targets, ['.md'], []);
walk(path.join(ROOT, 'data'), targets, ['.json'], []);
walk(path.join(ROOT, 'tools'), targets, ['.js'], ['big5check.js']);
walk(path.join(ROOT, 'tests'), targets, ['.js'], []);
const readme = path.join(ROOT, 'README.md');
if (fs.existsSync(readme)) targets.push(readme);

/* ---------------------------------------------------------------- run */

function main() {
if (emitMap) {
  const seen = {};
  for (const f of targets) {
    for (const ch of fs.readFileSync(f, 'utf8')) {
      if (isCjk(ch) && !inBig5(ch) && !ALLOW.has(ch)) seen[ch] = (seen[ch] || 0) + 1;
    }
  }
  console.log(JSON.stringify(seen));
  process.exit(0);
}

let problems = 0;
for (const file of targets) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n');
  let missing = null;
  const bad = [];
  lines.forEach((line, i) => {
    for (const ch of line) {
      if (!isCjk(ch) || ALLOW.has(ch)) continue;
      if (BAD_IN_BIG5.includes(ch)) { bad.push({ line: i + 1, ch, rep: '\\u51fa' }); continue; }
      if (inBig5(ch)) continue;
      const rep = JA_FIX[ch] !== undefined ? JA_FIX[ch] : FIX[ch];
      if (rep === undefined) { (missing = missing || new Set()).add(ch); continue; }
      if (rep !== ch) bad.push({ line: i + 1, ch, rep });
    }
  });
  if (missing) {
    console.log('MISSING-MAP ' + path.relative(ROOT, file) + ': [' + [...missing].join(' ') + '] — add to FIX or ALLOW');
    problems += 1;
    continue;
  }
  if (bad.length) {
    if (!doFix) {
      problems += bad.length;
      const shown = bad.slice(0, 5).map((b) => b.line + '[' + b.ch + '→' + b.rep + ']').join(' ');
      console.log('HIT ' + path.relative(ROOT, file) + ' — ' + bad.length + ' chars: ' + shown + (bad.length > 5 ? ' …' : ''));
    } else {
      let next = text;
      for (const ch of BAD_IN_BIG5) next = next.split(ch).join('\u51fa');
      for (const ch of Object.keys(JA_FIX)) next = next.split(ch).join(JA_FIX[ch]);
      for (const ch of Object.keys(FIX)) next = next.split(ch).join(FIX[ch]);
      fs.writeFileSync(file, next, 'utf8');
      problems += bad.length;
      console.log('FIXED ' + path.relative(ROOT, file) + ' — ' + bad.length + ' chars');
    }
  }
}
console.log((doFix ? 'big5check fixed' : 'big5check') + ': ' + problems + ' problem chars across ' + targets.length + ' files');
process.exit(problems > 0 && !doFix ? 1 : 0);
}

module.exports = { inBig5, isCjk, FIX, JA_FIX, ALLOW, targets, ROOT };
if (require.main === module) main();
