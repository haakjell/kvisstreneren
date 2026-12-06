// ---------- Partilederne (Kvisstreneren mini) ----------
// Who leads each party on Stortinget: the party is shown, pick the leader; the portrait shows up after
// the answer, as in Regjeringen's «Post → statsråd». A round is all the parties.
const plSrc=e=>WM(e.f)+'?width=320';
const plPic=(e,cls,alt='')=>`<img class="${cls}" src="${plSrc(e)}" alt="${alt}">`;
const plNewDeck=()=>shuffle(PARTILEDERE.map((_,i)=>i));
function plPromptHTML(e,answered){
  return (answered?plPic(e,'cpic',e.n):'')+`<small>${e.k}</small><strong class="rgpost">${e.p}</strong>`;
}
const plFact=e=>L(`${e.n} har ledet ${e.p} siden ${e.s}.`,`${e.n} har leia ${e.p} sidan ${e.s}.`);
// A question about party i
function plQuestion(i){
  const e=PARTILEDERE[i], others=shuffle(PARTILEDERE.filter(x=>x!==e)).slice(0,5);
  return {q:L('Hvem leder partiet?','Kven leiar partiet?'), cls:'cprompt', prompt:()=>plPromptHTML(e,false),
    reveal:()=>plPromptHTML(e,true),
    opts:shuffle([{label:e.n,ok:true},...others.map(x=>({label:x.n,info:L(`${x.n} leder ${x.p}.`,`${x.n} leiar ${x.p}.`)}))]),
    fact:plFact(e),
    miss:`${plPic(e,'thumb')}<div><strong>${e.n}</strong><small>${e.p}</small></div>`};
}
const plQuiz=makeQuiz('plQuiz',{ask:plQuestion, newDeck:plNewDeck, restartLabel:'Start på nytt',
  onStart:deck=>deck.forEach(i=>{ new Image().src=plSrc(PARTILEDERE[i]); })});

function plRenderStudy(){
  $('plStudyList').innerHTML=`<ul class="clist">${PARTILEDERE.map(e=>`<li tabindex="0" class="pic">${plPic(e,'thumb')}<strong>${e.p}</strong><span class="act ans">${e.n}</span><small>${L(`Leder siden ${e.s}`,`Leiar sidan ${e.s}`)}</small></li>`).join('')}</ul>`;
}
hideAnswers('plToggle','plStudyList',L(['Skjul navn','Vis navn'],['Skjul namn','Vis namn']));
dropBrokenPics('partiledereApp');
tabs('plTabQuiz','plTabStudy','plQuiz','plStudy',()=>plQuiz.stop());
function plOpen(){ if(!plQuiz.started()){ plRenderStudy(); plQuiz.start(plNewDeck()); } }
addMode('partiledere',plOpen);
$('plNote').textContent=L(`Partiene på Stortinget og lederne deres per ${PL_ASOF}: Wikipedia og Wikidata. Bilder: Wikimedia Commons.`,`Partia på Stortinget og leiarane deira per ${PL_ASOF}: Wikipedia og Wikidata. Bilde: Wikimedia Commons.`);
