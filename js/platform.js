/* Platformă: AI (Claude, opțional, cu cheia ta API) + voce (Web Speech API) */
const KEY_K="miespanol_apikey";
let AI=null,TTS=null,DIC=null;
function getKey(){try{return localStorage.getItem(KEY_K)||""}catch(e){return ""}}
function setupAI(){
 const key=getKey();if(!key){AI=null;return}
 let clientP=null;
 const client=()=>clientP||(clientP=import("https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk/+esm").then(m=>new (m.default||m.Anthropic)({apiKey:key,dangerouslyAllowBrowser:true})));
 async function text(input,opts){
  let c;try{c=await client()}catch(e){throw{code:"offline",message:"Nu pot încărca SDK-ul (ești offline?)"}}
  const messages=typeof input==="string"?[{role:"user",content:input}]:input;
  let r;
  try{r=await c.beta.messages.create({model:"claude-opus-5-5",max_tokens:4000,output_config:{effort:"low"},betas:["server-side-fallback-2026-07-01"],fallbacks:"default",system:"Ești profesorul de spaniolă din aplicația Mi Español. Răspunde DOAR cu JSON valid, fără alt text.",messages},{signal:opts&&opts.signal})}
  catch(e){const s=e&&e.status;throw{code:s===401?"bad_key":s===429?"rate_limited":(e&&e.name==="APIUserAbortError")?"cancelled":"network",message:String(e&&e.message||e)}}
  if(r.stop_reason==="refusal")throw{code:"refusal"};
  return r.content.filter(b=>b.type==="text").map(b=>b.text).join("")}
 AI={json:async(input,opts)=>{const t=await text(input,opts);const m=t.match(/[\[{][\s\S]*[\]}]/);if(!m)throw{code:"bad_json"};return JSON.parse(m[0])}}
}
setupAI();
(function(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
 let rec=null,fin=()=>{},st=()=>{};
 DIC={onFinal:f=>{fin=f},onState:f=>{st=f},
  start:async()=>{rec=new SR();rec.lang="es-MX";rec.interimResults=false;rec.onresult=e=>{for(const r of e.results)if(r.isFinal)fin({text:r[0].transcript})};rec.onend=()=>st({state:"idle"});rec.onerror=()=>st({state:"idle"});rec.start();st({state:"listening"})},
  stop:async()=>{if(rec)rec.stop()}}})();
