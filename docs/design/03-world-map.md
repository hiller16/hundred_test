## 3. 世界與地圖

### 3.1 地圖範圍

涵蓋 **英格蘭（含威爾士邊區）、蘇格蘭、低地諸國、法蘭西、吉耶納、羅納河穀至馬賽、伊比利半島北部（納瓦拉與巴斯克港口）**。經緯度範圍約 `lon −7.0 ～ +7.0`、`lat 42.4 ～ 57.6`；繪圖時用等距圓柱投影 `x = (lon + 7.0)/14.0 × W`、`y = (57.6 − lat)/15.2 × H`，因此地圖是略為拉長的手繪感（不做球面修正）。不涵蓋：神聖羅馬帝國東部、義大利（以僱兵與銀行家的「域外來源」呈現）、卡斯提爾內地（只到布爾戈斯以南的邊境三港）。

### 3.2 據點清單與數量理由

- **節點總數 91**（權威清單：`data/settlements.json`，由 `tools/gen_data.js` 產生；實測：`node hundred/tools/checkdata.js`）。分組：

| 分組 | 數 | 內容 |
|---|---|---|
| 英格蘭與威爾士邊區 | 16 | London、Winchester、Windsor、Winchester 以南的 Southampton、Plymouth、Bristol、Gloucester、Oxford、Hereford、Chester、Nottingham、Norwich、York、Newcastle、Carlisle、Berwick |
| 蘇格蘭 | 7 | Dunbar、Edinburgh、Stirling、Perth、Aberdeen、Inverness、Glasgow |
| 低地諸國 | 9 | Calais、Guînes、Boulogne、Saint-Omer、Sluis、Bruges、Ghent、Ypres、Lille |
| 皮卡第、法蘭西島與香檳 | 12 | Amiens、Abbeville、Saint-Quentin、Cambrai、Arras、Paris、Saint-Denis、Reims、Soissons、Laon、Troyes、Montereau |
| 諾曼第 | 10 | Harfleur、Arques、Rouen、Évreux、Caen、Bayeux、Saint-Lô、Coutances、Cherbourg、Mont-Saint-Michel |
| 盧瓦爾與中心 | 6 | Orléans、Jargeau、Meung、Chartres、Dreux、Bourges |
| 布列塔尼 | 6 | Nantes、Rennes、Vannes、Saint-Malo、Guingamp、Brest |
| 吉耶納、普瓦圖與盧瓦爾走廊 | 9 | Poitiers、Limoges、Angoulême、Périgueux、La Rochelle、Bordeaux、Agen、Bayonne、Tours／Chinon 之一（見資料檔） |
| 勃艮第與自由伯國 | 5 | Dijon、Salins、Gray、Besançon、Pontarlier |
| 朗格多克、羅納河穀與教廷 | 6 | Nevers、Toulouse、Carcassonne、Avignon、Marseille、Montpellier |
| 伊比利邊境 | 5 | San Sebastián、Burgos、Vitoria、Pampelune、Saint-Jean-Pied-de-Port |

- **為什麼是 91**：（a）要能容納研究 02 §2.2 的所有歸屬變化，需要**省級顆粒度**（每省 2–4 個節點），否則「諾曼第被切一半」這種史實態勢無法呈現；（b）低於 ~60 個時，補給線與相鄰關係失去意義（從 Paris 到 Bordeaux 只需 3 跳，圍棋感消失）；（c）高於 ~100 時，§4 的每城內政與 §9 的 AI 目標掃描成本上升但決策密度下降（研究 01 §3.1 的「都市太多」教訓）。91 是「每國平均 4–20 個節點、最長內陸路線 14 跳」的折衷。
- 型別（`kind`）實測：`capital` 20、`city` 28、`port` 19、`castle` 11、`town` 8、`fort` 4、`abbey` 1（合計 91）；型別決定基礎值與可建設施（§4.6）。
- **無向邊 145 條**、對稱性 0 違反；**最長內陸跳數 14**（Sluis → Burgos）；加上海路後全圖連通（91/91）。以上皆為 `node hundred/tools/checkdata.js` 的實測輸出。


### 3.3 相鄰關係

- 以**無向圖**定義（`neighbors` 欄）；對稱性由 `speccheck` 驗證（A 列 B 則 B 必列 A）。
- 節點度（degree）實測 **1–6**，上限 6；度 6 的樞紐為 Arras、Paris、Reims、Orléans、Nantes，繪圖時用粗邊。度 1 的三個「死路」節點是 Cherbourg（科唐坦尖端）、Brest（布列塔尼最西端）、Pontarlier（侏羅山道）——地形上本來就是斷頭路，保留度 1 以重現「被關在半島裡」的史實困境（1418 年後科唐坦的英軍、1342 年的布雷斯特之圍）。
- **邊長 `dist(A,B)`**：由座標算 `euclid(A,B)` 後歸一化，規則：
  - `road`：1 跳 = 1 單位；
  - `forest/hill`：1 跳 = 1.4 單位（行軍與補給都要乘）；
  - `marsh/river-cross`：1 跳 = 1.8 單位，且騎兵額外 ×1.3。
- **海路**：兩個 `port` 之間若有航線（§3.6），視為 1 跳＝0.5 單位的「海路邊」，但只有 `INT-SHP` 提供運載力時可用。
- **不可通行邊**：英吉利海峽與比斯開灣不是「邊」，只能透過航線；這讓加萊／哈弗勒爾／波爾多的港口價值成為結構性事實（研究 02 §1）。

### 3.4 地形（用於大地圖的行軍與補給；戰場地形另見 §7.4）

| 地形 | 覆蓋 | 行軍成本 | 補給懲罰 | 該地形上的據點（例） |
|---|---|---|---|---|
| `plain` | 諾曼第、皮卡第、法蘭西島、威塞克斯 | 1.0 | 0 | Rouen、Paris、Crécy 一帶 |
| `hill` | 威爾士邊區、阿爾金納、Massif Central 邊緣 | 1.4 | −5% | Chester、Limoges、Gray |
| `forest` | 布列塔尼內陸、阿登、舍維尼 | 1.4 | −10% | Saint-Lô（叢林側）、Guingamp |
| `marsh` | 沼澤與河口（索姆河口、卡馬格） | 1.8 | −15% | Sluis、Mont-Saint-Michel |
| `river` | 盧瓦爾、塞納、加龍恩、索姆渡口 | +0.8（渡河） | 0 | Orléans、Tours、Bordeaux、Poitiers、Saintes/Taillebourg |
| `coast` | 所有 `port` 所在格 | 1.0 | 海路可用 | Calais、Bordeaux、Southampton |

- 一個據點只有一個**主地形**（`terrain`），但邊（edge）另有 `edge_terrain`（例如 Amiens–Saint-Quentin 為 `plain`，而 Saint-Lô–Caen 之間為 `bocage/forest`，這正是 1418–1450 諾曼第叢林游擊的地形，研究 02 §5.2）。

### 3.5 城市／據點屬性

權威欄位在 `data/settlements.json`；語意如下（公式見 §4）：

| 欄 | 範圍 | 含義 | 用在哪些公式 |
|---|---|---|---|
| `pop` | 500–30000（戶） | 人口（戶）；戰火會降低，恢復需數年 | `yield_coin`、`pop_growth`、`levy_pool`、`arms_prod` |
| `dev_a` | 0–100 | 農業開發 | `yield_grain`、`pop_growth` |
| `dev_c` | 0–100 | 商業開發 | `yield_coin`、`market_value`、`trade` |
| `order` | 0–100 | 治安／秩序 | `yield_coin/grain` 折損、`unrest`、登用成功率 |
| `fort` | 0–5 | 設防等級（含城防，不再分設防與城防） | `def_factor`、`siege_*`、`assault_*` |
| `dur` | 0–100 | 牆體完好度（受砲擊／攻城損害，可修） | `def_factor`、`breach_*` |
| `harbor` | 0/1 | 是否港口 | 航線、`INT-SHP`、 blockade |
| `terrain` | 見 §3.4 | 主地形 | 行軍、戰場地形權重 |
| `tags` | 集合 | `university`、`banking`、`wool`、`wine`、`salt`、`iron`、`horse`、`shrine`、`parliament_seat`、`coronation`、`papal`、`maritime` | 設施可用性、貿易值、事件觸發 |
| `governor` | officer id／null | 任命者 | 內政執行者公式（§4.8） |
| `garrison` | army id／null | 駐軍 | 圍城、控制判定 |
| `unrest` | 0–100 | 叛亂壓力 | 見 §4.10 |

`def_factor = 1 + 0.15 × fort + 0.10 × (dur/100)`（`fort 0/dur 0` → 1.00，`fort 5/dur 100` → **1.85**，故上限 1.85；§7.6 攻城用同一個式子，確保一致）。

### 3.6 海路與渡海規則

航線表（`sea.routes`，共 8 條；成本單位＝金/百人/季）：

| # | 航線（`from` ⇄ `to`，括號內為 `settlements.json` 的 id） | zone | 基礎成本 | 說明 |
|---|---|---|---|---|
| R1 | Southampton ⇄ Calais（`SOUTHAMPTON` ⇄ `CALAIS`） | `channel` | 1 | 最短路線；1347 後加萊為英方門戶 |
| R2 | Norfolk ⇄ Sluis（`NORFOLK` ⇄ `SLUIS`） | `north_sea` | 1 | 羊毛東路（NORFOLK 只在 `north_sea` 港清單，zone 從資料檔） |
| R3 | Newcastle ⇄ Bruges（`NEWCASTLE` ⇄ `BRUGES`） | `north_sea` | 2 | 羊毛與煤炭（北海航線） |
| R4 | Harfleur ⇄ Southampton（`HARFLEUR` ⇄ `SOUTHAMPTON`） | `channel` | 2 | 1415 登陸路線 |
| R5 | Bristol ⇄ Bordeaux（`BRISTOL` ⇄ `BORDEAUX`） | `biscay` | 2 | 酒與糧 |
| R6 | Saint-Malo ⇄ La Rochelle（`SAINTMALO` ⇄ `LA ROCHELLE`） | `biscay` | 2 | 私掠與布列塔尼 corsair |
| R7 | La Rochelle ⇄ Bordeaux（`LA ROCHELLE` ⇄ `BORDEAUX`） | `biscay` | 1 | 沿岸 |
| R8 | Bayonne ⇄ San Sebastián（`BAYONNE` ⇄ `SANTSEBASTIAN`） | `biscay` | 1 | 比斯開灣南岸 |

（本表與 `rules.json` 的 `sea.routes` **一一對應**，權威值在資料檔；`speccheck` 檢查兩邊一致。）

- **渡海條件**：起訖皆為 `port`；出發地由己方或盟友控制；`shipping ≥ 需求`（`shipping = Σ ship_cap(己方港口船塢)`，§4.6）。
- **海權值**（值域覆蓋全區間，`rules.json.sea.control_base/control_per_ship = 0.5/0.5`）：
  `sea_control(zone) = clamp(0.5 + 0.5 × (own_ships − foe_ships)/max(4, own_ships + foe_ships), 0, 1)`；zone ∈ {`channel`、`north_sea`、`biscay`}，各區的港口成員清單在 `rules.json` 的 `sea.zones`（一個港可屬多區）。
- `own_ships = Σ ship_cap`（ship_cap 每 1 點算一艘）：該 zone 內己方（含盟友）港口之船塢容量總和；`foe_ships = 同一定義`，改以該區與之交戰的敵對勢力中艦隊最強者計（兩個變數的唯一定義處）。
- **封鎖**：門檻 `blockade_threshold = 0.35`（`rules.json.sea.blockade_threshold`）。`sea_control < blockade_threshold` 時，跨該區的航線每季 `blockade_chance = round(120 × (blockade_threshold − sea_control))`%（0–42%）檢定失敗：運輸損失 30% 兵力與全部重裝備；將領 15% 被俘 → 進入 §5.5 流程。25 對 0 艘船時 `sea_control = 1`、0 對 25 時 `= 0`，門檻可實際觸發。
- 不做海戰戰棋（`trace` 標「原型不做」，只以海權值與封鎖檢定呈現）；史實對照：Sluys 1340 英制海峽、La Rochelle 1372 卡斯提爾奪海權（研究 02 §1，高）。

### 3.7 補給線（本作的空間核心）

對每支軍隊 `A`（位於節點 `n`，隸屬勢力 `f`）：

```
path(A)  = 以 dist(含地形成本) 加權的最短路徑，從 n 回到最近的 supply_base
supply_base = 己方或盟友擁有 grain > 0 的據點（經海路連接之港口也算）
d(A)     = 該路徑的長度（含地形成本，海路段 ×0.5）
len_limit = 6 + 2 × (驛站 level)                     # 上限 10
supply(A) = clamp(round(100 − 9 × max(0, d(A) − len_limit) − 12 × encircled), 5, 100)
```

- `encircled = 1` 若所有離開 `n` 的邊都被敵方控制（包圍）→ 補給幾乎歸零，只能突圍或決戰。
- **補給線在大地圖上直接畫出**（虛線，顏色依 `supply` 分級）；點擊軍隊可見 `d(A)` 與剩餘糧。
- `supply` 的下游用途（每處都是公式，不是 flavor）：
  - 行軍：`supply < 40` 時每季額外流失 `round(0.05 × (40 − supply))`% 兵力。
  - 圍城：`siege_timer += 1` 需 `supply ≥ 60`，否則圍城停滯（研究 01 §3.3 的 du Guesclin 打法）。
  - 士氣上限：`morale_max_bonus = (supply − 50)/10`（−4.5 ～ +5）。
  - 征募：`levy` 在 `supply < 50` 的地區每季 `order −3`（就地徵糧的代價）。

### 3.8 據點控制與「省」的抽象

- **控制判定**：勢力 `f` 控制節點 `s` ⟺ `f` 為 `s.owner` 且（無敵軍包圍 或 `garrison` 抵擋成功）。
- **圍困狀態**：敵軍環繞（全部出口被控）時 `s` 進入 `invested`，每季依 `supply` 與 `dur` 結算（§7.7）。
- 不實作「省／行政區」層級（91 節點直接是行政單位）；省級名稱只在繪圖與事件文字中使用（例如「諾曼第」「吉耶納」），供 §10 劇本與事件引用。理由：多一層行政會把 §4 的指令翻倍，違反研究 01 §3.1 的教訓。

### 3.9 地圖的繪製與可讀性要求（連到 §12）

- 地圖以程式繪製：海岸線由控制點多邊形生成、地形區塊由節點 Voronoi 塗色（§12.1）。
- 必顯示圖層（可在 §12.3 開關）：① 節點與勢力色；② 相鄰邊（灰）；③ 補給線（虛線）；④ 軍隊（將領肖像縮圖＋兵力條）；⑤ 警報（叛亂、圍困、無補給）。
- **驗收對應**：`acceptance` U 組要求「補給線在開啟圖層後，於 1 次點擊內可見其數值」；B 組要求「同一場戰役的地形與高低差可用 §7.4 的表還原」。
