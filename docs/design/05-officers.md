## 5. 人物系統

人物是這款遊戲的「第二張地圖」。本章定義能力軸、特技、關係、忠誠／野心、人事指令的機率公式、死亡與繼承。**所有數值欄位的資料格式見 §11。**

### 5.1 能力軸（五軸，1–100）與派生值

| 欄 | 中文名 | 原文 | 用於哪些公式（完整清單） |
|---|---|---|---|
| `lead` | 統率 | leadership | 率兵上限 `cmd_cap`、部隊 `morale_max`、戰場指揮減損、AI 將領挑選、`def_factor`（守將） |
| `might` | 武勇 | prowess | 近戰傷害 `dmg` 的 `1 + might/250`、突圍、被俘時敵方損失、追殺傷害 |
| `wit` | 智謀 | cunning | 計略成功率（執行者與目標雙方）、戰場先手、伏兵／夜襲、偵察範圍 |
| `admin` | 政務 | governance | 內政執行者公式（§4.8）、稅收與設施、圍城消耗折減、攝政品質 |
| `charm` | 魅力 | charisma | 登用／勸降／釋放效果、駐地 `order`、財政長加成、聯姻接受率、 loyalty 維持 |
| `loyalty` | 忠誠 | loyalty | 登用成功率、叛離檢定、被俘後勸降抵抗、陣亡時士氣加值 |
| `ambition` | 野心 | ambition | 賞賜需求、自立／叛離傾向、AI 對任命不滿的幅度、流放後的去向 |

派生值：

```
cmd_cap(o)      = 500 + 30 × lead          # 可率之人數（lead 100 → 3500）
morale_max(o)   = 50 + lead/2              # 軍隊士氣上限（50–100）
initiative(o)   = 5 + wit/10 + (posture = Defensive ? 1 : 0)
battle_bonus(o) = (lead − 50)/200          # 己方傷害／敵方傷害的乘數修正，範圍 ±0.25
court_value(o)  = level × 100 + max(lead, admin, charm) × 2   # AI 的「值不值得搶」
```

**設計理由**：五軸直接對齊研究 02 §4.1 的五種史實角色（指揮官／猛將／策士／行政官／君主型）。為了讓「一位全能名將」不會泛濫，這裡用**總和上限＋人數配額**而不是單軸上限（單軸上限會把史實上真的全能者——貝德福德、Richemont——壓成歪的）：

| 規則（權威值在 `data/rules.json` 的 `cast_bounds`，`gen_chars.js` 與 `speccheck.js` 共用同一份） | 值 |
|---|---|
| 史實人物五軸總和上限（`sum_historical`） | 430 |
| 王室（`level = 6`）放寬（`sum_royal`） | 435 |
| 虛構人物五軸總和上限（`sum_fictional`） | 320 |
| 虛構人物單軸上限（`fictional_axis_max`） | 88 |
| 五軸全部 ≥ 80 的人數（`all_ge_80_max`） | 0（沒有人樣樣 80＋） |
| 五軸全部 ≥ 75 的人數（`all_ge_75_max`） | 4（最多四位「全才」，必須是史實名將） |

260 位人物的實測值：五軸全 ≥ 80 的人數 0、全 ≥ 75 的人數 4（見 `node hundred/tools/gen_chars.js` 輸出的 `hero budget`）。

### 5.2 身分等級 `level`（0–6）與職務 `role`

- `level`：0 在野／1 騎士／2 旗手／3 男爵／4 伯爵／5 公爵／6 王室。決定：可否任 `governor`（≥ 3）、可否獨立指揮軍隊（≥ 2）、`ransom_base`、聯姻對象池、`feudal_levy` 貢獻。
- `role`（11 種，對應研究 01 §3.1 的七代職務制）：每種在對應指令上有 `specialty_bonus = 1.15`（§4.8）或成功率加成（§6、§8）。本表是 `speccheck.js` 解析 role 白名單的權威清單。

| role | 中文名 | 擔當（哪些指令／公式給加成） | 資料檔人數 |
|---|---|---|---|
| `commander` | 統帥 | `MIL-*`、戰場 `morale_max`、`battle_bonus` | 129 |
| `governor` | 總管 | `INT-AGR/COM`、`def_factor`（守將） | 17 |
| `treasurer` | 財政長 | `INT-TAX`、`yield_coin` 的 `charm_bonus` | 10 |
| `justiciar` | 司法官 | `INT-ORD`、`order`／`unrest`、`PER-RSD` | 7 |
| `diplomat` | 使節 | `DIP-*`（`P` 加成） | 19 |
| `spymaster` | 間諜長 | `STR-*`、`intel_level` | 1 |
| `admiral` | 提督 | `INT-SHP`、海權與封鎖檢定 | 8 |
| `engineer` | 營繕／砲兵 | `INT-FOR/BLD`、`siege_power` | 9 |
| `chronicler` | 編年史家 | `scriptorium` 效果、事件的史實／虛構標記加成 | 3 |
| `regent` | 攝政 | 君主幼年／缺席時的 `AP` 與 `legitimacy` 減損（§5.7） | 4 |
| `dynasty` | 王室（不擔職務） | 只作聯姻、繼承、正統性與 `claim` 的載體 | 53 |
- `PER-RAN`（敘任）：升 `level`（每年每人最多一次），效果 `loyalty +8`、`court_value ×1.2`；被越級者若 `ambition > 60` 則 `loyalty −6`（「為什麼是他不是我」）。

### 5.3 人際關係

關係存於資料檔的 `rel:` 列表（`["型別", "目標 id", 強度 1–3]`）。**目標 id 的解析規則**：`kin`/`spouse`/`liege`/`vassal`/`rival`/`patron` 必須是 `characters.json` 的人物 id；`order` 必須是 `rules.json` 的 `institutions`（`GARTERH`、`GOLDFFLEECE`、`STMICHAEL`、`AVIZORDER`）；`church` 必須是 `factions.json` 的勢力 id（`papal`）。`speccheck` 按此分別驗證（A06a）。型別與遊戲效果：

| 型別 | 例 | 效果（公式化） |
|---|---|---|
| `kin`（血親） | 父子、兄弟 | 同隊時 `morale +3`；死亡時親屬 `loyalty −10`、`ambition +5`；繼承順位的依據（§5.7） |
| `spouse`（婚姻） | 聯姻 | 勢力間 `rel +15` 且 8 季內不得攻擊（§6.4）；所生子女加入本勢力池（§5.7） |
| `liege`／`vassal`（主從） | 封臣 | 忠誠漂移公式（§5.4）；`DIP-HOM` 的目標 |
| `rival`（宿敵） | Armagnac ↔ Burgundy | 同隊 `morale −5`；不同隊時 `battle_bonus +0.05`；`STR-SOW` 對其成功率 ×1.3 |
| `order`（騎士團） | Garter（1348）、Golden Fleece（1430） | 團內 `loyalty +5`、`prestige +1/年`；團外對團內 `rival` 時 `ransom_base +20%` |
| `church`（教會） | 坎特伯雷、亞維儂、聖但尼 | 影響 `DIP-MED` 接受率、加冕可用性（`MIL-CRN`） |
| `patron`（庇主） | 虛構人物 ↔ 史實大家族 | 登用時 `+8`；流放庇主時同系 3 人 `loyalty −6` |

### 5.4 忠誠、野心與叛離

```
每季結算：loyalty += (treatment) + (legitimacy_of_sovereign − 50)/20 + (charm_of_sovereign − 50)/25 − grievance
treatment = +3 若本季獲賞賜／升遷；+1 若擔綱勝仗；−2 若連續 4 季無俸祿；−1 若被派往劣勢戰區
legitimacy_of_sovereign = 君主 legitimacy；charm_of_sovereign = 君主 charm
grievance = 3 × (越級任命次數) ＋ (若 `rival` 同隊且地位高於自己) 2
loyalty ∈ [0, 100]
```

- **登用成功率**（對象是在野或敵方將領）：

```
P_recruit = 50 + (envoy.charm − 45)/2 + (target.ambition − 50)/2
            − (target.loyalty − 50)/2 + (prestige_gap)/3
            + (target 在己方領內或俘虜狀態 ? +12 : − distance_penalty)
            + (legitimacy − 50)/3 + (target.role 匹配 ? +6 : 0)
distance_penalty = 2 × 相鄰跳數
envoy = 執行登用的使者（charm／role 見 §5.2）；prestige_gap = 我方 prestige − 目標原主的 prestige
最終 clamp(P_recruit, 5, 95)
```
失敗：費用損失、`target.loyalty −3`（被對方知道有人來挖角）、該將領 6 季內拒絕同一使者（`PER-COU` 反間可解除）。

- **勸降（被俘或將領在孤軍）**：

```
P_surrender = 30 + ( besieged_or_routed ? +20 : 0 ) + (commander.charm)/3 − target.loyalty/2
              + target.ambition/4 + (ransom_offer/20) − (target.level ≥ 5 ? 12 : 0)
clamp(P_surrender, 5, 90)
besieged_or_routed = 目標正被包圍或已潰走（1/0）；ransom_offer = 我方允諾代目標支付的贖金（金）
```
失敗後果：我方 `prestige −2`，該將領被激怒（`loyalty −8`，若之後被俘虜則不可勸降一次）。

- **叛離／自立**：每季 `P_defect = clamp((65 − loyalty) + (ambition − 55)/2 − (legitimacy − 50)/4, 0, 60)%`；叛離者帶走其駐地與 `level × 2` 名部下（若 `ambition ≥ 80` 才有資格自立為新勢力首領）。

### 5.5 俘虜、贖金、處斬、釋放

戰鬥結束後（含圍城陷落），敵方將領進入 `captured` 狀態的機率：

```
P_capture = clamp(35 + (win_margin − 50)/2 + (cavalry_pursuit ? +12 : 0) + (encircled ? +18 : 0) − might/4, 5, 92)%
cavalry_pursuit = 勝方本戰有騎兵執行追擊（1/0，§7.5 F）
```
其餘情形為 `fled`（逃回最近己方據點，下季不可行動）。

| 處置（指令） | 立即效果 | 長期效果 |
|---|---|---|
| **索贖 `PER-RDM`** | 得 `ransom = ransom_base × (1 + level/6)`，`ransom_base = 60 + might/2 + lead/3 + admin/4`；需 4 季入帳；付款前其勢力 `rel +?` 視付款而定 | 延遲付款事件（10% 違約）、其勢力 `prestige −3`；付款後 `rel +10` |
| **釋放 `PER-REL`** | 無金錢；`rel(target faction) +12`、`prestige +3`、我方 `legitimacy +2` | 30% 機率轉為「感恩效忠」（`loyalty +15`，若之後再次被俘則登用 +15） |
| **處斬 `PER-EXE`** | `prestige +1`、`legitimacy −4`（殺貴族之醜名）、對方 `war_weariness +5` | 對方所有 `kin(死者)` 的 `loyalty −8`，並與我方結 `rival`（強度 = 2）；處斬王族 → `legitimacy −10` 且觸發報復事件 |
| **羈縻／招降** | 進入我方，`loyalty = clamp(35 + charm/3 − ambition/4, 10, 70)` | 若其主君仍在世且之後被救回，則 `loyalty −10` |

**將領在戰場死亡**：`P_death = clamp(8 + (被殲滅單位比例 × 20) − might/10, 1, 40)%`（被包圍追殺時上限 55%）。史實上大量法軍貴族在 Crécy／Agincourt 陣亡或贖身，本公式即其縮影（研究 02 §1，高）。

### 5.6 登場、老化、死亡

```
age(o, year) = year − birth
可用條件：age ∈ [14, death_year]（未死亡）且登場事件條件成立
死亡檢定（每年冬季）：
P_natural = 2 + max(0, (age − 50)) × 1.4 + health_penalty
health_penalty = 戰傷／癘氣事件的累積懲罰（基準 0，受事件命中 +5，其後每 4 季 −1）
圍城疫病（秋，§2.1）：在 `invested` 中每季 +3%
黑死病事件年：全圖所有人 +25%（研究 02 §1）
```
- 上限年齡 90；`age > 70` 的將領 `lead/admin` 每年 −1（最低不低於原值的 80%）。
- **登場**：資料檔的 `appear` 欄（年份或事件）；未登場者不可被搜索到（避免貞德在 1337 就被挖走）。

### 5.7 繼承、攝政、王位聲領

- **君主死亡**：依 `heir` 欄（父死子繼→長子；無子則依 `kin` 距離與 `level`；女性繼承允許，但 `legitimacy −5` 開局修正，對應薩利克式爭議）。
- **攝政**：繼承人 `age < 14` → 攝政期；攝政者由 `regent` 欄或「`level` 最高且無 `rival(王室)` 者」自動決定；效果：`AP −1`、`legitimacy −3/年`、`loyalty` 漂移 ×0.8（研究 02 §1：Bedford 攝政、1380 前後攝政爭議）。
- **王位聲領人 `claimant`**：同一勢力可有 ≥ 1 位聲領人；若聲領人控制 ≥ 2 據點則為「內戰狀態」→ `legitimacy −3`、AI 優先進攻（§9.1 的 `threat` 計算會減半）。
- **子女出生**：`spouse` 關係且母 `age ∈ [14, 42]`，每年 12% 出生；子女 14 歲入池（繼承父母的 `level` 與 30% 的能力期望）。

### 5.8 人物與戰爭的接口（避免「人物只是數字」）

1. **一人一軍**：每支軍隊需 1 位 `level ≥ 2` 的指揮官；無將領的軍隊不可出征。
2. **副將**：可加 1 位 `level ≥ 1` 副將，其 `might` 提供 `+might/400` 傷害（騎兵加倍），其 `wit` 提高反擊階段先手。
3. **將領被俘/陣亡 → 軍隊即時 `morale −12`（士氣崩潰連鎖，§7.5）**。
4. **在野者**：佔領某據點後可搜索（`PER-SCP`）該地 `home = 該據點` 的在野人物——把「人才的地圖分布」變成佔領的附加價值。
5. **老將的知識**：`age ≥ 60` 的將領 `lead +2`（經驗）但移動力 −1；`age ≤ 20` 者 `might +2`、`lead −3`（年輕氣盛）。
