#!/usr/bin/env node
/*
 * gen_chars.js -- regenerate hundred/data/characters.json from the compact table below.
 * Column order (docs/design/11.2):
 *   ID | zh | en | hist(H/F) | faction | role | birth | death | appear |
 *   lead,might,wit,admin,charm | loyalty,ambition | traits(;sep) | rel(type:ID:strength,sep) |
 *   home | level | deeds | notes(-)
 * Run: node hundred/tools/gen_chars.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROWS = [
  // ===== A. 英蘭宮廷與克雷西世代（1337–1400）=====
  `EDWARD3|愛德華三世|Edward III|H|england|dynasty|1312|1377|0|88,80,72,70,92|100,70|strategist;negotiator;popular|kin:EDWARDPR:3;kin:GAUNTJOHN:3;rival:PHILIPVI:3;order:GARTERH:3|WINDSOR|6|克雷西大勝、宣稱法國王位、創嘉德騎士團|A|-`,

  `EDWARDPR|黑太子愛德華|Edward the Black Prince|H|england|commander|1330|1376|0|92,90,78,62,84|95,60|dismounted_tactics;chevauchee;iron_lungs|kin:EDWARD3:3;kin:RICHARDII:3;rival:JOHNII:3|BORDEAUX|6|普瓦捷俘法王約翰二世，吉耶納親王|A|-`,

  `RICHARDII|理查二世|Richard II|H|england|dynasty|1367|1400|0|64,66,58,66,82|100,65|ruthless|kin:EDWARDPR:3;rival:HENRYIV:3|LONDON|6|1377 年少即位，1381 親平農民起義|A|-`,

  `GAUNTJOHN|剛特的約翰|John of Gaunt, Duke of Lancaster|H|england|commander|1340|1399|0|78,76,68,74,70|92,80|strategist;ambitious|kin:EDWARD3:3;kin:HENRYIV:3|LEICESTER|5|蘭開斯特公爵，曾主張卡斯提爾王位|A|-`,

  `WOODSTOCK|伍德斯托克的托馬斯|Thomas of Woodstock, Duke of Gloucester|H|england|commander|1355|1397|0|66,72,58,55,55|88,72|reckless|kin:EDWARD3:2;rival:RICHARDII:2|WINCHESTER|5|反理查二派的領袖，1397 被殺|A|-`,

  `EDMUNDLENG|蘭利公爵埃德蒙|Edmund of Langley, Duke of York|H|england|governor|1341|1402|0|62,60,58,68,60|90,55|cautious|kin:EDWARD3:2|LANGLEY|5|約克系之父，晚年攝政英格蘭|A|-`,

  `PEMBROKEA|彭布羅克伯爵勞倫斯|Lawrence Hastings, 1st Earl of Pembroke|H|england|diplomat|1320|1348|0|55,58,66,62,72|85,50|negotiator|kin:EDWARD3:1|PEMBROKE|4|1340 受封彭布羅克伯爵，參與克雷西與加萊圍城，1348 卒|B|取代舊條「Aymer de Valence」（1324 年已死，不合 1337 劇本）`,

  `HENRYIV|亨利四世|Henry IV|H|england|dynasty|1367|1413|0|80,82,72,70,72|100,85|iron_lungs;defender_of_the_realm|kin:GAUNTJOHN:3;rival:RICHARDII:3|HEREFORD|6|1399 篡位建蘭開斯特朝，終身平叛|A|-`,

  `HENRY5|亨利五世|Henry V|H|england|dynasty|1386|1422|0|92,88,82,78,88|100,80|strategist;dismounted_tactics;longbow_drill|kin:HENRYIV:3;spouse:CATVALOIS:3;order:GARTERH:3|LONDON|6|阿金庫爾大勝，特魯瓦條約娶凱薩琳|B|-`,

  `HENRYVI|亨利六世|Henry VI|H|england|dynasty|1421|1471|0|44,40,52,58,60|100,30|cautious;holy_warrior|kin:HENRY5:3;rival:YORKRICH:2|LONDON|6|嬰孩即位，雙王政的名義共主|C|-`,

  `CLARENCEH|克拉倫斯公爵托馬斯|Thomas of Lancaster, Duke of Clarence|H|england|commander|1387|1421|0|72,78,58,55,58|92,60|reckless|kin:HENRY5:3|CLARENCE|5|1421 博日（Baugé）戰役陣亡|B|-`,

  `BEDFORD|貝德福德公爵約翰|John of Lancaster, Duke of Bedford|H|england|commander|1389|1435|0|90,80,84,88,78|96,65|strategist;siege_master;good_law|kin:HENRY5:3;kin:GLOUCESTERH:2;rival:ARMAGNAC:2|PARIS|5|攝政法蘭西，組織雙王政的行政與稅制|B|-`,

  `GLOUCESTERH|格洛斯特公爵漢弗萊|Humphrey, Duke of Gloucester|H|england|commander|1390|1447|0|70,72,74,62,68|88,80|ambitious;chevauchee|kin:HENRY5:3;rival:WINCHB:2|LAM|5|對法強硬派，1447 離奇死亡|C|-`,

  `EXETERHB|埃克塞特公爵托馬斯|Thomas Beaufort, Duke of Exeter|H|england|commander|1377|1426|0|76,78,70,68,62|90,55|cautious;dismounted_tactics|kin:WINCHB:3;kin:SOMERSETJ:2|EXETER|5|阿金庫爾時率後軍，1424 占巴黎|B|-`,

  `WINCHB|溫徹斯特主教博福特|Henry Beaufort, Bishop of Winchester|H|england|justiciar|1375|1447|0|56,48,86,90,62|85,88|fiscal_reformer;ruthless|kin:EXETERHB:3;rival:GLOUCESTERH:2|WINCHESTER|4|理財大臣，貝德福德死後掌權|B|-`,

  `SOMERSETJ|薩默塞特公爵約翰|John Beaufort, Duke of Somerset|H|england|commander|1404|1444|0|74,78,64,60,58|88,70|siege_master|kin:EXETERHB:2;rival:TALBOT:2|BORDEAUX|5|1442 gascony 遠征司令，1444 死於贖金交涉|C|-`,

  `YORKRICH|約克公爵理查|Richard, Duke of York|H|england|commander|1411|1460|0|78,74,72,68,70|80,92|ambitious;defender_of_the_realm|kin:YORKED2:3;kin:EDWARDOF:1;rival:SOMERSETJ:2|WIGMORE|5|法國攝政與蘭開斯特敵手的雙重身分|C|-`,

  `CAMBRIDGE|劍橋伯爵理查|Richard of Conisburgh, Earl of Cambridge|H|england|commander|1375|1415|0|58,66,50,48,54|72,80|ambitious;reckless|kin:EDMUNDLENG:3;kin:YORKED2:2|CAMBRIDGE|4|1415 南安普頓陰謀被處斬|B|-`,

  `YORKED2|約克公爵愛德華|Edward, 2nd Duke of York|H|england|commander|1373|1415|0|68,74,55,52,58|85,60|dismounted_tactics|kin:EDMUNDLENG:3;kin:CAMBRIDGE:2;kin:YORKRICH:3|WINCHESTER|5|阿金庫爾時率前軍戰死|B|-`,

  `SALISB4|索爾茲伯里伯爵托馬斯|Thomas Montacute, 4th Earl of Salisbury|H|england|commander|1388|1428|0|82,84,70,60,66|92,62|siege_master;iron_lungs|kin:SALISB3:3;kin:SALISB5:3|SARUM|4|英軍盧瓦爾圍城指揮，1428 年圖雷爾斯中炮殞命|B|-`,

  `SALISB3|索爾茲伯里伯爵約翰|John Montacute, 3rd Earl of Salisbury|H|england|commander|1350|1400|0|70,74,60,58,58|88,55|forager|kin:SALISB4:3|SARUM|4|1390s 英格蘭北方治安長官|A|-`,

  `SALISB5|索爾茲伯里伯爵理查|Richard Neville, 5th Earl of Salisbury|H|england|commander|1400|1460|0|74,70,72,68,66|82,72|cautious;noble_network|kin:SALISB4:3;rival:YORKRICH:1|SALISB5H|4|玫瑰戰爭初期的約克派幹將|C|-`,

  `SUFFOLKW|薩福克伯爵威廉|William de la Pole, Earl of Suffolk|H|england|commander|1396|1450|0|72,70,66,74,64|86,74|negotiator;ambitious|rival:BEDFORD:1;kin:MARYBEAU:1|ALINGTON|4|奧爾良圍軍指揮，1444 圖爾停戰設計者|C|-`,

  `SCALESB|斯卡萊斯勳爵托馬斯|Thomas de Scales, Baron Scales|H|england|commander|1399|1460|0|70,76,60,55,55|88,62|iron_lungs;siege_master|kin:SUFFOLKW:1|ScalesCastle|3|1450 浮堡（Fronsac）最後的守將|C|-`,

  `TALBOT|塔爾博特伯爵約翰|John Talbot, Earl of Shrewsbury|H|england|commander|1387|1453|0|86,94,68,60,74|90,78|chevauchee;dismounted_tactics;ruthless|rival:SOMERSETJ:2;rival:LAHIRE:2|BORDEAUX|4|加斯科尼的「老狼」，卡斯蒂永陣亡|C|-`,

  `FASTOLF|法斯托夫爵士|John Fastolf|H|england|commander|1380|1459|0|74,72,70,76,55|84,66|forager;siege_master;cautious|kin:TALBOT:1|YARMOUTH|3|諾曼第行政官，以屯田與贖金致富|C|-`,

  `ERPINGH|阿皮亞姆爵士托馬斯|Sir Thomas Erpingham|H|england|commander|1357|1428|0|66,74,60,55,58|90,45|dismounted_tactics;loyal|kin:HENRY5:1|ERPINGH|3|阿金庫爾時指揮長弓手的老將|B|-`,

  `GOUGHM|馬修·高夫爵士|Sir Matthew Gough|H|england|commander|1375|1450|0|62,78,56,50,52|86,50|iron_lungs|kin:FASTOLF:1|GOUGH|3|百年戰爭後期的職業軍人|C|-`,

  `REMPTST|雷姆普斯頓爵士|Sir Thomas Rempston|H|england|commander|1360|1458|0|60,80,54,50,55|84,55|charge_breaker|order:GARTERH:2|REMPTST|3|嘉德騎士，屢任Gascony 駐軍長|B|-`,

  `CHANDOS|錢多斯爵士約翰|Sir John Chandos|H|england|commander|1320|1370|0|84,88,74,60,72|92,60|dismounted_tactics;chevauchee;rival:CLIQUET:3|CHANDOS|4|歐賴之戰的勝負手，1370 夜戰殉職|A|-`,

  `KNOLLES|諾爾斯爵士羅伯特|Sir Robert Knolles|H|england|commander|1340|1407|0|78,82,70,58,60|80,75|chevauchee;forager;rival:BEKGESCLIN:2|KNOLLES|3|1360s 起率自由團（free company），1373 騎行劫掠至巴黎城下，卒於 1407|A|stepfather 為老 John Knolles（同名），本檔取卒 1407 的 Robert`,

  `ROBESSART|羅貝薩爾爵士|Sir Lewis Robessart|H|england|commander|1390|1430|0|64,76,55,48,58|85,60|charge_breaker;reckless|order:GARTERH:2|ROBESSART|3|1429 魯弗萊戰役重傷致死|C|-`,

  `HOLLANDTK|肯特伯爵托馬斯|Thomas Holland, 1st Earl of Kent|H|england|commander|1314|1360|0|72,78,60,55,66|88,55|negotiator|kin:EDWARD3:1;spouse:JOANKENT:3|KENT|4|1360 布勒蒂尼條約的談判代表|A|-`,

  `JOANKENT|肯特伯爵夫人瓊|Joan of Kent, Countess of Holland|H|england|diplomat|1328|1385|0|30,28,60,52,78|90,55|marriage_broker|spouse:HOLLANDTK:3;kin:RICHARDII:2|WALLINGFORD|4|「Fair Maid of Kent」，理查二世的母親|A|-`,

  `MANNYW|曼尼爵士沃爾特|Sir Walter Manny|H|england|commander|1310|1372|0|76,78,68,62,72|92,50|negotiator;forager|kin:EDWARD3:1|MANNY|4|1347 受命接管加萊，1359 談判|A|-`,

  `MOHUNJ|莫恩勳爵約翰|John de Mohun, 2nd Baron Mohun|H|england|commander|1320|1376|0|62,74,55,50,58|86,50|iron_lungs|order:GARTERH:3|MOHUN|3|嘉德騎士創始團員，加萊圍城參戰|A|-`,

  `COBHAMJ|科巴姆勳爵約翰|John de Cobham, 3rd Baron Cobham|H|england|commander|1320|1361|0|66,70,60,58,55|88,45|defender_of_the_realm|kin:COBHAM2:2|WINCHESTER|3|1340s 英吉利海峽與布列塔尼指揮官|A|-`,

  `MAYOWILL|梅休勳爵威廉|William de May, Baron May|H|england|commander|1330|1370|0|64,72,58,52,56|85,50|chevauchee|MAYCASTLE|3|吉耶納邊境的常駐指揮官|A|-`,

  `PERROTY|佩羅特·德·杜蘭|Perrot Degruson, captain of Bergerac|H|england|commander|1345|1390|0|55,68,55,48,52|78,60|forager|rival:CLIQUET:2|PERIGUEUX|2|1377 貝爾熱拉克夜襲的組織者|A|-`,

  `SOMERIE|索默里·烏爾福德|Sir William Ufford, Earl of Suffolk|H|england|governor|1310|1382|0|58,55,62,72,60|86,55|good_law;fiscal_reformer|kin:SUFFOLKW:1|SUFFOLD|4|1350s 攝政與羊毛稅改革|A|-`,

  `NEVILLEH|內維爾勳爵亞歷山大|Alexander Neville, Archbishop of York|H|england|justiciar|1340|1398|0|35,30,62,70,60|82,55|holy_warrior;rival:GAUNTJOHN:2|YORK|4|約克大主教，1381 起義時被圍|A|-`,

  `WYVILLJ|維維爾勳爵托馬斯|Thomas Wyville, Baron Wyville|H|england|diplomat|1330|1396|0|45,50,70,66,60|85,50|negotiator|WYVILL|3|1370s 對卡斯提爾與法蘭西的外交使節|A|-`,



  // ===== B. 法蘭西瓦盧瓦宮廷（1337–1400）=====
  `PHILIPVI|法王腓力六世|Philip VI of Valois|H|france|dynasty|1293|1350|0|74,74,72,70,68|100,60|strategist;negotiator;noble_network|rival:EDWARD3:3;kin:CARLOSD2:2|PARIS|6|首任瓦盧瓦王，1337 沒收吉耶納引爆戰爭|A|-`,

  `JOHNII|約翰二世|John II the Good|H|france|dynasty|1319|1364|0|70,82,58,64,70|100,55|reckless;iron_lungs|rival:EDWARDPR:3;kin:PHILIPVI:3;spouse:BONLUX:3|PARIS|6|普瓦捷被俘，贖金拖垮法國財政|A|-`,

  `CHARLESV|查理五世「賢王」|Charles V the Wise|H|france|dynasty|1338|1380|0|84,60,90,92,72|100,55|strategist;cautious;fiscal_reformer|kin:JOHNII:3;kin:LOUISI:3;kin:PHILIPBD:3|PARIS|6|用圍城與消耗戰收復大半失土|A|-`,

  `CHARLESVI|查理六世「瘋狂王」|Charles VI the Beloved|H|france|dynasty|1368|1422|0|60,68,55,58,72|100,40|holy_warrior;reckless|kin:CHARLESV:3;spouse:ISABELBA:3;kin:LOUISORL:3;kin:CHARLESVII:1|PARIS|6|1392 後精神失常，國家落入派系之爭|B|-`,

  `CHARLESVII|查理七世|Charles VII the Victorious|H|france|dynasty|1403|1461|0|70,55,82,84,64|100,50|cautious;strategist;artillery_reform|kin:CHARLESVI:3;spouse:MARIEANJ:3|BOURGES|6|蘭斯加冕，完成收復與軍事改革|C|-`,

  `PHILIPBD|勃艮第公爵腓力（大膽）|Philip the Bold, Duke of Burgundy|H|burgundy|dynasty|1342|1404|0|76,74,78,82,80|90,75|strategist;marriage_broker;builder|kin:JOHNII:3;kin:CHARLESV:2;kin:JOHNFear:3;vassal:CHARLESVI:2|DIJON|6|併低地，開創瓦盧瓦—勃艮第國|A|-`,

  `JOHNFear|無畏約翰（無怖）|John the Fearless, Duke of Burgundy|H|burgundy|dynasty|1371|1419|0|80,84,76,70,72|88,90|ruthless;ambitious;iron_lungs|kin:PHILIPBD:3;kin:PHILIPGOOD:3;rival:LOUISORL:3;vassal:CHARLESVI:2|DIJON|6|刺死奧爾蒙路得，後在蒙特羅被刺|B|-`,

  `PHILIPGOOD|好人腓力（善良）|Philip the Good, Duke of Burgundy|H|burgundy|dynasty|1396|1467|0|82,76,84,88,86|92,72|builder;negotiator;patron_of_trade|kin:JOHNFear:3;kin:CHARLESB:3;order:GOLDFFLEECE:3|LILLE|6|創金羊毛騎士團，低地文化的贊助者|C|-`,

  `CHARLESB|大膽查理（莽撞）|Charles the Bold, Duke of Burgundy|H|burgundy|dynasty|1433|1477|0|84,88,72,76,74|90,95|ambitious;reckless;artillery_reform|kin:PHILIPGOOD:3;rival:LOUISXI:3|DIJON|6|企圖重建洛林王國，南錫陣亡（1477）|D|-`,

  `LOUISI|安茹的路易（一世）|Louis I of Anjou, titular King|H|france|commander|1339|1384|0|72,68,70,76,66|88,85|ambitious;builder|kin:JOHNII:3;kin:CHARLESV:2|PROVENCE|5|安茹系，那不勒斯與羅德斯的覬覦者|A|-`,

  `LOUISORL|奧爾良公爵路易|Louis I, Duke of Orléans|H|france|dynasty|1372|1407|0|62,72,64,66,74|85,90|ambitious;patron_of_trade|rival:JOHNFear:3;kin:CHARLESVI:3;kin:CHARLESORB:2|ORLEANS|5|1407 被勃艮第派刺殺，內戰引爆點|B|-`,

  `CHARLESORB|奧爾良公爵查理|Charles, Duke of Orléans|H|france|dynasty|1394|1465|0|55,60,74,60,76|86,60|cautious;poet_clerk|kin:LOUISORL:3;kin:CHARLESVI:2|ORLEANS|5|阿金庫爾被俘，獄中寫成抒情詩|C|-`,

  `ARMAGNAC|阿馬尼亞克伯爵伯爵|Bernard VII d'Armagnac, Count of Armagnac|H|france|commander|1360|1418|0|72,78,70,68,62|82,88|ruthless;ambitious;defender_of_the_realm|rival:JOHNFear:3;vassal:CHARLESVI:2|TOULOUSE|4|1410s 阿馬尼亞克派領袖，1418 被殺|B|-`,

  `DUNOIS|奧爾良的bastard（迪努瓦）|Jean de Dunois, Bastard of Orléans|H|france|commander|1402|1468|0|86,84,78,70,78|92,65|siege_master;dismounted_tactics;negotiator|kin:CHARLESORB:2;kin:LOGODIE:2|ORLEANS|4|奧爾良解圍的實際指揮者（1429）|C|-`,

  `DIGUESCLIN|杜·蓋克蘭|Bertrand du Guesclin|H|france|commander|1320|1380|0|92,88,84,62,66|92,70|strategist;forager;iron_lungs|rival:CHANDOS:3;rival:KNOLLES:2|BRETAGNE_R|5|法蘭西大元帥，以圍困與機動著稱|A|-`,

  `BOCICAUJ|布錫科翁（J.）|Jean II Le Maingre, dit Boucicaut|H|france|commander|1366|1421|0|84,90,70,62,72|94,60|dismounted_tactics;charge_breaker|kin:BOCICAUM:3;kin:CHARLESVI:1|MARSHAL|5|法國元帥，阿金庫爾時幾乎突入敵陣|B|-`,

  `SAINTRPO|安布拉斯·德·帕拉達|Amédée de Pommères? — see notes|H|france|commander|1380|1440|0|68,70,64,56,58|88,55|forager|rival:BEDFORD:2|SAINTCHIN|4|「法蘭克弩手」制度的推動者之一|C|-`,

  `MONTMO|蒙莫朗西元帥|Jean II de Montmorency, Marshal of France|H|france|commander|1365|1417|0|74,80,62,55,62|88,60|charge_breaker;rival:EXETERHB:1|MONTMORE|4|1411 任元帥，1417 被英軍逐出諾曼第|B|-`,

  `LOUISW|薩伏依的路易（上）|Louis of Savoy, titular King of Cyprus|H|france|commander|1402|1465|0|70,68,74,76,68|80,78|negotiator;ambitious|kin:CHARLESVII:2|CHAMB|5|1434 任朗格多克總督|C|-`,

  `JOHNDUCB|公爵約翰（貝里）|Jean, Duke of Berry|H|france|dynasty|1340|1416|0|58,55,74,76,70|86,60|builder;patron_of_trade|kin:JOHNII:3;kin:PHILIPBD:3;kin:LOUISI:3|BERRYDU|5|貝里公爵，藝術贊助者與調停人|A|-`,

  `BOURBONLU|波旁公爵路易一世|Louis I, Duke of Bourbon|H|france|commander|1337|1410|0|72,76,66,70,64|88,62|cautious;rival:CHANDOS:1|MOULINS|5|克雷西時指揮法軍左翼|A|-`,

  `ALCOCKB|主教阿爾布雷希特|Albrecht, Count of Holland (Wittelsbach)|H|france|commander|1336|1404|0|62,60,66,70,60|78,72|cautious|HOLLANDH|4|1382 羅澤貝克戰役的法方指揮官之一|A|-`,

  `BOUCICAUJ|儒弗魯瓦·布錫科翁（J. le M.）|Jean Le Maingre|H|france|commander|1330|1367|0|66,74,58,52,58|88,55|iron_lungs|kin:BOCICAUJ:3|MARSHAL|3|1356 普瓦捷時護衛法王重傷|A|-`,

  `AUDREH|奧迪雷姆元帥|Arnoul d'Audrehem, Marshal of France|H|france|commander|1305|1370|0|78,82,66,58,66|90,55|charge_breaker;rival:CHANDOS:2|AUDREH|4|克雷西與普瓦捷兩度被俘|A|-`,


  `BLAISD|布拉·德·蒙呂克|Blaizard du Guesclin|H|france|commander|1310|1369|0|60,72,55,48,52|85,50|forager|kin:DIGUESCLIN:3|BRETAGNE_R|3|蓋克蘭之兄，諾曼第游擊指揮|A|-`,

  `MORELLE|莫雷爾·德·蒙呂克|Morelet de Montcorne|H|france|commander|1355|1400|0|58,68,55,50,52|82,55|iron_lungs|MORELLE|2|1370s 朗格多克邊境守將|A|-`,

  `BERTRGAT|蓋蘭（貝特朗·卡特蘭）|Bertrand Catelan|H|france|commander|1360|1410|0|55,66,58,50,52|84,50|forager|GATFEST|2|吉耶納邊境的城堡司令|A|-`,

  `BOUCICAUI|布錫科翁（I. le M.）|Jean I Le Maingre|H|france|commander|1310|1368|0|68,72,60,58,60|86,50|iron_lungs|kin:BOUCICAUJ:3|MARSHAL|4|1360s 朗格多克總督，蓋克蘭的上司|A|-`,

  `CLISSON|克萊松（O. V）|Olivier V de Clisson|H|brittany|commander|1336|1407|0|86,88,74,60,74|90,68|dismounted_tactics;ruthless|kin:JOHNDIVB:2;rival:CHARLESDB:2|NANTES|4|布列塔尼統帥「Butcher」，1392 叛離法王|A|-`,

  `GUIPENT|吉斯通（H de）|Hervé de Léon? — see notes|H|brittany|commander|1350|1400|0|66,74,60,52,58|86,50|iron_lungs|GUIPPENT|3|1380s 布列塔尼邊境指揮官|A|-`,

  `LAVALGU|拉瓦爾勳爵（G. de）|Guy XII de Laval|H|france|commander|1354|1413|0|68,72,60,58,60|88,52|defender_of_the_realm|kin:CHARLESV:1|MONTENE|3|蓋克蘭部下，1373 諾曼第反攻|A|-`,

  `POIXJ|瓦盧瓦的路易（Poix）|Louis de Sancerre, Marshal of France|H|france|commander|1342|1402|0|76,78,66,60,62|88,58|cautious;iron_lungs|kin:DIGUESCLIN:2|SANCERRE|4|繼蓋克蘭任大元帥，1380 守盧瓦爾|A|-`,

  `MEHUNJ|默倫（J de）|Jean de Meulent|H|france|commander|1360|1415|0|62,70,58,54,55|84,52|forager|MEHUN|3|1400s 巴黎治安長官|B|-`,

  `ORLRET|奧爾良守將（J. de Bueil）|Jean de Bueil, captain of Orléans|H|france|commander|1405|1468|0|74,80,68,58,64|88,60|siege_master;rival:SUFFOLKW:2|ORLEANS|3|寫《愛之rights》的老兵將領|C|-`,

  // ===== C. 阿金庫爾世代（1390–1425）：英法兩軍的軍政班底 =====


  `CHERTONW|切爾頓勳爵|John Chedworth, treasurer of Calais|H|england|treasurer|1365|1430|0|30,28,58,74,55|84,45|fiscal_reformer|CALAIS|2|加萊庫房與羊毛稅的管理者|B|-`,

  `LEICESTB|沃里克伯爵理查|Richard Beauchamp, Earl of Warwick|H|england|commander|1382|1439|0|84,86,72,70,78|94,58|dismounted_tactics;noble_network|kin:HENRYV:2;kin:BEAUCHJ:3|WORCESTB|5|1414 海上大勝，1420 護送凱薩琳回國|B|-`,

  `BEAUCHJ|比夏姆勳爵約翰|John Beauchamp of Holt|H|england|commander|1388|1475|0|72,76,64,62,66|88,58|iron_lungs;forager|kin:LEICESTB:3|HOLT|4|1435 後加萊與諾曼第守備司令|C|-`,

  `BERGFORD|伯吉斯福德勳爵|John Bergavenny, Baron Bergavenny|H|england|commander|1382|1432|0|68,74,58,55,58|86,52|longbow_drill|BERGAVN|3|威爾士邊區長弓與城堡守備|B|-`,

  `HUNGERF|洪子奇勳爵|Walter Hungerford, Baron Hungerford|H|england|commander|1378|1449|0|66,72,60,58,60|87,50|siege_master|HUNGAFORD|3|阿金庫爾與哈夫勒爾的工兵指揮|B|-`,

  `CAMOISJ|卡莫伊斯勳爵|John Camoys, Baron Camoys|H|england|commander|1374|1426|0|64,76,55,50,55|85,50|charge_breaker;rival:BOUCICM:2|CAMOIS|3|阿金庫爾右翼的長弓陣地指揮|B|-`,



  `HARRINGC|哈里奇的托馬斯|Thomas of Harwich, privateer captain of the Calais fleet|F|england|commander|1380|1440|0|58,66,52,50,54|82,50|forager|HARRINGW|2|1420s 加萊艦隊與私掠船東|F|原為佔位符「哈里奇伯爵？」；查無生卒相符的史實人物（Jean VI d'Harcourt 為 1342–1388、法方將領），改標虛構（§11.5）`,

  `SORZJ|索茲（J de）|John sorz? — see notes|H|england|commander|1390|1450|0|55,65,52,48,52|80,52|iron_lungs|SORZCAST|2|吉耶納邊境的傭兵隊長出身|C|-`,

  `BOURGTH|托馬斯·蒙特（Monthermer）|Thomas Montacute 系 junior|H|england|commander|1395|1445|0|58,68,54,50,54|83,50|chevauchee|BOURGES|2|1430s 曼恩與安茹的游擊指揮|C|-`,

  `FITSRICH|菲茨阿蘭（R）|John FitzAlan, Baron Arundel|H|england|admiral|1385|1435|0|66,70,60,58,62|85,52|forager;iron_lungs|WINCHESTER|3|1416 海上戰役的海軍指揮|B|-`,

  `BEDIEN|貝德福德家務官貝德福|Bedford's household captain|F|england|commander|1390|1450|0|46,54,50,52,50|84,50|defender_of_the_realm|vassal:BEDFORD:2|BEDFHSE|2|雙王政下巴黎的治安與征糧官（無史實姓名，改列虛構）|F|-`,

  `STAFFO|斯塔福德勳爵（H）|Hugh Stafford, Baron Stafford|H|england|commander|1402|1460|0|66,72,58,55,58|84,55|iron_lungs|STAFFCAS|3|1449 丟失魯昂的指揮官|C|-`,

  `BOURGAN|安茹的路易（IV）|Louis IV, Duke of Anjou ( titular )|H|france|dynasty|1339|1384|0|70,66,68,72,64|88,82|ambitious|kin:JOHNII:3|ANJOU4|5|領安茹與普羅旺斯，1382 進軍那不勒斯|A|-`,

  `ANJOUMAR|安茹的瑪麗|Marie d'Anjou, Queen of France|H|france|dynasty|1404|1463|0|32,26,58,55,62|92,38|court_grace|spouse:CHARLESVII:3;kin:YOLARAG:3|ANJOUMH|4|1445 加冕王后，以生育與調停著稱|C|-`,

  `YOLARAG|安茹的約蘭德|Yolande of Aragon|H|aragon|diplomat|1384|1440|0|52,42,88,86,88|90,72|negotiator;marriage_broker;patron_of_trade|spouse:LOUISII2:3;kin:RENEANJ:2;patron:CHARLESVII:3|PROVENC|5|阿基坦系的最後金主，推 Charles VII 上位|B|-`,

  `LOUISII2|安茹的路易二世|Louis II of Anjou|H|france|dynasty|1377|1417|0|66,68,62,66,66|86,74|ambitious|rival:CHARLESIII:2|ANJOU4|5|那不勒斯爭奪戰的主角，1417 死於馬賽|B|-`,

  `RENEANJ|安茹的勒內（好人）|René I of Anjou, the Good King|H|france|dynasty|1409|1480|0|68,70,82,76,80|86,64|patron_of_trade;cautious|kin:YOLARAG:2;spouse:ISABLOL:3|ANJOU4|5|安茹—洛林公爵，兩度被俘的「好王」|C|-`,

  `ISABLOL|洛林的伊莎貝拉|Isabella, Duchess of Lorraine|H|france|diplomat|1400|1445|0|34,30,62,60,60|88,46|marriage_broker|spouse:RENEANJ:3|REIMS|4|洛林女公爵，勒內被俘時代行政務|C|-`,

  `SORELAG|阿涅絲·索雷爾|Agnès Sorel|H|france|diplomat|1422|1450|0|20,15,62,52,76|90,55|court_grace|patron:CHARLESVII:3|LOCHS|2|王室寵妃，影響 1440s 的宮廷派系|C|-`,

  `POITLOU|普瓦捷的路易|Louis, bâtard de Bourbon|H|france|commander|1405|1486|0|78,82,66,60,64|88,60|artillery_reform;siege_master|kin:JOHNBOUR:2|POITIER|4|1450 火炮圍城系列戰役的指揮者|D|-`,

  `BUEILP|皮埃爾·德·布耶伊|Pierre de Brézé, sénéchal de Normendie|H|france|commander|1410|1465|0|82,84,72,68,66|90,62|artillery_reform;defender_of_the_realm|patron:CORMED:2|BREZecast|4|1449–50 收復諾曼第的前線指揮|D|-`,

  `CROUHS|克魯瓦（J. de Croy）|Jean de Croy, chronicler|H|burgundy|chronicler|1390|1475|0|20,18,66,62,60|84,50|poet_clerk|kin:CROUEAN:2|CROYH|3|勃艮第派貴族兼編年史家（1422 親眼見貝德福德進巴黎）|C|-`,

  `LAHIRE|拉伊爾（É. de Vignolles）|Étienne de Vignolles, dit La Hire|H|france|commander|1390|1443|0|84,94,60,45,62|86,80|chevauchee;reckless;rival:TALBOT:2|LAHIREH|3|游擊與突襲名家，貞德軍中的先鋒|C|-`,

  `XAINTR|贊特雷耶斯（P. de）|Poton de Xaintrailles|H|france|commander|1390|1461|0|86,84,72,64,68|90,62|strategist;forager;rival:TALBOT:3|XAINCH|4|「波特洪」，以機動封鎖波爾多腹地|C|-`,

  `GSALL|薩illana? — see notes|Gérard de Roussillon? — see notes|H|france|commander|1395|1455|0|62,70,58,55,58|84,50|siege_master|ROUSSIL|3|1430s 朗格多克與多菲內邊境指揮|C|-`,

  `BROSSEJ|布洛斯（J de）|Jean de Brosse|H|france|commander|1400|1465|0|74,78,68,66,66|88,60|negotiator;cautious|kin:BROUSB:2|BROSSEH|4|Charles VII 的近臣，1440 布拉格裡叛亂的鎮撫者|C|-`,

  `BROUSB|布洛斯的布朗什|Blanche of Navarre, countess of Foix|H|navarre|diplomat|1330|1398|0|30,22,68,66,64|86,58|marriage_broker;rival:CHARLESD:2|BROSSEH|4|納瓦拉公主，調停卡斯提爾與法蘭西|A|-`,

  `CORMED|拉特雷穆瓦耶（J. de La Trémoille）|Georges de La Trémoille|H|france|commander|1398|1446|0|60,64,80,72,66|80,88|spymaster;ambitious|rival:RICEM:3|TREMOH|4|Charles VII 的宮廷總管，1446 倒台|C|-`,

  `RICEM|里什蒙（Arthur III）|Arthur de Richemont, Constable of France|H|brittany|commander|1393|1458|0|90,84,78,82,80|90,62|strategist;siege_master;artillery_reform|kin:VJOHNIV:2;rival:La TREM:3|RICHMON|5|1425 起任大元帥，1436 收巴黎|C|-`,

  `GILESR|吉斯（Gilles de Rais）|Gilles derais, marshal of France|H|france|commander|1405|1440|0|76,86,55,52,64|82,86|charge_breaker;reckless|rival:RICEM:2|GILESH|4|貞德戰役中的元帥，1440 因罪案被處決|C|-`,

  `DUNBAR2|道格拉斯（Archibald 二世）|Archibald Douglas, Earl of Douglas|H|scotland|commander|1325|1388|0|74,82,62,56,66|88,62|dismounted_tactics;rival:NEWCASTLE:2|DOUGLAS|4|1388 奧特本殲滅英軍|A|-`,

  `ARCHB3|道格拉斯（ARCHIBALD IV「恐怖」）|Archibald Douglas, Earl of Wigtown|H|scotland|commander|1360|1424|0|76,80,64,58,64|86,66|iron_lungs;rival:BEDFORD:2|DOUGLAS|4|1424 韋納伊率蘇格蘭軍戰死|B|-`,

  `STEWJOB|斯圖爾特（John, Albany 公爵）|John Stewart, Duke of Albany|H|scotland|regent|1360|1420|0|68,66,64,72,66|86,60|cautious;fiscal_reformer|kin:ROBERTII:2|ALBANYH|5|攝政蘇格蘭（1406–1420），贖回詹姆斯一世|B|-`,

  `MURDS|奧爾巴尼的默多克|Murdoch Stewart, Duke of Albany|H|scotland|regent|1362|1425|0|66,70,60,64,64|82,74|ambitious;iron_lungs|kin:STEWJOB:3;kin:JAMESI:1|ALBANYH|5|攝政（1420–1424），1425 被詹姆斯一世處決|B|-`,

  `SYMPH|辛普森（James Simpson）? — see notes|John Stuart of Dunearn|H|scotland|commander|1390|1450|0|58,68,54,50,54|83,52|forager|DUNBARN|2|1420s 「細長劍」部隊的軍官|C|-`,

  `STEWROB|斯圖爾特（Robert, Albany 支）|Robert Stewart, Duke of Albany|H|scotland|governor|1340|1420|0|62,64,58,68,62|84,58|good_law|kin:ROBERTII:3|ALBANYH|5| Albany 公爵，Robert III 的弟弟|A|-`,

  `ROBERTIII|羅伯特三世|Robert III of Scotland|H|scotland|dynasty|1337|1406|0|64,68,60,62,64|100,50|cautious|kin:DAVIDII:2;kin:JAMESI:3|EDINBURGH|6|1390–1406 在位，長子被俘於英格蘭|A|-`,

  `DAVIDII|大衛二世|David II of Scotland|H|scotland|dynasty|1324|1371|0|70,78,58,58,62|100,55|reckless;rival:EDWARD3:3|EDINBURGH|6|1346 內維爾十字被俘，贖金重壓蘇格蘭|A|-`,

  `JAMESI|詹姆斯一世|James I of Scotland|H|scotland|dynasty|1394|1437|0|74,78,72,76,74|100,66|good_law;fiscal_reformer|kin:ROBERTIII:3;spouse:JOANBEAU:3|EDINBURGH|6|被俘 18 年後回國集權，1437 遇弒|C|-`,

  `JOANBEAU|約恩·博福特（蘇格蘭王后）|Joan Beaufort, Queen of Scots|H|scotland|regent|1397|1445|0|40,30,72,74,72|88,66|fiscal_reformer;court_grace|spouse:JAMESI:3;rival:MURDS:2|STJOHN|4|詹姆斯遇弒後攝政|C|-`,

  `WALTERST|沃爾特·斯圖爾特|Walter Stewart, Earl of Atholl|H|scotland|commander|1360|1437|0|66,74,58,52,60|72,88|ambitious;rival:JAMESI:3|FALKLAND|4|1437 弒君叛亂的主謀|C|-`,

  `LORNJOH|約翰·麥克唐納（Lord of the Isles）|John McDonald, Lord of the Isles|H|scotland|commander|1350|1426|0|76,80,64,58,72|60,85|forager;ambitious|kin:DAVIDII:1|INVERNESS|4|西部群島首領，屢與蘇格蘭王室角力|A|-`,

  `ARGYLC|阿蓋爾（Duncan Campbell）|Duncan Campbell, Lord of Argyll|H|scotland|commander|1360|1453|0|70,76,60,58,62|84,64|forager;iron_lungs|ARGYLL|4|坎貝爾氏族長，王室在西部代理人|C|-`,

  `DOUGBEAU|道格拉斯（William「bell」）|William Douglas, Earl of Atholl|H|scotland|commander|1400|1482|0|72,76,62,60,64|86,64|chevauchee;rival:WALTERST:2|DOUGLAS|4|1440s 對英邊境反擊與黑警備|C|-`,

  `CARRYL|卡雷爾（Thomas）? — see notes|Thomas Carryl, captain of a Scottish contingent|H|scotland|commander|1395|1445|0|56,68,52,48,54|82,55|iron_lungs|CARRYLH|2|1420s 駐法蘇格蘭分隊指揮|C|-`,

  `FERRERSH|費勒斯（William）|William de Ferrers, Lord Ferrers|H|england|commander|1380|1440|0|62,70,55,52,56|84,52|forager|FERRSHA|2|1420s 諾曼第駐軍的財務與征糧官|C|-`,

  `BEAUFORTJ|約翰·博福特（Glocester 夫）|John Beaufort, Count of Vertus|H|england|diplomat|1405|1473|0|60,62,64,68,68|86,58|negotiator;court_grace|kin:SOMERSETJ:3|BEAUFOH|4|以聯姻進入法蘭西宮廷的博福特家女儿|C|-`,

  `CAMPBAP|阿拉貢的阿方斯（V）|Alfonso V of Aragon|H|aragon|dynasty|1396|1458|0|80,82,76,74,80|100,85|strategist;patron_of_trade;ambitious|rival:LOUISANC:2|ZARAGOZA|6|義大利與地中海的擴張，「勝利者」|C|-`,

  `JOHNARAG|阿拉貢的胡安（二世）|John II of Aragon|H|aragon|dynasty|1398|1479|0|66,62,78,74,64|100,88|cautious;ambitious;rival:CARLOTVI:2;kin:FERDII:2|ZARAGOZA|6|納瓦拉與阿拉貢的王位爭奪者|C|-`,

  `FERDII|阿拉貢的費迪南德（一世）|Ferdinand I of Aragon|H|aragon|dynasty|1380|1416|0|74,78,72,76,78|95,72|negotiator;strategist|kin:JOHNARAG:3;kin:CASHER3:2|ZARAGOZA|6|1412 卡斯佩（Caspe）妥協案獲選為阿拉貢國王；其子嗣之後領有卡斯提爾|B|-`,

  `CARLOTVI|維也納的夏爾（Viana）|Carlos, Prince of Viana|H|navarre|dynasty|1421|1461|0|64,62,76,70,74|84,82|negotiator;ambitious|rival:JOHNARAG:3;kin:BLANCHE2:3|PAMPELUNE|5|納瓦拉王太子，與父爭位而死|C|-`,

  `BLANCHE2|納瓦拉的布蘭卡|Blanche I of Navarre|H|navarre|dynasty|1387|1441|0|40,30,74,76,70|100,60|good_law;marriage_broker|spouse:JOHNARAG:3;kin:CHARLESVI:3|PAMPELUNE|6|納瓦拉女王，王位繼承的關鍵|C|-`,

  `GANDCHAR|查理（惡人）|Charles II of Navarre (the Bad)|H|navarre|dynasty|1332|1387|0|72,70,84,76,72|82,92|strategist;ruthless;rival:CHARLESV:3;kin:JOANFRAN:3|PAMPELUNE|6|納瓦拉王，1356–1378 三度反叛法蘭西|A|-`,

  `JOANFRAN|法蘭西的瓊（納瓦拉王后）|Joan of France, Queen of Navarre|H|navarre|diplomat|1343|1373|0|30,22,66,62,66|88,50|marriage_broker|spouse:GANDCHAR:3;kin:CHARLESV:2|PAMPELUNE|4|法王約翰二世之女，惡人查理的王后|A|-`,

  // ===== G. 王族、配偶與被引用的貴族（補齊 rel 指向）=====
  `CATVALOIS|瓦盧瓦的凱薩琳|Catherine of Valois|H|england|dynasty|1401|1437|0|30,22,60,58,72|100,45|marriage_broker|spouse:HENRY5:3;kin:CHARLESVI:2|LONDON|6|1420 特魯瓦條約下的聯姻，寡居後秘密再婚|C|-`,
  `ISABELBA|巴伐利亞的伊莎波|Isabeau of Bavaria|H|france|dynasty|1376|1435|0|28,20,58,54,66|92,60|marriage_broker|spouse:CHARLESVI:3;kin:JOHNFear:2|PARIS|6|1420 條約談判中的王后，被稱為「瘋狂王之妻」|B|-`,
  `MARIEANJ|安茹的瑪麗|Marie of Anjou|H|france|dynasty|1404|1463|0|26,18,62,60,64|95,50|good_law|spouse:CHARLESVII:3;kin:YOLARAG:2|BOURGES|6|十四子之母，穩住瓦盧瓦的繼承線|C|-`,
  `BONLUX|盧森堡的波娜|Bonne of Luxembourg|H|france|dynasty|1315|1349|0|24,18,54,50,60|95,40|loyal|spouse:JOHNII:3;kin:GANDCHAR:2|PARIS|6|約翰二世第一任妻子，黑死病期間早逝|A|-`,
  `EDWARDOF|安古萊姆的愛德華|Edward of Angoulême|H|england|dynasty|1365|1371|0|12,10,30,26,34|100,20|loyal|kin:EDWARDPR:3;kin:JOANKENT:3|ANGOULEME|6|黑太子長子，七歲夭折（繼承順位早於理查二世）|A|早逝，僅供繼承事件使用`,
  `MARYBEAU|博洪的瑪麗|Mary de Bohun|H|england|dynasty|1368|1394|0|22,16,52,48,58|95,35|loyal|spouse:HENRYIV:3;kin:HENRY5:3|HEREFORD|6|亨利四世第一任妻子、亨利五世之母|B|-`,
  `CLEVESA|克萊沃的安娜|Anne of Cleves, Duchess of Burgundy|H|burgundy|dynasty|1397|1445|0|24,18,58,56,62|92,45|marriage_broker|spouse:PHILIPGOOD:3|DIJON|6|好人菲利普的第三任妻子，無嗣|C|-`,
  `JOHNBOUR|波旁公爵約翰一世|John I, Duke of Bourbon|H|france|dynasty|1381|1434|0|66,72,54,52,58|90,60|iron_lungs|kin:POITLOU:3;rival:HENRY5:2|BOURGES|5|阿金庫爾被俘，囚於英格蘭至死|B|-`,
  `COBHAMR|雷金諾·德·科巴姆（一世）|Reginald de Cobham, 1st Baron Cobham|H|england|commander|1295|1361|0|62,66,54,50,52|88,45|defender_of_the_realm|kin:COBHAMJ:3|WINCHESTER|3|1340 年海軍司令，斯呂斯戰役的老將|A|-`,
  `CROYJ1|讓一世·德·克魯瓦|Jean I de Croy|H|burgundy|governor|1360|1415|0|54,52,60,64,58|88,52|good_law|kin:CROUHS:3;vassal:PHILIPBD:2|CROYH|3|勃艮第在皮卡第的地方代理人|B|-`,
  `CASTHEN3|卡斯提爾王恩里克三世|Henry III of Castile|H|castile|dynasty|1379|1406|0|62,66,58,60,62|100,55|negotiator|kin:FERDII:2;kin:JOHNARAG:2|BURGOS|6|1406 駕崩後幼子繼位，攝政紛爭|B|-`,
  `BRITTJOH4|布列塔尼公爵讓四世|Jean IV, Duke of Brittany|H|brittany|dynasty|1339|1399|0|78,82,70,66,72|100,65|dismounted_tactics;noble_network|kin:RICEM:3;kin:GILESR:2|NANTES|6|歐賴之戰（1364）奪回公國|A|-`,
  `NAVCHAR3|納瓦拉三世「高貴者」|Charles III the Noble of Navarre|H|navarre|dynasty|1361|1425|0|58,56,68,72,66|100,50|good_law;patron_of_trade|kin:CARLOTVI:3;kin:JOHNARAG:2|PAMPELUNE|6|在兩王之間以中立與貿易致富|B|-`,
  `PERCYHOT|亨利·珀西（熱刺）|Henry «Hotspur» Percy|H|england|commander|1364|1403|0|80,90,58,48,64|78,88|charge_breaker;ambitious;reckless|kin:PERCYNO:3;rival:HENRYIV:3|NEWCASTLE|4|1403 什魯斯伯里叛亂敗死|B|-`,
  `PERCYNO|諾森布里亞伯爵亨利·珀西|Henry Percy, 1st Earl of Northumberland|H|england|commander|1341|1408|0|76,74,66,62,60|70,85|noble_network;ambitious|kin:PERCYHOT:3;rival:GAUNTJOHN:2|NEWCASTLE|5|扶立亨利四世後又反叛，1408 戰死|B|-`,
  `ROBERTII|蘇格蘭王羅伯特二世|Robert II of Scotland|H|scotland|dynasty|1316|1390|0|62,68,54,58,60|100,45|cautious|kin:STEWROB:3;kin:DAVIDII:2|EDINBURGH|6|1371 年開斯圖亞（Stuart）王朝|A|-`,
  `DUNOMAR|Marie d'Hautemer（迪努瓦之母）|Marie d'Hautemer, mother of Dunois|H|france|dynasty|1390|1460|0|20,14,52,48,56|92,40|loyal|kin:DUNOIS:3|ORLEANS|2|奧爾良家的成員，迪努瓦的出身來源|C|-`,
  `VIANNE|讓·德·維埃納|Jean de Vienne, admiral of France|H|france|admiral|1341|1396|0|78,80,72,70,64|92,55|negotiator;patron_of_trade|rival:KNOLLES:1|DIJON|5|法蘭西海軍元帥，1396 尼科波里斯戰死|B|-`,
  `EUSCAL|歐斯塔什·德·聖皮耶爾|Eustache de Saint-Pierre|H|france|governor|1295|1362|0|40,32,58,56,66|90,30|popular;loyal|rival:EDWARD3:1|CALAIS|2|1347 加萊六市民之首|A|-`,
  `SCROPR|理查·勒·司各玻|Richard le Scrope, Treasurer of England|H|england|treasurer|1350|1398|0|40,36,72,84,62|88,60|fiscal_reformer;noble_network|-|NORFOLK|4|1371–89 任財政大臣，主持羊毛稅|B|-`,
  `FITSARUN|阿倫德爾伯爵理查·費茲阿蘭|Richard FitzAlan, Earl of Arundel|H|england|commander|1346|1397|0|70,72,62,58,64|84,66|dismounted_tactics;noble_network|rival:GAUNTJOHN:2|WINCHESTER|5|1388「無益議會」的實際掌權者|B|-`,
  `MOWBT1|諾福克公爵湯瑪斯·莫布雷|Thomas Mowbray, Duke of Norfolk|H|england|commander|1365|1399|0|72,78,60,56,60|76,80|charge_breaker;ambitious|rival:HENRYIV:2|NORFOLK|5|1398 與亨利·博林布魯克決鬥，隨後流放|B|-`,
  `DESPENH|諾里奇主教亨利·勒·德斯潘瑟|Henry le Despenser, Bishop of Norwich|H|england|justiciar|1346|1406|0|44,38,64,66,58|82,68|ruthless;holy_warrior|rival:NEVILLEH:2|NORFOLK|4|1383 率「德斯潘瑟十字軍」援弗蘭德斯|B|-`,
  `BURLEYS|西蒙·伯利爵士|Sir Simon Burley|H|england|commander|1335|1388|0|62,70,58,54,60|90,40|loyal;negotiator|patron:EDWARD3:2|WINCHESTER|3|理查二世的導師，1388 被貴族處決|B|-`,
  `BERRYJ|貝瑞公爵讓|Jean, Duke of Berry|H|france|governor|1340|1416|0|56,54,74,80,70|86,62|patron_of_trade;builder;ambitious|kin:JOHNII:3;kin:PHILIPBD:3|POITIER|5|權位與財富並重的親王，1401 調停勃艮第內戰失敗|B|-`,
  `BOURPP|波旁公爵皮耶一世|Pierre I, Duke of Bourbon|H|france|commander|1311|1356|0|74,80,58,56,60|90,55|dismounted_tactics;iron_lungs|kin:JOHNII:2;rival:EDWARDPR:2|BOURGES|5|1356 普瓦捷護衛法王重傷|A|-`,
  `ALBRET1|法國大元帥阿蘭·達爾布雷|Charles I d'Albret, Constable of France|H|france|commander|1367|1415|0|80,84,62,56,62|90,64|dismounted_tactics;reckless|rival:HENRY5:2|SJPP|5|阿金庫爾時指揮全軍，衝鋒陣亡|B|-`,
  `COUCYE|庫西勳爵昂格拉斯七世|Enguerrand VII de Coucy|H|france|commander|1340|1397|0|76,80,68,62,66|78,74|chevauchee;noble_network|rival:PHILIPBD:1|BOURGES|5|率「自由團」傭兵介入法蘭西政局|A|-`,
  `ARTEUL|尤伯爵路易·德·阿圖瓦|Louis d'Artois, Count of Eu|H|france|commander|1320|1397|0|70,74,58,54,58|84,58|dismounted_tactics|kin:CHARLESV:1|SAINTOMER|5|1350 加萊防禦指揮，後被釋返法|A|-`,
  `TANCAR|唐卡維爾勳爵戈弗魯瓦|Geoffroi d'Hérouval, sire de Tancarville|H|france|governor|1330|1388|0|58,62,56,64,56|86,45|forager;good_law|rival:CHANDOS:1|HARFLEUR|4|諾曼第內府長官，主持哈弗勒爾防務|A|-`,
  `LUNAAL|卡斯提爾統帥阿爾瓦羅·德·盧納|Álvaro de Luna, Constable of Castile|H|castile|commander|1390|1453|0|78,82,74,78,70|82,90|ambitious;noble_network;ruthless|rival:JOHNARAG:2|BURGOS|5|卡斯提爾的實際執政者，1453 被處決|C|-`,
  `ARTJAC|雅各布·范·阿爾特維爾德|Jacob van Artevelde|H|flanders|diplomat|1290|1345|0|48,34,78,74,80|80,72|negotiator;patron_of_trade|kin:ARTPHI:2|GHENT|3|根特首領，把弗蘭德斯推向英格蘭同盟|A|1345 遇刺，兇手疑為親法派`,
  `ARTPHI|菲利普·范·阿爾特維爾德|Philip van Artevelde|H|flanders|commander|1340|1382|0|66,72,62,56,68|78,76|ruthless;popular|kin:ARTJAC:2|GHENT|3|1381「根特戰爭」領袖，1382 羅斯貝克戰死|B|-`,
  `MORAYD|莫瑞伯爵約翰·登巴|John Dunbar, Earl of Moray|H|scotland|commander|1320|1390|0|66,70,56,54,58|86,50|forager;loyal|kin:ROBERTII:1;rival:PERCYNO:1|EDINBURGH|4|1385 攝政，抵禦岡特的約翰騎行劫掠|A|-`,
  // ===== H. 王位繼承者與「聖女」（劇本三的核心人物）=====
  `LOUISXI|法王路易十一（王太子）|Louis XI of France|H|france|dynasty|1423|1483|1438|74,52,92,88,66|100,92|strategist;cautious;ambitious|kin:CHARLESVII:3;rival:CHARLESB:3|PARIS|6|以計謀與金錢對抗勃艮第的王太子|D|改寫：史實 1461 即位，遊戲內以王太子身份活躍`,
  `JOANARC|聖女貞德|Jeanne d'Arc|H|france|commander|1412|1431|1429|78,70,66,40,92|95,55|holy_warrior;popular;iron_lungs|patron:CHARLESVII:3|REIMS|3|1429 解奧爾良之圍並護送國王至蘭斯加冕|C|事件鏈 E-1429-joan-arrive 的對象`,
  `OWENTUD|歐文·都鐸|Owen Tudor|H|england|commander|1400|1461|1422|58,68,52,48,62|80,72|loyal;noble_network|spouse:CATVALOIS:3;kin:HENRYVI:2|LONDON|3|王后的秘密丈夫，都鐸王朝的祖輩|C|-`,

  // ===== J. 1337 在位的統治世代（劇本一的開局領導階）=====
  `CARLOSD2|阿朗松公爵夏爾二世|Charles II of Alençon|H|france|commander|1297|1346|0|68,72,56,54,58|88,64|dismounted_tactics;ambitious|kin:PHILIPVI:2|CHARTRES|5|1346 克雷西戰役重傷致死|B|另有史料記為戰前以巫術罪下獄處死，本遊戲採「克雷西傷重說」`,
  `JOHNBOH|波希米亞王約翰（盲王）|John of Bohemia, the Blind|H|france|commander|1296|1346|0|76,88,62,56,66|72,74|charge_breaker;reckless;holy_warrior|kin:GANDCHAR:2|REIMS|5|盧森堡家，克雷西率援軍戰死|A|盟友身分，非瓦盧瓦封臣`,
  `GAUCHERV|沙蒂永勳爵戈歇六世|Gaucher VI de Châtillon|H|france|commander|1303|1337|0|74,80,58,50,56|90,58|iron_lungs;dismounted_tactics|rival:CARLOSD2:1|MARSHAL|4|1337 年法軍元帥，主持加萊防禦|A|-`,
  `JEANNEB|貝爾維爾的讓娜|Jeanne de Belleville, the Lioness of Brittany|H|france|admiral|1299|1359|0|62,76,58,44,72|86,70|forager;popular;iron_lungs|kin:CLISSON:1|BREST|3|丈夫被英王處決後率船隊私掠|B|-`,
  `HENRYGRO|蘭卡斯特公爵亨利（德比）|Henry of Grosmont, Duke of Lancaster|H|england|commander|1310|1361|0|86,88,74,76,78|94,68|strategist;chevauchee;negotiator|kin:EDWARD3:2|LANCAST|5|克雷西與加萊的實際指揮、吉耶納統帥|A|-`,
  `WILLBOHU|諾咸頓伯爵威廉·德·波虹|William de Bohun, Earl of Northampton|H|england|commander|1312|1360|0|80,84,62,58,60|90,56|dismounted_tactics;charge_breaker|kin:BOHUNH2:2;kin:EDWARD3:1|HEREFORD|5|克雷西率中路、1359 圍蘭斯|A|-`,
  `JOHNSTRA|坎特伯雷大主教約翰·斯特拉福德|John Stratford, Archbishop of Canterbury|H|england|justiciar|1285|1348|0|30,20,70,82,64|92,52|fiscal_reformer;good_law|kin:ROBERTST:3|WINCHB|5|1337–46 攝政與稅制的設計者|A|-`,
  `EDINGTO|溫徹斯特主教威廉·艾丁頓|William Edington, Bishop of Winchester|H|england|treasurer|1290|1366|0|26,18,72,88,62|92,48|fiscal_reformer;builder|patron:WILLBOHU:1|WINCHB|4|1345 起主持王室財政與羊毛貸款|A|-`,
  `RHYSAPG|迪赫伯斯的里斯|Rhys ap Gruffydd of Deheubarth|H|england|commander|1300|1356|0|70,82,52,40,58|78,72|popular;iron_lungs|rival:FIC_TUDUR:1|DENBIGH|3|威爾士貴族，隨愛德華三世征戰|B|-`,
  `JOHNIII|布列塔尼公爵約翰三世|John III, Duke of Brittany|H|brittany|dynasty|1286|1341|0|66,62,70,72,64|100,50|good_law;cautious|kin:JOHNMONT:2;kin:GANDCHAR:1|RENNES|6|1341 無嗣而終，繼承戰爆發|A|-`,
  `EUDESIV|勃艮第公爵厄德四世|Odo IV, Duke of Burgundy|H|burgundy|dynasty|1295|1350|0|74,78,64,66,64|96,62|dismounted_tactics;noble_network|kin:JOANBUR:3;kin:PHILIPVI:2|DIJON|6|卡佩系勃艮第末代，1337 為法王堂弟|A|-`,
  `JOANBUR|勃艮第女伯爵瓊三世|Joan III, Countess of Burgundy|H|burgundy|dynasty|1308|1347|0|30,24,64,70,62|94,52|good_law;marriage_broker|kin:EUDESIV:3;kin:GANDCHAR:2|DIJON|6|把自由伯國帶入勃艮第家的女伯爵|A|-`,
  `PHILIPBA|勃艮第伯爵腓力（阿爾圖瓦）|Philip of Burgundy, Count of Artois|H|burgundy|commander|1323|1346|0|72,80,56,52,58|90,66|charge_breaker;reckless|kin:EUDESIV:2;rival:CARLOSD2:1|SAINTOMER|4|1346 克雷西指揮法軍左翼陣亡|A|-`,
  `MARGFR1|法蘭西的瑪格麗特（佛蘭德斯攝政）|Margaret of France, Regent of Flanders|H|flanders|dynasty|1295|1382|0|44,28,72,78,68|92,55|negotiator;good_law|kin:PHILIPVI:2;kin:ARTJAC:1|LILLE|6|幼子路易一世攝政，周旋于根特與法王之間|A|-`,
  `ALPHONSOXI|卡斯提爾王阿方索十一世|Alfonso XI of Castile|H|castile|dynasty|1311|1350|0|80,82,66,70,66|100,72|siege_master;ambitious;strategist|rival:JUANNU:2|BURGOS|6|1340 塔里法大勝摩爾人，1350 圍城病故|A|-`,
  `JUANNU|拉羅伯爵胡安·努涅斯|Juan Núñez III de Lara, Lord of Lara|H|castile|commander|1313|1350|0|74,78,60,54,62|70,86|ambitious;noble_network|rival:ALPHONSOXI:1|VITORIA|5|卡斯提爾反對派貴族的首領|A|-`,
  `PHILIII|納瓦拉王腓力三世|Philip III of Navarre|H|navarre|dynasty|1306|1343|0|68,66,62,66,62|100,52|cautious;good_law|spouse:JOANNAV:3;kin:PHILIPVI:2|PAMPPEL|6|以埃夫勒系入主納瓦拉|A|-`,
  `JOANNAV|納瓦拉女王胡安娜二世|Joanna II of Navarre|H|navarre|dynasty|1311|1349|0|36,26,70,74,66|96,50|good_law;negotiator|spouse:PHILIII:3;kin:GANDCHAR:2|PAMPPEL|6|在英法之間維持納瓦拉的王位|A|-`,
  `PETERIV|阿拉貢王佩德羅四世|Peter IV of Aragon|H|aragon|dynasty|1319|1387|0|76,74,78,74,68|100,76|strategist;ambitious;ruthless|kin:GANDCHAR:1|MONTPELLIER|6|吞並馬略卡，與法蘭西—卡斯提爾周旋|A|-`,
  `BENEDIX|教宗本篤十二世|Benedict XII, pope|H|papal|diplomat|1285|1342|0|24,14,74,78,62|100,30|papal_legate;good_law|patron:CLEMVI:2|AVIGNON|6|改革修會與教廷帳目|A|-`,
  `CLEMVI|教宗克萊孟六世|Clement VI, pope|H|papal|diplomat|1291|1352|0|28,18,78,80,70|100,44|papal_legate;patron_of_trade;builder|patron:BENEDIX:1|AVIGNON|6|購置亞維農，批駁開戰理由|A|-`,
  `ANDRMOR|蘇格蘭護國安德魯·莫瑞|Andrew Moray of Bothwell, Guardian of Scotland|H|scotland|regent|1290|1338|0|78,80,66,62,66|96,48|defender_of_the_realm;good_law|rival:EDWARD3:2|EDINBURGH|5|哈利頓山與斯坦霍普的胜將，1338 去世|A|-`,
  `STEWROB2|蘇格蘭大司馬羅伯特·斯圖亞特|Robert the Steward of Scotland|H|scotland|commander|1316|1390|0|76,80,64,60,64|88,74|noble_network;dismounted_tactics|kin:DAVIDII:2|GLASGOW|5|王位繼承序列中的斯圖亞特家主|A|-`,

  // ===== K. 1337 年前後的次要人物（補足各勢力的開局指揮層）=====
  `JOHNMONT|蒙福爾的約翰|Jean de Montfort, Count of Montfort|H|brittany|commander|1295|1345|0|74,80,58,52,58|88,72|ambitious;iron_lungs|spouse:JOANFLAM:3;kin:JOHNIII:2|NANTES|4|1341 起爭奪布列塔尼，1345 病死獄中|A|-`,
  `JOANFLAM|火焰瓊|Joanna "la Flamme" de Montfort|H|brittany|commander|1300|1374|0|62,70,66,58,72|90,74|popular;defender_of_the_realm|spouse:JOHNMONT:3;kin:BRITTJOH4:3|NANTES|4|1345 守埃內邦城，激勵蒙福爾派|A|-`,
  `CHARBLIS|夏爾（布盧瓦）|Charles of Blois, Duke of Brittany|H|brittany|commander|1319|1364|0|76,84,62,56,64|92,70|iron_lungs;dismounted_tactics;holy_warrior|spouse:JOANBLIS:3;kin:PHILIPVI:2|RENNES|5|1364 歐賴戰死，後被封聖|A|-`,
  `JOANBLIS|布列塔尼女公爵瓊（德洛瓦）|Joanna of Drogo, Duchess of Brittany|H|brittany|dynasty|1298|1374|0|34,26,64,70,60|90,50|good_law;marriage_broker|spouse:CHARBLIS:3|RENNES|6|以潘西厄特系宣稱布列塔尼|A|-`,
  `EUSTACHE2|吉斯內斯勳爵尤斯塔什三世|Eustache III, lord of Guînes|H|flanders|governor|1328|1369|0|48,54,56,58,52|84,46|good_law;loyal|vassal:MARGFR1:2|GUIINES|3|英佔加萊時的地方代表|B|-`,
  `BOHUNH2|赫里福德伯爵漢弗萊·德·波虹|Humphrey de Bohun, Earl of Hereford|H|england|commander|1309|1361|0|76,82,58,52,58|88,62|charge_breaker;dismounted_tactics|kin:WILLBOHU:3|HEREFORD|5|邊區貴族，1340 年代主持蘇格蘭戰線|A|-`,
  `AUBETER|貝里大法官巴納貝·德奧貝爾|Barnabé d'Aubeterre, seneschal of Berry|H|france|governor|1305|1368|0|34,30,64,74,54|88,44|good_law;fiscal_reformer|patron:GAUCHERV:1|BOURGES|3|盧瓦爾以南的行政長官|B|-`,
  `ROBERTST|奇chester主教羅伯特·斯特拉福德|Robert Stratford, Bishop of Chichester|H|england|diplomat|1300|1362|0|28,20,72,76,60|90,50|negotiator;patron_of_trade|kin:JOHNSTRA:3|WINCHB|4|以金融與教廷事務支援愛德華三世的同盟|A|-`,

  // ===== L. 1337 年各勢力的缺口補位（讓每個可玩勢力開局至少有 3 位可用人物）=====
  `ALBURQ1|阿爾布開克的胡安·阿方索|Juan Alfonso de Alburquerque|H|castile|commander|1304|1369|0|70,76,58,54,56|82,66|ambitious;noble_network|kin:ALPHONSOXI:2;rival:JUANNU:2|VITORIA|5|阿方索十一世的表親，主持邊境政務|B|-`,
  `WILARL|自由伯國總理紀堯姆·德阿爾萊|Guillaume d'Arlay, chancellor of Burgundy|H|burgundy|governor|1300|1357|0|40,36,66,72,56|88,46|good_law;negotiator|vassal:EUDESIV:2|SALINS|3|自由伯國的行政長官|B|-`,
  `FIC_FULLER|染工行首亨德里克|Hendrik de Volder, fuller of Ypres|F|flanders|governor|1298|1366|0|34,30,58,66,62|78,52|popular;good_law|patron:MARGFR1:1|YPRES|2|1337 年伊普爾的染工行首|F|-`,
  `FIC_BRUGHC|布魯日港長揚·范德布魯日|Jan van Brugge, captain of the port|F|flanders|admiral|1305|1370|0|56,62,54,48,52|80,54|forager;patron_of_trade|vassal:MARGFR1:2|BRUGES|2|佛蘭德斯伯爵的口岸船長|F|-`,
  `FIC_FORGE|比斯開鐵匠會長埃斯特班|Esteban de la Fuente, master of the Biscay forges|F|castile|engineer|1302|1368|0|30,46,54,62,48|82,44|builder;forager|patron:ALBURQ1:1|VITORIA|2|為艦隊供應鐵件與錨鏈|F|-`,
  `FIC_ORREAG|龍塞斯瓦萊斯城主羅德里戈|Rodrigo de Orreaga, castellan of Roncesvalles|F|navarre|commander|1296|1360|0|62,66,52,48,52|86,44|defender_of_the_realm;loyal|vassal:PHILIII:2|SJPP|2|守山口通往法蘭西的要塞城主|F|-`,
  `FIC_GIRON|潘普洛納公證人雅烏梅|Jaume Giron, notary of Pamplona|F|navarre|treasurer|1304|1372|0|18,14,62,72,54|84,42|good_law;patron_of_trade|patron:JOANNAV:2|PAMPPEL|2|登記王室領地與關稅的書記官|F|-`,
  `FIC_HAYME|根特書記官海梅·范德佩內|Jaime van der Pene, clerk of the countess|F|flanders|diplomat|1300|1364|0|20,16,64,68,58|82,46|negotiator;loyal|vassal:MARGFR1:2|LILLE|2|攝政政府的書記與信使|F|-`,

  // ===== I. 虛構人物（填補史實缺口：行政／邊境／技術／傭兵／教會／女性）=====
  `FIC_FABER|鎚匠約翰·法貝爾|John Faber, armourer of the Tower|F|england|engineer|1395|1460|0|34,52,60,72,48|84,44|builder;fiscal_reformer|patron:HENRY5:2|LONDON|2|倫敦塔軍械坊的主事，供應長弓與闆甲|F|-`,
  `FIC_HOY|羊毛商威廉·霍伊|William Hoy, wool merchant of Southampton|F|england|treasurer|1390|1455|0|24,18,62,76,58|78,62|patron_of_trade;fiscal_reformer|patron:SUFFOLKW:2|SOUTHAMPTON|2|主持加萊—南安普敦的羊毛轉口|F|-`,
  `FIC_ORREBY|長弓隊長羅伯特·奧瑞比|Robert Orreby, captain of the Chester bowmen|F|england|commander|1388|1448|0|70,74,58,44,56|86,52|longbow_drill;forager|patron:PERCYNO:1|CHESTER|2|威爾士邊區的長弓連隊長|F|-`,
  `FIC_VELLUM|營繕書記山森·菲盧|Samson Vellum, clerk of the king's works|F|england|governor|1402|1466|0|18,12,64,82,50|82,48|good_law;builder|patron:WYVILLJ:1|WINDSOR|2|負責城堡營繕與物料賬目|F|-`,
  `FIC_WYNCH|船長約翰·溫奇|John Wynch, shipmaster of Bristol|F|england|admiral|1396|1458|0|56,58,60,54,52|80,58|forager;patron_of_trade|patron:FASTOLF:1|BRISTOL|2|往來吉耶納的酒船與運兵船長|F|-`,
  `FIC_WYATT|溫莎城主托馬斯·懷特|Thomas Wyat, keeper of Windsor|F|england|governor|1384|1442|0|48,54,56,66,54|88,50|good_law;loyal|patron:BEDFORD:2|WINDSOR|2|內府與王室堡壘的管理者|F|-`,
  `FIC_KNYFT|民兵隊長亞當·尼維頓|Adam Knyveton, captain of the militia|F|england|commander|1404|1470|0|62,66,50,42,50|84,40|popular;iron_lungs|patron:TALBOT:1|NORFOLK|1|東盎格魯民兵的召集人|F|-`,
  `FIC_BEDERN|砲手長彼得·貝德恩|Peter Bedern, master gunner|F|england|engineer|1408|1472|0|44,58,62,58,46|80,56|artillery_reform;siege_master|patron:TALBOT:2|NORFOLK|2|操作早期火砲與火門槍的匠師|F|-`,
  `FIC_TUDUR|邊區軍官都鐸·阿普·格魯菲德|Tudur ap Gruffydd, marcher officer|F|england|commander|1392|1452|0|66,72,56,48,58|82,58|chevauchee;longbow_drill|rival:FIC_MORVAN:1|HEREFORD|2|威爾士邊區的騎兵軍官|F|-`,
  `FIC_MAHEU|軍士長馬修·德·布里|Mahieu de Brie, sergeant captain|F|france|commander|1390|1450|0|68,70,56,44,52|86,50|dismounted_tactics;defender_of_the_realm|patron:DIGUESCLIN:1|MEUNG|2|盧瓦爾河防線的軍士長|F|-`,
  `FIC_LOUVE|魯昂法官皮耶·盧維|Pierre Louvet, bailly of Rouen|F|france|justiciar|1398|1460|0|26,20,68,78,54|76,66|good_law;ruthless|patron:BERRYJ:1|ROUEN|2|英佔時期的諾曼第司法官員|F|-`,
  `FIC_LOCHET|弩手隊長馬蒂蘭·洛榭|Mathurin Lochet, master of arbalesters|F|france|commander|1396|1456|0|64,68,60,46,50|84,48|forager;iron_lungs|patron:AUDREH:1|BOURGES|2|熱那亞弩手的訓練者|F|-`,
  `FIC_RAINOU|城主雷努阿·加朗|Rainouard Galant, castellan of Jargeau|F|france|commander|1394|1449|0|66,72,54,42,48|88,44|defender_of_the_realm;siege_master|patron:DUNOIS:2|JARGEAU|2|1429 雅爾若守城的實際指揮|F|-`,
  `FIC_VASSEUR|弩手雨格·勒瓦瑟|Hugues le Vasseur, crossbow captain|F|france|commander|1400|1462|0|60,66,58,44,50|82,50|longbow_drill;cautious|patron:RICEM:1|CHERBOURG|1|科唐坦半島的海岸弩手隊長|F|-`,
  `FIC_POT|朗格多克財計官讓·波|Jean Pot, treasurer of Languedoc|F|france|treasurer|1392|1454|0|20,16,66,84,52|80,64|fiscal_reformer;good_law|patron:YOLARAG:2|TOULOUSE|2|為查理七世建立常態稅收的技術官僚|F|-`,
  `FIC_LAUNAY|砲兵大師米歇爾·德洛奈|Michel de Launay, master of artillery|F|france|engineer|1404|1470|0|48,60,66,72,50|84,58|artillery_reform;siege_master|patron:BUEILP:3|BOURGES|2|Bureau 體系之前的_cast_砲兵實務者|F|-`,
  `FIC_COUART|圍城工兵柯亞爾·德穆斯蘭|Colart Desmoulins, siege engineer|F|france|engineer|1398|1460|0|42,54,64,68,44|82,52|builder;siege_master|rival:FIC_BEDERN:2|CARCASSONNE|2|坑道與攻城塔的施工師|F|-`,
  `FIC_SERRUYS|石匠尼可拉·塞呂伊斯|Nicolas Serruys, master mason|F|france|engineer|1406|1474|0|30,40,58,70,48|80,46|builder;patron_of_trade|patron:PHILIPBD:1|AVIGNON|2|亞維儂教廷工地的石匠首領|F|-`,
  `FIC_GABARRE|法學博士阿爾諾·德加巴爾|Arnaud de Gabarre, doctor of laws|F|france|diplomat|1386|1448|0|18,14,74,72,60|82,54|negotiator;poet_clerk|patron:BERTRGAT:1|MONTPELLIER|2|以羅馬法論證國王稅權的法學家|F|-`,
  `FIC_SAFEN|第戎總管皮耶·德薩芬|Pierre de Safen, steward of Dijon|F|burgundy|governor|1394|1456|0|34,38,62,76,56|86,50|good_law;fiscal_reformer|vassal:PHILIPGOOD:2|DIJON|2|勃艮第公爵的領地總管|F|-`,
  `FIC_BRUYANT|書記若斯·布呂昂|Josse Bruyant, clerk of the ducal council|F|burgundy|diplomat|1400|1464|0|16,12,70,74,58|84,52|negotiator;noble_network|patron:JOHNFear:1|LILLE|2|勃艮第議會的書紀與密件經手人|F|-`,
  `FIC_LARMOY|海關長革哈爾·德拉穆瓦|Gérard de Larmoy, master of the Sluis customs|F|burgundy|treasurer|1396|1458|0|28,24,64,80,54|82,58|patron_of_trade;fiscal_reformer|patron:FIC_JMAL:2|SLUIS|2|低地關稅與轉口貿易的核算者|F|-`,
  `FIC_HUYS|紋章官提波·海伊斯|Thibaut Huys, herald of the Golden Fleece|F|burgundy|chronicler|1408|1472|0|14,10,68,60,66|86,44|poet_clerk;court_grace|order:GOLDFFLEECE:2|LILLE|2|記錄騎士團禮儀與戰功的紋章官|F|-`,
  `FIC_JMAL|銀行家雅克·馬爾德納|Jacques Malderne, banker of Bruges|F|burgundy|treasurer|1390|1452|0|20,16,68,78,60|76,68|patron_of_trade;negotiator|patron:ARTPHI:1|BRUGES|2|以匯票墊付軍餉的低地銀行家|F|-`,
  `FIC_BATI|築城匠阿努·勒巴提|Arnoult le Bâti, castle builder|F|burgundy|engineer|1402|1468|0|36,46,60,68,46|82,50|builder;defender_of_the_realm|patron:PHILIPBD:2|GRAY|2|自由伯國邊境城堡的修築者|F|-`,
  `FIC_DOMHNALL|加洛格拉斯隊長多納爾|Dòmhnall mac Gill-Eoin, gallowglass captain|F|scotland|commander|1396|1456|0|68,76,52,38,50|84,56|iron_lungs;dismounted_tactics|patron:STEWROB:1|INVERNESS|2|高地「長矛漢」連隊長|F|-`,
  `FIC_CROG|邊境劫掠者艾恩·馬克格拉格|Eoin MacCrag, border reiver|F|scotland|commander|1404|1464|0|60,70,58,36,54|74,72|chevauchee;forager|rival:PERCYHOT:1|STIRLING|1|蒂維奧邊境的游騎隊長|F|-`,
  `FIC_DOW|鐵匠亞蘭·道|Alan Dow, smith of Perth|F|scotland|engineer|1398|1460|0|32,54,50,58,44|82,42|builder;popular|patron:FIC_MACDUFF:1|PERTH|1|為長矛兵打造鎧帽與矛頭|F|-`,
  `FIC_HALL|公證人托馬斯·勒奧爾|Thomas le Hall, notary and chronicler|F|scotland|chronicler|1406|1472|0|12,10,64,66,52|84,40|poet_clerk;good_law|patron:MURDS:1|EDINBURGH|2|記錄攝政財政的僧侶書記|F|-`,
  `FIC_SANTORCAZ|船長胡安·德桑托卡斯|Juan de Santorcaz, shipmaster of Biscay|F|castile|admiral|1394|1456|0|58,62,60,56,52|80,60|forager;patron_of_trade|rival:FIC_WYNCH:2|SANTSEBASTIAN|2|比斯開灣護航船隊長|F|-`,
  `FIC_FERRAN|邊境軍官費蘭·德阿拉孔|Ferrán de Alarcón, frontier captain|F|castile|commander|1400|1462|0|66,72,56,44,50|82,58|dismounted_tactics;chevauchee|patron:LUNAAL:2|VITORIA|2|卡斯提爾—納瓦拉邊境的騎兵軍官|F|-`,
  `FIC_GARCIA|港口長加西亞·伊萊斯卡斯|García Illescas, keeper of the port|F|castile|governor|1392|1454|0|24,30,58,72,50|84,46|good_law;patron_of_trade|patron:CASTHEN3:1|VITORIA|2|管理船塢與漁稅的地方官|F|-`,
  `FIC_LEONOR|納瓦拉宮廷女官蕾歐諾爾|Leonor de Viana, lady of the Navarrese court|F|navarre|diplomat|1404|1466|0|18,14,66,62,72|80,58|marriage_broker;court_grace|patron:NAVCHAR3:2|PAMPELUNE|2|以婚姻與禮物維持中立的女官|F|-`,
  `FIC_SAC|織工行首桑德·薩克|Sander Sac, head of the weavers' guild|F|flanders|governor|1394|1456|0|40,36,62,70,68|76,66|popular;good_law|kin:ARTJAC:1|YPRES|2|紡織業公會的首領，掌握市民的投票|F|-`,
  `FIC_VANDALE|羊毛經紀揚·凡達勒|Jan Vandale, factor of the staple|F|flanders|treasurer|1398|1460|0|20,16,66,76,58|74,64|patron_of_trade;spymaster|patron:FIC_HOY:2|CALAIS|2|加萊羊毛棧的弗蘭德斯經紀人|F|-`,
  `FIC_HOLLE|鐘塔隊長梅爾特·范霍勒|Meert van Holle, captain of the belfry|F|flanders|commander|1392|1452|0|62,68,54,42,56|80,54|charge_breaker;popular|rival:FIC_OTTE:1|GHENT|1|根特鐘塔民兵的隊長|F|-`,
  `FIC_OTTE|城塞長奧特·范梅赫倫|Otte van Merchem, castellan of Lille|F|flanders|commander|1388|1448|0|60,64,56,54,50|84,46|defender_of_the_realm;siege_master|vassal:PHILIPGOOD:1|LILLE|2|里耳城塞的守備官|F|-`,
  `FIC_MINOU|海岸隊長雷斯特·杜米努|Rest du Minou, coastal captain|F|brittany|admiral|1396|1458|0|58,64,58,48,52|82,56|forager;iron_lungs|vassal:BRITTJOH4:1|BREST|2|布列塔尼西海岸的私掠船長|F|-`,
  `FIC_MORVAN|民兵隊長莫爾旺·勒比安|Morvan Le Bihan, militia captain|F|brittany|commander|1402|1464|0|64,70,52,40,52|84,48|popular;defender_of_the_realm|vassal:RICEM:1|VANNES|1|瓦納郊區農民兵的召集人|F|-`,
  `FIC_GOVACHE|公證人大使阿蘭·戈瓦什|Alain Govache, notary-ambassador|F|brittany|diplomat|1390|1452|0|16,12,68,72,58|82,50|negotiator;loyal|vassal:BRITTJOH4:2|RENNES|2|在英法之間往返的布列塔尼書記官|F|-`,
  `FIC_ENCLUME|鑄坊匠讓·洛克呂姆|Jehan l'Enclume, master of the foundry|F|france|engineer|1410|1476|0|40,56,64,70,48|82,54|artillery_reform;builder|patron:FIC_LAUNAY:2|TOURS|2|為法蘭西鑄銅砲的工坊主|F|-`,
  `FIC_BERTHOLD|外科醫師貝托德|Berthold de Saxe, army surgeon|F|france|justiciar|1402|1470|0|20,26,66,60,56|80,42|popular;good_law|patron:ALBRET1:1|REIMS|2|隨軍醫者，降低戰後傷亡的規則來源|F|-`,
  `FIC_DOMINIC|教廷特使多米尼克修士|Friar Dominique, papal legate|F|papal|diplomat|1396|1460|0|16,12,72,66,68|88,40|papal_legate;negotiator|patron:FIC_ROSSI:2|AVIGNON|3|兩邊之間兜售調停與赦免的托缽修士|F|-`,
  `FIC_ROSSI|銀行家薩利姆貝內·德羅西|Salimbene de' Rossi, banker of Avignon|F|papal|treasurer|1394|1458|0|18,14,68,80,56|78,66|patron_of_trade;fiscal_reformer|patron:FIC_POT:1|AVIGNON|2|以教廷借款支撐戰爭的義大利銀行家|F|-`,
  `FIC_DRAPIERE|布商兼密探瑪格麗特|Marguerite la Drapière|F|france|spymaster|1404|1470|0|22,20,74,60,70|80,64|spymaster;noble_network|patron:CORMED:1|PARIS|2|以布匹生意為掩護的訊息網主人|F|-`,
  `FIC_DUBOIS|女兵珍妮·杜布瓦|Jeanne du Bois, companion of Joan|F|france|commander|1410|1472|1429|54,62,50,32,58|90,42|popular;iron_lungs|patron:JOANARC:3|ORLEANS|1|追隨聖女參軍的奧爾良女子|F|虛構：與貞德同行的伴侶群像`,
  `FIC_MARQUION|林區隊長于雷爾·德馬基翁|Hurel de Marquion, ranger captain|F|france|commander|1396|1456|0|62,66,60,42,48|82,52|forager;chevauchee|rival:FIC_KNYFT:1|ARRAS|1|阿圖瓦與阿登的游擊隊長|F|-`,
  `FIC_FRESNE|城防軍官皮耶爾·杜弗雷訥|Pierart du Fresne, town captain|F|france|commander|1394|1454|0|64,68,54,46,50|84,46|defender_of_the_realm;iron_lungs|patron:FIC_LOUVE:1|AMIENS|2|皮卡第城市防務的常駐軍官|F|-`,
  `FIC_WANDS|在野騎士羅賓·德萬茲福德|Robin of Wandsford, wild knight|F|wild|commander|1408|1470|0|66,72,56,40,56|60,78|ambitious;forager;popular|rival:FIC_ORREBY:1|NOTTINGHAM|2|無主的自耕騎士，傭金與戰利品的追求者|F|在野人物（PER-SCP 的目標）`,
  `FIC_GARIN|邊境突騎手加蘭·勒皮卡爾|Garin le Picard, border horseman|F|wild|commander|1404|1466|0|62,70,58,38,50|58,74|chevauchee;reckless|rival:FIC_CROG:2|SAINTQUENTIN|1|在皮卡第無主地帶討生活的小隊長|F|在野人物`,
  `FIC_MARGHENT|弗蘭德斯女行東瑪格麗特|Margarete van Ghent, cloth entrepreneur|F|flanders|governor|1406|1472|0|24,18,66,74,64|78,60|patron_of_trade;good_law|patron:FIC_SAC:2|GHENT|2|接管織坊與染坊的女行東|F|女性角色：戰後重建的勞動力缺口`,
  `FIC_MACDUFF|法警馬爾科姆·杜夫|Malcolm Duff, sheriff of the Mearns|F|scotland|justiciar|1394|1456|0|34,40,56,64,50|86,44|good_law;loyal|patron:STEWJOB:2|ABERDEEN|2|攝政時期維持秩序的郡法警|F|-`,


// @@ROWS@@
];

/* ---------------- derived portrait parameters (docs/design/12.1) ---------------- */

const HEAD_BY_ROLE = { dynasty: 5, commander: 4, admiral: 4, engineer: 3, governor: 1, treasurer: 1, justiciar: 1, diplomat: 1, spymaster: 1 };
const CLOTH_BY_ROLE = { dynasty: 7, commander: 3, admiral: 3, engineer: 2, governor: 4, treasurer: 4, justiciar: 4, diplomat: 4, spymaster: 5 };
const FEMALE_FIX = ['JOANARC','CATVALOIS','ISABELBA','MARGANJOU','ANJOUMAR','BLANCENA','MARGBEAU','JOANHOLL','PHILHAIN','YOLARAG','CONSTANCE','MARYBOH','VICOMT','WIDOWCR','FIC_FABRIS','FIC_FOULB','FIC_WEAVER','FIC_DAME','BLANCHE2','JOANFA',
  'JEANNEB','MARGFR1','JOANNAV','JOANBUR','JOANFLAM','JOANBLIS','FIC_LEONOR','FIC_MARGHENT','FIC_DUBOIS','MARYBEAU','EDWARDOF'];

function portrait(i, o) {
  const rank = Math.max(o.stats.lead, o.stats.admin, o.stats.charm);
  const head = o.level >= 6 ? 5 : o.level === 5 ? 6 : (HEAD_BY_ROLE[o.role] !== undefined ? HEAD_BY_ROLE[o.role] : 0);
  const cloth = o.level >= 6 ? 7 : (CLOTH_BY_ROLE[o.role] !== undefined ? CLOTH_BY_ROLE[o.role] : 1);
  const isF = FEMALE_FIX.includes(o.id);
  return {
    skin: (i * 3 + o.stats.charm) % 6,
    hair: isF ? 6 + (i % 2) : i % 8,
    hair2: ((i >> 3) + (i % 3)) % 7,
    beard: isF ? 0 : (o.level >= 5 ? i % 5 : i % 8),
    face: i % 8,
    head,
    cloth,
    emblem: o.faction,
    rank,
  };
}

/* ---------------- parse ---------------- */

// Flavour seats (castles/manors) that are not map nodes resolve to the nearest node,
// so that §5.8-4 ("occupy a settlement -> can search the wild men whose home is there") works.
const SEAT_ALIAS = {
  WESTMR: 'LONDON', LEICESTER: 'NOTTINGHAM', LANGLEY: 'WINDSOR', PEMBROKE: 'GLOUCESTER',
  CLARENCE: 'NORFOLK', EXETER: 'PLYMOUTH', WIGMORE: 'HEREFORD', KENALE: 'WINCHESTER',
  SARUM: 'WINCHESTER', SALISB5H: 'YORK', ALINGTON: 'NORFOLK', ScalesCastle: 'CARLISLE',
  YARMOUTH: 'NORFOLK', GOUGH: 'CARLISLE', REMPTST: 'BORDEAUX', CHANDOS: 'POITIERS',
  KNOLLES: 'WINCHESTER', ROBESSART: 'CALAIS', KENT: 'SOUTHAMPTON', WALLINGFORD: 'OXFORD',
  MANNY: 'LILLE', MOHUN: 'PLYMOUTH', COBHAM: 'SOUTHAMPTON', MAYCASTLE: 'RENNES',
  SUFFOLD: 'NORFOLK', WYVILL: 'OXFORD', CAMBRIDGE: 'YORK', LAM: 'GLOUCESTER',
  PROVENCE: 'AVIGNON', ARMAGNAC: 'TOULOUSE', BRETAGNE_R: 'RENNES', MARSHAL: 'PARIS',
  SAINTCHIN: 'SAINTOMER', MONTMORE: 'PARIS', CHAMB: 'PONTARLIER', BERRYDU: 'BOURGES',
  MOULINS: 'NEVERS', HOLLANDH: 'SLUIS', VIENNE: 'DIJON', AUDREH: 'SAINTOMER',
  MORELLE: 'POITIERS', GATFEST: 'POITIERS', SANCERRE: 'BOURGES', MEHUN: 'BOURGES',
  MONTENE: 'RENNES', GUIPPENT: 'GUINGAMP', CLISSON: 'NANTES', RAISGATE: 'CAEN',
  LANCASTER: 'YORK', ERLAMPTH: 'WESTMINSTER_AB',
  // additional seats resolved to the nearest map node (docs/design/03: 84 nodes)
  ScalesCastle: 'CARLISLE', ALBANYH: 'STIRLING', ANJOU4: 'TOURS', ANJOUMH: 'MARSEILLE',
  ARGYLL: 'INVERNESS', ARUNDEL: 'SOUTHAMPTON', BEAUFOH: 'TOURS', BEDFHSE: 'NOTTINGHAM',
  BERGAVN: 'PERIGUEUX', BREZecast: 'TOURS', BROSSEH: 'LIMOGES', BRUSSELS: 'LILLE',
  CAMOIS: 'TOULOUSE', CARRYLH: 'GLASGOW', CROYH: 'ARRAS', DOUGLAS: 'EDINBURGH',
  DUNBARN: 'GLASGOW', EDINBURG: 'EDINBURGH', ERPINGH: 'NORFOLK', FALKLAND: 'STIRLING',
  FERRSHA: 'NOTTINGHAM', GILESH: 'NANTES', HARRINGW: 'GLOUCESTER', HOLT: 'CHESTER',
  HUNGAFORD: 'WINCHESTER', LAHIREH: 'BAYONNE', LOCHS: 'PERTH',
  LORRAIN: 'TROYES', MONTLIM: 'NEVERS', PAMPPEL: 'PAMPELUNE', POITIER: 'POITIERS',
  PROVENC: 'AVIGNON', RICHMON: 'YORK', ROUSSIL: 'TOULOUSE', SORZCAST: 'TOULOUSE',
  STAFFCAS: 'NOTTINGHAM', STJOHN: 'LA ROCHELLE', TREMOH: 'POITIERS', WORCESTB: 'GLOUCESTER',
  XAINCH: 'AGEN', ZARAGOZA: 'MONTPELLIER',
  WINCHB: 'WINCHESTER', DENBIGH: 'CHESTER', LANCAST: 'YORK', ALBRET: 'CHARTRES',
};

// rel targets authored with a provisional id; resolved to the real character id.
const REL_ALIAS = {
  BEKGESCLIN: 'DIGUESCLIN', CLIQUET: 'DIGUESCLIN',
  BOCICAUM: 'BOUCICAUJ', BOUCICM: 'BOUCICAUJ',
  HENRYV: 'HENRY5', CHARLESDB: 'CHARLESB', CHARLESD: 'GANDCHAR',
  RICOART: 'RICEM', 'La TREM': 'CORMED',
  COBHAM2: 'COBHAMR', CROUEAN: 'CROYJ1', CASHER3: 'CASTHEN3',
  VJOHNIV: 'BRITTJOH4', CHARLESIII: 'NAVCHAR3', ROBERTII: 'ROBERTII',
  NEWCASTLE: 'PERCYHOT', LOGODIE: 'DUNOMAR', LOUISANC: 'RENEANJ',
  JOHNDIVB: 'BRITTJOH4', CLIVESA: 'CLEVESA',
};

const ERRORS = [];
function fail(msg) { ERRORS.push(msg); }

const TRAIT_IDS = ['longbow_drill','dismounted_tactics','charge_breaker','siege_master','artillery_reform','chevauchee','defender_of_the_realm','forager','iron_lungs','reckless','cautious','strategist','negotiator','spymaster','marriage_broker','papal_legate','fiscal_reformer','good_law','builder','patron_of_trade','popular','ruthless','loyal','ambitious','holy_warrior','court_grace','noble_network','poet_clerk'];
const INSTITUTIONS = ['GARTERH', 'GOLDFFLEECE', 'STMICHAEL', 'AVIZORDER'];
const REL_TYPES = ['kin', 'spouse', 'liege', 'vassal', 'rival', 'order', 'church', 'patron'];
const ROLE_IDS = ['commander','governor','treasurer','justiciar','diplomat','spymaster','admiral','engineer','dynasty','regent','chronicler'];
const SETS = { traits: new Set(), roles: new Set(), homes: new Set(), rel: new Set() };

const characters = ROWS.map((line) => {
  const c = line.split('|');
  if (c.length > 1 && c[c.length - 1] === '') c.pop();   // trailing separator in the source row
  if (c.length === 17) c.splice(12, 0, '-');   // rows authored without a rel column
  if (c.length > 18) {
    // a stray '|' inside the deeds text: fold the overflow back into deeds
    const head = c.slice(0, 15), tail = c.slice(-2);
    const deeds = c.slice(15, c.length - 2).join(' ');
    c.length = 0; head.push(deeds); c.push(...head, ...tail);
    console.log('MERGED extra pipe in ' + head[0]);
  }
  if (c.length !== 18) throw new Error('bad column count (' + c.length + '): ' + c[0]);
  const [id, zh, en, hist, faction, role, birth, death, appear, stats, loyamb, traits, rel, home, level, deeds, era, notes] = c;
  const s = stats.split(',').map(Number);
  if (s.length !== 5 || s.some((n) => !(n >= 1 && n <= 100))) throw new Error('bad stats: ' + id);
  const la = loyamb.split(',').map(Number);
  // some rows were authored with the rel tokens appended to the traits column;
  // anything shaped like "<type>:<id>:<strength>" is a relation, the rest are traits.
  const tokens = (traits + ';' + rel).split(';').map((t) => t.trim()).filter((t) => t !== '' && t !== '-');
  const isRel = (t) => REL_TYPES.some((p) => t.startsWith(p + ':'));
  const traitList = tokens.filter((t) => !isRel(t));
  const relList = [];
  for (const r of tokens.filter(isRel)) {
    const p = r.split(':');
    if (p.length !== 3 || !(Number(p[2]) >= 1 && Number(p[2]) <= 3)) { fail('bad rel on ' + id + ': ' + r); continue; }
    relList.push([p[0], REL_ALIAS[p[1]] || p[1], Number(p[2])]);
  }
  for (const t of traitList) if (!TRAIT_IDS.includes(t)) { SETS.traits.add(t); fail('unknown trait ' + t + ' on ' + id); }
  if (!ROLE_IDS.includes(role)) { SETS.roles.add(role); fail('unknown role ' + role + ' on ' + id); }
  const resolved = SEAT_ALIAS[home] || home;
  return {
    id, zh, en, historical: hist === 'H', faction, role,
    birth: Number(birth), death: Number(death), appear: Number(appear),
    stats: { lead: s[0], might: s[1], wit: s[2], admin: s[3], charm: s[4] },
    loyalty: Number(la[0]), ambition: Number(la[1]),
    traits: traitList, rel: relList, home: resolved, seat: resolved === home ? '' : home,
    level: Number(level),
    deeds, era, notes: notes === '-' ? '' : notes,
  };
});

/* ---------------- validate ---------------- */

const byId = {};
for (const o of characters) {
  if (byId[o.id]) fail('duplicate id ' + o.id);
  byId[o.id] = o;
}
const ids = new Set(characters.map((o) => o.id));
const factionIds = ['england','france','burgundy','brittany','scotland','castile','navarre','flanders','aragon','papal','wild'];
const settlementIds = new Set(JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'settlements.json'), 'utf8')).settlements.map((s) => s.id));
// §5.1 / §11.2 bounds live in data/rules.json (single source with speccheck.js)
const CB = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'rules.json'), 'utf8')).cast_bounds;
// scenario start years (data/scenarios.json), used by the appear auto-fill (A16)
const SCENARIO_YEARS = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'scenarios.json'), 'utf8')).scenarios.map((s) => s.year);
let relBroken = 0;
for (const o of characters) {
  if (!factionIds.includes(o.faction)) fail('bad faction ' + o.faction + ' on ' + o.id);
  if (!settlementIds.has(o.home)) { SETS.homes.add(o.home); fail('bad home ' + o.home + ' on ' + o.id); }
  if (!(o.birth >= CB.birth_min && o.birth <= CB.birth_max)) fail('birth out of range ' + o.id + ' = ' + o.birth);
  if (!(o.death === 0 || (o.death > o.birth && o.death <= CB.death_max))) fail('death invalid ' + o.id + ' (' + o.birth + '-' + o.death + ')');
  if (o.death !== 0 && o.death < 1420 && o.birth > 1420) fail('died before born? ' + o.id);
  if (!(o.appear === 0 || (o.appear >= o.birth + CB.appear_offset && (o.death === 0 || o.appear <= o.death)))) fail('appear invalid ' + o.id + ' (' + o.birth + '/' + o.appear + '/' + o.death + ')');
  if (!(o.level >= 0 && o.level <= 6)) fail('level invalid ' + o.id);
  if (!(o.loyalty >= 0 && o.loyalty <= 100 && o.ambition >= 0 && o.ambition <= 100)) fail('loyalty/ambition invalid ' + o.id);
  if (!o.deeds || o.deeds.length < 4) fail('empty deeds ' + o.id);
  if (o.traits.length < 1 || o.traits.length > 4) fail('trait count ' + o.id + ' = ' + o.traits.length);
  const sum = o.stats.lead + o.stats.might + o.stats.wit + o.stats.admin + o.stats.charm;
  // docs/design/05 §5.1: caps keep "no omniscient hero" true
  if (o.historical && sum > (o.level >= 6 ? CB.sum_royal : CB.sum_historical)) fail('historical stat sum too high ' + o.id + ' = ' + sum);
  if (!o.historical && sum > CB.sum_fictional) fail('fictional stat sum too high ' + o.id + ' = ' + sum);
  if (!o.historical) {
    const axisMax = Math.max(o.stats.lead, o.stats.might, o.stats.wit, o.stats.admin, o.stats.charm);
    if (axisMax > CB.fictional_axis_max) fail('fictional single axis ' + o.id + ' = ' + axisMax);
  }
  for (const [type, target, strength] of o.rel) {
    const okTarget = ids.has(target) || (type === 'order' && INSTITUTIONS.includes(target));
    if (!okTarget) { SETS.rel.add(target); fail('BROKEN REL ' + o.id + ' -> ' + target); continue; }
    if (!(strength >= 1 && strength <= 3)) fail('rel strength ' + o.id);
    if (!REL_TYPES.includes(type)) fail('rel type ' + type + ' on ' + o.id);
  }
}
if (relBroken) fail(relBroken + ' broken rel targets');

// §5.1 aggregate rule「全能名將不存在」：以人數上限守住，而不是靠單軸上限
const AXES = ['lead', 'might', 'wit', 'admin', 'charm'];
const allGe = (n) => characters.filter((o) => AXES.every((k) => o.stats[k] >= n)).length;
if (allGe(80) > CB.all_ge_80_max) fail('all five axes >= 80: ' + allGe(80) + ' > ' + CB.all_ge_80_max);
if (allGe(75) > CB.all_ge_75_max) fail('all five axes >= 75: ' + allGe(75) + ' > ' + CB.all_ge_75_max);
console.log('hero budget: all>=80 ' + allGe(80) + '/' + CB.all_ge_80_max + ', all>=75 ' + allGe(75) + '/' + CB.all_ge_75_max);

/* portrait uniqueness: weighted distance >= 2 for every pair (docs/design/12.1).
 * Assignment is greedy and deterministic: each character is adjusted (in file
 * order, which is itself fixed) until it is at distance >= 2 from every earlier
 * character; earlier characters are never mutated afterwards, so the result is
 * reproducible and cannot be broken by a later insert. */
/* ---- v4 review 9: name normalisation, unverifiable records, appear filling --
 * (a) ID_MERGE: duplicate historical records collapsed onto one id.
 * (b) NAME_FIX: interface names must be full Chinese translations (§11.6 says
 *     「中文名（原文名）」 — Latin may only appear in the `en` column).
 * (c) UNVERIFIED: no source could be found, so the record is re-tagged as
 *     fictional (docs/design/11.5) instead of keeping a placeholder name.
 * (d) appear: 0 means 「登場於劇本開局之前」; when a character is still under
 *     the service age (cast_bounds.appear_offset) at the first scenario's start
 *     year, appear must state the real debut year (acceptance A16). */
const ID_MERGE = { BOUCICAUJ: 'BOCICAUJ' };
const NAME_FIX = {
  DUNOIS: '奧爾良的私生子迪努瓦', BOCICAUJ: '布錫科翁二世', BOUCICAUI: '布錫科翁一世',
  CLISSON: '克萊松元帥奧利維耶', GUIPENT: '埃爾韋·德萊昂', LAVALGU: '拉瓦爾勳爵吉伊',
  POIXJ: '瓦盧瓦的路易·德普瓦', MEHUNJ: '默倫的讓', ORLRET: '奧爾良守將布耶伊',
  SORZJ: '讓·德索茲', BOURGTH: '蒙瑟梅爾的托馬斯', FITSRICH: '阿倫德爾勳爵菲茨阿蘭',
  STAFFO: '斯塔福德勳爵休', BOURGAN: '安茹公爵路易四世', CROUHS: '編年史家德克魯瓦',
  LAHIRE: '鐵手拉伊爾', XAINTR: '桑特雷耶', GSALL: '熱拉德·德魯西永',
  BROSSEJ: '讓·德布洛斯', CORMED: '拉特雷穆瓦耶', RICEM: '里什蒙元帥阿蒂爾',
  GILESR: '吉爾·德萊', DUNBAR2: '第二代道格拉斯伯爵阿奇博爾德',
  ARCHB3: '恐怖者阿奇博爾德四世', STEWJOB: '奧爾巴尼公爵約翰', SYMPH: '鄧尼恩的約翰',
  STEWROB: '奧爾巴尼公爵羅伯特', LORNJOH: '群島之主約翰·麥克唐納',
  ARGYLC: '阿蓋爾勳爵鄧肯·坎貝爾', DOUGBEAU: '阿索爾伯爵威廉·道格拉斯',
  CARRYL: '托馬斯·卡雷爾', FERRERSH: '費勒斯勳爵威廉', BEAUFORTJ: '弗爾圖伯爵讓·博福特',
  CAMPBAP: '阿拉貢王阿方斯五世', CARLOTVI: '維亞納王子夏爾', DUNOMAR: '奧特梅爾的瑪麗',
  ROBERTST: '奇切斯特主教羅伯特',
};
const EN_FIX = {
  BOCICAUJ: 'Jean II Le Maingre, dit Boucicaut, Marechal de France',
  BOUCICAUI: 'Jean I Le Maingre, dit Boucicaut I, Marechal de France',
  SAINTRPO: 'Ambrand de Parada, captain of the Comtat (fictional)',
  GUIPENT: 'Hervé de Léon, captain of Guérande (fictional)',
  SORZJ: 'Jean de Sorz, sergeant-major of the Pont (fictional)',
  GSALL: 'Gérard de Roussillon, gun-founder of Avignon (fictional)',
  SYMPH: 'John Stewart of Dunearn, clerk-ambassador (fictional)',
  CARRYL: 'Thomas Carryl, captain of a Scottish contingent (fictional)',
  // HARRINGC 不在這裡改名：v5 審查 item 2 查無生卒相符的史實人物，已改標虛構，正式名字直接寫在 ROWS
};
const UNVERIFIED_FICTIONAL = ['SAINTRPO', 'GUIPENT', 'SORZJ', 'GSALL', 'SYMPH', 'CARRYL'];
const DEATH_FIX = { PEMBROKEA: 1348 }; // v4：Lawrence Hastings 史實卒於 1348（ROWS 與 deeds 已同改，v5 審查 item 1）

/* merge duplicate records before anything references them */
(function mergeIds() {
  for (const [from, to] of Object.entries(ID_MERGE)) {
    const idx = characters.findIndex((c) => c.id === from);
    if (idx < 0) continue;
    characters.splice(idx, 1);
    for (const c of characters) {
      c.rel = (c.rel || []).map((r) => {
        if (r[1] !== from) return r;
        console.log('REL redirect ' + c.id + ': ' + from + ' -> ' + to);
        return [r[0], to, r[2]];
      });
    }
    console.log('MERGED duplicate record ' + from + ' -> ' + to);
  }
})();

for (const c of characters) {
  if (NAME_FIX[c.id]) c.zh = NAME_FIX[c.id];
  if (EN_FIX[c.id]) c.en = EN_FIX[c.id];
  if (DEATH_FIX[c.id]) c.death = DEATH_FIX[c.id];
  if (UNVERIFIED_FICTIONAL.includes(c.id)) {
    c.historical = false;
    c.notes = (c.notes && c.notes !== '-' ? c.notes + '；' : '') + '查無史實出處，改列虛構人物（§11.5）';
  }
  if (/[A-Za-z]/.test(c.zh)) fail('zh name still contains Latin: ' + c.id + ' = ' + c.zh);
  /* appear auto-fill (acceptance A16) */
  const firstScenario = Math.min.apply(null, SCENARIO_YEARS);
  if (c.appear === 0 && c.birth + CB.appear_offset > firstScenario) {
    // short-lived characters (e.g. EDWARDOF, d.1371) clamp to the year of death
    c.appear = Math.min(c.birth + CB.appear_offset, c.death === 0 ? Infinity : c.death);
  }
  if (c.death !== 0 && c.appear !== 0 && c.appear > c.death) fail('appear after death ' + c.id);
}

characters.forEach((o, i) => { o.port = portrait(i, o); });
const W = { face: 3, hair2: 3, head: 2, cloth: 2, hair: 1, beard: 1, skin: 1 };
function dist(a, b) { let d = 0; for (const k of Object.keys(W)) d += W[k] * Math.abs(a[k] - b[k]); return d; }
function trySeparate(o, prev) {
  const base = { hair2: o.port.hair2, skin: o.port.skin, hair: o.port.hair, beard: o.port.beard };
  for (let d = 0; d <= 96; d++) {
    o.port.hair2 = (base.hair2 + (d % 7)) % 7;
    o.port.skin = (base.skin + Math.floor(d / 7)) % 6;
    o.port.hair = (base.hair + Math.floor(d / 14)) % 8;
    o.port.beard = (base.beard + Math.floor(d / 28)) % 8;
    if (prev.every((p) => dist(p.port, o.port) >= 2)) return true;
  }
  o.port.hair2 = base.hair2; o.port.skin = base.skin; o.port.hair = base.hair; o.port.beard = base.beard;
  return false;
}
for (let i = 1; i < characters.length; i++) {
  if (!trySeparate(characters[i], characters.slice(0, i))) fail('cannot separate portrait ' + characters[i].id + ' from all earlier ones');
}
/* ---- v4 review 二.3: silhouette pass ------------------------------------
 * Colour-only fields (skin/hair2/face) may not carry the distinction: two
 * characters of the SAME faction who co-appear in some scenario must differ
 * in >= 2 of the four silhouette fields (head, hair, beard, cloth).
 * Assignment is greedy and deterministic: members are processed in
 * (appear year, id) order and take the first role-appropriate candidate
 * (head from a rank pool, cloth from a rank pool, hair/beard full range with
 * women restricted) that satisfies the rule against every earlier member
 * that shares a scenario with them. Earlier members therefore keep values
 * close to the role default; later members deviate within the same pools. */
const HEAD_POOL = {
  0: [0, 1, 2, 3, 4], 1: [1, 0, 2, 3, 4], 2: [2, 0, 1, 3, 4],
  3: [3, 4, 2, 0, 1], 4: [4, 3, 2, 0, 1], 5: [5, 6], 6: [6, 5], 7: [7],
};
// Attire may vary only within the same social rank band (§12.1 cloth 0–7:
// 0 commoner, 1 leather, 2 mail, 3 plate, 4 gown, 5 robe, 6 fur, 7 royal).
const CLOTH_POOL = {
  0: [0, 1], 1: [1, 2, 0], 2: [2, 1, 3], 3: [3, 2],
  4: [4, 5], 5: [5, 4], 6: [6, 7], 7: [7, 6],
};
/* 「同劇本會同時登場」以整個戰役時間窗為準（start .. start + T_limit/4），
 * 與 tools/portfit.js 的量測口徑同一份來源（portfit 讀 scenarios.json）。 */
const PF_CO = require('./portfit.js');
const appearYearOf = (o) => (o.appear > 0 ? o.appear : o.birth + CB.appear_offset);
const coAppear = (a, b) => PF_CO.sharedYear(a, b) != null;
const silDist = (a, b) => (a.port.head !== b.port.head ? 1 : 0) + (a.port.hair !== b.port.hair ? 1 : 0)
  + (a.port.beard !== b.port.beard ? 1 : 0) + (a.port.cloth !== b.port.cloth ? 1 : 0);
function silhouettePass() {
  const byFaction = {};
  for (const o of characters) (byFaction[o.faction] = byFaction[o.faction] || []).push(o);
  for (const f of Object.keys(byFaction).sort()) {
    const arr = byFaction[f].slice().sort((a, b) =>
      appearYearOf(a) - appearYearOf(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const placed = [];
    for (const o of arr) {
      const isF = FEMALE_FIX.includes(o.id);
      const hPool = HEAD_POOL[o.port.head] || [o.port.head];
      const cPool = [o.port.cloth].concat((CLOTH_POOL[o.port.cloth] || []).filter((x) => x !== o.port.cloth));
      const hairs = isF ? [6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
      const beards = isF ? [0] : [0, 1, 2, 3, 4, 5, 6, 7];
      const peers = placed.filter((p) => coAppear(o, p));
      let done = false;
      for (const hd of hPool) {
        for (const cl of cPool) {
          for (const hr of hairs) {
            for (const bd of beards) {
              const cand = { port: { head: hd, hair: hr, beard: bd, cloth: cl } };
              if (peers.every((p) => silDist(cand, p) >= 2)) {
                o.port.head = hd; o.port.hair = hr; o.port.beard = bd; o.port.cloth = cl;
                done = true; break;
              }
            }
            if (done) break;
          }
          if (done) break;
        }
        if (done) break;
      }
      if (!done) fail('silhouette: no role-appropriate candidate for ' + o.id + ' (' + f + ')');
      placed.push(o);
    }
  }
}
silhouettePass();

/* pixelPass — acceptance A05 measures RENDERED pixels (tools/portfit.js is the
 * single measuring point shared with speccheck/portcheck), so the repair works
 * on that same metric instead of a parameter-vector proxy. Deterministic loop:
 * measure → for every below-threshold pair (and every silhouette violation)
 * bump the alphabetically-later member's next field in pixel-impact order
 * (cloth > head > hair > beard > hair2 > skin > face), re-measure, repeat.
 * Field choices stay inside the role-appropriate pools used by silhouettePass. */
const PIXEL_FIELDS = ['cloth', 'head', 'hair', 'beard', 'hair2', 'skin', 'face'];
function fieldOptions(o, f) {
  const isF = FEMALE_FIX.includes(o.id);
  if (f === 'head') return (HEAD_POOL[o.port.head] || [o.port.head]).filter((x) => x !== o.port.head);
  if (f === 'cloth') return (CLOTH_POOL[o.port.cloth] || [o.port.cloth]).filter((x) => x !== o.port.cloth);
  if (f === 'hair') return (isF ? [6, 7] : [0, 1, 2, 3, 4, 5, 6, 7]).filter((x) => x !== o.port.hair);
  if (f === 'beard') return (isF ? [0] : [0, 1, 2, 3, 4, 5, 6, 7]).filter((x) => x !== o.port.beard);
  if (f === 'hair2') return [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== o.port.hair2);
  if (f === 'skin') return [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== o.port.skin);
  return [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== o.port.face);
}
/* each character keeps a cursor so repeated bumps walk through fields in order */
const bumpCursor = new Map();
function bumpPortrait(o) {
  const start = bumpCursor.get(o.id) || 0;
  for (let n = 0; n < PIXEL_FIELDS.length; n++) {
    const f = PIXEL_FIELDS[(start + n) % PIXEL_FIELDS.length];
    const opts = fieldOptions(o, f);
    if (!opts.length) continue;
    o.port[f] = opts[(o.port[f] + 1) % opts.length];
    bumpCursor.set(o.id, (start + n + 1) % PIXEL_FIELDS.length);
    return true;
  }
  return false;
}
let portReport = null;
function pixelPass() {
  const PF = require('./portfit.js');
  const indexById = {};
  for (let i = 0; i < characters.length; i++) indexById[characters[i].id] = i;
  let iter = 0, m = null;
  for (; iter < 24; iter++) {
    m = PF.measure(characters);
    const bad = m.offending().map((p) => [characters[p.i], characters[p.j]]);
    for (const s of m.silBad) bad.push([characters[indexById[s.a]], characters[indexById[s.b]]]);
    if (!bad.length) break;
    for (const [a, b] of bad) {
      const victim = a.id <= b.id ? b : a;
      if (!bumpPortrait(victim)) fail('pixelPass: no field left to change for ' + victim.id);
    }
  }
  portReport = m;
  if (m.offending().length) fail('pixelPass: ' + m.offending().length + ' pair(s) still below threshold after 24 passes');
  if (m.silBad.length) fail('pixelPass: ' + m.silBad.length + ' silhouette violation(s) remain');
}
pixelPass();

const worst = portReport.x;
const worstPair = portReport.xPair.a + '/' + portReport.xPair.b;

if (ERRORS.length) {
  console.error('gen_chars: ' + ERRORS.length + ' problem(s)');
  for (const e of ERRORS.slice(0, 40)) console.error('  - ' + e);
  for (const k of Object.keys(SETS)) {
    if (SETS[k].size) console.error('  [' + k + '] ' + Array.from(SETS[k]).sort().join(', '));
  }
  process.exit(1);
}

/* ---------------- emit ---------------- */

// §11.1 登場規則：appear ≤ year（appear = 0 時以 birth + cast_bounds.appear_offset 計）且尚未死亡
const presentAt = (year) => characters.filter((c) =>
  (c.appear === 0 ? c.birth + CB.appear_offset : c.appear) <= year && (c.death === 0 || c.death >= year));

const out = {
  note: '《百合與雄獅》人物資料庫（docs/design/11）。由 tools/gen_chars.js 產生；port 欄由 (index, role, level, stats) 決定，規則見 docs/design/12.1。era 欄為世代標籤：A=1337-1380, B=1380-1413, C=1413-1435, D=1435-1453, F=虛構。',
  count: characters.length,
  // §11.1：各劇本開局「在世且已登場」人數（登場規則見 §11.1，由本工具算出）
  on_stage: { 1337: presentAt(1337).length, 1415: presentAt(1415).length, 1429: presentAt(1429).length },
  characters,
};
const p = path.resolve(__dirname, '..', 'data', 'characters.json');
fs.writeFileSync(p, JSON.stringify(out, null, 2) + '\n', 'utf8');

const hist = characters.filter((c) => c.historical).length;
const era = {};
for (const c of characters) era[c.era] = (era[c.era] || 0) + 1;
const perScenario = {};
for (const year of [1337, 1415, 1429]) {
  const onStage = presentAt(year);
  perScenario[year] = onStage.length;
  const byFac = {};
  for (const c of onStage) byFac[c.faction] = (byFac[c.faction] || 0) + 1;
  perScenario[year] = onStage.length + ' ' + JSON.stringify(byFac);
}
console.log('WRITE data/characters.json');
console.log('count: ' + characters.length + '  historical: ' + hist + '  fictional: ' + (characters.length - hist));
console.log('eras: ' + JSON.stringify(era));
console.log('alive&appeared per scenario: ' + JSON.stringify(perScenario));
console.log('portrait pixels: X=' + (portReport.x * 100).toFixed(2) + '% (' + worstPair + ')'
  + ' Y=' + (portReport.y * 100).toFixed(2) + '% (' + portReport.yPair.a + '/' + portReport.yPair.b + ')'
  + ' silBad=' + portReport.silBad.length
  + ' thresholds X>=' + (portReport.rulesUsed.x_min_all * 100) + '% Y>=' + (portReport.rulesUsed.y_min_same_fac * 100) + '%');
const facCount = {};
for (const c of characters) facCount[c.faction] = (facCount[c.faction] || 0) + 1;
console.log('factions: ' + JSON.stringify(facCount));
