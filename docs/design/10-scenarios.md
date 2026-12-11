## 10. 劇本與事件

### 10.0 三本劇本總覽

| | 劇本一 | 劇本二 | 劇本三 |
|---|---|---|---|
| 起始 | **1337 春**（T1 = 1337 春） | **1415 夏**（登陸前） | **1429 春**（奧爾良之圍第 2 季） |
| 主題 | 開戰：封建糾紛變成王位戰爭 | 雙王政的巔峰前夜 | 轉折：正統性與聖女 |
| `T_limit`（季） | **240**（60 年，至 1397） | **120**（30 年，至 1445） | **96**（24 年，至 1453 秋） |
| 登場人物（在世且已登場，§11.1） | 59 | 109 | 118 |
| 其中可指揮（`level ≥ 2`）的將領 | 59 | 105 | 109 |
| 可指揮人數最少／最多的可玩勢力 | 勃艮第 3／英格蘭 16 | 布列塔尼・弗蘭德斯 3／英格蘭 36 | 布列塔尼 3／法蘭西 35 |
| 可玩勢力 | 7（英、法、勃艮第、布列塔尼、蘇格蘭、卡斯提爾、弗蘭德斯） | 7（同） | 7（同） |
| 非可玩持有者 | 教廷（Avignon）、阿拉貢／馬約爾卡（Montpellier）、納瓦拉（2 城） | 教廷（Avignon）、納瓦拉（2 城） | 教廷（Avignon）、納瓦拉（2 城） |
| 特殊規則開關 | `breton_succession = on`、`black_death_window = 1347–1351` | `dual_monarchy = on`、`paris_uprising_1436 = armed` | `joan_chain = armed`、`coronation_objective = on` |

**`T_limit` 的理由**：以「該劇本的史實階段長度」為準再加 20% 緩衝（劇本一 60 年涵蓋到 1396 Isabeau 婚禮前的相對穩定期；劇本二 30 年涵蓋 1415–1445 的英格蘭崩盤；劇本三 24 年正好到 1453 卡斯蒂永）。到達 `T_limit` 時用計分判定（§13.4），避免「永遠打不完」。

### 10.1 劇本一：1337（開戰）

| 勢力 | 據點數 | 據點 | 初始軍隊（人／將） | 目標（§2.8） |
|---|---|---|---|---|
| 英格蘭 | 16 | London、Winchester、Windsor、Southampton、Bristol、Gloucester、Oxford、Chester、Nottingham、York、Newcastle、Berwick、Bordeaux、Bayonne、La Rochelle、Agen | 3 軍：北邊 1,400（York）／西南 1,800（Bordeaux）／本島預備 1,200 | 主張王位：拿 Calais＋Paris＋Reims，或條約勝利 |
| 法蘭西 | 42 | Calais、Guînes、Boulogne、Saint-Omer、Amiens、Abbeville、Saint-Quentin、Cambrai、Arras、Paris、Saint-Denis、Reims、Soissons、Laon、Troyes、Montereau、Rouen、Harfleur、Arques、Caen、Bayeux、Saint-Lô、Coutances、Cherbourg、Mont-Saint-Michel、Évreux、Orléans、Jargeau、Meung、Chartres、Dreux、Bourges、Tours、Chinon、Poitiers、Angoulême、Limoges、Périgueux、Nevers、Toulouse、Carcassonne、Marseille | 4 軍：北方 3,200（Paris/Amiens）／諾曼第 2,000（Rouen）／西南 2,400（Poitiers）／南方 1,200（Toulouse） | 收復＋加冕；把英王趕下海 |
| 勃艮第（卡佩系） | 5 | Dijon、Salins、Gray、Besançon、Pontarlier | 1 軍 1,100（Dijon） | 仲裁者：在英法之間取得低地與東部霸主地位（此時為法王封臣，`vassal` 關係） |
| 布列塔尼 | 6 | Nantes、Rennes、Vannes、Saint-Malo、Guingamp、Brest | 1 軍 900（Rennes） | 存活；1341 繼承戰爭會把它切一半 |
| 弗蘭德斯公社 | 5 | Lille、Ghent、Bruges、Ypres、Sluis（`overlord = france`） | 2 軍：市民 1,300（Ghent）／口岸 700（Sluis） | 羊毛貿易 ≥ 0.7 ＋ 四城不失 |
| 蘇格蘭 | 5 | Edinburgh、Stirling、Perth、Aberdeen、Glasgow | 1 軍 1,500（Edinburgh） | 獨立＋古老同盟存續 |
| 卡斯提爾 | 3 | San Sebastián、Bilbao、Burgos | 1 軍 1,200（Burgos） | 比斯開海權＋口岸＋財政 |
| 納瓦拉（AI） | 2 | Pampelune、Saint-Jean-Pied-de-Port | 600 | 在兩王之間漲價 |
| 阿拉貢／馬約爾卡（AI） | 1 | Montpellier | 500 | — |
| 教廷（非領地行為者） | 1 | Avignon | — | 調停、絕罰、什一稅 |

- 開局事件（前 4 季）：`E-1337-confiscation`（法王沒收吉耶納，玩家若為英王可選：接受行禮／宣稱王位／先取加萊）；`E-1337-auld-alliance`（蘇方要求英王證明「誰是蘇格蘭的宗主」）。
- 劇本一的設計意圖：**讓玩家在 10 季之內學會「跨海 + 圍城 + 補助金」**（1340s 的史實節奏：補助金買同盟、Sluys 制海、Crécy 野戰、加萊圍城）。

### 10.2 劇本二：1415（阿金庫爾前夕）

| 勢力 | 據點數 | 據點（與 1337 的差異以 ※ 標） | 初始軍隊 |
|---|---|---|---|
| 英格蘭 | 16 | 本島 12 ＋ Calais、Guînes、Bordeaux、Bayonne ※（Harfleur 尚未佔領） | 2 軍：遠征軍 2,600（Southampton，Henry V 親征）／西南 1,400 |
| 法蘭西 | 37 | 北：Boulogne、Saint-Omer、Amiens、Abbeville、Paris、Saint-Denis、Reims、Soissons、Laon、Troyes、Montereau；諾曼第 10；盧瓦爾 8；西南 4（Poitiers、Angoulême、Limoges、Périgueux）；南 4（Nevers、Toulouse、Carcassonne、Marseille） | 5 軍：王室 3,400（Paris）／諾曼第 2,600（Rouen）／Dauphiné 1,800／南方 1,200／邊境 900；`civil_war = armagnac_burgundy`（Armagnac 派控制政府，`legitimacy −10`） |
| 勃艮第 | 8（＋5 封臣） | Dijon、Salins、Gray、Besançon、Pontarlier、Arras、Saint-Quentin、Cambrai ＋ 弗蘭德斯 5 城為封臣 | 2 軍：1,600（Lille 一帶）／1,000（Dijon）；`stance = neither`（1419 前不參戰，AI 只在接受 `DIP-SUB` 時出兵） |
| 布列塔尼 | 6 | 同 1337（John V，`stance = neither`，1420 後親英） | 900 |
| 弗蘭德斯 | 5（封臣） | 同 1337，`overlord = burgundy` | 1,200 |
| 蘇格蘭 | 5 | 同 1337（`auld_alliance = active`，1418–1424 派遠征軍 2,200） | 1,700 |
| 卡斯提爾 | 3 | 同 1337（Henry III；`trastamara_rivalry = on`，與阿拉貢爭霸） | 1,300 |
| 納瓦拉（AI） | 2 | 同 1337（Charles III the Noble，中立） | 600 |
| 教廷 | 1 | Avignon（1417 康斯坦斯會議後教宗已.return 羅馬，亞維儂僅為教廷領地；1415/1429 劇本的教廷＝羅馬 obedience，亞維儂 obedience 只存於 1378–1417 的 1337 劇本） | — |

- 開局事件：`E-1415-harfleur`（圍城＋疫病，§2.1 的實際展示）；`E-1415-agincourt`（若玩家在 1415 秋與法軍主力遭遇，戰場地形自動給 `mud` ＋狹窄正面，研究 02 §1，高）；`E-1418-paris-burgundian`（勃艮第奪巴黎 → 法王遷都 Bourges，`legitimacy −5`）。
- 劇本二的設計意圖：**英王有 12 季的時間窗口**（Henry V 的健康／士氣／補計），玩家要在「打一場決定性的會戰」與「慢慢啃諾曼第」之間抉擇；法王的勝負手是撐到 1420 之後的正統性反撲。

### 10.3 劇本三：1429（奧爾良之圍）

| 勢力 | 據點數 | 據點 | 初始軍隊 |
|---|---|---|---|
| 英格蘭（雙王政） | 26 | 本島 12 ＋ Calais、Guines、Bordeaux、Bayonne ＋ 諾曼第 10（Rouen、Harfleur、Arques、Caen、Bayeux、Saint-Lô、Coutances、Cherbourg、Mont-Saint-Michel、Évreux） | 4 軍：奧爾良圍軍 4,800（Suffolk）／諾曼第守備 3,600／巴黎駐軍 2,400（Bedford）／西南 1,500 |
| 法蘭西（瓦盧瓦，「布爾日王國」） | 19 | Orléans、Jargeau、Meung、Chartres、Bourges、Tours、Chinon、Poitiers、Angoulême、Limoges、Périgueux、La Rochelle、Nevers、Toulouse、Carcassonne、Montpellier、Marseille、Boulogne、Saint-Omer | 3 軍：盧瓦爾 2,900（含 Dunois、La Hire、Xaintrailles）／中部 1,600／南方 1,100；`legitimacy = 38`（未加冕） |
| 勃艮第 | 15（＋5 封臣） | Dijon、Salins、Gray、Besançon、Pontarlier、Arras、Saint-Quentin、Cambrai、Amiens、Abbeville、Reims、Soissons、Laon、Troyes、Montereau | 3 軍：低地 2,000／香檳 1,400／東部 1,200 |
| 布列塔尼 | 6 | 同 1337（`stance = neither`，1435 後倒向法） | 900 |
| 弗蘭德斯 | 5（封臣） | 同 1337 | 1,100 |
| 蘇格蘭 | 5 | 同 1337（在法遠征軍 2,200 已存在，計入法軍序） | 1,500 |
| 卡斯提爾 | 3 | 同 1337 | 1,200 |
| 納瓦拉（AI） | 2 | 同 1337 | 500 |
| 教廷 | 1 | Avignon | — |

- 特殊開局狀態：**奧爾良處於 `invested`**（圍軍 4,800 vs 守軍 1,200＋市民，`siege_timer = 2`）；巴黎在英軍手中（`owner = england`，`unrest = 55`）；蘭斯在勃艮第 sphere（`owner = burgundy`）→ **法王的加冕必須先打通通往蘭斯的路**（1429 的史實行軍，研究 02 §1，高）。
- 劇本三的設計意圖：**24 年倒數**（到 1453），法方玩家要在 8–20 季內解奧爾良→加冕→（可選）保住貞德；英方玩家要在 Henry V 已死、貝德福德攝政的限制下（`AP −1`、`legitimacy` 依賴條約）守住雙王政並在 1435 之前讓勃艮第不倒戈。

### 10.4 事件清單（49 條；`data/events.json`）

每條欄位：`id`、`year`（觸發年／條件）、`title`、`desc`、`options[]`、`effects[]`、`hist`（史實／虛構／改寫）、`branches`。以下為清單（★＝有分岔的chains）：

| # | id | 年 | 觸發 | 選項與結果（摘要） | 標記 |
|---|---|---|---|---|---|
| 1 | `E-1337-confiscation` | 1337 | 劇本一開局 | 法王沒收吉耶納：英王（a）行禮（`legitimacy −5`、得 300 金）（b）宣稱王位（開戰正當、`prestige +5`）（c）拖延 | 史實 |
| 2 | `E-1337-auld-alliance` | 1337 | 蘇格蘭存在且英蘇相鄰 | 蘇法同盟自動成立；蘇方若拒絕 → `rel −15` | 史實 |
| 3 | `E-1340-subsidies` | 1339–40 | 英王 `coin ≥ 600` | 對盧森堡／弗蘭德斯發補助（`DIP-SUB` 免費一次）；破產風險（`debt +1`） | 史實 |
| 4 | `E-1340-sluys` | 1340 | 英法交戰＋海峽航線 | 海權一次性轉移給英（`sea_control(channel) = 0.8`） | 史實 |
| 5 | `E-1341-succession` ★ | 1341 | 布列塔尼公爵死（劇本一開局後 4 年） | 蒙福爾 vs 布盧瓦：國家分裂，玩家若為其中一方 → 消滅另一派；旁觀方 `unrest +10` | 史實 |
| 6 | `E-1346-crecy` ★ | 1346 | 英軍在皮卡第且法軍主力追擊 | 強制會戰地形（斜坡＋狹窄正面）；失敗方 `war_weariness +12` | 史實 |
| 7 | `E-1347-calais` | 1347 | 加萊被圍 ≥ 8 季 | 陷落特例（`dur = 0` 事件化）＋英方殖民（`order +10`、`pop −20%`） | 史實 |
| 8 | `E-1348-blackdeath` ★ | 1347–1351 | 全局 | `pop ×0.65` 分兩季；`wage_inflation`（物價/工資上升，`yield_coin ×1.05` 但 `upkeep ×1.15`）；`legitimacy −5`（教會無力） | 史實 |
| 9 | `E-1351-labourers` | 1351 | 黑死病後且英王存在 | 法令：（a）頒布（`order +6`、`pop_growth −2`）（b）不頒布（`unrest −4`、`coin −40`） | 史實 |
| 10 | `E-1355-etienne-marcel` | 1355–58 | 法王 `legitimacy < 45` 且 Paris 在法 | 三級會議：Paris 由市民控制（`order −15`、法王不得在 Paris 徵稅 4 季） | 史實 |
| 11 | `E-1356-poitiers` ★ | 1356 | 黑太子在普瓦捷一帶與法軍主力相遇 | 法王被俘（進入 §5.5）；`legitimacy −15`、`war_weariness +15` | 史實 |
| 12 | `E-1358-jacquerie` | 1358 | 法北 `unrest ≥ 55` | 農民起義：3 城 `order −10`；鎮壓或讓步 | 史實 |
| 13 | `E-1360-bretigny` ★ | 1360 | 法王被俘或 `war_weariness ≥ 80` | 條約：（a）接受（大阿基坦＋300 萬金分 8 季入帳，法 `legitimacy −10`）（b）拒絕（繼續戰爭，俘虜贖金膨脹） | 史實 |
| 14 | `E-1362-guesclin` | 1362–70 | 法王存在且 du Guesclin 登場 | 任命大元帥：`AP +1`（一年）、所有 `MIL-SIG` 分數 ＋10 | 史實 |
| 15 | `E-1364-auray` | 1364 | 布列塔尼分裂中 | Chandos 勝 → 蒙福爾統一（`breton_succession = off`） | 史實 |
| 16 | `E-1364-charles5` | 1364 | 查理五世繼位 | `admin` 高的君主；稅制改革（`tax` 免擲定 2 年） | 史實 |
| 17 | `E-1367-najera` | 1367 | 卡斯提爾內戰＋黑太子在吉耶納 | 干預：勝則親英卡斯提爾；敗則 Trastámara 上台（`dip_lean = france`） | 史實 |
| 18 | `E-1369-bertrand` | 1369 | du Guesclin 為元帥 | 「避免會戰、收復城堡」AI 指令：法方 `MIL-SIG` 成本 −20%（8 季） | 史實 |
| 19 | `E-1372-larochelle` | 1372 | 卡斯提爾存在且海權 > 0.5 | 海權翻轉；英方跨海補計失敗檢定 ×2（4 季） | 史實 |
| 20 | `E-1377-charles6` | 1377–80 | 法王雙王相繼死 | 攝政開始；`legitimacy −5` | 史實 |
| 21 | `E-1378-schism` ★ | 1378 | 教廷 | 大分裂：兩個教廷；`DIP-MED` 效果減半直到 1417；英方得羅馬系加成 | 史實 |
| 22 | `E-1381-peasants` | 1381 | 英王 `tax ≥ 14` | 農民起義（London `order −18`，`poll tax` 失敗） | 史實 |
| 23 | `E-1382-roosebeke` | 1382 | 弗蘭德斯 `unrest ≥ 60` | 法軍干涉：公社失敗 → `overlord` 強制確立、`trade −0.1` | 史實 |
| 24 | `E-1389-depression` | 1387–92 | 經濟事件 | 物價與貿易衰退（`trade_income ×0.8`，6 季） | 自身知識（中） |
| 25 | `E-1392-insanity` | 1392 | 查理六世 | 「瘋狂王」：`legitimacy −10`、每季 `order −1`、允許 `STR-SOW` 對攝政 | 史實 |
| 26 | `E-1407-orleans` | 1407 | 勃艮第與奧爾良同城 | 刺殺：`rel −30`、內戰旗標、法方 `AP −1`（4 季） | 史實 |
| 27 | `E-1413-cabochiens` | 1413 | Paris 由勃艮第派 | Paris `order −12`、`unrest +15` | 史實 |
| 28 | `E-1413-henry5` | 1413 | 亨利四世死 | 新王：`prestige +8`、`legitimacy +5`、赦免政策（`loyalty +3` 全體） | 史實 |
| 29 | `E-1415-harfleur` ★ | 1415 秋 | 英王圍 Harfleur | 疫病檢定（§2.1）：圍軍 −8%；若陷落 → 英方得 Normandy 門戶 | 史實 |
| 30 | `E-1415-agincourt` ★ | 1415 秋 | 英軍北撤且法軍攔截 | 地形（`mud`、狹窄）＋法軍貴族大量損失：`levy` 上限 −15%（12 季） | 史實 |
| 31 | `E-1417-normandy` | 1417–19 | 英王控制 Harfleur＋Caen | 「逐城」加成：英方 `MIL-SIG` 在諾曼第 −2 AP | 史實 |
| 32 | `E-1418-paris` | 1418 | 勃艮第派在 Paris | 巴黎易手（法王流亡 Bourges，`legitimacy −5`） | 史實 |
| 33 | `E-1419-montereau` | 1419 | 勃艮第與法王會談於 Montereau | 無畏約翰被刺（`rel(burg,fr) = −50`）；可選「調查」（勃方 `prestige −5`） | 史實 |
| 34 | `E-1420-troyes` ★★ | 1420 | 英王控制 Normandy＋Paris | 繼承型和約：英王為繼承人；（a）法王接受（`legitimacy −20`、停戰 12 季）（b）拒絕（內戰狀態、英方 `claim`） | 史實 |
| 35 | `E-1422-dual-monarchy` | 1422 | 雙王死 | 嬰孩亨利六世＋Bedford 攝政（英 `AP −1`、`legitimacy −5`） | 史實 |
| 36 | `E-1424-verneuil` | 1424 | 蘇格蘭遠征軍在場 | 「second Agincourt」：蘇軍指揮官陣亡、蘇 `prestige −8` | 史實 |
| 37 | `E-1428-orleans` ★★ | 1428 秋 | 劇本三開局 | 奧爾良進入 `invested`；法方若 12 季內失守 → `legitimacy −15` 且 `T_limit` 提前 12 季 | 史實 |
| 38 | `E-1429-joan-arrive` ★★★ | 1429 春 | `joan_chain` 且法王未加冕 | （a）接見並給兵（史實：解圍加成）（b）試探後使用（`loyalty` 檢定）（c）拒絕（分歧：無解圍、Orléans 淪陷機率 ↑） | 史實＋分歧 |
| 39 | `E-1429-liberation` | 1429 | 奧爾良解圍 | `legitimacy +12`、全圖法軍 `morale +6`；解鎖 `E-1429-reims` | 史實 |
| 40 | `E-1429-reims` ★★ | 1429 夏 | 解圍後 12 季內且能到 Reims | 加冕（`MIL-CRN`）：`legitimacy +20`、`DIP-*` 全效果 ＋5 | 史實 |
| 41 | `E-1430-capture` ★★★ | 1430 | 貞德在場且與勃艮第軍隊相鄰 | 被俘（勃方得她）；玩家可選（a）贖回（金 400）（b）交換（c）放棄；分歧：贖回則 `joan_survives = on`（虛構走向：她可活到 1440s） | 史實＋分歧 |
| 42 | `E-1431-martyrdom` | 1431 | 貞德在勃/英手中且未贖回 | 火刑：法方 `legitimacy +8`（殉道）、`war_weariness +5` 英方 | 史實 |
| 43 | `E-1435-arras` ★★★ | 1435 | 勃艮第 `prestige ≥ 60` 且英方 `war_weariness ≥ 55` | 阿拉斯：勃艮第倒向法（`rel(fra,burg) +40`、英 `legitimacy −10`）；英方可加價（`coin 600` 延後 8 季） | 史實＋分歧 |
| 44 | `E-1436-artillery` ★ | 1436 | `foundry ≥ 1` 且 year ≥ 1436 | Bureau 改革：`era_mod` 破牆值 22→36（§7.6）、`bombard` 徵募上限 ×1.5 | 史實 |
| 45 | `E-1439-francsarchers` | 1439 | 法王控制 ≥ 8 據點 | 解鎖 `crossbow(francs-archer)`（mov 3）與常備稅（`taille`：`tax` 免擲定，但 `unrest +5`） | 史實 |
| 46 | `E-1440-praguerie` | 1440 | 法王 `legitimacy < 55` | 貴族叛亂：2 城 `unrest +20`、`PER-RAN` 安撫可提前結束 | 史實 |
| 47 | `E-1444-tours-truce` | 1444 | 雙方 `war_weariness ≥ 65` | 長期停戰（16 季）＋曼恩歸法；英 `legitimacy −5`；破棄者依 §6.1b 破約罰（唯一定義） | 史實 |
| 48 | `E-1453-castillon` ★ | 1453 | 法方 `foundry ≥ 1` 且圍 Castillon | 最後會戰（`field_earthwork`＋`handgunner`）；英方敗 → 吉耶納淪陷路徑開啟 | 史實 |
| 49 | `E-1360-routiers` | 1360 起（系統性） | 任一主要勢力停戰結束或破產（`coin < 200`）且軍中有 `free_company` | 付錢遣散（`coin −250`）或放任（兩城 `unrest +8`、`order −5`）；規則見 §4.7 | 史實 |

> 註：#49 按年代屬 1360–1440 的反覆性系統事件（routiers／écorcheurs），為保留 1–48 的引用編號而列於表尾。

**分岔說明的例子（聖女貞德事件鏈）**：
- 史實路徑：`38(a) → 39 → 40 → 41(放棄) → 42 → 43`。
- 分歧 A（她戰死在奧爾良）：`38(a)`＋戰場陣亡 → 無 40 加冕，`legitimacy` 停在 45 → 法蘭西只能走計分勝利。
- 分歧 B（法王拒絕給她兵）：`38(c)` → 奧爾良陷落機率 +30%，英方 `claim` 強化，`T_limit` 不變但英方條約勝利可提前成立。
- 分歧 C（贖回成功）：`41(a)` → 虛構走向「聖女存活至 1440s」：她成為 `charm 95` 的旗手（`loyalty` 固定 90），但 1440 後因政治失勢（`STR-SOW` 目標）。

### 10.5 事件引擎規則（供實作）

1. 事件在**季度結算步驟 6** 檢查；每季最多觸發 2 條（依 `priority` 與 `year` 排序），其餘排隊（避免事件洪水）。
2. 觸發條件只能用已定義的欄位／公式（`year`、`owner`、`unrest`、`legitimacy`、`war_weariness`、`has_unit_type`、`flag`），**不可讀取未定義變數**（`speccheck` 檢查事件檔的欄位白名單）。
3. 每個選項都必須有可見結果與 `log`；不得有「按了沒反應」的選項（考題 §2）。
4. `hist` 欄值為 `史實｜改寫｜虛構`；「改寫」必須附一句改寫理由（例：把 1429 加冕的 7 月壓進同一季）。
5. 事件可產生：`flag`、數值調整、人物狀態（登場／死亡／關係）、據點狀態（`unrest`、`owner`）、解鎖（兵種／設施）。

### 10.6 戰役階段與戰役目標（`phase`／`campaign_objective`，供 §9.1 的 `Value(s)` 使用）

- **階段**：`phase = 1`（開局起第 1–12 季）｜`2`（第 13–32 季）｜`3`（第 33 季起），以劇本起算的經過季數直接計算。
- **目標表**：每劇本一列 7 個目標節點（權威值在 `scenarios.json` 的 `campaign_targets`），依序切成 **階段一＝前 3 個、階段二＝中間 2 個、階段三＝最後 2 個**；`campaign_objective(phase)` 即該階段切片。
- **適用**：任一勢力對「自己不擁有的目標節點」取得時 `Value(s) +2`（§9.1）；已擁有的守方在該節點遭攻時改獲防守加成（`Threat(s) +3`）。目標表以劇本主角視角編列（1337／1415＝英方攻勢、1429＝法方解圍攻勢），但規則對雙方對稱可算。

| 劇本 | 階段一（前 12 季） | 階段二（13–32 季） | 階段三（33 季起） |
|---|---|---|---|
| 1337 | Calais、Guînes、Harfleur | Arques、Bordeaux | Bayonne、Berwick |
| 1415 | Harfleur、Rouen、Caen | Chartres、Paris | Reims、Bordeaux |
| 1429 | Orléans、Jargeau、Meung | Chartres、Reims | Paris、Troyes |

（地名→id：CALAIS／GUIINES／HARFLEUR／ARQUES／BORDEAUX／BAYONNE／BERWICK／ROUEN／CAEN／CHARTRES／PARIS／REIMS／ORLEANS／JARGEAU／MEUNG／TROYES。）


### 10.7 教廷位置與分裂旗標（v4 修正）

| 劇本 | 教廷所在地 | obedience | 旗標 | 說明 |
|---|---|---|---|---|
| 1337 | 亞維儂（Avignon） | `avignon` | `great_schism = pending`（由 `E-1378-schism` 點燃） | 1309 起任教廷居亞維儂；1378 年前**沒有**分裂，故只留一個旗標 |
| 1415 | 羅馬（Rome） | `rome` | `great_schism = on`（1378 起，1417 康士坦斯會議後結束） | 1415 時正處大分裂（比薩會議另立對立教宗），1417 後教廷唯一且在羅馬；**亞維儂其後只是教廷領地**（`papal` 持有的 `city`） |
| 1429 | 羅馬（Rome） | `rome` | `great_schism = off` | 分裂已結束；亞維儂仍為 `papal` 領地，法王對其有實際影響力（`church_rel` 法方 ＋10 起值） |

- 資料層：1337 劇本原本同時帶 `great_schism` 與 `papal_schism` 兩個同義旗標，**保留 `great_schism`**、移除 `papal_schism`（`data/scenarios.json` 由 `gen_data.js` 產生）。
- `factions.json` 的 `papal` 因此帶 `obediences: {avignon, rome}` 兩筆 `papal_loyalty`（§6.8），並用 `seat: 'avignon' | 'rome'` 表示當期座位。
