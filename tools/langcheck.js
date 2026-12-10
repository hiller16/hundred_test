#!/usr/bin/env node
/*
 * langcheck.js -- find (and optionally fix) simplified-Chinese characters that
 * slipped into the project's traditional-Chinese documents.
 *
 * Usage:
 *   node hundred/tools/langcheck.js            # report occurrences
 *   node hundred/tools/langcheck.js --fix      # rewrite files in place
 *
 * Only files under hundred/docs and hundred/README.md are inspected.
 */
'use strict';

const fs = require('fs');
const path = require('path');

// Curated simplified -> traditional map. Deliberately limited to characters
// that are unambiguous in this project's vocabulary (no 后/于/里/面 style traps).
// NOTE: 效 / 征 / 游 are valid traditional characters and must NOT be listed.
const MAP = {
  '计': '計', '给': '給', '线': '線', '击': '擊', '关': '關', '实': '實',
  '术': '術', '运': '運', '单': '單', '国': '國', '众': '眾', '么': '麼',
  '让': '讓', '们': '們', '点': '點', '战': '戰', '争': '爭', '敌': '敵',
  '离': '離', '间': '間', '谋': '謀', '赂': '賂', '将': '將', '帅': '帥',
  '阵': '陣', '营': '營', '围': '圍', '请': '請', '应': '應', '处': '處',
  '斩': '斬', '虏': '虜', '赎': '贖', '释': '釋', '义': '義', '礼': '禮',
  '会': '會', '从': '從', '来': '來', '对': '對', '为': '為', '个': '個',
  '这': '這', '说': '說', '话': '話', '语': '語', '读': '讀', '写': '寫',
  '观': '觀', '视': '視', '图': '圖', '页': '頁', '录': '錄', '忆': '憶',
  '悬': '懸', '显': '顯', '优': '優', '势': '勢', '问': '問', '领': '領',
  '组': '組', '织': '織', '级': '級', '数': '數', '确': '確', '样': '樣',
  '标': '標', '严': '嚴', '继': '繼', '续': '續', '纪': '紀', '约': '約',
  '纯': '純', '细': '細', '总': '總', '产': '產', '亲': '親', '传': '傳',
  '场': '場', '报': '報', '层': '層', '举': '舉', '艺': '藝',
  '获': '獲', '损': '損', '资': '資', '货': '貨', '贸': '貿', '价': '價',
  '历': '歷', '坏': '壞', '难': '難', '协': '協', '汇': '匯',
  '动': '動', '输': '輸', '变': '變', '结': '結', '错': '錯', '馈': '饋',
  '乱': '亂', '册': '冊', '职': '職', '响': '響', '补': '補', '颜': '顏',
  '显': '顯', '术': '術', '击': '擊', '测': '測', '试': '試', '际': '際',
  '斗': '鬥', '发': '發', '关': '關', '战': '戰', '门': '門', '处': '處',
  '时': '時', '经': '經', '戏': '戲', '边': '邊', '气': '氣', '内': '內',
  '亚': '亞', '与': '與', '断': '斷', '况': '況', '极': '極',
  '团': '團', '败': '敗', '钮': '鈕', '则': '則', '农': '農',
  '沟': '溝', '彻': '徹', '径': '徑',
  '决': '決', '员': '員', '费': '費', '设': '設',
  '证': '證', '评': '評', '议': '議', '许': '許', '论': '論',
  '类': '類', '热': '熱', '听': '聽', '舰': '艦', '墙': '牆', '栅': '柵',
  '栏': '欄', '没': '沒',
  '爱': '愛', '万': '萬', '长': '長', '阳': '陽', '云': '雲', '独': '獨',
  '适': '適', '迁': '遷', '敌': '敵', '乡': '鄉', '叶': '葉', '虚': '虛',
  // transliteration + misc characters found by tools/scanchar.js in the cast tables
  '尔': '爾', '兹': '茲', '钱': '錢', '诺': '諾', '乌': '烏', '汉': '漢',
  '奥': '奧', '吕': '呂', '并': '並', '订': '訂', '复': '復', '盖': '蓋',
  '枢': '樞', '涨': '漲', '项': '項', '检': '檢', '几': '幾', '觉': '覺',
  '认': '認', '规': '規', '终': '終', '无': '無', '实': '實', '条': '條',
};

// Phrase rules win over the single-char map: 征 is correct traditional in
// 遠征／出征／征服, but 征兵 has to become 徵兵 — hence a phrase rule, not a char rule.
const PHRASES = { '征兵': '徵兵' };

const ROOT = path.resolve(__dirname, '..');
const fix = process.argv.includes('--fix');

function walk(dir, out) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

const targets = [];
const docs = path.join(ROOT, 'docs');
if (fs.existsSync(docs)) walk(docs, targets);
const readme = path.join(ROOT, 'README.md');
if (fs.existsSync(readme)) targets.push(readme);
// data/*.json carries user-visible Chinese (event option text, deeds, …)
const dataDir = path.join(ROOT, 'data');
if (fs.existsSync(dataDir)) {
  for (const name of fs.readdirSync(dataDir)) if (name.endsWith('.json')) targets.push(path.join(dataDir, name));
}
// the generator tables in tools/*.js are the source of that text
// (skip this file itself: its MAP holds simplified-Chinese keys)
const toolsDir = path.join(ROOT, 'tools');
if (fs.existsSync(toolsDir)) {
  for (const name of fs.readdirSync(toolsDir)) {
    if (name.endsWith('.js') && name !== 'langcheck.js') targets.push(path.join(toolsDir, name));
  }
}

const re = new RegExp('[' + Object.keys(MAP).join('') + ']', 'g');
const phraseRe = new RegExp(Object.keys(PHRASES).join('|'), 'g');
let hits = 0;
let changedFiles = 0;

for (const file of targets) {
  const text = fs.readFileSync(file, 'utf8');
  const trad = text.replace(phraseRe, (p) => PHRASES[p]).replace(re, (c) => MAP[c]);
  if (trad === text) continue;
  const lines = text.split('\n');
  let fileHits = 0;
  lines.forEach((line, i) => {
    const m = (line.match(phraseRe) || []).concat(line.match(re) || []);
    if (m.length) {
      fileHits += m.length;
      if (!fix) console.log('HIT ' + path.relative(ROOT, file) + ':' + (i + 1) + ' [' + m.join(' ') + '] ' + line.trim().slice(0, 70));
    }
  });
  hits += fileHits;
  if (fix) {
    fs.writeFileSync(file, trad, 'utf8');
    changedFiles += 1;
    console.log('FIX ' + path.relative(ROOT, file) + ' — ' + fileHits + ' spots');
  }
}

console.log((fix ? 'fixed files: ' + changedFiles : 'occurrences: ' + hits) + ' (files scanned: ' + targets.length + ')');
