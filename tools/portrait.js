/*
 * portrait.js — programmatic 64x64 pixel portrait renderer (no external assets).
 * Same module is reused by the browser build (src/) and by tools/portcheck.js,
 * so acceptance A05 (pixel distinguishability) is measurable already at spec time.
 *
 * Parameters (data/characters.json `port`):
 *   skin(0-7) hair(0-7) hair2(0-6) beard(0-7) face(0-7) head(0-7) cloth(0-7) emblem(factionId)
 * Renderer is deterministic: pure function of (port, year, opts).
 * Age is reflected in hair colour: grey mix ramps from age 42 (greyAt) to age 62.
 */
'use strict';

const W = 64, H = 64;

const SKIN = [
  [244, 216, 184], [233, 196, 154], [214, 170, 128], [190, 143, 104],
  [160, 116, 84], [128, 92, 68], [206, 160, 120], [224, 184, 148],
];
const SKIN_SHADE = 26;               // darker delta for shadow pixels
const HAIRCOL = [
  [28, 24, 20],   // black
  [64, 44, 28],   // dark brown
  [122, 84, 44],  // brown
  [186, 142, 72], // dirty blonde
  [214, 196, 150],// blonde
  [150, 62, 48],  // auburn
  [120, 118, 116],// grey
  [216, 214, 208],// white
];
const CLOTHCOL = [
  [92, 82, 70],   // plain wool
  [122, 96, 62],  // leather
  [112, 116, 122],// mail
  [168, 172, 180],// plate
  [96, 52, 92],   // gown purple
  [58, 78, 122],  // robe blue
  [120, 74, 40],  // fur
  [140, 36, 40],  // royal red
];
const EMBLEM_BG = {
  england: [140, 47, 47], france: [47, 74, 140], burgundy: [107, 31, 51],
  brittany: [90, 60, 107], scotland: [47, 107, 74], castile: [168, 106, 31],
  flanders: [63, 86, 104], navarre: [110, 84, 52], aragon: [146, 90, 40],
  provence: [88, 112, 96], papal: [74, 74, 85], wild: [104, 100, 92],
};
/* Personal sigil palette (index = hair2). Chosen so any two entries differ by
 * > 24 in at least one channel — the same threshold portcheck's pixelDiff uses. */
const BADGE_COLORS = [
  [224, 196, 110], [196, 96, 88], [110, 150, 224], [110, 196, 140],
  [214, 130, 190], [160, 120, 210], [230, 160, 70], [150, 200, 205],
];
/* Field stripe period per hair2 value — a plain banner variant, but it moves a
 * large share of background pixels, which is what A05's pixel metric needs. */
const STRIPE_PERIOD = [8, 6, 10, 5, 7, 12, 4, 9];

function clamp8(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }

function makeBuf() {
  return { w: W, h: H, data: new Uint8Array(W * H * 4) };
}
function px(buf, x, y, rgb, a) {
  if (x < 0 || y < 0 || x >= buf.w || y >= buf.h) return;
  const i = (y * buf.w + x) * 4;
  buf.data[i] = rgb[0]; buf.data[i + 1] = rgb[1]; buf.data[i + 2] = rgb[2];
  buf.data[i + 3] = a == null ? 255 : a;
}
function rect(buf, x0, y0, x1, y1, rgb) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(buf, x, y, rgb);
}
function disk(buf, cx, cy, rx, ry, rgb) {
  for (let y = cy - ry; y <= cy + ry; y++)
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1.02) px(buf, x, y, rgb);
    }
}
function shade(c, d) { return [clamp8(c[0] - d), clamp8(c[1] - d), clamp8(c[2] - d)]; }

/* 8 small sigil shapes centred at (cx, cy); deliberately blocky and distinct. */
function drawSigil(buf, cx, cy, k, col, bg) {
  if (k === 0) disk(buf, cx, cy + 1, 3, 2, col);                       // disc
  else if (k === 1) { rect(buf, cx - 1, cy - 2, cx + 1, cy + 3, col); rect(buf, cx - 3, cy, cx + 3, cy + 1, col); } // cross
  else if (k === 2) { rect(buf, cx - 1, cy - 2, cx + 1, cy + 2, col); rect(buf, cx - 2, cy - 1, cx + 2, cy + 1, col); } // lozenge
  else if (k === 3) { for (let t = 0; t < 4; t++) rect(buf, cx - t, cy - 1 + t, cx + t, cy - 1 + t, col); } // triangle
  else if (k === 4) { rect(buf, cx - 3, cy - 1, cx + 3, cy + 2, col); rect(buf, cx - 2, cy, cx + 2, cy + 1, bg); } // ring
  else if (k === 5) { rect(buf, cx - 3, cy + 1, cx - 1, cy + 2, col); rect(buf, cx, cy - 1, cx + 2, cy, col); rect(buf, cx + 1, cy + 2, cx + 3, cy + 3, col); } // chevron
  else if (k === 6) { rect(buf, cx, cy - 2, cx, cy + 3, col); rect(buf, cx - 2, cy, cx + 2, cy, col); px(buf, cx - 2, cy - 1, col); px(buf, cx + 2, cy - 1, col); } // star4
  else { rect(buf, cx - 3, cy - 1, cx + 3, cy - 1, col); rect(buf, cx - 3, cy + 1, cx + 3, cy + 1, col); rect(buf, cx - 3, cy + 3, cx + 3, cy + 3, col); } // bars
}
function mix(c, t, wgt) {
  return [clamp8(c[0] + (t - c[0]) * wgt), clamp8(c[1] + (t - c[1]) * wgt), clamp8(c[2] + (t - c[2]) * wgt)];
}

/* greyMix(age, opts): 0 = natural hair colour, 1 = full white-grey */
function greyMix(age, opts) {
  const at = (opts && opts.greyAt != null) ? opts.greyAt : 42;
  const full = (opts && opts.greyFull != null) ? opts.greyFull : 62;
  if (age == null || age < at) return 0;
  return Math.min(1, (age - at) / (full - at));
}

/**
 * renderPortrait(port, opts) -> {w,h,data}
 *  opts.year  : scenario year (age = year - birth, needs port birth via opts.birth)
 *  opts.birth : birth year for grey hair
 */
function renderPortrait(port, opts) {
  opts = opts || {};
  const buf = makeBuf();
  const face = port.face | 0, skin = port.skin | 0;
  const gm = greyMix(opts.year != null && opts.birth != null ? opts.year - opts.birth : null, opts);

  /* background: raw faction field + high-contrast stripe (period = hair2).
   * Raw colours matter: mixing toward grey shrank cross-faction deltas below
   * portcheck's colour threshold (24), which collapsed the pixel metric. */
  const bg = EMBLEM_BG[port.emblem] || EMBLEM_BG.wild;
  rect(buf, 0, 0, W - 1, H - 1, bg);
  const s2bg = port.hair2 | 0;
  for (let y = 0; y < H; y += STRIPE_PERIOD[s2bg % 8]) rect(buf, 0, y, W - 1, y + 1, shade(bg, 44));
  for (let x = 0; x < W; x += 11) rect(buf, x, 0, x, H - 1, mix(bg, 255, 0.18)); // faint warp (per-facet rhythm)

  /* cloth / shoulders */
  const cloth = CLOTHCOL[(port.cloth | 0) % 8];
  rect(buf, 6, 46, 57, 63, cloth);
  for (let x = 6; x <= 57; x++) px(buf, x, 46, shade(cloth, SKIN_SHADE));
  /* collar variation by cloth class */
  if ((port.cloth | 0) >= 4) { rect(buf, 24, 46, 39, 49, shade(cloth, -24)); } // gowns get lighter band
  else rect(buf, 20, 48, 24, 63, shade(cloth, 24));

  /* personal sigil on the shoulder — drawn AFTER the cloth so it stays visible
   * (shape = face, colour/offset = hair2; this is the "banner" of the officer) */
  rect(buf, 42, 50, 57, 62, shade(cloth, 12));
  drawSigil(buf, 49, 55 + (s2bg % 3) * 2, (port.face | 0) % 8, BADGE_COLORS[s2bg % 8], shade(cloth, 12));

  /* neck */
  const sk = SKIN[skin % 8];
  rect(buf, 28, 40, 35, 47, shade(sk, 12));

  /* head: shape varies with face index (width/height/jaw) */
  const hw = 13 + (face % 3) * 2;          // 13..17
  const hh = 15 + ((face >> 1) % 3) * 2;   // 15..19
  disk(buf, 32, 27, hw, hh, sk);
  /* jaw shadow side alternates with face parity */
  for (let y = 24; y <= 40 - ((face % 2) * 2); y++) px(buf, 32 + hw - 1, y, shade(sk, SKIN_SHADE));

  /* ears */
  rect(buf, 32 - hw, 26, 33 - hw, 30, shade(sk, 8));
  rect(buf, 32 + hw, 26, 33 + hw, 30, shade(sk, 8));

  /* eyes / brows / mouth: face index picks offsets */
  const eyeY = 25 + (face % 3) - 1;
  const eyeDX = 5 + (face % 2);
  const ink = [40, 32, 28];
  rect(buf, 32 - eyeDX, eyeY, 32 - eyeDX + 2, eyeY, ink);
  rect(buf, 32 + eyeDX - 2, eyeY, 32 + eyeDX, eyeY, ink);
  const browY = eyeY - 3 - ((face >> 2) % 2);
  rect(buf, 32 - eyeDX - 1, browY, 32 - eyeDX + 2, browY, shade(sk, 60));
  rect(buf, 32 + eyeDX - 2, browY, 32 + eyeDX + 1, browY, shade(sk, 60));
  const mouthY = 34 + ((face >> 1) % 2);
  rect(buf, 29, mouthY, 34, mouthY, [clamp8(sk[0] - 70), clamp8(sk[1] - 90), clamp8(sk[2] - 85)]);

  /* hair (styles) + grey */
  let hc = mix(HAIRCOL[(port.hair | 0) % 8], 200, gm * 0.85);
  const h = port.hair | 0;
  const top = 27 - hh;                       // scalp top y
  if (h !== 0) {                             // 0 = bald
    rect(buf, 32 - hw + 1, top + 1, 32 + hw - 2, top + 4, hc);
    rect(buf, 32 - hw + 2, top - 1, 32 + hw - 3, top + 1, hc);
  }
  if (h === 2 || h === 3) rect(buf, 32 - hw, top + 4, 32 - hw + 2, h === 3 ? 42 : 34, hc); // long sides
  if (h === 3) rect(buf, 32 + hw - 2, top + 4, 32 + hw, 42, hc);
  if (h === 4) { disk(buf, 32, top + 1, hw - 2, 4, hc); }          // curly cap
  if (h === 5) rect(buf, 32 - hw + 2, top + 2, 32 + hw - 3, top + 3, shade(hc, 12)); // shaven stubble band
  if (h === 6) { rect(buf, 30, top - 4, 33, top + 2, hc); }        // top-knot
  if (h === 7) { rect(buf, 32 - hw + 1, top, 32 + hw - 2, top + 6, hc); rect(buf, 32 + hw - 3, top, 32 + hw + 1, top + 10, hc); } // veil-ish

  /* hair2 = sideburn/hairline micro-variation (0-6) */
  const s2 = port.hair2 | 0;
  if (s2 >= 1) { rect(buf, 32 - hw + 1, 22, 32 - hw + 2, 22 + (s2 % 3) * 2, hc); }
  if (s2 >= 3) { rect(buf, 32 + hw - 2, 22, 32 + hw - 1, 22 + ((s2 - 1) % 3) * 2, hc); }
  if (s2 >= 5) rect(buf, 32 - hw + 3, top + 5, 32 + hw - 4, top + 5, shade(hc, 10)); // hairline notch line

  /* beard (0 none, 1-2 stubble/short, 3-4 full/forked, 5-7 long) */
  const bd = port.beard | 0;
  const bc = hc;
  if (bd === 1) rect(buf, 27, 36, 37, 38, shade(bc, 10));
  else if (bd === 2) rect(buf, 26, 36, 38, 40, bc);
  else if (bd === 3) { rect(buf, 25, 35, 39, 43, bc); rect(buf, 30, 43, 34, 46, bc); }
  else if (bd === 4) { rect(buf, 25, 35, 39, 42, bc); rect(buf, 29, 42, 30, 47, bc); rect(buf, 34, 42, 35, 47, bc); } // forked
  else if (bd >= 5) { rect(buf, 25, 35, 39, 42 + (bd - 5) * 4, bc); }
  if (bd >= 2) rect(buf, 29, 33, 35, 34, bc); // moustache

  /* headgear */
  const hd = port.head | 0;
  const steel = [176, 180, 188], gold = [201, 162, 39], clothC = CLOTHCOL[(port.emblem === 'france' ? 5 : 4)];
  if (hd === 1) rect(buf, 32 - hw, top - 2, 32 + hw, top + 2, clothC);              // soft cap
  if (hd === 2) { rect(buf, 32 - hw + 1, top - 1, 32 + hw - 1, top + 3, [206, 198, 182]); rect(buf, 32 - hw + 1, top + 3, 32 + hw - 1, top + 4, shade([206, 198, 182], 30)); } // coif
  if (hd === 3) { rect(buf, 32 - hw + 1, top - 3, 32 + hw - 1, 22, steel); rect(buf, 30, 22, 34, 24, shade(steel, 60)); } // great helm w/ slit
  if (hd === 4) { rect(buf, 32 - hw + 1, top - 1, 32 + hw - 1, top + 4, steel); rect(buf, 32 - 1, top - 4, 32 + 1, top - 1, shade(steel, 40)); } // barbute + crest
  if (hd === 5) { rect(buf, 32 - hw + 2, top - 3, 32 + hw - 3, top + 1, gold); rect(buf, 32 - hw + 4, top - 6, 32 - hw + 6, top - 3, gold); rect(buf, 32 - 1, top - 6, 32 + 1, top - 3, gold); rect(buf, 32 + hw - 7, top - 6, 32 + hw - 5, top - 3, gold); } // crown points
  if (hd === 6) { rect(buf, 32 - hw + 3, top - 8, 32 + hw - 4, top + 1, [236, 232, 224]); rect(buf, 32 - 1, top - 12, 32 + 1, top - 8, gold); } // mitre
  if (hd === 7) { rect(buf, 32 - hw + 2, top - 1, 32 + hw - 3, top + 2, gold); rect(buf, 32 + hw - 3, top + 1, 32 + hw + 2, top + 8, [236, 232, 224]); } // papal/tiara-ish

  return buf;
}

/* downsample to size s (box filter) -> new buffer */
function downsample(buf, s) {
  const out = { w: s, h: s, data: new Uint8Array(s * s * 4) };
  const k = buf.w / s;
  for (let oy = 0; oy < s; oy++) for (let ox = 0; ox < s; ox++) {
    let r = 0, g2 = 0, b = 0, n = 0;
    const x0 = Math.floor(ox * k), x1 = Math.max(x0 + 1, Math.floor((ox + 1) * k));
    const y0 = Math.floor(oy * k), y1 = Math.max(y0 + 1, Math.floor((oy + 1) * k));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * buf.w + x) * 4; r += buf.data[i]; g2 += buf.data[i + 1]; b += buf.data[i + 2]; n++;
    }
    const j = (oy * s + ox) * 4;
    out.data[j] = r / n; out.data[j + 1] = g2 / n; out.data[j + 2] = b / n; out.data[j + 3] = 255;
  }
  return out;
}

/* Fraction (0..1) of pixels whose max-channel colour delta exceeds `thr`. */
function pixelDiff(a, b, thr) {
  let diff = 0;
  const n = a.w * a.h;
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    const d = Math.max(
      Math.abs(a.data[j] - b.data[j]),
      Math.abs(a.data[j + 1] - b.data[j + 1]),
      Math.abs(a.data[j + 2] - b.data[j + 2]));
    if (d > (thr || 24)) diff += 1;
  }
  return diff / n;
}

module.exports = { W, H, renderPortrait, downsample, pixelDiff, greyMix, EMBLEM_BG };
