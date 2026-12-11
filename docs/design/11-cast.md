## 11. 人物資料

### 11.1 規模與檔案

- **總數 257 位**（`data/characters.json`，由 `tools/gen_chars.js` 從權威表產生），跨三個劇本計算；單一劇本開局同時「在世且已登場」（登場規則見 §11.1，數值由 `data/characters.json` 的 `on_stage` 欄記錄）**1337：59 位／1415：109 位／1429：118 位**（實測：`node hundred/tools/charstats.js`）。
- 分配：**史實 191 ＋ 虛構 66**（74.3%／25.7%）。v4 審查後，7 位查無出處者改列虛構、1 位重複（Boucicaut）整併；v5 再把佔位符 `HARRINGC`（「哈里奇伯爵？」，查無生卒相符的史實人物）改標虛構，正式名字定為「哈里奇的托馬斯／Thomas of Harwich, privateer captain of the Calais fleet」。
- 時代分布（資料檔 `era` 欄；A＝1337–1380、B＝1380–1413、C＝1413–1435、D＝1435–1453、F＝虛構）：A 85、B 54、C 54、D 4、F 60。
- 每個可玩勢力在每個劇本的**可指揮人物**（`level ≥ 2`，含君主本人）實測（同上工具，逐勢力列出）：1337 最少＝勃艮第 3；1415 最少＝布列塔尼／弗蘭德斯 3；1429 最少＝布列塔尼 3。門檻設 **≥ 3**（`acceptance` A07）：至少要能同時編成 2 支野戰軍＋1 支守備隊。最大＝英格蘭 36（1415），對應手上有最長的官僚與將領名單。
- 每劇本人數的理由：1337 需要克雷西世代（老一輩法軍貴族＋愛德華系），1415 需要阿金庫爾世代＋雙王政的官僚，1429 需要貞德世代＋Bureau 砲兵世代。單一劇本 59–118 位落在「玩家一世記憶得來」的範圍內（研究 01 §3.5 對 10 代「250 年全人物」的反面評價），同時保證每個勢力有 3–36 位可用將領（不會出現「只有 2 個人可以派」）。1337 之所以只有 59 位，是因為該年代的虛構人物多數設定在 1380 年後出生（虛構人物補的是百年戰爭後期的缺口）。

### 11.2 欄位規格（每位人物都有）

| 欄 | 型別 | 說明 | 必填 |
|---|---|---|---|
| `id` | string | 全大寫蛇式，唯一（例 `EDWARD3`、`FIC_FABER_01`） | ✅ |
| `zh` | string | 繁體中文名 | ✅ |
| `en` | string | 原文名（英／法／拉丁轉寫） | ✅ |
| `hist` | bool | `true` 史實、`false` 虛構 | ✅ |
| `faction` | string | 所屬勢力 id（`wild` ＝在野） | ✅ |
| `role` | enum | §5.2 的 8 種職務之一，或 `dynasty`（純王室，不擔職務） | ✅ |
| `birth`／`death` | int | 西元年；`death = 0` 表示在本遊戲時間軸之後仍在世（含虛構人物的 `death_year`） | ✅ |
| `appear` | int | 登場年（≥ `birth + 15`）；0 表示劇本開局即在場 | ✅ |
| `stats` | object | `{lead, might, wit, admin, charm}`，皆 1–100 | ✅ |
| `loyalty`／`ambition` | int | 0–100（君主可省略 `loyalty`，實作以 100 處理） | ✅ |
| `traits` | array | §11.4 的特技 id（1–4 個） | ✅ |
| `rel` | array | `[["kin","JOHN2",3],["rival","ARMAGNAC",2]]`（型別、目標 id、強度 1–3） | ✅ |
| `home` | string | 出身據點 id（決定在野搜索與淪陷時的去向） | ✅ |
| `level` | int | §5.2（0–6） | ✅ |
| `port` | object | §12.1 的 5 個肖像引數（`skin`、`hair`、`beard`、`head`、`cloth`，皆 0–7） | ✅ |
| `deeds` | string | 史實人物的事蹟一句（虛構人物為「定位一句」）；不得為空 | ✅ |
| `notes` | string | 選填：年代不確定、改寫理由 | 選 |

`speccheck.js` 的檢查（257 ≥ 200）：每個必填欄存在且型別正確；`birth < death`（或 `death = 0`）；`1280 ≤ birth ≤ 1445`；`death ≤ 1490`（超出 1453 者一律在 `notes` 說明「活到戰爭之後」，例如路易十一 1483）；`appear = 0` 或 `appear ≥ birth + 15`（例外：卒於出生＋15 之前者，`appear` 夾至卒年，僅供世系與繼承事件使用，如愛德華·德·安古萊姆 1365–1371）；`rel` 的目標 id 存在（人物／機構／勢力各自的命名空間，見 §5.3）；`home` 與 `faction` 必須存在於對應資料檔；`stats` 五欄皆 1–100；五軸總和與「全才人數配額」依 §5.1 的 `cast_bounds`；`traits` 全部來自 §11.4 的清單；`role` 全部來自 §5.2 的清單（含 `dynasty`）。

### 11.3 史實人物的依據與不確定性

- 生卒年與事蹟以研究 02 §4.2 的查證表為準（約 60 位有 Wikipedia intros 直接佐證）；其餘標 `自身知識`，並在 `notes` 寫「c.」或「?”（例：`Archibald Douglas the Grim` 生年 c.1330，確信度中）。
- **刻意改編**（都要在 `notes` 標明）：
  1. 把 14 世紀人物的活躍期壓進 1337–1453 的遊戲窗口（例：把較晚出生的次要人物提前 3–5 年登場）。
  2. 少數早逝者（如愛德華的長子 Edward of Angoulême）保留在資料中但 `appear` 晚、`death` 早，只作為繼承事件的角色。
  3. 虛構人物不參與史實戰役的「事蹟」欄，只寫定位，避免與史實矛盾。
- **史實人物跨劇本分布**（以資料檔 `era` 欄為準）：199 位中 86 位屬 1337–1380（era A）、55 位屬 1380–1413（era B）、54 位屬 1413–1435（era C）、4 位屬 1435–1453（era D）；另有虛構 59 位（era F）。1420–1453 的將才密度最高，與史實一致（最後二十年的雙方前線指揮官名額最多）。

### 11.4 特技（traits）清單（28 個）

特技在實作上是**乘數或加值**，不是獨立系統；每條都標明作用於哪條公式。

| id | 中文名 | 效果（作用位置） |
|---|---|---|
| `longbow_drill` | 長弓演練 | 該將的 `longbow` 射擊 `cas_v ×1.2`（§7.5 A） |
| `dismounted_tactics` | 下馬戰術 | `dismounted_maa` 的 `morale_max +5` |
| `charge_breaker` | 折衝 | 對騎兵的反擊 `×1.25` |
| `siege_master` | 圍城名家 | `siege_power +15%`（§7.6） |
| `artillery_reform` | 火砲改革 | `era_mod +6`（僅 `bombard`，1420 後） |
| `chevauchee` | 騎行劫掠 | `INT-CRV` 的 `loot ×1.25`、`unrest` 懲罰 −2 |
| `defender_of_the_realm` | 國土守護 | 在本國境內作戰 `morale +4` |
| `forager` | 因糧於敵 | 該軍 `supply +8` |
| `iron_lungs` | 硬骨 | `rout_threshold −4` |
| `reckless` | 鹵莽 | 先手 `+2`，但撤退判定閾值 `−0.08`（更晚退） |
| `cautious` | 持重 | 撤退閾值 `+0.06`、攻城計時器 `+1` 效率 |
| `strategist` | 戰略家 | 戰略 AI 的 `Opportun +6`；玩家手動時 `initiative +1` |
| `negotiator` | 談判者 | 所有 `DIP-*` 成功率 `+8`（§6.2） |
| `spymaster` | 間諜長 | `STR-*` 成功率 `+8`、`intel_level +1` |
| `marriage_broker` | 婚媒 | `DIP-MAT` `+10`、聯姻後的 `rel +5` |
| `papal_legate` | 教廷特使 | `DIP-MED` 成功率 `+12`、絕罰風險減半 |
| `fiscal_reformer` | 理財 | 該城 `yield_coin +8%`（§4.2） |
| `good_law` | 良法 | `order +2/季`、`unrest −3` |
| `builder` | 營造 | `INT-BLD/FOR` 成本 −15% |
| `patron_of_trade` | 通商庇護 | `trade(wool) +0.05`（持有羊毛港時） |
| `popular` | 愛民 | 徵兵 `order_loss ×0.75` |
| `ruthless` | 殘酷 | 屠城不額外增加自身 `unrest`；`rel(第三方) −5` |
| `loyal` | 忠悃 | `loyalty` 不可低於 60（除非處斬親屬） |
| `ambitious` | 雄心理 | `PER-RAN` 效果 ×1.2、叛離檢定 `+6` |
| `holy_warrior` | 聖戰者 | 對「不同 obedience」的敵人（教廷大分裂期間的敵軍、半島邊境）`morale +3`；貞德殉道事件（`E-1431-martyrdom`）的觸發條件之一 |
| `noble_network` | 貴族人脈 | `PER-REC` 對同 `level` 對象 `+6`；叛離時帶走的部下 `+1`（§5.4） |
| `poet_clerk` | 文墨 | `scriptorium` 產出 ×1.25、`STR-RUM` 效果範圍 +1 格（§6.5） |
| `court_grace` | 宮廷風度 | `PER-IMP` 的 `loyalty` 效果 ×1.25；`DIP-MAT` `+5`（§8.3） |

**設計原則**：特技只調整既有公式，不新增系統；任何「沒有公式可掛」的想法一律不做（這是研究 01 §3.2 對「特技膨脹」的反對）。

### 11.5 虛構人物的融入方式（43 位）

- 分佈：行政／財政 9、邊境軍官 8、技術（砲、弩、造船、築城）7、傭兵團長 6、教會與外交 5、商人與銀行 4、女性角色 4。
- 每家虛構人物都掛一個史實缺口（研究 02 §4.3）：例如「Bourges 鑄砲坊的砲匠」對應 1436 `E-1436-artillery`；「加萊的羊毛走私者」對應 `trade(wool)`；「根特的織工行首」對應弗蘭德斯公社的勝負條件。
- 虛構人物的能力上限 88、五軸總和 ≤ 260，且**必有一個 `patron` 關係掛到史實家族**，確保「玩家用他時會碰到史實人物」。
- 虛構人物可被史實事件引用為選項結果（例：`E-1436-artillery` 的選項 (a) 任命砲匠 → 該虛構人物成為 `engineer`），但不寫進史實戰役的 `deeds`。

### 11.6 姓名與文字規範

- 介面一律「中文名（原文名）」，例：「愛德華三世（Edward III）」「吉耶納（Guyenne）」。
- 同名人物加順序與頭銜：「查理二世（Charles II of Navarre）」vs「查理五世（Charles V of France）」；虛構人物用職銜＋地名：「砲匠法貝爾（Fabre de Bourges）」。
- 人物 id 不隨語言變動（存檔穩定）。
