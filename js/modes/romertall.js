// ---------- Romertall (Kvisstreneren mini) ----------
// Two question types: a roman numeral → the number, and a number → the roman numeral. The numbers are
// drawn, not stored, from the range in the chips: small numbers, years or anything from 1 to 3999.
// The answer is typed, not picked: a numeral counts in small letters too, but only written the usual way.
const RO_DECK=10;
const RO_RANGES={small:{n:L('1–100','1–100'),lo:1,hi:100},years:{n:L('Årstall','Årstal'),lo:1000,hi:2030},all:{n:L('Alle','Alle'),lo:1,hi:3999}};
let roMode='roman', roRange='years';
{ const r=store.get('romertallRange'); if(RO_RANGES[r]) roRange=r; }

const RO_SYMS=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
const roRoman=n=>RO_SYMS.reduce((s,[v,r])=>{ while(n>=v){ s+=r; n-=v; } return s; },'');
// MCMXCIV = M (1000) + CM (900) + XC (90) + IV (4)
function roParts(n){
  const parts=[];
  for(const [v] of RO_SYMS.filter(([v])=>[1000,100,10,1].includes(v))){
    const d=Math.floor(n/v)%10*v; if(d) parts.push(`${roRoman(d)} (${d})`);
    if(v===1000) n%=1000;
  }
  return parts.join(' + ');
}
const roRand=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1));
// A typed numeral, if it is written the usual way (IIII and VX are not), else 0
function roParse(s){
  s=s.toUpperCase().replace(/\s+/g,''); if(!/^[IVXLCDM]+$/.test(s)) return 0;
  const val={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
  const n=[...s].reduce((t,c,i)=>t+(val[c]<(val[s[i+1]]||0)?-val[c]:val[c]),0);
  return n>0&&n<4000&&roRoman(n)===s?n:0;
}
const roNum=s=>/^\d+$/.test(s.replace(/[\s.]/g,''))?+s.replace(/[\s.]/g,''):0;
function roNewDeck(){
  const {lo,hi}=RO_RANGES[roRange], seen=new Set(), deck=[];
  while(deck.length<RO_DECK){ const n=roRand(lo,hi); if(!seen.has(n)){ seen.add(n); deck.push({n,dir:roMode}); } }
  return deck;
}
// dir 'roman': the numeral is shown and the number is typed. dir 'number': the other way round.
function roQuestion(q){
  const n=q.n, r=roRoman(n), roman=q.dir==='roman';
  return {q:roman?L('Hvilket tall er det?','Kva tal er det?'):L('Hvordan skrives det med romertall?','Korleis blir det skrive med romartal?'),
    cls:'cprompt roprompt',
    prompt:()=>roman?`<small>${L('Romertall','Romartal')}</small><strong>${r}</strong>`:`<small>${L('Tall','Tal')}</small><strong>${n}</strong>`,
    input:roman
      ?{mode:'numeric', hint:L('Skriv tallet','Skriv talet'), check:v=>roNum(v)===n,
        info:v=>{ const m=roNum(v); return m>0&&m<4000?`${roRoman(m)} = ${m}.`:''; }}
      :{hint:L('Skriv romertallet','Skriv romartalet'), check:v=>roParse(v)===n,
        info:v=>{ const m=roParse(v); return m?`${roRoman(m)} = ${m}.`:/^[IVXLCDM\s]+$/i.test(v)?L(`${v.toUpperCase()} er ikke vanlig skrivemåte.`,`${v.toUpperCase()} er ikkje vanleg skrivemåte.`):''; }},
    answer:roman?String(n):r,
    fact:`${r} = ${roParts(n)} = ${n}.`,
    miss:`<div><strong>${r}</strong><small>${n}</small></div>`};
}
const roQuiz=makeQuiz('roQuiz',{ask:roQuestion, newDeck:roNewDeck});

// Study: the seven signs, the six pairs that subtract, and a few years
function roRenderStudy(){
  const li=(a,b)=>`<li tabindex="0"><strong>${a}</strong><span class="act ans">${b}</span></li>`;
  $('roStudyList').innerHTML=
    `<h2 class="chead">${L('Tegnene','Teikna')}</h2><ul class="clist alist">${[[1,'I'],[5,'V'],[10,'X'],[50,'L'],[100,'C'],[500,'D'],[1000,'M']].map(([v,r])=>li(r,v)).join('')}</ul>`+
    `<h2 class="chead">${L('Et mindre tegn foran et større trekkes fra','Eit mindre teikn framfor eit større blir trekt frå')}</h2><ul class="clist alist">${[4,9,40,90,400,900].map(v=>li(roRoman(v),v)).join('')}</ul>`+
    `<p class="note">${L('Samme tegn står høyst tre ganger på rad: III er 3, men 4 er IV. Tallet leses fra venstre, tusener, hundrer, tiere og enere for seg.','Same teikn står høgst tre gonger på rad: III er 3, men 4 er IV. Talet blir lese frå venstre, tusen, hundre, tiarar og einarar kvar for seg.')}</p>`+
    `<h2 class="chead">${L('Noen årstall','Nokre årstal')}</h2><ul class="clist alist">${[1066,1814,1905,1945,1994,2026].map(v=>li(roRoman(v),v)).join('')}</ul>`;
}
hideAnswers('roToggle','roStudyList',L(['Skjul tallene','Vis tallene'],['Skjul tala','Vis tala']));
tabs('roTabQuiz','roTabStudy','roQuiz','roStudy',q=>{ roQuiz.stop(); $('roSets').hidden=$('roRangesBox').hidden=!q; });
const RO_SUBS={roman:L('Finn tallet','Finn talet'),number:L('Skriv det med romertall','Skriv det med romartal')};
const roMarkMode=radios({roman:'roSetRoman',number:'roSetNumber'},m=>roUse(m));
function roUse(m){ roMode=m; roMarkMode(m); $('roSub').textContent=`${RO_SUBS[m]} · ${RO_RANGES[roRange].n}`; roQuiz.start(roNewDeck()); }
function roRenderRanges(){
  $('roRanges').innerHTML=Object.keys(RO_RANGES).map(k=>`<button type="button" data-range="${k}" aria-pressed="${k===roRange}">${RO_RANGES[k].n}</button>`).join('');
}
$('roRanges').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.dataset.range===roRange) return;
  roRange=b.dataset.range; store.set('romertallRange',roRange==='years'?null:roRange);
  roRenderRanges(); roUse(roMode);
});
function roOpen(){ if(!roQuiz.started()){ roRenderRanges(); roRenderStudy(); roUse('roman'); } }
addMode('romertall',roOpen);
