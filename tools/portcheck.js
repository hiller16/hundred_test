/*
 * portcheck.js — measure portrait distinguishability from the RENDERED pixels
 * (acceptance A05), and export per-faction contact sheets as PNG.
 *
 * node hundred/tools/portcheck.js            # report numbers (used by acceptance)
 * node hundred/tools/portcheck.js --sheets   # also write hundred/_port/<faction>.png
 *
 * Definitions (kept in sync with docs/acceptance.md A05):
 *   - a portrait is rendered at the scenario year in which the pair co-appears
 *     (age therefore drives hair grey, per §12.1);
 *   - diff(a,b) = fraction of 32x32 pixels whose max-channel delta > 24;
 *   - X = min diff over all pairs that co-appear in some scenario;
 *   - Y = min diff over pairs of the SAME faction co-appearing in one scenario;
 *   - silhouette rule: same-faction co-appearing pairs must differ in >= 2 of
 *     {head, hair, beard, cloth}.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const P = require('./portrait.js');

const ROOT = path.resolve(__dirname, '..');
const SCEN_YEARS = [1337, 1415, 1429];
const SIL = ['head', 'hair', 'beard', 'cloth'];
const ADULT = 15;

const CH = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'characters.json'), 'utf8')).characters;
function appearYear(c) { return c.appear > 0 ? c.appear : c.birth + ADULT; }
function present(c, y) { return y >= appearYear(c) && (c.death === 0 || y <= c.death); }
function sharedYear(a, b) { for (const y of SCEN_YEARS) if (present(a, y) && present(b, y)) return y; return null; }

/* ---- cache renders ---- */
const cache = new Map();
function render(c, y) {
  const k = c.id + '@' + y;
  if (!cache.has(k)) {
    const buf = P.renderPortrait(c.port, { year: y, birth: c.birth });
    cache.set(k, P.downsample(buf, 32));
  }
  return cache.get(k);
}

/* ---- minimal PNG writer (truecolour, no interlace) ---- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function writePNG(file, w, h, rgba) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  let o = 0;
  for (let y = 0; y < h; y++) {
    raw[o++] = 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      raw[o++] = rgba[i]; raw[o++] = rgba[i + 1]; raw[o++] = rgba[i + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; /* bit depth, colour type truecolour */
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

/* ---- measurement: the single source of truth is tools/portfit.js ----
 * (A duplicated measurement here once drifted from portfit and reported a
 * friendlier Y than the acceptance check — v4 review 二.3 widened co-presence
 * to the campaign window, so portcheck must not compute it on its own.) */
const FIT = require('./portfit.js');
const m = FIT.measure(CH);
const TH = m.rulesUsed;
console.log('characters: ' + m.n + ', pairs compared: ' + m.pairsAll +
  ' (same faction & on stage in one campaign window: ' + m.pairsSame + ')');
console.log('X (min pixel-diff, all pairs)          = ' + (m.x * 100).toFixed(2) + '%  [' + m.xPair.a + ' vs ' + m.xPair.b + ']  threshold ' + (TH.x_min_all * 100).toFixed(0) + '%');
console.log('Y (min pixel-diff, same-faction pairs) = ' + (m.y * 100).toFixed(2) + '%  [' + m.yPair.a + ' vs ' + m.yPair.b + ' @' + m.yPair.y + ']  threshold ' + (TH.y_min_same_fac * 100).toFixed(0) + '%');
console.log('silhouette<' + (TH.silhouette_min || 2) + ' violations = ' + m.silBad.length +
  (m.silBad.length ? '  e.g. ' + m.silBad.slice(0, 6).map((v) => v.a + '/' + v.b + '(' + v.diffs + ')').join(' ') : ''));
console.log('5 most similar: ' + m.worst.slice(0, 5).map((v) => v.a + '~' + v.b + ' ' + (v.d * 100).toFixed(1) + '%').join(', '));
console.log(m.ok() ? 'portcheck: OK' : 'portcheck: FAIL (see thresholds above)');

if (process.argv.includes('--sheets')) {
  const dir = path.join(ROOT, '_port');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const groups = {};
  for (const c of CH) {
    const y = SCEN_YEARS.find((s) => present(c, s)) || 1415;
    (groups[c.faction] = groups[c.faction] || []).push({ c, y });
  }
  for (const f of Object.keys(groups)) {
    const list = groups[f];
    const cols = Math.min(12, Math.max(1, list.length));
    const rows = Math.ceil(list.length / cols);
    const img = Buffer.alloc(cols * 64 * rows * 64 * 4, 30);
    list.forEach((it, idx) => {
      const full = P.renderPortrait(it.c.port, { year: it.y, birth: it.c.birth });
      const ox = (idx % cols) * 64, oy = Math.floor(idx / cols) * 64;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const s = ((y * 64) + x) * 4, t = (((oy + y) * cols * 64) + (ox + x)) * 4;
        img[t] = full.data[s]; img[t + 1] = full.data[s + 1]; img[t + 2] = full.data[s + 2]; img[t + 3] = 255;
      }
    });
    writePNG(path.join(dir, f + '.png'), cols * 64, rows * 64, img);
  }
  console.log('sheets written to hundred/_port/ (' + Object.keys(groups).length + ' factions)');
}
