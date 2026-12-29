/* Portfolio offline packs. Saved assets are local to this browser / installed web app. */
(function(){
"use strict";
const BASE=new URL("./",location.href), ROOT="portfolio-pack:"+BASE.pathname+":";
const MARK=new URL("__portfolio_pack_complete__",BASE).href;
const FALLBACK=[{"id":"home","title":"Portfolio dashboard","prefix":null,"files":["app-update.js","apple-touch-icon.png","img/ancient-artefacts.jpg","img/ancient-egypt-cutaway.jpg","img/async-research-terminal.jpg","img/bodymap.jpg","img/warplane-blueprints.jpg","img/booklet.jpg","img/casefile.jpg","img/coin-collection.jpg","img/croydon.jpg","img/dinosauria.jpg","img/dots.jpg","img/evolution-booklet-v3.jpg","img/familytree.jpg","img/favicon-64.png","img/fd-emba-food-v3.jpg","img/fd-emba-v2.jpg","img/fd-emba.jpg","img/fd-tomb-v2.jpg","img/fd-tomb.jpg","img/gameshelf.jpg","img/hal.jpg","img/hellenika.jpg","img/homeground.jpg","img/icon-192.png","img/icon-512.png","img/icon-maskable-512.png","img/ironwake-trafalgar.jpg","img/ironwake.jpg","img/jabba-deck.jpg","img/jabbas-browser-history.jpg","img/kypros.jpg","img/monolith.png","img/mosaic-v11-game.jpg","img/mosaic.jpg","img/okcomputer.jpg","img/outofcharacter.jpg","img/pocketgarden.jpg","img/pyramids.jpg","img/signals.jpg","img/slipstream.jpg","img/syntax-cheat-sheet.jpg","img/syntax.jpg","img/theoria.jpg","img/tinythief.jpg","img/tripmap.jpg","img/twin-peaks-case-file.jpg","img/warfare.jpg","img/wegtown-icon.jpg","img/wegtown.jpg","index.html","manifest.webmanifest","old-trafford-explorer/model/aerial.jpg","sw.js","united-matchbook/cover.webp","offline-manager.js","img/yard-planner.jpg","img/pastra.png"],"bytes":4688018},{"id":"async","title":"A-Sync Research Terminal","prefix":"async-research-terminal/","files":["async-research-terminal/archive-v4.js","async-research-terminal/briefings.js","async-research-terminal/cartography-v3.js","async-research-terminal/comparison-v2.js","async-research-terminal/evidence-v4.js","async-research-terminal/evidence/async-logo.webp","async-research-terminal/evidence/autopsy-frame-30.webp","async-research-terminal/evidence/beck-score.webp","async-research-terminal/evidence/doe-tape-archive-emblem.webp","async-research-terminal/evidence/everything-frame-760.webp","async-research-terminal/evidence/everything-frame-930.webp","async-research-terminal/evidence/everything-frame-940.webp","async-research-terminal/evidence/fault-frame-20.webp","async-research-terminal/evidence/feature-trailer.webp","async-research-terminal/evidence/ff1-frame-210.webp","async-research-terminal/evidence/ff1-frame-490.webp","async-research-terminal/evidence/ff1-frame-525.webp","async-research-terminal/evidence/ff1-frame-55.webp","async-research-terminal/evidence/ff2-frame-40.webp","async-research-terminal/evidence/ff2-frame-505.webp","async-research-terminal/evidence/ff2-frame-600.webp","async-research-terminal/evidence/ff2-frame-620.webp","async-research-terminal/evidence/ff3-frame-1060.webp","async-research-terminal/evidence/ff3-frame-1150.webp","async-research-terminal/evidence/ff3-frame-1540.webp","async-research-terminal/evidence/ff3-frame-70.webp","async-research-terminal/evidence/first-frame-103.webp","async-research-terminal/evidence/first-frame-6.webp","async-research-terminal/evidence/info-frame-130.webp","async-research-terminal/evidence/info-frame-410.webp","async-research-terminal/evidence/info-frame-470.webp","async-research-terminal/evidence/lighting-frame-55.webp","async-research-terminal/evidence/lighting-survey-original.webp","async-research-terminal/evidence/missing-frame-10.webp","async-research-terminal/evidence/missing-frame-136.webp","async-research-terminal/evidence/missing-frame-18.webp","async-research-terminal/evidence/missing-frame-2.webp","async-research-terminal/evidence/missing-frame-28.webp","async-research-terminal/evidence/missing-frame-34.webp","async-research-terminal/evidence/motion-frame-220.webp","async-research-terminal/evidence/motion-frame-230.webp","async-research-terminal/evidence/motion-frame-240.webp","async-research-terminal/evidence/motion-frame-54.webp","async-research-terminal/evidence/motion-frame-64.webp","async-research-terminal/evidence/overflow-frame-77.webp","async-research-terminal/evidence/pit-frame-265.webp","async-research-terminal/evidence/pit-frame-310.webp","async-research-terminal/evidence/pit-frame-365.webp","async-research-terminal/evidence/pit-frame-555.webp","async-research-terminal/evidence/pit-frame-595.webp","async-research-terminal/evidence/pit-frame-650.webp","async-research-terminal/evidence/pit-frame-735.webp","async-research-terminal/evidence/present-frame-385.webp","async-research-terminal/evidence/present-frame-420.webp","async-research-terminal/evidence/recording-frame-66.webp","async-research-terminal/evidence/report-frame-330.webp","async-research-terminal/evidence/report-frame-340.webp","async-research-terminal/evidence/reunion-frame-145.webp","async-research-terminal/evidence/reunion-frame-425.webp","async-research-terminal/evidence/reunion-frame-640.webp","async-research-terminal/evidence/reunion-frame-675.webp","async-research-terminal/evidence/static-frame-100.webp","async-research-terminal/evidence/static-frame-212.webp","async-research-terminal/evidence/third-frame-41.webp","async-research-terminal/evidence/third-frame-84.webp","async-research-terminal/evidence/trailer-frame-116.webp","async-research-terminal/evidence/trailer-frame-28.webp","async-research-terminal/evidence/trailer-frame-70.webp","async-research-terminal/evidence/upload-archive.webp","async-research-terminal/evidence/upload-autopsy.webp","async-research-terminal/evidence/upload-car.webp","async-research-terminal/evidence/upload-damage.webp","async-research-terminal/evidence/upload-everything.webp","async-research-terminal/evidence/upload-fault.webp","async-research-terminal/evidence/upload-ff1.webp","async-research-terminal/evidence/upload-ff2.webp","async-research-terminal/evidence/upload-ff3.webp","async-research-terminal/evidence/upload-first.webp","async-research-terminal/evidence/upload-home.webp","async-research-terminal/evidence/upload-info.webp","async-research-terminal/evidence/upload-missing.webp","async-research-terminal/evidence/upload-motion.webp","async-research-terminal/evidence/upload-overflow.webp","async-research-terminal/evidence/upload-pit.webp","async-research-terminal/evidence/upload-present.webp","async-research-terminal/evidence/upload-proto.webp","async-research-terminal/evidence/upload-recording.webp","async-research-terminal/evidence/upload-remember.webp","async-research-terminal/evidence/upload-report.webp","async-research-terminal/evidence/upload-reunion.webp","async-research-terminal/evidence/upload-simpsons.webp","async-research-terminal/evidence/upload-static.webp","async-research-terminal/evidence/upload-third.webp","async-research-terminal/feature-v2.js","async-research-terminal/index.html","async-research-terminal/investigations.js","async-research-terminal/style-v14.css","async-research-terminal/survey.js","async-research-terminal/terminal-v12.js"],"bytes":1181578},{"id":"casefile","title":"Casefile","prefix":"casefile/","files":["casefile/index.html"],"bytes":71486},{"id":"matchbook","title":"United Matchbook","prefix":"united-matchbook/","files":["united-matchbook/app.js","united-matchbook/cover.webp","united-matchbook/icon.png","united-matchbook/icon.svg","united-matchbook/index.html","united-matchbook/manifest.webmanifest","united-matchbook/matches.js","united-matchbook/old-trafford.webp","united-matchbook/storage.js","united-matchbook/style.css"],"bytes":257012},{"id":"stadium","title":"Old Trafford Explorer","prefix":"old-trafford-explorer/","files":["old-trafford-explorer/favicon.png","old-trafford-explorer/index.html","old-trafford-explorer/model/aerial.jpg","old-trafford-explorer/model/pitchside.jpg","old-trafford-explorer/model/seats.bin.gz","old-trafford-explorer/model/stadium.glb.gz","old-trafford-explorer/model/stadium.json","old-trafford-explorer/old-trafford-aerial.jpg","old-trafford-explorer/stadium-model.js","old-trafford-explorer/style.css","old-trafford-explorer/vendor/BufferGeometryUtils.js","old-trafford-explorer/vendor/GLTFLoader.js","old-trafford-explorer/vendor/OrbitControls.js","old-trafford-explorer/vendor/SkeletonUtils.js","old-trafford-explorer/vendor/three.core.js","old-trafford-explorer/vendor/three.module.js","old-trafford-explorer/viewer.js"],"bytes":6693654},{"id":"wegtown","title":"George in WegTown II (both editions)","prefix":"games/","files":["games/wegtown-original/Background.png","games/wegtown-original/IMG_2974.R.wav","games/wegtown-original/avoid_alex_128.png","games/wegtown-original/avoid_jude_128.png","games/wegtown-original/avoid_marc_128.png","games/wegtown-original/avoid_vincent_128.png","games/wegtown-original/friend_ben_128.png","games/wegtown-original/friend_charlie_128.png","games/wegtown-original/friend_francesco_128.png","games/wegtown-original/friend_willy_128.png","games/wegtown-original/index.html","games/wegtown-original/me.png","games/wegtown-original/meeg_128.png","games/wegtown/index.html"],"bytes":5503255},{"id":"pastra","title":"Pastra","prefix":"pastra/","files":["pastra/back.svg","pastra/engine.js","pastra/game.js","pastra/icon.png","pastra/index.html","pastra/online.js","pastra/ranks.js","pastra/style.css","pastra/sw.js"],"bytes":59808}];
const API="https://api.github.com/repos/GeorgePhilippou/Portfolio/git/trees/main?recursive=1";
const homeExtra=["united-matchbook/cover.webp","old-trafford-explorer/model/aerial.jpg"];
const allowed=p=>typeof p==="string"&&!p.startsWith("/")&&!p.split("/").some(s=>s===".."||s==="."||s.startsWith("."))&&!/\.(md|txt)$/i.test(p);
const url=p=>new URL(p,BASE).href;
const $=id=>document.getElementById(id);
let catalog=FALLBACK.map(p=>({...p,version:null})), saved={}, busy=false, checked=false;
let cancelled=false, total=0, done=0;
const btn=$("offlineBtn"), dlg=$("offlineDialog"), body=$("offlineRows"), info=$("offlineInfo"), progress=$("offlineProgress"), prepare=$("offlineAll");
const supported="caches" in window && "serviceWorker" in navigator && location.protocol==="https:";
const groupFor=p=>p.links.some(([u])=>u==="async-research-terminal/")?"async":p.links.some(([u])=>u==="casefile/")?"casefile":p.links.some(([u])=>u==="united-matchbook/")?"matchbook":p.links.some(([u])=>u==="old-trafford-explorer/")?"stadium":p.links.some(([u])=>u==="games/wegtown-original/")?"wegtown":null;
const remote=$("offlineRemote");
ITEMS.filter(p=>!groupFor(p)).forEach(p=>{
 const row=document.createElement("div");row.className="off-remote-row";
 const name=document.createElement("span");name.textContent=p.title;row.append(name);
 const link=p.links.find(([u,n])=>/^https?:/.test(u)&&n!=="Code");
 if(link){const a=document.createElement("a");a.href=link[0];a.target="_blank";a.rel="noopener";a.textContent="Open separately";row.append(a)}
 else{const s=document.createElement("span");s.textContent="Not available here";row.append(s)}
 remote.append(row);
});
function status(s){info.textContent=s}
function size(n){return n>0?(n/1e6).toFixed(1)+" MB":"—"}
function draw(){
 body.replaceChildren();
 for(const p of catalog){
  const s=saved[p.id], stale=s&&p.version&&s.version!==p.version;
  const row=document.createElement("div");row.className="off-row";
  const name=document.createElement("div");const title=document.createElement("strong");title.textContent=p.title;
  const note=document.createElement("small");note.textContent=(s?(stale?"Update available":"Saved on this device")+" · "+new Date(s.time).toLocaleDateString("en-GB"):"Not downloaded")+" · "+size(p.bytes);
  name.append(title,note);const b=document.createElement("button");b.type="button";b.className="off-action";b.textContent=s?(stale?"Update":"Refresh"):"Download";
  b.disabled=busy||!supported||!navigator.onLine;b.onclick=()=>run([p.id],true);
  row.append(name,b);
  if(s){const del=document.createElement("button");del.type="button";del.className="off-remove";del.textContent="Remove";del.disabled=busy;del.onclick=async()=>{for(const k of await caches.keys())if(k.startsWith(ROOT+p.id+":"))await caches.delete(k);await scan();draw();status("Removed saved pack. Recently visited files may still be cached.")};row.append(del)}
  body.append(row);
 }
 prepare.disabled=busy||!supported||!navigator.onLine;
 prepare.textContent=Object.keys(saved).length?"Refresh all packs":"Download all packs";
 $("offlineCancel").hidden=!busy;
 const count=Object.keys(saved).length;btn.textContent=count?"Offline "+count+"/"+catalog.length:"Offline";
}
async function scan(){
 saved={};if(!supported)return;
 const names=(await caches.keys()).filter(n=>n.startsWith(ROOT)).sort().reverse();
 for(const n of names){try{const c=await caches.open(n),r=await c.match(MARK);if(!r)continue;const m=await r.json();if(saved[m.id])continue;
 // Confirm all files still exist rather than trusting a flag in localStorage.
 const keys=new Set((await c.keys()).map(k=>k.url));if(m.files.every(f=>keys.has(f)))saved[m.id]={...m,cache:n};
 }catch(e){}}
}
async function digest(buffer){const d=await crypto.subtle.digest("SHA-1",buffer);return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,"0")).join("")}
async function updateCatalog(){
 if(!navigator.onLine)return false;
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8000);
 try{
  const r=await fetch(API,{cache:"no-store",signal:ctl.signal});if(!r.ok)throw Error("catalog unavailable");
  const j=await r.json();if(j.truncated||!Array.isArray(j.tree))throw Error("incomplete catalog");
  const files=j.tree.filter(f=>f.type==="blob"&&allowed(f.path));
  const next=[];
  for(const p of FALLBACK){
   const group=files.filter(f=>p.prefix?f.path.startsWith(p.prefix):(!f.path.includes("/")||f.path.startsWith("img/")||homeExtra.includes(f.path)));
   if(!group.length||!p.files.every(f=>group.some(e=>e.path===f)||!files.some(e=>e.path===f)))throw Error("incomplete pack");
   if(p.id==="home"&&!group.some(f=>f.path==="offline-manager.js"))throw Error("new version not yet available");
   const version=await digest(new TextEncoder().encode(group.map(f=>f.path+":"+f.sha).sort().join("\n")));
   next.push({...p,files:group.map(f=>f.path),hashes:Object.fromEntries(group.map(f=>[f.path,f.sha])),bytes:group.reduce((a,f)=>a+f.size,0),version});
  }
  catalog=next;checked=true;return true;
 }catch(e){return false}finally{clearTimeout(timer)}
}
async function verify(response,sha){
 if(!sha)return;
 const bytes=await response.clone().arrayBuffer();
 const header=new TextEncoder().encode("blob "+bytes.byteLength+"\0");const all=new Uint8Array(header.length+bytes.byteLength);all.set(header);all.set(new Uint8Array(bytes),header.length);
 if(await digest(all)!==sha)throw Error("Website update still deploying. Try again shortly.");
}
async function savePack(p){
 const name=ROOT+p.id+":"+Date.now()+":"+Math.random().toString(36).slice(2);
 const cache=await caches.open(name);const keys=[];
 try{
  for(const f of p.files){
   if(cancelled)throw Error("Cancelled");
   const asset=url(f), u=new URL(asset);u.searchParams.set("__offline_pack","1");
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
   let response;try{response=await fetch(u.href,{cache:"reload",signal:ctl.signal})}finally{clearTimeout(timer)}
   if(!response.ok||response.redirected||response.type==="opaque")throw Error("Could not download "+f);
   await verify(response,p.hashes&&p.hashes[f]);
   await cache.put(asset,response.clone());keys.push(asset);
   if(f.endsWith("index.html")){const dir=url(f.slice(0,-"index.html".length));await cache.put(dir,response.clone());keys.push(dir)}
   done++;progress.value=done;status("Downloading "+p.title+" · "+done+" of "+total+" files");
  }
  if(cancelled)throw Error("Cancelled");
  await cache.put(MARK,new Response(JSON.stringify({id:p.id,version:p.version,time:Date.now(),files:keys}),{headers:{"Content-Type":"application/json"}}));
  // Only remove older packs once all files in the replacement have been verified.
  for(const k of await caches.keys())if(k.startsWith(ROOT+p.id+":")&&k!==name&&k<name)await caches.delete(k);
 }catch(e){await caches.delete(name);throw e}
}
async function run(ids,manual){
 if(busy||!supported||!navigator.onLine)return;
 busy=true;cancelled=false;draw();
 if(manual&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 status("Checking latest project files…");
 if(manual||!checked)await updateCatalog();
 const list=catalog.filter(p=>ids.includes(p.id));
 done=0;total=list.reduce((a,p)=>a+p.files.length,0);progress.max=Math.max(1,total);progress.value=0;progress.hidden=false;
 const errors=[];let success=0;
 try{for(const p of list){if(cancelled)break;try{await savePack(p);success++}catch(e){errors.push(p.title+": "+e.message)}await scan();draw()}}
 finally{busy=false;await scan();draw();progress.hidden=true;
 status(cancelled?"Download cancelled. Existing completed packs are kept.":errors.length?success+" saved; "+errors.join(" · "):success+" packs saved. Test in Airplane Mode before travelling.")}
}
async function refreshSaved(){
 if(busy||!supported||!navigator.onLine)return;
 await scan();if(!Object.keys(saved).length)return;
 const ok=await updateCatalog();if(!ok)return;
 const ids=catalog.filter(p=>saved[p.id]&&p.version!==saved[p.id].version).map(p=>p.id);
 if(ids.length&&!busy)await run(ids,false);else draw();
}
btn.onclick=async()=>{dlg.showModal();await scan();draw();if(!supported)status("Offline storage is unavailable in this browser. Open the published site in Safari.");else if(!navigator.onLine)status("You are offline. Saved packs remain available.");else if(!busy){status("Checking for updates…");const ok=await updateCatalog();if(!busy){draw();status(ok?"Choose what to download. External projects are listed below.":"Using the bundled file list; latest versions could not be checked.")}}};
$("offlineClose").onclick=()=>dlg.close();
$("offlineCancel").onclick=()=>{cancelled=true;status("Cancelling after the current file…")};
prepare.onclick=()=>run(catalog.map(p=>p.id),true);
const previous=window.APP_UPDATE||{};window.APP_UPDATE={...previous,canReload:()=>!busy&&(!previous.canReload||previous.canReload())};
window.addEventListener("online",()=>{draw();refreshSaved().catch(()=>{})});
window.addEventListener("offline",()=>{draw();if(!busy)status("You are offline. Saved packs remain available.")});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshSaved().catch(()=>{})});
if(supported){scan().then(draw).then(()=>setTimeout(()=>refreshSaved().catch(()=>{}),2500)).catch(()=>{})}else draw();
})();
