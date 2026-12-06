// ---------- Debug ----------
// An overview of the test switches in the address, with links, plus the
// modes, the clocks and what is in localStorage. It only exists behind a secret query parameter:
// only its hash (seedOf() in core.js) is here, so the name isn't in the source. Without it, #debug
// is an unknown hash and gives the home page. With it and no hash, the page opens on #debug.
const DB_KEY=4181429119;
const DEBUG=[...new URLSearchParams(location.search).keys()].some(k=>seedOf(k)===DB_KEY);

// Each test switch the page reads from the address: the query, what it does, and links to try it
const DB_FLAGS=[
  {q:'pause', what:L('Sesongpausen nå: den ødelagte nedtellingen, og preppen og onsdagskvelden som i pausen. Med en dato telles det ned til den, som når SEASON_ON er satt (core.js).',
                     'Sesongpausen no: den øydelagde nedteljinga, og preppen og onsdagskvelden som i pausen. Med ein dato blir det talt ned til den, som når SEASON_ON er sett (core.js).'),
   links:['?pause','?pause=2027-01-13']},
  {q:'repair', what:L('Reparasjonen av den ødelagte nedtellingen, som første gang sida vises etter at SEASON_ON er satt, og driftsmeldingen etterpå. Spilles hver gang, og lagrer ingenting. Med en dato telles det ned til den, ellers til en onsdag om seks uker.',
                      'Reparasjonen av den øydelagde nedteljinga, som første gong sida blir vist etter at SEASON_ON er sett, og driftsmeldinga etterpå. Blir spelt kvar gong, og lagrar ingenting. Med ein dato blir det talt ned til den, elles til ein onsdag om seks veker.'),
   links:['?repair','?repair=2027-01-13']},
];

const dbEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dbTime=t=>new Date(osloWall(t)).toISOString().slice(0,19).replace('T',' ');

function dbStore(){
  let keys=[];
  try{ keys=Object.keys(localStorage).sort(); }catch(e){}
  $('dbStore').innerHTML=keys.length ? keys.map(k=>{
    const v=store.get(k)??'';
    return `<li><code>${dbEsc(k)}</code> <span class="dbval">${dbEsc(v.length>80?v.slice(0,80)+'…':v)}</span>
      <button class="linkbtn" data-key="${dbEsc(k)}">Slett</button></li>`;
  }).join('') : `<li class="dbnone">Ingenting</li>`;
  $('dbClear').hidden=!keys.length;
}

function dbOpen(){
  // Just the links; what the switch does folds out from the arrow
  $('dbFlags').innerHTML=DB_FLAGS.length ? DB_FLAGS.map(f=>`<li><details><summary>
    <span class="dblinks">${f.links.map(h=>`<a href="${h}">${h}</a>`).join('')}</span></summary><p>${f.what}</p></details></li>`).join('')
    : `<li class="dbnone">${L('Ingen nå','Ingen no')}</li>`;
  $('dbModes').innerHTML=Object.keys(MODES).filter(k=>k!=='debug').map(k=>`<li><a href="#${k}">#${k}</a></li>`).join('');
  const now=serverNow();
  const rows=[
    [L('Serverens klokke','Klokka til serveren'), serverClock ? dbTime(now) : L('ikke spurt ennå','ikkje spurd enno')],
    [L('Enhetens klokke','Klokka til eininga'), dbTime(Date.now())],
    ['Avvik', serverClock ? Math.round((Date.now()-now)/1000)+' s' : '–'],
    [L('Kvissen pågår','Kvissen er i gang'), quizLive(now) ? 'ja' : 'nei'],
    ['Språk', LANG],
  ];
  $('dbStatus').innerHTML=rows.map(([k,v])=>`<dt>${k}</dt><dd>${dbEsc(v)}</dd>`).join('');
  dbStore();
}

if(DEBUG){
  $('dbStore').addEventListener('click',e=>{ const k=e.target.dataset.key; if(k!=null){ store.set(k,null); dbStore(); } });
  $('dbClear').addEventListener('click',()=>{ try{ localStorage.clear(); }catch(e){} dbStore(); });
  if(!location.hash) history.replaceState(null,'','#debug');
  addMode('debug',dbOpen);
}
