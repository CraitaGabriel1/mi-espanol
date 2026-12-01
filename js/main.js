/* Pornire: salvare locală, setări, offline */
let timer=null;
function save(){clearTimeout(timer);timer=setTimeout(()=>{if(!CUR)return;try{localStorage.setItem(stateKey(),JSON.stringify(S));$("savenote").textContent="Salvat pe acest telefon · "+new Date().toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"})}catch(e){$("savenote").textContent="Nu pot salva (memorie plină sau mod privat)."}},300)}
function load(o){if(o&&o.log){S={start:o.start||null,log:o.log||{},wk:o.wk||{},err:o.err||[],words:o.words||{},zl:o.zl||{}};lastLv=level(totals());render()}}
const _renderProg=renderProg;
renderProg=function(){_renderProg();
 const c=document.createElement("div");c.className="card";
 c.innerHTML='<h3 style="font-size:20px">Contul tău</h3><p class="sub">Conectat ca <b style="color:var(--ink)">'+esc(CUR?CUR.name:"")+'</b>. Contul și progresul stau doar pe acest telefon.</p><div class="row"><button class="btn ghost" id="lout">Schimbă contul / Ieși</button><button class="btn ghost" id="ldel">Șterge contul</button></div><h3 style="font-size:20px;margin-top:18px">Setări</h3><label class="sub" for="apikey" style="display:block;margin:8px 0 6px">Cheia API Claude (pentru jocurile cu AI). Rămâne doar pe acest telefon.</label><input type="password" id="apikey" autocomplete="off" style="width:100%;min-height:48px;border-radius:12px;border:2px solid var(--line);background:#0d0a26;color:var(--ink);font:16px Nunito,sans-serif;padding:0 12px"><div class="row"><button class="btn" id="keysave">Salvează cheia</button><button class="btn ghost" id="keydel">Șterge cheia</button></div><p class="sub" id="keyst"></p><h3 style="font-size:18px;margin-top:16px">Progresul tău</h3><p class="sub">Fă o copie din când în când, sau mută progresul pe alt telefon.</p><div class="row"><a class="btn ghost" id="exp" style="display:inline-grid;place-items:center;text-decoration:none">Descarcă o copie</a><label class="btn ghost" style="display:inline-grid;place-items:center">Încarcă o copie<input type="file" id="imp" accept="application/json" hidden></label></div>';
 $("v-prog").appendChild(c);
 $("lout").onclick=logout;
 let sure=false;$("ldel").onclick=()=>{if(!sure){sure=true;$("ldel").textContent="Sigur? Apasă din nou (se pierde tot progresul)";return}deleteAccount()};
 const k=getKey();$("keyst").textContent=k?"AI activ (cheie salvată: …"+k.slice(-4)+")":"AI inactiv. Jocurile cu AI cer o cheie de la platform.claude.com.";
 $("keysave").onclick=()=>{const v=$("apikey").value.trim();if(!v)return;try{localStorage.setItem(KEY_K,v)}catch(e){}setupAI();$("apikey").value="";renderProg()};
 $("keydel").onclick=()=>{try{localStorage.removeItem(KEY_K)}catch(e){}setupAI();renderProg()};
 const blob=new Blob([JSON.stringify(S)],{type:"application/json"});$("exp").href=URL.createObjectURL(blob);$("exp").download="mi-espanol-"+(CUR?CUR.name:"progres")+"-"+today()+".json";
 $("imp").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!o.log)throw 0;load(o);save();renderProg()}catch(err){$("keyst").textContent="Fișierul nu e o copie validă."}}};
startAuth();
$("savenote").textContent="Progresul se salvează pe acest telefon.";
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
