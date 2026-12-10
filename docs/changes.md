# changes.md — 規格變更紀錄

考題 §6：核准後修改規格要在此記錄「改了什麼、為什麼」；改驗收門檻需先徵得使用者同意。**核准前**的審查循環（v1→v2→v3）也記錄在此，方便對照 tag。

## v1 → v2（tag `hundred-plan` → `hundred-plan-v2`，2026-12-10）

| 變更 | 原因 |
|---|---|
| 用字檢查以 `big5check.js`（Big5 全集比對）取代 `langcheck.js`（人工小字表），全專案簡體歸零 | 核准檢查用全域字集揪出 langcheck 漏網的罕用音譯字（缽、鄰、攝一類） |
| 刪除 `tools/` 下 `_` 前綴暫存檔 | 使用者指示；`_*` 已入 `.gitignore` |
| langcheck 漏抓原因：字表是**列舉的錯字表**而非完整字集 | 教訓寫入 big5check 檔頭與 progress §4 |

## v2 → v3（tag `hundred-plan-v3`，2026-12-10，本次待核准）

使用者 v2 審查提出 17 項，逐項落地（細節＝`review/round3.md` ＋下表）：

| # | 變更 | 動到的檔案 |
|---|---|---|
| 1 | DIP-PEA 改為**各方各自的接受門檻** `accept_A/accept_B`（不再互為鏡像），定義戰績分 `war_score` 與和約條款清單（割地/賠款/釋俘/繼承四類） | design/06 |
| 2 | 停戰補完整規則：預設 8 季、停戰中禁止 `MIL-INV/MIL-SIG`（可行軍）、違約＝`legitimacy −10`＋對方立即開戰；`MIL-INV` 前置加「停戰期與聯姻後 8 季不得攻擊對方」 | design/06、design/08 |
| 3 | 封鎖公式改值域正確式（`sea_control` 以艦隊差相對於**可用艦隊基數**計算，門檻 0.35 可觸發）；`rules.json` 航線與 §3.6 表格逐條對齊（補 NORFOLK 節點、`north_sea` zone） | design/03、gen_data、rules.json |
| 4 | 戰鬥補：**勝負判定**（12 回合結束比 `effective = Σ men×morale/morale_max`；殲滅≥2/3 即勝）、`win_margin` 定義、`cas` 上限改 `max(1, floor(0.45×men))`、**衝鋒**與**伏兵**規則、§7.10 算例重算（`command` 正負號修正、反擊誤用 `lead`→`might` 修正），結果方向與 B-07 門檻一致 | design/07、design/13 |
| 5 | 勝利條件全部改為**狀態可直接計算**：加 `region` 欄（settlements.json）、勃艮第「12 季無法進攻」改「邊境無敵軍且外交上無可行 MIL-INV」、計分「目標分」改為名次比較（§13.4） | design/02、gen_data、settlements.json |
| 6 | AI：四類候選先各自 **normalize 到 0–100** 再排序（式子在 §9.2）；人格權重寫成公式（`aggression/caution/greed/pride` 進入候選分）；`threat` 單一定義（§6.2，§9.1 引用）；`campaign_objective` 在 §10.6 定義（每劇本每勢力的戰役目標表） | design/09、design/10、scenarios.json |
| 7 | 重複公式三選一：勸降以 §5.4 `P_surrender` 為準（§6.5 引用）、修城以 §8 `INT-FOR` 為準（§4.6 只留設施表）、`arms_prod` 以 `rules.json arms` 為準（§4.7 引用）；攻城時間單位統一為「戰場回合」，與季度結算的換算寫明 | design/05、design/06、design/04、design/07 |
| 8–11 | 驗收與檢查器：run.js 未知群組 exit 1＋里程碑感知 SKIP；speccheck 定義檢查改**讀文件**（自家拿掉定義會紅）、C02 查該列真有驗收 ID／「原型不做」、ID 改 `SC-` 前綴且與 acceptance 一一對應（SC-T02）、宣稱未實作的 A04/A10 補實作（battle_years、era 分布）；U02/M04/M05/S05/M09 門檻重寫（M09 偵測力 0.8^8=16.8%） | tools/speccheck.js、tests/run.js、docs/acceptance.md、gen_data |
| 12 | M1 範圍三處統一（plan／15 章／acceptance，含考題 §7 要求的人事與外交基本指令）；S04 與 M1 的 60 季對齊；acceptance 全表加**里程碑欄**；trace 斷鏈與孤兒 ID 補齊（T01–T06 把關） | docs/plan.md、docs/trace.md、docs/acceptance.md |
| 13–14 | 史實修正：CARLOSD2 克雷西戰死（非處決）、PEMBROKEA 改 Aymer de Valence 生卒、KNOLLES→**Robert** Knollys（d.1407）、CLARENCEH 死於 Baugé、FERDII 得阿拉貢王位、BEDIEN 改標虛構、GAUCO/VIANNE 與 CLISSON/CLIOL 去重（rel 改指）、appear 欄補齊；劇本歸屬逐城修正（Mont-Saint-Michel 未失陷、Marseille 歸 Provence 勢力、Montpellier 1349 已歸法、1429 春 Jargeau/Meung/Chartres/Saint-Denis/Dreux 歸英、Lille 1337 屬法王）、§10 據點數改以 scenarios.json 為準 | gen_chars、gen_data、design/10、design/11 |
| 15 | 補停戰期傭兵團失控規則與事件 `E-routiers`（第 49 條）；新增 **§5.1a 板甲普及研究**並反映到 `rules.json armor_era`（1370，`prot −2`）與 §7.5 護甲修正；《三國志》IV/IX 戰場型態確信度降為「低～中」＋理由重寫（條目未寫格子形狀；六角為本專案自己的決定） | research/02、research/01、gen_data、design/07 |
| 16 | 自審補 **round3**（專審 plan/trace/acceptance）；final.md 驗證快照重跑（big5check 取代 langcheck、76 項、49 事件） | review/round3.md、review/final.md |
| 17 | 全篇「齣」（＝出的錯誤轉換：產齣/齣征）改回「出」，並把「齣」加入 big5check 偵測集（Big5 檢查本身抓不到，因為齣是合法 Big5 字） | 全專案＋big5check |

**驗收門檻有沒有改？**——改了三條的**語義**（U02 加「成功執行一次＋狀態變化符合 §8」、M04 區分非法/被拒、M05 加連續待機上限），屬「把可鑽的門檻寫嚴」，未放寬任何數字門檻；M09 的 <2% 是**算錯**，改為正確的 16.8%（偵測力說明，非門檻鬆緊）。
