// ---------- Kryssord ----------
// The crosswords in KRYSSORD (data/kryssord.js), made by tools/make-kryssord.mjs. The mode has two pages, like
// Anagram: a list of tiles, one per crossword (#krListView), and the crossword itself on a page of
// its own with its own history entry (#krPlayView), so the back gesture and «← Alle kryssordene»
// go back to the list. A cell is tapped to write in it; tapped again, the direction turns. The
// letters go into one hidden input over the cell (krInput), so the phone's own keyboard comes up.
// Help: «Vis feil» marks the wrong letters, «Vis bokstav» and «Vis ord» fill in the cell or the word
// (shown cells get a small corner, and can't be written over). A crossword solved with help says
// so. Progress is stored in localStorage under 'kryssord', per id:
//   {f: the letters, one per cell ('.' for none), s: the cells shown, h: 1 if help was used, d: 1 when solved}
// krBoard() draws one crossword with its clues and help into any element, and keeps the progress
// in the store, so the same crossword can be shown somewhere else (Kvissposten) and stay in step.

// What the code needs to know about a crossword, worked out once: the solution per cell, the
// words with their cells and numbers (row by row, as in a newspaper), and the words per cell
function krInfo(k){
  if(k._info) return k._info;
  const sol=Array(k.w*k.h).fill(null), at=sol.map(()=>({}));
  const words=k.words.map(o=>({...o, letters:[...o.a],
    cells:[...o.a].map((_,i)=>(o.y+(o.d==='d'?i:0))*k.w+o.x+(o.d==='a'?i:0))}));
  words.forEach(o=>o.cells.forEach((c,i)=>{ sol[c]=o.letters[i]; at[c][o.d]=o; }));
  const num=Array(sol.length).fill(0); let n=0;
  sol.forEach((_,c)=>{ const s=words.filter(o=>o.cells[0]===c); if(s.length){ num[c]=++n; s.forEach(o=>o.n=n); } });
  words.sort((a,b)=>(a.d===b.d?0:a.d==='a'?-1:1)||a.n-b.n);
  return k._info={sol,at,num,words,count:sol.filter(Boolean).length};
}

// Progress, for every crossword: {id: {f, s, h, d}}
const krAll=()=>store.getJSON('kryssord')||{};
function krGet(k){
  const s=krAll()[k.id]||{}, len=k.w*k.h;
  const f=typeof s.f==='string'&&s.f.length===len?[...s.f].map(ch=>ch==='.'?'':ch):Array(len).fill('');
  return {f, s:new Set(Array.isArray(s.s)?s.s:[]), h:!!s.h, d:!!s.d};
}
function krPut(k,st){
  const all=krAll();
  all[k.id]={f:st.f.map(ch=>ch||'.').join(''), ...(st.s.size?{s:[...st.s]}:{}), ...(st.h?{h:1}:{}), ...(st.d?{d:1}:{})};
  store.setJSON('kryssord',all);
}
const krFilled=(k,st)=>st.f.filter(Boolean).length;
// The status of a crossword, as on its tile
function krStatus(k){
  const st=krGet(k), n=krFilled(k,st), N=krInfo(k).count;
  return st.d?(st.h?L('Løst med hjelp','Løyst med hjelp'):L('Løst','Løyst'))
    :n?L(`${n} av ${N} bokstaver`,`${n} av ${N} bokstavar`):L('Ikke begynt','Ikkje byrja');
}
const krDir=d=>d==='a'?L('vannrett','vassrett'):L('loddrett','loddrett');

// One crossword with its clue bar, help and clue lists, drawn into root. opts.onDone() runs when it
// is solved, opts.onChange() after every change. Returns {focus()}.
function krBoard(root,k,opts={}){
  const I=krInfo(k), st=krGet(k);
  let cur=I.words[0].cells[0], dir=I.words[0].d, bad=new Set();
  const word=()=>I.at[cur][dir]||I.at[cur][dir==='a'?'d':'a'];
  const list=d=>I.words.filter(o=>o.d===d).map(o=>`<li><button type="button" data-w="${I.words.indexOf(o)}"><b>${o.n}</b> ${o.c} (${o.letters.length})</button></li>`).join('');
  root.innerHTML=`<div class="card krcard"><div class="krgrid" style="--w:${k.w};--h:${k.h}">
      ${I.sol.map((s,c)=>s?`<div class="krcell" data-c="${c}">${I.num[c]?`<span class="krnum">${I.num[c]}</span>`:''}<span class="krch"></span></div>`:'<div class="krblock"></div>').join('')}
      <input class="krinput" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="next">
    </div></div>
    <div class="krclue"><button type="button" class="krprev" aria-label="${L('Forrige hint','Førre hint')}">‹</button><div class="krcluetext" aria-live="polite"></div><button type="button" class="krnext" aria-label="${L('Neste hint','Neste hint')}">›</button></div>
    <div class="krhelp">
      <button type="button" class="ghost" data-help="bad">${L('Vis feil','Vis feil')}</button>
      <button type="button" class="ghost" data-help="cell">${L('Vis bokstav','Vis bokstav')}</button>
      <button type="button" class="ghost" data-help="word">${L('Vis ord','Vis ord')}</button>
    </div>
    <div class="feedback krfeedback" aria-live="polite"></div>
    <div class="krlists">
      <section><h3>${L('Vannrett','Vassrett')}</h3><ol>${list('a')}</ol></section>
      <section><h3>${L('Loddrett','Loddrett')}</h3><ol>${list('d')}</ol></section>
    </div>`;
  const grid=root.querySelector('.krgrid'), inp=root.querySelector('.krinput'), cells=grid.querySelectorAll('.krcell');
  const cellEl=c=>grid.querySelector(`.krcell[data-c="${c}"]`);
  const SENT='​';   // the input always holds this, so a backspace shows as it going away

  function draw(){
    const w=word(), done=st.d;
    root.classList.toggle('solved',done);
    cells.forEach(el=>{
      const c=+el.dataset.c;
      el.querySelector('.krch').textContent=done?I.sol[c]:st.f[c];
      el.classList.toggle('inword',!done&&w.cells.includes(c));
      el.classList.toggle('cur',!done&&c===cur);
      el.classList.toggle('shown',st.s.has(c));
      el.classList.toggle('bad',!done&&bad.has(c));
    });
    root.querySelector('.krcluetext').innerHTML=done?L('Ferdig!','Ferdig!'):`<b>${w.n} ${krDir(w.d)}</b> · ${w.c} (${w.letters.length})`;
    root.querySelectorAll('.krlists button').forEach(b=>{
      const o=I.words[+b.dataset.w];
      b.classList.toggle('full',done||o.cells.every(c=>st.f[c]));
      b.classList.toggle('on',!done&&o===w);
    });
    root.querySelectorAll('.krhelp button,.krclue button').forEach(b=>b.disabled=done);
    inp.disabled=done;
    // The input sits over the cell, so the page scrolls to it and the keyboard comes up there
    const x=cur%k.w, y=Math.floor(cur/k.w);
    inp.style.left=(x/k.w*100)+'%'; inp.style.top=(y/k.h*100)+'%';
    inp.setAttribute('aria-label',done?L('Kryssordet er løst','Kryssordet er løyst')
      :`${w.n} ${krDir(w.d)}: ${w.c}, ${w.letters.length} ${L('bokstaver','bokstavar')}. ${L('Rute','Rute')} ${w.cells.indexOf(cur)+1}${st.f[cur]?': '+st.f[cur]:''}`);
  }
  function save(){
    if(!st.d&&I.sol.every((s,c)=>!s||st.f[c]===s)){ st.d=true; bad.clear(); }
    krPut(k,st);
    const full=I.sol.every((s,c)=>!s||st.f[c]);
    root.querySelector('.krfeedback').innerHTML=st.d
      ?`<div class="verdict ok">${L('Riktig!','Rett!')}</div><div class="motif">${st.h?L('Løst med litt hjelp.','Løyst med litt hjelp.'):L('Alle ordene stemmer.','Alle orda stemmer.')}</div>`
      :full?`<div class="motif">${L('Noe stemmer ikke ennå. «Vis feil» viser hva.','Noko stemmer ikkje enno. «Vis feil» viser kva.')}</div>`:'';
    draw();
    if(opts.onChange) opts.onChange();
    if(st.d&&opts.onDone) opts.onDone();
  }
  const resetInput=()=>{ inp.value=SENT; inp.setSelectionRange(1,1); };
  function focus(){ if(st.d) return; inp.focus({preventScroll:true}); resetInput(); }
  // Go to cell c (in direction d, if it has a word that way)
  function go(c,d){ cur=c; if(d&&I.at[c][d]) dir=d; else if(!I.at[c][dir]) dir=dir==='a'?'d':'a'; draw(); }
  function goWord(o,first){ const e=o.cells.find(c=>!st.f[c]); go(first||e===undefined?o.cells[0]:e,o.d); }
  function nextWord(step){ const i=I.words.indexOf(word()); goWord(I.words[(i+step+I.words.length)%I.words.length]); }

  function type(ch){
    const w=word(), i=w.cells.indexOf(cur);
    if(!st.s.has(cur)){ st.f[cur]=ch; bad.delete(cur); }
    if(i<w.cells.length-1) cur=w.cells[i+1];
    else if(w.cells.every(c=>st.f[c])){ save(); onward(); return; }
    save();
  }
  // From a full word, on to the next one with room
  function onward(){
    const w=word(), j=I.words.indexOf(w), o=[...I.words.slice(j+1),...I.words.slice(0,j)].find(o=>o.cells.some(c=>!st.f[c]));
    if(o&&!st.d) goWord(o);
  }
  function back(){
    const w=word(), i=w.cells.indexOf(cur);
    if(st.f[cur]&&!st.s.has(cur)){ st.f[cur]=''; bad.delete(cur); }
    else if(i>0){ cur=w.cells[i-1]; if(!st.s.has(cur)){ st.f[cur]=''; bad.delete(cur); } }
    save();
  }
  function move(dx,dy){
    const d=dx?'a':'d';
    if(dir!==d&&I.at[cur][d]){ dir=d; draw(); return; }   // first turn, as in other crosswords
    let x=cur%k.w+dx, y=Math.floor(cur/k.w)+dy;
    while(x>=0&&y>=0&&x<k.w&&y<k.h){ const c=y*k.w+x; if(I.sol[c]) return go(c,d); x+=dx; y+=dy; }
  }

  inp.addEventListener('input',()=>{
    const v=inp.value;
    if(!v.includes(SENT)&&v.length<1) back();
    else for(const ch of v.replace(SENT,'').toLocaleUpperCase('nb')) if(/\p{L}/u.test(ch)) type(ch);
    resetInput();
  });
  inp.addEventListener('keydown',e=>{
    const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(m){ e.preventDefault(); move(...m); }
    else if(e.key==='Tab'||e.key==='Enter'){ e.preventDefault(); nextWord(e.shiftKey?-1:1); }
    else if(e.key==='Delete'){ e.preventDefault(); if(!st.s.has(cur)){ st.f[cur]=''; bad.delete(cur); save(); } }
  });
  grid.addEventListener('click',e=>{
    const el=e.target.closest('.krcell'); if(!el||st.d) return;
    const c=+el.dataset.c;
    if(c===cur&&I.at[c].a&&I.at[c].d) dir=dir==='a'?'d':'a';
    go(c); focus();
  });
  root.querySelector('.krprev').addEventListener('click',()=>{ nextWord(-1); focus(); });
  root.querySelector('.krnext').addEventListener('click',()=>{ nextWord(1); focus(); });
  root.querySelector('.krlists').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b&&!st.d){ goWord(I.words[+b.dataset.w]); focus(); } });
  root.querySelector('.krhelp').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b||st.d) return;
    const h=b.dataset.help;
    if(h==='bad'){
      bad=new Set(I.sol.map((s,c)=>st.f[c]&&st.f[c]!==s?c:-1).filter(c=>c>=0));
      st.h=true;
      root.querySelector('.krfeedback').innerHTML=`<div class="motif">${bad.size
        ?L(`${bad.size} ${bad.size===1?'bokstav er':'bokstaver er'} feil.`,`${bad.size} ${bad.size===1?'bokstav er':'bokstavar er'} feil.`)
        :L('Ingen feil så langt.','Ingen feil så langt.')}</div>`;
      krPut(k,st); draw();
      if(opts.onChange) opts.onChange();
    } else {
      st.h=true;
      for(const c of h==='cell'?[cur]:word().cells){ st.f[c]=I.sol[c]; st.s.add(c); bad.delete(c); }
      if(h==='cell') type(I.sol[cur]);   // on to the next cell, as if it was typed
      else { save(); onward(); }
    }
    focus();
  });
  draw();
  if(st.d) save();   // the verdict, for one solved already
  return {focus};
}

// ---- The mode ----
const krDone=()=>{ const all=krAll(); return KRYSSORD.filter(k=>all[k.id]?.d).length; };
function krTeaser(){
  const n=krDone(), N=KRYSSORD.length;
  const t=!n?L('Fyll ut rutene','Fyll ut rutene'):n<N?L(`${n} av ${N} løst`,`${n} av ${N} løyste`):L('Alle løst – flere kommer','Alle løyste – fleire kjem');
  $('krTeaser').textContent=t; $('krSub').textContent=t;
}
// A small picture of the grid on each tile: the cells, filled in as far as you have come
function krMini(k){
  const I=krInfo(k), st=krGet(k);
  return `<span class="krmini" style="--w:${k.w}" aria-hidden="true">${I.sol.map((s,c)=>`<i${!s?' class="b"':st.d||st.f[c]?' class="f"':''}></i>`).join('')}</span>`;
}
function krRenderList(){
  $('krTiles').innerHTML=KRYSSORD.map((k,i)=>{
    const st=krGet(k), state=st.d?'done':krFilled(k,st)?'cur':'';
    return `<button type="button" class="krtile ${state}" data-i="${i}">${krMini(k)}<strong>${L(`Nr. ${i+1}`,`Nr. ${i+1}`)}</strong><span>${krStatus(k)}</span></button>`;
  }).join('');
  krTeaser();
}
let krAt=-1;
function krView(play){
  $('krListView').hidden=play; $('krPlayView').hidden=!play;
  if(!play){ krAt=-1; krRenderList(); }
  window.scrollTo(0,0);
}
function krOpenAt(i,push=true){
  const k=KRYSSORD[i]; krAt=i;
  $('krNum').textContent=L(`Kryssord nr. ${i+1}`,`Kryssord nr. ${i+1}`);
  $('krPlaySub').textContent=krStatus(k);
  const after=()=>{
    $('krPlaySub').textContent=krStatus(k);
    const next=KRYSSORD.findIndex((x,j)=>j!==krAt&&!krGet(x).d);
    $('krNextPuzzle').hidden=next<0; $('krNextPuzzle').dataset.i=next;
    $('krDoneBtns').hidden=false; krTeaser();
  };
  $('krDoneBtns').hidden=true;
  const board=krBoard($('krBoard'),k,{onDone:after,onChange:()=>{ $('krPlaySub').textContent=krStatus(k); }});
  if(krGet(k).d) after();
  krView(true);
  if(push) history.pushState({krPlay:true},'',location.href);
  board.focus();
}
function krToList(){ if(history.state&&history.state.krPlay) history.back(); else krView(false); }
$('krTiles').addEventListener('click',e=>{ const b=e.target.closest('.krtile'); if(b) krOpenAt(+b.dataset.i); });
$('krBack').addEventListener('click',krToList);
$('krToList').addEventListener('click',krToList);
$('krNextPuzzle').addEventListener('click',()=>krOpenAt(+$('krNextPuzzle').dataset.i,false));
addEventListener('popstate',()=>{ if(!$('krPlayView').hidden&&!(history.state&&history.state.krPlay)) krView(false); });

function krOpen(){ krView(false); }
krTeaser();
addMode('kryssord',krOpen,{newUntil:'2027-01-13 19:00'});
