/* Jocurile interactive: ce ai reținut, joc de rol, dictare, quiz, cartonașe */
const GAMES={video:[["rec-video","Ce ai reținut?"]],vocab:[["quiz","Quiz de cuvinte"]],chat:[["chat","Joc de rol"]],ex:[["dict","Dictare audio"],["rec-song","Melodia"]],rev:[["cards","Cartonașe"]]};
const G=$("gbody");
function wk(){return WEEKS[weekOf(sel)-1]}
function ctx(){const w=wk(),old=WEEKS.slice(0,w.n-1).flatMap(x=>x.vocab).slice(-30);return 'Elevul este român și învață spaniolă latino-americană de la zero. E în săptămâna '+w.n+' din 13 (nivel aproximativ '+(w.n<=4?'A0-A1':w.n<=8?'A1':'A1-A2')+'), tema „'+w.t+'”. Vocabularul săptămânii: '+w.vocab.join(", ")+'. Gramatica săptămânii: '+w.gram+(old.length?' Cuvinte învățate deja: '+old.join(", ")+'.':'')}
function aiErr(e){const c=e&&e.code;if(c==="unavailable"&&window.STANDALONE)return "AI-ul nu e activat. Adaugă cheia ta API în tabul Progres, la Setări. Până atunci poți bifa misiunea manual.";if(c==="bad_key")return "Cheia API nu e validă. Verific-o în Progres → Setări.";return c==="not_granted"?"Nu ai permis aplicației să folosească Claude. Poți bifa misiunea manual sau poți permite din meniul Permissions al paginii.":c==="rate_limited"?"Prea multe cereri deodată. Încearcă din nou peste un minut.":"Nu am putut contacta AI-ul acum ("+(c||"eroare")+"). Încearcă din nou."}
async function ask(prompt,tier){if(!AI)throw{code:"unavailable"};return AI.json(prompt,{modelTier:tier||"quick",cache:false})}
function speak(t,rate){
 if(TTS){TTS.speak(t,{language:"es-MX",rate:rate||1}).catch(()=>webSpeak(t,rate));return}
 webSpeak(t,rate)}
function webSpeak(t,rate){try{const u=new SpeechSynthesisUtterance(t);u.lang="es-MX";u.rate=(rate||1)*.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function openGame(id){
 const w=wk(),names={"rec-video":"Ce ai reținut?","rec-song":"Melodia săptămânii",quiz:"Quiz de cuvinte",chat:"Joc de rol",dict:"Dictare audio",cards:"Cartonașe",zero:"Primii pași"};
 $("gtitle").textContent=names[id];$("game").hidden=false;document.body.style.overflow="hidden";$("game").scrollTop=0;
 ({"rec-video":()=>recall("video"),"rec-song":()=>recall("song"),quiz,chat,dict,cards,zero})[id]()}
$("gclose").onclick=()=>{$("game").hidden=true;document.body.style.overflow="";chatCtl?.abort();renderHoy();renderTop()};
function finish(act,bonus,msg){
 const k=sel,e={a:[],...(S.log[k]||{})};let d=bonus||0;
 if(!e.a.includes(act)){e.a=[...e.a,ACTS.find(a=>a.id===act).id];d+=ACTS.find(a=>a.id===act).xp}
 e.bx=(e.bx||0)+(bonus||0);S.log[k]=e;if(!S.start||k<S.start)S.start=k;
 change(d);$("man")?.parentElement.remove();
 const b=document.createElement("div");b.className="done-box";b.innerHTML='<div class="big" style="margin:0 0 6px">+'+d+' XP</div><p style="margin:0 0 12px">'+esc(msg||"Misiune completă. ¡Muy bien!")+'</p><button class="btn" id="gback">Înapoi la misiuni</button>';
 G.appendChild(b);b.scrollIntoView({behavior:"smooth"});$("gback").onclick=()=>$("gclose").onclick()}
function addWords(list,src){const due=today();for(const x of list||[]){if(!x||!x.es)continue;const k=String(x.es).trim().toLowerCase();if(k&&!S.words[k])S.words[k]={es:String(x.es),ro:String(x.ro||""),box:0,due,src}}}
function addMistakes(list){for(const m of list||[]){if(!m||!m.wrong||!m.right)continue;const t=m.wrong+" → "+m.right+(m.why?" ("+m.why+")":"");if(!S.err.some(x=>x.t===t))S.err.push({t,d:new Date().toLocaleDateString("ro-RO"),auto:1})}}
function manual(act){return '<div class="row"><button class="btn ghost" id="man">Am făcut-o fără AI (bifează)</button></div>'}
function bindManual(act){const m=$("man");if(m)m.onclick=()=>finish(act,0,"Bifată manual.")}

/* 1. Recall after a video or a song */
function recall(kind){
 const w=wk(),d=dayNo(sel),src=kind==="song"?w.song:w.watch[(d-1)%w.watch.length],act=kind==="song"?"ex":"video";
 G.innerHTML='<p class="sub">'+(kind==="song"?'Ascultă melodia de 2-3 ori':'Uită-te 15-20 de minute')+' la <a href="'+esc(src[1])+'" target="_blank" rel="noopener">'+esc(src[0])+'</a>, apoi întoarce-te aici. Nu te uita în notițe: scrie ce ți-a rămas în minte.</p>'
 +'<label for="rw">Ce cuvinte sau expresii ai reținut?</label><textarea id="rw" placeholder="ex: hola, ¿qué tal?, me llamo, gracias..."></textarea>'
 +'<label for="rs">'+(kind==="song"?'Despre ce crezi că e melodia?':'Ce s-a întâmplat?')+' (1-3 propoziții, în spaniolă dacă poți, altfel în română)</label><textarea id="rs"></textarea>'
 +'<div class="row"><button class="btn" id="rgo">Verifică cu AI</button></div><div id="rout"></div>'+manual(act);
 bindManual(act);
 $("rgo").onclick=async()=>{
  const words=$("rw").value.trim(),sum=$("rs").value.trim();if(!words){$("rw").focus();return}
  $("rgo").disabled=true;$("rout").innerHTML='<p class="think">Profesorul citește... (prima dată aplicația îți cere voie să folosească Claude)</p>';
  try{
   const r=await ask('Ești profesorul de spaniolă al elevului: prietenos, energic, exigent când trebuie. '+ctx()+' Elevul tocmai '+(kind==="song"?'a ascultat melodia':'a urmărit')+' „'+src[0]+'”. Cuvintele și expresiile pe care spune că le-a reținut: """'+words+'""". Ce crede că s-a întâmplat / despre ce e: """'+(sum||"(nimic)")+'""". Verifică fiecare cuvânt (scriere, accente, sens) și dă traducerea în română. Corectează rezumatul dacă e în spaniolă, sau spune-l în spaniolă simplă dacă e în română. Dacă știi conținutul, spune-i dacă a înțeles bine. Răspunde DOAR cu JSON de forma {"words":[{"es":"forma corectă","ro":"traducere","ok":true,"note":"scurt, în română, doar dacă era greșit"}],"summary_es":"rezumatul corectat, în spaniolă simplă","comment_es":"1-2 propoziții de încurajare în spaniolă simplă","comment_ro":"traducerea comentariului","extra":[{"es":"cuvânt util legat de conținut","ro":"traducere"}],"question_es":"o întrebare simplă în spaniolă despre ce a văzut/ascultat","mistakes":[{"wrong":"ce a greșit","right":"corect","why":"de ce, în română"}],"bonus":15}. "extra" are exact 3 elemente; "bonus" e între 5 și 30, după efort și corectitudine.',"default");
   const ws=(r.words||[]).map(x=>'<div class="'+(x.ok?'':'bad')+'"><b>'+esc(x.es)+'</b> <button class="spk" data-say="'+esc(x.es)+'">▶</button><small>'+esc(x.ro)+(x.note?' · '+esc(x.note):'')+'</small></div>').join("");
   const ex=(r.extra||[]).map(x=>'<div><b>'+esc(x.es)+'</b> <button class="spk" data-say="'+esc(x.es)+'">▶</button><small>'+esc(x.ro)+'</small></div>').join("");
   $("rout").innerHTML='<h3 style="margin-top:16px">Cuvintele tale</h3><div class="wl">'+ws+'</div>'
   +(r.summary_es?'<h3 style="margin-top:16px">Rezumatul, în spaniolă</h3><p>'+esc(r.summary_es)+' <button class="spk" data-say="'+esc(r.summary_es)+'">▶ ascultă</button></p>':'')
   +'<p><b>'+esc(r.comment_es||"")+'</b><br><span class="sub">'+esc(r.comment_ro||"")+'</span></p>'
   +'<h3>3 cuvinte noi pentru tine</h3><div class="wl">'+ex+'</div>'
   +(r.question_es?'<label for="qa">Pregunta: '+esc(r.question_es)+'</label><input type="text" id="qa" placeholder="Răspunde în spaniolă..."><div class="row"><button class="btn" id="qgo">Trimite răspunsul (+5 XP)</button><button class="btn ghost" id="qskip">Termină misiunea</button></div><div id="qout"></div>':'<div class="row"><button class="btn" id="qskip">Termină misiunea</button></div>');
   addWords([...(r.words||[]),...(r.extra||[])],kind);addMistakes(r.mistakes);save();
   const bonus=Math.max(0,Math.min(30,+r.bonus||10));
   $("qskip").onclick=()=>{$("qskip").disabled=true;finish(act,bonus,"Bonus pentru memorie: +"+bonus+" XP.")};
   if($("qgo"))$("qgo").onclick=async()=>{const a=$("qa").value.trim();if(!a)return;$("qgo").disabled=true;$("qout").innerHTML='<p class="think">...</p>';
    try{const q=await ask('Profesor de spaniolă. '+ctx()+' Ai întrebat: „'+r.question_es+'”. Elevul a răspuns: """'+a+'""". Răspunde DOAR JSON: {"reply_es":"reacție naturală scurtă în spaniolă","reply_ro":"traducere","fix":"forma corectă a răspunsului dacă avea greșeli, altfel \\"\\"","why":"explicație scurtă în română sau \\"\\""}');
     $("qout").innerHTML='<p><b>'+esc(q.reply_es||"")+'</b><br><span class="sub">'+esc(q.reply_ro||"")+'</span>'+(q.fix?'<br><span style="color:#ffb3cd">Corect: '+esc(q.fix)+(q.why?' ('+esc(q.why)+')':'')+'</span>':'')+'</p>';
     if(q.fix)addMistakes([{wrong:a,right:q.fix,why:q.why}]);finish(act,bonus+5,"Memorie + răspuns: +"+(bonus+5)+" XP bonus.");$("qskip").remove()}
    catch(e){$("qout").innerHTML='<p class="sub">'+esc(aiErr(e))+'</p>';$("qgo").disabled=false}};
  }catch(e){$("rout").innerHTML='<p class="sub">'+esc(aiErr(e))+'</p>';$("rgo").disabled=false}}}

/* 2. Role-play chat */
let chatCtl=null;
function chat(){
 const w=wk();let turns=[],n=0,doneC=false;
 const RULES='Joc de rol pentru învățarea spaniolei. '+ctx()+' Scenariul: '+w.speak+' Tu joci celălalt personaj: latino-american, natural, cald, cu umor. Reguli: scrie DOAR în spaniolă, foarte simplu pentru nivelul lui, 1-2 propoziții scurte, folosește vocabularul săptămânii și expresii native, încheie mereu cu o întrebare. Nu traduce totul. La fiecare mesaj al elevului verifică greșelile (gramatică, ortografie, cuvinte românești). Răspunde DOAR cu JSON: {"reply":"replica ta în spaniolă","hint_ro":"un indiciu scurt în română DOAR dacă elevul pare blocat sau a scris în română, altfel \\"\\"","corrections":[{"wrong":"ce a scris greșit","right":"forma corectă","why":"explicație foarte scurtă în română"}]}. Fără greșeli: corrections este []. Când primești START, deschide tu scena cu prima replică.';
 G.innerHTML='<p class="sub">Scena: '+esc(w.speak)+' Scrie în spaniolă cât poți. Dacă te blochezi, scrie în română și primești un indiciu. 6 replici = misiune completă.</p><div class="msgs" id="msgs"></div><div class="compose"><input type="text" id="cin" placeholder="Escribe en español..." autocomplete="off"><button class="btn ghost" id="cmic" hidden aria-label="Dictează">Voce</button><button class="btn" id="csend">Trimite</button></div>'+manual("chat");
 bindManual("chat");
 const box=$("msgs");
 const add=(cls,html)=>{const m=document.createElement("div");m.className="msg "+cls;m.innerHTML=html;box.appendChild(m);m.scrollIntoView({block:"end"});return m};
 async function turn(text){
  if(text){turns.push({role:"user",content:text});add("me",esc(text))}
  const m=add("ai",'<span class="think">...</span>');$("csend").disabled=true;
  chatCtl=new AbortController();
  try{
   if(!AI)throw{code:"unavailable"};
   const r=await AI.json([{role:"user",content:RULES+"\n\nSTART"},...turns.slice(1)],{modelTier:"quick",cache:false,signal:chatCtl.signal});
   if(!turns.length)turns.push({role:"user",content:"START"});
   turns.push({role:"assistant",content:JSON.stringify(r)});
   const fx=(r.corrections||[]).map(c=>'<span class="fix">✎ '+esc(c.wrong)+' → <b>'+esc(c.right)+'</b> · '+esc(c.why||"")+'</span>').join("");
   m.innerHTML=esc(r.reply||"")+' <button class="spk" data-say="'+esc(r.reply||"")+'">▶</button>'+(r.hint_ro?'<span class="hint">Indiciu: '+esc(r.hint_ro)+'</span>':'')+fx;
   addMistakes(r.corrections);addWords((r.corrections||[]).map(c=>({es:c.right,ro:c.why})),"chat");save();
   if(text){n++;if(n>=6&&!doneC){doneC=true;finish("chat",10,"6 replici în spaniolă! Bonus +10 XP. Poți continua conversația cât vrei.")}}
  }catch(e){m.innerHTML='<span class="sub">'+esc(e.code==="cancelled"?"Oprit.":aiErr(e))+'</span>';if(text)turns.pop()}
  $("csend").disabled=false;$("cin").focus()}
 $("csend").onclick=()=>{const t=$("cin").value.trim();if(!t)return;$("cin").value="";turn(t)};
 $("cin").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("csend").onclick()}};
 if(DIC){const b=$("cmic");b.hidden=false;let on=false;DIC.onFinal(({text})=>{$("cin").value=($("cin").value+" "+text).trim()});DIC.onState(({state})=>{on=state==="listening";b.textContent=on?"Stop":"Voce"});
  b.onclick=()=>{if(on){DIC.stop().catch(()=>{});return}DIC.start().catch(()=>{b.hidden=true})}}
 turn(null)}

/* 3. Dictation */
async function dict(){
 const w=wk();
 G.innerHTML='<p class="think">Pregătesc 5 propoziții pentru tine...</p>';
 let items;
 try{items=await ask(ctx()+' Creează 5 propoziții scurte (3-8 cuvinte) pentru o dictare audio, în spaniolă latino naturală, cu vocabularul și gramatica săptămânii, de la ușor la mai greu. Răspunde DOAR cu JSON: [{"es":"propoziția","ro":"traducerea"}]');if(!Array.isArray(items)||!items.length)throw 0}
 catch(e){items=w.vocab.slice(0,5).map(v=>({es:v.split(" / ")[0],ro:""}))}
 items=items.slice(0,5);let i=0,score=0;
 const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-zñ0-9 ]/g," ").replace(/\s+/g," ").trim();
 function show(){
  const it=items[i];
  G.innerHTML='<div class="prog"><i style="width:'+(i/items.length*100)+'%"></i></div><p class="sub">Propoziția '+(i+1)+' din '+items.length+'. Ascult-o și scrie exact ce auzi.</p><div class="row" style="justify-content:center"><button class="btn" id="pl">▶ Ascultă</button><button class="btn ghost" id="pls">Mai încet</button></div><label for="din">Ce ai auzit?</label><input type="text" id="din" autocomplete="off" autocapitalize="off"><div class="row"><button class="btn" id="dck">Verifică</button></div><div id="dout"></div>';
  $("pl").onclick=()=>speak(it.es,1);$("pls").onclick=()=>speak(it.es,.7);
  $("din").onkeydown=e=>{if(e.key==="Enter")$("dck").onclick()};
  $("dck").onclick=()=>{
   const a=norm($("din").value).split(" ").filter(Boolean),t=norm(it.es).split(" ");
   const okw=t.map(x=>a.includes(x));const pct=okw.filter(Boolean).length/t.length;score+=pct;
   const exact=$("din").value.trim().replace(/[.!?¡¿,]/g,"").toLowerCase()===it.es.trim().replace(/[.!?¡¿,]/g,"").toLowerCase();
   const shown=it.es.split(/\s+/).map((x,j)=>'<span class="'+(okw[j]?'g':'r')+'">'+esc(x)+'</span>').join(" ");
   $("dout").innerHTML='<p class="diff big" style="font-size:22px">'+shown+'</p><p class="sub">'+(it.ro?esc(it.ro)+' · ':'')+Math.round(pct*100)+'% corect'+(pct===1&&!exact?' · atenție la accente și semne':'')+'</p><div class="row"><button class="btn" id="dn">'+(i<items.length-1?'Următoarea':'Rezultat')+'</button></div>';
   $("dck").disabled=true;
   $("dn").onclick=()=>{i++;if(i<items.length)show();else{const b=Math.round(score/items.length*20);G.innerHTML='<p class="big">'+Math.round(score/items.length*100)+'% la dictare</p>';finish("ex",b,"Bonus pentru urechea ta: +"+b+" XP.")}}};
  speak(it.es,1)}
 show()}

/* 4. Vocabulary quiz */
async function quiz(){
 const w=wk();G.innerHTML='<p class="think">Pregătesc quiz-ul...</p>';
 let qs;
 try{qs=await ask(ctx()+' Creează un quiz de 6 întrebări din vocabularul săptămânii (1-2 din cuvintele învățate deja, dacă există). Variază: ce înseamnă (spaniolă→română), cum spui (română→spaniolă), completează propoziția. Răspunde DOAR cu JSON: [{"q":"întrebarea în română, cu textul spaniol între ghilimele","say":"textul spaniol de citit cu voce tare","options":["a","b","c","d"],"answer":0,"explain":"o propoziție exemplu în spaniolă — traducerea ei"}]');if(!Array.isArray(qs)||!qs.length)throw 0}
 catch(e){G.innerHTML='<p class="sub">'+esc(aiErr(e))+'</p><p>Fără AI, spune cu voce tare fiecare cuvânt și fă o propoziție cu el:</p><div class="words">'+w.vocab.map(v=>'<span>'+esc(v)+'</span>').join("")+'</div>'+manual("vocab");bindManual("vocab");return}
 let i=0,ok=0;
 function show(){
  const q=qs[i];
  G.innerHTML='<div class="prog"><i style="width:'+(i/qs.length*100)+'%"></i></div><p class="sub">Întrebarea '+(i+1)+' din '+qs.length+' · '+ok+' corecte</p><p class="big" style="font-size:22px">'+esc(q.q)+'</p>'+(q.say?'<div class="row" style="justify-content:center"><button class="spk" data-say="'+esc(q.say)+'">▶ ascultă</button></div>':'')+(q.options||[]).map((o,j)=>'<button class="opt" data-o="'+j+'">'+esc(o)+'</button>').join("")+'<div id="qx"></div>';
  G.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{
   const j=+b.dataset.o,right=+q.answer;G.querySelectorAll("[data-o]").forEach(x=>{x.disabled=true;if(+x.dataset.o===right)x.classList.add("ok")});
   if(j===right)ok++;else b.classList.add("no");if(q.say)speak(q.say);
   $("qx").innerHTML='<p class="sub">'+esc(q.explain||"")+'</p><div class="row"><button class="btn" id="qn">'+(i<qs.length-1?'Următoarea':'Rezultat')+'</button></div>';
   $("qn").onclick=()=>{i++;if(i<qs.length)show();else{G.innerHTML='<p class="big">'+ok+' din '+qs.length+'</p>';finish("vocab",ok*2,"Bonus: +"+ok*2+" XP pentru răspunsurile corecte.")}}})}
 show()}

/* 5. Spaced-repetition cards */
function cards(){
 const w=wk(),t=today();
 if(Object.keys(S.words).length<5){addWords(WEEKS.slice(0,w.n).flatMap(x=>x.vocab).map(v=>({es:v,ro:""})),"plan");save()}
 const STEP=[1,3,7,14,30];
 let due=Object.values(S.words).filter(x=>x.due<=t).sort((a,b)=>a.box-b.box).slice(0,12);
 if(!due.length){G.innerHTML='<p class="big">Nimic de repetat azi</p><p class="sub" style="text-align:center">Toate cuvintele tale sunt programate pentru zilele următoare. Ai '+Object.keys(S.words).length+' cuvinte în colecție.</p>';finish("rev",0,"Recapitulare la zi.");return}
 let i=0,known=0;
 function show(){
  const c=due[i];let flipped=false;
  G.innerHTML='<div class="prog"><i style="width:'+(i/due.length*100)+'%"></i></div><p class="sub">Cartonașul '+(i+1)+' din '+due.length+'. Spune ce înseamnă și fă o propoziție, apoi întoarce-l.</p><div class="flash" id="fc"><div><div class="big" style="margin:0">'+esc(c.es)+'</div><span class="sub">atinge ca să întorci</span></div></div><div class="row" id="fb" hidden><button class="btn ghost" id="no" style="flex:1">Nu știam</button><button class="btn" id="yes" style="flex:1">Știam</button></div>';
  speak(c.es);
  $("fc").onclick=()=>{if(flipped)return;flipped=true;$("fc").innerHTML='<div><div class="big" style="margin:0 0 8px">'+esc(c.es)+'</div><p>'+esc(c.ro||"Fă o propoziție cu el, cu voce tare.")+'</p></div>';$("fb").hidden=false};
  const next=k=>{c.box=k?Math.min(c.box+1,4):0;c.due=addDays(t,k?STEP[c.box]:1);if(k)known++;i++;save();if(i<due.length)show();else{G.innerHTML='<p class="big">'+known+' din '+due.length+' știute</p><p class="sub" style="text-align:center">Cele pe care nu le știai revin mâine. Cele știute revin peste 1, 3, 7, 14, apoi 30 de zile.</p>';finish("rev",known,"Bonus: +"+known+" XP.")}};
  $("no").onclick=()=>next(false);$("yes").onclick=()=>next(true)}
 show()}
document.addEventListener("click",e=>{const s=e.target.closest("[data-say]");if(s){e.stopPropagation();speak(s.dataset.say)}},true);
