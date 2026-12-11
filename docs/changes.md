# changes.md — 規格變更紀錄

考題 §6：核准後修改規格要在此記錄「改了什麼、為什麼」；改驗收門檻需先徵得使用者同意。**核准前**的審查循環（v1→v2→v3）也記錄在此，方便對照 tag。

## v1 → v2（tag `hundred-plan` → `hundred-plan-v2`，2026-12-10）

| 變更 | 原因 |
|---|---|
| 用字檢查以 `big5check.js`（Big5 全集比對）取代 `langcheck.js`（人工小字表），全專案簡體歸零 | 核准檢查用全域字集揪出 langcheck 漏網的罕用音譯字（缽、鄰、攝一類） |
| 刪除 `tools/` 下 `_` 前綴暫存檔 | 使用者指示；`_*` 已入 `.gitignore` |
| langcheck 漏抓原因：字表是**列舉的錯字表**而非完整字集 | 教訓寫入 big5check 檔頭與 progress §4 |

## v2 → v3（tag `hundred-plan-v3`，2026-12-10，**遭退回**：17 項意見見下節）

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

**v2 → v3 的驗收門檻有沒有改？**——改了三條的**語義**（U02 加「成功執行一次＋狀態變化符合 §8」、M04 區分非法/被拒、M05 加連續待機上限），屬「把可鑽的門檻寫嚴」，未放寬任何數字門檻；M09 的 <2% 是**算錯**，改為正確的 16.8%（偵測力說明，非門檻鬆緊）。

## v3 → v4（tag `hundred-plan-v4`，2026-12-11，**遭退回**：7 項意見見下方 v5 節）

使用者退回 v3：上一輪 17 項約半數落地，其餘未修完或修出新問題，並補四個新主題（肖像、存檔、響應式版面、宗教）。本輪逐項處理，逐項自查工具 `tools/_gap6.js`（當時 52 項，涵蓋審查的每一小項）回報 **0 gaps**——但 v4 審查指出其中 2 項其實沒做（見下方 v5 節），說明「清單 0 gaps」不等於逐項核對完成：

| # | 變更 | 動到的檔案 |
|---|---|---|
| 1 | 講和方向修正：`DIP-PEA` 的接受式改名並**反號**（`willing_X = 50 − battle_record(X) + …`，**戰況越差越願意簽**），補提案方條款價值 `clause_value(A) ≡ clause_gain(c, A)` 的定義與兩個可成／可敗算例（布勒蒂尼成、特魯瓦 52.5 < 55 拒）；08:40 的裸 `score`、02 章的 `peace_score`、驗收 F20 全部改讀 `willing` | design/06、design/08、design/02、acceptance F20 |
| 2 | `MIL-INV` 前置條件補上「停戰期 ＋ 聯姻後 8 季不得攻擊對方」；破約罰**四套統一成一套**（§6.1b 為唯一定義，06:28／10:123／changes 只引用） | design/08、design/06、design/10 |
| 3 | 戰鬥按 §7.5 重算 §7.10：反擊 `m_eff = 492`、三輪後騎兵士氣 ≈ 67、純長弓**第 8 輪**潰逃（13 章 B-09 門檻同步改為 8 輪）；07:219「每輪扣衝鋒失利 −6」改為**每場一次**；雨天泥濘衝鋒三處（07:62/63/134）統一為「`rain` 射擊 ×0.5／`mud` 騎兵 `mov −1`、衝鋒 ×0.4、潰逃額外損 5%」；射擊下限改 `max(1, floor(0.2×men))`；驗收 F24 改 492／8 輪、B07 損失方向與 13 章 B-07 對齊 | design/07、design/13、acceptance F24/B07 |
| 4 | 勝利條件：`burgundy_free` 不存在改為資料實有的 `burgundy_east`，勃艮第王國勝利照 §2.8.3 為「控制 ≥ 10 個 `region ∈ {lowlands, burgundy_east}` 的據點」（資料檔兩區合計 **11** 個，門檻取 10 才可達；資料沒有 `fre_comte` 這一區）；BERWICK 的 `region` 由 `england` 改為 **`scotland`**（蘇格蘭勝利條件直接查 `region = scotland`，不再寫例外）；13 章「目標分」統一為 `goal_score`／`score(f)` | data/settlements.json、gen_data、design/02、design/13 |
| 5 | AI：兜底改看**正規化前的原始分數**（clamp 0–100 後 `< 0` 永不成立）；09:63「分差 > 25 不會翻轉」的例子改正（100×0.75 = 75 < 70×1.25 = 87.5，會翻轉）；`threat(me) > 65` 的 +12 與 §6.6 反霸權方向一致（唯一定義在 §6.6，§9 只引用） | design/09、design/06 |
| 6 | 重複公式清掉：勸降只留 §5.4 `P_surrender`（06:73 改引用）、charm 一律 `/3`（08:65 的 `charm/4` 作廢）、`arms_prod` 改為引用 `rules.json arms`（04:134 的 0.6/2 作廢）、修補城牆 `dur` 規則回到 §8 `INT-FOR`；07:158「14 季對應加萊 11 個月」換算改正（11 個月 ≈ 3–4 季） | design/05、design/06、design/08、design/04、design/07 |
| 7 | 封鎖：R2（NORFOLK）不再標 `channel`（只在 `north_sea` 港口名單）、GUIINES 維持 `harbor = 0` 並**從 `rules.json.sea.zones.channel.ports` 移除**（它是內陸城堡 `kind = castle`，不是航線端點；`speccheck` 新增 `SC-G04` 檢查「各區港口清單必須 `harbor = 1`」）、`own_ships`／`foe_ships` 在 §3.6 給唯一定義 | rules.json、gen_data、design/03 |
| 8 | 檢查器補強（兩個破壞都寫成自我測試 `tools/speccheck_selftest.js`，驗收 ST 群會跑）：(a) **定義口徑收緊**——只有「`name = …`／詞條式 `name：`」與「定義表整格只有 `name`」算定義，加上資料檔欄位名來源，刪掉 `ransom_base` 定義式現在會紅；(b) **SC-C02b** 逐列檢查指令覆蓋表的驗收欄非空（或寫「原型不做」），清空 `INT-TAX` 那列會紅 | tools/speccheck.js、tools/speccheck_selftest.js、tests/run.js、acceptance ST 群 |
| 9 | 人物：PEMBROKEA 卒年改 1348（deeds 當時未改，v5 補）；`appear` 全部填實（剩 0 筆為 0，含 RICHARDII／HENRYIV／GAUNTJOHN／EDWARDPR 等 1337 開局未滿 15 歲者，speccheck 加「劇本開始年 < birth+15 時 `appear` 不可為 0」）；7＋1 個佔位名查得出處者改正式名、查不到改標虛構；38 位中文名夾拉丁字母全部改完整中文譯名；Boucicaut 三筆確認重複 → 合併為 `BOCICAUJ`（人物 257，A01/A12 實測值同改） | gen_chars、data/characters.json、design/11、acceptance A01/A12/U05 |
| 10 | 研究：《三國志 IX》**戰場形態改查證**——中英條目都指向「單一大地圖上直接會戰」（中文條目原話「採用單一大地圖模式」），舊文「獨立戰棋戰場（高）」查無可靠出處，已改掉並把該舊說法降為低確信度；3.4 對照表與本專案取捨同步說明「戰場不跟 9 代、改採 6–8／10 代獨立戰場」的理由。03-conclusions「异端」→「異端」；1438 改「布爾日國事詔書」 | research/01、research/03、research/02 |
| P | 肖像：A05 改為**比較畫出來的圖**（`tools/portfit.js` 渲染 64×64→縮 32×32，比色差 > 24 的像素比例），門檻 `X = 8%`／`Y = 12%` 訂定理由寫進 acceptance A05 節末；同勢力且**同一劇本時間窗**（`start_year .. start_year + T_limit/4`）共存的兩人必須在四個 silhouette 欄差 ≥ 2 項（v3 的 282 對 → 0 對），髮色依該時間窗年齡反映；每勢力一張總表 `hundred/_port/<faction>.png`，最像的 5 對與分辨方式記在 progress §8。實測：X 最小 11.13%、Y 最小 12.79%、輪廓違規 0 | design/12、data/rules.json、tools/portrait.js、tools/portfit.js、tools/portcheck.js、acceptance A05 |
| S | 存檔：§14.8 新增「存檔／讀檔」規格（畫面 S10 ＋ 入口在 §12.2 與頂欄／`F5`／`F7`；頂層 10 欄；自動存檔時機；覆蓋確認；戰場中可存但不含未結算的棋盤中間態）；`localStorage` 鍵帶前綴 `hundredlys.`；`file://` 下 `localStorage` 與剪貼簿可用性要實測，剪貼簿不可用就改用可全選複製的文字框。驗收新增 D07–D11（存檔→重新整理→讀檔雜湊相同、匯出→匯入雜湊相同、壞檔不改局面、版本不符提示、1415 第 120 季 ≤ 400 KB） | design/14、design/12、acceptance D 組、trace |
| R | 響應式版面：§12.8 成為版面規格**唯一定義處**（地圖區伸縮、側欄／資訊卡錨定可收合、像素仍整數倍繪製、最小 1280×720、支援 16:10／16:9／21:9、小於最小值改捲動、支援瀏覽器清單）；12 章補 1920×1080 與 1280×720 兩張配置；驗收 U12 以無頭瀏覽器在 5 種解析度量元素邊界框（頭等信息完整、不裁切、不重疊），各存截圖人工看過 | design/12、acceptance U12、trace |
| RE | 宗教：三個量（`piety` 三檔 70/50/30、`church_rel` 0–100、`papal_loyalty` −100～+100）在 §6.7 定義值域／存在處／漲跌，「church × 6」作廢；`papal_loyalty` 初始值進資料（`factions.json` 的 `curia.papal_loyalty_init`，含 `seats`、`seat_of_scenario`）；大分裂 1378–1417 兩座位並存，**1415／1429 教廷已在羅馬**（1417 康士坦斯會議後，亞維儂只是教廷領地）→ 劇本說明與旗標改寫；絕罰補完整（誰發動、條件、五項效果、8 季持續、獻金／和解／贖罪解除）；1337 劇本只留 `great_schism`（移除重複的 `papal_schism`）；「宗教裁判／異端」由「若實作」改為明確**原型不做**（R05）；新增驗收 **R01–R04**（`DIP-MED` 門檻、大分裂減半、`MIL-CRN` 門檻、絕罰效果）與 **A13**（宗教資料就緒），trace 已挂 ID | design/06、design/10、gen_data、rules.json、acceptance A13/R 組、trace |

**v3 → v4 的驗收門檻有沒有改？** 有四處改動，其中 1 處屬於**放寬**，需使用者確認：(1) 13 章 B-09 的長弓潰逃輪數由 5–7 輪改為**第 8 輪**（原門檻按舊算例，代入 §7.5 後不成立）；(2) A05 的 X／Y 由 5%／7% 提高到 **8%／12%**（改測畫出來的像素後實測最小值 11.13%／12.79%，門檻跟著提高、沒有放寬）；(3)「同劇本會同時登場」的計算由「開局那一年」改為**整個劇本時間窗**，同組配對 2,322 → 3,646 對（更嚴）；(4) acceptance 的「宗教裁判／異端」由「若實作」改為「原型不做」（原本不可驗）。其餘皆為補定義、改名稱或加檢查，未動數字門檻。

## v4 → v5（tag `hundred-plan-v4` → `hundred-plan-v5`，2026-12-11，**已核准**）

核准同時記錄使用者留下的一項後續指示（**不改規格**，留給 M4 美術階段）：肖像膚色依人物出身地區設定（英法貴族不要出現深棕膚色）、服裝顏色依身分與勢力區分；做法與現況數據記在 `docs/progress.md` §7。

使用者退回 v4：多數落地、兩個破壞性自測確實會 FAIL，但 7 項未修完或屬新問題。本輪**逐條對審查原文**核對（不再只照自己的清單），並把兩項漏網改成會紅的檢查：

| # | 審查意見（原文摘要） | 修正 | 檔案 |
|---|---|---|---|
| 1 | PEMBROKEA 的 `death` 已改 1348，但 deeds 仍寫「1384 卒」 | deeds 改「1348 卒」；另把「deeds 裡的年份不得晚於本人卒年」做成全資料檢查（`tools/_gap6.js` V1b：257 位全檢，違規 0），避免同類失同步再發生 | gen_chars、data/characters.json |
| 2 | HARRINGC 的 `zh` 仍是「哈里奇伯爵？」；`en` 改成 Jean VI, Count of Harcourt，但其生卒 1342–1388 與資料 1380–1440 對不上，中文名也不是 Harcourt 的譯名 | 查證：Jean VI d'Harcourt（1342–1388）屬法方將領，與本筆設定（英方、1420 年代加萊艦隊與私掠船東）無關 → 依規則「查不到出處就改標虛構並取正式名字」：定名「哈里奇的托馬斯／Thomas of Harwich, privateer captain of the Calais fleet」，`historical = false`，`notes` 記錄理由 | gen_chars、data/characters.json、design/11、acceptance A12 |
| 3 | GUIINES 的 `harbor = 0` 卻仍列在 `rules.json.sea.zones.channel.ports`（上一輪第 7 項沒修） | 從 channel 港口清單移除（`kind = castle` 的內陸城堡，不是航線端點）；新增 **`SC-G04`**「各海區港口清單必須 `harbor = 1`」＋破壞性自我測試 **`ST-D3`**（放回去會紅）；acceptance **A08** 加註同一檢查 | gen_data、data/rules.json、tools/speccheck.js、tools/speccheck_selftest.js、acceptance A08 |
| 4 | `04-economy.md` 第 100–102 行「修補城牆（`INT-FOR` 的 `dur` 規則，唯一定義）」同一行重複三次 | 去重，只留第 100 行；`_gap6.js` V4 加做「相鄰重複行」掃描（04 章 0 處） | design/04 |
| 5 | GAUNTJOHN 的 `en` 是「John of Gascoigne, Duke of Aquitaine」，應為 John of Gaunt, Duke of Lancaster | `en` 改正（`zh`「剛特的約翰」與 deeds「蘭開斯特公爵」本來就對，只有 en 錯） | gen_chars、data/characters.json |
| 6 | changes.md 第 4 項寫勃艮第勝利「湊到 ≥ 14（低地 6 ＋ 勃艮第東 5 ＋ fre_comte 等）」，但 §2.8.3 實際是「兩區合計 11 個、門檻 10」，也沒有 `fre_comte` 這一區 | 變更紀錄改成引用規格實值：「控制 ≥ 10 個 `region ∈ {lowlands, burgundy_east}` 的據點（資料兩區合計 **11**，門檻取 10 才可達；資料沒有 `fre_comte` 這一區）」，不再寫「湊到 ≥ 14」 | changes.md（本檔） |
| 7 | `hundred/tools/GAPNOW.txt` 是自用的缺口清單，卻被 commit 進專案 | `git rm` 移出版控（`hundred/tools/_*` 已在 `.gitignore`，一次性輸出與探索腳本不進 repo）；自查結果改記在 `docs/progress.md` §9，檢查工具本身（`tools/_gap6.js`）可隨時重跑，本輪新增 V1–V7 七項 | tools/GAPNOW.txt（刪除）、docs/progress.md |

**本輪動的檢查器**：speccheck 由 78 → **79 項**（新增 `SC-G04`），破壞性自我測試由 2 → **3 案**（新增 `ST-D3`，並讓自測支援破壞 `data/`）。
**v4 commit 訊息的教訓**：訊息寫「GAPNOW 0 gaps/52」，但第 1、3 項是上一輪就列出卻沒做的事——清單自報 0 不等於逐項核對完成。故本輪改成 (a) 以審查原文逐條比對、(b) 把漏網的兩項變成會紅的檢查（全資料 deeds 年檢、`SC-G04`＋`ST-D3`）。
**驗收門檻有沒有改？** 只有補充、沒有放寬：A08 加註「海區港口清單必須 `harbor = 1`」（更嚴）；A12 的實測數字隨 HARRINGC 改標虛構更新為史實 191／虛構 66（門檻 60%–90% 不變）。其餘都是資料、名字、文字與檢查器修正，未動任何數字門檻。

