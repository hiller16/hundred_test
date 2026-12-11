# progress.md —《百合與雄獅》交接（階段：企劃已核准（v5），待開始實作）

更新：2026-12-11（v5，**使用者已核准**）。核准版 tag：`hundred-plan-v5`（commit `112c157`，規格與本檔同 commit；乾淨副本 `npm run test:full` 7 passed／0 failed）。v4 被退回的 7 項修正紀錄見 `changes.md` 的 v4→v5 節與本檔 §9。

## 1. 現況一句話

研究、企劃書（15 章）、工作計畫、追溯表、驗收標準、規格檢核與資料檔全部就緒且全綠，並已於 2026-12-11 以 tag `hundred-plan-v5` **獲使用者核准**；**尚未開始實作**，下一步照 §6 做 WP1–WP4 → M1。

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
| `data/*.json` | `characters`(257)、`settlements`(91/145 邊，含 `region` 欄；BERWICK 的 `region = scotland`)、`factions`(13 ＋ `curia` 教廷座位與初始 `papal_loyalty`)、`scenarios`(3，含 `campaign_targets`)、`events`(49)、`rules`（公式常數單源：`armor_era`/`battle_years`/`sea`/`arms`/`religion`/`portrait`/`cast_bounds`…） |
| `tools/` | `gen_data.js`＋`gen_chars.js`（**資料的源頭表在這裡**，改資料＝改表再重生）、`speccheck.js`（79 項，ID 用 `SC-` 前綴）、`speccheck_selftest.js`（檢查器自己的破壞性測試 ST-D1…D3）、`big5check.js`（繁體驗證：Big5 外 CJK 全檢，取代已刪除的 langcheck）、`portfit.js`＋`portrait.js`＋`portcheck.js`（A05 像素可區分）、`charstats.js`、`verify.js`、`fetchwiki.ps1` |
| `tests/run.js` | 快群入口（根 `npm test` 指向它）；formulas/battle/determinism 目前 SKIP、M1 建 |

## 3. 驗證指令（全部本輪跑過）

```
npm test                                  # 7 passed, 0 failed [fast]（spec/data/lang/ST 四群全綠）
node hundred/tools/speccheck.js           # ALL 79 checks passed（v4：SC-A15 宗教資料、SC-C02b 驗收欄逐列；v5：SC-G04 海區港口清單）
node hundred/tools/speccheck_selftest.js  # 3 destructive cases caught（ST-D1 刪定義式、ST-D2 清空驗收欄、ST-D3 非港口混入海區清單）
node hundred/tools/big5check.js            # 0 problem chars（docs+data+tools+tests，Big5 外 CJK 全檢）
node hundred/tools/gen_data.js            # 91 據點、145 邊、49 事件、rules/factions（含 curia）
node hundred/tools/gen_chars.js           # 257 人物；hero budget 0/0、4/4；肖像 X=11.13% Y=12.79% silBad=0
node hundred/tools/portcheck.js --sheets   # 肖像總表 11 張 → hundred/_port/（含 X/Y 與最像 5 對）
node hundred/tools/_gap6.js               # 審查逐項自查（0 gaps / 62 checks：v4 的 52 項＋v5 的 10 項 V1a–V7；工具與輸出都不進版控）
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
- 肖像 Y 組最小值 12.79% 貼門檻 12%（`KNOLLES／BURLEYS`）：M4 若增刪肖像欄位或加人物，要重跑 `gen_chars.js`＋A05，很可能需要同步調整 `rules.json.portrait.y_min_same_fac`（改門檻要先問使用者）。
- **M4 美術階段（使用者 2026-12-11 指示；不改規格，只改產生器）**：
  1. **膚色依出身地區**——英法貴族不要出現深棕膚色。現況：`gen_chars.js` 的 `portrait()` 用 `skin = (index*3 + charm) % 6`，只看索引與魅力、不看出身，因此英格蘭 `level ≥ 4` 的 48 人中有 14 位落在 `SKIN[4]`（RGB 160,116,84）與 `SKIN[5]`（128,92,68）＝中／深棕。M4 改成依出身地區取色（英法貴族用 `SKIN[0..2]` 淺色系，深棕保留給地中海／南方出身者，例如卡斯提爾、納瓦拉、教廷與南法人物）。
  2. **服裝顏色依身分與勢力區分**——現況：`portrait.js` 的 `CLOTHCOL` 只依 `cloth` 欄（＝身分／職務：平民、皮甲、鎖甲、闆甲、禮服、長袍、毛皮、王袍），勢力色只出現在肩章底色 `EMBLEM_BG`。M4 要讓同一階級、不同勢力的兩人在服裝色相上一眼可辨（做法例：以 `EMBLEM_BG[faction]` 混合 `CLOTHCOL[cloth]` 取色，身分決定明度／飽和、勢力決定色相）。
  3. 兩項都只動 `tools/gen_chars.js`／`tools/portrait.js`，**驗收 A05 的像素門檻（X ≥ 8%／Y ≥ 12%）不得退步**；改完依序重跑 `node hundred/tools/gen_chars.js` → `node hundred/tools/portcheck.js --sheets`，並重看 11 張勢力總表（Y 組最小值目前 12.79%，貼門檻，改色後很可能需要同步調整 `rules.json.portrait.y_min_same_fac`——改門檻要先問使用者）。

- 交付檔 `dist/index.html` 與 `tools/build.js` 尚未存在（M4 產出）。

## 8. 本輪（v4）肖像總表與最像的 5 對

（v4 把「同劇本同時登場」改採**整個劇本時間窗**後全部重算；本節取代先前那張「實測 X＝Y＝13.87%」的舊記錄。）


- 每勢力一張總表：`node hundred/tools/portcheck.js --sheets` → `hundred/_port/<faction>.png`（11 張，`_*/` 已在 `.gitignore`）；本輪逐張人工檢視過（ silhouette、勢力色背景、徽章可辨識）。
- 口徑與門檻（驗收 A05；門檻唯一來源 `data/rules.json.portrait`；產生器與量測共用 `tools/portfit.js`，`portcheck.js` 已改成直接呼叫它，不再自己算一套而報出比較漂亮的數字）：64×64 縮到 32×32，比「最大色差 > 24 的像素比例」。全部 **32,896** 對最小值 **X = 11.13%（HENRYIV／HENRYVI）≥ 8%**；同勢力且**同一劇本時間窗**（`start_year .. start_year + T_limit/4`＝1337–1397、1415–1445、1429–1453）會同屏的 **3,646** 對最小值 **Y = 12.79%（KNOLLES／BURLEYS @1355）≥ 12%**；四個 silhouette 欄差 < 2 項的同組配對 **0**（v3 的 282 對、含「黑太子 vs 亨利六世只差鬍子」已消失）。繪圖年份＝時間窗內兩人都在世的最早一年，所以 `age ≥ 55` 摻灰、`age ≥ 70` 近白的年齡髮色規則照舊生效。
  - 理由（完整版在 `docs/acceptance.md` A05 節末）：X = 8% ＝ 32×32 圖上至少 82 個像素明顯不同；Y = 12% 給會並排比對的同勢力組，餘裕 0.79 個百分點——門檻貼著實測，刪掉任一 silhouette 欄就會爆紅。
- 最像的 5 對（人工檢視紀錄）：

| # | 最像的配對（像素差） | 會同屏？ | 玩家怎麼分辨 |
|---|---|---|---|
| 1 | HENRYIV 亨利四世 ／ HENRYVI 亨利六世（英）11.13% | 否（1382–1413 vs 1436–1471） | 頭飾（四世簡冠 vs 六世王冠）＋髮色深淺；只在跨劇本「名鑑」才會並排，故受 X 而非 Y 管 |
| 2 | NEVILLEH 約克大主教 ／ FIC_HOY 羊毛商霍伊（英）11.62% | 否（1355–1398 vs 1405–1455） | 大主教冠＋長袍 vs 平民帽＋粗布；此對四個 silhouette 欄同值（分屬不同時代與階級組），差異來自膚色／鬢角／臉型與服裝色 |
| 3 | CAMOISJ 卡莫伊斯勳爵 ／ COBHAMR 科巴姆勳爵（英）11.82% | 否（1389–1426 vs ～1361 卒） | 髮型＋鬍型兩項不同（束髮無鬚 vs 短髮連鬚） |
| 4 | HENRY5 亨利五世 ／ MARYBEAU 博洪的瑪麗（英）12.21% | 否（1401–1422 vs 1383–1394） | 女性長髮覆肩 vs 王冠下短髮，另有臉型與項飾色差 |
| 5 | ARTPHI 阿爾特維爾德 ／ FIC_OTTE 里耳城塞長（弗蘭德斯）12.21% | 否（1355–1382 vs 1403–1448） | 市民長髮無鬚 vs 軍人短髮短鬚；禮服 vs 皮甲 |

- 產生器端規則（§12.1）：同勢力且同劇本時間窗共存者，四個 silhouette 欄（`head`、`hair`、`beard`、`cloth`）至少差 `rules.json.portrait.silhouette_min = 2` 項；`skin`／`hair2`／`face`（膚色、鬢角、臉型）不得作為唯一差異；髮色依時間窗內的年齡反映（`age ≥ 55` 摻灰、`age ≥ 70` 近白）。產生流程：`gen_chars.js` 先跑 silhouette pass，再跑 pixel pass（讀 `portfit.measure()` 的實測值迭代到兩個門檻都過），所以資料檔裡的數值就是被驗的那一版。

## 9. 本輪（v5）逐項核對紀錄：退回 v4 的 7 項

這一節取代先前的 `tools/GAPNOW.txt`（自用缺口清單，已移出版控；`hundred/tools/_*` 本來就在 `.gitignore`）。檢查工具 `tools/_gap6.js` 可隨時重跑，v5 新增的 10 項（V1a–V7）把「上一輪列了卻沒做」的兩項變成會紅的檢查。

| # | 審查意見 | 本輪做法 | 實測／驗證 |
|---|---|---|---|
| 1 | PEMBROKEA 的 deeds 仍寫「1384 卒」 | deeds 改「1348 卒」；並加「deeds 年份 ≤ 卒年」的全資料檢查 | `characters.json`：`death=1348`、deeds 末段「1348 卒」；V1a/V1b PASS（257 位全檢 0 違規） |
| 2 | HARRINGC 名字／生卒／事蹟對同一個人 | 查無生卒相符者（Jean VI d'Harcourt 1342–1388、法方將領）→ 改標虛構並取正式名字「哈里奇的托馬斯／Thomas of Harwich, privateer captain of the Calais fleet」；`notes` 記錄理由 | `historical=false`；V2a/V2b/V2c PASS；人數分配改史實 191／虛構 66（A12、11 章同步） |
| 3 | GUIINES `harbor=0` 仍在 `sea.zones.channel.ports` | 從 channel 清單移除；新增 `SC-G04` 檢查＋`ST-D3` 破壞性自測；acceptance A08 加註 | speccheck **79/79**；selftest **3/3**；V3 PASS（channel 5／north_sea 3／biscay 8，全部 harbor=1） |
| 4 | 04 章 100–102 行同一行重複三次 | 去重（只留 100 行）；加「相鄰重複行」掃描 | V4 PASS（重複行 0）；04 章 189 → 187 行 |
| 5 | GAUNTJOHN 的 `en` 誤為 Gascoigne/Aquitaine | 改「John of Gaunt, Duke of Lancaster」 | V5 PASS；`characters.json` 已重建 |
| 6 | changes.md 第 4 項與 02 章不一致（≥14、fre_comte） | 改為引用 §2.8.3 實值：`≥ 10`、兩區合計 **11**、明寫沒有 `fre_comte` | V6 PASS（紀錄含「合計 11」「門檻取 10」、不含「≥ 14」） |
| 7 | `tools/GAPNOW.txt` 不該進 repo | `git rm` 移除；紀錄改寫在本節（§9）與 changes.md v5 節 | `git status` 顯示 `D hundred/tools/GAPNOW.txt`；V7 PASS |

**流程上的改進（回應「不要只看自己的清單」）**：本輪先逐條把審查原文抄成表格再動手，動完手把其中可機械化的項目（1、3）寫成檢查，另在 v4 節補註「清單自報 0 gaps 但實際有 2 項未做」的事實。v5 之後的自查輸出固定為：`node hundred/tools/_gap6.js` → **0 gaps / 62 checks**。

## 10. GitHub（public repo）

| 項目 | 值 |
|---|---|
| Repo | **https://github.com/hiller16/hundred_test**（public，與 `aether_test`／`orbit_test`／`underwater_test` 同一套做法） |
| Repo 根 | ＝本資料夾 `hundred/`（頂層：`README.md`、`package.json`、`.gitignore`、`docs/`、`data/`、`tools/`、`tests/`）；其他三個專案的資料夾不在裡面 |
| Remote（在 workspace 的 git repo 裡） | `hundredgh` → `https://github.com/hiller16/hundred_test.git`；分支 `hundred-gh` ＝ `git subtree split --prefix=hundred` 的產物，推上去是 `main` |
| 已推的內容 | 7 個提交（只有 `hundred` 相關的歷史），其中頂端提交就是含本節的這一次（推送後遠端 `refs/heads/main` 與本地 `hundred-gh` 同 SHA） |
| 核准 tag | `hundred-plan-v5` 等 tag 只在 workspace 這一側；subtree split 會產生另一組 SHA，所以 tag 不推（要對照時用 commit 訊息或本節） |

之後要更新公開 repo（每次完成一個階段）：

```
git subtree split --prefix=hundred -b hundred-gh   # 分支已存在時先：git branch -D hundred-gh
git push hundredgh hundred-gh:main
```

在推出去的 repo 根（`hundred/`）驗證過它自己跑得動：`npm.cmd test` → 7 passed／0 failed、`npm.cmd run spec` → ALL 79 passed、`npm.cmd run selftest` → 3/3（本專案的指令文件一律寫 workspace 寫法 `node hundred/tools/…`，在該 repo 裡去掉 `hundred/` 前綴即可）。
