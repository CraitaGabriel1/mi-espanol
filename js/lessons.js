/* Primii pași: logica lecțiilor */
const ZERO_XP=20;
function zeroDone(){return Object.keys(S.zl||{}).length}
function zeroCard(){
 const n=zeroDone();if(n>=ZERO.length)return "";
 return '<div class="zero"><div class="qt"><h3 class="disp" style="font-size:22px">Primii pași: de la zero</h3><span class="chip">+'+ZERO_XP+' XP / lecție</span></div><p class="sub" style="margin:4px 0 10px">'+(n?'Continuă de unde ai rămas.':'N-ai auzit niciodată spaniolă? Începe de aici: 10 lecții de 5 minute, cu sunet și explicații în română.')+'</p><div class="dots">'+ZERO.map((z,i)=>'<i class="'+(i<n?'d':i===n?'c':'')+'"></i>').join("")+'</div><button class="play" data-g="zero" style="margin-top:12px">▶ Lecția '+(n+1)+': '+esc(ZERO[n].t)+'</button></div>'}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function zero(){
 S.zl=S.zl||{};const n=Math.min(zeroDone(),ZERO.length-1),L=ZERO[n];
 $("gtitle").textContent="Lecția "+(n+1)+" din "+ZERO.length;
 let step=0;
 function learn(){
  G.innerHTML='<div class="prog"><i style="width:10%"></i></div><h2 style="font-size:28px">'+esc(L.t)+'</h2><p>'+esc(L.i)+'</p><p class="sub">Atinge fiecare rând ca să-l auzi. Repetă-l cu voce tare.</p><div class="wl">'+L.x.map((x,i)=>'<div class="zl" data-say="'+esc(x[2])+'" data-i="'+i+'"><b style="font-size:20px">'+esc(x[0])+'</b> <span style="color:var(--xp)">▶</span><small>Se citește: '+esc(x[1])+' · <b style="color:var(--ink)">'+esc(x[3])+'</b>'+(x[2]!==x[0]?' · ex: '+esc(x[2]):'')+'</small></div>').join("")+'</div><div class="row"><button class="btn" id="zq" style="flex:1">Gata, fă-mi testul</button></div>';
  $("zq").onclick=quizZ}
 function quizZ(){
  const qs=shuffle(L.x).slice(0,Math.min(5,L.x.length)).map((x,i)=>{const others=shuffle(L.x.filter(y=>y!==x)).slice(0,3);const listen=i%2===1;const opts=shuffle([x,...others]);return {x,listen,opts}});
  let i=0,ok=0;
  function show(){
   const q=qs[i];
   G.innerHTML='<div class="prog"><i style="width:'+(20+i/qs.length*70)+'%"></i></div><p class="sub">Întrebarea '+(i+1)+' din '+qs.length+'</p>'
   +(q.listen?'<p class="big" style="font-size:22px">Ascultă. Ce ai auzit?</p><div class="row" style="justify-content:center"><button class="btn" data-say="'+esc(q.x[2])+'">▶ Ascultă</button></div>'+q.opts.map(o=>'<button class="opt" data-k="'+(o===q.x?1:0)+'">'+esc(o[2])+'</button>').join("")
    :'<p class="big" style="font-size:24px">Ce înseamnă „'+esc(q.x[2])+'”?</p>'+q.opts.map(o=>'<button class="opt" data-k="'+(o===q.x?1:0)+'">'+esc(o[3])+'</button>').join(""))+'<div id="zx"></div>';
   if(q.listen)speak(q.x[2],.9);
   G.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{G.querySelectorAll("[data-k]").forEach(x=>{x.disabled=true;if(x.dataset.k==="1")x.classList.add("ok")});
    if(b.dataset.k==="1")ok++;else b.classList.add("no");speak(q.x[2]);
    $("zx").innerHTML='<p class="sub">'+esc(q.x[2])+' = '+esc(q.x[3])+'</p><div class="row"><button class="btn" id="zn">'+(i<qs.length-1?'Următoarea':'Rezultat')+'</button></div>';
    $("zn").onclick=()=>{i++;if(i<qs.length)show();else end(ok,qs.length)}})}
  show()}
 function end(ok,tot){
  if(ok<Math.ceil(tot*.6)){G.innerHTML='<p class="big">'+ok+' din '+tot+'</p><p class="sub" style="text-align:center">Aproape! Ai nevoie de '+Math.ceil(tot*.6)+' ca să deblochezi lecția următoare. Mai ascultă o dată cuvintele.</p><div class="row" style="justify-content:center"><button class="btn" id="zr">Încă o dată</button></div>';$("zr").onclick=learn;return}
  const first=!S.zl[n];S.zl[n]=1;addWords(L.x.map(x=>({es:x[2],ro:x[3]})),"zero");
  G.innerHTML='<p class="big">'+ok+' din '+tot+' · ¡Muy bien!</p><p style="text-align:center">Ultimul pas: spune cu voce tare toate cuvintele lecției, fără să te uiți la traducere. Cuvintele au intrat în cartonașele tale, ca să le repeți.</p>';
  if(first){const k=today(),e={a:[],...(S.log[k]||{})};e.bx=(e.bx||0)+ZERO_XP;S.log[k]=e;if(!S.start||k<S.start)S.start=k;change(ZERO_XP);const b=document.createElement("div");b.className="done-box";b.innerHTML='<div class="big" style="margin:0 0 6px">+'+ZERO_XP+' XP</div><p style="margin:0 0 12px">'+(n<ZERO.length-1?'Ai deblocat lecția '+(n+2)+': '+esc(ZERO[n+1].t)+'.':'Ai terminat Primii pași! Acum ești gata de misiunile zilnice. Încearcă „Joc de rol”.')+'</p><div class="row" style="justify-content:center">'+(n<ZERO.length-1?'<button class="btn" id="znext">Lecția următoare</button>':'')+'<button class="btn ghost" id="gback2">Înapoi</button></div>';G.appendChild(b);
   if($("znext"))$("znext").onclick=()=>zero();$("gback2").onclick=()=>$("gclose").onclick()}
  else G.innerHTML+='<div class="row" style="justify-content:center"><button class="btn" id="gback2">Înapoi</button></div>',$("gback2").onclick=()=>$("gclose").onclick()}
 learn()}
