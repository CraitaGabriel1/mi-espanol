/* Conturi locale: fiecare persoană își face un cont (nume + PIN) pe telefon.
   Datele stau doar pe acest telefon; PIN-ul e păstrat ca hash SHA-256. */
const USERS_K="miespanol_users",CUR_K="miespanol_cur";
let CUR=null;
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
function users(){try{return JSON.parse(ls.get(USERS_K)||"[]")}catch(e){return []}}
function saveUsers(u){ls.set(USERS_K,JSON.stringify(u))}
function stateKey(){return "miespanol:u:"+CUR.id}
async function hashPin(id,pin){
 const data=new TextEncoder().encode("mi-espanol|"+id+"|"+pin);
 if(window.crypto&&crypto.subtle){const h=await crypto.subtle.digest("SHA-256",data);return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("")}
 let x=0;for(const b of data)x=(x*31+b)>>>0;return "f"+x.toString(16)}
function loginView(html){$("login").innerHTML='<div class="lbox"><div class="lhead">'+document.querySelector(".brand svg").outerHTML+'<h1 class="disp">Mi Español</h1><p class="sub">Spaniolă de la zero, ca într-un joc.</p></div>'+html+'</div>';$("login").hidden=false}
function showLogin(){
 const u=users();
 if(!u.length)return showSignup(true);
 loginView('<h2 class="disp" style="font-size:22px">Cine învață azi?</h2><div class="ulist">'+u.map(x=>'<button class="ubtn" data-u="'+esc(x.id)+'"><span class="av">'+esc(x.name.slice(0,1).toUpperCase())+'</span><span>'+esc(x.name)+'</span></button>').join("")+'</div><button class="btn ghost" id="lnew" style="width:100%;margin-top:12px">+ Cont nou</button>');
 document.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>showPin(u.find(x=>x.id===b.dataset.u)));
 $("lnew").onclick=()=>showSignup(false)}
function pinInput(id,label){return '<label for="'+id+'">'+label+'</label><input type="password" id="'+id+'" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" class="pin">'}
function showPin(u){
 loginView('<h2 class="disp" style="font-size:22px">Salut, '+esc(u.name)+'!</h2>'+pinInput("lpin","PIN-ul tău")+'<p class="lerr" id="lerr"></p><button class="btn" id="lgo" style="width:100%">Intră</button><button class="btn ghost" id="lback" style="width:100%;margin-top:8px">Înapoi</button>');
 $("lpin").focus();
 const go=async()=>{const h=await hashPin(u.id,$("lpin").value);if(h!==u.pin){$("lerr").textContent="PIN greșit. Mai încearcă.";$("lpin").value="";$("lpin").focus();return}enter(u)};
 $("lgo").onclick=go;$("lpin").onkeydown=e=>{if(e.key==="Enter")go()};$("lback").onclick=showLogin}
function showSignup(first){
 loginView('<h2 class="disp" style="font-size:22px">'+(first?'Bun venit! Fă-ți un cont':'Cont nou')+'</h2><label for="lname">Cum te cheamă?</label><input type="text" id="lname" maxlength="24" autocomplete="off">'+pinInput("lp1","Alege un PIN (4-6 cifre)")+pinInput("lp2","Repetă PIN-ul")+'<p class="lerr" id="lerr"></p><button class="btn" id="lmk" style="width:100%">Creează contul</button>'+(first?'':'<button class="btn ghost" id="lback" style="width:100%;margin-top:8px">Înapoi</button>')+'<p class="sub" style="margin-top:14px">Contul și progresul stau doar pe acest telefon. Pe un telefon nou îți faci cont nou și poți încărca o copie a progresului.</p>');
 $("lname").focus();if($("lback"))$("lback").onclick=showLogin;
 $("lmk").onclick=async()=>{
  const name=$("lname").value.trim(),p1=$("lp1").value,p2=$("lp2").value,u=users();
  if(!name)return $("lerr").textContent="Scrie-ți numele.";
  if(u.some(x=>x.name.toLowerCase()===name.toLowerCase()))return $("lerr").textContent="Există deja un cont cu numele ăsta.";
  if(!/^\d{4,6}$/.test(p1))return $("lerr").textContent="PIN-ul trebuie să aibă 4-6 cifre.";
  if(p1!==p2)return $("lerr").textContent="PIN-urile nu sunt la fel.";
  const id="u"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const user={id,name,pin:await hashPin(id,p1),created:new Date().toISOString()};
  // primul cont preia progresul vechi (de dinainte de conturi), dacă există
  const old=ls.get("miespanol");if(!u.length&&old){ls.set("miespanol:u:"+id,old);ls.del("miespanol")}
  u.push(user);saveUsers(u);enter(user)}}
function enter(u){
 CUR=u;ls.set(CUR_K,u.id);$("login").hidden=true;
 S={start:null,log:{},wk:{},err:[],words:{},zl:{}};view="hoy";sel=today();
 document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==="hoy"));for(const v of["hoy","plan","prog","err"])$("v-"+v).hidden=v!=="hoy";
 try{const o=JSON.parse(ls.get(stateKey())||"null");if(o&&o.log)load(o)}catch(e){}
 $("hello").textContent="· "+u.name;lastLv=level(totals());render();scrollTo(0,0)}
function logout(){CUR=null;ls.del(CUR_K);$("hello").textContent="";showLogin()}
function deleteAccount(){const u=users().filter(x=>x.id!==CUR.id);saveUsers(u);ls.del("miespanol:u:"+CUR.id);logout()}
function startAuth(){const id=ls.get(CUR_K),u=users().find(x=>x.id===id);if(u)enter(u);else showLogin()}
