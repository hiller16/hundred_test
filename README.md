# 百合與雄獅（Le Lys et le Léopard）

**百年戰爭 1337–1453 · 君主視角的 2D 回合制歷史戰略 ＋ 六角格戰棋 · 平台：PC（桌面瀏覽器，`file://` 單檔交付）**

法蘭西的百合與英格蘭的三隻雄獅：玩家扮演其中一個王朝的君主，在 116 年的跨度裡經營領土、人才、
外交與戰爭。戲劇核心不是「誰打贏了哪場戰役」，而是一個跨海政權如何靠騎行劫掠、贖金與聯姻維持大陸
領地，以及一個王國如何靠正統性、稅制與火砲把它吐回去。

## 目前狀態（2026-12-11）

| 項目 | 狀態 |
|---|---|
| 企劃書（15 章）＋ 追溯表 ＋ 驗收標準 | **已核准**（第 5 版，tag `hundred-plan-v5`） |
| 資料檔（`data/`）與檢查工具（`tools/`） | 就緒，由腳本產生、可重跑 |
| 遊戲實作（M1–M6，`src/`＋`dist/index.html`） | **尚未開始**；下一步是 M1＝原型驗證（六角戰棋＋1415 單劇本可玩，WP1–WP4＋WP5 核心） |

實測（Windows PowerShell 5.1 ＋ Node v24，在本資料夾執行）：

| 指令 | 實測結果 |
|---|---|
| `npm.cmd test` | **7 passed, 0 failed**（快組 < 10 s；`formulas`／`battle`／`determinism` 三組到 M1 才有內容，現為 SKIP） |
| `npm.cmd run spec` | **ALL 79 checks passed**（規格一貫性：章節、指令、公式變數定義、追溯表與驗收 ID 對應等） |
| `npm.cmd run selftest` | **3/3**（破壞性自我測試：故意刪掉公式定義、清空驗收欄、把非港口塞進海區清單，檢查器都必須變紅） |
| `npm.cmd run big5` | **0 處非繁體字**（Big5 全集掃描 54 個文件） |

## 規格快照（全部為資料檔實測值）

| 項目 | 數量 | 來源 |
|---|---|---|
| 人物 | **257**（史實 191／虛構 66，五軸能力＋特技＋人際＋生卒＋肖像參數） | `data/characters.json` |
| 據點節點 | **91**（港口 27；相鄰圖已對稱化，度 ≤ 6，含海路全連通） | `data/settlements.json` |
| 勢力 | **13**（可玩 7：英、法、勃艮第、布列塔尼、蘇格蘭、卡斯提爾、弗蘭德斯） | `data/factions.json` |
| 劇本 | **3**：1337／1415／1429（含完整領地歸屬與旗標） | `data/scenarios.json` |
| 事件 | **49**（含貞德三條分岔） | `data/events.json` |
| 指令 | **38**（內政／人事／外交／軍事／計略，各附前置、消耗、效果與執行者能力如何進公式） | `docs/design/08-commands.md` |
| 兵種 | **11**（長弓、弩、下馬重騎、重騎、傭兵團、火門槍手、火砲…） | `data/rules.json` |
| 肖像 | 257 張 **64×64 程式繪製**像素胸像（無圖檔）；兩兩以繪製結果驗證可區分 | `docs/design/12-art-ui.md` §12.1 |

三項核心賣點（詳見 `docs/design/01-overview.md` §1.4）：

1. **補給與圍困是第一公民**——戰爭的節奏由後方決定，可行軍半徑、圍城速度與士氣都掛在 `supply`。
2. **人物是一張會斷的網**——俘虜、贖金、釋放、處斬、勸降、聯姻、繼承、叛離，每個關係都有明確的戰略價格。
3. **正統性是可以用加冕與條約買到的資源**——「打贏了但沒加冕」與「加冕了但打不贏」是兩種真的會發生的失敗。

## 目錄結構

```
docs/
  plan.md            工作計畫（工作包 WP1–WP14 與順序）
  design/00–15.md    企劃書 15 章（00 是指標與全域約定）
  trace.md           追溯表：每項需求 → 章節 → 工作包 → 驗收 ID
  acceptance.md      驗收標準（每條：指令 → 預期結果 → 門檻 → 里程碑）
  changes.md         需求／門檻的變更紀錄與核准狀態
  progress.md        交接文件（進度、待辦、工具用法）
  research/          階段一研究（《三國志》4–10 對照、百年戰爭史實、結論、查證紀錄）
  review/            歷次審查紀錄
data/*.json          六份資料檔（全部由 tools/gen_data.js、tools/gen_chars.js 產生）
tools/               零相依 Node 腳本：產生器、檢查器、肖像渲染與像素量測
tests/run.js         驗收執行器（快組／`--full` 慢組，逐項列出 PASS/FAIL）
```

## 開發指令

本 repo 的根就是 `hundred/`，所以指令**不帶**專案前綴：

```
npm.cmd test              # = node tests/run.js（快組，commit 前必跑）
npm.cmd run test:full     # 加開無頭瀏覽器的畫面測試與 AI 互打（M4 起）
npm.cmd run spec          # = node tools/speccheck.js（規格一致性檢核 79 項）
npm.cmd run selftest      # = node tools/speccheck_selftest.js（檢查器的破壞性自我測試）
npm.cmd run big5          # = node tools/big5check.js（用字：一律繁體中文）
npm.cmd run gen           # = node tools/gen_data.js（重產 data/*.json）
```

在同一個 workspace 的多專案佈局下，這些路徑前面會多一層 `hundred/`（例如 `node hundred/tools/speccheck.js`），
文件裡的指令一律以 workspace 寫法書寫；在本 repo 裡把 `hundred/` 前綴去掉即可。

## 幾條一定要知道的約定

- **公式常數只存在 `data/rules.json`**：章節與程式都不許另外寫死一套數字。
- **每個驗收 ID 都要能被追蹤**：`acceptance.md` 的 ID ↔ `trace.md` 的工作包 ↔ `tools/speccheck.js` 的檢查，三者由 `SC-T04`／`SC-T06`／`SC-C02b` 綁在一起。
- **「原型不做」不能刪條**：在設計章寫明，並在 `trace.md` 標明（例：宗教裁判／異端系統、海戰戰棋）。
- **用字一律繁體中文**（台灣用語），含人名地名的音譯；`tools/big5check.js` 用 Big5 全集比對。
- `_` 開頭的目錄與 `tools/_*.js` 是可重產的驗證輸出／一次性腳本，已在 `.gitignore`。
