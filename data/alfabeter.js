// Two alphabets for Kvisstreneren mini.
//
// NATO: the NATO phonetic alphabet (ICAO's spelling: Alfa and Juliett, not Alpha and Juliet).
// c = the letter, w = the word, f = an optional line shown after the answer.
const NATO=[
 {c:'A',w:'Alfa',f:L('Skrives med f, ikke ph, så alle språk uttaler det likt.','Blir skriven med f, ikkje ph, så alle språk uttaler det likt.')},
 {c:'B',w:'Bravo'},{c:'C',w:'Charlie'},{c:'D',w:'Delta'},{c:'E',w:'Echo'},{c:'F',w:'Foxtrot'},
 {c:'G',w:'Golf'},{c:'H',w:'Hotel'},{c:'I',w:'India'},
 {c:'J',w:'Juliett',f:L('Med to t-er, så fransktalende ikke tar den siste t-en for stum.','Med to t-ar, så fransktalande ikkje tek den siste t-en for stum.')},
 {c:'K',w:'Kilo'},{c:'L',w:'Lima'},{c:'M',w:'Mike'},{c:'N',w:'November'},{c:'O',w:'Oscar'},
 {c:'P',w:'Papa'},{c:'Q',w:'Quebec'},{c:'R',w:'Romeo'},{c:'S',w:'Sierra'},{c:'T',w:'Tango'},
 {c:'U',w:'Uniform'},{c:'V',w:'Victor'},{c:'W',w:'Whiskey'},{c:'X',w:'X-ray'},{c:'Y',w:'Yankee'},{c:'Z',w:'Zulu'},
];

// GRESK: the 24 letters of the Greek alphabet, with the names no.wikipedia uses (Det greske alfabetet).
// u = capital, l = small letter, n = the name, t = the classical transcription, f = an optional line.
const GRESK=[
 {u:'Α',l:'α',n:'alfa',t:'a'},
 {u:'Β',l:'β',n:'beta',t:'b'},
 {u:'Γ',l:'γ',n:'gamma',t:'g',f:L('Gammastråling er oppkalt etter den.','Gammastråling er kalla opp etter han.')},
 {u:'Δ',l:'δ',n:'delta',t:'d',f:L('Store delta har gitt navn til elvedeltaet, og står for endring i matematikk.','Store delta har gitt namn til elvedeltaet, og står for endring i matematikk.')},
 {u:'Ε',l:'ε',n:'epsilon',t:'e'},
 {u:'Ζ',l:'ζ',n:'zeta',t:'z'},
 {u:'Η',l:'η',n:'eta',t:'ē',f:L('Store eta ser ut som en H, men er en lang e.','Store eta ser ut som ein H, men er ein lang e.')},
 {u:'Θ',l:'θ',n:'theta',t:'th'},
 {u:'Ι',l:'ι',n:'iota',t:'i'},
 {u:'Κ',l:'κ',n:'kappa',t:'k'},
 {u:'Λ',l:'λ',n:'lambda',t:'l',f:L('Lille lambda er tegnet for bølgelengde.','Vesle lambda er teiknet for bølgjelengd.')},
 {u:'Μ',l:'μ',n:'my',t:'m',f:L('Lille my står for mikro, en milliondel: μm er mikrometer.','Vesle my står for mikro, ein milliondel: μm er mikrometer.')},
 {u:'Ν',l:'ν',n:'ny',t:'n',f:L('Lille ny ser ut som en v, men er en n.','Vesle ny ser ut som ein v, men er ein n.')},
 {u:'Ξ',l:'ξ',n:'ksi',t:'ks'},
 {u:'Ο',l:'ο',n:'omikron',t:'o',f:L('«Lille o», mot omega, «store o». Covid-varianten fra 2021 fikk navnet.','«Vesle o», mot omega, «store o». Covid-varianten frå 2021 fekk namnet.')},
 {u:'Π',l:'π',n:'pi',t:'p',f:L('Lille pi er forholdet mellom omkretsen og diameteren i en sirkel, omtrent 3,14.','Vesle pi er forholdet mellom omkrinsen og diameteren i ein sirkel, omtrent 3,14.')},
 {u:'Ρ',l:'ρ',n:'rho',t:'r',f:L('Store rho ser ut som en P, men er en r.','Store rho ser ut som ein P, men er ein r.')},
 {u:'Σ',l:'σ, ς',n:'sigma',t:'s',f:L('Lille sigma skrives ς på slutten av et ord. Store sigma er summetegnet.','Vesle sigma blir skriven ς på slutten av eit ord. Store sigma er summeteiknet.')},
 {u:'Τ',l:'τ',n:'tau',t:'t'},
 {u:'Υ',l:'υ',n:'ypsilon',t:'y'},
 {u:'Φ',l:'φ',n:'phi',t:'f'},
 {u:'Χ',l:'χ',n:'khi',t:'kh',f:L('Store khi ser ut som en X, men uttales kh.','Store khi ser ut som ein X, men blir uttalt kh.')},
 {u:'Ψ',l:'ψ',n:'psi',t:'ps'},
 {u:'Ω',l:'ω',n:'omega',t:'ō',f:L('Den siste bokstaven, «store o». Store omega er tegnet for ohm.','Den siste bokstaven, «store o». Store omega er teiknet for ohm.')},
];
