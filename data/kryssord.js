// The crosswords in Kryssord (js/modes/kryssord.js), with clues mixed from every mode, made with
// tools/make-kryssord.mjs and read through by hand.
// One row per crossword, in the order everyone gets them.
//   id     stored with your progress, so it must never change. New crosswords go at the end.
//   w, h   the grid's width and height in cells
//   words  {x, y, d, a, c}: where the word starts (cell x, y from the top left, 0-based), its
//          direction (d: 'a' across, 'd' down), the answer (a, in capitals; the same in bokmål and
//          nynorsk, so names are best) and the clue (c, with L() where bokmål and nynorsk differ).
//          The numbers are worked out by the code, row by row. Check a new crossword with
//          node tools/check-kryssord.mjs.
const KRYSSORD=[
  {id:'k01',w:10,h:10,words:[
    {x:0,y:0,d:'d',a:'KNUT',c:L('Christian Strands rolle i Hotel Cæsar (fornavn)','Rolla til Christian Strand i Hotel Cæsar (førenamn)')},
    {x:4,y:0,d:'d',a:'SAVA',c:'Elva gjennom Zagreb'},
    {x:7,y:0,d:'a',a:'HAN',c:'Elva gjennom Seoul'},
    {x:8,y:0,d:'d',a:'ALNA',c:'Oslo-bydel med Furuset og Lindeberg'},
    {x:0,y:1,d:'a',a:'NECKAR',c:'Elva gjennom Stuttgart'},
    {x:2,y:1,d:'d',a:'CLAES',c:L('Spilte Eva Rosenkrantz i Hotel Cæsar (etternavn)','Spelte Eva Rosenkrantz i Hotel Cæsar (etternamn)')},
    {x:6,y:2,d:'d',a:'TOVE',c:L('Kimberly Larsens rolle i Hotel Cæsar (fornavn)','Rolla til Kimberly Larsen i Hotel Cæsar (førenamn)')},
    {x:2,y:3,d:'a',a:'AMAZONAS',c:'Elva gjennom Iquitos'},
    {x:9,y:3,d:'d',a:'SMESTAD',c:'T-banestasjon mellom Makrellbekken og Borgen'},
    {x:0,y:5,d:'a',a:'BASSETERRE',c:L('Hovedstaden i Saint Kitts og Nevis','Hovudstaden i Saint Kitts og Nevis')},
    {x:1,y:5,d:'d',a:'AVLØS',c:'T-banestasjon mellom Gjettum og Haslum'},
    {x:3,y:5,d:'d',a:'SUVA',c:L('Hovedstaden i Fiji','Hovudstaden i Fiji')},
    {x:5,y:5,d:'d',a:'TUNIS',c:L('Hovedstaden i Tunisia','Hovudstaden i Tunisia')},
    {x:7,y:5,d:'d',a:'RØA',c:'T-banestasjon mellom Ekraveien og Hovseter'},
    {x:0,y:7,d:'a',a:'SLOVENIA',c:L('Landet med hovedstaden Ljubljana','Landet med hovudstaden Ljubljana')},
    {x:4,y:9,d:'a',a:'ASTRID',c:L('Sossen Krohgs rolle i Hotel Cæsar (fornavn)','Rolla til Sossen Krohg i Hotel Cæsar (førenamn)')},
  ]},
  {id:'k02',w:10,h:10,words:[
    {x:0,y:0,d:'a',a:'MONTEBELLO',c:'T-banestasjon mellom Ullernåsen og Smestad'},
    {x:5,y:0,d:'d',a:'BEA',c:L('Lone Kleins rolle i Hotel Cæsar (fornavn)','Rolla til Lone Klein i Hotel Cæsar (førenamn)')},
    {x:7,y:0,d:'d',a:'LØREN',c:'T-banestasjon mellom Økern og Sinsen'},
    {x:0,y:2,d:'d',a:'TSJEKKIA',c:L('Landet med hovedstaden Praha','Landet med hovudstaden Praha')},
    {x:2,y:2,d:'d',a:'MOSAMBIK',c:L('Landet med hovedstaden Maputo','Landet med hovudstaden Maputo')},
    {x:5,y:2,d:'a',a:'AARE',c:'Elva gjennom Bern'},
    {x:0,y:3,d:'a',a:'STORM',c:L('Kim-Daniel Sannes\' rolle i Hotel Cæsar (fornavn)','Rolla til Kim-Daniel Sannes i Hotel Cæsar (førenamn)')},
    {x:4,y:3,d:'d',a:'MOSEL',c:'Elva gjennom Metz'},
    {x:4,y:4,d:'a',a:'OMAN',c:L('Landet med hovedstaden Muskat','Landet med hovudstaden Muskat')},
    {x:6,y:4,d:'d',a:'ALBERT',c:L('Sondre Krogtoft Larsens rolle i Hotel Cæsar (fornavn)','Rolla til Sondre Krogtoft Larsen i Hotel Cæsar (førenamn)')},
    {x:0,y:5,d:'a',a:'EVA',c:L('Rudy Claes\' rolle i Hotel Cæsar (fornavn)','Rolla til Rudy Claes i Hotel Cæsar (førenamn)')},
    {x:4,y:6,d:'a',a:'ELBEN',c:'Elva gjennom Dresden'},
    {x:8,y:6,d:'d',a:'NÆSS',c:L('Fiskeri- og havminister (etternavn)','Fiskeri- og havminister (etternamn)')},
    {x:0,y:7,d:'a',a:'KABUL',c:L('Hovedstaden i Afghanistan','Hovudstaden i Afghanistan')},
    {x:6,y:8,d:'a',a:'RIS',c:'T-banestasjon mellom Slemdal og Gaustad'},
    {x:0,y:9,d:'a',a:'AUKRUST',c:L('Utviklingsminister (etternavn)','Utviklingsminister (etternamn)')},
  ]},
  {id:'k03',w:10,h:10,words:[
    {x:5,y:0,d:'d',a:'LUANDA',c:L('Hovedstaden i Angola','Hovudstaden i Angola')},
    {x:7,y:0,d:'d',a:'JUNI',c:L('Anette Hoffs rolle i Hotel Cæsar (fornavn)','Rolla til Anette Hoff i Hotel Cæsar (førenamn)')},
    {x:9,y:0,d:'d',a:'RYEN',c:'T-banestasjon mellom Manglerud og Brattlikollen'},
    {x:0,y:1,d:'d',a:'KEIINO',c:L('Sang for Norge i Eurovision i 2019 med «Spirit in the Sky»','Song for Noreg i Eurovision i 2019 med «Spirit in the Sky»')},
    {x:3,y:1,d:'a',a:'URUGUAY',c:L('Landet med hovedstaden Montevideo','Landet med hovudstaden Montevideo')},
    {x:3,y:1,d:'d',a:'USA',c:L('Landet med hovedstaden Washington, D.C.','Landet med hovudstaden Washington, D.C.')},
    {x:3,y:3,d:'a',a:'ARNFINN',c:L('Nils Vogts rolle i Hotel Cæsar (fornavn)','Rolla til Nils Vogt i Hotel Cæsar (førenamn)')},
    {x:8,y:3,d:'d',a:'NIAMEY',c:L('Hovedstaden i Niger','Hovudstaden i Niger')},
    {x:2,y:4,d:'d',a:'JAR',c:'T-banestasjon mellom Ringstabekk og Bjørnsletta'},
    {x:4,y:5,d:'a',a:'RAGNAR',c:L('Nicolay Lange-Nielsens rolle i Hotel Cæsar (fornavn)','Rolla til Nicolay Lange-Nielsen i Hotel Cæsar (førenamn)')},
    {x:6,y:5,d:'d',a:'GÅTE',c:L('Sang for Norge i Eurovision i 2024 med «Ulveham»','Song for Noreg i Eurovision i 2024 med «Ulveham»')},
    {x:0,y:6,d:'a',a:'OTRA',c:'Elva gjennom Kristiansand'},
    {x:1,y:6,d:'d',a:'TIX',c:L('Sang for Norge i Eurovision i 2021 med «Fallen Angel»','Song for Noreg i Eurovision i 2021 med «Fallen Angel»')},
    {x:3,y:6,d:'d',a:'ARNE',c:L('Ingar Helge Gimles rolle i Hotel Cæsar (fornavn)','Rolla til Ingar Helge Gimle i Hotel Cæsar (førenamn)')},
    {x:3,y:7,d:'a',a:'RØDTVET',c:'T-banestasjon mellom Kalbakken og Veitvet'},
    {x:2,y:9,d:'a',a:'BERG',c:'T-banestasjon mellom Tåsen og Ullevål stadion'},
  ]},
];
