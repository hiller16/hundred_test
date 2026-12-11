## 8. 指令總表（38 個）

君主每季有 **8 AP**（攝政期 −1；§13 的 `civic_charter` 政策 ＋1）。下表是**權威指令清單**：`code` 欄是 `trace.md` 與 `tools/speccheck.js` 比對用的代號（格式 `XXX-YYY`）。每個指令都必鬚根據本表實作，且「執行者」欄的能力必須真的進入公式（不得只是裝飾）。

### 8.1 內政（INT，9）

| 代碼 | 指令 | 分類 | 前置條件 | 消耗 | 效果 | 執行者能力的影響 |
|---|---|---|---|---|---|---|
| `INT-TAX` | 調整稅率／徵求撥款 | 內政 | 非本季已否決；`war_weariness < 90` | 1 AP | 設 `tax ∈ {6,10,14,18}`；依 `consent_chance`（§4.3）擲定，成功生效 8 季 | `admin`：`consent +admin/20 − 2.5`；`charm`：＋`(charm−50)/25` |
| `INT-AGR` | 開墾 | 內政 | `pop ≥ 1500`、本季該城無開發指令 | 1 AP、金 40 | `dev_a += effect`（§4.8，base 6） | `admin`（`governor` 有 `specialty_bonus`） |
| `INT-COM` | 興商 | 內政 | `kind ≠ village` | 1 AP、金 45 | `dev_c += effect`；若 `tags ∋ wool/wine` 另 `trade +0.02` | `admin`、`charm`（市場吸引力 `+charm/100`） |
| `INT-ORD` | 巡視安民 | 內政 | — | 1 AP、金 25 | `order += effect`（base 8）、`unrest −= effect/2` | `admin`；`justice = 嚴` 時 `order +2` 但 `unrest +1` |
| `INT-FOR` | 修城 | 內政 | `fort < 5` 或 `dur < 100` | 2 AP、金 見 §4.6 `walls` | 依 §4.6／§4.1 的 `dur`、`fort` 規則結算（唯一定義在 §4，本表不重複公式） | `admin`；`role = engineer` 時成本 −15% |
| `INT-BLD` | 建設施 | 內政 | 見 §4.6 各設施前置 | 2 AP、金 見 §4.6 | 該城新增／升級一級設施（施工 1–2 季） | `admin`（工期 −1 若 `admin ≥ 75`） |
| `INT-LEV` | 徵兵 | 內政 | `levy_pool ≥ m`、裝備規則見 §4.7 | 1 AP、金 `m × 單價` | 於該城成立／補充一單位（`m ≤ levy_max`） | `lead`（訓練品質：`morale_max += (lead−50)/10`） |
| `INT-SHP` | 造船 | 內政 | `harbor = 1`、`dock ≥ 1` | 1 AP、金 90 | `shipping += 12`（上限 `Σ ship_cap`） | `admin`；`role = admiral` 時 +25% |
| `INT-CRV` | 騎行劫掠 | 內政／軍事 | 敵境或邊境、己方騎兵在場 | 2 AP | §4.10 劫掠公式（`pop −6%`、`dev_c −4`、得 `loot`） | `lead`（`loot ×(0.8+lead/200)`）；`might ≥ 70` 時 `unrest +3` 對我方 |

### 8.2 人事（PER，9）

| 代碼 | 指令 | 分類 | 前置條件 | 消耗 | 效果 | 執行者能力的影響 |
|---|---|---|---|---|---|---|
| `PER-SCP` | 搜索在野 | 人事 | 該據點有 `home` 為它的在野人物 | 1 AP、金 10 | 列出並可接觸該地人物（名單依 `intel` 完整度） | `charm`（可見名單長度 `3 + charm/25`） |
| `PER-REC` | 登用 | 人事 | 非本季已拒同一使者 | 1 AP、金 `40 + 20 × level` | 依 `P_recruit`（§5.4）；成功後進入本勢力 | `charm`（主要）、`prestige`、`legitimacy` |
| `PER-IMP` | 賞賜 | 人事 | `coin ≥ gift`；每人每年一次 | 1 AP、金 `gift（40–200）` | `loyalty += clamp(gift/20, 1, 10)`；`ambition > 60` 時效果 ×0.8 | `charm`（`(charm−50)/25` 加成）；執行者不可為受賞者本人 |
| `PER-APP` | 任命 | 人事 | 該職位空缺、`level` 符合（§5.2） | 1 AP | 設 `governor`／`role`；立即套用其加成（§4.8、§4.2） | 君主 `charm`（被任命者 `loyalty +2`）；`admin` 決定可同時兼任數（`1 + admin/50` 向下取整） |
| `PER-RAN` | 敘任（升階） | 人事 | 今年未升過、`court_value` 達標 | 1 AP、金 60 | `level += 1`；`loyalty +8`；越級者 `ambition > 60` → `loyalty −6` | 君主 `admin`（避免不滿的閾值放寬 `admin/20`） |
| `PER-RSD` | 流放 | 人事 | `loyalty < 45` 或政治交易 | 1 AP | 人物離隊轉在野；其 `kin` 2 人 `loyalty −4` | `charm`（`rel` 損失 `−(charm−50)/10`） |
| `PER-EXE` | 處斬 | 人事 | 對象為俘虜或叛臣 | 1 AP | §5.5 處斬列 | 執行者 `lead`（軍隊見證：`morale +2`） |
| `PER-REL` | 釋放 | 人事 | 對象為俘虜 | 1 AP、金 20 | §5.5 釋放出列 | `charm`（`rel +12 + charm/10`） |
| `PER-RDM` | 索贖 | 人事／財政 | 對象為俘虜且其勢力存在 | 1 AP | §5.5 索贖列（4 季入帳） | `admin`（談判分期 `+admin/25` 的金額）；`charm`（付款準時率） |

### 8.3 外交（DIP，8）

見 §6.2 的表（前置／消耗／成功率／失敗後果皆在該表）。這裡補執行者欄：

| 代碼 | 指令 | 執行者能力的影響 |
|---|---|---|
| `DIP-CEA` | 停戰 | `charm`：`P +charm/6 − 8`；`wit`：可選「隱含條款」（失敗時 `rel` 損失減半） |
| `DIP-PEA` | 講和 | `wit`：談判官加成——提案方 `willing` 判定時 `+ (negotiator.wit − 50)/10`（§6.2 `willing` 變數），僅影響是否接受、不欺騙 |
| `DIP-ALL` | 同盟 | `charm`（`+charm/8`）、`diplomat` role `+6` |
| `DIP-AID` | 求援 | `wit`（要求規模 `+wit/20` 人/百）、`diplomat` role `+4` |
| `DIP-MAT` | 聯姻 | `charm`（主要）、`legitimacy`（門檻）、`admin`（聘禮減 5%） |
| `DIP-HOM` | 要求行禮 | `lead`（威懾 `+lead/10`）、`legitimacy`（主要） |
| `DIP-MED` | 教廷調停 | `church` 政策（主要）、`charm`（教廷偏好） |
| `DIP-SUB` | 補助金 | `admin`（受方效果持續 +2 季 若 `admin ≥ 70`） |

### 8.4 軍事（MIL，6）

| 代碼 | 指令 | 分類 | 前置條件 | 消耗 | 效果 | 執行者能力的影響 |
|---|---|---|---|---|---|---|
| `MIL-MOV` | 移動 | 軍事 | 軍隊有將領（§5.8）、每軍每季 ≤ 2 次 | 1 AP、糧 | 沿相鄰邊移動（成本見 §3.3、§7.4）；進入敵格觸發會戰 | `lead`（`mov += clamp(lead/25 − 2, 0, 2)`）、`wit`（脫離接觸不付代價） |
| `MIL-INV` | 出征 | 軍事 | 補給可行（`supply ≥ 25`）、兵數 ≥ 300、目標未處於停戰或聯姻凍結（§6.1b）、該軍本季未逾行動上限（§2.6） | 2 AP、金 60 | 一次移動＋可選會戰／圍城；出發後該軍本季 `order` 消耗照 §4.7 | `lead`（可行軍半徑 +1 若 `lead ≥ 75`）；`might`（首輪傷害 +5%） |
| `MIL-SIG` | 圍城／攻城 | 軍事 | 相鄰、軍隊在城外 | 2 AP（另可加 1 AP 下達強攻 `assault`，破牆 ×1.25，§7.6） | 進入 `invested` 並推進 `siege_timer`／`dur`（§7.6） | `lead`（計時器推進）、`admin`（砲兵與工兵效率）、`role = engineer` |
| `MIL-BTL` | 會戰 | 軍事 | 與敵軍同格或相鄰且雙方同意（AI 可拒絕→退卻） | 2 AP | 進入獨立戰場（§7）；結果寫回大地圖（§7.9） | `lead`（士氣上限）、`wit`（先手）、`might`（傷害） |
| `MIL-RET` | 撤退 | 軍事 | 非包圍狀態 | 1 AP | 退回己方據點；該軍 `morale −4`、`supply` 重算 | `wit`（有秩序撤退：`morale −2` 而非 −4） |
| `MIL-CRN` | 加冕 | 軍事／儀式 | 控制 `coronation` 據點（蘭斯／威斯敏斯特）、教會關係 ≥ 50 | 3 AP、金 250、需 1 季不可動兵 | `legitimacy +8`（§2.5）、`prestige +5`、_all_ 附庸 `loyalty +5` | `charm`（`+clamp((charm−50)/20, 0, 3)` 額外 `legitimacy`） |

### 8.5 計略（STR，6）

見 §6.5 的表；執行者欄統一為：**執行者 `wit` 為主要變數、`role = spymaster` 時 `+8`、失敗時執行者 `loyalty −3`**。個別差異：

| 代碼 | 指令 | 額外執行者細節 |
|---|---|---|
| `STR-SED` | 勸降 | 執行者 `charm` 以 `(commander.charm)/3` 進入統一式 `P_surrender`（§5.4，§6.5 不再另立公式）；`level` 需 ≥ 目標 `level −1` |
| `STR-SOW` | 離間 | `wit`（主要）；目標 `wit` 對抗；`loyalty` 低的使者易被反將 |
| `STR-COU` | 反間 | `wit`（主要）；`intel_level ≥ 2` 才可用 |
| `STR-RUM` | 流言 | `charm`（傳播範圍 1–2 格）；`admin ≥ 60` 可同時兩格 |
| `STR-INC` | 煽動 | `charm`（對市民：`+charm/6`）、`legitimacy`（宣稱強度） |
| `STR-NIT` | 夜襲 | `lead ≥ 55` 或 `wit ≥ 65`（見 §6.5）；`might ≥ 70` 的將領首輪 `atk +10%` |

### 8.6 指令的通用規則（供實作與驗收）

1. **每個指令都必須有可見的回饋訊息**（成功／失敗／數值變化），且寫入 `log`（§14.4 的確定性依賴它）。
2. **不可執行的指令要顯示原因**（例如「本季該城已開發」「情報不足」「金不夠」），不能只把按鈕灰掉不說明。
3. **AP 不足時指令不可選**；`MIL-*` 另受每軍行動上限（§2.6、§8.4）。
4. **AI 使用同一組指令**（§9.4：AI 不作弊＝同一指令集＋同一公式，只有難度係數不同）。
5. 每個指令都要能被 `trace.md` 的驗收 ID 涵蓋（原型不做的以「原型不做」標明）；`speccheck` 會檢查 §8 的代碼是否全部出現在 `trace.md`。
