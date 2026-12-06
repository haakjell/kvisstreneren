// ---------- Romertall (Kvisstreneren mini) ----------
// Two question types: a roman numeral → the number, and a number → the roman numeral. The numbers are
// drawn, not stored, from the range in the chips: small numbers, years or anything from 1 to 3999.
// The wrong options differ from the answer in one digit, by the mistakes people make (IV and VI,
// IX and XI), so they look as plausible as the answer.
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
// One digit changed to one people mix it up with
const RO_LIKE={0:[1,5],1:[2,0],2:[1,3],3:[2,4],4:[6,5,3],5:[4,6],6:[4,7],7:[6,8],8:[7,9],9:[4,8,1]};
function roWrong(n,lo,hi){
  const digits=String(n).split('').map(Number), set=new Set();
  digits.forEach((d,k)=>RO_LIKE[d].forEach(x=>{
    const m=+digits.map((y,j)=>j===k?x:y).join(''); if(m>=Math.max(1,lo)&&m<=hi&&m!==n) set.add(m);
  }));
  let out=shuffle([...set]).slice(0,5);
  for(let t=0;out.length<5&&t<200;t++){ const m=roRand(Math.max(1,n-20),n+20); if(m!==n&&m>=1&&m<=3999&&!out.includes(m)) out.push(m); }
  return out;
}
function roNewDeck(){
  const {lo,hi}=RO_RANGES[roRange], seen=new Set(), deck=[];
  while(deck.length<RO_DECK){ const n=roRand(lo,hi); if(!seen.has(n)){ seen.add(n); deck.push({n,dir:roMode}); } }
  return deck;
}
// dir 'roman': the numeral is shown and the answer is the number. dir 'number': the other way round.
function roQuestion(q){
  const {lo,hi}=RO_RANGES[roRange], n=q.n, r=roRoman(n), roman=q.dir==='roman';
  const lab=m=>roman?String(m):roRoman(m);
  return {q:roman?L('Hvilket tall er det?','Kva tal er det?'):L('Hvordan skrives det med romertall?','Korleis blir det skrive med romartal?'),
    cls:'cprompt roprompt',
    prompt:()=>roman?`<small>${L('Romertall','Romartal')}</small><strong>${r}</strong>`:`<small>${L('Tall','Tal')}</small><strong>${n}</strong>`,
    opts:shuffle([{label:lab(n),ok:true},...roWrong(n,lo,hi).map(m=>({label:lab(m),info:`${roRoman(m)} = ${m}.`}))]),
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
