# hundred 規劃期工作計畫（docs/plan.md）

> 本檔在**規劃階段**記錄「怎麼把考題做完」的高階步驟與產物清單；
> 實作階段的工作包（WP）拆解見文末「實作工作包（初版）」，正式版本會在企劃核准後依 plan 的 WP 表執行。

## 1. 產物清單（規劃階段）

| # | 產物 | 路徑 | 對應考題 |
|---|---|---|---|
| 1 | 研究：《三國志》4–10 代機制 | `docs/research/01-sangokushi-4-10.md` | §3.1 |
| 2 | 研究：百年戰爭史實 | `docs/research/02-hyw-history.md` | §3.2 |
| 3 | 研究：設計結論 | `docs/research/03-conclusions.md` | §3.3 |
| 4 | 研究：查證紀錄與未決問題 | `docs/research/04-verification-log.md` | §3（來源標註） |
| 5 | 企劃書目錄 | `docs/design/00-index.md` | §4 |
| 6 | 企劃書 15 章 | `docs/design/01-…` ～ `docs/design/15-….md` | §4.1–15 |
| 7 | 人物資料庫（≥200） | `data/characters.json` | §4.11 |
| 8 | 據點／勢力／劇本資料 | `data/settlements.json`、`data/factions.json`、`data/scenarios.json` | §4.3、§4.10 |
| 9 | 實作工作計畫 | `docs/plan.md`（本檔 §3） | §5 |
| 10 | 追溯表 | `docs/trace.md` | §5 |
| 11 | 驗收標準 | `docs/acceptance.md` | §5 |
| 12 | 規格自檢腳本 | `tools/speccheck.js`（僅用 Node 內建模組） | §6 |
| 13 | 自審紀錄（≥2 輪 + 定稿輪） | `docs/review/round-01.md` … | §6 |
| 14 | 交接 | `docs/progress.md` | §6 |

## 2. 檔案慣例與門檻（供 speccheck 使用）

- 15 章的章名（speccheck 逐字比對，標題行需以 `## ` 開頭）：
  1 `專案概述`｜2 `核心循環`｜3 `世界與地圖`｜4 `內政與經濟`｜5 `人物系統`｜6 `外交與計略`｜7 `戰鬥系統`｜8 `指令總表`｜9 `AI 決策邏輯`｜10 `劇本與事件`｜11 `人物資料`｜12 `美術與介面`｜13 `數值平衡`｜14 `技術架構`｜15 `開發里程碑與風險控管`
- 章節「不只有標題」門檻：去掉標題行、空行與 `|` 開頭的表格分隔列後，剩餘文字 ≥ 25 行且 ≥ 1200 bytes（第 11 章因以資料檔為主，放寬為 ≥ 800 bytes）。
- 研究檔門檻：每檔 ≥ 25 行且 ≥ 3000 bytes，且每檔至少出現一處 `來源：` 與一處確信度標記（`（高）`／`（中）`／`（低）`）。
- 指令代號（**權威清單在企劃書 §8，共 38 個**；`trace.md` 與 `speccheck.js` 以此為準）：

| 分類 | 代號 |
|---|---|
| 內政（INT，9） | `INT-TAX` 稅率、`INT-AGR` 開墾、`INT-COM` 興商、`INT-ORD` 巡視安民、`INT-FOR` 修城、`INT-BLD` 建設施、`INT-LEV` 徵兵、`INT-SHP` 造船、`INT-CRV` 劫掠（chevauchée） |
| 人事（PER，9） | `PER-SCP` 搜索在野、`PER-REC` 登用、`PER-IMP` 賞賜、`PER-APP` 任命、`PER-RAN` 敘任、`PER-RSD` 流放、`PER-EXE` 處斬、`PER-REL` 釋放、`PER-RDM` 索贖 |
| 外交（DIP，8） | `DIP-CEA` 停戰、`DIP-PEA` 講和、`DIP-ALL` 同盟、`DIP-AID` 求援、`DIP-MAT` 聯姻、`DIP-HOM` 要求行禮（宗主）、`DIP-MED` 教廷調停、`DIP-SUB` 補助金 |
| 軍事（MIL，6） | `MIL-MOV` 移動、`MIL-INV` 出征、`MIL-SIG` 圍城／攻城、`MIL-BTL` 會戰、`MIL-RET` 撤退、`MIL-CRN` 加冕 |
| 計略（STR，6） | `STR-SED` 勸降、`STR-SOW` 離間、`STR-COU` 反間、`STR-RUM` 流言、`STR-INC` 煽動、`STR-NIT` 夜襲 |

> 數量子集（原型只驗收其中一部分，其餘以「指令存在且回饋非空」驗收）：內政代表 `INT-AGR`／`INT-COM`／`INT-ORD`／`INT-LEV`／`INT-FOR`／`INT-CRV`；外交代表 `DIP-ALL`／`DIP-CEA`／`DIP-MAT`／`DIP-SUB`／`DIP-MED`／`DIP-HOM`；計略代表 `STR-SOW`／`STR-INC`／`STR-RUM`／`STR-SED`；人事全部 9 個。

- 驗收 ID 分類（`acceptance.md`）：`A` 資料完整性、`F` 公式、`D` 確定性、`B` 戰鬥、`M` AI、`U` 介面、`S` 劇本、`E` 事件、`N` 內政經濟、`P` 人物、`X` 非功能（存檔／體積／零網路請求）。
- 測試分兩組：`npm test`（快，Node 直跑，目標 < 30 s）與 `npm run test:full`（含開無頭瀏覽器的畫面／劇本測試）。

## 3. 實作工作包（初版順序，含依賴）

| WP | 名稱 | 產出檔案 | 依賴 | 對應企劃 |
|---|---|---|---|---|
| WP1 | 資料層與載入 | `src/data.js`、`src/rng.js`（mulberry32）、`data/*.json` | — | §14 |
| WP2 | 六角戰場＋兵種／地形／士氣 | `src/battle.js`、`tests/battle.js` | WP1 | §7 |
| WP3 | 攻城與圍困 | `src/siege.js` | WP2 | §7.6 |
| WP4 | 大地圖與回合（季度）循環 | `src/world.js`、`src/turn.js` | WP1 | §2、§3 |
| WP5 | 內政與經濟公式 | `src/econ.js`、`tests/econ.js` | WP4 | §4 |
| WP6 | 人物系統（忠誠／登用／俘虜／繼承） | `src/officer.js`、`tests/officer.js` | WP1、WP5 | §5 |
| WP7 | 外交與計略 | `src/diplo.js`、`src/scheme.js` | WP4、WP6 | §6 |
| WP8 | 指令總表接線（38 個指令全部可用） | `src/cmd.js` | WP5–WP7 | §8 |
| WP9 | 戰略 AI（評分函式）＋戰術 AI | `src/ai.js`、`tests/ai.js` | WP8 | §9 |
| WP10 | 劇本 1337／1415／1429 | `data/scenarios.json` 完成、`src/scenario.js` | WP4–WP8 | §10 |
| WP11 | 事件引擎與事件清單（≥40 條） | `src/events.js`、`data/events.json` | WP10 | §10.2 |
| WP12 | 介面（9 畫面，S1–S9）與資訊層級、教學 | `src/ui.js`、`src/screens.js` | WP8 | §12 |
| WP13 | 肖像產生器與美術落地 | `src/portrait.js`、`src/draw.js` | WP1 | §12.1 |
| WP14 | 存檔／讀檔（JSON snapshot） | `src/save.js` | WP4 | §14.3 |
| WP15 | 數值平衡與 AI 調校（AI 互打統計） | `tools/sim.js`、`docs/balance/` | WP9–WP11 | §13 |
| WP16 | 單檔交付打包（`dist/index.html`） | `tools/build.js` | 全部 | §14 |

里程碑對應（三處一致：本行＝`15-milestones.md` §15.1＝`acceptance.md` 里程碑欄）：
- **M1**＝WP1–WP4 ＋ WP5 核心 ＋ WP6/WP7 核心切片（題目 §7 要求的基本指令：內政 `INT-AGR/COM/ORD/LEV/FOR`、人事 `PER-REC/APP/IMP`、外交 `DIP-CEA/ALL`、軍事 `MIL-MOV/INV/SIG/BTL`）。原型驗證：戰鬥 ＋ 1415 劇本以英王玩到 **60 季**或提前勝利。
- **M2**＝WP6–WP8 完整（38 指令全部接線、俘虜／聯姻／計略／繼承）；**M3**＝WP9–WP11（戰略 AI、三劇本、事件）；**M4**＝WP12–WP14（介面與存檔）；**M5**＝WP15–WP16（平衡與打包）；**M6**＝最終報告與全量驗收復核。

## 4. 規劃階段步驟

1. 研究（已完成於本輪）→ 2. 企劃書 15 章 → 3. 資料檔骨架 → 4. plan/trace/acceptance → 5. `speccheck.js` → 6. 自審兩輪 ＋ 定稿輪 → 7. tag `hundred-plan` → 8. 等使用者核准。
