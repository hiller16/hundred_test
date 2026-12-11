# 英法百年戰爭史實研究（docs/research/02）

用途：世界地圖（據點座標與歸屬）、勢力劇本、兵種與時代變化、人物資料庫的依據。**人物完整屬性見 `data/characters.json`**，本檔只記錄「為什麼這樣歸類」與查證到的關鍵日期。

---

## 1. 時間軸（年份＋事件＋遊戲用途）

來源未標URL者＝自身知識；標 URL 者＝本輪以 Wikipedia API 抓取 intros（見 `04-verification-log.md`）。

| 年 | 事件 | 遊戲用途 |
|---|---|---|
| 1259 | 《巴黎條約》（《亞眠條約》）：英王以法王封臣身分持有阿基坦（來源：`https://en.wikipedia.org/wiki/Treaty_of_Paris_(1259)`，高） | 封建糾紛的結構性起點；`DIP-HOM`（要求行禮）的背景 |
| 1295 | 蘇法「古老同盟（Auld Alliance）」（來源：`https://en.wikipedia.org/wiki/Auld_Alliance`，高） | 蘇格蘭的勝利條件與求援對象 |
| 1302 | 金spur（Kortrijk）：弗蘭德斯步兵擊破法騎 | 「市民長矛兵」兵種的史實依據 |
| 1314 | 法王腓力四世沒收聖殿騎士團；1316–1378 教廷在亞維儂 | 教廷調停、絕罰機制的舞臺 |
| **1337** | 法王腓力六世沒收吉耶納，英王愛德華三世主張法國王位 → 開戰（來源：`https://en.wikipedia.org/wiki/Hundred_Years%27_War`，高） | **劇本一**開局；英王的雙重合法性（King of France 頭銜） |
| 1338–1340 | 愛德華三世與盧森堡、弗蘭德斯、納瓦拉結盟並支付補助金 | `DIP-SUB`（補助金）與反法同盟 |
| 1340-06-24 | **斯呂斯（Sluys）海戰**：英艦隊殲滅法艦隊（來源：同上，高） | 海權規則；英吉利海峽制海權 |
| 1333-07-19 | 哈利頓山（Halidon Hill）：英長弓擊退蘇軍（來源：同上，高） | 長弓對長矛的早期範例 |
| 1346-08-26 | **克雷西（Crécy）**：英軍以長弓＋下馬重騎擊潰法軍（來源：`https://en.wikipedia.org/wiki/Battle_of_Cr%C3%A9cy`，高）；同日 **內維爾十字**：蘇軍入侵英格蘭被殲（來源：`https://en.wikipedia.org/wiki/Battle_of_Neville%27s_Cross`，高） | 戰場範式：斜坡＋圍籬＋射擊階段；蘇格蘭出兵的時機 |
| 1347-08-03 | **加萊（Calais）陷落**，之後成為英國在大陸的釘子與羊毛口岸 | 圍城長度（11 個月）與港口規則的原型 |
| 1347–1351 | **黑死病**自 Marseille 進入法國、1348 夏到英格蘭；歐洲死亡約三分之一到一半（來源：自身知識（中），Wikipedia `Black Death` 條目本輪因 rate limit 未取到 intros） | 事件：人口 −35%、稅基崩、Statute of Labourers |
| 1351 | 英《勞動者法令》管制工資與流動（來源：`https://en.wikipedia.org/wiki/Statute_of_Labourers_1351`，高） | 「人口下降但物價與工資上升」的經濟事件 |
| 1355–1358 | 法蘭西三級會議（ Étienne Marcel）與 **Jacquerie 農民起義（1358）**（來源：`https://en.wikipedia.org/wiki/Jacquerie`、`https://en.wikipedia.org/wiki/%C3%89tienne_Marcel`，高） | 煽動／治安事件；巴黎控制權的特殊規則 |
| 1356-09-19 | **普瓦捷（Poitiers）**：黑太子以 6,000 對 14,000–16,000 大胜，法王約翰二世被俘（來源：`https://en.wikipedia.org/wiki/Battle_of_Poitiers`，高） | 俘虜→贖金→法國財政危機的鏈條 |
| 1360-05/10 | **布勒蒂尼條約**：草案 1360-05-08、批准 10-24；阿基坦以完整主權讓給英王，約翰二世贖金 300 萬金埃居（來源：`https://en.wikipedia.org/wiki/Treaty_of_Br%C3%A9tigny`，高） | 劇本一的可能結局之一（`TreatyEvent`） |
| 1364 | **歐賴（Auray）**：蒙福爾派在 Chandos 支持下勝，布列塔尼繼承戰決定（來源：自身知識（高）） | 布列塔尼派系事件 |
| 1364 | 查理五世繼位；Du Guesclin 任法蘭西大元帥（1370） | 「將才換代」事件 |
| 1367 | **納赫拉（Nájera）**：黑太子＋佩德羅一世勝；du Guesclin 被俘後贖回 | 卡斯提爾干預與傭兵團 |
| 1369–1375 | 查理五世＋Du Guesclin 的反攻：**避免會戰、收復城堡、圍困消耗**，英軍勢力縮到波爾多–巴約納沿海狹長帶（來源：自身知識（高）；`https://en.wikipedia.org/wiki/Bertrand_du_Guesclin`（中）） | **本專案「圍困／據點」打法的史實模範** |
| 1372-06-22 | **拉羅謝爾海戰**：卡斯提爾艦隊殲英艦隊（來源：`https://en.wikipedia.org/wiki/Battle_of_La_Rochelle_(1372)`，高） | 海權翻轉→英軍補給危機 |
| 1378 | 大分裂（Western Schism）：羅馬與亞維儂對立教宗（來源：自身知識（高）） | 教廷調停失效的時期（`DIP-MED` 效果減半） |
| 1381 | 英格蘭農民起義（Wat Tyler）；1382 ** Roosebeke**：法軍擊潰弗蘭德斯（來源：`https://en.wikipedia.org/wiki/Battle_of_Roosebeke`，高） | 內亂事件；弗蘭德斯公社的士氣規則 |
| 1388 | **奧特本（Otterburn）**：蘇格蘭邊境殲滅戰（來源：`https://en.wikipedia.org/wiki/Battle_of_Otterburn`，高） | 蘇格蘭戰線 |
| 1392 | 查理六世精神失常 → 阿馬尼亞克／勃艮第內戰 | 法蘭西的「攝政」機制與 `STR-INC` 內亂 |
| 1403 | **什魯斯伯里**：Hotspur 敗亡（來源：自身知識（高）） | 英格蘭國內叛亂事件 |
| 1407 | 勃艮第派刺殺奧爾良的路易 | 計略（刺殺／離間）的史實極端案例 |
| 1413 | 亨利五世繼位；1413 巴黎 Cabochien 起義 | 劇本二的前史 |
| 1415-08 | 亨利五世登陸；9 月圍 **Harfleur**（圍城後疫病流行，Suffolk 之父死於此） | 圍城→疫病→戰力損失鏈 |
| 1415-10-25 | **阿金庫爾**：以寡擊眾，法軍貴族大量被俘／被殺（來源：`https://en.wikipedia.org/wiki/Battle_of_Agincourt`，高） | 劇本二的開局態勢；泥濘＋下馬＋長弓 |
| 1417–1419 | 亨利五世征服諾曼第（逐城圍困） | 「先吃掉省，再吃王國」的節奏 |
| 1418-09-28 | 勃艮第派奪回巴黎；1419-09-10 **約翰無畏被刺** → 勃艮第倒向英 | 勃艮第在兩邊搖擺的核心事件 |
| 1420-05-21 | **特魯瓦條約**：亨利五世為查理六世之繼承人，娶瓦盧瓦的凱薩琳（來源：`https://en.wikipedia.org/wiki/Treaty_of_Troyes`，高） | 英王的「雙重勝利路徑」；達爾芬被黜 |
| 1422-08-31 / 1422-10-21 | 亨利五世、查理六世相繼死去 → 嬰孩亨利六世；貝德福德公爵攝政法蘭西（來源：`https://en.wikipedia.org/wiki/John_of_Lancaster,_Duke_of_Bedford`，高） | 雙王政；攝政規則的史實依據 |
| 1424-08-17 | **韋納伊（Verneuil）**：英軍大勝法蘇聯軍，被英人稱「second Agincourt」（來源：`https://en.wikipedia.org/wiki/Battle_of_Verneuil`，高） | 蘇格蘭遠征軍的代價；蘇軍指揮官陣亡 |
| 1428-10-12 → 1429-05-08 | **奧爾良之圍 → 解圍**（來源：`https://en.wikipedia.org/wiki/Siege_of_Orl%C3%A9ans_(1428%E2%80%931429)`，高；Joan of Arc 條目，高） | **劇本三**開局；貞德事件鏈的起點 |
| 1429-06-18 | **帕提（Patay）**：法騎擊潰英長弓（來源：`https://en.wikipedia.org/wiki/Battle_of_Patay`，高） | 「長弓不是無敵」的反制測試；機動戰 |
| 1429-07-17 | **查理七世在蘭斯加冕**（來源：自身知識（高）） | 正統性機制：蘭斯加冕＝法王的合法性與士氣 |
| 1430-05-23 / 1431-05-30 | 貞德在貢比涅被俘（勃艮第）；1431-05-30 魯昂火刑（來源：`https://en.wikipedia.org/wiki/Joan_of_Arc`，高；Cauchon 條目（高）） | 分歧路線：被俘／戰死／贖回 |
| 1435-09-21 | **阿拉斯條約**：勃艮第與查理七世和解（來源：`https://en.wikipedia.org/wiki/Treaty_of_Arras_(1435)`，高） | 勃艮第勝利條件的樞紐；英方的孤立 |
| 1435 | **熱魯瓦（Gerberoy）**：法軍勝（來源：自身知識（中）） | 反攻開端 |
| 1436 | 巴黎市民開城迎查理七世 | 首都規則 |
| 1438 | **布爾日國事詔書**（Pragmatic Sanction of Bourges）：法蘭西教會授權（來源：自身知識（中）） | 教會關係指令 |
| 1439/1440 | 法蘭西**常備軍（compagnies d'ordonnance）**與 **francs-archers** 徵兵制（來源：`https://en.wikipedia.org/wiki/Francs-archers`（中），本輪 intros 未取得；自身知識（高）） | 兵種解鎖與軍事改革事件 |
| 1440 | 布拉格裡叛亂（Praguerie）；亨利六世親政 | 貴族叛亂事件 |
| 1444-05 | **圖爾停戰**（Treaty of Tours，亨利六世娶安茹的瑪格麗特）（來源：`https://en.wikipedia.org/wiki/Treaty_of_Tours_(1444)`（中）） | 長期停戰的代價（放棄曼恩） |
| 1449-11 | 法軍收復魯昂；**Normandie 戰役** | 圍城＋火炮的節奏 |
| 1450-04-15 | **福爾米尼（Formigny）**：法軍（含火炮）殲滅英軍在諾曼第最後野戰軍（來源：`https://en.wikipedia.org/wiki/Battle_of_Formigny`，高）；同年 **科徹斯**、**卡艾格**陷落 | 火炮改變攻防比 |
| 1451–1453 | 波爾多兩度易手（1451 降、1452 Talbot 收復、1453 再圍） | 吉耶納的最後階段 |
| 1453-07-17 | **卡斯蒂永（Castillon）**：英軍衝鋒被砲兵柵欄殲滅，Talbot 陣亡；同年 10 月波爾多降 → **戰爭結束**（來源：`https://en.wikipedia.org/wiki/Battle_of_Castillon`，高） | 劇本三英方的「最後一搏」；早/firearm 兵種上場 |
| 1453 之後 | 東羅馬滅亡、 roses 戰爭（1455）——本遊戲在 1453 收官 | 時間限制勝利的根據 |

---

## 2. 勢力與領地變化

### 2.1 勢力清單與可玩性

| 勢力 | 原文 | 遊戲角色 | 可玩 |
|---|---|---|---|
| 英格蘭（蘭開斯特） | England / Lancaster | 主張法國王位；跨海勢力 | ✅ |
| 法蘭西（瓦盧瓦） | France (Valois) | 收復領土；正統性 | ✅ |
| 勃艮第 | Valois-Burgundy | 兩邊搖擺、低地富庶 | ✅ |
| 布列塔尼 | Brittany | 繼承內戰、兩面依附 | ✅ |
| 蘇格蘭 | Scotland (Stuart) | 古老同盟、邊境消耗 | ✅ |
| 卡斯提爾 | Castile (Trastámara) | 海權與比斯開灣 | ✅ |
| 弗蘭德斯公社 | Flanders (communes) | 城市民兵、羊毛貿易 | ✅ |
| 納瓦拉 | Navarre (Évreux) | 惡人查理的反覆倒向 | 部分腳本為 AI |
| 阿拉貢 | Aragon | 在地中海與法蘭西南方 | 部分腳本可玩（1415/1429） |
| 教廷 | Papacy（亞維儂 1309–1377／羅馬） | 調停、絕罰、什一稅 | ❌（非領地勢力） |
| 波希米亞／盧森堡 | Bohemia | 1337 補助金接受者 | ❌ |
| 葡萄牙 | Portugal (Aviz) | 英葡同盟（Windsor 1386） | ❌ |
| 熱那亞 | Genoa | 弩手與艦隊傭傭（1340s） | ❌ |
| 米蘭／義大利僱兵 | Milan / condottieri | 僱兵團來源 | ❌ |

### 2.2 關鍵領地變化（摘要）

- **英格蘭大陸領地**：1337（吉耶納＋加萊待取）→ 1347 加萊 → 1360 大阿基坦（布勒蒂尼，約 25 城）→ 1375 收縮到波爾多、巴約納等沿海點 → 1415–1420 諾曼第＋巴黎＋西北部 → 1422–1429 雙王政（實際控制盧瓦爾以北，含巴黎、魯昂、加萊、諾曼第、曼恩、伊勒德法蘭西、皮卡第（含勃艮第盟友））→ 1435–1450 丟失諾曼第 → 1453 只剩加萊。
- **勃艮第**：1363 勃艮第公爵公國（第戎為都）→ 1384 弗蘭德斯／勃艮第公國／阿圖瓦／弗朗什孔泰 → 1405–1430 低地擴張＋「國家」成形 → 1435 阿拉斯後與法蘭西和解。遊戲裡勃艮第的「版圖」是**低地＋東部**，不佔巴黎（除非玩家自己打）。
- **法蘭西王領**：1337（法蘭西島、香檳、圖賴訥、勃艮第公國以外之心臟地帶）→ 1360 失去西南大片 → 1375 幾乎收復 → 1420–1435 被剝奪到「貝里–奧弗涅–朗格多克」以南（巴黎、盧瓦爾以北都在英／勃艮第手裡）→ 1453 全圖統一（加萊除外）。
- **納瓦拉**：惡人查理的埃夫勒與諾曼第邊境領地在英法之間多次易手。
- **布列塔尼**：1341–1365 繼承戰爭（蒙福爾 vs 布盧瓦），1365 後為蒙福爾系。
- **蘇格蘭**：領土基本不變；Berwick-upon-Tweed 自 1333 起在英格蘭手中（重要！）。
- **卡斯提爾**：半島不變，但在 1372–1380 控制吉耶納部分港口與海峽。

---

## 3. 據點與座標（地圖用）

**座標取自各城地理中心點（十進制緯經度，正=北/東）**；來源：自身知識（中）——數值為本專案繪圖用的工作值，精度以「相對位置正確」為準；重要港口／戰場（下表標 ★ 者）另與本輪查證條目一致（高）。**本節是研究階段的候選清單**（含備用的修道院／戰場點），去重後的權威清單（91 個節點）見 `data/settlements.json`，設計規則見企劃書 §3。

### 英格蘭與威爾士（10）

| 據點 | 原文 | lat | lon | 類型 | 備註 |
|---|---|---|---|---|---|
| 倫敦 | London | 51.51 | −0.13 | capital/port | 羊毛口岸、國會所在 |
| 溫徹斯特 | Winchester | 51.06 | −1.31 | city | 舊都、財政 |
| 溫莎 | Windsor | 51.48 | −0.61 | castle | 王室堡壘、Garter 聖喬治禮拜堂 |
| 索爾斯貝裡 | Salisbury | 51.07 | −1.80 | city | |
| 溫切斯特以北·南安普敦 | Southampton | 50.90 | −1.40 | port | 1415 登船港 |
| 朴次茅斯 | Portsmouth | 50.80 | −1.09 | port | 船塢 |
| 布里斯托 | Bristol | 51.45 | −2.59 | port | 對吉耶納貿易 |
| 格洛斯特 | Gloucester | 51.86 | −2.24 | city | |
| 牛津 | Oxford | 51.75 | −1.26 | city | 大學 |
| 赫里福德 | Hereford | 52.06 | −2.72 | city | 威爾斯邊區（march） |
| 切斯特 | Chester | 53.19 | −2.89 | city/fort | 威爾斯門戶 |
| 諾丁漢 | Nottingham | 52.95 | −1.15 | castle | |
| 約克 | York | 53.96 | −1.08 | capital | 北方中心 |
| 紐卡斯爾 | Newcastle upon Tyne | 54.97 | −1.61 | port/fort | 對蘇格蘭前線 |

（以上為英格蘭與威爾士候選點；Southampton／Portsmouth 在權威清單中只保留 Southampton 一個渡海港，見 §3.6 與 `data/settlements.json`）

### 邊區與蘇格蘭（6）

| 據點 | 原文 | lat | lon | 類型 |
|---|---|---|---|---|
| ★貝里克 | Berwick-upon-Tweed | 55.77 | −2.01 | town/fort（1333 起屬英格蘭） |
| 愛丁堡 | Edinburgh | 55.95 | −3.19 | capital |
| 斯特靈 | Stirling | 56.12 | −3.94 | castle |
| 鄧迪 | Dundee | 56.46 | −2.97 | port |
| 珀斯 | Perth | 56.40 | −3.43 | town |
| 亞伯丁 | Aberdeen | 57.15 | −2.09 | port |
| 格拉斯哥 | Glasgow | 55.86 | −4.25 | city |
| 羅克斯堡 | Roxburgh | 55.61 | −2.44 | castle（英佔至 1460） |

### 低地與東北部邊境（10）

| 據點 | 原文 | lat | lon | 類型 |
|---|---|---|---|---|
| ★加萊 | Calais | 50.95 | 1.85 | port/fort（英佔 1347–1558） |
| 吉斯尼斯 | Guînes | 50.87 | 1.92 | castle |
| ★斯呂斯 | Sluis | 51.36 | 3.40 | port |
| 根特 | Ghent | 51.05 | 3.72 | city |
| 布魯日 | Bruges | 51.21 | 3.22 | city/port |
| 伊普爾 | Ypres | 50.85 | 2.89 | city |
| 里耳 | Lille | 50.63 | 3.06 | capital |
| 杜埃 | Douai | 50.37 | 3.08 | city |
| 瓦朗西安 | Valenciennes | 50.36 | 3.52 | city |
| 康布雷 | Cambrai | 50.18 | 3.24 | city |
| 聖昆丁 | Saint-Quentin | 49.85 | 3.29 | town/fort |
| 亞眠 | Amiens | 49.89 | 2.30 | capital |
| 聖康坦通道·佩ronne | Péronne | 49.93 | 2.94 | castle |
| 阿布維爾 | Abbeville | 50.11 | 1.83 | town |
| ★克雷西（林地） | Crécy-lès -lès-Bois | 50.29 | 1.80 | battlefield |
| ★阿金庫爾 | Agincourt (Azincourt) | 50.46 | 2.10 | battlefield |
| 布洛涅 | Boulogne | 50.72 | 1.61 | port |
| 盧昂 | Rouen | 49.44 | 1.10 | capital |
| 哈佛勒弗（感恩港） | Le Havre/Graveline | 49.49 | 0.11 | port |
| 阿爾克 | Arques | 49.80 | 1.19 | castle |
| 魯昂外·紐沙泰勒 | Neufchâtel-en-Bray | 49.60 | 1.45 | castle |
| 凱魯 | Caen | 49.18 | −0.37 | city |
| 巴約 | Bayeux | 49.28 | −0.70 | city |
| 聖洛 | Saint-Lô | 49.05 | −1.09 | town |
| 庫唐斯 | Coutances | 49.04 | −1.44 | city |
| 聖米耶 | Mont Saint-Michel | 48.64 | −1.51 | castle/abbey |
| 弗雷努爾·阿夫勒爾 | Harfleur | 49.49 | 0.21 | port |
| 弗雷努爾（略） | — | — | — | — |
| 瑟堡 | Cherbourg | 49.64 | −1.62 | port/fort |
| 楓丹白露（備用，未入節點） | Fontainebleau | 48.40 | 2.70 | castle |
| 聖瓦萊里 | Saint-Valery-sur-Somme | 50.17 | 1.65 | port |
| 亞眠北（併入 Péronne） | — | — | — | — |
| ★福爾米尼 | Formigny | 49.35 | −1.03 | battlefield |
| 瓦朗洛尼 | Valognes | 49.51 | −1.27 | town |

### 巴黎盆地與盧瓦爾（12）

| 據點 | 原文 | lat | lon | 類型 |
|---|---|---|---|---|
| **巴黎** | Paris | 48.86 | 2.35 | capital |
| 聖但尼 | Saint-Denis | 48.94 | 2.36 | abbey |
| 楓丹白露 | Fontainebleau | 48.40 | 2.70 | castle |
| 桑利斯 | Senlis | 49.21 | 2.59 | town |
| 拉昂 | Laon | 49.56 | 3.62 | town |
| 蘇瓦松 | Soissons | 49.38 | 3.32 | town |
| ★蘭斯 | Reims | 49.26 | 4.03 | capital（加冕地） |
| 沙隆 | Châlons | 48.96 | 4.36 | town |
| 拉昂東（併入 Laon） | — | — | — | — |
| **奧爾良** | Orléans | 47.90 | 1.90 | capital |
| 雅爾若 | Jargeau | 47.82 | 2.19 | town |
| 博讓西 | Beaugency | 47.79 | 1.63 | town |
| 默恩 | Meung | 47.82 | 1.67 | castle |
| 羅里 | Lorris | 47.97 | 2.29 | town |
| ★帕提 | Patay | 48.18 | 1.76 | battlefield |
| 沙特爾 | Chartres | 48.45 | 1.49 | city |
| 德勒 | Dreux | 48.73 | 1.37 | castle |
| 埃夫勒 | Évreux | 49.03 | 1.15 | town |
| 布瓦西（未入節點） | — | — | — | — |
| 桑斯 | Sens | 48.20 | 3.28 | city |
| 特魯瓦 | Troyes | 48.30 | 4.08 | city |
| 塞納河畔·蒙泰羅 | Montereau | 48.38 | 2.95 | town（1419 刺殺地） |
| 普羅萬 | Provins | 48.55 | 3.30 | town |

### 東部與勃艮第（6）

| 據點 | 原文 | lat | lon | 類型 |
|---|---|---|---|---|
| **第戎** | Dijon | 47.32 | 5.04 | capital |
| 索略 | Salins | 47.01 | 6.09 | town（鹽） |
| 格雷 | Gray | 47.44 | 5.59 | castle |
| 多勒 | Dole | 47.09 | 5.49 | town |
| 貝桑松 | Besançon | 47.24 | 6.02 | capital |
| 蓬蒂耶·隆 | Pontarlier | 46.90 | 6.35 | town |
| 沙蒂永 | Châtillon | 48.04 | 4.55 | castle |
| 拉夏裡特（未入節點） | La Charité | 47.07 | 3.00 | city |
| 內韋爾 | Nevers | 46.99 | 3.16 | city |
| 穆蘭 | Moulins | 46.56 | 3.33 | town |
| 布爾日 | Bourges | 47.08 | 2.40 | capital |
| 圖爾 | Tours | 47.39 | 0.69 | city |
| 希農 | Chinon | 47.17 | 0.24 | castle |
| 安布瓦茲 | Amboise | 47.41 | 0.98 | castle |
| 普瓦捷 | Poitiers | 46.58 | 0.34 | capital |
| ★塔耶堡 | Taillebourg | 45.89 | −0.49 | castle（渡口） |
| ★聖通日 | Saintonge battlefield | 45.70 | −0.90 | battlefield |
| 尼奧爾 | Niort | 46.32 | −0.46 | town |
| 拉羅謝爾 | La Rochelle | 46.16 | −1.15 | port |
| 呂西尼翁 | Lusignan | 46.41 | 0.40 | castle |
| 昂古蘭 | Angoulême | 45.65 | 0.16 | city |
| 利摩日 | Limoges | 45.83 | 1.26 | city |
| 佩里格 | Périgueux | 45.18 | 0.72 | city |
| ★Brétigny（Signo-lès-Bréthoul?） | Brétigny | 48.25 | 2.10 | town（條約地） |
| 蓋朗德 | Guérande | 47.33 | −2.43 | town |
| 南特 | Nantes | 47.22 | −1.55 | capital |
| 雷恩 | Rennes | 48.11 | −1.68 | capital |
| 弗日雷·維特雷 | Vitré | 48.10 | −1.21 | castle |
| 肯佩爾萊 | Quimperlé | 47.87 | −3.55 | town |
| 基伯龍 | Quiberon | 47.50 | −3.12 | town |
| 聖馬洛 | Saint-Malo | 48.65 | −2.02 | port |
| 甘岡 | Guingamp | 48.56 | −3.15 | town |
| 布雷斯特 | Brest | 48.39 | −4.49 | port/fort |
| 瓦納 | Vannes | 47.66 | −2.76 | town |
| 波城 | Pau | 43.30 | −0.37 | castle |
| 艾克斯 | Dax | 43.66 | −1.05 | town |
| 聖讓皮德德波特 | Saint-Jean-Pied-de-Port | 43.16 | −1.24 | castle |
| 潘波隆 | Pampelune | 42.82 | −1.64 | capital |
| 羅納河·塔拉斯孔 | Tarascon | 43.80 | 4.66 | castle |
| 阿維尼翁 | Avignon | 43.95 | 4.81 | capital（教廷） |
| 馬賽 | Marseille | 43.30 | 5.37 | port |
| 阿爾勒 | Arles | 43.68 | 4.63 | city |
| 納博訥 | Narbonne | 43.18 | 3.01 | town |
| 圖盧茲 | Toulouse | 43.60 | 1.44 | capital |
| 阿爾比 | Albi | 43.93 | 2.15 | city |
| 卡奧爾 | Cahors | 44.45 | 1.44 | city |
| 蒙托邦 | Montauban | 44.02 | 1.35 | town |
| 阿讓 | Agen | 44.20 | 0.62 | town |
| **波爾多** | Bordeaux | 44.84 | −0.58 | capital/port |
| 巴約納 | Bayonne | 43.49 | −1.48 | port |
| 利布爾納 | Libourne | 44.89 | −0.24 | town |
| 拉雷奧爾 | La Réole | 44.58 | −0.13 | castle |
| 蘇雅克（未入節點） | Souillac | — | — | — |
| Sarlat | Sarlat | 44.89 | 1.22 | town |
| ★卡斯特永 | Castillon (la Bataille) | 44.84 | 0.07 | battlefield |
| Blaye | Blaye | 45.13 | −0.65 | castle |
| 孔克 | Conques？ | 44.60 | 2.40 | abbey |
| 羅克費勒 | Roquefort | 44.76 | 2.72 | castle（1340 圍城） |
| 菲雅克 | Figeac | 44.61 | 2.03 | town |
| 卡爾卡松 | Carcassonne | 43.21 | 2.35 | fortress |
| 佩皮尼昂 | Perpignan | 42.70 | 2.90 | city |
| 卡斯特的（未入節點） | — | — | — | — |

（上表的完整、去重後的 54 條清單以 `data/settlements.json` 為準；這裡保留了研究中列出的全部候選點，含 12 個備用戰場／修道院節點，供地圖密度調整。座標皆為工作值。）

### 3.6 海路與渡海（供 §3.4 用）

- 渡海航線（需港口）：`London/Southampton ⇄ Calais/Harfleur`、`Bristol ⇄ Bordeaux`、`La Rochelle ⇄ Bordeaux`、`Portsmouth ⇄ Cherbourg`。
- 海路成本：1 金/百人/航線/回合（原型不做海戰，只用「海權值」決定能否封鎖；海權值 = 雙方港口數 × 造船等級）。
- 史實依據：Sluys（1340）英制海峽 → La Rochelle（1372）卡斯提爾奪海權 → 15 世紀法軍以火炮封鎖吉耶納（來源：上引兩場戰役條目，高）。

---

## 4. 人物（設計依據）

### 4.1 屬性軸定義（史實依據）

| 屬性 | 原文/含義 | 史實對應 |
|---|---|---|
| 統率 | leadership | 指揮軍團、維持士氣與紀律（貝德福德的圍城節奏、du Guesclin 的機動） |
| 武勇 | prowess | 陣前衝鋒與個人名聲（Talbot、La Hire、Charny） |
| 智謀 | cunning | 戰術判斷與計略（Sully 的消耗戰略、La Trémoille 的宮廷操作） |
| 政務 | governance | 稅收、財政、reform（Bureau 兄弟的火砲行政、Winchelsey 式財政；Jean de Craon） |
| 魅力 | charisma | 號召與說服（Edward III 的騎士團政治、Joan 的號召力、Philip the Good） |

### 4.2 本輪查證到的日期（直接寫進資料檔）

| 人物 | 生卒（查證結果） | 來源 |
|---|---|---|
| John Fastolf | 1380-11-06 – 1459-11-05 | `https://en.wikipedia.org/wiki/John_Fastolf`（高） |
| John Talbot | c.1387 – 1453-07-17 | `https://en.wikipedia.org/wiki/John_Talbot,_1st_Earl_of_Shrewsbury`（高） |
| Jean Bureau | c.1390 – 1463 | `https://en.wikipedia.org/wiki/Jean_Bureau`（高） |
| Gaspard Bureau | – 1469 | `https://en.wikipedia.org/wiki/Gaspard_Bureau`（高） |
| La Hire（Étienne de Vignolles） | 1390 – 1443-01-11 | `https://en.wikipedia.org/wiki/La_Hire`（高） |
| Poton de Xaintrailles | c.1390 – 1461-10-07 | 同上格式（高） |
| Gilles de Rais | c.1405 – 1440-10-26 | 同上（高） |
| Jean de Vienne | c.1341 – 1396-09-25 | 同上（高） |
| Pierre de Brézé | c.1410 – 1465-07-16 | 同上（高） |
| Geoffroi de Charny | c.1306 – 1356-09-19（普瓦捷） | 同上（高） |
| Arnoul d'Audrehem | c.1305 – 1370 | 同上（高） |
| Arthur de Richemont（Arthur III） | 1393-08-24 – 1458-12-26 | `https://en.wikipedia.org/wiki/Arthur_III,_Duke_of_Brittany`（高） |
| Olivier V de Clisson | 1336-04-23 – 1407-04-23 | 同上（高） |
| Ambroise de Loré | 1396 – 1446-05-24 | 同上（高） |
| Louis de Culant | 1360 – 1444 | 同上（高） |
| Étienne Marcel | 1302~1310 – 1358-07-31 | 同上（高） |
| Tanneguy du Châtel | 1369 – 1449 | 同上（高） |
| Bedford | 1389-06-20 – 1435-09-14 | 同上（高） |
| Humphrey, Gloucester | 1390-10-03 – 1447-02-23 | 同上（高） |
| Thomas of Lancaster, Clarence | c.1387 – 1421-03-22 | 同上（高） |
| Beaufort（Henry, Winchester） | c.1375 – 1447-04-11 | 同上（高） |
| Thomas Beaufort, Exeter | c.1377 – 1426-12-30/31 | 同上（高） |
| John Beaufort, Somerset | 1404-03-25 – 1444-05-27 | 同上（高） |
| Richard of Conisburgh（Cambridge） | 1385-07-20 – 1415-08-05 | 同上（高） |
| Edward, 2nd Duke of York | c.1373 – 1415-10-25（阿金庫爾） | 同上（高） |
| John Montagu, 3rd E. Salisbury | c.1350 – 1400-01-07 | 同上（高） |
| Thomas Montacute, 4th E. Salisbury | 1388 – 1428（1428 圍奧爾良前後；本輪未取到 intros，自身知識（中）） | — |
| Richard Neville, 5th E. Salisbury | 1400 – 1460 | 自身知識（高） |
| Thomas Erpingham | c.1357 – 1428-06-27 | 查證（高） |
| William de la Pole, Suffolk | 1396-10-16 – 1450-05-02 | 查證（高） |
| Thomas de Scales | 1399-10-09 – 1460-07-20 | 查證（高） |
| Matthew Gough | – 1450-07-05 | 查證（高） |
| Thomas Rempston | – 1458 | 查證（高） |
| Owen Tudor | c.1400 – 1461-02-02 | 查證（高） |
| Catherine of Valois | 1401 – 1437 | 查證（高） |
| Cobham（Reynold, 1st Baron） | c.1295 – 1361 | 查證（高） |
| John de Mohun, 2nd Baron | 1320 – 1376 | 查證（高） |
| Walter Manny | c.1310 – 1372-01-14/15 | 查證（高） |
| Thomas Holland, 1st E. Kent | c.1314 – 1360-12-28 | 查證（高） |
| Jean de Montfort（John IV） | c.1295 – 1345-09-26 | 自身知識（高） |
| Charles de Blois | 1319 – 1364-09-29（歐賴） | 自身知識（高） |
| John of Gaunt | 1340-03-06 – 1399-02-03 | 自身知識（高） |
| Edward III | 1312-11-13 – 1377-06-21 | 查證（高） |
| Edward the Black Prince | 1330-06-15 – 1376-06-08 | 查證（高） |
| Richard II | 1367-01-06 – c.1400-02-14 | 查證（高） |
| Henry IV | c.1367-04 – 1413-03-20 | 查證（高） |
| Henry V | 1386-09-16 – 1422-08-31 | 查證（高） |
| Philip VI | 1293 – 1350-08-22 | 自身知識（高） |
| John II | 1319-04-16 – 1364-04-08 | 自身知識（高） |
| Charles V | 1338-01-21 – 1380-09-16 | 自身知識（高） |
| Charles VI | 1368-12-03 – 1422-10-21 | 自身知識（高） |
| Charles VII | 1403-02-22 – 1461-07-22 | 自身知識（高） |
| Joan of Arc | c.1412 – 1431-05-30 | 查證（高） |
| Dunois（Bastard of Orléans） | 1402 – 1468-11-24 | 自身知識（高） |
| John II, Duke of Alençon | 1409-03-02 – 1476-09-08 | 自身知識（高） |
| George de La Trémoille | c.1382 – 1446-05-06 | 自身知識（中） |
| Bernard VII d'Armagnac | c.1360 – 1418-06-12 | 自身知識（高） |
| Louis, Duke of Orléans | 1372 – 1407-11-23（刺殺） | 自身知識（高） |
| John the Fearless | 1371-05-28 – 1419-09-10（刺殺） | 自身知識（高） |
| Philip the Good | 1396-06-31? → 1396-07-31 – 1467-06-15 | 自身知識（高） |
| Charles the Bold | 1433-11-10 – 1477-01-05 | 自身知識（高） |
| Philip the Bold | 1342-01-15 – 1404-04-27 | 自身知識（高） |
| Louis de Sancerre | 1342 – 1402-02-05 | 自身知識（中） |
| Louis de Culant / Jean de Vienne | 見上 | 查證（高） |
| Charles II of Navarre | 1332-10-10 – 1387-01-01 | 自身知識（高） |
| Pedro I of Castile | 1334-08-30 – 1369-03-22 | 自身知識（高） |
| Henry II of Castile | 1334 – 1379-05-29 | 自身知識（高） |
| Álvaro de Luna | c.1390 – 1453-06-04（處決） | 自身知識（高） |
| Ferdinand I of Aragon | 1380 – 1416-04-02 | 自身知識（高） |
| Alfonso V of Aragon | 1396 – 1458-06-27 | 自身知識（高） |
| John II of Aragon | 1398 – 1479 | 自身知識（高） |
| Charles, Prince of Viana | 1421-05-29 – 1461-09-23 | 自身知識（高） |
| Nuno Álvares Pereira | 1360-06-24 – 1431-11-06 | 自身知識（高） |
| John I of Portugal | 1357-04-11 – 1433-08-14 | 查證（高） |
| David II of Scotland | 1324-03-05 – 1371-02-22 | 查證（高） |
| Robert II of Scotland | 1316-03-02 – 1390-04-19 | 自身知識（高） |
| Archibald Douglas（the Grim） | c.1330 – 1400 | 自身知識（中） |
| Murdoch Stewart, Duke of Albany | 1362 – 1425-05-24（處決） | 自身知識（中） |
| Jacob van Artevelde | c.1290 – 1345-07-24（刺殺） | 自身知識（中） |
| Philip van Artevelde | 1340 – 1390-11-27（Roosebeke） | 自身知識（中） |
| Louis II of Flanders | 1330 – 1384-01-30 | 自身知識（高） |
| Wenceslaus of Luxembourg | 1337 – 1383-12-07 | 自身知識（中） |
| Charles V（sage）的顧問「marmousets」 | 1380 被逐 | 自身知識（中） |
| John Paleologue, Marquis of Montferrat | c.1405? – 1464（率義勇軍援法蘭西 1438） | 自身知識（低）→ 資料檔改為 1400–1464 並標虛構化處理 |
| Francisco de Carvajal? | — | 不採用（年代過晚） |
| Enguerrand de Coucy VII | 1340 – 1397 | 自身知識（中） |
| Peter López de Ayala | 1332 – 1407 | 自身知識（中） |
| Jean Froissart | c.1337 – c.1404 | 自身知識（高） |
| Christine de Pizan | 1364 – c.1430 | 自身知識（高） |
| Jean Gerson | 1363-12-14 – 1429-07-12 | 自身知識（中） |
| Pierre Cauchon | 1371 – 1442-04-18 | 自身知識（高） |
| Alain Chartier | c.1385 – 1430-09-26 | 自身知識（中） |
| Georges Chastellain | 1405 – 1475-04-01 | 自身知識（中） |
| Jean Juvenal des Ursins | 1388 – 1473-03-22 | 自身知識（中） |
| Adam of Usk | c.1356 – 1430-10-08 | 自身知識（低） |
| Niccolò da Tolentino | c.1350 – 1435-03-20 | 查證（高） |

### 4.3 虛構人物的定位（44 位）

原則：**每一條虛構人物都要掛在一個史實缺口上**，並能被玩家「用得到」：

1. **行政缺口**：郡守、稅吏、港口監督、鑄幣匠（政務型）——史實上這些人很少留名，正是玩家可填入的角色。
2. **邊境缺口**：邊區騎兵隊長、加萊走私者、威爾士長弓連隊長、蓋爾長矛隊長。
3. **技術缺口**：火砲匠（鑄銅／鑄鐵）、弩匠、造船匠、築城匠——對應 §4 的設施與時代變化。
4. **傭兵缺口**：free company 的團長（德意志／Breton／Basque 出身），負責 1360–1440 的「無主兵源」。
5. **教會與外交缺口**：托缽修士（傳流言）、亞維儂的書記官（調停）、商人銀行家（巴迪／佩魯齊系，負責貸款與贖金）。
6. **女性缺口**：守城的女主人（史實上 Matilda 式的城防遺孀不少）、紡織業女行東、貞德身邊的女兵。

虛構人物一律：`historical=false`、登場年 ≥ 1330 且 ≤ 1448、能力上限較史實名將低（最高 88，避免稀釋名將），並在人際關係上掛到史實家族（例如「×× 的女兒」→「某虛構騎士」→「某史實元帥的侍從」）。

---

## 5. 軍事技術的時代變化

### 5.1 兵種的時代表（★＝該時代的主力；◐＝在衰退；●＝剛出現）

| 兵種 | 1337–1360 | 1361–1414 | 1415–1435 | 1436–1453 |
|---|---|---|---|---|
| 英式長弓 longbow | ★ | ★ | ★ | ◐（徵募困難、訓練時間長） |
| _mounted_ archer（騎弓/鞍馬弓兵） | ★ | ◐ | ◐ | ◐ |
| 熱那亞／法蘭西弩 hand crossbow | ★（僱傭） | ★ | ◐（被長弓壓制） | ★（francs-archers 的重弩＋火門槍混合） |
| 重騎兵（ Mounted men-at-arms） | ★（常敗） | ★ | ★（衝鋒仍有效） | ◐（被砲兵柵欄反制） |
| 下馬重步兵 dismounted MAA | ★ | ★ | ★ | ◐ |
| 市民長矛 pike（弗蘭德斯／蘇格蘭） | ★ | ◐ | ◐ | ◐ |
| 民兵/徵召 foot | ◐ | ◐ | ◐ | ★（francs-archers 常備民兵） |
| free company（傭兵團） | — | ★ | ★ | ★ |
| early gun bombard（火砲） | ●（心理戰為主） | ◐ | ◐ | ★（Bureau 體系：攻城壓倒性） |
| hand cannon（火門槍） | ● | ● | ◐ | ★（陣地防禦，Castillon） |

- 早期火砲的史實定位：1346 克雷西可能已有原始火器（來源：自身知識（中）；本輪 `Gunpowder artillery in the Hundred Years' War` 條目 intros 為空，未能查證）；到 1420–1440 年代法蘭西在 Bureau 兄弟手中完成**訓練、牽引、彈藥標準化**（來源：`https://en.wikipedia.org/wiki/Jean_Bureau`（高）：「讓法軍火砲成為歐洲最有效率的」），1449–1453 的攻城節奏（Rouen、Cherbourg、Bordeaux）與 Castillon 的砲兵柵欄即其成果。
- 對遊戲的含義：**1436 年是攻城規則的分水嶺**（圍城回合數與砲擊傷害的乘數改變，見企劃書 §7.6）。

### 5.1a 護甲的時代變化（板甲普及）

- **1337–1360（鎖甲／軟甲期）**：主力重裝（騎與下馬）以鎖甲（mail）為主，配軟甲（gambeson）與局部板件（肘膝）；克雷西與普瓦捷的法軍重騎正是此裝備水準（來源：自身知識（高）；`https://en.wikipedia.org/wiki/Plate_armour`（中，本輪 intros 部分取得））。
- **1360–1410（過渡期）**：胸板（plastron）、肩甲、巨盔（sallet/bascinet 加 visor）漸次普及，約 **1370–1390** 完成從鎖甲到半身板的轉移；武裝成本上升，使騎兵「一人＝一組隨從」的經濟更重（來源：自身知識（中））。
- **1410–1453（全板甲期）**：成套板甲（harness of plate）在貴族與職業軍人中普及——阿金庫爾法軍重騎、貝德福德治下英軍、勃艮第騎士皆然；同時長弓/弩對板甲的穿透效率相對下降，必須靠**射角、近距、馬刺倒與踩踏**取殺，這正是本遊戲「prot 減算＋bow 上限 20%」的設計空間（來源：Agincourt 條目對傷亡結構的描述（高）＋自身知識（中））。
- **對遊戲的反映（rules.json `armor_era`）**：`plate_year = 1370`——**該年之前 `knight`／`dismounted_maa` 的 `prot −2`**（鎖甲期），之後吃滿 prot；搭配 `arms`（裝備生產，§4.7）與 `mail/plate` 裝甲級，讓「同一兵種在 1346 與 1415 不是同一種東西」可由資料直接復現。虛構人物「鎚匠法貝爾」（`FIC_FABER`）與火砲同樣是這條時代線的介面人物。


### 5.2 戰術範式（戰場設計的依据）

1. **克雷西／阿金庫爾式**：以逸待勞、正面狹窄、兩翼弓兵、下馬正面、法軍多次衝鋒失敗→踩踏→潰（來源：Crécy／Agincourt 條目，高）。遊戲用「射擊階段＋狹窄接觸面＋踩踏（pile-up）＋士氣崩潰」實作。
2. **帕提／羅里式**：法軍機動騎兵突襲未展開的弓兵（來源：`https://en.wikipedia.org/wiki/Battle_of_Patay`（高））。遊戲用「弓兵未展開（posture=Advance）時被騎兵接觸 → 懲罰 ×1.8」。
3. **du Guesclin 式**：不願會戰、收復城堡、切斷補給（來源：自身知識（高））。遊戲用「圍困狀態＋補給線距離懲罰」實作，並給 AI「避免野戰」的難度無關行為。
4. **Castillon 式**：預設陣地＋火門槍＋柵欄對騎兵衝鋒（來源：Castillon 條目，高）。遊戲用「field_earthwork＋handgunner 兵種＋下馬正面」。

### 5.3 社會與人口的時代變化（供內政與事件）

- 黑死病 1347–1351（後續 1361、1369、1374、1406 等週期性復發，來源：自身知識（中））：人口 −1/3～−1/2 → 勞力稀缺 → 工資上升、地租下降 → 英格蘭 1351 法令與 1381 起義（來源：Statute of Labourers 條目（高）、自身知識）。
- 法蘭西的「tarification」與貨幣貶值（1355–1360 的ordonnances）、三級會議的政治化（來源：Étienne Marcel 條目（高））。
- 自由 companies（routiers / écorcheurs）在停戰期（1360–1364、1384–1389、1444–1449）搶劫鄉村 → 「煽動」與治安的下限（來源：自身知識（高））。
