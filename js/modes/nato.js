// ---------- NATO-alfabetet (Kvisstreneren mini) ----------
// One question type: a letter → its word, among made-up words on the same letter (NATO[].x), so the
// first letter gives nothing away. Every letter comes up before any repeats, ten to a round.
const NA_DECK=10;
let naQueue=[];
function naNewDeck(){
  if(naQueue.length<NA_DECK) naQueue=naQueue.concat(shuffle(NATO.map((_,i)=>i).filter(i=>!naQueue.includes(i))));
  return naQueue.splice(0,NA_DECK).map(i=>({i}));
}
const naFact=e=>[`${e.c} = ${e.w}.`,e.f].filter(Boolean).join(' ');
function naInfo(c,w){
  if(NATO_MISSPELT[w]) return L(`I NATO-alfabetet skrives det ${NATO_MISSPELT[w]}.`,`I NATO-alfabetet blir det skrive ${NATO_MISSPELT[w]}.`);
  if(NATO_OLD.includes(w)) return L(`${w} var ${c} i det britisk-amerikanske alfabetet før NATO-alfabetet kom i 1956.`,`${w} var ${c} i det britisk-amerikanske alfabetet før NATO-alfabetet kom i 1956.`);
  return '';
}
function naQuestion(q){
  const e=NATO[q.i];
  return {q:L('Hva heter bokstaven i NATO-alfabetet?','Kva heiter bokstaven i NATO-alfabetet?'),
    cls:'cprompt naletter',
    prompt:()=>`<small>${L('Bokstav','Bokstav')}</small><strong>${e.c}</strong>`,
    opts:shuffle([{label:e.w,ok:true},...shuffle(e.x).map(w=>({label:w,info:naInfo(e.c,w)}))]),
    fact:naFact(e),
    miss:`<div><strong>${e.c}</strong><small>${e.w}</small></div>`};
}
const naQuiz=makeQuiz('naQuiz',{ask:naQuestion, newDeck:naNewDeck});

function naRenderStudy(){
  $('naStudyList').innerHTML=`<ul class="clist alist">${NATO.map(e=>`<li tabindex="0"><strong>${e.c}</strong><span class="act ans">${e.w}</span></li>`).join('')}</ul>`;
}
hideAnswers('naToggle','naStudyList',L(['Skjul ordene','Vis ordene'],['Skjul orda','Vis orda']));
tabs('naTabQuiz','naTabStudy','naQuiz','naStudy',()=>naQuiz.stop());
function naOpen(){ if(!naQuiz.started()){ naRenderStudy(); naQuiz.start(naNewDeck()); } }
addMode('nato',naOpen);
