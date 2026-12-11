## 7. 戰鬥系統

### 7.1 決策：獨立戰場（不是大地圖直接打）

**選定：戰鬥切換到獨立六角戰棋戰場。** 理由（三條，都可檢驗）：

1. **百年戰爭的敘事單位是「一場會戰」**（Crécy、Poitiers、Agincourt、Orléans、Castillon），不是持續的邊境摩擦；獨立戰場才能重現「以逸待勞＋狹窄正面＋射擊＋下馬＋崩潰踩踏」的結構（研究 02 §5.2，高）。
2. **大地圖要維持巨觀節奏**（一季 8 AP）；若戰鬥也在地圖上逐格走，玩家會被奪走 strategic 節奏（研究 01 §3.7 對《三國志》大地圖結算的批評）。
3. **代價可控**：獨立戰場只需要一個 17×12 六角網格與一套單位規則，比在地圖上做完整戰術（ZR、控制區、補給同時計算）便宜，且容易寫成可重現的單元測試（§14.4）。

放棄的優點也記錄：大地圖直接打的「連續性」與「無載入感」較好；本作用「戰場由據點相鄰關係生成、結果立即寫回大地圖」來補。

### 7.2 棋盤、回合與行動順序

- **棋盤**：尖頂六角（pointy-top），odd-r 偏移座標，**17 × 12**（204 格）；座標 `(col,row)`。由大地圖的相鄰邊與地形生成（§3.4），因此「克雷西的斜坡與圍籬」這類地形可在測試中被還原（`acceptance` B 組）。
- **單位**：一支軍隊在戰場上 = **一個單位**（一名指揮官 ＋ 一種兵種 ＋ 人數）。多兵種需組成多單位（同軍的單位共用 `morale` 的「軍隊士氣」修正，見 §7.5）。一場會戰雙方各 4–16 單位。
- **回合**：最多 **12 回合**（攻城 20）。每回合以 `initiative` 池決定行動順序：
  `initiative(u) = round(5 + commander.wit/10 + posture_init + type_init)`（`posture_init`：Defensive +1、Advance −1；`type_init`：輕裝 +1、重裝 −1、砲 −2）。同值則交替行動；玩家與 AI **交替選擇「下一個行動的單位」**（玩家可看到對手單位的行動權佇列）。
- 一個單位每回合可執行一次「移動 ＋ 行動」或「行動 ＋ 移動」（**允許開火後移動，但射擊階段的命中 −25%**：重現「射後不得保持陣地」的取捨）。

### 7.3 兵種表（`atk/prot/mov/disc`；bow_rate 僅遠射單位）

| id | 中文名 | 原文 | atk | prot | mov | front | disc | 射程／bow_rate | 時代注記 |
|---|---|---|---|---|---|---|---|---|---|
| `militia` | 鄉兵 | militia/fyrd | 7 | 6 | 2 | 600 | 0 | — | 全程； cheapest |
| `pike_militia` | 市民長矛 | pike (commune/schiltrom) | 9 | 8 | 2 | 700 | +2 | — | 弗蘭德斯、蘇格蘭；對騎 `×1.5` |
| `serjeant` | 職兵 | serjeant | 9 | 9 | 2 | 600 | +2 | — | 全程 |
| `hobelar` | 輕騎 | hobelar | 9 | 8 | 4 | 350 | +2 | — | 邊區 |
| `longbow` | 長弓 | English longbow | 12 | 6 | 3 | 500 | +5 | 4／0.10 | **1436 後徵募 −30%** |
| `crossbow` | 弩 | crossbow (Genoise/franc-archer) | 13 | 7 | 2 | 500 | +3 | 3／0.075（穿甲 `/32`） | 1439 後解鎖 `francs-archers` 版（mov 3） |
| `dismounted_maa` | 下馬重騎 | men-at-arms, dismounted | 14 | 16 | 2 | 600 | +8 | — | 全程主力 |
| `knight` | 重騎 | men-at-arms, mounted | 16 | 16 | 5 | 300 | +8 | — | 衝鋒見 §7.5 |
| `free_company` | 傭兵團 | free company/routier | 13 | 12 | 3 | 500 | +6 | — | 1360–1440 主力；契約到期風險 |
| `handgunner` | 火門槍手 | handgunner | 11 | 6 | 2 | 400 | +2 | 2／0.035（穿甲 `/30`） | year ≥ 1420（或 `foundry ≥ 1`） |
| `bombard` | 火砲 | bombard/caronade | 26 | 8 | 1 | 150 | −5 | 5（對人）／6（對牆） | 破牆力見 §7.6 世代乘數 |

`front`（接觸面）：該單位在**開闊地形可投入的人數上限**；在森林／城牆缺口／道路等受限格減半（`front_eff = front × front_terrain`，`front_terrain ∈ {1.0, 0.5}`）。這是「大量兵力不能一次壓上」的機制化，也是狹窄正面戰役（Crécy、Agincourt）能以小勝多的原因（研究 02 §5.2，高）。

### 7.4 地形、高低差、天候

| 地形 | 對守方 `def_terrain` | 行軍成本 | 其他 |
|---|---|---|---|
| 開野 `open` | 1.00 | 1 | — |
| 農田 `field` | 1.00 | 1 | 可設 `field_hobais`（木柵，def +0.3、射擊對其 ×0.6） |
| 圍籬 `field_earthwork`（Castillon 式） | 1.30 | 1 | 騎兵衝鋒對其失效（見 §7.5） |
| 森林 `wood` | 1.35 | 2 | 接觸面 ×0.5；射擊對其 ×0.5；不可騎兵衝鋒 |
| 樹籬 `bocage` | 1.35 | 2 | 同上，且防禦方不得追擊（諾曼第，1418–1450） |
| 丘陵 `hill` | +0.10／高低差級（見下） | 2（騎兵 3） | 高低差 |
| 涉渡 `ford` | 0.85 | 3 | 半渡被擊：`morale −6` |
| 橋樑 `bridge` | 1.00 | 1 | 接觸面 ×0.25（極窄）；可焚毀（1 AP） |
| 沼澤 `marsh` | 0.70 | 3 | 不可騎兵衝鋒；潰逃進入即解體（見 §7.5） |
| 道路 `road` | 1.00 | 0.7 | 行軍加成；潰逃傷害 −25% |
| 城牆 `wall`／城門 `gate`／缺口 `breach` | 1.50／1.25／1.05 | 2／1／2 | 僅攻城；`breach` 是砲擊產生 |
| 內城 `keep` | 1.40 | 2 | 巷戰最後一區 |

- **高低差**：`elev ∈ {0,1,2,3}`。高打低：`elev_mod = 1 + 0.15 × max(0, elev_a − elev_d)`（上限 1.45）；低打高：`×0.90` 每級（下限 0.75）。**射擊額外**：射程 +1 若射者高於目標 ≥ 1 級。
- **天候**（開戰時由大地圖的當季決定，戰場內 25% 機率改變一次）：

| 天候 | 效果 |
|---|---|
| 晴 `clear` | 無 |
| 雨 `rain` | 長弓射擊 ×0.5、弩 ×0.75、火器 ×0.6；開野與農田在下個回合轉為 `mud`（軟泥） |
| 泥濘 `mud` | 騎兵 mov −1、**衝鋒失效**（與 §7.5-G、§7.5-C 一致：泥中不得宣告衝鋒，普通攻擊仍按 `counters` 騎兵→泥濘 0.50）、潰逃者額外 −5%／回合（Agincourt 的關鍵，研究 02 §1，高） |
| 濃霧 `fog` | 射擊 ×0.7、偵察（AI 的 `intel`）−1、首回合僅 65% 單位可行動；**不影響衝鋒** |
| 雪 `snow`（冬） | 所有 mov −1、`supply −10`、攻城計時器停滯 |
| 夜 `night`（`STR-NIT`） | 見 §6.5：首回合 60% 行動、射擊改為 30% 機率型、無追擊 |

### 7.5 傷害、命中、士氣的完整公式

**護甲時代修正（先於 A/B 套用到 `tar.prot`）**：`prot_eff = type.prot − (year < armor_era.plate_year(=1370) 且 type ∈ {knight, dismounted_maa} ? armor_era.prot_penalty(=2) : 0)`——1370 年前重裝屬鎖甲期，之後吃滿 prot（research 02 §5.1a；來源：`rules.json armor_era`）。

**（A）射擊階段**（遠射單位在自己的行動中、未與敵接觸時發動）：

```
m_eff  = min(att.men, front_eff(att))
cas_v  = round( m_eff × type.bow_rate × (1 − tar.prot / armor_div(type)) × range_mod × weather × shelter )
cas_v  = min(cas_v, max(1, floor(0.20 × tar.men)))   # max(1,…)：≤4 人的殘兵至少掉 1 人（自審 v4）
tar.morale −= round(cas_v / tar.men × 25) + 1
armor_div = longbow 25｜crossbow 32｜handgunner 30
range_mod = 距離 ≤ ceil(range/2) → 1.0；否則 0.7（高低差 +1 級時射程先 +1）
shelter = open 1.00｜field 1.00｜wood 0.50｜bocage 0.50｜field_earthwork 0.60｜marsh 1.00｜wall 0.30
```

**（B）肉搏階段**：

```
m_eff  = min(att.men, front_eff(att))
raw    = m_eff × type.atk × (1 + might/250) × counters × elev_mod × morale_mod × weather × posture × command
def    = 12 × tar.prot × def_terrain × (1 + 0.15 × fort_eff)
cas    = round(raw / def)
cas    = min(cas, max(1, floor(0.45 × tar.men)))  # 單次接觸上限，防止一次殲滅；max(1,…) 保證剩 1 人的單位仍可被打死
command= 1 + (att.commander.battle_bonus − tar.commander.battle_bonus)   # ±0.25 內
morale_mod = 0.70 + 0.60 × (att.morale / att.morale_max)                 # 0.70–1.30
posture    : Defensive 1.00｜Advance 1.10｜Evade 0.80
fort_eff   : 野戰 = 0；守城時用 §3.5 的 def_factor（不重複計）
```

**（C）兵種相剋表 `counters`**（未列出者一律 1.00；多重命中時取**最大值**，不疊乘）：

| 攻 → 守 | 倍率 | 說明 |
|---|---|---|
| 騎兵/輕騎 → 未展開（posture=Advance 或移動中）的遠射單位 | 1.80 | 帕提 1429（研究 02 §5.2，高） |
| 騎兵/輕騎 → `pike_militia` | 0.65 | 金spur、羅茲貝克脈絡 |
| 騎兵 → `field_earthwork` 或已展開下馬軍陣 | 0.75 | 克雷西、阿金庫爾 |
| 騎兵 → 泥濘/沼澤中的任何單位 | 0.50 | 泥濘中騎兵改不了衝鋒（§7.5-G），本行只調普通攻擊 |
| `longbow`/`crossbow` → `militia`、`hobelar`（無甲） | 1.25 | — |
| `crossbow` → `knight`、`dismounted_maa` | 1.15 | 穿甲 |
| `dismounted_maa` → `militia` | 1.30 | — |
| 任何 → 側翼或背面（見包圍） | 1.25 | — |
| `bombard` → 密集軍陣（men > 900） | 1.20 | — |
| `free_company` → `militia` | 1.20 | 職業對徵召 |
| `pike_militia` → `knight`（防守方） | 1.50 | 反騎 |

**（D）反擊**：防守方若存活、可近戰、且 posture ≠ Evade，則以 **×0.5** 反擊一次（同一對單位每回合最多一次，先擊者優先）。

**（E）士氣**：

```
morale_max(u) = clamp(50 + commander.lead/2 + type.disc + (order_home ≥ 60 ? 3 : 0) + (supply − 50)/10, 40, 100)
每次損失: Δ = −(cas / tar.men_at_this_round × 25 + 3)      # 射擊另計（見 A）
額外扣減: 側翼/背面攻擊 −4 ×（額外攻擊者數，上限 −12）
          被包圍（encircled） −6
          指揮官死亡 −12（同軍全部單位 −6）
          同軍有其他單位潰逃 −8
          超過 8 回合未決 −1／回合
回復:  未交戰且未包圍時 +4／回合；友軍在旁 +1
rout_threshold(u) = 26 − loyalty/10        # 忠誠 100 → 16，忠誠 0 → 26
order_home = 該單位駐防據點的 order 值（行軍中的單位為 0）
men_at_this_round = 目標單位在本次受擊前的 men 值
```

**（F）潰逃、追擊、踩踏**：`morale ≤ rout_threshold` → `routed`：該單位朝最近己方邊緣移動（mov +1），不可攻擊，每經過一個敵相鄰格 −8% 兵力（`mud`/`marsh` 為 12%，無退路則 16%）。**踩踏（pile-up）**：己方 `routed` 單位穿過另一己方單位的格時，該單位 `morale −5`、`cas += floor(men × 0.03)`（重現 Agincourt／Crécy 的法軍後列自踩，研究 02 §5.2，高）。

**（G）衝鋒（charge）**：`knight`／`hobelar` 一次移動中沿直線行進 **≥ 2 格**後進入接觸，且：目標格不是 `wood/bocage/marsh/mud`、目標 posture ≠ Evade、該軍 `supply ≥ 40`（§7.7）。效果：該次接觸 `atk ×1.35`、目標 `morale −4`。**同一單位每場戰鬥只有一次衝鋒加成**（第二次起只是普通接觸）。**衝鋒失利**（該次「帶衝鋒加成的接觸」回合結束時目標未潰逃）：攻擊方額外 `morale −6`，**只在有加成那次觸發一次**（後續普通接觸不再扣）——這是克雷西／阿金庫爾「多次衝鋒自己崩掉」的機制。

**（H）伏兵（ambush）**：`posture = Evade` 且駐於 `wood/bocage` 的單位，指揮官 `wit ≥ 60` 時在敵方**移動階段**不被看見（除非敵 `intel_level ≥ 2`，或偵查單位相距 ≤ 2 格）。伏兵觸發：敵進入相鄰格時伏兵先攻一次（該輪被伏方 `counters` 固定 0.85、伏方不吃射擊懲罰）；觸發後伏兵 posture 改為 Advance。

**（I）機會射擊（opportunity volley）**：敵單位「離開我方遠射單位相鄰的格」或「進入其正面射界」時，該遠射單位可免費射一次，按 §7.5(A) 計算後 **×0.6**；同一對單位每回合最多觸發 1 次。

### 7.6 攻城戰（圍困 → 突破 → 陷落）

**時間單位**：外環「圍困」以**季**推進（**攻城每回合＝季**：本節 siege 公式一律以戰略季為一結算單位，由大地圖的 `MIL-SIG` 驅動）；內環「突擊」是獨立戰場，以**棋盤回合**推進（§7.2）。`siege_timer`、`dur`、守軍糧耗都按季；`breach` 後的攻防按棋盤回合。

```
投資（invest）：所有出口被圍 → 城進入 invested；守軍每季消耗糧（0.35/人），外側軍隊吃 supply
siege_power = max( 6, round( era_mod(year) × clamp(guns/6, 0.5, 2) × (1 + engineer.admin/200) ) )
dur −= round( siege_power × (assault ? 1.25 : 1.00) )
era_mod（砲擊破牆，**每 6 門一組、每回合**對 `dur` 造成的點數）：
  year < 1380 → 12｜1380–1435 → 22｜≥ 1436（Bureau 體系）→ 36      # 研究 02 §5.1、§5「未決 V1」
同時圍城計時器 siege_timer += 1（需 supply ≥ 60，否則停滯）
guns = 圍軍攜帶的火砲門數；assault = 本季是否下達強攻令（1/0，強攻另付 1 AP）
```

**era_mod 的標尺（自審第二輪修正）**：12/22/36 若照字面理解成「每門每回合」，則 6 門砲在 1340 年也能兩回合破 `dur 84` 的城，1380 年前後沒有差別，B12（早期不可速克）必然失敗。因此定為**每 6 門一組**的基準值，門數以 `clamp(guns/6, 0.5, 2)` 線性縮放（3 門＝半力、12 門＝雙力），且 `max(6, …)` 保證無砲時的坑道／人力下限。以 `fort 3`（`dur = 60 + 8 × 3 = 84`）、engineer `admin 50` 為例：

| 情境 | siege_power/回合 | 破牆所需回合 |
|---|---|---|
| 無砲（純圍困＋坑道） | 6 | 硬撞 `dur 84` 要 14 **季**（≈3.5 年——慢是特性）；史實主路徑是**飢餓**：被圍無解圍時守軍 `morale −3/季`、缺糧再 `−6`，加萊 11 個月 ≈ 3–4 季陷落（研究 02 §1，高） |
| 6 門砲，1340 年（era 12） | 15 | 6 回合 |
| 6 門砲，1400 年（era 22） | 28 | 3 回合 |
| 6 門砲，1440 年（era 36，Bureau 體系） | 45 | 2 回合 |
| 12 門砲，1440 年（era 36） | 90 | 1 回合（代價：每門每季 3.6 金維護＋`foundry ≥ 1`，§4.6/§4.7） |

| 階段 | 條件 | 每回合結算 |
|---|---|---|
| 圍困 | `invested` 且未強攻 | 守軍 `morale −3`；缺糧時額外 `−6`；`dur −= siege_power`（無砲時即下限 6） |
| 突擊 | `breach = (dur ≤ 0)` 或主動下令 | 走 §7.5 的戰場（地形為 `wall/gate/breach/keep`），攻方 `front_eff ×0.5` |
| 陷落 | 內城單位被殲 或 `STR-SED` 成功 | 依 §4.10 三選一（招降／陷落／屠城） |
| 解圍 | 圍軍被擊退或 `supply < 20` | 圍軍 `morale −10`、撤退 2 格；奧爾良型事件可觸發（§10.2） |

- **城牆與城門**：`wall` 需 `breach` 或梯（梯：攻方 `cas +40%`）；`gate` 可用坑道／火攻（1 AP，成功率 `40 + engineer.admin/3`）。
- **坑道（mine）**：對 `fort ≥ 3` 有效，`dur −= 25`，但需 2 回合準備。
- **圍城補給**：圍軍也要吃糧；1415 Harfleur 型疫病 = 秋季 `siege_sick` 檢定（§2.1）。

### 7.7 補給與士氣在戰場上的介面

- 開戰時帶入 `supply`（§3.7）：`supply < 40` → `morale_max −8`、不可發動衝鋒。
- **包圍判定**（戰場）：單位的六鄰全為敵或不可通行 → `encircled`；整軍被包圍時不可撤退，只能決戰或突圍（突圍：以 `might` 檢定，成功則損失 15% 並移出戰場）。

### 7.8 登陸與渡海戰

登陸戰的守方有 `coast` 優勢（`def_terrain 1.15`）但攻方可以分批（每季運 `shipping` 上限）；登陸首回合只有 60% 單位可行動。史實對應：1346 諾曼第登陸、1415哈弗勒爾（研究 02 §1，高）。

### 7.9 戰鬥勝負、win_margin 與戰後處理

**勝負判定**（三者依序檢查，先命中者定案）：

```
1. 殲滅/潰出：一方所有單位均 routed 且移出棋盤邊緣，或無一非潰逃單位 → 另一方勝。
2. 回合上限（野戰 12、攻城 20）：以「有效戰力」比較定勝負——
   E(f) = Σ_units( men × (morale/morale_max) × (atk + prot)/22 )
   勝方 = E 較高者；若 |E_a − E_b| / max(E_a, E_b) < 0.05 → 判守方勝（守勢優勢）。
3. 一方全軍撤退離場 → 另一方勝（撤退方記 routed 後果，§7.5 F）。
```

**win_margin（50–100）**：`win_margin = clamp(round(50 + 50 × (E_win − E_lose)/max(1, E_win + E_lose)), 50, 100)`。50＝險勝、100＝全殲。下游：`P_capture`（§5.5）的 `(win_margin − 50)/2`、下表的 prestige 與 `war_weariness` 縮放。**平局不存在**（規則 2 的臨界判守方）。

| 項目 | 規則 |
|---|---|
| 勝方獎勵 | `prestige + min(10, 5 + (win_margin − 50)/5)`；`legitimacy +1`（若為防守本土） |
| 敗方懲罰 | `prestige −4`、`war_weariness +6 + (win_margin − 50)/10`、參戰將領 `loyalty −2` |
| 俘虜 | 依 §5.5 的 `P_capture`（win_margin 越高抓越多）；名將被俘會觸發事件（如 Poitiers、Agincourt 型） |
| 傷亡回補 | 戰後 4 季內傷亡的 25% 返回原單位（需該軍所在據點 `order ≥ 50`） |
| 士氣傳導 | 鄰近 2 格內的友軍依勝負 `morale ±4`；同勢力的 `unrest −3`（勝）或 `+5`（敗） |
| 據點歸屬 | 野戰勝利不直接改變歸屬；只有 `MIL-SIG` 完成或守軍撤出才改 `owner`（避免「一場勝仗吃半張地圖」） |

### 7.10 一個完整的計算範例（供單元測試比對）

情境：600 英長弓（指揮官 `lead 70 / might 65 / loyalty 70`，posture Defensive，坡地 `hill elev 2`）對 1,200 法重騎（指揮官 `lead 55 / might 85 / loyalty 60`，第 1 輪發動衝鋒，平地）。
派生值：長弓 `morale_max = 50 + 35 + 5 = 90`、`rout_threshold = 26 − 7 = 19`；騎兵 `morale_max = 50 + 27.5 + 8 = 86`、`rout_threshold = 20`；`battle_bonus`：長弓將 +0.10、騎兵將 +0.025；護甲時代：本例 1346 < `armor_era.plate_year`，騎兵 `prot_eff = 16 − 2 = 14`（§7.5 開頭）。

1. **接近階段（騎兵行進 5 格進入接觸）**：長弓先發齊射 `m_eff = min(600, 500) = 500`、`cas_v = round(500 × 0.10 × (1 − 14/25)) = 22`；觸發**機會射擊**（§7.5 I）再 `round(22 × 0.6) = 13`。騎兵 1,200 → **1,165**，`morale −1 −1 → 84`。
2. **第 1 輪接觸（衝鋒）**：`counters = 1.00`（長弓不是 `field_earthwork` 也不是下馬軍陣）；衝鋒 `atk 16 × 1.35`；低打高 `elev_mod = 0.90² = 0.81`；`morale_mod = 0.70 + 0.60 × (84/86) = 1.286`；posture Advance `1.10`；`command = 1 + (0.025 − 0.10) = 0.925`（攻方將領較弱是**減項**）。
   `raw = 300 × 21.6 × 1.34 × 1.00 × 0.81 × 1.286 × 1.10 × 0.925 = 9,203`；`def = 12 × 6 × 1.20 = 86.4` → `cas = round(106.5) = **107**`（600 的 17.8%，上限 270）。
   長弓 `morale −(round(107/600 × 25) + 3) − 4 衝鋒衝擊 = 90 − 11 → 79`；人數 600 → **493**。
   **反擊**（守方存活、Defensive、反擊係數 ×0.5）：`m_eff = min(493, 500) = 493`（**用受擊後的人數，不是 500**）；以守方 `might 65`（不是 lead）、高打低 `elev = 1.30`、`morale_mod = 0.70 + 0.60 × (79/90) = 1.227`、`command = 1.075`：
   `raw = 493 × 12 × 1.26 × 1.30 × 1.227 × 1.075 × 0.5 = 6,389`；`def = 12 × 14 × 1.00 = 168` → `cas = round(38.0) = **38**`。騎兵 `morale −4（反擊損失）−6（衝鋒失利，(G) 全場僅計這一次）= 84 − 10 → 74`；人數 → **1,127**。
3. **第 2、3 輪（重整攻擊，無衝鋒加成、也不再扣衝鋒失利）**：逐輪 `cas = 75、73`，反擊 `= 31、25`。三輪後：長弓 345（**−42.5%**）、morale 65；騎兵 1,071（**−10.8%**）、morale 66。
4. **結論**：交換比壓倒性利於守方，但**純長弓線仍先崩**——人數下降後 `cas/men` 遞增，每輪士氣損失從 −7 加速到 −15，**第 8 輪**跌破門檻 19 潰逃（路徑 57/48/37/22/−5；不是 5–6 輪）。補上 400 下馬重騎居中（下馬軍陣 `counters 0.75`、`def = 12 × 14 × 1.2 = 202`）後，騎兵每輪挨兩翼反擊，**第 6 輪** `morale < 40` 潰逃鏈啟動、長弓累計 ≤ 25%——這才是克雷西的形狀。驗收 `F23/F24/F25` 與 `B07/B07b` 用這組數字；M1 起由 `tools/sim.js` 按 §7.5 重算，不接受手修湊整（§13.3 C）。
