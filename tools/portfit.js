/*
 * portfit.js — shared portrait pair/measurement engine (acceptance A05).
 *
 * tools/portcheck.js (reporting + contact sheets), tools/gen_chars.js (the
 * pixel repair pass that assigns `port` fields) and tools/speccheck.js (SC-A05)
 * all use this file, so the generator can never pass a metric that the checker
 * measures differently.
 *
 * Metric (docs/design/12.1 + docs/acceptance.md A05):
 *   - a portrait is rendered at the scenario year where the pair co-appears
 *     (age therefore drives hair grey); for a pair that never co-appears, each
 *     side is rendered at its own first on-stage scenario year;
 *   - diff(a,b) = fraction of the 32x32 downsample whose max channel delta > 24;
 *   - X = min diff over ALL pairs;
 *   - Y = min diff over SAME-faction pairs that co-appear in one scenario
 *     (stricter, because those share the emblem/background colour and are shown
 *     side by side in the same roster);
 *   - silhouette rule: same-faction co-appearing pairs must differ in >= 2 of
 *     {head, hair, beard, cloth}.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./portrait.js');

const ROOT = path.resolve(__dirname, '..');
const SCEN_YEARS = [1337, 1415, 1429];
const SIL = ['head', 'hair', 'beard', 'cloth'];

function adultAge() {
  const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rules.json'), 'utf8'));
  return (rules.cast_bounds && rules.cast_bounds.appear_offset) || 15;
}
let ADULT = 15;
function appearYear(c) { return c.appear > 0 ? c.appear : c.birth + ADULT; }
function present(c, y) { return y >= appearYear(c) && (c.death === 0 || y <= c.death); }
/* v4 審查二.3：「同劇本會同時登場」不只開局那一年——1337 劇本一路打 60 年（T_limit 240 季），
 * 期間兩人只要有一年都在世，玩家就會在同一個名冊並排看到他們。時間窗取自 scenarios.json
 * （start .. start + T_limit/4），因此這一切換只改資料，不在腳本寫死年數。 */
let CAMPAIGNS = null;
function campaigns() {
  const sc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'scenarios.json'), 'utf8')).scenarios;
  return sc.map((s) => ({ year: s.year, from: s.year, to: s.year + Math.ceil((s.T_limit || 0) / 4) }));
}
function sharedYear(a, b) {
  if (!CAMPAIGNS) CAMPAIGNS = campaigns();
  for (const w of CAMPAIGNS) {
    for (let y = w.from; y <= w.to; y += 1) if (present(a, y) && present(b, y)) return y;
  }
  return null;
}
/** the year a single officer is rendered when the pair never shares a scenario */
function soloYear(c) {
  if (!CAMPAIGNS) CAMPAIGNS = campaigns();
  for (const w of CAMPAIGNS) {
    for (let y = w.from; y <= w.to; y += 1) if (present(c, y)) return y;
  }
  for (const y of SCEN_YEARS) if (present(c, y)) return y;
  return appearYear(c);
}

/* Render cache keyed by the parameter vector + year, so a repair that changes
 * one officer's port automatically invalidates exactly the affected entries. */
const cache = new Map();
function renderFor(c, y) {
  const k = JSON.stringify(c.port) + '@' + y;
  if (!cache.has(k)) cache.set(k, P.downsample(P.renderPortrait(c.port, { year: y, birth: c.birth }), 32));
  return cache.get(k);
}
const portKey = (c) => JSON.stringify(c.port);
const diffCache = new Map();
function diffOf(a, b, ya, yb, thr) {
  const k = portKey(a) + '|' + portKey(b) + '|' + ya + '|' + yb;
  let d = diffCache.get(k);
  if (d === undefined) { d = P.pixelDiff(renderFor(a, ya), renderFor(b, yb), thr); diffCache.set(k, d); }
  return d;
}
/** diff used for a pair (handles co-appearing and non-co-appearing pairs) */
function pairDiff(a, b, thr) {
  const y = sharedYear(a, b);
  return y != null ? diffOf(a, b, y, y, thr) : diffOf(a, b, soloYear(a), soloYear(b), thr);
}

/* ---- pairs ---- */
function buildPairs(chars) {
  const pairs = [];
  for (let i = 0; i < chars.length; i++) {
    for (let j = i + 1; j < chars.length; j++) {
      const y = sharedYear(chars[i], chars[j]);
      pairs.push({ i, j, y, coappear: y != null, same: chars[i].faction === chars[j].faction });
    }
  }
  return pairs;
}

function rules() {
  const r = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rules.json'), 'utf8')).portrait;
  ADULT = adultAge();
  return r;
}

/**
 * measure(chars) -> { n, pairsAll, pairsSame, x, xPair, y, yPair, silBad, worst, ok() }
 * Thresholds live in data/rules.json (portrait.x_min_all / y_min_same_fac).
 */
function measure(chars, opts) {
  const R = Object.assign(rules(), opts || {});
  const pairs = buildPairs(chars);
  const diffs = new Array(pairs.length);
  for (let k = 0; k < pairs.length; k++) {
    const p = pairs[k];
    diffs[k] = pairDiff(chars[p.i], chars[p.j], R.color_thr);
  }
  const order = diffs.map((_, k) => k).sort((a, b) => diffs[a] - diffs[b]);
  let minAll = { d: 2, a: '', b: '' };
  let minSame = { d: 2, a: '', b: '', y: 0 };
  for (const k of order) {
    const p = pairs[k];
    if (diffs[k] < minAll.d) minAll = { d: diffs[k], a: chars[p.i].id, b: chars[p.j].id };
    if (p.same && p.coappear && diffs[k] < minSame.d) minSame = { d: diffs[k], a: chars[p.i].id, b: chars[p.j].id, y: p.y };
  }
  const silBad = [];
  for (const p of pairs) {
    if (!p.same || !p.coappear) continue;
    const a = chars[p.i], b = chars[p.j];
    const d = SIL.filter((f) => (a.port[f] | 0) !== (b.port[f] | 0)).length;
    if (d < (R.silhouette_min || 2)) silBad.push({ a: a.id, b: b.id, f: a.faction, diffs: d });
  }
  return {
    n: chars.length, rulesUsed: R, pairs, diffs,
    pairsAll: pairs.length, pairsSame: pairs.filter((p) => p.same && p.coappear).length,
    x: minAll.d, xPair: minAll, y: minSame.d, yPair: minSame, silBad,
    worst: order.slice(0, 12).map((k) => ({
      d: diffs[k], a: chars[pairs[k].i].id, b: chars[pairs[k].j].id, y: pairs[k].y, same: pairs[k].same,
    })),
    ok() { return minAll.d >= R.x_min_all - 1e-9 && minSame.d >= R.y_min_same_fac - 1e-9 && silBad.length === 0; },
    /** the pair objects whose diff is below the threshold that applies to them */
    offending() {
      const out = [];
      for (let k = 0; k < pairs.length; k++) {
        const p = pairs[k];
        const lim = (p.same && p.coappear) ? R.y_min_same_fac : R.x_min_all;
        if (diffs[k] < lim - 1e-9) out.push({ i: p.i, j: p.j, d: diffs[k], lim, same: p.same });
      }
      return out;
    },
  };
}

module.exports = {
  SCEN_YEARS, SIL, appearYear, present, sharedYear, soloYear, renderFor, diffOf, pairDiff,
  buildPairs, measure, rules,
};

