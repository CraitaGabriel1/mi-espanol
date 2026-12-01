/* Mi Español – logica principală: stare, XP, niveluri, ecrane */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const LEVELS=[["Principiante",0,"Primii pași"],["Explorador",400,"Te prezinți și comanzi o cafea"],["Turista",1000,"Supraviețuiești într-un oraș nou"],["Viajero",2000,"Te descurci la magazin și restaurant"],["Conversador",3500,"Povestești ce ai făcut"],["Aventurero",5500,"Înțelegi seriale cu subtitrări ES"],["Local",8000,"Conversații de 10 minute"],["Fluent",11000,"Faza 2: spre B1-B2"]];
const IC={
 video:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="#ff5c93"/><path d="M10 9l5 3-5 3z" fill="#fff"/></svg>',
 vocab:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3" fill="#ffc23d"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#2a1600" stroke-width="2" stroke-linecap="round"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v10H10l-5 4v-4H4z" fill="#36d9a0"/><circle cx="9" cy="10" r="1.3" fill="#0b3a2a"/><circle cx="12" cy="10" r="1.3" fill="#0b3a2a"/><circle cx="15" cy="10" r="1.3" fill="#0b3a2a"/></svg>',
 ex:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#8f7bff"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.2" fill="#fff"/></svg>',
 rev:'<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2-5" stroke="#5ec8ff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M4 3v5h5" stroke="#5ec8ff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 star:'<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" fill="#ffc23d"/></svg>',
 bolt:'<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ff5c93"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5L19 7" stroke="#0b3a2a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const ACTS=[{id:"video",ic:"video",t:"Video / serial",m:"15-20 min",xp:30},{id:"vocab",ic:"vocab",t:"Cuvinte noi",m:"10 min",xp:20},{id:"chat",ic:"chat",t:"Conversație cu AI",m:"10-15 min",xp:30},{id:"ex",ic:"ex",t:"Exerciții",m:"10 min",xp:20},{id:"rev",ic:"rev",t:"Recapitulare",m:"5 min",xp:10}];
const CH_XP=15,SHORT_XP=25,WCH_XP=50,ERR_XP=5;
const DAILY=["Spune cu voce tare 5 obiecte din cameră, în spaniolă.","Pune telefonul pe limba spaniolă pentru tot restul zilei.","Scrie 3 propoziții despre ziua de azi.","Ascultă melodia săptămânii de 2 ori și cântă refrenul.","Găsește un cuvânt nou într-un TikTok #learnspanish.","Vorbește singur 2 minute în spaniolă, despre orice.","Lipește post-it-uri în spaniolă pe 5 obiecte din casă.","Gândește în spaniolă în timp ce faci cafeaua.","Trimite-mi un mesaj doar în spaniolă.","Repetă (shadowing) 1 minut dintr-un video, imitând accentul.","Numără în spaniolă tot ce numeri azi.","Descrie ce porți azi: culori și haine.","Învață o expresie nativă și folosește-o de 3 ori.","Uită-te 5 minute la ceva fără subtitrări."];
let S={start:null,log:{},wk:{},err:[],words:{},zl:{}};
let view="hoy",sel=null;
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parse=k=>{const[a,b,c]=k.split("-").map(Number);return new Date(a,b-1,c)};
const addDays=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return key(d)};
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const today=()=>key(new Date());
sel=today();
const startK=()=>S.start||today();
const dayNo=k=>Math.max(1,diff(startK(),k)+1);
const weekOf=k=>Math.min(13,Math.floor((dayNo(k)-1)/7)+1);
const dayXP=e=>e?(e.short?SHORT_XP:0)+(e.a||[]).reduce((s,id)=>s+(ACTS.find(a=>a.id===id)?.xp||0),0)+(e.ch?CH_XP:0)+(e.bx||0):0;
const active=e=>!!e&&(e.short||(e.a&&e.a.length)||e.ch||e.bx>0);
function totals(){
 let xp=0;for(const k in S.log)xp+=dayXP(S.log[k]);
 for(const n in S.wk){const w=S.wk[n];xp+=(w.test||0)*10+(w.ch?WCH_XP:0)}
 xp+=S.err.length*ERR_XP;return xp}
function streak(){let k=today(),n=0;if(!active(S.log[k]))k=addDays(k,-1);while(active(S.log[k])){n++;k=addDays(k,-1)}return n}
function bestStreak(){const ks=Object.keys(S.log).filter(k=>active(S.log[k])).sort();let b=0,c=0,p=null;for(const k of ks){c=p&&diff(p,k)===1?c+1:1;b=Math.max(b,c);p=k}return b}
function level(xp){let i=0;LEVELS.forEach((l,j)=>{if(xp>=l[1])i=j});return i}
function count(id){let n=0;for(const k in S.log)if((S.log[k].a||[]).includes(id))n++;return n}

function renderTop(){
 const xp=totals(),i=level(xp),L=LEVELS[i],N=LEVELS[i+1];
 const p=N?Math.round((xp-L[1])/(N[1]-L[1])*100):100;
 $("lvnum").textContent=i+1;$("lvname").textContent=L[0];$("lvsub").textContent=L[2];
 $("badge").style.setProperty("--p",p);
 $("barfill").style.width=p+"%";
 $("bartxt").textContent=N?(xp-L[1])+" / "+(N[1]-L[1])+" XP":"Nivel maxim atins";
 $("total").textContent=xp.toLocaleString("ro-RO")+" XP total";
 $("nextlv").textContent=N?"Încă "+(N[1]-xp)+" XP până la "+N[0]:"¡Felicidades!";
 $("streak").textContent=streak();
 return i}

function detail(id,w,k){
 const d=dayNo(k);
 if(id==="video"){const x=w.watch[(d-1)%w.watch.length];return 'Azi: <a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+'</a>. Subtitrări în spaniolă'+(w.n<=4?' (română doar dacă te pierzi)':'')+'.'}
 if(id==="vocab")return 'Spune fiecare cuvânt cu voce tare și fă o propoziție cu el.<div class="words">'+w.vocab.map(v=>'<span>'+esc(v)+'</span>').join("")+'</div>';
 if(id==="chat")return 'Joc de rol cu AI, chiar aici: '+esc(w.speak);
 if(id==="ex"){const opts=['Melodia: <a href="'+esc(w.song[1])+'" target="_blank" rel="noopener">'+esc(w.song[0])+'</a>, apoi pe <a href="https://lyricstraining.com/" target="_blank" rel="noopener">LyricsTraining</a>.',esc(w.listen),'Gramatica săptămânii, în 5 propoziții proprii: '+esc(w.gram)];return opts[(d-1)%3]}
 if(id==="rev"){const prev=WEEKS.slice(0,w.n-1).flatMap(x=>x.vocab);const pool=prev.length?prev:w.vocab;const pick=[0,1,2,3].map(j=>pool[(d*7+j*5)%pool.length]);return 'Îți mai amintești? Spune ce înseamnă și folosește-le:<div class="words">'+[...new Set(pick)].map(v=>'<span>'+esc(v)+'</span>').join("")+'</div>'}
 return ""}

function quest(o){return '<div class="quest'+(o.on?' on':'')+(o.cls?' '+o.cls:'')+'"><div class="ico">'+o.icon+'</div><div class="qb"><div class="qt"><h3>'+esc(o.t)+'</h3><span class="chip">+'+o.xp+' XP</span></div><div class="qd">'+(o.m?esc(o.m)+' · ':'')+o.d+'</div>'+(o.g?'<div class="gbtns">'+o.g.map(g=>'<button class="play" data-g="'+g[0]+'">▶ '+esc(g[1])+'</button>').join("")+'</div>':'')+'</div><button class="check" aria-label="Bifează '+esc(o.t)+'" data-q="'+o.id+'">'+IC.check+'</button></div>'}

function renderHoy(){
 const k=sel,w=WEEKS[weekOf(k)-1],e=S.log[k]||{},d=dayNo(k),isT=k===today();
 const lbl=isT?"Azi":k===addDays(today(),-1)?"Ieri":parse(k).toLocaleDateString("ro-RO",{weekday:"long",day:"numeric",month:"short"});
 let h='<div class="daynav"><button id="prev" aria-label="Ziua anterioară">‹</button><div class="t"><b>'+esc(lbl)+' · Ziua '+Math.min(d,90)+' din 90</b><span class="sub">Săptămâna '+w.n+': '+esc(w.t)+'</span></div><button id="next" aria-label="Ziua următoare"'+(isT?' disabled':'')+'>›</button></div>';
 h+=zeroCard();
 h+='<div class="today-xp">Azi ai câștigat <b>'+dayXP(e)+' XP</b>. Apasă ▶ ca să joci o misiune, sau bifează cercul dacă ai făcut-o în altă parte.</div>';
 h+='<div class="sec">Misiunile zilei</div>';
 for(const a of ACTS)h+=quest({id:a.id,icon:IC[a.ic],t:a.t,m:a.m,xp:a.xp,on:(e.a||[]).includes(a.id),d:detail(a.id,w,k),g:GAMES[a.id]});
 h+='<div class="sec">Bonus</div>';
 h+=quest({id:"ch",icon:IC.star,t:"Provocarea zilei",xp:CH_XP,on:!!e.ch,d:esc(DAILY[(d-1)%DAILY.length])});
 h+=quest({id:"short",icon:IC.bolt,cls:"short",t:"Zi aglomerată? Varianta scurtă",m:"15 min",xp:SHORT_XP,on:!!e.short,d:"5 min video + 5 min cuvinte + 5 min recapitulare. Păstrează streak-ul."});
 $("v-hoy").innerHTML=h;
 $("prev").onclick=()=>{sel=addDays(sel,-1);renderHoy()};
 $("next").onclick=()=>{if(sel<today()){sel=addDays(sel,1);renderHoy()}};
}

function renderPlan(){
 const cw=weekOf(today()),L=x=>'<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+'</a>';
 const PH=[["1-4","Baza","A0 → A1",1,4],["5-8","Independent","A1",5,8],["9-13","Conversații","A1 → A2",9,13]];
 let h='<h2 style="font-size:28px;margin-top:18px">Planul pe scurt</h2><p class="sub">90 de zile, 3 etape, 13 săptămâni. Atinge o săptămână pentru detalii.</p>';
 h+='<div class="phases">'+PH.map(p=>'<div class="ph'+(cw>=p[3]&&cw<=p[4]?' on':'')+'"><b>'+p[1]+'</b><span>Săpt. '+p[0]+' · '+p[2]+'</span></div>').join("")+'</div>';
 for(const w of WEEKS){
  const t=S.wk[w.n]||{},days=weekRange(w.n).filter(k=>active(S.log[k])).length,st=w.n<cw?'past':w.n===cw?'cur':'';
  const boss=[4,8,13].includes(w.n);
  h+='<details class="wk '+st+'"'+(w.n===cw?' open':'')+'><summary><span class="num">'+(w.n<cw?'✓':w.n)+'</span><span style="flex:1"><b class="disp" style="font-size:18px">'+esc(w.t)+(boss?' <span class="boss">BOSS</span>':'')+'</b><br><span class="sub">'+esc(w.goals[0])+'</span></span><span class="wd">'+days+'/7</span></summary><div class="body">'
  +'<p><b>Înveți:</b> '+esc(w.gram.split(". ")[0].replace(/\.$/,""))+'</p>'
  +'<p><b>Vezi:</b> '+L(w.watch[0])+'</p>'
  +'<p><b>Asculți:</b> '+L(w.song)+'</p>'
  +'<p><b>Vorbești:</b> '+esc(w.speak)+'</p>'
  +'<p><b>Test:</b> '+esc(w.test)+(t.test!=null?' · scorul tău: '+t.test+'/10':'')+'</p>'
  +'<div class="words">'+w.vocab.slice(0,6).map(v=>'<span>'+esc(v)+'</span>').join("")+'</div></div></details>';
 }
 h+='<p class="sub" style="text-align:center">Planul complet, cu toate linkurile, e în documentul „Plan 90 de zile”.</p>';
 $("v-plan").innerHTML=h;
}

function weekRange(n){const s=addDays(startK(),(n-1)*7);return[...Array(7)].map((_,i)=>addDays(s,i))}
function renderProg(){
 const cw=weekOf(today()),days=weekRange(cw),prev=cw>1?weekRange(cw-1):[];
 const sum=ds=>ds.reduce((s,k)=>s+dayXP(S.log[k]),0),act=ds=>ds.filter(k=>active(S.log[k])).length,acts=ds=>ds.reduce((s,k)=>s+((S.log[k]||{}).a||[]).length,0);
 const wx=sum(days),px=sum(prev),w=WEEKS[cw-1],t=S.wk[cw]||{};
 let h='<h2 style="font-size:28px;margin-top:18px">Raportul săptămânii '+cw+'</h2><p class="sub">'+esc(w.t)+'</p>';
 h+='<div class="card"><div class="stats"><div class="stat"><b>'+wx+'</b><span>XP săptămâna asta</span></div><div class="stat"><b>'+act(days)+'/7</b><span>zile active</span></div><div class="stat"><b>'+acts(days)+'</b><span>misiuni făcute</span></div></div>';
 h+='<p class="sub" style="margin:10px 0 0">'+(cw===1?'Prima săptămână: fiecare zi contează.':(wx>=px?'Cu '+(wx-px)+' XP mai mult decât săptămâna trecută. ¡Muy bien!':'Cu '+(px-wx)+' XP sub săptămâna trecută. Mai ai timp să recuperezi.'))+'</p></div>';
 h+='<div class="card"><h3 style="font-size:20px">Testul și provocarea săptămânii</h3><p class="sub">'+esc(w.test)+' Fă testul cu mine în thread, apoi notează scorul.</p>';
 h+='<label class="sub" for="score">Scor: <b id="scv" style="color:var(--xp)">'+(t.test??0)+'</b>/10 (+10 XP pe punct)</label><input type="range" id="score" min="0" max="10" step="1" value="'+(t.test??0)+'"><button class="btn" id="saveScore">Salvează scorul</button>';
 h+='<p class="sub" style="margin:14px 0 6px">Provocare: '+esc(w.challenge)+'</p><button class="btn '+(t.ch?'':'ghost')+'" id="wch">'+(t.ch?'Făcută (+'+WCH_XP+' XP)':'Am făcut-o (+'+WCH_XP+' XP)')+'</button></div>';
 const td=today(),cells=[...Array(91)].map((_,i)=>{const k=addDays(startK(),i),x=dayXP(S.log[k]);return '<i class="'+(x>=100?'l3':x>=50?'l2':x>0?'l1':'')+(k===td?' now':'')+'" title="Ziua '+(i+1)+'"></i>'}).join("");
 h+='<div class="card"><h3 style="font-size:20px">Harta celor 90 de zile</h3><p class="sub">Fiecare coloană e o săptămână. Cea mai lungă serie: '+bestStreak()+' zile.</p><div class="map">'+cells+'</div><div class="legend"><span><i style="background:#ffffff12"></i>nimic</span><span><i style="background:#8c6a1d"></i>sub 50 XP</span><span><i style="background:#d39a24"></i>50-99</span><span><i style="background:var(--xp)"></i>100+</span></div></div>';
 const xp=totals(),li=level(xp);
 h+='<div class="card ladder"><h3 style="font-size:20px;margin-bottom:6px">Niveluri</h3>'+LEVELS.map((l,i)=>'<div class="'+(i===li?'cur':i<li?'got':'')+'"><span>'+(i+1)+'. '+esc(l[0])+'</span><span>'+l[1].toLocaleString("ro-RO")+' XP</span></div>').join("")+'</div>';
 const B=[["1","Primer paso","Prima misiune",Object.keys(S.log).some(k=>active(S.log[k]))],["7","Racha 7","7 zile la rând",bestStreak()>=7],["30","Racha 30","30 de zile la rând",bestStreak()>=30],["90","Racha 90","90 de zile la rând",bestStreak()>=90],["20","Cinéfilo","20 sesiuni video",count("video")>=20],["20","Charlatán","20 conversații AI",count("chat")>=20],["B1","Boss 1","Test săpt. 4 ≥ 7",(S.wk[4]?.test||0)>=7],["B2","Boss 2","Test săpt. 8 ≥ 7",(S.wk[8]?.test||0)>=7],["B3","Boss final","Test săpt. 13 ≥ 7",(S.wk[13]?.test||0)>=7],["1K","Mil","1.000 XP",xp>=1000],["5K","Cinco mil","5.000 XP",xp>=5000],["10","Detective","10 greșeli notate",S.err.length>=10],["0","De la cero","Primii pași gata",Object.keys(S.zl||{}).length>=10]];
 h+='<div class="card"><h3 style="font-size:20px;margin-bottom:10px">Insigne</h3><div class="badges">'+B.map(b=>'<div class="bd'+(b[3]?' got':'')+'"><b>'+b[0]+'</b>'+esc(b[1])+'<br><span class="sub" style="font-size:11px">'+esc(b[2])+'</span></div>').join("")+'</div></div>';
 $("v-prog").innerHTML=h;
 $("score").oninput=e=>$("scv").textContent=e.target.value;
 $("saveScore").onclick=e=>{const v=+$("score").value,o=S.wk[cw]||{},old=o.test||0;S.wk[cw]={...o,test:v};change((v-old)*10,e);renderProg()};
 $("wch").onclick=e=>{const o=S.wk[cw]||{};S.wk[cw]={...o,ch:!o.ch};change(o.ch?-WCH_XP:WCH_XP,e);renderProg()};
}

function renderErr(){
 const l=S.err.slice().reverse();
 $("errList").innerHTML=l.length?l.map((x,i)=>'<div class="err"><p>'+esc(x.t)+'<small>'+esc(x.d)+'</small></p><button aria-label="Șterge" data-del="'+(S.err.length-1-i)+'">×</button></div>').join(""):'<p class="sub" style="margin:0">Încă nicio greșeală notată. Prima apare sigur în prima conversație, și e perfect normal.</p>';
}

function render(){renderTop();({hoy:renderHoy,plan:renderPlan,prog:renderProg,err:renderErr})[view]()}

let lastLv=0;
function pop(txt,ev){const p=document.createElement("div");p.className="pop";p.textContent=txt;const r=ev?.target?.getBoundingClientRect?.();p.style.left=((r?r.left:innerWidth/2)-20)+"px";p.style.top=((r?r.top:innerHeight/2)-10)+"px";document.body.appendChild(p);setTimeout(()=>p.remove(),1000)}
function change(delta,ev){
 if(delta>0)pop("+"+delta+" XP",ev);
 const lv=renderTop();
 if(lv>lastLv){const o=document.createElement("div");o.className="lvup";o.innerHTML='<div><div class="sub">¡Nivel nuevo!</div><h2>'+esc(LEVELS[lv][0])+'</h2><p class="sub">'+esc(LEVELS[lv][2])+'</p><button class="btn">¡Vamos!</button></div>';o.onclick=()=>o.remove();document.body.appendChild(o)}
 lastLv=lv;save()}

document.addEventListener("click",ev=>{
 const q=ev.target.closest("[data-q]");
 const gb=ev.target.closest("[data-g]");if(gb){openGame(gb.dataset.g);return}
 if(q){const id=q.dataset.q,k=sel,e={a:[],...(S.log[k]||{})};let d=0;
  if(id==="ch"){e.ch=!e.ch;d=e.ch?CH_XP:-CH_XP}
  else if(id==="short"){e.short=!e.short;d=e.short?SHORT_XP:-SHORT_XP}
  else{const a=ACTS.find(x=>x.id===id),has=e.a.includes(id);e.a=has?e.a.filter(x=>x!==id):[...e.a,id];d=has?-a.xp:a.xp}
  S.log[k]=e;if(!S.start||k<S.start)S.start=k;change(d,ev);renderHoy();return}
 const del=ev.target.closest("[data-del]");
 if(del){S.err.splice(+del.dataset.del,1);change(-ERR_XP);renderErr();return}
 const tb=ev.target.closest(".tabs button");
 if(tb){view=tb.dataset.v;document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b===tb));for(const v of["hoy","plan","prog","err"])$("v-"+v).hidden=v!==view;render();scrollTo(0,0)}
});
$("errAdd").onclick=ev=>{const t=$("errIn").value.trim();if(!t)return;S.err.push({t,d:new Date().toLocaleDateString("ro-RO")});$("errIn").value="";change(ERR_XP,ev);renderErr()};
