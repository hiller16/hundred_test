# 自審第二輪：資料落地、檢查器自查與互證

日期：2026-12-10。方法：把權威資料（`data/*.json`）生成齣來後，讓 speccheck（68 項）＋ run.js 快群全數運轉，逐條紅燈追根；另對檢查器本身做抽樣反證（故意餵壞值看它會不會假綠）。

## A. 檢查器自身的假綠（這一輪最重要的發現）

1. **speccheck A05 的欄位名錯誤**：函數讀 `p.brow`，資料欄是 `port.hair2` → 33,670 對距離全部算成 `NaN`，`d < 2` 恆 false，於是一直報「0 對違規」——**假綠**；同場 `minD` 停在 `Infinity`、`minPair` 空字串，是暴露它的跡象。
   → 修正欄位名，並把通過條件改成 `viol === 0 && Number.isFinite(minD)`（檢查器也要自證非 NaN）。實測：最小距離 2（`EXETERHB`/`HENRYGRO`）、違規 0 對。
2. **教訓（寫進 progress 給 M1）**：新增檢查時，先用「故意破壞一筆資料」驗證它會紅，再信它的綠。

## B. 文件 ↔ 資料漂移（新增 M17–M19 防 regress）

3. 人物總數：文件先前寫 228，權威資料 **260**（史實 202／虛構 58）；據點研究稿寫 84，實測 **91**（145 條無向邊）；事件「≥40」→ 定稿 **48**。
   → 文件全部改實數；speccheck 新增 **M17/M18/M19**：文件中 `**總數 N 位**`、`**節點總數 N**`、`事件清單（N 條` 必須等於資料檔實數。
4. 每劇本登場人數：§10.0 草稿 52/95/118 vs `gen_chars` 實測 **59/109/118** → 更新 §10.0、§11.1，並加 **A01c**（文件表格 = 資料實算）與 A01b（實算輸齣）。
5. `appear ≥ birth+15`：文件、生成器（offset 14）兩套 → 統一為 `rules.json.cast_bounds.appear_offset = 15`，生成器與 speccheck 都讀同一檔。

## C. 資料品質（逐項過 A 群 19 項）

6. 五軸預算：全 ≥75 者原本 6 位、超齣「≤4」設計意圖 → 下修其中 2 位次要人物的單項（不動 deeds），預算收斂為 4（HENRY5 是唯一 ≥80 邊緣者，實際全 ≥80 為 0）。最高總和：HENRY5 428、BEDFORD 420、PHILIPGOOD 416（都在 430/435 上限內）。
7. 虛構單軸上限 88：實測最高 84 → 通過；上限保留為硬規則（A04d），M5 平衡時也不准虛構者壓過名將區間。
8. 每可玩勢力每劇本 ≥3 位可指揮者：`brittany` 在 1415/1429 = 3，**貼著門檻** → 保留門檻不放寬（寫進 acceptance 備註），若 M1 之後劇本調整需同步補人。
9. `rel` 懸空、`home`/`faction` 不存在、traits/role 白名單：本輪修掉 `WALSTON?`（筆誤）、`FIC_MACDUM`（少一個 F）、`FIC_MARGuerite`（大小寫混入）、`pike_militia_fighter`（未定義特技）→ 全綠（A06a–A06e）。
10. 肖像生成服從「距離 ≥2」約束（`gen_chars` 的 `trySeparate` 自動推擠），最小對 `EXETERHB/HENRYGRO` 恰為 2，符合門檻但未留餘裕 → 記進 §13.5 之外的備註：M4 若調整欄位數需重跑本檢查。

## D. 用字（langcheck）

11. 全專案混入 **278 處簡體字**（計/線/戰/贖/爾/茲/錢/諾/烏/奧/呂/並/漢…），集中在人物譯名與 deeds。`langcheck.js` 原本只掃 `docs/` → 擴充字表並把掃描範圍改為 `docs/ + data/*.json + tools/*.js`（排除 langcheck 自身——它的 MAP 鍵本來就是簡體）。`--fix` 一輪歸零；run.js 新增 **L01** 於快群常跑。
12. `E-1341-succession` 選項「布盧瓦兩立；旁觀者」→「布盧瓦對立；旁觀者」（`gen_data.js` 源頭改，regen 後 `events.json` 乾淨）。
13. 語境抽查「后／里／于／台」：僅 1 處「前后」需改「前後」（gen_chars 註解），其餘為正體通用字（王后、鄰里、里程碑、譯名「伯里」），不擴改——避免把 langcheck 變成誤報製造機。

## E. 環境與工具行為（記錄以免重複踩）

14. **驗收基線切換**：根 `npm test` 從 aether（122 項）切到 hundred（快群 6 條聚合）時，harness 以 pass 總數比較，把一批檔案還原到 aether 時代基線（副本在 `.harness/projects/project_02/_attempts/20261210-085518-6p`）。處置：重新套用修改、把規格全套 commit，之後基線以 commit 重建。
15. **`run_commands` 的多個 command 是平行執行**：把 `fix → regen → report` 放成 4 條命令會 race（report 讀到 fix 之前的檔案）。依賴順序的指令串要寫進**同一條**命令用 `;` 連接。

## F. 史實抽核（1400s 世代，配合劇本三）

16. Bureau 兄弟（Jean c.1390–1463／Gaspard –1469）、Talbot（c.1387–1453-07-17）、Fastolf（1380–1459）、La Hire（1390–1443）、Xaintrailles（c.1390–1461）、Gilles de Rais（c.1405–1440）、Bedford（1389–1435）、Gloucester（1390–1447）：與 02 §4.2 查證條目一致；「1436 火砲改革 → 1449–53 攻城節奏 → 1453 Castillon」在資料時間軸上全部可達。
17. 1429 劇本時間線自洽性：奧爾良解圍（1429-05）→ 帕提（1429-06）→ 蘭斯加冕（1429-07）→ 貢比涅被俘（1430-05）→ 火刑（1431-05）→ 阿拉斯（1435-09），事件鏈 `E-1428-orleans → E-1429-joan-arrive → E-1429-reims → E-1430-capture → E-1431-martyrdom → E-1435-arras` 的年份與觸發順序一致。
18. 低確信者維持標注而非硬寫：Montferrat 援法（1438）標「自身知識（低）→ 虛構化處理」，francs-archers 編制（1439）照事件解鎖兵種、不宣稱編制細節（研究 04 §3 未決 V2/V3）。

## 本輪更新了哪些文件

`docs/design/00-index.md`、`10-scenarios.md`、`11-cast.md`、`docs/plan.md`、`data/*`（regen）、`tools/langcheck.js`（字表＋範圍）、`tools/gen_chars.js`、`tools/gen_data.js`（簡體歸零與譯名修正）、`tools/speccheck.js`（A05 修正、M17–M19）、`tests/run.js`（L01 範圍）。