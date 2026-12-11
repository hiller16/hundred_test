## 4. 內政與經濟

本章給出**每個數值的公式與上下限**。符號：`clamp(x,lo,hi)`、`round()` 四捨五入取整、`floor()` 無條件舍去。所有公式在內部不得產生負數或 NaN（驗收 F 組）。

### 4.1 據點基礎值與區間

| 欄 | 下限 | 上限 | 開局典型值（劇本給定） | 變動速度 |
|---|---|---|---|---|
| `pop`（戶） | 500 | 30000 | village 800–2000；city 4000–12000；Paris 24000–30000；London 12000–18000 | 每年 ±0～−40%（戰火、瘟疫） |
| `dev_a` | 0 | 100 | 20–70（Flandres 平原 60+，Massif Central 20） | 每次 `INT-AGR` +4～9 |
| `dev_c` | 0 | 100 | 10–85（Bruges/London/Calais/Bordeaux 最高） | 每次 `INT-COM` +4～9 |
| `order` | 0 | 100 | 40–80；新佔領 25–45 | 每季 −2～+6 |
| `fort` | 0 | 5 | village 0–1；city 2；capital 3；Calais/Carcassonne 5 | 每次 `INT-FOR` ＋1 級（成本見 §4.6） |
| `dur` | 0 | 100 | = `60 + 8 × fort` | 攻城損害；每季自然 +2（若未圍困） |
| `unrest` | 0 | 100 | 0–20；新佔領 30–60 | 每季 −3～+8 |

### 4.2 稅收（金）

```
yield_coin(s) = floor( (pop/1000) × 12 × (100 + dev_c)/100 × (tax/10) × (order/100)
                       × (1 + 0.03 × market_lv) × (1 + 0.10 × has_tag(banking)) )
realm_income = Σ yield_coin(s) × (1 + Σ charm_bonus) − upkeep
has_tag(s, t) = 1 若據點 s 的 tags 含 t，否則 0
```

- `tax`：稅率，取值 `6 | 10 | 14 | 18`（薄賦／中等／重稅／苛斂），全國統一（§4.3）。
- `market_lv` 0–3（§4.6 設施）；`banking` tag 僅 Montpellier、Avignon、London、Bruges 有。
- `charm_bonus`：財政長（`role = treasurer`）的 `charm`，`bonus = (charm − 50)/400`（±0.125 以內）。
- **公式算出的是年度值**；每季入帳 `floor(年值/4)`（避免冬季一次進帳造成的現金流失真）。
- 校準範例（輸入取自 `data/settlements.json` 的 1337 劇本，輸出寫進驗收 F01）：
  - Paris（pop 28、`dev_c` 90、tax 10、order 65、market 0、`banking`）：`28×12×1.9×1×0.65×1.10 = 456 金/年`。
  - 中等城（pop 6、`dev_c` 40、order 70、market 1）：`6×12×1.4×0.7×1.03 ≈ 72 金/年`。
  - 村鎮（pop 1.5、`dev_c` 20、order 65）：≈ 14 金/年。
  - → **中等勢力（1 都＋4 城＋5 鎮）年入約 1,100–1,500 金**；法蘭西（1415 前，12 城）約 2,200–2,800；弗蘭德斯靠 `wool`＋`banking` 可達 1,800–2,400。校準目標與實際模擬結果見 §13.1。
- `upkeep`（§4.6 設施維護＋§4.7 軍餉）從 `realm_income` 扣除；不足時進入透支（§2.3）。

### 4.3 議會／等級會議與稅率同意（`INT-TAX`）

稅率**不能隨意提高**：提出改稅時擲 `consent`：

```
consent_chance = 45 + (legitimacy − 50)/2 + (order_avg − 50)/2 + 10 × (tax_target ≤ 10)
                 − 8 × (tax_target − current_tax)/4 − war_weariness/3
order_avg = 領內各城 order 的算術平均；tax_target = 提案的新稅率；current_tax = 現行稅率（皆取 6/10/14/18）
```

- 成功：新稅率生效 8 季（2 年），之後必須重新通過（可連任）。
- 失敗：`order_avg −4`、`war_weariness +5`，且 4 季內不得再提（`rel` 與主要城市 −5）。
- 拒絕兩次且 `war_weariness > 70` → 觸發「請願事件」（§10.2 `E-parliament-petition`，可能產生攝政或重臣去職）。
- 史實對應：英議會撥款（1340s 補助金）、法三級會議與 Étienne Marcel（研究 02 §1，高）。

### 4.4 糧食（秋收）

```
yield_grain(s) = floor( (pop/1000) × 60 × (100 + dev_a)/100 × weather/100 × (order/100) × fertile )
```

- **糧食只在秋季結算一次**（年度值），消耗則按季發生（見下）。`糧` 計的是**可供應軍隊的剩餘糧**：城市人口的口糧已折入係數 60 內，因此不需要另設市民消耗項。
- `weather`：每年冬季擲一次全年值：`85 | 100 | 100 | 115`（歉／常／常／豐），事件可覆寫。
- `fertile`：地形係數 `plain 1.15｜river 1.25｜coast 0.9｜forest 0.8｜hill 0.75｜marsh 0.7`。
- 消耗：`army_upkeep_grain = 0.35 × men / 季`（圍城中 ×1.5；冬季 ×1.5，可疊乘至 2.25）。
- 缺糧：`granary < 需求` 時軍隊 `morale −10`、每季流失 `min(8%, 需求缺口/需求 × 12)%` 兵力；據點 `order −6`、`unrest +8`。
- `granary_cap = 4000 + 1500 × 倉廩 level`（超限的糧在秋收時作費，鼓勵擴張或出兵）。

### 4.5 人口與治安

```
pop_growth（每年冬季） = floor( pop × rate / 100 )
rate = 6 × peace − 12 × (tax ≥ 15) − 4 × (order < 50) − 6 × (unrest ≥ 40) + 2 × (dev_a ≥ 60)
peace = 1 若該據點近 4 季未發生戰鬥或劫掠，否則 0
```
- 上限 30000、下限 500（低于 500 時該據點視為 `ruin`：不可徵兵、`yield_* ×0.5`）。
- 瘟疫（黑死病事件）：`pop ×= 0.65`（1348–1350 分兩季執行，每年 −35%），之後 8 季 `rate = 9`（勞力短缺但人口反彈，對應 1351 法令的社會背景，研究 02 §1）。

```
order_next = clamp(order + garrison_admin − tax_burden − strain − unrest_pressure, 0, 100)
garrison_admin = (governor.admin − 50)/12        # −4.2 ～ +4.2，無太守 = −3
tax_burden     = (tax − 10)/2                    # −2 ～ +4
strain         = max(0, (stationed_men − pop/10))/1000 × 5
unrest_pressure= unrest/20
stationed_men  = 駐紮該據點的軍隊與駐軍人數合計
```
- 每季結算後以 `order_next` 覆寫 `order`（§2.2 步驟 6）。

### 4.6 設施（`INT-BLD`）

| 設施 | 上限級 | 造價（金） | 每季 upkeep | 效果 | 前置 |
|---|---|---|---|---|---|
| 墾殖 `farm` | 3 | 90/180/300 | 2 | `dev_a +5/級`（直接加值，見 §4.10 折損） | `pop ≥ 2000` |
| 市場 `market` | 3 | 100/200/330 | 2 | `yield_coin ×(1+0.03×lv)`、`dev_c +4/級` | `tags ∋ {wool,wine,maritime}` 或 `kind = port` |
| 城防 `walls` | 3 | 200/400/700 | 4 | `fort +1/級`（不超過 5）、`dur +20/級` | `kind ≠ village` |
| 船塢 `dock` | 3 | 150/300/500 | 5 | `ship_cap +12/級`、航線成本 −10%/級 | `harbor = 1` |
| 兵工廠 `arsenal` | 3 | 120/240/400 | 4 | 貢獻 `arms_prod`：`rules.arms.per_arsenal` = ＋6/季·級（§4.7） | `tags ∋ iron` 或 `kind = capital` |
| 鑄砲坊 `foundry` | 2 | 260/520 | 8 | 解鎖／強化 `bombard`（§7.3、§7.9） | **year ≥ 1380** 且 `arsenal ≥ 1` |
| 驛站 `post` | 2 | 80/160 | 2 | `len_limit +2/級`（§3.7） | `terrain ≠ marsh` |
| 教堂／大學 `scriptorium` | 2 | 140/280 | 3 | 每季 `+0.5 文化/外交點`、登用成功率 +4 | `tags ∋ university` 或 `shrine` |

- 施工時間：`turns = 2`（兵工廠／城防）或 `1`（其餘）；施工期間該城不得再下同類指令。
- 毀損：被圍陷或劫掠時隨機 1 座設施 `lv −1`（`walls` 改為 `dur −30`）。
- **修補城牆（`INT-FOR` 的 `dur` 規則，唯一定義）**：完工時 `dur += 40`（上限 100）；若完工後 `dur ≥ 90` 且 `fort < 5`，順帶 `fort += 1`（含在 `120 × (fort+1)` 造價內，不另收費）。
- **修補城牆（`INT-FOR` 的 `dur` 規則，唯一定義）**：完工時 `dur += 40`（上限 100）；若完工後 `dur ≥ 90` 且 `fort < 5`，順帶 `fort += 1`（含在 `120 × (fort+1)` 造價內，不另收費）。
- **修補城牆（`INT-FOR` 的 `dur` 規則，唯一定義）**：完工時 `dur += 40`（上限 100）；若完工後 `dur ≥ 90` 且 `fort < 5`，順帶 `fort += 1`（含在 `120 × (fort+1)` 造價內，不另收費）。

### 4.7 徵兵、裝備與軍費

**徵兵池**：`levy_pool(s) = pop/100`（人/季，上限 = `pop/50` 每季），徵兵消耗池並扣 `order`。

```
levy_max(s)  = floor( pop/100 × (0.6 + order/200) )        # 每季可徵之人
levy_cost(m, type) = m × cost_per_man(type)                 # 一次性
upkeep(m, type, season) = m × up_per_man(type) × (1.25 if 冬季)
order_loss = m / (pop/100) × 6                              # 徵越多越亂
cost_per_man = 徵募單價（見下表，金/人）；up_per_man = 每季維護（見下表，金/人）
```
- 一次性徵募費 `levy_cost` 走投資帳，每季 `upkeep` 走歲出帳（§4.2 的 `realm_income` 只扣後者）。

| 兵種 | 徵募單價（金/人） | 每季維護（金/人） | 徵募來源限制 |
|---|---|---|---|
| `militia` | 0.30 | 0.03 | 任意 |
| `pike_militia` | 0.38 | 0.04 | `tags ∋ commune` 或蘇格蘭 |
| `longbow` | 0.85 | 0.09 | 僅英格蘭／威爾士邊區（`tags ∋ longbow`）；**1436 後每季可徵量 ×0.7** |
| `crossbow` | 0.70 | 0.07 | 法蘭西、熱那亞僱傭（`DIP-SUB`）、1439 後 francs-archers 全面解鎖 |
| `hobelar` | 0.60 | 0.07 | `terrain ∋ hill` 或邊區 |
| `serjeant` | 0.45 | 0.05 | 任意 |
| `dismounted_maa` | 1.30 | 0.15 | `level ≥ 1` 的隨從（需 `feudal_levy ≥ 2`） |
| `knight` | 2.40 | 0.30 | 需 `feudal_levy ≥ 3` ＋ `stipend`（薪餉制度，1445 後法軍） |
| `free_company` | 3.00（訂金） | 0.40 | 域外來源；契約 8 季，到期不續則離隊 |
| `bombard` | 40（一門） | 3.60（一門） | 需 `arsenal ≥ 1`（1420 後需 `foundry ≥ 1`）；每門算 25 人 |
| `handgunner` | 0.95 | 0.10 | 需 `foundry ≥ 1` 或 year ≥ 1420 |

**養兵標尺（與 §13.1 一起校驗）**：混合軍（50% `militia/serjeant`、25% `longbow/crossbow`、15% `dismounted_maa`、10% `knight`）的加權維護約 **0.09 金/人/季 = 0.36 金/人/年**。因此：

- 中等勢力（年入 1,100–1,500）在 `mil_share = 60%` 下可**常備約 2,000 人**（1,440 金/年），與駐軍維護相加後約收支平衡。
- 一次大出征（2,500–3,500 人 ＋ 6–10 門砲 ＋ 僱傭團訂金）約需 **800–1,200 金的一次性開支**，等於半年到一年歲入 → 必須靠貸款、贖金（§5.5）或 `DIP-SUB` 支應，重現英法雙方的「現金危機」節奏。
- 糧食同理：2,500 人一年需 `2,500 × 0.35 × 4 = 3,500 糧`；10 座據點的秋收約 2,800–3,800 糧 → 在家防衛剛好夠，**出征必須靠港口補給線或就地徵糧**（§3.7、§4.10）。

- **裝備（arms）**：`arms_prod(Realm)/季 = 6×Σarsenal_lv + 4×Σfoundry_lv + 8×(tags ∋ iron 之據點數)`（**唯一定義 = `rules.json.arms`**，本節只引用）；每 100 人武裝消耗 `arms × armor_class(type)`（`leather 0.5｜mail 1.0｜plate 2.0`）。`arms` 不足時**可以徵兵但只能以 `ill_armed` 狀態上場**（該單位 `prot ×0.7`、`atk ×0.9`），不會卡死指令。
- **封建徵召權 `feudal_levy`（0–4）**：由君主 `level`、`legitimacy` 與最近一次議會同意共同決定（`feudal_levy = clamp(floor(level × 0.6 + legitimacy/30 + (consent_this_year ? 1 : 0)), 0, 4)`）。它限制可徵的 `dismounted_maa`（需 ≥ 2）與 `knight`（需 ≥ 3）數量上限：`maa_max = 400 × feudal_levy`、`knight_max = 150 × feudal_levy`。
- **薪餉制 `stipend`（0/1）**：啟用後 `knight` 維護 ×1.3，但 `feudal_levy` 上限 +1（對應英方的 indenture 契約制與法方 1445 的 `compagnies d'ordonnance`，研究 02 §1，高）。
- **欠餉**：`pay_ratio = min(1, 實付/應付)`；`< 0.7` 時每軍每季 `desert_chance = round((0.7 − pay_ratio) × 120)%`，逃亡 `desert_chance%` 兵力，且該軍將領 `loyalty −4`。
- **後方連動前線**（考題要求）：（1）`supply`（§3.7）；（2）`arms` 只在有 `arsenal/iron` 的據點生產，因此**裝備產地**是真實約束（英格蘭長弓需 Wales/Midlands，法蘭西火砲需 Bourges／Tours 的 `foundry`）；（3）`horse` tag 決定騎兵維護折扣（諾曼第、英格蘭邊區）。

### 4.8 執行者公式（內政指令的品質）

所有開發類指令（AGR/COM/ORD/FOR/BLD/SHP）的成效：

```
effect = base_gain × (0.70 + exec.admin/160) × (0.90 + order/500) × specialty_bonus
base_gain: AGR/COM = 6；ORD = 8；FOR = 1 級（成本另計）；BLD = 完成 1 級；SHP = 12 ship_cap
specialty_bonus = 1.15 若執行者的 role 與指令類別相符（AGR/COM→governor、ORD→justiciar、FOR/BLD→engineer、SHP→admiral）
```

- 範圍檢查：`effect ∈ [4, 12]`（開發類），`admin` 100 與 1 的差異約 2.1 倍，保證「換人做事看得出來」但不會逆天。
- 無太守的城市：由君主代執行，`exec.admin` 換算為 `min(50, monarch.admin)` 且 AP +1。

### 4.9 貿易值（弗蘭德斯與羊毛）

```
trade(wool) = clamp( 0.5 + 0.12 × (own_wool_ports − rival_wool_ports) − 0.15 × blockade_active, 0, 1 )
trade_income = 220 × trade(wool) × (1 + 0.1 × market_lv_avg)
own_wool_ports = 我方或盟友控制的 wool_ports 數量（定義見下）
rival_wool_ports = 該貿易線上的主要敵方控制的 wool_ports 數量
blockade_active = 本季承載羊毛貿易的航線處於 sea_control < blockade_threshold 封鎖檢定時為 1，否則 0（§3.6）
market_lv_avg = 我方持有 wool/wine/maritime tag 的據點 market 等級平均（0–3；無此類據點則 0）
```
- `wool_ports` = Calais、Bruges、Sluis、Southampton、Bordeaux 中被該方控制或同盟控制的港。
- 弗蘭德斯與勃艮第的勝負條件直接引用 `trade(wool)`（§2.8.7、§2.8.3）。

### 4.10 損耗、佔領與劫掠

| 機制 | 公式 | 上下限／備註 |
|---|---|---|
| 劫掠 `INT-CRV` | 目標 `pop −= 6%`、`dev_c −= 4`、`dev_a −= 2`；我方得 `loot = round(0.25 × pop/1000 × 12)` 金 | 一季一次；`unrest +6`（對我方佔領區則 `order −5`） |
| 圍陷懲罰 | `pop −= 10%`、`order = 25`、隨機設施 −1 級、`unrest +25` | 屠城選項（`order = 10`、`unrest +40`、鄰近敵城 `order −5`） |
| 招降（不戰而下） | `pop −= 3%`、`order = 45`、`unrest +12` | 由 `STR-SED` 成功後適用 |
| 自然復甦 | 每年 `dev_a +1`、`dev_c +1`（若 `order ≥ 60`） | 上限見 §4.1 |
| 佔領成本 | 非本土據點：`order` 每月自然 −1（除非 `garrison ≥ 400`） | 鼓勵駐軍或委任 |
| `unrest` 變化 | `unrest += 4 × (owner_change in 12 季) − 3 + (若 `legitimacy < 40`) +3` | `unrest ≥ 70` 時每季 `revolt_chance = (unrest − 70) × 3`% |

### 4.11 全國層級的政策（每年 1 次調整，不佔 AP）

| 政策 | 取值 | 效果 |
|---|---|---|
| 稅率 `tax` | 6/10/14/18 | §4.2、§4.3 |
| 軍費配比 `mil_share` | 40%–80% | 決定每季可用於 `upkeep` 的比例；超配 → 透支 |
| 司法 `justice` | 寬／中／嚴 | `order +1/0/−1`（每季），`unrest −2/0/+2`，登用時忠誠 `+3/0/−3` |
| 宗教／教會 `church` | 虔／中／壓 | `legitimacy +1/0/−2` 每年；`church = 壓` 時教廷調停與絕罰效果加倍 |
| 安置 `settle` | 撫／中性／逐 | 佔領區 `order` 變化 `+2/0/−3`，`pop` `0/−2%/−6%` 每年 |
