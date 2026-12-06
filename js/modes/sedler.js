// ---------- Sedlene (Kvisstreneren mini) ----------
// The motifs on today's banknotes and the ones before them. Two question types: a note → its motif, and
// a motif → the note. The chips pick the front only, or both sides. A small quiz, so the whole set is a
// round: every motif comes up before any repeats.
const SD_DECK=10;
const SD_SIDES={front:L('Forsiden','Framsida'), both:'Begge sidene'};
let sdMode='note', sdSide='front', sdQueue=[];
if(store.get('sedlerSide')==='both') sdSide='both';

const sdLow=s=>s[0].toLowerCase()+s.slice(1);
// «Dagens 200-lapp» / «Forrige 200-lapp»: what the note is called, as an option and in the lists
const sdName=e=>e.s===8?`Dagens ${e.v}-lapp`:L(`Forrige ${e.v}-lapp`,`Førre ${e.v}-lapp`);
const sdYears=e=>e.to?`${e.from.slice(-4)}–${e.to.slice(-4)}`:L(`Fra ${e.from.slice(-4)}`,`Frå ${e.from.slice(-4)}`);
const sdMotif=(e,side)=>side==='f'?e.f:e.b;
const sdSideName=side=>side==='f'?L('Forside','Framside'):'Bakside';
// The answer after «Det var»: a motif keeps its capital letter only when it is a name
const sdAnswer=(e,side)=>side==='f'&&e.fn?e.f:sdLow(sdMotif(e,side));
const sdFact=(e,side)=>(side==='f'?e.ff:e.bf)+' '+(e.to
  ?L(`Den forrige ${e.v}-lappen kom ${e.from} og var gyldig til ${e.to}.`,`Den førre ${e.v}-lappen kom ${e.from} og var gyldig til ${e.to}.`)
  :L(`Dagens ${e.v}-lapp har vært i bruk siden ${e.from}.`,`Dagens ${e.v}-lapp har vore i bruk sidan ${e.from}.`));

// The note, drawn: its size follows the real format, so the higher values are longer, and its colour
// the value (.v50 … .v1000 in modes.css)
function sdNote(e,side){
  const w=e.mm[0]/160*100, h=e.mm[1]/e.mm[0];
  return `<div class="sdnote s${e.s} v${e.v}" style="width:${w}%;aspect-ratio:${1/h}" role="img" aria-label="${sdName(e)}, ${sdSideName(side).toLowerCase()}">
    <span class="sdval">${e.v}</span><span class="sdbank">${side==='f'?'NORGES BANK':'NOREGS BANK'}</span>
    <span class="sdside">${sdSideName(side)}</span><span class="sdyear">${sdYears(e)}</span></div>`;
}

const sdPool=()=>SEDLER.flatMap((e,i)=>sdSide==='both'?[{i,side:'f'},{i,side:'b'}]:[{i,side:'f'}]);
const sdKey=x=>x.i+x.side;
function sdNewDeck(){
  const pool=sdPool(), n=Math.min(SD_DECK,pool.length);
  sdQueue=sdQueue.filter(k=>pool.some(x=>sdKey(x)===k));
  if(sdQueue.length<n) sdQueue=sdQueue.concat(shuffle(pool.map(sdKey).filter(k=>!sdQueue.includes(k))));
  return sdQueue.splice(0,n).map(k=>({i:+k.slice(0,-1),side:k.slice(-1),dir:sdMode}));
}

// Wrong options, most tempting first: the same value in the other series, then the same series
function sdOthers(e){
  const twin=SEDLER.find(x=>x.v===e.v&&x.s!==e.s);
  return [twin,...shuffle(SEDLER.filter(x=>x.s===e.s&&x!==e)),...shuffle(SEDLER.filter(x=>x.s!==e.s&&x!==twin))].filter(Boolean).slice(0,5);
}
// dir 'note': the note is shown and the answer is its motif. dir 'motif': the motif is shown and
// the answer is the note.
function sdOptions(q){
  const e=SEDLER[q.i], others=sdOthers(e);
  return q.dir==='note'
    ? shuffle([{label:sdMotif(e,q.side),ok:true},...others.map(x=>({label:sdMotif(x,q.side),info:`${sdMotif(x,q.side)} er på ${sdLow(sdName(x))}.`}))])
    : shuffle([{label:sdName(e),ok:true},...others.map(x=>({label:sdName(x),info:`${sdName(x)} har ${sdAnswer(x,q.side)}.`}))]);
}
const sdQText=q=>q.dir==='note'
  ? (q.side==='f'?L('Hva er hovedmotivet på forsiden?','Kva er hovudmotivet på framsida?'):L('Hva er motivet på baksiden?','Kva er motivet på baksida?'))
  : (q.side==='f'?L('Hvilken seddel har dette på forsiden?','Kva setel har dette på framsida?'):L('Hvilken seddel har dette på baksiden?','Kva setel har dette på baksida?'));
function sdPromptHTML(q,answered){
  const e=SEDLER[q.i];
  if(q.dir==='note') return sdNote(e,q.side)+`<strong>${sdName(e)}</strong>`;
  return (answered?sdNote(e,q.side):`<small>${sdSideName(q.side)}</small>`)+`<strong>${sdMotif(e,q.side)}</strong>`;
}
// A question about the motif q = {i, side ('f' or 'b'), dir}
function sdQuestion(q){
  const e=SEDLER[q.i];
  return {q:sdQText(q), cls:'cprompt sdprompt', prompt:()=>sdPromptHTML(q,false),
    reveal:q.dir==='motif'?()=>sdPromptHTML(q,true):undefined,
    opts:sdOptions(q), answer:q.dir==='note'?sdAnswer(e,q.side):sdLow(sdName(e)), fact:sdFact(e,q.side),
    miss:`<div><strong>${sdName(e)}</strong><small>${sdSideName(q.side)}: ${sdMotif(e,q.side)}</small></div>`};
}
const sdQuiz=makeQuiz('sdQuiz',{ask:sdQuestion, newDeck:sdNewDeck});

// Study list: each series, value by value, with both sides. The motifs can be hidden.
function sdRenderStudy(){
  const li=e=>`<li tabindex="0"><strong>${e.v} kr</strong><span class="act ans">${e.f}</span><small class="ans">Bakside: ${sdLow(e.b)}</small></li>`;
  const part=(s,head)=>`<h2 class="chead">${head}</h2><ul class="clist">${SEDLER.filter(e=>e.s===s).map(li).join('')}</ul>`;
  $('sdStudyList').innerHTML=part(8,L('Dagens sedler, fra 2017','Dagens setlar, frå 2017'))+part(7,L('De forrige, 1994–2020','Dei førre, 1994–2020'));
}
hideAnswers('sdToggle','sdStudyList',L(['Skjul motivene','Vis motivene'],['Skjul motiva','Vis motiva']));
// The question type and the sides only matter to the quiz, so they are hidden in «Pugg»
tabs('sdTabQuiz','sdTabStudy','sdQuiz','sdStudy',q=>{ sdQuiz.stop(); $('sdSets').hidden=$('sdSidesBox').hidden=!q; });
const SD_SUBS={note:'Finn motivet',motif:L('Finn seddelen','Finn setelen')};
const sdMarkMode=radios({note:'sdSetNote',motif:'sdSetMotif'},m=>sdUse(m));
function sdUse(m){
  sdMode=m;
  sdMarkMode(m);
  $('sdSub').textContent=`${SD_SUBS[m]} · ${SD_SIDES[sdSide]}`;
  sdQuiz.start(sdNewDeck());
}
function sdRenderSides(){
  $('sdSides').innerHTML=Object.keys(SD_SIDES).map(k=>`<button type="button" data-side="${k}" aria-pressed="${k===sdSide}">${SD_SIDES[k]}</button>`).join('');
}
$('sdSides').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.dataset.side===sdSide) return;
  sdSide=b.dataset.side; store.set('sedlerSide',sdSide==='both'?'both':null);
  sdRenderSides(); sdUse(sdMode);
});
function sdOpen(){ if(!sdQuiz.started()){ sdRenderSides(); sdRenderStudy(); sdUse('note'); } }
addMode('sedler',sdOpen);
