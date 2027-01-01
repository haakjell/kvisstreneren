// Shared helpers, loaded first: $, storage, Commons links, text matching, randomness (rnd), the
// time (Oslo, by the server's clock), the language (L), and the mixed quiz sources (MIX).
const $=id=>document.getElementById(id);

// The version, shown at the bottom of the settings. Raise it in every push to main; the workflow in
// .github/workflows/tag-version.yml reads this line and tags the commit v<VERSION>.
const VERSION='2.13.1';
const REPO_URL='https://github.com/haakjell/kvisstreneren';

// localStorage can be missing or refuse (private mode, blocked site data): reads then give null
// and writes do nothing. set() with null removes the key.
const store={
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} },
  getJSON(k){ try{ return JSON.parse(store.get(k)); }catch(e){ return null; } },
  setJSON(k,v){ store.set(k,JSON.stringify(v)); }
};

const WM=n=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(n);

// ---------- Names ----------
// For comparing names: no case, accents, punctuation or hyphens ("Anker-Hansen", "Anker Hansen")
function norm(s){
  return s.toLowerCase().trim()
    .replace(/&/g,' og ')
    .replace(/æ/g,'ae').replace(/[øö]/g,'o').replace(/[åä]/g,'a')
    .replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
}
const normName=s=>norm(s.replace(/-/g,' '));

// ---------- Randomness ----------
// Every random choice the quizzes make goes through rnd(), so the daily quiz can swap in a seeded
// generator for a while (withSeed) and give everyone the same questions on the same day.
let rnd=Math.random;
function seedOf(str){ let h=2166136261; for(const ch of str){ h^=ch.codePointAt(0); h=Math.imul(h,16777619); } return h>>>0; }
function withSeed(seed, fn){
  let a=seed>>>0; const was=rnd;
  rnd=()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };   // mulberry32
  try{ return fn(); } finally{ rnd=was; }
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// k random indices into a list of n, other than cur: the wrong options
const otherIx=(n,cur,k=5)=>shuffle([...Array(n).keys()].filter(i=>i!==cur)).slice(0,k);

// ---------- Time ----------
// The quiz runs Wednesdays 19:00–22:00, Oslo time, whatever the visitor's own time zone.
const QUIZ_DAY=3, QUIZ_START=19, QUIZ_END=22;
const MONTHS=['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];

// The time comes from the server's clock, not the device's, which anyone can set: the Date header
// of a request for this page. Not plus Age: GitHub Pages' cache (Fastly) stamps Date when it answers,
// so adding how long the page had sat in the cache put the clock up to ten minutes ahead.
// performance.now() carries it on from there, since it doesn't move when the device's clock is
// changed. It is asked at start-up, each time the page comes back on screen (performance.now() may
// stand still while a phone sleeps) and each time Dagens kviss opens. Until the server has answered, serverNow() is the device's clock;
// opened as a local file there is no server, so the device's clock is used for good (for testing).
let serverClock=null;   // {at: server time in ms, perf: performance.now() at that moment}
async function syncClock(){
  if(location.protocol==='file:'){ serverClock={at:Date.now(),perf:performance.now()}; return true; }
  try{
    const r=await fetch(location.pathname+'?t='+performance.now(),{method:'HEAD',cache:'no-store'});
    const at=Date.parse(r.headers.get('Date'));
    if(!isNaN(at)) serverClock={at,perf:performance.now()};
  }catch(e){ /* offline: keep the clock from an earlier sync, if any */ }
  return !!serverClock;
}
const serverNow=()=>serverClock?serverClock.at+performance.now()-serverClock.perf:Date.now();

let osloFmt=null;
try{ osloFmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Oslo',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}); }catch(e){}
// Oslo wall-clock time at instant t, as if it were UTC (falls back to the device's own time zone)
function osloWall(t){
  if(!osloFmt){ const d=new Date(t); return t-d.getTimezoneOffset()*60000; }
  const p={}; osloFmt.formatToParts(new Date(t)).forEach(x=>p[x.type]=+x.value);
  return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)+t%1000;   // the parts stop at whole seconds
}
// The instant Oslo's clock shows wall time w (offset taken at the target, so DST changes are handled).
// Takes the same `now` as the caller: a second serverNow() a millisecond later would put the
// target a millisecond off, and the countdown would jump back and forth by a second.
function osloInstant(w,now){ const g=w-(osloWall(now)-now); return w-(osloWall(g)-g); }
// The instant of a time written 'YYYY-MM-DD HH:MM', Oslo time
const osloAt=(s,now)=>osloInstant(Date.parse(s.replace(' ','T')+'Z'),now);
// The date in Oslo at instant t, as 'YYYY-MM-DD'
const osloDay=t=>new Date(osloWall(t)).toISOString().slice(0,10);
// The break between seasons. From SEASON_OFF (Oslo time, after the last quiz of the season) the
// countdown is broken (countdown.js) until SEASON_ON, the date of the first quiz of the new season
// ('YYYY-MM-DD', at QUIZ_START), is set: then it counts down to that, and runs as usual from there.
// No quiz is on during the break. Next season's end: a new SEASON_OFF, and SEASON_ON back to null.
const SEASON_OFF='2026-11-25 22:00', SEASON_ON='2027-01-06';
// Test switches: ?pause puts the page in the break now, broken; ?pause=YYYY-MM-DD as if that were
// SEASON_ON. ?repair plays the repair of the broken countdown (countdown.js) on every load, as if
// SEASON_ON had just been set: to its date (?repair=YYYY-MM-DD), else a Wednesday six weeks ahead.
const SEASON_Q=new URLSearchParams(location.search), SEASON_REPAIR=SEASON_Q.has('repair');
const seasonSoon=()=>{ const d=new Date(Date.now()+42*864e5); d.setUTCDate(d.getUTCDate()+(QUIZ_DAY-d.getUTCDay()+7)%7); return d.toISOString().slice(0,10); };
const SEASON_TEST=SEASON_REPAIR?(SEASON_Q.get('repair')||seasonSoon()):SEASON_Q.get('pause');
const SEASON_NEXT=SEASON_TEST===null?SEASON_ON:/^\d{4}-\d\d-\d\d$/.test(SEASON_TEST)?SEASON_TEST:null;
const seasonOnAt=now=>osloAt(SEASON_NEXT+' '+String(QUIZ_START).padStart(2,'0')+':00',now);
// 'on' (the weekly quiz), 'broken' (break, next date unknown) or 'waiting' (break, next date set)
function seasonState(t){ return SEASON_TEST===null&&t<osloAt(SEASON_OFF,t)?'on':!SEASON_NEXT?'broken':t<seasonOnAt(t)?'waiting':'on'; }
// Wednesday 19–22 in Oslo: the quiz is on
function quizLive(t){ const d=new Date(osloWall(t)), h=d.getUTCHours(); return d.getUTCDay()===QUIZ_DAY&&h>=QUIZ_START&&h<QUIZ_END&&seasonState(t)==='on'; }

// ---------- Language ----------
// Bokmål or nynorsk, as picked in Innstillinger (localStorage 'lang'; none = bokmål). It is fixed
// for the life of the page: picking the other one reloads it. Text in the code and the data is
// written as L(bokmål, nynorsk). The markup is written in bokmål, with the nynorsk next to it:
// data-nn holds an element's inner HTML, and data-nn-<attribute> an attribute (data-nn-aria-label).
// The ads are not translated.
const LANG=store.get('lang')==='nn'?'nn':'nb';
const L=(nb,nn)=>LANG==='nn'?nn:nb;
if(LANG==='nn'){
  document.documentElement.lang='nn';
  document.querySelectorAll('title, body *').forEach(el=>{
    for(const a of [...el.attributes]) if(a.name.startsWith('data-nn-')) el.setAttribute(a.name.slice(8),a.value);
    if(el.hasAttribute('data-nn')) el.innerHTML=el.dataset.nn;
  });
}
// The weekdays differ (the months don't)
const WEEKDAYS=L(['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'],['søndag','måndag','tysdag','onsdag','torsdag','fredag','laurdag']);

// ---------- Modes ----------
// Every view but the home page registers itself with addMode(name, open, opts): its section in the
// markup is #<name>App, its address #<name>, and its button on the home page has
// data-mode="<name>". open() runs each time it is shown; opts.wide gives it the wide layout on
// desktop (Ukas prepp), and opts.newUntil ('YYYY-MM-DD HH:MM', Oslo time) puts «Ny» in the corner
// of its button until then (renderNewTags()). app.js switches between them (goMode()).
const MODES={};
const addMode=(name, open=()=>{}, opts={})=>{ MODES[name]={open, ...opts}; };

// ---------- Dagens kviss ----------
// Question sources for the mixed quiz ("Dagens kviss"), one per mode: MIX.<mode> = {label, deal(n)},
// where deal(n) returns n different questions in the shape quiz.js describes, made by the same
// function as the mode's own questions. A question may have a tag, an addition to the mode's name
// in the counter ("Bydelene, de nye fra 2028").
const MIX={};
