## 14. 技術架構

### 14.1 原則

1. **零依賴交付**：`dist/index.html` 不含任何第三方引擎／函式庫／CDN，**零網路請求**，`file://` 直接可玩（考題 §2）。
2. **開發期可用工具**：Node（測試、打包、`speccheck`）、無頭瀏覽器（CDP）僅用於開發，不進交付檔。
3. **資料驅動**：所有史實與數值都在 `data/*.json`；程式碼內不寫死人物或城市（只有規則常數表）。
4. **純函式規則層**：所有公式是 `(state, action) → (state', events, log)` 的純函式，便於重播與測試。

### 14.2 模組劃分

```text
src/
  rng.js         mulberry32 + 字串種子 → uint32；所有隨機只經此模組
  data.js        載入／校驗 data/*.json（欄位白名單、id 解析）
  world.js       據點圖、地形、相鄰、最短路徑（Dijkstra，dist 含地形成本）
  econ.js        §4 全部公式（yield/upkeep/arms/levy/trade/unrest）
  officer.js     §5 五軸、忠誠、關係、俘虜、繼承、老化
  diplo.js       §6 狀態機、提案、教廷、threat/反霸權
  scheme.js      §6.5 計略
  army.js        軍隊物件、編成、補計線介面（呼叫 world）
  battle.js      §7 六角棋盤、單位、射擊／肉搏／士氣／追擊
  siege.js       §7.6 圍城狀態機
  ai.js          §9 戰略評分＋戰術評分
  events.js      §10.5 事件引擎（觸發、選項、效果）
  cmd.js         §8 38 個指令的統一入口（前置檢查→執行→日誌）
  turn.js        §2 季度流程與年度結算
  ui.js          畫面管理（S1–S9）、事件總線、提示
  draw.js        大地圖繪製（Voronoi＋海岸線＋圖層）
  portrait.js    §12.1 肖像產生器
  save.js        §14.4 snapshot（de)serialize
  main.js        開機、主迴圈（requestAnimationFrame 只畫 UI；邏輯由 turn 驅動）
```

模組間只能用 `state` 與明確的函式介面溝通；**不允許模組私自呼叫 `Math.random()`**（`speccheck` 之外的 lint 由 `tools/check.js` 檢查）。

### 14.3 資料格式

| 檔 | 內容 | 大小預估 |
|---|---|---|
| `characters.json` | 260 位（§11.2 欄位） | ~260 KB |
| `settlements.json` | 91 據點（座標、kind、terrain、tags、base 值、neighbors） | ~42 KB |
| `factions.json` | 11 勢力（色、紋章參數、人格權重、可玩性、勝負條件 id） | ~4 KB |
| `scenarios.json` | 3 劇本（領地表、初始軍隊、旗標、`T_limit`） | ~14 KB |
| `events.json` | 49 事件（§10.4 欄位） | ~26 KB |
| `rules.json` | 規則常數表（§4–§7 的係數、兵種表、地形表） | ~12 KB |

- **`rules.json` 是公式常數的唯一來源**：測試直接讀它比對，避免「文件一個數、程式另一個數」。
- 交付時 `tools/build.js` 把 `data/*.json` 與 `src/*.js` 內嵌進單一 HTML（`<script type="application/json">` ＋ 拼接的 IIFE），因此 `file://` 不需要 `fetch`（規避瀏覽器對 `file://` 的 fetch 限制）。

### 14.4 確定性（考題明列）

1. **種子**：開局輸入或由 `Date.now()` 產生，存於 `state.seed`；`rng` 為 mulberry32，狀態為一個 uint32 計數器。
2. **隨機只從佇列取**：所有 `rng.next()` 呼叫都記錄在 `state.rng_log`（回合、用途、值），因此可 diff 兩局。
3. **迭代順序固定**：所有遍歷（勢力、據點、軍隊、單位）都依 **id 字典序**，不得使用物件屬性的插入順序或 `Set` 的未經排序迭代。
4. **整數優先**：結算用整數（`floor/round`）；浮點只在座標與插值（繪圖）使用，且不影響邏輯分支（若必須比較，先 `round`）。
5. **AI 同樣確定**：AI 決策不用時間函數、不依瀏覽器狀態；`intel` 噪音來自同一個 `rng`。
6. **驗收方式**（`acceptance` D 組）：同一種子＋同一「指令腳本」（`tests/scripts/1415-30turns.json`，含 30 季的指令序列）跑兩次，比較 `state` 的規范化 JSON 雜湊與 `rng_log` 逐行相等。

### 14.5 存檔與讀檔

- **格式**：單一 JSON（`{version, seed, turn, state, log_tail}`）；`version` 不符時拒絕載入並提示（不做向後相容的魔術）。
- **存什麼**：全部 `state`（據點歸屬與屬性、軍隊、人物、外交、旗標、事件已觸發集合、`rng` 狀態）；**不存**派生值（`def_factor`、`supply` 等由公式重算）。
- **怎麼存**：`localStorage`，**鍵一律加專案前綴 `hundredlys.save.*`**（避免與同來源其他遊戲相衝）。`file://` 下 localStorage 與剪貼簿的可用性列入 M4 實測（`file://` 的 origin 在部分瀏覽器被視為不透明來源，可能禁用 storage 或 `navigator.clipboard`）：任一不可用 → 自動退回「顯示文字框讓玩家手動複製／貼上 JSON」的路徑，功能不損耗＋「匯出／匯入」純文字（複製到剪貼簿，不依賴下載 API）。存檔大小目標 ≤ 400 KB。
- **讀檔後的確定性**：讀檔→再跑 N 季應與未中斷的對局逐位相同（`acceptance` D 組有一條專門驗這個）。

### 14.6 效能預算

| 項目 | 預算 | 實作手段 |
|---|---|---|
| 開機到可玩 | ≤ 1.5 s | 資料 JSON 內嵌、延遲繪製地圖背景（一次性離屏畫布） |
| 一季結算（全圖 AI） | ≤ 1.5 s | 戰略 AI 只掃與我方相關據點＋快取 `threat`；Dijkstra 結果快取（圖靜態） |
| 戰場一回合 | ≤ 120 ms | 單位數 ≤ 32、六角鄰居預計算 |
| 記憶體 | ≤ 120 MB | 單張離屏地圖＋無逐幀配置（肖像緩存 260 張 64×64） |
| 交付體積 | ≤ 1.2 MB raw／gzip ≤ 320 KB | `tools/build.js`（無 minifier 依賴，只做空白注釋剔除） |

### 14.7 測試架構

| 群組 | 執行 | 位置 | 說明 |
|---|---|---|---|
| 規格檢核 | `npm test`（快） | `tools/speccheck.js` | 章節、指令覆蓋、人物欄位、公式掛勾、相鄰對稱 |
| 公式單測 | `npm test` | `tests/formulas.js` | §4–§7 每條公式（F 組） |
| 戰鬥 | `npm test` | `tests/battle.js` | B-01…B-13（§13.3 C） |
| 資料完整性 | `npm test` | `tests/data.js` | A 組（260 位、生卒年、肖像可區分） |
| 確定性 | `npm test` | `tests/determinism.js` | 同種子重播（D 組） |
| AI 模擬 | `npm run test:full`（慢） | `tools/sim.js`＋`tests/ai.js` | M 組，8 種子 × 120 季 |
| 介面與劇本 | `npm run test:full` | `tests/browser.js` | U／S 組，無頭瀏覽器進出 9 畫面、玩到指定季數 |

`test`（快）必須在 30 秒內結束；開瀏覽器的都放 `test:full`（考題與工作規則要求）。


### 14.8 存檔規格（v4 補齊）

**畫面與入口**：新增 **S10 存檔／讀檔畫面**（§12.2 畫面清單）；遊戲中入口有三：頂欄圖示、選單（`Esc`）→「存檔／讀檔」、快捷鍵 `F5` 存／`F7` 讀。

**存檔結構（頂層 10 個欄位）**：頂層 `save` 含 `version`／`seed`／`campaign`／`faction`／`turn`／`rules_hash`／`state`／`rng_state`／`log_tail`／`saved_at` 十欄；`turn` 的 `n` ＝該年第幾季（1–4）。下面是結構草圖（`=` 左邊是物件名，不是公式）：

```
save = { version, seed, campaign, faction, turn, rules_hash, state, rng_state, log_tail, saved_at }
turn = { year, season, n }
```

`state` 內含 11 個次結構：`settlements`、`armies`、`officers`、`relations`、`diplomacy`（每對勢力一筆）、`church`（`church_policy`／`church_rel`／`papal_loyalty`）、`economy`、`sea`、`events`（已觸發集合與旗標）、`ai_memory`、`ui_prefs`。**不存派生值**（`def_factor`、`supply` 等由公式重算），讀檔後重算並與存檔的 `rules_hash` 比對。

| 面向 | 規則 |
|---|---|
| 自動存檔時機 | 每季開始時、進入戰場前、事件解決後（各寫入 `auto` 槽，覆寫前不彈窗） |
| 手動槽 | 3 個（`slot1..3`）＋ `auto`；顯示摘要：年季／勢力／據點數／金 |
| 覆蓋確認 | 手動槽已有存檔 → 顯示「覆蓋既有存檔？（1415 秋・英格蘭・21 城）」，需確認；`auto` 不確認 |
| 戰場中能否存檔 | **可以**（存棋盤、單位、行動佇列、回合數、天候與 rng 狀態）；但戰場中**不寫 auto**（避免每回合寫檔），戰鬥結束才更新 |
| 匯出／匯入 | 匯出＝把 JSON 填入文字框供複製（並嘗試寫剪貼簿）；匯入＝貼上後解析，**先驗證再替換** |
| 壞檔處理 | JSON 解析失敗或頂層欄缺 → 顯示錯誤訊息（含行號／缺欄名），**不改變目前局面**（雜湊不變） |
| 版本不符 | `version` 或 `rules_hash` 不符 → 提示「存檔版本不符（vX ≠ vY），無法載入」，保留原局面不覆蓋 |
| `localStorage` 鍵 | `hundredlys` = 本專案在 `localStorage` 的唯一鍵前綴（與 §14.5 同一套）：自動槽鍵名 = `hundredlys.save.auto`，手動槽 = `hundredlys.save.slot1`／`hundredlys.save.slot2`／`hundredlys.save.slot3`，版本戳 = `hundredlys.version`；遊戲內不寫其他前綴 |
| `file://` 實測 | 需實測（驗收 D12）：`localStorage` 在 `file://` 是否可用（Chromium 可用；若被封則降為記憶體槽並在存檔畫面顯示警告）；瀏覽器剪貼簿在非安全內容可能不可用 → **一律顯示可全選複製的文字框讓玩家手動複製／貼上**，剪貼簿失敗不影響遊戲 |
| 容量目標 | 1415 劇本第 120 季的存檔 ≤ **400 KB**（未壓縮 JSON，`log_tail` ≤ 200 行）；驗收 D10 |
