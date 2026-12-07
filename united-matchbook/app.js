'use strict';
const $=id=>document.getElementById(id);
const els={matches:$('matches'),stats:$('stats'),filter:$('filter'),side:$('side'),editor:$('editor'),detail:$('detail'),form:$('form'),status:$('status')};
let rows=[], current=null, photos=[], busy=false, processing=false;
const make=(tag,content,klass)=>{const e=document.createElement(tag);if(content!=null)e.textContent=content;if(klass)e.className=klass;return e;};
const button=(text,fn,cls)=>{const b=make('button',text,cls);b.type='button';b.onclick=fn;return b;};
const scoreOk=m=>m.gf!=null&&m.ga!=null;
const pens=m=>m.pf!=null&&m.pa!=null;
const result=m=>!scoreOk(m)?'':pens(m)?(m.pf>m.pa?'Win':'Loss'):m.gf===m.ga?'Draw':m.gf>m.ga?'Win':'Loss';
const resultTag=m=>result(m)+(pens(m)?' on pens':'');
const penScore=m=>m.pf+'–'+m.pa+' pens';
const scoreLabel=m=>m.date==='2025-03-02'&&m.opponent==='Fulham'&&pens(m)?'After extra time':pens(m)&&!(m.date==='2018-09-25'&&m.opponent==='Derby County')?'Before penalties':'Full time';
const score=m=>scoreOk(m)?m.gf+'–'+m.ga:'—';
const when=m=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(m.date+'T12:00:00Z'));
function toast(s){els.status.textContent=s;}

function render(){
 const results=rows.map(result);
 const home=rows.filter(m=>m.side==='Home').length, away=rows.filter(m=>m.side==='Away').length;
 const grounds=new Set(rows.map(m=>m.venue.trim().toLowerCase()).filter(Boolean));
 const stats=[[rows.length,'Attended'],[home+' / '+away,'Home / away'],[['Win','Draw','Loss'].map(x=>results.filter(y=>y===x).length).join(' / '),'W / D / L'],[grounds.size,'Grounds visited']];
 els.stats.replaceChildren(...stats.map(([x,l])=>{const e=make('div',null,'stat');e.append(make('b',x),make('span',l));return e;}));
 const q=els.filter.value.trim().toLowerCase(),side=els.side.value;
 const shown=rows.filter(m=>(!side||m.side===side)&&(!q||[m.opponent,m.venue,m.stand,m.competition].some(v=>v.toLowerCase().includes(q))));
 els.matches.replaceChildren(...shown.map(m=>{
  const card=button('',()=>openDetail(m),'card');
  const art=make('span',null,'card-art');
  if(m.photos.length){const img=make('img');img.loading='lazy';img.alt='';img.src=m.photos[0].data;art.append(img);}
  else {const stub=make('span',null,'ticket-stub');stub.append(make('b',m.side==='Away'?'AWAY':m.side==='Neutral'?'NEUTRAL':'UNITED'),make('small',m.venue==='Old Trafford'?'M16':'MATCHDAY'));art.append(stub);}
  const copy=make('span');copy.append(make('span',when(m),'card-date'),make('span','United vs '+m.opponent,'card-name'),make('span',[m.venue,m.competition].filter(Boolean).join(' · '),'subtext'));
  const tally=make('span');if(scoreOk(m))tally.append(make('span',scoreLabel(m)==='Full time'?'FT':scoreLabel(m)==='After extra time'?'AET':'MATCH','score-type'));
  tally.append(make('span',score(m),'score'));
  if(pens(m)) tally.append(make('span',penScore(m),'shootout'));
  tally.append(make('span',resultTag(m)||'No score','subtext result-label'));
  card.append(art,copy,tally);return card;
 }));
 if(!shown.length)els.matches.append(make('p',rows.length?'No matchdays match those filters.':'No matchdays yet. Log your first match to get started.','empty'));
}
async function load(){
 try{
  rows=await diaryStore.list();render();
  $('add').disabled=false;$('export').disabled=false;$('tools').hidden=false;
 }catch(e){els.matches.replaceChildren(make('p',e.message,'error'),button('Try again',load));}
}
function openDetail(m){
 const section=$('detail-body'), title=make('h2','United vs '+m.opponent);title.id='detail-heading';
 section.replaceChildren(title,make('p',[when(m),m.venue,m.competition].filter(Boolean).join(' · '),'detail-meta'),make('p',scoreOk(m)?score(m)+' · '+scoreLabel(m)+(pens(m)?'':' · '+result(m)):'Score not recorded','detail-score'));
 if(pens(m))section.append(make('p',(m.pf>m.pa?'United won ':'United lost ')+m.pf+'–'+m.pa+' on penalties','detail-pens'));
 if(m.source){const a=make('a','Match report');a.href=m.source;a.target='_blank';a.rel='noopener noreferrer';section.append(a);}
 const seating=[m.stand,m.block&&'Block '+m.block,m.row&&'Row '+m.row,m.seat&&'Seat '+m.seat].filter(Boolean);
 if(seating.length)section.append(make('p',seating.join(' · '),'detail-meta'));
 if(m.note)section.append(make('p',m.note,'memory'));
 if(m.photos.length){
  const gallery=make('div',null,'gallery');
  for(const [i,p] of m.photos.entries()){const a=make('a');a.href=p.data;a.download='Matchday photo '+(i+1)+'.jpg';const img=make('img');img.alt='Matchday photo '+(i+1);img.src=a.href;a.append(img);gallery.append(a);}
  section.append(gallery);
 }
 const actions=make('div',null,'actions');
 const remove=button('Remove match',()=>{
  if(!$('confirm-remove')){const prompt=make('p','Remove this match and its photos?');prompt.id='confirm-remove';actions.before(prompt);remove.textContent='Confirm removal';return;}
  remove.disabled=true;
  diaryStore.remove(m.id).then(async()=>{els.detail.close();await load();toast('Match removed.');}).catch(e=>{remove.disabled=false;const p=$('confirm-remove');p.textContent=e.message;});
 },'delete plain');
 actions.append(remove,button('Edit match',()=>{els.detail.close();openEditor(m);},'primary'));section.append(actions);
 els.detail.showModal();
}
function fill(data){
 for(const key of ['date','opponent','venue','side','competition','gf','ga','pf','pa','source','stand','block','row','seat','note'])els.form.elements[key].value=data?.[key]??'';
}
function openEditor(m){
 current=m?.id??null;photos=m?.photos.map(p=>({...p}))??[];
 els.form.reset();fill(m);$('form-error').textContent='';$('photo-status').textContent='';
 $('editor-title').textContent=m?'Edit match':'Log a match';
 drawPhotos();els.editor.showModal();
}
function drawPhotos(){
 $('photo-editor').replaceChildren(...photos.map((p,i)=>{
  const fig=make('figure'),img=make('img');img.src=p.data;img.alt='Selected photo '+(i+1);fig.append(img);
  if(i===0)fig.append(make('small','Cover photo'));
  else fig.append(button('Use as cover',()=>{if(!busy&&!processing){photos.splice(i,1);photos.unshift(p);drawPhotos();}}));
  const remove=button('Remove',()=>{if(!busy&&!processing){photos.splice(i,1);drawPhotos();}});
  remove.setAttribute('aria-label','Remove photo '+(i+1));fig.append(remove);return fig;
 }));
}
async function compress(file){
 const img=new Image(),url=URL.createObjectURL(file);
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not open that photo. Try a JPEG or PNG.'));img.src=url;});
  let size=1440;
  while(size>=650){
   const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
   const canvas=make('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.84,.72,.56]){const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=770000)return data;}
   size-=200;
  }
  throw Error('That photo is too large.');
 }finally{URL.revokeObjectURL(url);}
}
$('photos').onchange=async e=>{
 if(busy||processing)return;const input=e.target, files=Array.from(input.files);
 const capacity=8-photos.length;
 processing=true;$('save').disabled=true;$('photo-status').textContent='Preparing photos…';input.value='';
 const errors=[];
 try{for(const file of files.slice(0,capacity)){
  if(file.size>30*1024*1024){errors.push('One photo was over 30 MB and was skipped.');continue;}
  try{photos.push({id:crypto.randomUUID(),data:await compress(file)});}catch(err){errors.push(err.message);}
 }}finally{
  processing=false;$('save').disabled=false;if(files.length>capacity)errors.push('Only eight photos can be saved per match.');
  $('photo-status').textContent=[...new Set(errors)].join(' ');drawPhotos();
 }
};
els.form.onsubmit=async e=>{
 e.preventDefault();if(busy||processing)return;busy=true;$('save').disabled=true;$('form-error').textContent='';
 try{
  const data=Object.fromEntries(new FormData(els.form));data.photos=photos;
  const existing=rows.find(x=>x.date===data.date&&x.opponent.toLowerCase()===data.opponent.trim().toLowerCase());
  if(existing&&existing.id!==current)throw Error('That match is already in your diary. Edit the existing entry instead.');
  for(const key of ['gf','ga','pf','pa'])data[key]=data[key]===''?null:Number(data[key]);
  if((data.gf===null)!==(data.ga===null))throw Error('Enter both match scores, or leave both blank.');
  if((data.pf===null)!==(data.pa===null))throw Error('Enter both shootout scores, or leave both blank.');
  if(data.pf!==null&&(data.gf===null||data.gf!==data.ga||data.pf===data.pa))throw Error('A shootout needs a drawn match and a winning shootout score.');
  if(data.source&&!/^https?:\/\//i.test(data.source))throw Error('Use an https:// or http:// link for the match report.');
  for(const key of ['opponent','venue']){data[key]=data[key].trim();if(!data[key])throw Error('Enter the opponent and ground.');}
  const id=current??crypto.randomUUID();
  await diaryStore.put({id,...data});
  await load();
  els.editor.close();render();toast('Match saved.');
 }catch(err){$('form-error').textContent=err.message;}
 finally{busy=false;$('save').disabled=false;}
};
$('add').onclick=()=>openEditor();
els.filter.oninput=render;els.side.onchange=render;
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{if(!busy&&!processing)$(b.dataset.close).close();};
els.editor.addEventListener('cancel',e=>{if(busy||processing)e.preventDefault();});
$('export').onclick=async()=>{
 $('export').disabled=true;toast('Preparing your diary export…');
 try{
  const matches=rows;
  const blob=new Blob([JSON.stringify({format:'United Matchbook',version:1,matches},null,2)],{type:'application/json'});
  const a=make('a');a.href=URL.createObjectURL(blob);a.download='United Matchbook.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  toast('Diary export is ready.');
 }catch(e){toast(e.message);}
 finally{$('export').disabled=false;}
};
load();
