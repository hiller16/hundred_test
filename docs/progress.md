# progress.md —《百合與雄獅》交接（階段：企劃完成，等待核准）

更新：2026-12-10（v3）。tag：`hundred-plan-v3`（本檔與整套規格同 commit；版本史見 `changes.md`）。

## 1. 現況一句話

研究、企劃書（15 章）、工作計畫、追溯表、驗收標準、規格檢核與資料檔全部就緒且全綠；**尚未開始實作**（考題要求核准後才動工）。

## 2. 交付文件地圖

| 位置 | 內容 |
|---|---|
| `docs/research/00–04` | 研究方法與確信度規則、《三國志》4–10 逐代研究、百年戰爭史實（時間軸/勢力/據點座標/人物查證表/軍事技術時代表）、設計結論、查證紀錄與未決問題 V1–V6 |
| `docs/design/00–15` | 目錄＋15 章（章節行以 `## N. ` 開頭，speccheck 依賴此格式） |
| `docs/plan.md` | 工作包 WP1–WP16＋依賴圖＋里程碑對應 |
| `docs/trace.md` | 需求 → 規格章節 → WP → 驗收 ID；原型不做的已標明 |
| `docs/acceptance.md` | A/F/B/D/M/U/S/E/L 各組，逐條含指令＋預期＋門檻 |
| `docs/review/round1–3 ＋ final.md` | 三輪自審（round3 專審 plan/trace/acceptance）與完成判定（實測快照在 final §1） |
| `docs/changes.md` | 規格變更紀錄：v1→v2（用字／暫存檔）、v2→v3（使用者 17 項審查逐項落地，含門檻語義說明） |
| `data/*.json` | `characters`(260)、`settlements`(91/145 邊，含 `region` 欄)、`factions`(12)、`scenarios`(3，含 `campaign_targets`)、`events`(49)、`rules`（公式常數單源：`armor_era`/`battle_years`/`sea`/`arms`…） |
| `tools/` | `gen_data.js`＋`gen_chars.js`（**資料的源頭表在這裡**，改資料＝改表再重生）、`speccheck.js`（76 項，ID 用 `SC-` 前綴）、`big5check.js`（繁體驗證：Big5 外 CJK 全檢，取代已刪除的 langcheck）、`charstats.js`、`verify.js`、`fetchwiki.ps1` |
| `tests/run.js` | 快群入口（根 `npm test` 指向它）；formulas/battle/determinism 目前 SKIP、M1 建 |

## 3. 驗證指令（全部本輪跑過）

```
npm test                                  # 6 passed, 0 failed, 3 skipped [fast]
node hundred/tools/speccheck.js           # ALL 76 checks passed
node hundred/tools/big5check.js            # 0 problem chars（docs+data+tools+tests，Big5 外 CJK 全檢）
node hundred/tools/gen_data.js            # 91 據點、145 邊、49 事件
node hundred/tools/gen_chars.js           # 260 人物；hero budget 0/0、4/4；portraits min 2
```

## 4. 自審抓到的主要問題（細節見 docs/review/）

1. **數值單源化**：五軸上限、指令數、規模數字先前各說各話 → `rules.json`＋speccheck M17–M19/A01c 把「文件聲明 = 資料實數」變成會紅的檢查。
2. **檢查器假綠**：speccheck A05 讀錯欄位（`brow` vs `hair2`）→ 全程 NaN、永遠 0 違規。已修並要求檢查器自證非 NaN。**新增檢查時先餵壞資料驗證會紅。**
3. **經濟標尺重校**：稅/糧係數與軍餉最初對不上帳（養兵超過歲入 3 倍）→ §4 重算＋「養兵標尺」；實測值 M1/M5 回填（§13.5 N1–N5）。
4. **史實修正**：Bureau 卒年 1427→1463、La Hire→1443、Xaintrailles→1461、Salisbury 三世/四世拆分（查證表 research 02 §4.2）。
5. **簡體字兩輪清理**：第一輪 langcheck（人工字表）清掉 278 處並歸零、L01 進快群；但 `hundred-plan` 核准檢查用全域字集又揪出漏網字（缽/鄰/攝類罕用音譯字）→ 以 **big5check.js（Big5 外 CJK 全集比對，非列舉錯字表）** 取代 langcheck，源頭表（gen_chars/gen_data）改完重生，現 0 處。教訓：**用完整字集檢查，不用列舉錯字表**。

## 5. 環境與工具注意事項

- **harness 基線**：根 `test` 已從 aether(122 項) 切到 hundred(快群聚合)。切換曾被環境以「pass 數倒退」還原一次（副本在 `.harness/projects/project_02/_attempts/20261210-085518-6p`）；本 commit 後基線以 hundred 重建。`test:aether` 等舊指令都還在。
- **`run_commands` 平行執行**：有依賴的指令要寫進同一條命令用 `;` 串，否則 race（fix→regen→report 教訓）。
- **改資料流程**：編輯 `tools/gen_data.js`／`gen_chars.js` 的源頭表 → `node gen_data.js; node gen_chars.js`（順序：gen_data 先，gen_chars 會讀 settlements 校驗 home）→ `npm test`。gen_chars 內建欄位/年份/rel/肖像預算檢查，違反會 non-zero 退出並拒絕寫檔。
- **改規格**：文件裡的規模數字若有改，必須同步資料檔或讓 M17–M19 紅給你看。

## 6. 實作的第一步（核准後，WP1–WP4 → M1）

1. `src/rng.js`（mulberry32＋種子→單測）與 `src/data.js`（讀 `data/*.json`，把 `tests/run.js` 的 SKIP 項改接真模組）。
2. `tests/formulas.js`：先搬 §4.2/§4.4/§4.7/§5.4/§6.2 各公式的 acceptance F 組案例（每條典型/下限/上限 3 案＋fuzz 無 NaN）。
3. `src/world.js`＋`src/battle.js`：六角 17×12、B-01…B-13 先過（B-10 有 §7.10 手算範例可對帳）。
4. M1 出口條件見 `docs/design/15-milestones.md`（1415 劇本玩到 60 季或條約勝利、同種子重播 30 季逐位相同）。

## 7. 已知問題／待辦（非阻塞）

- §13.5 N1–N5 數值待模擬回填；research 04 §3 V1–V6 待查證（都不影響結構）。
- `brittany` 1415/1429 可指揮者 =3 貼門檻；M3 若領土調整需補人。
- 肖像最小距離恰為 2（`EXETERHB/HENRYGRO`）：M4 若增刪肖像欄位要重跑 A05。
- 交付檔 `dist/index.html` 與 `tools/build.js` 尚未存在（M4 產出）。
