// ---------- Det greske alfabetet (Kvisstreneren mini) ----------
// Two question types: a letter → its name, and a name → its letter. The letters are shown as capital
// and small letter together. Every letter comes up before any repeats, ten to a round.
const GK_DECK=10;
let gkMode='letter', gkQueue=[];
function gkNewDeck(){
  if(gkQueue.length<GK_DECK) gkQueue=gkQueue.concat(shuffle(GRESK.map((_,i)=>i).filter(i=>!gkQueue.includes(i))));
  return gkQueue.splice(0,GK_DECK).map(i=>({i,dir:gkMode}));
}
const gkGlyph=e=>`${e.u} ${e.l}`;
const gkFact=e=>[L(`${gkGlyph(e)} er ${e.n}, og tilsvarer ${e.t}.`,`${gkGlyph(e)} er ${e.n}, og svarar til ${e.t}.`),e.f].filter(Boolean).join(' ');
// dir 'letter': the letter is shown and the answer is the name. dir 'name': the other way round.
function gkQuestion(q){
  const e=GRESK[q.i], others=shuffle(GRESK.filter(x=>x!==e)).slice(0,5);
  const letter=q.dir==='letter';
  return {q:letter?L('Hva heter bokstaven?','Kva heiter bokstaven?'):L('Hvilken bokstav er det?','Kva bokstav er det?'),
    cls:'cprompt'+(letter?' gkletter':''),
    prompt:()=>letter?`<small>${L('Gresk bokstav','Gresk bokstav')}</small><strong>${gkGlyph(e)}</strong>`:`<small>${L('Gresk bokstav','Gresk bokstav')}</small><strong>${e.n}</strong>`,
    opts:shuffle([{label:letter?e.n:gkGlyph(e),ok:true},...others.map(x=>({label:letter?x.n:gkGlyph(x),info:`${gkGlyph(x)} = ${x.n}.`}))]),
    answer:letter?e.n:gkGlyph(e), fact:gkFact(e),
    miss:`<div><strong>${gkGlyph(e)}</strong><small>${e.n}</small></div>`};
}
const gkQuiz=makeQuiz('gkQuiz',{ask:gkQuestion, newDeck:gkNewDeck});

function gkRenderStudy(){
  $('gkStudyList').innerHTML=`<ul class="clist alist">${GRESK.map(e=>`<li tabindex="0"><strong>${gkGlyph(e)}</strong><span class="act ans">${e.n}</span><small class="ans">${e.t}</small></li>`).join('')}</ul>`;
}
hideAnswers('gkToggle','gkStudyList',L(['Skjul navnene','Vis navnene'],['Skjul namna','Vis namna']));
tabs('gkTabQuiz','gkTabStudy','gkQuiz','gkStudy',q=>{ gkQuiz.stop(); $('gkSets').hidden=!q; });
const GK_SUBS={letter:L('Finn navnet','Finn namnet'),name:L('Finn bokstaven','Finn bokstaven')};
const gkMarkMode=radios({letter:'gkSetLetter',name:'gkSetName'},m=>gkUse(m));
function gkUse(m){ gkMode=m; gkMarkMode(m); $('greskApp').dataset.dir=m; $('gkSub').textContent=GK_SUBS[m]; gkQuiz.start(gkNewDeck()); }
function gkOpen(){ if(!gkQuiz.started()){ gkRenderStudy(); gkUse('letter'); } }
addMode('gresk',gkOpen);
