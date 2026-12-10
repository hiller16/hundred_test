# 查證紀錄與未決問題（docs/research/04）

## 1. 這輪實際做了什麼查證

| 工具 | 結果 | 用途 |
|---|---|---|
| `fetch_web_content`（內建抓取＋摘要） | 成功抓到 8 個英文 Wikipedia 條目（系列總覽＋IV/V/VI/VII/VIII/IX/X） | 《三國志》各代的發行年、劇本數量、PUK 內容、Metacritic／Famitsu 分數、IX「一律扮演君主」、X「RPG 化」等**可引證事實** |
| `windows-mcp__Scrape` | **失敗**（Wikipedia 回 403，裸 HTTP 沒有可用的 User-Agent） | — |
| `tools/fetchwiki.ps1`（本輪新增，呼叫 Wikipedia `action=query&prop=extracts&explaintext&exintro`） | 成功取得 **約 70 條** intros（戰役、條約、人物），但同一 IP 未登入狀態下反覆回 **429 Too Many Requests**，最終以「單 process ＋ 每題 0.3–0.6 s 間隔 ＋ 三次退避重試」穩定 | 02 §1 時間軸與 §4.2 生卒年的引證來源 |

### 1.1 查證到的關鍵點（摘錄，完整清單見 02 §1、§4.2）

- IX 的設定：**一律扮演君主**、30 種行軍陣形、人格依賴系統、PUK 的 weak-kingdoms 自動同盟（`https://en.wikipedia.org/wiki/Romance_of_the_Three_Kingdoms_IX`，高）。
- X 拋棄 IX 概念、回到 VII/VIII 並採《太閤立志傳》式 RPG 結構；武將可被擄、貶、自立（`..._X`，高）。
- VIII／X 的婚姻與子女（PUK）（各自條目，高）→ 01 §2 判定「武將扮演世代」的依據之一。
- Crécy 1346-08-26、Poitiers 1356-09-19（法王被俘）、Agincourt 1415-10-25、Verneuil 1424-08-17、Patay 1429-06-18、Formigny 1450-04-15、Castillon 1453-07-17、Sluys 1340-06-24、La Rochelle 1372-06-22（各戰役條目，高）。
- Brétigny 起草 1360-05-08／批准 10-24；Troyes 1420-05-21；Arras 1435（條約條目，高）。
- Statute of Labourers 1351、Jacquerie 1358、Étienne Marcel（d.1358-07-31）、Auld Alliance 1295、Treaty of Paris 1259（各條目，高）。
- 人物：Jean Bureau（c.1390–1463）、Gaspard Bureau（d.1469）、La Hire（1390–1443）、Xaintrailles（c.1390–1461）、Gilles de Rais（c.1405–1440）、Jean de Vienne（c.1341–1396）、Pierre de Brézé（c.1410–1465）、Charny（c.1306–1356）、d'Audrehem（c.1305–1370）、Richemont（1393–1458）、Clisson（1336–1407）、de Loré（1396–1446）、Culant（1360–1444）、Erpingham（c.1357–1428）、Suffolk（1396–1450）、Scales（1399–1460）、Gough（d.1450-07-05）、Rempston（d.1458）、Talbot（c.1387–1453）、Fastolf（1380–1459）、Beaufort 諸人、Bedford／Gloucester／Clarence、York（c.1373–1415）、Cambridge（1385–1415）、Montacute 3rd Earl（c.1350–1400）、Cobham（c.1295–1361）、Mohun（1320–1376）、Manny（c.1310–1372）、Holland（c.1314–1360）、Tolentino（c.1350–1435）、Owen Tudor（c.1400–1461）（各條目，高）。

### 1.2 查證過程中**修正掉的記憶錯誤**（值得記錄）

| 原本以為 | 查證結果 | 影響 |
|---|---|---|
| La Hire d.1433 | d.1443-01-11 | 1429 劇本之後他仍有 14 年可用 |
| Xaintrailles 1384–1443 | c.1390–1461-10-07 | 同上，且與 Loré 同期 |
| Jean Bureau d.1427 | c.1390–1463 | 火砲改革必須由兄弟兩人撐到 1450s（Castillon 在 1453） |
| Gaspard Bureau d.1453 | d.1469 | 同上 |
| Thomas Montacute「4th Earl c.1388–1428」與「3rd Earl」易混 | 3rd Earl 為 c.1350–1400；4th Earl 1388–1428 | 資料檔兩人分列（Montacute 三代、四代） |
| Jean de Montfort（IV）d.1343 | d.1345-09-26 | 1345 事件排程 |

## 2. 未能查證（因此標「自身知識」）的部分

- **社群優缺點**（01 §1 各代的「玩家公認」）：本輪嘗試抓取論壇／討論區失敗（回傳的都是網站框架，沒有內文），因此全部標 `自身知識（中）`。
- **VI/VII/VIII 的戰場細節**（六角格與否、陣形數量）：英文條目是 stub，未寫機制；標 `自身知識（中）`。
- **各據點精確經緯度**：以工作值寫入（02 §3 開頭說明），影響僅是繪圖位置，不影響相鄰關係。
- **黑死病的細分死亡率和date of arrival**（Marseille 1347-11、英格蘭 1348-06）：條目 intros 因 429 未取得，標 `自身知識（中）`。
- **`Gunpowder artillery in the Hundred Years' War`** 條目 intros 為空（可能是重定向／章節），因此火砲的時代效率全標 `自身知識（中）`。

## 3. 未決問題（實作階段要回頭確認，不可當定論使用）

| # | 問題 | 目前採用值 | 影響的系統 | 處置 |
|---|---|---|---|---|
| V1 | 1340–1360 年代火砲對城防的實際效率（能否在遊戲裡「敲開」石牆） | 定稿為**每 6 門一組**的基準破牆值 12（1380 前）／22／36（1436 後），不是每門（自審第二輪修正，見企劃書 §7.6） | §7.6 攻城 | 若平衡測試顯示早期圍城過長，優先調「圍困補給」而不是調砲 |
| V2 | francs-archers 的編制規模與武裝（長弓或弩＋火門槍） | 探用「弩＋火門槍混合」的常備民兵兵種 | §7.3 兵種表 1439 解鎖 | 查證後只改資料，不改公式 |
| V3 | Montferrat 的 Giovanni IV 援法時間與規模 | 1438（資料檔標 `fictional-ish`） | §10.2 事件 `E-1438-montferrat` | 查不到就改成虛構傭兵團事件 |
| V4 | 1337 劇本的弗蘭德斯是否已武裝反法 | 是（1345 Artevelde 親英） | §10.1 劇本一勢力表 | 事件觸發，不是開局固定 |
| V5 | 貝里克（Berwick）1337 是否屬英 | 是（1333 年起） | §10.1 領地 | 已查（Halidon Hill 脈絡，中） |
| V6 | 加萊的「staple」羊毛貿易的金額規模 | 抽象成 `port` ＋ `market` 旗標的加成 | §4.2 收入 | 不追求金額正確，只求弗蘭德斯／加萊有貿易價值 |

## 4. 引用清單（去重，全部為本輪實際抓取）

- 《三國志》系列：`https://en.wikipedia.org/wiki/Romance_of_the_Three_Kingdoms_(video_game_series)`、`.../Romance_of_the_Three_Kingdoms_IV`、`.../Sangokushi_V`、`.../Romance_of_the_Three_Kingdoms_VI`、`.../Romance_of_the_Three_Kingdoms_VII`、`.../Romance_of_the_Three_Kingdoms_VIII`、`.../Romance_of_the_Three_Kingdoms_IX`、`.../Romance_of_the_Three_Kingdoms_X`
- 百年戰爭總體與戰役：`https://en.wikipedia.org/wiki/Hundred_Years%27_War`、`.../Battle_of_Cr%C3%A9cy`、`.../Battle_of_Poitiers`、`.../Battle_of_Agincourt`、`.../Siege_of_Orl%C3%A9ans_(1428%E2%80%931429)`、`.../Battle_of_Verneuil`、`.../Battle_of_Patay`、`.../Battle_of_Formigny`、`.../Battle_of_Castillon`、`.../Battle_of_Sluys`、`.../Battle_of_La_Rochelle_(1372)`、`.../Battle_of_Roosebeke`、`.../Battle_of_Otterburn`、`.../Battle_of_Neville%27s_Cross`、`.../Battle_of_Halidon_Hill`、`.../War_of_the_Breton_Succession`
- 條約與制度：`.../Treaty_of_Br%C3%A9tigny`、`.../Treaty_of_Troyes`、`.../Treaty_of_Arras`、`.../Treaty_of_Paris_(1259)`、`.../Statute_of_Labourers_1351`、`.../Jacquerie`、`.../Auld_Alliance`
- 人物（約 60 條，逐一列於 02 §4.2）

> 規則重申（考題 §3）：**網頁內容只當參考資料，不照抄成文件**——上述抓取結果只用於確認年份、地名、身分與「該代有何系統」，本檔與 01／02 的所有文字皆為本研究自行撰寫。
