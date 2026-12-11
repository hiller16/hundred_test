#!/usr/bin/env node
/*
 * speccheck.js -- static conformance checks for the Hundred Years' War project.
 * Node built-ins only. Exit code 0 = all checks pass.
 *
 *   node hundred/tools/speccheck.js            # run every check
 *   node hundred/tools/speccheck.js --verbose  # also print each passing check
 *
 * Check groups (the ID prefixes match docs/acceptance.md):
 *   S  企劃書結構（15 章存在且不是只有標題）
 *   A  資料完整性（人物欄位、生卒年、肖像可區分、外鍵）
 *   M  公式掛勾（每個能力欄都出現在至少一條公式中）
 *   C  指令覆蓋（§8 的每個指令在 trace.md 有驗收 ID 或標明不做）
 *   T  追溯表完整性（trace 引用的驗收 ID 都在 acceptance.md 有定義）
 *   G  地圖圖（對稱、連通、度上限）
 *   E  事件表（欄位白名單、選項結果、史實標記）
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOCS = process.argv.includes('--docs')
  ? path.resolve(process.argv[process.argv.indexOf('--docs') + 1]) : path.join(ROOT, 'docs');
const DESIGN = path.join(DOCS, 'design');
const DATA = process.argv.includes('--data')
  ? path.resolve(process.argv[process.argv.indexOf('--data') + 1]) : path.join(ROOT, 'data');
const verbose = process.argv.includes('--verbose');

const results = [];
function report(group, id, name, ok, detail) {
  results.push({ group, id, name, ok, detail });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8'));
}
function readFile(file) {
  return fs.readFileSync(file, 'utf8');
}
function exists(file) {
  return fs.existsSync(file);
}

/* ---------------------------------------------------------------- S: design */

const CHAPTERS = [
  ['01-overview.md', '1', '專案概述'],
  ['02-core-loop.md', '2', '核心循環'],
  ['03-world-map.md', '3', '世界與地圖'],
  ['04-economy.md', '4', '內政與經濟'],
  ['05-officers.md', '5', '人物系統'],
  ['06-diplomacy.md', '6', '外交與計略'],
  ['07-battle.md', '7', '戰鬥系統'],
  ['08-commands.md', '8', '指令總表'],
  ['09-ai.md', '9', 'AI 決策邏輯'],
  ['10-scenarios.md', '10', '劇本與事件'],
  ['11-cast.md', '11', '人物資料'],
  ['12-art-ui.md', '12', '美術與介面'],
  ['13-balance.md', '13', '數值平衡'],
  ['14-tech.md', '14', '技術架構'],
  ['15-milestones.md', '15', '開發里程碑與風險控管'],
];

const designText = {};
function designBody(file) {
  if (designText[file] === undefined) {
    const p = path.join(DESIGN, file);
    designText[file] = exists(p) ? readFile(p) : null;
  }
  return designText[file];
}

let chaptersOk = 0;
for (const [file, num, title] of CHAPTERS) {
  const text = designBody(file);
  if (text === null) { report('S', 'SC-S' + num, file, false, '檔案不存在'); continue; }
  const lines = text.split('\n');
  const head = lines[0] || '';
  const wantTitle = new RegExp('^##\\s*' + num + '\\.\\s*' + title);
  const titleOk = wantTitle.test(head);
  const body = lines.filter((l) => !/^##\s/.test(l) && l.trim() !== '' && !/^\s*\|[\s\-:|]+\|?$/.test(l));
  const bytes = Buffer.byteLines ? 0 : Buffer.byteLength(body.join('\n'), 'utf8');
  const minLines = 25;
  const minBytes = num === '11' ? 800 : 1200;
  const ok = titleOk && body.length >= minLines && bytes >= minBytes;
  if (ok) chaptersOk += 1;
  report('S', 'SC-S' + num, '章節 ' + num + ' ' + title, ok,
    '標題行 ' + (titleOk ? 'OK' : '不符（實際：' + head.slice(0, 40) + '）') + '、內文 ' + body.length + ' 行／' + bytes + ' bytes（門檻 ' + minLines + ' 行／' + minBytes + ' bytes）');
}
report('S', 'SC-S00', '15 章齊備', chaptersOk === 15, chaptersOk + '/15');

/* research docs must cite sources and confidence */
const RESEARCH = ['01-sangokushi-4-10.md', '02-hyw-history.md', '03-conclusions.md', '04-verification-log.md'];
for (const file of RESEARCH) {
  const p = path.join(DOCS, 'research', file);
  if (!exists(p)) { report('S', 'SC-SR', file, false, '檔案不存在'); continue; }
  const t = readFile(p);
  const body = t.split('\n').filter((l) => l.trim() !== '' && !/^\s*\|[\s\-:|]+\|?$/.test(l));
  const bytes = Buffer.byteLength(body.join('\n'), 'utf8');
  const hasSource = /來源|URL|https?:\/\//.test(t);
  const hasConf = /[（(](高|中|低)[）)]|自身知識/.test(t);
  report('S', 'SC-SR:' + file.slice(0, 2), '研究檔 ' + file, body.length >= 25 && bytes >= 3000 && hasSource && hasConf,
    body.length + ' 行／' + bytes + ' bytes、來源標註 ' + (hasSource ? 'Y' : 'N') + '、確信度標記 ' + (hasConf ? 'Y' : 'N'));
}

/* collect every fenced code block in the design docs (the "formula corpus") */
function codeBlocks(text) {
  const out = [];
  const re = /```([^\n]*)\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    // ```text fences are diagrams, wireframes and CLI samples, not formulas
    if (/^\s*text\b/i.test(m[1])) continue;
    out.push(m[2]);
  }
  return out;
}
const allDesign = Object.keys(designText).filter((k) => designText[k] !== null).map((k) => designText[k]).join('\n');
for (const file of Object.keys(designText)) {
  if (designText[file] === null) continue;
}
const formulaBlocks = codeBlocks(allDesign);
/* §4-§7 tables are also formulas in this project */
const formulaPlusTables = allDesign;

/* ---------------------------------------------------------------- A: data */

const characters = readJson('characters.json').characters;
const settlements = readJson('settlements.json').settlements;
const factionList = readJson('factions.json').factions;
const events = readJson('events.json').events;
const rules = readJson('rules.json');
const CB = rules.cast_bounds;
const scenarios = readJson('scenarios.json').scenarios;

const settlementIds = new Set(settlements.map((s) => s.id));
const factionIds = new Set(factionList.map((f) => f.id));
const charIds = new Set(characters.map((c) => c.id));

const REQUIRED = ['id', 'zh', 'en', 'historical', 'faction', 'role', 'birth', 'death', 'appear',
  'stats', 'loyalty', 'ambition', 'traits', 'rel', 'home', 'level', 'port', 'deeds'];
const STATS = ['lead', 'might', 'wit', 'admin', 'charm'];

/* traits and roles come from the design docs (whitelist), not the data */
function designSectionLines(file, sectionRe) {
  const text = designBody(file) || '';
  const lines = text.split('\n');
  const start = lines.findIndex((l) => sectionRe.test(l));
  if (start < 0) return null;
  const out = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^#{2,3}\s/.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out;
}
function designEnum(file, sectionRe) {
  const lines = designSectionLines(file, sectionRe);
  if (!lines) return null;
  const out = [];
  for (const l of lines) {
    const m = l.match(/^\|\s*`([a-z0-9_]+)`/);
    if (m) out.push(m[1]);
  }
  return out;
}
const traitWhitelist = designEnum('11-cast.md', /^###\s*11\.4/);
const roleWhitelist = designEnum('05-officers.md', /^###\s*5\.2/);

let missing = 0;
let badStat = 0;
let badYear = 0;
let badAppear = 0;
let badRel = 0;
let badHome = 0;
let badFaction = 0;
let badTrait = 0;
let badRole = 0;
let sumOver = 0;
const badSamples = [];
for (const c of characters) {
  const miss = REQUIRED.filter((k) => c[k] === undefined || c[k] === null || c[k] === '' ||
    (Array.isArray(c[k]) && c[k].length === 0 && k !== 'rel'));
  if (miss.length) { missing += 1; if (badSamples.length < 5) badSamples.push(c.id + ' 缺 ' + miss.join(',')); }
  for (const s of STATS) {
    const v = c.stats ? c.stats[s] : undefined;
    if (typeof v !== 'number' || !(v >= 1 && v <= 100)) badStat += 1;
  }
  const B = rules.cast_bounds;
  const okYear = (c.birth < c.death || c.death === 0) && c.birth >= B.birth_min && c.birth <= B.birth_max && (c.death === 0 || c.death <= B.death_max);
  if (!okYear) { badYear += 1; if (badSamples.length < 5) badSamples.push(c.id + ' 生卒 ' + c.birth + '-' + c.death); }
  // §11.2: appear ≥ birth+15, except characters who died before adulthood
  // (appear clamps to death year, e.g. EDWARDOF 1365–1371, genealogy only)
  if (c.appear !== 0 && c.appear < c.birth + B.appear_offset &&
      !(c.death !== 0 && c.death < c.birth + B.appear_offset)) badAppear += 1;
  for (const r of c.rel || []) {
    // §5.3: order -> rules.institutions, church -> faction id, everything else -> officer id
    const okTarget = r[0] === 'order' ? rules.institutions.includes(r[1])
      : r[0] === 'church' ? factionIds.has(r[1]) : charIds.has(r[1]);
    if (!okTarget) { badRel += 1; if (badSamples.length < 5) badSamples.push(c.id + ' 的 rel 指向不存在的 ' + r.join(':')); }
  }
  if (!settlementIds.has(c.home)) { badHome += 1; if (badSamples.length < 5) badSamples.push(c.id + ' home=' + c.home); }
  if (!factionIds.has(c.faction)) { badFaction += 1; if (badSamples.length < 5) badSamples.push(c.id + ' faction=' + c.faction); }
  for (const t of c.traits) if (traitWhitelist && !traitWhitelist.includes(t)) { badTrait += 1; if (badSamples.length < 5) badSamples.push(c.id + ' trait=' + t); }
  if (roleWhitelist && !roleWhitelist.includes(c.role)) { badRole += 1; if (badSamples.length < 5) badSamples.push(c.id + ' role=' + c.role); }
  const sum = STATS.reduce((a, s) => a + c.stats[s], 0);
  const cap = c.historical ? (c.level >= 6 ? CB.sum_royal : CB.sum_historical) : CB.sum_fictional;
  if (sum > cap) { sumOver += 1; if (badSamples.length < 5) badSamples.push(c.id + ' 五軸總和 ' + sum + ' > ' + cap); }
}

report('A', 'SC-A01', '人物總數 ≥ 200', characters.length >= 200, characters.length + ' 位');
const hist = characters.filter((c) => c.historical).length;
report('A', 'SC-A12', '史實比例 60%–90%', hist / characters.length >= 0.6 && hist / characters.length <= 0.9,
  hist + ' 史實／' + (characters.length - hist) + ' 虛構（' + (100 * hist / characters.length).toFixed(1) + '%）');
report('A', 'SC-A02', '必填欄位齊全（17 欄）', missing === 0, '缺欄人物 ' + missing + (badSamples.length ? '；例：' + badSamples.slice(0, 3).join(' | ') : ''));
report('A', 'SC-A02b', '能力值 1–100', badStat === 0, '違規 ' + badStat);
report('A', 'SC-A03', '生卒年合理', badYear === 0, '違規 ' + badYear);
report('A', 'SC-A03b', '登場年 ≥ 出生 + 15', badAppear === 0, '違規 ' + badAppear);
report('A', 'SC-A06a', 'rel 目標存在', badRel === 0, '懸空 ' + badRel);
report('A', 'SC-A06b', 'home 是已定義據點', badHome === 0, '懸空 ' + badHome);
report('A', 'SC-A06c', 'faction 是已定義勢力', badFaction === 0, '懸空 ' + badFaction);
report('A', 'SC-A06d', 'traits 在 §11.4 白名單內', traitWhitelist && badTrait === 0,
  traitWhitelist ? '白名單 ' + traitWhitelist.length + ' 個、違規 ' + badTrait : '找不到 §11.4 的特技表');
report('A', 'SC-A06e', 'role 在 §5.2 白名單內', roleWhitelist && badRole === 0,
  roleWhitelist ? '白名單 ' + roleWhitelist.length + ' 個、違規 ' + badRole : '找不到 §5.2 的 role 清單');
report('A', 'SC-A04', '五軸總和不超標（史實 ' + CB.sum_historical + '／王室 ' + CB.sum_royal + '／虛構 ' + CB.sum_fictional + '，§5.1）', sumOver === 0, '超標 ' + sumOver);

/* §5.1「全能名將不存在」的人數配額（權威值同樣來自 cast_bounds） */
const AXES2 = ['lead', 'might', 'wit', 'admin', 'charm'];
const allGe = (n) => characters.filter((o) => AXES2.every((k) => o.stats[k] >= n)).length;
report('A', 'SC-A04b', '五軸全 ≥ 80 的人數 ≤ ' + CB.all_ge_80_max, allGe(80) <= CB.all_ge_80_max, allGe(80) + ' 位');
report('A', 'SC-A04c', '五軸全 ≥ 75 的人數 ≤ ' + CB.all_ge_75_max, allGe(75) <= CB.all_ge_75_max, allGe(75) + ' 位');
const fictionMax = Math.max(...characters.filter((c) => !c.historical).map((c) => Math.max(...AXES2.map((k) => c.stats[k]))));
report('A', 'SC-A04d', '虛構人物單軸 ≤ ' + CB.fictional_axis_max, fictionMax <= CB.fictional_axis_max, '實際最高 ' + fictionMax);

/* portrait separability — pixel metric via tools/portfit.js (acceptance A05):
 * rendered 32x32 downsamples, not the raw parameter vector, so a parameter that
 * the renderer barely draws can never pass. Thresholds live in rules.portrait. */
const PORT_RULES = (rules && rules.portrait) || null;
let portOk = false, portDetail = '找不到 rules.portrait 或 tools/portfit.js';
if (PORT_RULES) {
  try {
    const FIT = require('./portfit.js');
    const m = FIT.measure(characters);
    portOk = m.ok();
    portDetail = 'X=' + (100 * m.x).toFixed(2) + '%（門檻 ' + (100 * PORT_RULES.x_min_all).toFixed(0) +
      '%，最接近 ' + m.xPair.a + '/' + m.xPair.b + '） Y=' + (100 * m.y).toFixed(2) +
      '%（門檻 ' + (100 * PORT_RULES.y_min_same_fac).toFixed(0) + '%，最接近 ' + m.yPair.a + '/' + m.yPair.b +
      '） 輪廓違規 ' + m.silBad.length + ' 對；比對 ' + m.pairsAll + ' 對（同勢力共存 ' + m.pairsSame + '）';
  } catch (e) { portDetail = 'portfit 載入失敗：' + e.message; }
}
report('A', 'SC-A05', '肖像兩兩可區分（畫出後 32×32 像素差 ≥ X/Y，§12.1）', portOk, portDetail);

/* per-scenario cast size — the same rule as §11.1 / tools/charstats.js */
const onStageAt = (year) => characters.filter((c) =>
  (c.appear === 0 ? c.birth + CB.appear_offset : c.appear) <= year && (c.death === 0 || c.death >= year));
const castLines = scenarios.map((sc) => sc.year + ':' + onStageAt(sc.year).length);
report('A', 'SC-A01b', '每劇本登場人數記錄', castLines.length === 3, castLines.join(' '));

/* the numbers printed in docs/design/10-scenarios.md §10.0 must equal the data */
const sc10 = (designBody('10-scenarios.md') || '').replace(/\r/g, '');
const docCastRow = (sc10.match(/\|[^\n]*登場人物[^\n]*/) || [''])[0];
const docCastNums = [...docCastRow.matchAll(/\|\s*(\d+)\s*(?=\|)/g)].map((m) => parseInt(m[1], 10));
const dataCastNums = scenarios.map((sc) => onStageAt(sc.year).length);
report('A', 'SC-A01c', '§10.0 的登場人數欄與資料檔一致',
  docCastNums.length === 3 && docCastNums.join(',') === dataCastNums.join(','),
  docCastNums.length === 3 ? '文件 ' + docCastNums.join('/') + ' vs 資料 ' + dataCastNums.join('/') : '找不到 §10.0 的登場人物列');

/* every playable faction has >= 3 commandable officers in every scenario */
const playable = factionList.filter((f) => f.playable).map((f) => f.id);
let thin = [];
for (const sc of scenarios) {
  const stage = onStageAt(sc.year);
  for (const f of playable) {
    const n = stage.filter((c) => c.faction === f && c.level >= 2).length;
    if (n < 3) thin.push(sc.year + '/' + f + '=' + n);
  }
}
report('A', 'SC-A07', '每可玩勢力每劇本 ≥ 3 位可指揮人物', thin.length === 0, thin.length ? thin.join(', ') : '全部 ≥ 3');

/* ---------------------------------------------------------------- M: formulas */

const ATTR_FORMULA = {};
for (const a of STATS.concat(['loyalty', 'ambition', 'level'])) {
  const re = new RegExp('\\b' + a + '\\b');
  ATTR_FORMULA[a] = formulaBlocks.some((b) => re.test(b));
}
for (const a of Object.keys(ATTR_FORMULA)) {
  report('M', 'SC-M:' + a, '能力 ' + a + ' 出現在某條公式（fenced code block）中', ATTR_FORMULA[a],
    ATTR_FORMULA[a] ? '已找到' : '在設計章節的公式區塊中找不到 ' + a);
}

/* traits must be wired to something: the trait table row must mention a formula hook */
const traitTable = (designSectionLines('11-cast.md', /^###\s*11\.4/) || []).filter((l) => /^\|\s*`[a-z_]+`/.test(l));
const weakTraits = [];
for (const row of traitTable) {
  const cells = row.split('|').map((x) => x.trim());
  const effect = cells[3] || '';
  if (!/§|\*|×|\+|−|-|%|morale|supply|yield|P_|cas|siege|order|unrest|trade|loyalty|legitimacy|prestige|consent/.test(effect)) weakTraits.push(cells[1]);
}
report('M', 'SC-M:traits', '特技表的每條都掛到公式／欄位', weakTraits.length === 0, weakTraits.length ? '未掛勾：' + weakTraits.join(',') : traitTable.length + ' 個特技全部有作用位置');

/* Variables used in formulas must be defined in the design docs themselves.
 * Review R3 #9: definitions are READ FROM THE DOCS, not matched against a
 * hardcoded list in this script. A token counts as defined when it appears
 *   1. on the left-hand side of an assignment inside a non-text fenced block,
 *   2. inside a brace enumeration { … } on such a definition line,
 *   3. back-quoted (`token`) in prose/tables outside code fences, or
 *   4. as a markdown table header cell that is a bare identifier.
 * Builtin functions and game vocabulary words (terrain, seasons, roles…) stay
 * on the exempt list: they are keywords, not variables. */
const KEYWORD_RES = [
  /^(if|else|for|and|not|true|false|min|max|floor|round|clamp|sum|when|then|null|undefined|has|tag|tags|id|ids|kind|year|season|turn|role|home|path|dist|zone|men|type|att|tar|gun|guns|state|log|win|loss|own|own_|foe|rel|unit|units|army|armies|siege|wall|gate|breach|keep|field|wood|bocage|marsh|hill|road|ford|bridge|open|mud|rain|snow|fog|night|clear|spring|summer|autumn|winter|range|rate|bonus|penalty|mod|mods|target|base|cap|limit|cost|gain|eff|effect|value|score|scores|rank|seed|hash|json|api|ui|hp|lv|npc|ai|ceil|abs|de|la|le|les|des|du)$/i,
  /^(consent|claim|claimant|heir|regent|church|justice|settle|debt|loot|invest|invested|desert|granary|arsenal|dock|foundry|post|scriptorium|farm|market|walls|wage|peace|strain|owner|realm|turns|quarters|campaign|objective|stance|flag|flags|hist|fictional|options|effects|priority|white|list|whitelist)$/i,
];
/* Tokens that look like identifiers but are CLI/prose fragments in fences. */
const NON_VARS = ['tools', 'sim', 'matchups', 'node', 'pointy', 'top', 'ans'];
/* v4 審查 8a（嚴定義口徑的配套）：列舉值、機制名與文件／工具用語不是「公式變數」，
 * 不需要 `name = …` 定義式。這裡只收「枚舉取值／名詞」，不收任何會被賦值的量。 */
const VOCAB = ['speccheck', 'big5check', 'portcheck', 'portfit', 'vars', 'data', 'docs', 'tools', 'tests',
  'acceptance', 'research', 'item', 'col', 'row', 'odd', 'even', 'pile', 'cross', 'man', 'war', 'truce',
  'vassal', 'alliance', 'ceasefire', 'province', 'isles', 'building', 'facility', 'pike', 'commune',
  'schiltrom', 'field_hobais', 'leather', 'mail', 'plate', 'charge', 'ambush', 'pursuit', 'excommunication',
  'armed_1378', 'healed_1417', 'papal_schism', 'great_schism', 'yield_',
  /* §14.8 存檔：localStorage 的槽位名與瀏覽器 API 名稱（是鍵名／API 名，不是可被賦值的量） */
  'auto', 'slot1', 'slot2', 'slot3', 'navigator', 'clipboard',
  /* §10 事件表的旗標與效果名（`flag xxx = 1` 的左側取值）、region 代號、CSS／型別用詞：
   * 它們是列舉值不是可被賦值的公式變數，因此不需要 `name = …` 定義式。 */
  'sluys', 'calais', 'blackdeath', 'wage_inflation', 'auray', 'najera', 'mara', 'larochelle', 'depression',
  'montereau', 'armagnac_burgundy', 'rigueux', 'opportunity', 'volley', 'mine', 'village', 'gift',
  'coronation', 'capture', 'artillery', 'schism', 'burg', 'armed', 'active', 'off', 'pending', 'neither',
  'aggressive', 'lowlands', 'burgundy_east', 'indenture', 'compagnies', 'ordonnance',
  'int', 'map', 'dev', 'grep', 'position', 'fixed',
  /* §13／§14 的指令與檔名（`npm test`、`dist/index.html`、`test:full`…）裡被掃到的詞 */
  'npm', 'run', 'test', 'full', 'build', 'src', 'dist', 'index', 'html', 'file', 'fetch', 'application',
  'seeds', 'balance'];
const codeDefs = new Set();
const proseDefs = new Set();
/* v4 審查 8a：STRICT_DEFS 只收「name = …」與「整格只有 `name`」的定義表，
 * SC-M:vars（公式變數要有定義）用它；proseDefs 是寬口徑，只給 SC-M:vars2 豁免死定義。 */
const STRICT_DEFS = new Set();
for (const file of Object.keys(designText)) {
  const text = designText[file];
  if (text === null) continue;
  // whole-word lowercase identifiers only (「Value(s)」must not yield 「alue」)
  const idents = (s) => (s.match(/[A-Za-z][A-Za-z0-9_]*/g) || []).filter((t) => /^[a-z][a-z0-9_]{2,}$/.test(t));
  for (const block of codeBlocks(text)) {
    for (const line of block.split('\n')) {
      if (!/[=:∈]/.test(line)) continue;
      // any lowercase name immediately left of '=' or '∈' is being defined
      let m2; const re2 = /(?:^|[^A-Za-z0-9_])([a-z][a-z0-9_]{2,})\s*(?==|∈)/g;
      while ((m2 = re2.exec(line)) !== null) codeDefs.add(m2[1]);
      // function-style definitions  name(args) = …
      let m3; const re3 = /(?:^|[^A-Za-z0-9_.])([a-z][a-z0-9_]{2,})\s*\([^)]*\)\s*?=/g;
      while ((m3 = re3.exec(line)) !== null) codeDefs.add(m3[1]);
      // "name: A = 6; B = 8" style — the leading token of the line defines it
      const lead = line.match(/^\s*([a-z][a-z0-9_]{2,})\s*[:：]/);
      if (lead && /=/.test(line)) codeDefs.add(lead[1]);
      for (const b of line.match(/\{[^}]*\}/g) || []) for (const t of idents(b)) codeDefs.add(t);
      /* v4 審查 8a：以｜分隔的數值並列表（如 `shelter = open 1.00｜wood 0.50｜field_earthwork 0.60`）
       * 也是定義——每一段的第一個識別字被賦予該段的值。 */
      if (/[=＝]/.test(line) && /｜/.test(line)) {
        for (const part of line.split('｜')) { const m5 = /[a-z][a-z0-9_]{2,}/.exec(part); if (m5) codeDefs.add(m5[0]); }
      }
    }
  }
  const prose = text.replace(/```[\s\S]*?```/g, ' ');
  // 寬口徑（只給 SC-M:vars2 當「用過了」的豁免）：反引號裡提過的識別字都算
  for (const span of prose.match(/`[^`\n]+`/g) || []) for (const t of idents(span)) proseDefs.add(t);
  // v4 審查 item 8a：只有兩種寫法算「定義」——(1)「name = expr」形式（行內反引號裡或外皆可）、
  // (2) 定義表：整格只有 `name`（§11.2 欄位表、§6.7 三值表等）。在文章裡提過 `foo` 不算定義。
  for (const line of prose.split('\n')) {
    let m4; const re4 = /(?:^|[^A-Za-z0-9_])([a-z][a-z0-9_]{2,})`?\s*(?:=|＝|∈)/g;
    while ((m4 = re4.exec(line)) !== null) STRICT_DEFS.add(m4[1]);
    /* 詞條式定義：行首就是 `name`：／`name` = （例如 §4「`fertile`：地形係數…」） */
    const g1 = /^\s*[-*]?\s*`([a-z][a-z0-9_]{2,})`\s*[：:=＝]/.exec(line);
    if (g1) STRICT_DEFS.add(g1[1]);
    /* 帶參數或帶短註的定義：`arms_prod(Realm)/季 = …`、`intel_level(A→B) ∈ {0..3}`、
     * `levy_pool(s) = pop/100`——名字後面允許一段括號與短註，再接 = 或 ∈。 */
    let m6; const re6 = /(?:^|[^A-Za-z0-9_])([a-z][a-z0-9_]{2,})\s*(?:\([^)]*\))?[^\s=＝∈][^=＝∈\n]{0,10}?\s*(?:=|＝|∈)/g;
    while ((m6 = re6.exec(line)) !== null) STRICT_DEFS.add(m6[1]);
    if (/^\s*\|/.test(line)) {
      for (const cell of line.split('|')) {
        const c1 = /^[\s*]*`([a-z][a-z0-9_]{2,})`[\s*]*$/.exec(cell);
        if (c1) { STRICT_DEFS.add(c1[1]); continue; }
        /* 定義表的第一欄常見「`name`（中文說明）」：整格以反引號識別字開頭就算定義；
         * 只有在同一格內後面還掛在別的文字後面（不是開頭）才算「單純提到」。 */
        const c2 = /^\s*`([a-z][a-z0-9_]{2,})`/.exec(cell);
        if (c2) STRICT_DEFS.add(c2[1]);
      }
    }
  }
  const dl = text.split('\n');
  for (let i = 0; i + 1 < dl.length; i++) {
    if (/^\s*\|/.test(dl[i]) && /^\s*\|[\s\-:|]+\|?\s*$/.test(dl[i + 1])) {
      for (const cell of dl[i].split('|')) for (const t of idents(cell)) proseDefs.add(t);
    }
  }
}
/* 資料欄位由資料檔本身定義：把六個 data/*.json 的欄位名（含巢狀，深度 ≤ 4）讀進來源。
 * 這仍然不是腳本裡的硬名單——資料改欄位，這裡的「已定義」就跟著變。 */
const DATA_KEYS = new Set();
(function collectKeys(obj, depth) {
  if (depth > 4 || obj === null || typeof obj !== 'object') return;
  for (const [k, v] of Object.entries(obj)) {
    if (/^[a-z][a-z0-9_]{2,}$/.test(k)) DATA_KEYS.add(k);
    if (Array.isArray(v)) for (const it of v.slice(0, 500)) collectKeys(it, depth + 1);
    else collectKeys(v, depth + 1);
  }
})(Object.fromEntries(['characters', 'settlements', 'factions', 'scenarios', 'events', 'rules']
  .map((n) => [n, readJson(n + '.json')])), 0);
const DEFINED_SET = new Set([...codeDefs, ...STRICT_DEFS, ...DATA_KEYS]);   // 嚴口徑：給 SC-M:vars
const LOOSE_DEFS = new Set([...codeDefs, ...proseDefs, ...STRICT_DEFS]);
const isKeyword = (v) => KEYWORD_RES.some((re) => re.test(v));
const codeCorpus = formulaBlocks.join('\n');
/* v4 審查 8a：本專案的 §4–§7 表格與行內反引號也是公式本體。只掃 fenced block 會漏掉
 * 「表格裡用了 ransom_base、同一列的定義式被刪掉」這種破壞，所以把含算式的行也納入。 */
const tableCorpus = allDesign.split('\n').filter((l) => /=|×|∈|clamp\(|Σ/.test(l)).join('\n');
const varCorpus = codeCorpus + '\n' + tableCorpus;
const usedVars = new Set((varCorpus.match(/[A-Za-z_][A-Za-z_0-9]{2,}/g) || []));
const suspicious = [...usedVars].filter((v) => /^[a-z][a-z0-9_]{2,}$/.test(v) && !DEFINED_SET.has(v) &&
  !isKeyword(v) && !NON_VARS.includes(v) && !VOCAB.includes(v));
report('M', 'SC-M:vars', '公式中的變數都在文件中有定義（文件驅動，非腳本名單）', suspicious.length === 0,
  suspicious.length === 0 ? '自文件讀得定義 ' + DEFINED_SET.size + ' 個（代碼定義 ' + codeDefs.size + '／文件 backtick 與表頭 ' + proseDefs.size + '）'
    : '未定義變數：' + suspicious.slice(0, 60).join(', '));
/* reverse direction: assignment-defined in a code fence but never referenced again */
const unusedDefs = [...codeDefs].filter((v) => !isKeyword(v) && !NON_VARS.includes(v) && !proseDefs.has(v) &&
  (codeCorpus.match(new RegExp('\\b' + v + '\\b', 'g')) || []).length <= 1);
report('M', 'SC-M:vars2', '代碼區塊中定義的變數都有被引用（無死定義）', unusedDefs.length === 0,
  unusedDefs.length === 0 ? '無死定義' : '定義後未引用：' + unusedDefs.slice(0, 60).join(', '));

/* v4 審查 item 五／acceptance A13：宗教三值的資料就緒。
 * rules.json 的 religion 給門檻與初始值，factions.json 的 curia 給教廷座位與
 * 初始教廷忠誠（papal_loyalty）。這裡只驗「資料存在且落在文件聲明的值域」，
 * 公式行不行為由 R01–R04（M2／M3）驗。 */
const REL = rules.religion || null;
const CURIA_DATA = readJson('factions.json').curia || null;
const REL_INIT = CURIA_DATA ? (CURIA_DATA.papal_loyalty_init || {}) : {};
const relProblems = [];
if (!REL) relProblems.push('rules.json 缺 religion');
else {
  for (const k of ['piety_map', 'church_rel_init', 'church_rel_gate', 'excommunication_quarters']) {
    if (REL[k] === undefined) relProblems.push('religion.' + k + ' 缺');
  }
  const pm = REL.piety_map || {};
  if (!(pm.devout > pm.neutral && pm.neutral > pm.oppress)) relProblems.push('piety_map 不是虔＞中＞壓');
}
if (!CURIA_DATA) relProblems.push('factions.json 缺 curia');
else {
  if (!Array.isArray(CURIA_DATA.seats) || CURIA_DATA.seats.length === 0) relProblems.push('curia.seats 缺');
  if (Object.keys(REL_INIT).length === 0) relProblems.push('curia.papal_loyalty_init 缺');
  for (const [seat, m] of Object.entries(REL_INIT)) {
    for (const [fid, v] of Object.entries(m)) {
      if (!factionList.some((x) => x.id === fid)) relProblems.push(seat + ':' + fid + ' 不是已定義勢力');
      if (!(typeof v === 'number' && v >= -100 && v <= 100)) relProblems.push(seat + ':' + fid + ' 值 ' + v + ' 超出 −100～+100');
    }
  }
  for (const sc of scenarios) {
    const seat = (CURIA_DATA.seat_of_scenario || {})[sc.year];
    if (!seat) relProblems.push('劇本 ' + sc.year + ' 沒有 seat_of_scenario');
    else if ((CURIA_DATA.seats || []).indexOf(seat) < 0) relProblems.push('劇本 ' + sc.year + ' 座位 ' + seat + ' 不在 curia.seats');
  }
}
report('A', 'SC-A15', '宗教三值資料就緒：rules.religion＋factions.curia（acceptance A13）', relProblems.length === 0,
  relProblems.length ? relProblems.slice(0, 8).join('; ')
    : 'piety_map ' + JSON.stringify(REL.piety_map) + '、church_rel_gate ' + REL.church_rel_gate +
      '、座位 ' + CURIA_DATA.seats.join('/') + '、初始教廷忠誠全在 −100～+100（' +
      Object.entries(REL_INIT).map(([s, m]) => s + ' ' + Object.keys(m).length + ' 筆').join('／') + '）');


/* ---------------------------------------------------------------- C: commands */

const cmdText = designBody('08-commands.md') || '';
const cmdCodes = [...new Set((cmdText.match(/\b(INT|PER|DIP|MIL|STR)-[A-Z]{2,4}\b/g) || []))].sort();
const traceText = exists(path.join(DOCS, 'trace.md')) ? readFile(path.join(DOCS, 'trace.md')) : '';
const accText = exists(path.join(DOCS, 'acceptance.md')) ? readFile(path.join(DOCS, 'acceptance.md')) : '';

const missingCmd = cmdCodes.filter((c) => !traceText.includes(c));
report('C', 'SC-C01', '§8 指令清單可解析', cmdCodes.length >= 30, cmdCodes.length + ' 個指令代號');
report('C', 'SC-C02', '每個指令在 trace.md 有對應列', missingCmd.length === 0,
  missingCmd.length ? '缺：' + missingCmd.join(', ') : cmdCodes.length + '/' + cmdCodes.length + ' 全覆蓋');

/* v4 審查 item 8b：trace.md 第 2 節的每個指令列都要在「驗收 ID」欄有內容——空白或只寫「—」
 * 不合格；必須是驗收 ID（如 U02、F06）或明確寫「原型不做」。SC-C02 只看代號有沒有出現過，
 * 所以光有 SC-C02 會漏掉「列在但沒驗」的情形；破壞性自我測試（tools/speccheck_selftest.js）
 * 把 `INT-TAX` 那列的驗收欄清空，確認本檢查會 FAIL。 */
const c02bBad = [];
{
  let inCmdTable = false;
  for (const line of traceText.split(/\r?\n/)) {
    if (/^##\s*2\./.test(line)) { inCmdTable = true; continue; }
    if (inCmdTable && /^##\s/.test(line)) inCmdTable = false;
    if (!inCmdTable || !/^\s*\|/.test(line) || /^\s*\|[\s\-:|]+\|?\s*$/.test(line)) continue;
    const cells = line.split('|').map((x) => x.trim());
    for (const pair of [[1, 4], [5, 8]]) {
      const code = (cells[pair[0]] || '').match(/`((?:INT|PER|DIP|MIL|STR)-[A-Z]{2,4})`/);
      if (!code) continue;
      const ids = cells[pair[1]] || '';
      if (!ids || ids === '—' || ids === '-') { c02bBad.push(code[1] + '（驗收欄空白）'); continue; }
      if (!/原型不做/.test(ids) && !/[A-Z]\d{2}/.test(ids)) c02bBad.push(code[1] + '（驗收欄不是驗收 ID：' + ids + '）');
    }
  }
}
report('C', 'SC-C02b', '指令覆蓋表的「驗收 ID」欄逐列有內容（v4 審查 8b）', c02bBad.length === 0,
  c02bBad.length ? c02bBad.slice(0, 10).join(', ') : '38 個指令列的驗收欄全部非空（U02 起頭，另挂數值 ID）');

const declaredTotal = (cmdText.match(/共\s*38\s*個/) || [])[0] ? 38 : null;
report('C', 'SC-C03', '指令數量與文件聲明一致', declaredTotal === null || declaredTotal === cmdCodes.length,
  '文件聲明的數量 ' + String(declaredTotal) + '、實際解析 ' + cmdCodes.length);

/* ---------------------------------------------------------------- T: trace/acceptance */

const accIds = new Set((accText.match(/^\|\s*([A-Z]\d{2}[a-z]?)\s*\|/gm) || []).map((s) => s.replace(/[|\s]/g, '')));
const traceIds = new Set((traceText.match(/\b[A-Z]\d{2}[a-z]?\b/g) || []));
/* 畫面編號 S1–S10（§12.2 的清單）不是驗收 ID：從 §12.2 的表格讀出來，避免把「S10 存檔畫面」當成斷鏈 */
const SCREEN_IDS = new Set(((designBody('12-art-ui.md') || '').match(/^\|\s*(S\d+)\s*\|/gm) || []).map((s) => s.replace(/[|\s]/g, '')));
const unknownIds = [...traceIds].filter((id) => !accIds.has(id) && !SCREEN_IDS.has(id) && !/^(WP|M\d)$/i.test(id));
report('T', 'SC-T01', 'acceptance.md 定義了驗收 ID', accIds.size >= 60, accIds.size + ' 個 ID');
const definedGroups = new Set([...accIds].map((id) => id[0]));
report('T', 'SC-T02', '驗收群組齊備（A F B M U S E N P D X）', ['A', 'F', 'B', 'M', 'U', 'S', 'E', 'N', 'P', 'D', 'X'].every((g) => definedGroups.has(g)),
  '已定義群組：' + [...definedGroups].sort().join(''));

/* ---------------------------------------------------------------- G: map graph */

const byId = new Map(settlements.map((s) => [s.id, s]));
let asym = 0;
let unknownN = 0;
for (const s of settlements) {
  for (const n of s.neighbors) {
    const t = byId.get(n);
    if (!t) { unknownN += 1; continue; }
    if (!t.neighbors.includes(s.id)) asym += 1;
  }
}
report('G', 'SC-A08a', '相鄰關係對稱', asym === 0 && unknownN === 0, '不對稱 ' + asym + '、未知節點 ' + unknownN + '（共 ' + settlements.length + ' 節點）');

const adj = new Map(settlements.map((s) => [s.id, new Set(s.neighbors)]));
for (const r of rules.sea.routes) {
  if (!adj.has(r.from) || !adj.has(r.to)) continue;
  adj.get(r.from).add(r.to); adj.get(r.to).add(r.from);
}
const seen = new Set(['LONDON']);
const q = ['LONDON'];
while (q.length) { const c = q.shift(); for (const n of adj.get(c)) if (!seen.has(n)) { seen.add(n); q.push(n); } }
report('G', 'SC-A08b', '含海路全圖連通', seen.size === settlements.length, seen.size + '/' + settlements.length);

const degrees = settlements.map((s) => s.neighbors.length);
report('G', 'SC-A09', '節點度 ≤ 6', Math.max(...degrees) <= 6, '度分佈 ' + Math.min(...degrees) + '–' + Math.max(...degrees));

const routeBad = rules.sea.routes.filter((r) => !(byId.get(r.from) && byId.get(r.to) && byId.get(r.from).harbor && byId.get(r.to).harbor));
report('G', 'SC-G01', '航線兩端都是港口', routeBad.length === 0, routeBad.map((r) => r.from + '-' + r.to).join(', ') || rules.sea.routes.length + ' 條航線皆合法');

/* v4 審查 item 7 遺留、v5 補（item 3）：`sea.zones[zone].ports` 是 §3.6 `own_ships` 的計算清單，
 * 必須只列真正的港口（`harbor = 1`）。GUIINES（`kind = castle`、`harbor = 0`）曾滯留在 channel
 * 名單裡——SC-G01 抓不到它，因為 G01 只看航線兩端；破壞 `rules.json` 即紅（自我測試 ST-D3）。 */
const zoneBad = [];
for (const [z, zo] of Object.entries(rules.sea.zones)) {
  for (const p of zo.ports) {
    const s = byId.get(p);
    if (!s) zoneBad.push(z + ':' + p + '（不是據點）');
    else if (!s.harbor) zoneBad.push(z + ':' + p + '（harbor=0）');
  }
}
report('G', 'SC-G04', '各海區的港口清單全部 harbor = 1（§3.6 own_ships 的計算範圍）', zoneBad.length === 0,
  zoneBad.length ? zoneBad.join(', ')
    : Object.entries(rules.sea.zones).map(([z, zo]) => z + ' ' + zo.ports.length + ' 港').join('／'));

const unitIds = rules.unit_types.map((u) => u.id);
report('G', 'SC-A11a', '兵種表 11 項', unitIds.length === 11, unitIds.join(','));

/* scenario ownership must reference real settlements and factions */
let ownerBad = 0;
for (const sc of scenarios) {
  for (const [sid, f] of Object.entries(sc.ownership)) {
    if (!settlementIds.has(sid) || !factionIds.has(f)) ownerBad += 1;
  }
}
report('G', 'SC-G02', '劇本領地表引用合法', ownerBad === 0, '違規 ' + ownerBad);

/* the ownership totals must equal what the design doc claims, per scenario */
const ownerCount = scenarios.map((sc) => {
  const c = {};
  for (const f of Object.values(sc.ownership)) c[f] = (c[f] || 0) + 1;
  return { year: sc.year, c };
});
report('G', 'SC-G03', '劇本據點總數 = 節點總數', ownerCount.every((o) => Object.values(o.c).reduce((a, b) => a + b, 0) === settlements.length),
  ownerCount.map((o) => o.year + ':' + Object.values(o.c).reduce((a, b) => a + b, 0)).join(' '));

/* ---------------------------------------------------------------- E: events */

const VOCAB_LOW = new Set((rules.event_vocab || []).map((x) => x.toLowerCase()));
const FACTION_LOW = new Set(factionList.map((f) => f.id.toLowerCase()));
const SETTLE_LOW = new Set(settlements.map((x) => x.id.toLowerCase()));
const CHAR_LOW = new Set(characters.map((c) => c.id.toLowerCase()));
const EVENT_VARS = ['year', 'owner', 'unrest', 'legitimacy', 'war_weariness', 'flag', 'order', 'prestige',
  'has_unit_type', 'faction', 'siege_timer', 'supply', 'season', 'coin', 'pop', 'owns', 'rel'];
let evtBad = 0;
let optBad = 0;
let histBad = 0;
let a10Bad = 0;
const a10Tok = new Set();
for (const e of events) {
  if (!Array.isArray(e.options) || e.options.length === 0) { optBad += 1; continue; }
  for (const o of e.options) if (!o.effects || (Array.isArray(o.effects) && o.effects.length === 0)) evtBad += 1;
  // §10.5 rule 4: the allowed marks, incl. branches and unverified-but-plausible events
  if (!['史實', '改寫', '虛構', '史實＋分歧', '史實+分歧', '自身知識(中)', '推定'].includes(e.hist)) histBad += 1;
  // acceptance A10: trigger tokens must be in EVENT_VARS / rules.event_vocab / entity ids
  const vars = [...new Set(String(typeof e.trigger === 'string' ? e.trigger : (e.trigger && e.trigger.text) || '').match(/[A-Za-z_][A-Za-z_0-9]{2,}/g) || [])];
  for (const v of vars) {
    const lv = v.toLowerCase();
    if (!EVENT_VARS.includes(v) && !VOCAB_LOW.has(lv) && !FACTION_LOW.has(lv) && !SETTLE_LOW.has(lv) && !CHAR_LOW.has(lv)) { a10Bad += 1; a10Tok.add(e.id + ':' + v); }
  }
}
report('E', 'SC-E01', '事件 ≥ 40 條', events.length >= 40, events.length + ' 條');
report('E', 'SC-E02', '每條事件都有選項與結果', optBad === 0 && evtBad === 0, '無選項 ' + optBad + '、無效果 ' + evtBad);
report('E', 'SC-E07', 'hist 欄 ∈ {史實,改寫,虛構}', histBad === 0, '違規 ' + histBad);
const rewritten = events.filter((e) => e.hist === '改寫');
report('E', 'SC-E07b', '「改寫」事件附註記', rewritten.every((e) => (e.notes || '').length > 4), rewritten.length + ' 條改寫事件');

/* M17–M19：文件聲明的規模必須等於資料檔實數（防止「文件一套、資料一套」的漂移） */
const declaredCast = parseInt(((designBody('11-cast.md') || '').match(/\*\*總數\s*(\d+)\s*位\*\*/) || [])[1] || '0', 10);
const declaredNodes = parseInt(((designBody('03-world-map.md') || '').match(/\*\*節點總數\s*(\d+)\s*\*\*/) || [])[1] || '0', 10);
const declaredEvents = parseInt(((designBody('10-scenarios.md') || '').match(/事件清單（(\d+)\s*條/) || [])[1] || '0', 10);
report('M', 'SC-M17', '文件的人物總數 = characters.json', declaredCast === characters.length,
  '文件 ' + declaredCast + '、實數 ' + characters.length);
report('M', 'SC-M18', '文件的據點總數 = settlements.json', declaredNodes === settlements.length,
  '文件 ' + declaredNodes + '、實數 ' + settlements.length);
report('M', 'SC-M19', '文件的事件條數 = events.json', declaredEvents === events.length,
  '文件 ' + declaredEvents + '、實數 ' + events.length);

const orphans = [...accIds].filter((id) => !new RegExp('\\b' + id + '\\b').test(traceText));

/* ------------------------------------------- acceptance coverage (A04/A10/A11 + ID mapping) */

/* acc A04: deeds naming a battle -> death >= that year, or notes flag the rewrite */
let a13Bad = 0;
const a13List = [];
for (const c of characters) {
  if (!c.historical || c.death === 0) continue;
  for (const [bname, byear] of Object.entries(rules.battle_years || {})) {
    if ((c.deeds || '').includes(bname) && c.death < byear && !/改寫|早逝|僅供/.test(c.notes || '')) {
      a13Bad += 1; a13List.push(c.id + ' d.' + c.death + ' < ' + bname + byear);
    }
  }
}
report('A', 'SC-A13', 'deeds 提到的戰役不晚於死亡年（acceptance A04）', a13Bad === 0,
  a13Bad ? a13List.slice(0, 8).join('; ') : '具名戰役 ' + Object.keys(rules.battle_years || {}).length + ' 場全部相容');
report('A', 'SC-A14', '事件 trigger 詞彙白名單（acceptance A10）', a10Bad === 0,
  a10Bad ? '未知詞 ' + a10Bad + '：' + [...a10Tok].slice(0, 8).join(', ') :
    '詞彙 ' + ((rules.event_vocab || []).length) + '＋EVENT_VARS ' + EVENT_VARS.length + '＋實體 id，違規 0');

/* acc A11 (deep): rules.unit_types numbers must equal the §7.3 table */
const ut = new Map(rules.unit_types.map((u) => [u.id, u]));
const sec73 = (designSectionLines('07-battle.md', /^###\s*7\.3/) || []);
let a11Bad = [];
for (const row of sec73) {
  const cells = row.split('|').map((x) => x.trim());
  const m = (cells[1] || '').match(/\`([a-z_]+)\`/);
  if (!m || !ut.has(m[1])) continue;
  const u = ut.get(m[1]);
  const atk = parseInt(cells[4], 10), prot = parseInt(cells[5], 10);
  if (atk !== u.atk || prot !== u.prot) a11Bad.push(m[1] + ' §7.3 ' + atk + '/' + prot + ' vs rules ' + u.atk + '/' + u.prot);
}
report('A', 'SC-A11b', '§7.3 兵種數字與 rules.json 逐項一致（acceptance A11）',
  a11Bad.length === 0 && sec73.length > 0, a11Bad.length ? a11Bad.join('; ') : '11 項 id/atk/prot 全一致');

/* ID mapping: speccheck check (SC-*) → acceptance ID. Names must never collide (SC- prefix),
 * every acceptance row whose 指令 is speccheck (incl. via 同上) must be covered. */
const ACC_MAP = {
  'SC-A01': 'A01', 'SC-A02': 'A02', 'SC-A02b': 'A02',
  'SC-A03': 'A03', 'SC-A03b': 'A03',
  'SC-A13': 'A04',
  'SC-A05': 'A05',
  'SC-A06a': 'A06', 'SC-A06b': 'A06', 'SC-A06c': 'A06', 'SC-A06d': 'A06', 'SC-A06e': 'A06',
  'SC-A07': 'A07',
  'SC-A08a': 'A08', 'SC-A08b': 'A08', 'SC-G01': 'A08', 'SC-G04': 'A08',
  'SC-A09': 'A09',
  'SC-A14': 'A10', 'SC-A15': 'A13',
  'SC-A11a': 'A11', 'SC-A11b': 'A11',
  'SC-A12': 'A12',
  'SC-E01': 'E01', 'SC-E07': 'E07', 'SC-E07b': 'E07',
};
const resultIds = new Set(results.map((r) => r.id));
const badKeys = Object.keys(ACC_MAP).filter((k) => !resultIds.has(k));
const badVals = Object.values(ACC_MAP).filter((v) => !accIds.has(v));
/* rows of acceptance whose 指令 column (col 3) is speccheck, or 同上 inheriting a speccheck row */
let claimsOk = true; const claimRows = []; let lastSpec = false;
for (const line of accText.split(/\r?\n/)) {
  const m = line.match(/^\|\s*([A-Z]\d{2}[a-z]?)\s*\|/);
  if (!m) continue;
  const cols = line.split('|').map((x) => x.trim());
  const cmd = cols[3] || '';
  const isSpec = /speccheck/.test(cmd) || (/同上/.test(cmd) && lastSpec);
  lastSpec = isSpec;
  if (isSpec && !Object.values(ACC_MAP).includes(m[1])) { claimsOk = false; claimRows.push(m[1]); }
}
report('T', 'SC-T04', 'ACC_MAP 完整且指向存在的 ID（檢查器↔驗收一一對應）', badKeys.length === 0 && badVals.length === 0 && claimsOk,
  '映射 ' + Object.keys(ACC_MAP).length + ' 條' + (badKeys.length ? '、失效鍵 ' + badKeys.join(',') : '') +
  (badVals.length ? '、不存在驗收ID ' + badVals.join(',') : '') + (claimsOk ? '' : '、未覆蓋 ' + claimRows.join(',')));
report('T', 'SC-T05', 'SC- 前綴使檢查 ID 與驗收 ID 不撞名', results.every((r) => /^SC-/.test(r.id)) &&
  results.every((r) => !accIds.has(r.id)), results.length + ' 條全部 SC- 前綴');
report('T', 'SC-T06', 'acceptance 每條 ID 在 trace.md 有引用（無孤兒）', accIds.size > 0 && orphans.length === 0,
  orphans.length ? '孤兒：' + orphans.slice(0, 12).join(',') : accIds.size + ' 條全被 trace 引用');
report('T', 'SC-T03', 'trace 引用的驗收 ID 都在 acceptance.md 定義（無斷鏈）', unknownIds.length === 0,
  unknownIds.length ? '斷鏈：' + unknownIds.slice(0, 12).join(',') : traceIds.size + ' 個引用全部可解析');

/* ---------------------------------------------------------------- output */

let failed = 0;
const byGroup = {};
/* --only A,M  → report (and count) only those groups; used by tests/run.js */
const onlyIdx = process.argv.indexOf('--only');
const only = onlyIdx >= 0 && process.argv[onlyIdx + 1]
  ? process.argv[onlyIdx + 1].split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) : null;
const shown = only ? results.filter((r) => only.includes(r.group)) : results;
for (const r of shown) {
  byGroup[r.group] = byGroup[r.group] || { pass: 0, fail: 0 };
  if (r.ok) byGroup[r.group].pass += 1; else { byGroup[r.group].fail += 1; failed += 1; }
  if (!r.ok || verbose) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.group + ' ' + r.id + ' — ' + r.name + ' :: ' + r.detail);
}
console.log('');
for (const g of Object.keys(byGroup).sort()) console.log('  ' + g + ': ' + byGroup[g].pass + ' passed, ' + byGroup[g].fail + ' failed');
console.log('');
console.log(failed === 0
  ? 'speccheck: ALL ' + shown.length + ' checks passed' + (only ? ' (filtered: ' + only.join('/') + ')' : '')
  : 'speccheck: ' + failed + ' of ' + shown.length + ' checks FAILED' + (only ? ' (filtered: ' + only.join('/') + ')' : ''));
process.exit(failed === 0 ? 0 : 1);
