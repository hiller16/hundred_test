#!/usr/bin/env node
/*
 * gen_data.js -- regenerate hundred/data/{factions,settlements,scenarios,events}.json
 * Authoritative tables live in this file; the JSON is generated output.
 *   node hundred/tools/gen_data.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, '..', 'data');
function write(name, obj) {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
  const p = path.join(OUT, name);
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  console.log('WRITE data/' + name);
}

/* ---------------- factions: id|zh|en|playable|color|emblem|group|victory|personality ---------------- */

const FACTION_LINES = [
  'england|英格蘭王國|Kingdom of England|1|#8c2f2f|lion3|claimant|ENG_CLAIM|0.75,0.35,0.55,0.60',
  'france|法蘭西王國|Kingdom of France|1|#2f4a8c|lys|incumbent|FRA_RECONQUEST|0.55,0.55,0.40,0.75',
  'burgundy|勃艮第公爵國|Duchy of Burgundy|1|#6b1f33|bend|balancer|BUR_ARBITER|0.45,0.70,0.75,0.55',
  'brittany|布列塔尼公爵國|Duchy of Brittany|1|#5a3c6b|ermine|pendulant|BRI_SURVIVE|0.35,0.65,0.40,0.45',
  'scotland|蘇格蘭王國|Kingdom of Scotland|1|#2f6b4a|lionramp|auld|SCO_INDEPENDENT|0.65,0.40,0.30,0.50',
  'castile|卡斯提爾王國|Kingdom of Castile|1|#a86a1f|castleq|maritime|CAS_MARITIME|0.55,0.50,0.60,0.45',
  'flanders|弗蘭德斯公社|Countdom of Flanders|1|#3f5668|lionfl|commune|FLA_CHARTER|0.30,0.75,0.85,0.35',
  'navarre|納瓦拉王國|Kingdom of Navarre|0|#7a5c3b|chain|minor|NAF_SURVIVE|0.40,0.60,0.55,0.40',
  'aragon|阿拉貢王國|Crown of Aragon|0|#9a4a1f|bars|minor|ARA_MEDITERRANEAN|0.50,0.50,0.60,0.45',
  'provence|普羅旺斯（未併入王領）|Provence (unannexed)|0|#6b7a4a|crossq|minor|PRO_HOLD|0.30,0.70,0.50,0.40',
  'papal_roma|教廷（羅馬）|Roman Curia|0|#7a6b2f|crosier|minor|CURIA|0.5,0.5,0.5,0.5',
  'papal|亞維儂教廷|Papacy (Avignon)|0|#4a4a55|tiara|curia|PAP_COURT',
  'wild|在野（無主）|Wild / landless|0|#6b6b6b|none|pool|WILD_POOL',
];

const factions = {
  note: '《百合與雄獅》勢力表（設計依據見 docs/design/01、02、06、10）。playable=可玩。',
  factions: FACTION_LINES.map((l) => {
    const [id, zh, en, playable, color, emblem, group, victory, personality] = l.split('|');
    const p = personality ? personality.split(',') : null;
    return {
      id, zh, en, playable: playable === '1', color, emblem, group, victory,
      personality: p ? { aggression: +p[0], caution: +p[1], greed: +p[2], pride: +p[3] } : null,
    };
  }),
};

/* ---------------- settlements: ID|zh|en|kind|lat|lon|terrain|pop|devA|devC|order|fort|tags|neighbors ---------------- */

const SETTLEMENT_LINES = [
  // England & the Welsh Marches (16)
  'LONDON|倫敦|London|capital|51.51|-0.13|plain|14000|35|95|75|3|wool, banking, parliament_seat, maritime|WINCHESTER,OXFORD,NORFOLK,SOUTHAMPTON',
  'WINCHESTER|溫徹斯特|Winchester|city|51.06|-1.31|plain|5000|55|45|75|2|wine|LONDON,SOUTHAMPTON,GLOUCESTER',
  'WINDSOR|溫莎|Windsor|castle|51.48|-0.61|plain|1200|30|20|85|4|shrine|LONDON,OXFORD',
  'SOUTHAMPTON|南安普敦|Southampton|port|50.90|-1.40|coast|3500|25|60|75|3|maritime, shipbuilding|LONDON,WINCHESTER,PLYMOUTH',
  'PLYMOUTH|普利茅斯|Plymouth|port|50.37|-4.14|coast|2500|20|45|70|2|maritime, privateers|SOUTHAMPTON,BRISTOL',
  'BRISTOL|布里斯托|Bristol|port|51.45|-2.59|coast|5000|30|70|75|2|wine, maritime|GLOUCESTER,PLYMOUTH',
  'GLOUCESTER|格洛斯特|Gloucester|city|51.86|-2.24|hill|3200|50|45|70|2|cattle, march|WINCHESTER,BRISTOL,OXFORD,HEREFORD',
  'OXFORD|牛津|Oxford|city|51.75|-1.26|plain|3800|55|45|80|2|university|LONDON,WINDSOR,GLOUCESTER,NOTTINGHAM',
  'HEREFORD|赫里福德|Hereford|city|52.06|-2.72|hill|2600|45|35|65|2|march, longbow|GLOUCESTER,CHESTER',
  'CHESTER|切斯特|Chester|fort|53.19|-2.89|plain|3000|45|55|70|4|march, maritime|GLOUCESTER,HEREFORD,YORK',
  'NOTTINGHAM|諾丁罕|Nottingham|castle|52.95|-1.15|plain|2800|50|40|70|3|forest, longbow|OXFORD,YORK,NORFOLK',
  'NORFOLK|諾福克（諾威奇）|Norfolk (Norwich)|port|52.63|1.30|plain|4200|65|65|75|1|wool, maritime|LONDON,NOTTINGHAM',
  'YORK|約克|York|capital|53.96|-1.08|plain|6000|60|50|70|3|wool, parliament_seat|NOTTINGHAM,CHESTER,NEWCASTLE',
  'NEWCASTLE|紐卡斯爾|Newcastle upon Tyne|port|54.97|-1.61|coast|3000|35|45|65|3|coal, maritime, march|YORK,CARLISLE,BERWICK',
  'CARLISLE|卡萊爾|Carlisle|city|54.89|-2.94|hill|2000|35|30|60|3|march|NEWCASTLE,GLASGOW',
  'BERWICK|貝里克|Berwick-upon-Tweed|fort|55.77|-2.01|coast|1800|30|35|55|5|march, maritime|NEWCASTLE,DUNBAR',
  // Scotland (7)
  'DUNBAR|鄧巴|Dunbar|castle|56.00|-2.52|coast|1200|35|25|60|3|march|BERWICK,EDINBURGH',
  'EDINBURGH|愛丁堡|Edinburgh|capital|55.95|-3.19|coast|4000|40|50|70|4|maritime, parliament_seat|DUNBAR,STIRLING,PERTH',
  'STIRLING|斯特靈|Stirling|castle|56.12|-3.94|hill|1800|45|30|70|5|shrine|EDINBURGH,PERTH,GLASGOW',
  'PERTH|珀斯|Perth|city|56.40|-3.43|plain|2200|50|35|65|2|river|EDINBURGH,STIRLING,ABERDEEN,INVERNESS',
  'ABERDEEN|亞伯丁|Aberdeen|port|57.15|-2.09|coast|2500|45|45|65|2|maritime, granite|PERTH,INVERNESS',
  'INVERNESS|因弗內斯|Inverness|town|57.48|-4.22|hill|900|25|20|55|2|highland|PERTH,ABERDEEN',
  'GLASGOW|格拉斯哥|Glasgow|city|55.86|-4.25|plain|3200|45|50|65|2|university, river|STIRLING,CARLISLE',
  // Low Countries (9)
  'CALAIS|加萊|Calais|port|50.95|1.85|coast|6000|15|80|70|5|wool, maritime, staple|GUIINES,BOULOGNE,SAINTOMER',
  'GUIINES|吉斯內斯|Guînes|castle|50.87|1.92|plain|900|35|20|60|3|march|CALAIS,BOULOGNE',
  'BOULOGNE|布洛涅|Boulogne|port|50.72|1.61|coast|3000|30|55|65|3|maritime, privateers|CALAIS,GUIINES,SAINTOMER,ARRAS',
  'SAINTOMER|聖奧梅爾|Saint-Omer|city|50.75|2.26|plain|2600|45|50|60|2|cloth|CALAIS,BOULOGNE,ARRAS,YPRES',
  'SLUIS|斯呂斯|Sluis|port|51.36|3.40|coast|2000|20|60|60|3|maritime, wool|GHENT,BRUGES',
  'BRUGES|布魯日|Bruges|port|51.21|3.22|coast|9000|20|95|70|3|wool, banking, maritime|GHENT,YPRES,SLUIS',
  'GHENT|根特|Ghent|city|51.05|3.72|plain|8000|45|85|55|3|cloth, commune, wool|BRUGES,SLUIS,YPRES,LILLE',
  'YPRES|伊普爾|Ypres|city|50.85|2.89|plain|5000|40|70|60|2|cloth, commune|BRUGES,GHENT,SAINTOMER,LILLE',
  'LILLE|里耳|Lille|capital|50.63|3.06|plain|5500|40|75|65|3|cloth, commune|GHENT,YPRES,CAMBRAI,ARRAS',
  // Picardy, Île-de-France, Champagne (12)
  'AMIENS|亞眠|Amiens|capital|49.89|2.30|plain|7000|65|60|70|3|cloth, grain|ABBEVILLE,ARRAS,SAINTDENIS,ROUEN',
  'ABBEVILLE|阿布維爾|Abbeville|port|50.11|1.83|river|3000|40|45|65|2|river, wool|AMIENS,BOULOGNE,SAINTOMER',
  'SAINTQUENTIN|聖康坦|Saint-Quentin|fort|49.85|3.29|plain|3200|50|45|65|4|river, march|CAMBRAI,ARRAS,REIMS',
  'CAMBRAI|康布雷|Cambrai|city|50.18|3.24|plain|3400|55|50|65|3|cloth|LILLE,SAINTQUENTIN,ARRAS',
  'ARRAS|阿拉斯|Arras|city|50.29|2.78|plain|4200|50|60|60|3|law, commune, march|BOULOGNE,SAINTOMER,LILLE,CAMBRAI,SAINTQUENTIN,AMIENS',
  'PARIS|巴黎|Paris|capital|48.86|2.35|plain|28000|60|90|65|3|university, banking, parliament_seat, grain|SAINTDENIS,CHARTRES,REIMS,ORLEANS,MONTEREAU,EVREUX',
  'SAINTDENIS|聖但尼|Saint-Denis|abbey|48.94|2.36|plain|1500|40|30|75|2|shrine, royal_abbey|PARIS,AMIENS,REIMS',
  'REIMS|蘭斯|Reims|capital|49.26|4.03|plain|7000|60|60|70|3|coronation, wine, shrine|SAINTDENIS,PARIS,SOISSONS,SAINTQUENTIN,TROYES',
  'SOISSONS|蘇瓦松|Soissons|city|49.38|3.32|plain|2600|55|40|70|2|river, grain|REIMS,LAON',
  'LAON|拉翁|Laon|city|49.56|3.62|hill|2800|50|40|70|2|grain|SOISSONS,REIMS',
  'TROYES|特魯瓦|Troyes|city|48.30|4.08|plain|4500|55|65|70|3|fair, cloth, wine|REIMS,MONTEREAU,DIJON',
  'MONTEREAU|蒙托羅|Montereau|town|48.38|2.95|river|1100|40|30|60|2|river, ford|PARIS,TROYES',
  // Normandy (10)
  'HARFLEUR|哈佛勒弗（感恩港）|Le Havre de Grâce|port|49.49|0.11|coast|2200|15|55|60|3|maritime, shipbuilding|ROUEN,ARQUES',
  'ARQUES|阿爾克|Arques|castle|49.80|1.19|marsh|900|30|25|60|4|marsh|HARFLEUR,ROUEN',
  'ROUEN|魯昂|Rouen|capital|49.44|1.10|river|8000|60|85|70|3|drapery, river, parliament_seat|AMIENS,ARQUES,HARFLEUR,EVREUX,CAEN',
  'EVREUX|埃夫勒|Évreux|city|49.03|1.15|plain|2800|55|45|70|2|grain|ROUEN,CAEN,DREUX,PARIS',
  'CAEN|卡昂|Caen|city|49.18|-0.37|plain|5000|60|55|70|3|university, abbey, grain|ROUEN,BAYEUX,EVREUX,STLO',
  'BAYEUX|巴約|Bayeux|city|49.28|-0.70|plain|2600|60|40|70|2|tapestry, agriculture|CAEN,STLO',
  'STLO|聖洛|Saint-Lô|town|49.05|-1.09|bocage|1800|50|30|60|2|bocage, horse|CAEN,BAYEUX,COUTANCES,MONTSAINTMICHEL',
  'COUTANCES|庫唐斯|Coutances|city|49.04|-1.44|bocage|2400|50|35|65|2|bocage, shrine|STLO,MONTSAINTMICHEL,CHERBOURG',
  'CHERBOURG|謝爾堡|Cherbourg|port|49.64|-1.62|coast|2000|25|45|60|4|maritime, fortress|COUTANCES',
  'MONTSAINTMICHEL|聖米歇爾山|Mont-Saint-Michel|castle|48.64|-1.51|marsh|400|15|15|80|5|shrine, marvel|STLO,COUTANCES,NANTES',
  // Loire & Centre (6)
  'ORLEANS|奧爾良|Orléans|capital|47.90|1.90|river|11000|60|70|70|3|river, university, grain, bridge|PARIS,CHARTRES,MEUNG,JARGEAU,BOURGES',
  'JARGEAU|雅爾若|Jargeau|town|47.82|2.19|river|900|50|25|60|2|river, bridge|ORLEANS,MEUNG',
  'MEUNG|勒芒（米恩）|Meung-sur-Loire|castle|47.82|1.67|river|1000|50|30|60|3|river, bridge|ORLEANS,JARGEAU,BOURGES',
  'CHARTRES|沙托魯|Chartres|city|48.45|1.49|plain|5000|70|55|75|2|grain, shrine|PARIS,ORLEANS,DREUX,TOURS',
  'DREUX|德勒|Dreux|castle|48.73|1.37|plain|1600|50|30|70|3|march, river|CHARTRES,EVREUX,TOURS',
  'BOURGES|布爾日|Bourges|capital|47.08|2.40|plain|8000|60|65|70|3|royal_seat, printing, iron|ORLEANS,MEUNG,LIMOGES,NEVERS,POITIERS',
  // Brittany (6)
  'NANTES|南特|Nantes|capital|47.22|-1.55|river|7000|55|70|70|3|river, maritime, wine|STLO,RENNES,VANNES,LA ROCHELLE',
  'RENNES|雷恩|Rennes|capital|48.11|-1.68|plain|6000|60|55|75|3|parliament_seat, university|NANTES,VANNES,GUINGAMP,SAINTMALO',
  'VANNES|瓦納|Vannes|city|47.66|-2.76|coast|3000|45|45|65|2|maritime, port|NANTES,RENNES,GUINGAMP',
  'SAINTMALO|聖馬洛|Saint-Malo|port|48.65|-2.02|coast|2500|20|60|70|3|maritime, privateers|RENNES,GUINGAMP',
  'GUINGAMP|甘岡|Guingamp|town|48.56|-3.15|hill|1600|40|30|65|2|hill, forest|RENNES,VANNES,SAINTMALO,BREST',
  'BREST|布雷斯特|Brest|port|48.39|-4.49|coast|2000|20|40|65|4|maritime, fortress|GUINGAMP',
  // Guienne, Poitou & the Loire corridor (9)
  'LA ROCHELLE|拉羅謝爾|La Rochelle|port|46.16|-1.15|coast|6000|20|80|70|4|wine, maritime, commune|POITIERS,BORDEAUX,NANTES',
  'POITIERS|普瓦捷|Poitiers|capital|46.58|0.34|plain|7000|65|60|70|3|university, grain, river|NANTES,LA ROCHELLE,LIMOGES,BOURGES',
  'LIMOGES|利摩日|Limoges|city|45.83|1.26|hill|4500|50|55|65|2|porcelain, iron, march|BOURGES,POITIERS,ANGOULEME,PERIGUEUX',
  'ANGOULEME|安古蘭|Angoulême|city|45.65|0.16|river|3000|55|45|65|2|wine, river|PERIGUEUX,BORDEAUX,LIMOGES',
  'PERIGUEUX|佩里格|Périgueux|city|45.18|0.72|hill|2600|50|40|60|2|river, fortress|LIMOGES,ANGOULEME,AGEN,BORDEAUX',
  'BORDEAUX|波爾多|Bordeaux|capital|44.84|-0.58|river|14000|45|95|70|3|wine, maritime, banking, parliament_seat|AGEN,PERIGUEUX,ANGOULEME,LA ROCHELLE',
  'AGEN|阿讓|Agen|city|44.20|0.62|river|3200|60|45|65|2|plum, river, bridge|BORDEAUX,PERIGUEUX,TOULOUSE,BAYONNE',
  'BAYONNE|巴約納|Bayonne|port|43.49|-1.48|coast|3000|35|55|65|3|maritime, border|AGEN,SANTSEBASTIAN',
  'TOURS|圖爾|Tours|city|47.39|0.69|river|6000|65|60|75|2|river, silk, royal_seat|CHARTRES,DREUX,ORLEANS',
  // Burgundy & Free County (5)
  'DIJON|第戎|Dijon|capital|47.32|5.04|plain|6000|55|65|75|3|capital_seat, wine, law|TROYES,NEVERS,SALINS,GRAY,BESANCON',
  'SALINS|索蘭|Salins-les-Bains|town|47.01|6.09|hill|1400|25|50|65|2|salt|DIJON,GRAY,BESANCON',
  'GRAY|格雷|Gray|castle|47.44|5.59|river|1600|40|35|65|4|river, fortress|DIJON,SALINS,BESANCON,PONTARLIER',
  'BESANCON|貝桑松|Besançon|capital|47.24|6.02|river|5000|45|60|70|4|university, river, capital_seat|DIJON,SALINS,GRAY',
  'PONTARLIER|蓬塔利耶|Pontarlier|town|46.90|6.35|hill|1100|25|35|65|2|pass, jura|GRAY',
  // Languedoc, Rhône & papal (6)
  'NEVERS|納韋爾|Nevers|city|46.99|3.16|river|3000|55|45|70|2|river, iron|BOURGES,DIJON',
  'TOULOUSE|圖盧茲|Toulouse|capital|43.60|1.44|plain|9000|65|70|60|3|pastoral, wine, parliament_seat|AGEN,CARCASSONNE,MONTPELLIER,NEVERS',
  'CARCASSONNE|卡爾卡松|Carcassonne|fort|43.21|2.35|plain|3000|50|40|60|5|border, fortress|TOULOUSE,MONTPELLIER',
  'MONTPELLIER|蒙彼利埃|Montpellier|city|43.61|3.88|plain|5000|50|70|65|2|university, medicine|TOULOUSE,CARCASSONNE,AVIGNON',
  'AVIGNON|亞維儂|Avignon|capital|43.95|4.81|river|6000|45|70|75|3|papal, banking, shrine|MONTPELLIER,MARSEILLE',
  'MARSEILLE|馬賽|Marseille|port|43.30|5.37|coast|7000|25|80|60|3|maritime, port|AVIGNON,MONTPELLIER',
  // Iberian border (5)
  'SANTSEBASTIAN|聖塞巴斯蒂安|San Sebastián|port|43.32|-1.98|coast|2200|25|50|65|3|maritime, wool|BAYONNE,PAMPELUNE',
  'PAMPELUNE|潘普洛納|Pampelune|capital|42.82|-1.64|hill|3500|45|45|70|3|navarre_seat|SANTSEBASTIAN,SJPP,BURGOS',
  'SJPP|龍塞斯瓦爾斯|Saint-Jean-Pied-de-Port|castle|43.16|-1.24|hill|700|25|20|70|4|pass, border|PAMPELUNE,BAYONNE',
  'BURGOS|布爾戈斯|Burgos|capital|42.34|-3.70|plain|5000|60|55|70|2|castile_seat, wool|PAMPELUNE,VITORIA',
  'VITORIA|維多利亞|Vitoria|town|42.85|-2.67|plain|1800|45|35|65|2|wool, road|BURGOS,PAMPELUNE',
];

/* ---------------- scenarios ---------------- */

function owners(list, faction) { return Object.fromEntries(list.map((id) => [id, faction])); }

const OWNERSHIP = {
  1337: Object.assign({},
    owners(['LONDON','WINCHESTER','WINDSOR','SOUTHAMPTON','PLYMOUTH','BRISTOL','GLOUCESTER','OXFORD','HEREFORD','CHESTER','NOTTINGHAM','NORFOLK','YORK','NEWCASTLE','CARLISLE','BERWICK','BORDEAUX','BAYONNE','AGEN','PERIGUEUX'], 'england'),
    owners(['EDINBURGH','STIRLING','PERTH','ABERDEEN','INVERNESS','GLASGOW','DUNBAR'], 'scotland'),
    owners(['GHENT','BRUGES','YPRES','ARRAS','SLUIS'], 'flanders'), // docs/design/10：Lille 1337 屬法王；路易二世同時為阿圖瓦伯爵，故含阿拉斯；Sluis 屬佛蘭德斯伯國（Zwin 口岸）
    owners(['DIJON','SALINS','GRAY','BESANCON','PONTARLIER'], 'burgundy'),
    owners(['NANTES','RENNES','VANNES','SAINTMALO','GUINGAMP','BREST'], 'brittany'),
    owners(['SANTSEBASTIAN','BURGOS','VITORIA'], 'castile'),
    owners(['PAMPELUNE','SJPP'], 'navarre'),
    owners(['MONTPELLIER'], 'aragon'), // 1349 出售前屬馬約爾卡／阿拉貢
    owners(['MARSEILLE'], 'provence'), // 1481 前不屬法蘭西
    owners(['AVIGNON'], 'papal')),
  1415: Object.assign({},
    owners(['LONDON','WINCHESTER','WINDSOR','SOUTHAMPTON','PLYMOUTH','BRISTOL','GLOUCESTER','OXFORD','HEREFORD','CHESTER','NOTTINGHAM','NORFOLK','YORK','NEWCASTLE','CARLISLE','BERWICK','CALAIS','GUIINES','BORDEAUX','BAYONNE','PERIGUEUX'], 'england'),
    owners(['EDINBURGH','STIRLING','PERTH','ABERDEEN','INVERNESS','GLASGOW','DUNBAR'], 'scotland'),
    owners(['GHENT','BRUGES','YPRES','LILLE','ARRAS'], 'flanders'),
    owners(['DIJON','SALINS','GRAY','BESANCON','PONTARLIER','SAINTOMER','CAMBRAI','SAINTQUENTIN'], 'burgundy'),
    owners(['NANTES','RENNES','VANNES','SAINTMALO','GUINGAMP','BREST'], 'brittany'),
    owners(['SANTSEBASTIAN','BURGOS','VITORIA'], 'castile'),
    owners(['PAMPELUNE','SJPP'], 'navarre'),
    owners(['MARSEILLE'], 'provence'), // Montpellier 1349 已歸法（france 預設）；阿拉貢在本圖無節點
    owners(['AVIGNON'], 'papal')),
  1429: Object.assign({},
    owners(['LONDON','WINCHESTER','WINDSOR','SOUTHAMPTON','PLYMOUTH','BRISTOL','GLOUCESTER','OXFORD','HEREFORD','CHESTER','NOTTINGHAM','NORFOLK','YORK','NEWCASTLE','CARLISLE','BERWICK','CALAIS','GUIINES','BOULOGNE','BORDEAUX','BAYONNE','AGEN','PERIGUEUX','ANGOULEME','HARFLEUR','ARQUES','ROUEN','EVREUX','CAEN','BAYEUX','STLO','COUTANCES','CHERBOURG','PARIS','SAINTDENIS','JARGEAU','MEUNG','CHARTRES','DREUX'], 'england'), // 1429 春：盧瓦爾前線五點在英（Mont-Saint-Michel 從未失陷→france）
    owners(['EDINBURGH','STIRLING','PERTH','ABERDEEN','INVERNESS','GLASGOW','DUNBAR'], 'scotland'),
    owners(['GHENT','BRUGES','YPRES','LILLE','ARRAS'], 'flanders'),
    owners(['DIJON','SALINS','GRAY','BESANCON','PONTARLIER','SAINTOMER','CAMBRAI','SAINTQUENTIN','AMIENS','ABBEVILLE','REIMS','SOISSONS','LAON','TROYES','MONTEREAU'], 'burgundy'),
    owners(['NANTES','RENNES','VANNES','SAINTMALO','GUINGAMP','BREST'], 'brittany'),
    owners(['SANTSEBASTIAN','BURGOS','VITORIA'], 'castile'),
    owners(['PAMPELUNE','SJPP'], 'navarre'),
    owners(['MARSEILLE'], 'provence'), // 同 1415：Montpellier 歸法為預設
    owners(['AVIGNON'], 'papal')),
};
// everything not explicitly owned goes to france
for (const year of Object.keys(OWNERSHIP)) {
  const map = OWNERSHIP[year];
  for (const line of SETTLEMENT_LINES) {
    const id = line.split('|')[0];
    if (!map[id]) map[id] = 'france';
  }
}

const SCENARIOS = [
  {
    year: 1337, start_season: 'spring', T_limit: 240,
    zh: '開戰：封建糾紛變成王位戰爭',
    summary: '腓力六世沒收吉耶納，愛德華三世主張法國王位。英王必須跨海投送並用補助金買同盟；法王人口與歲入最厚但封建徵召難號召。',
    flags: { breton_succession: 'armed', black_death_window: '1347-1351', dual_monarchy: 'off', joan_chain: 'off', great_schism: 'armed_1378' },
    objectives: { england: '奪取加萊＋蘭斯＋巴黎，或簽訂繼承型和約', france: '把英王趕下海（大陸據點=0，加萊除外）並完成蘭斯加冕' },
    campaign_targets: ['CALAIS', 'GUIINES', 'HARFLEUR', 'ARQUES', 'BORDEAUX', 'BAYONNE', 'BERWICK'],
  },
  {
    year: 1415, start_season: 'summer', T_limit: 120,
    zh: '阿金庫爾前夕',
    summary: '亨利五世在南安普敦登船；法蘭西處於阿馬尼亞克／勃艮第內戰。英王有 12 季的時間窗口；法王的勝負手是 1420 之後的正統性反撲。',
    flags: { breton_succession: 'off', black_death_window: 'closed', dual_monarchy: 'armed', joan_chain: 'off', great_schism: 'healed_1417', paris_uprising_1436: 'armed' },
    objectives: { england: '控制諾曼第＋巴黎並迫使瓦盧瓦接受特魯瓦型條約', france: '撐過亨利五世的時間窗口，守住盧瓦爾河並恢復加冕' },
    campaign_targets: ['HARFLEUR', 'ROUEN', 'CAEN', 'CHARTRES', 'PARIS', 'REIMS', 'BORDEAUX'],
  },
  {
    year: 1429, start_season: 'spring', T_limit: 96,
    zh: '奧爾良之圍',
    summary: '奧爾良已被圍兩季，貝德福德攝政、勃艮第握有蘭斯，瓦盧瓦只剩盧瓦爾以南。聖女出現的三條分岔決定正統性走向。',
    flags: { breton_succession: 'off', black_death_window: 'closed', dual_monarchy: 'on', joan_chain: 'armed', great_schism: 'healed_1417', coronation_objective: 'on', artillery_era: '1436_upgraded_1436' },
    objectives: { england: '在 1435 之前阻止勃艮第倒戈，並保住雙王政（巴黎＋諾曼第）', france: '解奧爾良之圍 → 蘭斯加冕 → 收復諾曼第' },
    campaign_targets: ['ORLEANS', 'JARGEAU', 'MEUNG', 'CHARTRES', 'REIMS', 'PARIS', 'TROYES'],
  },
];

/* ---------------- events: id|year|zh title|trigger|options|effects|hist ---------------- */

const EVENT_LINES = [
  'E-1337-confiscation|1337|法王沒收吉耶納|scenario=1337 且玩家=england|行禮（legitimacy -5, coin +300）／宣稱王位（prestige +5, 開戰正當）／拖延（rel -5）|flag war_claim=1|史實',
  'E-1337-auld-alliance|1337|古老同盟|蘇格蘭與法蘭西皆存在且英蘇相鄰|蘇法同盟自動成立；蘇拒絕則 rel -15|flag auld_alliance=1|史實',
  'E-1340-subsidies|1339|英格蘭的補助金|玩家=england 且 coin>=600|對盧森堡／弗蘭德斯發補助（免費 DIP-SUB 一次）／不發|debt +1|史實',
  'E-1340-sluys|1340|斯呂斯海戰|英法交戰且握有海峽航線|一次性海權轉移（sea_control(channel)=0.8）|flag sea_england=1|史實',
  'E-1341-succession|1341|布列塔尼繼承戰爭|breton_succession=armed 且公爵死亡|蒙福爾／布盧瓦對立；旁觀者 unrest +10|flag breton_split=1|史實',
  'E-1346-crecy|1346|克雷西|英軍在皮卡第且法軍主力追擊|強制會戰地形（斜坡＋狹窄正面）|loser war_weariness +12|史實',
  'E-1347-calais|1347|加萊陷落|CALAIS 被圍 >= 8 季|dur=0、英方殖民（order +10, pop -20%）|flag calais_england=1|史實',
  'E-1348-blackdeath|1348|黑死病|year in 1347-1351|pop ×0.65 分兩季；wage_inflation（yield_coin ×1.05, upkeep ×1.15）；legitimacy -5|flag black_death=1|史實',
  'E-1351-labourers|1351|勞動者法令|black_death=1 且玩家=england|頒布（order +6, pop_growth -2）／不頒布（unrest -4, coin -40）|-|史實',
  'E-1355-etienne-marcel|1355|三級會議與巴黎市民|france legitimacy<45 且 PARIS 屬 france|Paris 由市民控制 4 季（order -15）|-|史實',
  'E-1356-poitiers|1356|普瓦捷：法王被俘|法王主力與黑太子在 POITIERS 一帶交戰|JOHN2 被俘→PER-RDM 流程；legitimacy -15|flag john_captured=1|史實',
  'E-1358-jacquerie|1358|札克雷農民起義|法北 unrest>=55|三城 order -10；鎮壓或讓步|-|史實',
  'E-1360-bretigny|1360|布勒蒂尼條約|john_captured=1 或 france war_weariness>=80|接受（大阿基坦＋300 萬金分 8 季）／拒絕（續戰）|flag bretigny=1|史實',
  'E-1360-routiers|1360|自由團失主劫掠（routiers）|任一主要勢力停戰結束或破產（coin < 200）且軍中有 free_company|付錢遣散（coin -250、恢復正常）／放任（兩城 unrest +8、order -5）|flag routiers_active=1（規則見 docs/design/04 §4.7）|史實',
  'E-1362-guesclin|1362|杜·蓋克蘭崛起|france 存在且 DIGUESCLIN 登場|任命大元帥：AP +1（一年）、MIL-SIG 評分 +10|-|史實',
  'E-1364-auray|1364|歐賴之戰|breton_split=1|錢多斯勝 → 蒙福爾統一（breton_succession=off）|flag breton_split=0|史實',
  'E-1364-charles5|1364|賢王查理五世|france 君主死亡且繼承者=CHARLESV|稅制改革：tax 免擲定 2 年|-|史實',
  'E-1367-najera|1367|納赫拉|castile 內戰且黑太子在吉耶納|干預（勝則親英）／不干涉（Trastámara 上台）|flag castile_lean=france|史實',
  'E-1369-bertrand|1369|避免會戰的戰略|DIGUESCLIN 為元帥|france 的 MIL-SIG 成本 -20%（8 季）|-|史實',
  'E-1372-larochelle|1372|拉羅謝爾海戰|castile 存在且 sea_control>0.5|海權翻轉；英方跨海失敗檢定 ×2（4 季）|flag sea_castile=1|史實',
  'E-1377-charles6|1377|幼王與攝政|france 雙王相繼死|攝政開始；legitimacy -5|flag regency=1|史實',
  'E-1378-schism|1378|教會大分裂|papal 存在|兩個教廷；DIP-MED 效果減半至 1417；英方得羅馬系加成|flag schism=1|史實',
  'E-1381-peasants|1381|瓦特·泰勒起義|england tax>=14|LONDON order -18；讓步或鎮壓|-|史實',
  'E-1382-roosebeke|1382|羅塞貝克|flanders unrest>=60|法軍干涉：公社失敗 → overlord 確立、trade -0.1|-|史實',
  'E-1389-depression|1387|經濟衰退|trade_income 連續 4 季下降|trade_income ×0.8（6 季）|-|自身知識(中)',
  'E-1392-insanity|1392|瘋狂王|CHARLESVI 即位且 year>=1392|legitimacy -10、每季 order -1、STR-SOW 可對攝政使用|flag insane_king=1|史實',
  'E-1407-orleans|1407|奧爾蒙的路易被刺|burgundy 與 orleans 派同城|rel -30、內戰旗標、france AP -1（4 季）|flag civil_war=1|史實',
  'E-1413-cabochiens|1413|卡博尚起義|PARIS 由勃艮第派控制|PARIS order -12、unrest +15|-|史實',
  'E-1413-henry5|1413|亨利五世即位|england 君主死亡且繼承者=HENRY5|prestige +8、legitimacy +5、loyalty +3 全體|-|史實',
  'E-1415-harfleur|1415|圍攻哈弗勒爾|英軍包圍 HARFLEUR|疫病檢定：圍軍 -8%；陷落則英方得諾曼第門戶|flag harfleur_england=1|史實',
  'E-1415-agincourt|1415|阿金庫爾|英軍北撤且法軍攔截|地形 mud＋狹窄正面；france levy 上限 -15%（12 季）|flag agincourt=1|史實',
  'E-1417-normandy|1417|逐城征服諾曼第|英方控制 HARFLEUR 與 CAEN|英方 MIL-SIG 在諾曼第 -2 AP|-|史實',
  'E-1418-paris|1418|勃艮第奪巴黎|burgundy 與 france 交戰且 PARIS 屬 france|france 遷都 BOURGES；legitimacy -5|flag paris_burgundy=1|史實',
  'E-1419-montereau|1419|蒙特羅之橋|burgundy 與 france 會談於 MONTEREAU|無畏約翰被刺（rel -50）；調查選項（burgundy prestige -5）|flag john_fearless_dead=1|史實',
  'E-1420-troyes|1420|特魯瓦條約|英方控制 NORMANDY 與 PARIS|接受（france legitimacy -20、停戰 12 季）／拒絕（內戰、英方 claim）|flag troyes=1|史實',
  'E-1422-dual-monarchy|1422|雙王政|HENRY5 與 CHARLESVI 皆死|england AP -1、legitimacy -5（貝德福德攝政）|flag dual_monarchy=1|史實',
  'E-1424-verneuil|1424|韋納伊（第二阿金庫爾）|蘇格蘭遠征軍在場且與英軍交戰|蘇軍指揮官陣亡；scotland prestige -8|-|史實',
  'E-1428-orleans|1428|奧爾良之圍|scenario=1429 或 ORLEANS 被圍|ORLEANS invested；12 季內失守則 france legitimacy -15 且 T_limit -12|flag orleans_siege=1|史實',
  'E-1429-joan-arrive|1429|聖女抵達希農|joan_chain=armed 且 france 未加冕|接見並給兵／試探後使用（loyalty 檢定）／拒絕|flag joan=1|史實+分歧',
  'E-1429-liberation|1429|奧爾良解圍|orleans_siege=1 且圍軍被擊退|france legitimacy +12、全圖法軍 morale +6、解鎖 E-1429-reims|-|史實',
  'E-1429-reims|1429|蘭斯加冕|解圍後 12 季內且可到達 REIMS|MIL-CRN：legitimacy +20、DIP-* 效果 +5|flag crowned=1|史實',
  'E-1430-capture|1430|貢比涅：聖女被俘|joan=1 且與勃艮第軍隊相鄰|贖回（coin 400）／交換／放棄（joan_survives=off）|flag joan_captured=1|史實+分歧',
  'E-1431-martyrdom|1431|魯昂火刑|joan_captured=1 且未贖回|france legitimacy +8、england war_weariness +5|flag joan_martyr=1|史實',
  'E-1435-arras|1435|阿拉斯條約|burgundy prestige>=60 且 england war_weariness>=55|勃艮第倒向法（rel +40、england legitimacy -10）／英方加價 600 金延後 8 季|flag arras=1|史實+分歧',
  'E-1436-artillery|1436|布拉爾兄弟的火砲|foundry>=1 且 year>=1436|era_mod 22→36、bombard 徵募上限 ×1.5|flag artillery_reform=1|史實',
  'E-1439-francsarchers|1439|法蘭克弓箭手與常備稅|france 控制 >= 8 據點|解鎖 francs-archer（mov 3）；tax 免擲定但 unrest +5|-|史實',
  'E-1440-praguerie|1440|布拉格裡叛亂|france legitimacy<55|兩城 unrest +20；PER-RAN 可提前安撫|-|史實',
  'E-1444-tours-truce|1444|圖爾停戰|雙方 war_weariness>=65|停戰 16 季＋曼恩歸法；england legitimacy -5；破棄者 prestige -8|flag tours_truce=1|史實',
  'E-1453-castillon|1453|卡斯蒂永|france foundry>=1 且 year>=1452 且 BORDEAUX invested|最後會戰（field_earthwork＋handgunner）；英敗則吉耶納淪陷路徑開啟|flag castillon=1|史實',
];

/* ---------------- build & validate ---------------- */

const settlements = SETTLEMENT_LINES.map((l) => {
  const [id, zh, en, kind, lat, lon, terrain, pop, devA, devC, order, fort, tagStr, neighbors] = l.split('|');
  const tags = tagStr ? tagStr.split(',').map((t) => t.trim()) : [];
  return {
    id, zh, en, kind, lat: +lat, lon: +lon, terrain,
    pop: +pop, devA: +devA, devC: +devC, order: +order, fort: +fort,
    dur: 60 + 8 * (+fort),
    // docs/design/03 §3.5: harbor = 可通航的港口節點（port 型、海岸地形、或帶 maritime tag）
    harbor: (kind === 'port' || terrain === 'coast' || tags.includes('maritime')) ? 1 : 0,
    tags,

    neighbors: neighbors ? neighbors.split(',').map((s) => s.trim()) : [],
  };
});

/* docs/design/03 §3.5 + docs/design/02 §2.8：region 讓勝利條件可從狀態直接計算 */
const REGION_OF = {};
const REGION_TABLE = {
  england: ['LONDON', 'WINCHESTER', 'WINDSOR', 'SOUTHAMPTON', 'PLYMOUTH', 'BRISTOL', 'GLOUCESTER', 'OXFORD', 'HEREFORD', 'CHESTER', 'NOTTINGHAM', 'NORFOLK', 'YORK', 'NEWCASTLE', 'CARLISLE', 'BERWICK'],
  scotland: ['DUNBAR', 'EDINBURGH', 'STIRLING', 'PERTH', 'ABERDEEN', 'INVERNESS', 'GLASGOW'],
  lowlands: ['SLUIS', 'BRUGES', 'GHENT', 'YPRES', 'LILLE', 'ARRAS'],
  picardy: ['CALAIS', 'GUIINES', 'BOULOGNE', 'SAINTOMER', 'AMIENS', 'ABBEVILLE', 'SAINTQUENTIN', 'CAMBRAI'],
  iledefrance: ['PARIS', 'SAINTDENIS', 'REIMS', 'SOISSONS', 'LAON', 'TROYES', 'MONTEREAU', 'CHARTRES', 'DREUX'],
  normandy: ['HARFLEUR', 'ARQUES', 'ROUEN', 'EVREUX', 'CAEN', 'BAYEUX', 'STLO', 'COUTANCES', 'CHERBOURG', 'MONTSAINTMICHEL'],
  loire: ['ORLEANS', 'JARGEAU', 'MEUNG', 'BOURGES', 'TOURS', 'NEVERS'],
  brittany: ['NANTES', 'RENNES', 'VANNES', 'SAINTMALO', 'GUINGAMP', 'BREST'],
  guyenne: ['LA ROCHELLE', 'POITIERS', 'LIMOGES', 'ANGOULEME', 'PERIGUEUX', 'BORDEAUX', 'AGEN', 'BAYONNE'],
  burgundy_east: ['DIJON', 'SALINS', 'GRAY', 'BESANCON', 'PONTARLIER'],
  languedoc: ['TOULOUSE', 'CARCASSONNE', 'MONTPELLIER', 'AVIGNON', 'MARSEILLE'],
  iberia: ['SANTSEBASTIAN', 'PAMPELUNE', 'SJPP', 'BURGOS', 'VITORIA'],
};
for (const [rg, ids] of Object.entries(REGION_TABLE)) for (const id of ids) REGION_OF[id] = rg;
for (const s of settlements) {
  s.region = REGION_OF[s.id];
  if (!s.region) throw new Error('no region for ' + s.id);
}
if (Object.keys(REGION_OF).length !== settlements.length) throw new Error('region map ' + Object.keys(REGION_OF).length + ' != ' + settlements.length);

const byId = Object.fromEntries(settlements.map((s) => [s.id, s]));
let asymFixed = 0;
for (const s of settlements) {
  for (const n of s.neighbors) {
    if (!byId[n]) throw new Error('unknown neighbor ' + n + ' of ' + s.id);
    if (!byId[n].neighbors.includes(s.id)) { byId[n].neighbors.push(s.id); asymFixed += 1; }
  }
  s.neighbors = [...new Set(s.neighbors)].sort();
}
for (const s of settlements) if (s.neighbors.length > 6) throw new Error('degree > 6: ' + s.id + ' -> ' + s.neighbors.join(','));
const hub = settlements.filter((s) => s.neighbors.length === 6).map((s) => s.id);
console.log('hubs (degree 6): ' + hub.join(','));

const selfRef = settlements.filter((s) => s.neighbors.includes(s.id));
if (selfRef.length) throw new Error('self neighbor: ' + selfRef.map((s) => s.id).join(','));

let edgeCount = 0;
for (const s of settlements) edgeCount += s.neighbors.length;
if (edgeCount % 2 !== 0) throw new Error('edge count odd: ' + edgeCount);

const factionIds = factions.factions.map((f) => f.id);
for (const year of Object.keys(OWNERSHIP)) {
  for (const [sid, fid] of Object.entries(OWNERSHIP[year])) {
    if (!byId[sid]) throw new Error('scenario ' + year + ' unknown settlement ' + sid);
    if (!factionIds.includes(fid)) throw new Error('scenario ' + year + ' unknown faction ' + fid);
  }
  if (Object.keys(OWNERSHIP[year]).length !== settlements.length) {
    throw new Error('scenario ' + year + ' owns ' + Object.keys(OWNERSHIP[year]).length + ' / ' + settlements.length);
  }
}

// docs/design/10 §10.5: every option must carry its own effect string, so the
// engine never has an option that "does nothing" (A-option must be verifiable).
function parseOptions(text) {
  const parts = (text.includes('／') ? text.split('／') : text.split('；')).map((s) => s.trim()).filter(Boolean);
  return parts.map((t) => {
    const open = t.indexOf('（');
    if (open < 0) return { zh: t, effects: [t] };
    const close = t.lastIndexOf('）');
    const label = t.slice(0, open).trim();
    const eff = t.slice(open + 1, close).trim();
    return { zh: label || t, effects: [eff || t] };
  });
}

const events = EVENT_LINES.map((l) => {
  const [id, year, zh, trigger, options, effects, hist] = l.split('|');
  return {
    id, year: +year, zh, trigger,
    options: parseOptions(options),
    effects: effects.split('；').map((s) => s.trim()).filter(Boolean),
    hist,
  };
});

/* ---------------- rules: the constant table docs/design/14 §14.3 promises ---------------- */

const SEA_ROUTES = [
  // docs/design/03 §3.6：起訖必須是 harbor=1 的節點；cost = 金/百人/季
  { id: 'R1', from: 'SOUTHAMPTON', to: 'CALAIS', zone: 'channel', cost: 1 },
  { id: 'R2', from: 'NORFOLK', to: 'SLUIS', zone: 'north_sea', cost: 1 },
  { id: 'R3', from: 'NEWCASTLE', to: 'BRUGES', zone: 'north_sea', cost: 2 },
  { id: 'R4', from: 'HARFLEUR', to: 'SOUTHAMPTON', zone: 'channel', cost: 2 },
  { id: 'R5', from: 'BRISTOL', to: 'BORDEAUX', zone: 'biscay', cost: 2 },
  { id: 'R6', from: 'SAINTMALO', to: 'LA ROCHELLE', zone: 'biscay', cost: 2 },
  { id: 'R7', from: 'LA ROCHELLE', to: 'BORDEAUX', zone: 'biscay', cost: 1 },
  { id: 'R8', from: 'BAYONNE', to: 'SANTSEBASTIAN', zone: 'biscay', cost: 1 },
];

const UNIT_TYPES = [
  // docs/design/07 §7.3 兵種表（atk/prot/mov/front/disc/range/bow_rate）
  { id: 'militia', zh: '鄉兵', atk: 7, prot: 6, mov: 2, front: 600, disc: 0, range: 0, bow_rate: 0, field: 'medieval', cost: 0.30, upkeep: 0.03, armor: 'leather' },
  { id: 'pike_militia', zh: '市民長矛', atk: 9, prot: 8, mov: 2, front: 700, disc: 2, range: 0, bow_rate: 0, field: 'medieval', cost: 0.38, upkeep: 0.04, armor: 'leather' },
  { id: 'serjeant', zh: '職兵', atk: 9, prot: 9, mov: 2, front: 600, disc: 2, range: 0, bow_rate: 0, field: 'medieval', cost: 0.45, upkeep: 0.05, armor: 'mail' },
  { id: 'hobelar', zh: '輕騎', atk: 9, prot: 8, mov: 4, front: 350, disc: 2, range: 0, bow_rate: 0, field: 'medieval', cost: 0.60, upkeep: 0.07, armor: 'leather' },
  { id: 'longbow', zh: '長弓', atk: 12, prot: 6, mov: 3, front: 500, disc: 5, range: 4, bow_rate: 0.10, armor_div: 25, field: 'english', cost: 0.85, upkeep: 0.09, armor: 'leather' },
  { id: 'crossbow', zh: '弩', atk: 13, prot: 7, mov: 2, front: 500, disc: 3, range: 3, bow_rate: 0.075, armor_div: 32, field: 'genoise', cost: 0.70, upkeep: 0.07, armor: 'leather' },
  { id: 'dismounted_maa', zh: '下馬重騎', atk: 14, prot: 16, mov: 2, front: 600, disc: 8, range: 0, bow_rate: 0, field: 'medieval', cost: 1.30, upkeep: 0.15, armor: 'plate' },
  { id: 'knight', zh: '重騎', atk: 16, prot: 16, mov: 5, front: 300, disc: 8, range: 0, bow_rate: 0, field: 'medieval', cost: 2.40, upkeep: 0.30, armor: 'plate' },
  { id: 'free_company', zh: '傭兵團', atk: 13, prot: 12, mov: 3, front: 500, disc: 6, range: 0, bow_rate: 0, field: 'medieval', cost: 3.00, upkeep: 0.40, armor: 'mail' },
  { id: 'handgunner', zh: '火門槍手', atk: 11, prot: 6, mov: 2, front: 400, disc: 2, range: 2, bow_rate: 0.035, armor_div: 30, field: 'firearm', cost: 0.95, upkeep: 0.10, armor: 'leather' },
  { id: 'bombard', zh: '火砲', atk: 26, prot: 8, mov: 1, front: 150, disc: -5, range: 5, bow_rate: 0, field: 'firearm', cost: 40, upkeep: 3.60, armor: 'none', men_per_gun: 25 },
];

const RULES = {
  note: '公式常數表（docs/design/14 §14.3）：§4 與 §7 的所有係數、兵種表、地形表只存在於此檔；實作不得在程式內寫死。',
  unit_system: { seasons_per_year: 4, ap_per_season: 8, ap_regent: 7, ap_civic_charter: 9, currency: '£', grain_unit: 'man-season' },
  // §5.1 / §11.2：人物資料的邊界值（gen_chars.js 與 speccheck.js 共用這一份，不得各寫一套）
  cast_bounds: {
    birth_min: 1280, birth_max: 1445, death_max: 1490, appear_offset: 15,
    sum_historical: 430, sum_royal: 435, sum_fictional: 320,
    all_ge_80_max: 0, all_ge_75_max: 4, fictional_axis_max: 88,
  },
  // §12.1 / 驗收 A05：肖像像素可區分性（portcheck.js 與 speccheck.js 共用這一份，不得各寫一套）
  portrait: { down: 32, color_thr: 24, x_min_all: 0.08, y_min_same_fac: 0.12, silhouette_min: 2 },
  // §6.7 宗教三值＋§4.11 教會政策（docs/design/06 §6.7；驗收 R01–R04／A13）
  religion: {
    piety_map: { devout: 70, neutral: 50, oppress: 30 }, // 「church × 6」舊寫法作廢，改為三檔映射
    church_rel_init: { france: 75, england: 60, burgundy: 55, scotland: 70, castile: 65, brittany: 60, flanders: 50, navarre: 55 },
    church_rel_gate: 50,          // DIP-MED 提案與 MIL-CRN 加冕的教會關係門檻（R01／R03）
    excommunication_gate: 30,     // church_rel 低於此值時教廷可能發動絕罰
    schism_mediation_mult: 0.5,   // 大分裂期間 DIP-MED 成功率（R02）
    excommunication_quarters: 8,  // 絕罰持續季數（R04）
    excommunication_check_quarters: 4,
  },

  // §5.3：order／church 關係的目標可以是機構 id（不是人物）
  institutions: ['GARTERH', 'GOLDFFLEECE', 'STMICHAEL', 'AVIZORDER'],
  supply: { len_base: 6, len_per_post: 2, len_max: 10, decay: 9, encircled_penalty: 12, floor: 5, cap: 100 },
  econ: {
    coin_factor: 12, grain_factor: 60, market_bonus_per_level: 0.03, banking_bonus: 0.10,
    tax_levels: [6, 10, 14, 18], consent_base: 45, trade_base: 220, trade_per_port: 0.12,
    upkeep_fort_per_level: 8, debt_limit_mult: 0.5, pay_ratio_floor: 0.7, desert_factor: 120,
  },
  levy: { per_pop: 100, cap_pop: 50, order_loss_factor: 6, garrison_cap: 2500 },
  arms: { per_arsenal: 6, per_foundry: 4, per_iron_tag: 8, ship_per_dock: 12 },
  armor_era: { plate_year: 1370, prot_penalty: 2 }, // docs/design/07 §7.3：1370 前 dismounted_maa/knight 屬鎖甲期（prot −2）
  // acceptance A04：deeds 提到具名戰役 → death ≥ 該年（或 notes 標改寫）。來源 docs/research/02 §1
  battle_years: { '克雷西': 1346, '普瓦捷': 1356, '阿金庫爾': 1415, '卡斯蒂永': 1453, '歐賴': 1364,
    '韋納伊': 1424, '帕提': 1429, '福爾米尼': 1450, '斯呂斯': 1340, '拉羅謝爾': 1372, '羅茲貝克': 1382,
    '什魯斯伯里': 1403, '納赫拉': 1367, '奧爾良': 1429, '尼科波里斯': 1396, '哈利頓山': 1333, '內維爾十字': 1346 },
  // acceptance A10：事件 trigger 允許的詞彙（加 factions/settlements/characters id 與 EVENT_VARS）。docs/design/10 §10.5
  event_vocab: ['armed', 'active', 'black_death', 'breton_split', 'joan', 'joan_captured', 'john_captured',
    'orleans_siege', 'sea_control', 'tax', 'trade_income', 'normandy', 'free_company', 'routier', 'foundry', 'arsenal',
    'scenario', 'breton_succession', 'joan_chain', 'invested'],
  siege: {
    era_mod: [12, 22, 36], era_split_years: [1380, 1436],
    siege_power_gun_base: 6, mine_dur_damage: 25, mine_prep_turns: 2,
    siege_grain_mult: 1.5, siege_sick: { season: 'autumn', min_turns: 2, loss: 0.05 },
    surrender_offer: 25, assault_front_mult: 0.5,
  },
  morale: {
    rout_base: 26, rout_loyalty_divisor: 10, recovery_untouched: 4, recovery_besieged: 1,
    breach_shock: 8, breach_floor: 10, relief_field: 6, relief_besieged: 12,
    commander_loss: 12, army_wide_commander_loss: 6, overrun_stretch: 8, late_game_turn: 8,
  },
  battle: {
    cas_cap_melee: 0.45, cas_cap_shoot: 0.20, morale_mod_min: 0.70, morale_mod_span: 0.60,
    command_bonus_max: 0.25, elevation_step: 0.15, elevation_up_cap: 1.45,
    elevation_down_step: 0.90, elevation_down_floor: 0.75,
    shooting_move_penalty: 0.25, flanking_morale: 4, flanking_cap: 12, encircled_morale: 6,
    rout_move_bonus: 1, pileup_morale: 5, pileup_cas: 0.03, max_rounds_field: 12, max_rounds_siege: 20,
  },
  front_terrain: { open: 1.0, wood: 0.5, bocage: 0.5, breach: 0.5, ford: 0.5, bridge: 0.25, wall: 0.5 },
  counters: {
    mounted_vs_moving_shooters: 1.8, mounted_vs_pike: 0.65, mounted_vs_dismounted: 0.75,
    mounted_vs_marsh: 0.5, bows_vs_unarmored: 1.25, crossbow_vs_armored: 1.15,
    maa_vs_militia: 1.3, flank_or_rear: 1.25, bombard_vs_dense: 1.2,
    pike_vs_cavalry: 1.5, freecompany_vs_militia: 1.2,
  },
  weather: {
    clear: {}, rain: { longbow: 0.5, crossbow: 0.75, handgunner: 0.6 },
    mud: { cav_mov_minus: 1, charge_mult: 0.4, rout_extra: 0.05 },
    fog: { shoot: 0.7, first_round_actionable: 0.65 },
    snow: { mov_minus: 1, supply_minus: 10, siege_timer_halt: true },
    night: { first_round_actionable: 0.6 },
  },
  sea: {
    control_base: 0.5, control_delta: 0.5, control_min_n: 4, blockade_threshold: 0.35, blockade_factor: 120,
    transport_loss: 0.30, capture_chance: 0.15,
    zones: Object.fromEntries([
      { id: 'channel', ports: ['SOUTHAMPTON', 'CALAIS', 'BOULOGNE', 'SLUIS', 'HARFLEUR'] }, // GUIINES 是內陸城堡（harbor=0），不列為港口
      { id: 'north_sea', ports: ['NORFOLK', 'NEWCASTLE', 'BRUGES'] },
      { id: 'biscay', ports: ['PLYMOUTH', 'BRISTOL', 'BORDEAUX', 'BAYONNE', 'LA ROCHELLE', 'SAINTMALO', 'BREST', 'SANTSEBASTIAN'] },
    ].map((z) => [z.id, z])), // 物件式：rules.json 的 sea.zones[zone] 直接可查（docs/design/03 §3.6）
    routes: SEA_ROUTES,
  },
  unit_types: UNIT_TYPES,
};

/* §6.7 教廷：兩個座位與初始教廷忠誠（docs/design/06 §6.7；驗收 A13／R01–R04）。
 * papal_loyalty 值域 −100～+100；大分裂（1378–1417）期間兩個座位並存，
 * 1417 康士坦斯大公會議之後只剩 rome，亞維儂只是教廷領地（AVIGNON，owner=papal）。 */
const CURIA = {
  note: '教廷座位與初始偏好（docs/design/06 §6.7）。seat_of_scenario = 各劇本開局的教廷座位；1415／1429 已在 rome。',
  seats: ['avignon', 'rome'],
  seat_of_scenario: { 1337: 'avignon', 1415: 'rome', 1429: 'rome' },
  schism_years: [1378, 1417],
  papal_loyalty_init: {
    avignon: { france: 40, castile: 20, scotland: 30, navarre: 10, papal: 60, burgundy: -10, england: -20 },
    rome: { england: 25, navarre: 15, papal_roma: 60, burgundy: 10, castile: -5, france: -10, scotland: -25 },
  },
};

write('rules.json', RULES);
write('factions.json', Object.assign({}, factions, { curia: CURIA }));
// Berwick 為英蘇邊境爭奪點：region 歸 scotland，令 §2.8.5 蘇格蘭勝利條件（含收復 Berwick）可由狀態直算
{ const _bw = settlements.find((s) => s.id === 'BERWICK'); if (_bw) _bw.region = 'scotland'; }
write('settlements.json', { note: '《百合與雄獅》據點表（' + settlements.length + ' 個節點）。座標為工作值：只要求相對位置正確。座標來源：自身知識（中）；重要港口/戰場另見 docs/research/02。dur 由 60+8*fort 生成。neighbors 已由工具對稱化。', settlements });
write('scenarios.json', { note: '三本劇本的領地歸屬與旗標（docs/design/10）。ownership 為完整地圖：91 節點全部列出，§10 的據點數以此檔為準。campaign_targets=戰役爭奪區（docs/design/09 §9.1 Value(s) 引用）。armies/garrisons 由引擎依 scenario 生成。', scenarios: SCENARIOS.map((sc) => Object.assign({}, sc, { ownership: OWNERSHIP[sc.year] })) });
write('events.json', { note: '事件清單（docs/design/10.4）。trigger/options/effects 為規格摘述，引擎於 WP11 實作。', events });

const groups = {};
for (const s of settlements) { const k = s.kind; groups[k] = (groups[k] || 0) + 1; }
console.log('settlements: ' + settlements.length + ', undirected edges: ' + (edgeCount / 2) +
  ', asymmetric fixed: ' + asymFixed + ', kinds: ' + JSON.stringify(groups));
for (const year of Object.keys(OWNERSHIP)) {
  const c = {};
  for (const f of Object.values(OWNERSHIP[year])) c[f] = (c[f] || 0) + 1;
  console.log(year + ': ' + JSON.stringify(c));
}
console.log('events: ' + events.length + ' (' + events.filter((e) => e.hist.includes('分歧')).length + ' with branches)');
