// ---------- USAs delstater ----------
// The name of a state is shown, and the answer is a tap on the map (tap in quiz.js). A round is all
// 50. The switch at the top marks the states already asked in the round (green right, red wrong),
// or leaves the map blank, which is harder. The small states in the north-east are a few pixels on
// a phone: a tap that could be more than one state zooms in on the spot first (stPick()).
const ST_W=975, ST_H=610, ST_ZOOM=4;
const ST_IX=Object.fromEntries(STATER.map((s,i)=>[s.c,i]));
let stMark=store.get('staterMark')!=='off';   // on unless turned off
let stDone={};                                 // this round: code → 'ok' or 'no'

const stName=c=>STATER[ST_IX[c]].n;
const stFact=s=>(s.b
  ?L(`Hovedstad: ${s.k}. Største by: ${s.b}.`,`Hovudstad: ${s.k}. Største by: ${s.b}.`)
  :L(`Hovedstaden ${s.k} er også den største byen.`,`Hovudstaden ${s.k} er òg den største byen.`))
  +' '+L(`Ble delstat i ${s.y}.`,`Vart delstat i ${s.y}.`);

// The map. o.cls: {code: class}, o.ring: codes ringed when they are small, or Hawaii's islands (o.bad in red), o.label: codes named,
// o.vb: the part shown, [x, y, w, h] (the whole map by default), zoomed in with «Vis hele kartet»
function stMap(o={}){
  const cls=o.cls||{}, vb=o.vb||[0,0,ST_W,ST_H];
  let s=`<svg viewBox="${vb.join(' ')}"${o.vb?'':' class="whole"'} role="img" aria-label="Kart over USA">`;
  for(const c in STATER_MAP.st){
    const m=STATER_MAP.st[c];
    s+=c==='DC'?`<path class="st dc" d="${m.d}"/>`:`<path class="st${cls[c]?' '+cls[c]:''}" data-st="${c}" d="${m.d}"/>`;
  }
  for(const c of o.ring||[]){ const m=STATER_MAP.st[c]; if(m.s<45||c==='HI') s+=`<circle class="string${c===o.bad?' bad':''}" cx="${m.m[0]}" cy="${m.m[1]}" r="${m.s/2+9}"/>`; }
  for(const c of o.label||[]){ const m=STATER_MAP.st[c]; s+=`<text x="${m.l[0]}" y="${m.l[1]+8}">${stName(c)}</text>`; }
  return s+'</svg>'+(o.vb?`<button type="button" class="stout">${L('Vis hele kartet','Vis heile kartet')}</button>`:'');
}

// The marks of the round so far, when the switch is on
const stMarks=()=>stMark?Object.fromEntries(Object.entries(stDone).map(([c,r])=>[c,'was'+r])):{};

// A tap on the map: the state under it, or null. view.vb is the part shown, and changes when the
// tap zooms in. A finger is wide, so the spot around the tap counts: if it touches a small state
// (under 30 px on the screen) and the tap could be another state, or nothing, it zooms in on the spot
// instead of guessing. Zoomed in, or on a big state, the state under the tap is the answer, or the
// only one near it. «Vis hele kartet» zooms out.
function stPick(e,svg,view){
  if(e.target.closest('.stout')){ stZoomTo(svg,view,null); return null; }
  const at=(x,y)=>{ const el=document.elementFromPoint(x,y), p=el&&el.closest('[data-st]'); return p&&svg.contains(p)?p.dataset.st:null; };
  const x=e.clientX, y=e.clientY, mid=at(x,y), r=e.pointerType==='mouse'?3:12, near=new Set(mid?[mid]:[]);
  for(let k=0;k<16;k++){ const a=k*Math.PI/8, f=k%2?r:r/2, c=at(x+f*Math.cos(a),y+f*Math.sin(a)); if(c) near.add(c); }
  const one=mid||(near.size===1?[...near][0]:null), ctm=svg.getScreenCTM();
  if(view.vb) return one;
  const small=[...near].some(c=>STATER_MAP.st[c].s*ctm.a<30);
  if(!small||(mid&&near.size<2)) return one;
  const pt=new DOMPoint(x,y).matrixTransform(ctm.inverse()), w=ST_W/ST_ZOOM, h=ST_H/ST_ZOOM;
  stZoomTo(svg,view,[Math.min(Math.max(pt.x-w/2,0),ST_W-w),Math.min(Math.max(pt.y-h/2,0),ST_H-h),w,h]);
  return null;
}
// Glide the viewBox to vb (null: the whole map), and show «Vis hele kartet» while zoomed in
function stZoomTo(svg,view,vb){
  view.vb=vb;
  const box=svg.parentElement, from=svg.getAttribute('viewBox').split(' ').map(Number), to=vb||[0,0,ST_W,ST_H];
  let out=box.querySelector('.stout');
  if(vb&&!out) box.insertAdjacentHTML('beforeend',`<button type="button" class="stout">${L('Vis hele kartet','Vis heile kartet')}</button>`);
  if(!vb&&out) out.remove();
  if(vb) svg.classList.remove('whole');
  const t0=performance.now(), T=matchMedia('(prefers-reduced-motion: reduce)').matches?0:280;
  const step=now=>{
    const f=T?Math.min(1,(now-t0)/T):1, g=1-(1-f)**3;
    svg.setAttribute('viewBox',from.map((v,i)=>v+(to[i]-v)*g).join(' '));
    if(f<1) requestAnimationFrame(step); else if(!vb) svg.classList.add('whole');
  };
  step(t0);
}

// A question about the state i
function stQuestion(i){
  const s=STATER[i], view={vb:null};
  return {q:L(`Hvor ligger ${s.n}?`,`Kvar ligg ${s.n}?`), cls:'stmap',
    prompt:()=>{ view.vb=null; return stMap({cls:stMarks()}); },
    redraw:()=>stMap({cls:stMarks(),vb:view.vb}),
    tap(e,box){
      const c=stPick(e,box.querySelector('svg'),view); if(!c) return null;
      const ok=c===s.c; stDone[s.c]=ok?'ok':'no';
      return {ok,c,info:L(`Du trykket på ${stName(c)}.`,`Du trykte på ${stName(c)}.`)};
    },
    reveal:r=>stMap({cls:{...stMarks(),[s.c]:r.ok?'ok':'hi',...(r.ok?{}:{[r.pick.c]:'no'})},
      ring:r.ok?[s.c]:[s.c,r.pick.c], bad:r.ok?null:r.pick.c, label:r.ok?[s.c]:[s.c,r.pick.c]}),
    answer:s.n, fact:stFact(s),
    miss:`<div><strong>${s.n}</strong><small>${L(`Hovedstad: ${s.k}`,`Hovudstad: ${s.k}`)}</small></div>`};
}
const stAll=()=>shuffle(STATER.map((_,i)=>i));
const stQuiz=makeQuiz('stQuiz',{ask:stQuestion, newDeck:stAll, qFirst:true, restartLabel:`Start på nytt med alle ${STATER.length}`,
  onStart:()=>{ stDone={}; }});

// Study: tap a state on the map, or its name under it
let stSel=null;
const stStudyView={vb:null};
function stRenderStudy(){
  $('stStudyMap').innerHTML=stMap(stSel?{cls:{[stSel]:'hi'},ring:[stSel],vb:stStudyView.vb}:{vb:stStudyView.vb});
  const s=stSel&&STATER[ST_IX[stSel]];
  $('stInfo').innerHTML=s?`<strong>${s.n}</strong><span>${stFact(s)}</span>`:`<span>${L('Trykk på en delstat i kartet eller et navn under.','Trykk på ein delstat i kartet eller eit namn under.')}</span>`;
  $('stChips').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.st===stSel));
}
function stSelect(c){ stSel=stSel===c?null:c; stRenderStudy(); }
$('stStudyMap').addEventListener('click',e=>{ const c=stPick(e,$('stStudyMap').querySelector('svg'),stStudyView); if(c) stSelect(c); });
$('stChips').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ stStudyView.vb=null; stSelect(b.dataset.st); } });

tabs('stTabQuiz','stTabStudy','stQuiz','stStudy',q=>{ stQuiz.stop(); $('stSets').hidden=!q; });
const ST_SUBS={on:L('Finn delstaten · med markering','Finn delstaten · med markering'),off:L('Finn delstaten · uten markering','Finn delstaten · utan markering')};
const stMarkSet=radios({on:'stSetMark',off:'stSetBlank'},k=>{
  stMark=k==='on'; store.set('staterMark',stMark?null:'off');
  stMarkSet(k); $('stSub').textContent=ST_SUBS[k];
  stQuiz.redrawBox();     // the round goes on; only the map changes
});
function stOpen(){
  if(stQuiz.started()) return;
  const k=stMark?'on':'off'; stMarkSet(k); $('stSub').textContent=ST_SUBS[k];
  $('stChips').innerHTML=STATER.map(s=>`<button data-st="${s.c}" aria-pressed="false">${s.n}</button>`).join('');
  stRenderStudy(); stQuiz.start(stAll());
}
addMode('stater',stOpen,{newUntil:'2027-01-20 19:00'});
$('modeStIcon').innerHTML=stMap({cls:{CO:'hi'}});   // on the home page
