// ---------- NATO-alfabetet (Kvisstreneren mini) ----------
// Two question types: a letter → its word, and a word → its letter. Every letter comes up before any
// repeats, ten to a round.
const NA_DECK=10;
let naMode='letter', naQueue=[];
function naNewDeck(){
  if(naQueue.length<NA_DECK) naQueue=naQueue.concat(shuffle(NATO.map((_,i)=>i).filter(i=>!naQueue.includes(i))));
  return naQueue.splice(0,NA_DECK).map(i=>({i,dir:naMode}));
}
const naFact=e=>[`${e.c} = ${e.w}.`,e.f].filter(Boolean).join(' ');
// dir 'letter': the letter is shown and the answer is the word. dir 'word': the other way round.
function naQuestion(q){
  const e=NATO[q.i], others=shuffle(NATO.filter(x=>x!==e)).slice(0,5);
  const letter=q.dir==='letter';
  return {q:letter?L('Hva heter bokstaven i NATO-alfabetet?','Kva heiter bokstaven i NATO-alfabetet?'):L('Hvilken bokstav er det?','Kva bokstav er det?'),
    cls:'cprompt'+(letter?' naletter':''),
    prompt:()=>letter?`<small>${L('Bokstav','Bokstav')}</small><strong>${e.c}</strong>`:`<small>NATO</small><strong>${e.w}</strong>`,
    opts:shuffle([{label:letter?e.w:e.c,ok:true},...others.map(x=>({label:letter?x.w:x.c,info:`${x.c} = ${x.w}.`}))]),
    fact:naFact(e),
    miss:`<div><strong>${e.c}</strong><small>${e.w}</small></div>`};
}
const naQuiz=makeQuiz('naQuiz',{ask:naQuestion, newDeck:naNewDeck});

function naRenderStudy(){
  $('naStudyList').innerHTML=`<ul class="clist alist">${NATO.map(e=>`<li tabindex="0"><strong>${e.c}</strong><span class="act ans">${e.w}</span></li>`).join('')}</ul>`;
}
hideAnswers('naToggle','naStudyList',L(['Skjul ordene','Vis ordene'],['Skjul orda','Vis orda']));
tabs('naTabQuiz','naTabStudy','naQuiz','naStudy',q=>{ naQuiz.stop(); $('naSets').hidden=!q; });
const NA_SUBS={letter:L('Finn ordet','Finn ordet'),word:L('Finn bokstaven','Finn bokstaven')};
const naMarkMode=radios({letter:'naSetLetter',word:'naSetWord'},m=>naUse(m));
function naUse(m){ naMode=m; naMarkMode(m); $('naSub').textContent=NA_SUBS[m]; naQuiz.start(naNewDeck()); }
function naOpen(){ if(!naQuiz.started()){ naRenderStudy(); naUse('letter'); } }
addMode('nato',naOpen);
