const $=id=>document.getElementById(id),dialog=document.querySelector('dialog'),article=document.querySelector('article')
let s,sound=true,ctx,sel=null,picks=[],timer,busy=false,drag,paused=false
let local=false,seat=0,covered=false
const games=[]
try{
 local=localStorage.pastraMode==='shared'
 games[0]=JSON.parse(localStorage.pastra||'null')
 games[1]=JSON.parse(localStorage.pastraShared||'null')
 sound=localStorage.sound!=='off'
}catch{}
const fresh=!games[+local]
s=games[+local]||start({...defaults})
function save(){
 if(net)return persistRoom()
 games[+local]=s
 try{
  localStorage[local?'pastraShared':'pastra']=JSON.stringify(s)
  localStorage.pastraMode=local?'shared':'solo'
  localStorage.sound=sound?'on':'off'
 }catch{}
}
function player(p){if(net?.active)return p===seat?'You':'Friend';return local?'Player '+(p+1):p?'CPU':'You'}
function owner(p){return (net?.active?p===seat:!local&&!p)?'Your':player(p)+'’s'}
function switchMode(){
 if(busy||drag)return
 save()
 local=!local
 s=games[+local]||start({...s.opts})
 sel=null;picks=[];seat=0;covered=false;paused=false
 clearTimeout(timer)
 dialog.close()
 begin()
}
function handoff(){
 covered=true;seat=s.turn;sel=null;picks=[]
 render()
 document.querySelector('main').inert=true;$('handoff').hidden=false
 $('recipient').textContent=player(seat)
 $('lastPlay').textContent=s.log.length?describe(s.log[0]):'Round '+s.round+' · '+s.opts.size+' cards each'
 $('reveal').focus({preventScroll:true})
}
function reveal(){
 if(!covered||dialog.open)return
 covered=false
 document.querySelector('main').inert=false;$('handoff').hidden=true
 render()
 Array.from($('hand').children).forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(12%)'},{}],200,i*28))
}
function begin(){
 document.querySelector('main').inert=false;$('handoff').hidden=true
 if(local&&!s.done)return handoff()
 if(s.done){render();results()}else opening()
}
document.addEventListener('pointerdown',()=>{try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}},{passive:true})
function rustle(volume=1){
 if(!sound||!ctx)return
 let b=ctx.createBuffer(1,5600,44100),data=b.getChannelData(0)
 for(let i=1;i<data.length;i++)data[i]=data[i-1]*.76+(Math.random()-.5)*.13*volume*Math.sin(i*.00056)**3
 let src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start()
}
const paths=[
 'M50 0C38 22 4 39 4 61C4 82 28 91 46 73Q45 89 32 99H68Q55 89 54 73C72 91 96 82 96 61C96 39 62 22 50 0',
 'M50 94C34 74 3 54 3 30C3 4 33 -4 50 20C67 -4 97 4 97 30C97 54 66 74 50 94',
 'M50 2C29 2 18 24 33 43C8 35 -5 57 6 74C15 89 36 87 46 72Q45 89 32 99H68Q55 89 54 72C64 87 85 89 94 74C105 57 92 35 67 43C82 24 71 2 50 2',
 'M50 0L94 50 50 100 6 50Z'
]
function card(c){
 let value=label(c).slice(0,-1),shape=paths[suit(c)]
 // The rank ends by y=28. The small suit occupies y=34–47.
 let corner=`<path class="rank" d="${indices[value]}"/><path class="suit" transform="translate(11.5 34) scale(.13)" d="${shape}"/>`
 return `<button class="card ${suit(c)%2?'red':''}" data-c="${c}" aria-label="${value} of ${['spades','hearts','clubs','diamonds'][suit(c)]}"><svg aria-hidden="true" viewBox="0 0 100 140">${corner}<path transform="translate(27 47) scale(.46)" d="${shape}"/><g transform="rotate(180 50 70)">${corner}</g></svg></button>`
}
function drawPile(p,count){
 const el=$('won'+p)
 el.classList.toggle('empty',!count)
 el.setAttribute('aria-label',owner(p)+' captures, '+count+' cards. View pile')
 // Show each sheet for small stacks, then sample the edges of deeper piles.
 const sheets=Math.min(count,12)
 const depth=Math.min(25,Math.sqrt(count)*3.65)
 let layers=''
 for(let i=sheets-1;i>=0;i--){
  const d=depth*i/Math.max(1,sheets-1)
  layers+='<i style="transform:translate('+(-d*.52)+'%,'+d+'%) rotate('+(-.3*d)+'deg)"></i>'
 }
 el.innerHTML=layers+'<output>'+count+'</output>'
}
function inspectPile(p){
 const cards=s.won[p].slice().reverse()
 const text=cards.length?cards.length+' cards · '+s.sweeps[p]+' '+(s.sweeps[p]===1?'sweep':'sweeps')+' · '+total(breakdown(s,p))+(s.done?' round points':' points so far'):'Captured cards will stack here during the round.'
 const grid=cards.map(c=>card(c).replace('<button','<div role="img"').replace('</button>','</div>')).join('')
 show(owner(p)+' captures','<p>'+text+'</p><div class="collection">'+grid+'</div>'+btn('Scorecard','scores()')+btn('Back to game','dialog.close()',true))
}
async function collect(p,els){
 const pile=$('won'+p)
 const destination=rect(pile)
 let count=Number(pile.querySelector('output').textContent)
 const step=Math.min(55,260/els.length)
 const flights=els.map((el,i)=>{
  const box=rect(el)
  const copy=el.cloneNode(true)
  copy.className='card traveller'+(el.classList.contains('red')?' red':'')
  copy.style.cssText=`left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`
  copy.tabIndex=-1
  copy.setAttribute('aria-hidden','true')
  el.style.visibility='hidden'
  document.body.append(copy)
  const [x,y]=center(box),[u,v]=center(destination)
  const middle=`translate(${(u-x)*.47}px,${(v-y)*.47-22}px) scale(.8) rotateY(90deg)`
  return animate(copy,[
   {transform:'translate(0px,0px) scale(1) rotateY(0deg)'},
   {transform:middle,offset:.49},
   {transform:offset(destination,box)+' rotateY(180deg)'}
  ],485,i*step).then(()=>{
   copy.remove()
   drawPile(p,++count)
  })
 })
 rustle()
 await Promise.all(flights)
 await animate(pile.querySelector('output'),[{transform:'scale(1.16)'},{transform:'scale(1)'}],180)
}
function describe(m){
 return (m.sweep?'Pastra! ':'')+player(m.p)+(m.taken.length?' took '+m.taken.map(label).join(' ')+' with ':' played ')+label(m.c)
}
function layout(count){
 let w=document.body.clientWidth,h=document.body.clientHeight,portrait=w<=h,n=(typeof count==='number'?count:s.table.length)||1
 let tw=0
 for(let rows=1;rows<=5;rows++){
  let cols=Math.ceil(n/rows)
  tw=Math.max(tw,Math.min(w*(portrait?.195:.161),w*.915/(cols*1.135-.135),h*(portrait?.29:.302)/(1.4*rows+.135*(rows-1))))
 }
 let sizes={tw,bw:Math.min(h*.14,w*(portrait?.56:.52)/(.83*s.opts.size+.17)),hw:Math.min(h*(portrait?.145:s.opts.size===6?.15:.174),w*(portrait?.89:.58)/(1.017*s.opts.size-.017))}
 for(let [k,v] of Object.entries(sizes))document.body.style.setProperty('--'+k,v+'px')
}
function render(){
 layout();save()
 document.body.classList.toggle('reversed',seat===1)
 document.body.classList.toggle('shared',local)
 $('mode').textContent=local?'Two players':'Solo'
 if(net)networkLabel()
 $('progress').textContent='Round '+s.round+'  ·  Deal '+s.deal+' of '+24/s.opts.size
 $('hand').setAttribute('aria-label',owner(seat)+' cards')
 $('fan').setAttribute('aria-label',owner(1-seat)+' hand, '+s.hands[1-seat].length+' cards')
 for(let p of [0,1]){
  drawPile(p,s.won[p].length)
  let el=$(p===seat?'me':'opp'),name=player(p)
  el.classList.toggle('active',s.turn===p&&!s.done)
  el.innerHTML='<span>'+name+'</span><strong>'+s.scores[p]+'</strong>'
  el.setAttribute('aria-label',name+', '+s.scores[p]+' points. View scorecard')
 }
 $('fan').innerHTML=s.hands[1-seat].map(()=>'<div class="back"></div>').join('')
 $('hand').innerHTML=(covered?[]:s.hands[seat]).map(card).join('')
 Array.from($('hand').children).forEach((el,i,a)=>{
  let d=i-(a.length-1)/2
  el.style.setProperty('--angle',d*(a.length>4?4:5.6)+'deg')
  el.style.setProperty('--dy',d*d*(a.length>4?1.3:3)+'%')
 })
 $('table').innerHTML=s.table.map(card).join('')
 selection()
}
function groups(){return sel===null?[]:combinations(sel,s.table)}
function ready(){return sel!==null&&(!groups().length||valid(sel,picks,s.opts.multi))}
function selection(){
 let options=groups().flat()
 for(let el of document.querySelectorAll('section .card')){
  let c=+el.dataset.c,table=el.parentNode===$('table'),on=table?picks.includes(c):sel===c
  el.classList.toggle('selected',on)
  el.classList.toggle('option',!on&&options.includes(c))
  el.classList.toggle('muted',table&&options.length>0&&!options.includes(c))
  el.setAttribute('aria-pressed',on)
 }
 $('status').innerHTML=s.done?'<button class="primary" onclick="results()">Results</button>':sel===null?'':(ready()?'<button class="primary" onclick="commit()">'+(picks.length?'Capture':'Play')+'</button>':'<small>Choose cards for '+label(sel)+'</small>')+'<button onclick="cancelPick()">Cancel</button>'
}
function cancelPick(){sel=null;picks=[];selection()}
function pick(c){
 sel=c
 let opts=groups()
 picks=opts.length===1?opts[0].slice():[]
 if(opts.length>1&&s.opts.multi&&valid(c,s.table,true))picks=s.table.slice()
 selection()
}
function blocked(){return (net&&(!net.live||net.pending||!net.active))||busy||covered||s.turn!==seat||s.done||dialog.open}
$('hand').onclick=e=>{
 let b=e.target.closest('button')
 if(!b||blocked()||drag)return
 let c=+b.dataset.c
 if(c===sel)return cancelPick()
 rustle(.55);pick(c)
}
$('table').onclick=e=>{
 let b=e.target.closest('button')
 if(!b||blocked()||drag||sel===null||rank(sel)===11)return
 let c=+b.dataset.c
 if(!groups().some(g=>g.includes(c)))return
 if(picks.includes(c))picks=picks.filter(x=>x!==c)
 else if(!s.opts.multi&&!groups().some(g=>[c,...picks].every(x=>g.includes(x))))picks=[c]
 else picks.push(c)
 selection()
}
function commit(){if(!drag&&!blocked()&&ready())move(sel,picks)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.22,.74,.22,1)'
function animate(el,frames,duration,delay=0){
 if(reduce.matches)return Promise.resolve()
 let a=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
 return a.finished.catch(()=>{})
}
function rect(el){return el.getBoundingClientRect()}
function center(r){return [r.left+r.width/2,r.top+r.height/2]}
function offset(a,b){
 let [x,y]=center(a),[u,v]=center(b)
 return `translate(${x-u}px,${y-v}px) scale(${a.width/b.width})`
}
function snapshot(){
 return new Map(Array.from(document.querySelectorAll('section .card, .back'),el=>[el.dataset.c??'b'+Array.from(el.parentNode.children).indexOf(el),rect(el)]))
}
async function arrange(prev=new Map(),deal=false){
 let effects=[],i=0
 for(let area of ['table','fan','hand']){
  for(let [j,el] of Array.from($(area).children).entries()){
   let old=prev.get(el.dataset.c??'b'+j),end=rect(el)
   if(old&&!(deal&&area!=='table')){
    if(Math.abs(old.left-end.left)+Math.abs(old.top-end.top)+Math.abs(old.width-end.width)>1)
     effects.push(animate(el,[{transform:offset(old,end)},{}],275))
   }else if(deal){
    let order=area==='table'?i++:i+2*j+(area==='hand'?1:0)
    effects.push(animate(el,[{opacity:0,transform:`translate(${innerWidth*.9-end.x}px,${innerHeight*.48-end.y}px) rotate(14deg) scale(.68)`},{opacity:1,offset:.36},{}],365,order*48))
   }
  }
 }
 await Promise.all(effects)
}
function floating(c,r,width){
 let temp=document.createElement('div')
 temp.innerHTML=card(c)
 let el=temp.firstElementChild,[x,y]=center(r)
 el.classList.add('ghost');el.tabIndex=-1
 el.style.cssText=`left:${x-width/2}px;top:${y-width*.7}px;width:${width}px;transform:none`
 document.body.append(el)
 return el
}
$('hand').onpointerdown=e=>{
 let el=e.target.closest('.card')
 if(!el||blocked()||drag||!e.isPrimary||e.button!==0)return
 el.setPointerCapture(e.pointerId)
 drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,c:+el.dataset.c}
}
$('hand').onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.copy){
  if(Math.hypot(dx,dy)<9)return
  d.copy=floating(d.c,rect(d.el),d.el.offsetWidth)
  d.el.style.visibility='hidden'
  if(sel!==d.c)pick(d.c)
  rustle(.6)
 }
 d.copy.style.transform=`translate(${dx}px,${dy-10}px) rotate(-3deg)`
}
function drop(e){
 if(!drag||e.pointerId!==drag.id)return
 let d=drag;drag=null
 if(!d.copy)return
 let r=rect(d.copy)
 d.copy.remove();d.el.style.visibility=''
 let dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('#table .card')
 let above=e.clientY<rect($('hand')).top-8
 if(e.type==='pointerup'&&above&&e.clientY>=rect($('fan')).bottom&&!blocked()){
  if(dest&&!ready()){
   let matches=groups().filter(g=>g.includes(+dest.dataset.c))
   if(matches.length===1)picks=matches[0]
  }
  if(ready()&&(!dest||!picks.length||picks.includes(+dest.dataset.c)))return move(d.c,picks,r)
 }
 selection();animate(d.el,[{transform:offset(r,rect(d.el))},{}],230)
}
$('hand').onpointerup=$('hand').onpointercancel=drop
document.addEventListener('pointerup',e=>{
 if(drag?.copy){
  const stop=evt=>{evt.stopImmediatePropagation();evt.preventDefault()}
  window.addEventListener('click',stop,{capture:true,once:true})
  setTimeout(()=>window.removeEventListener('click',stop,true),100)
 }
},true)
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const findCard=(area,c)=>$(area).querySelector('[data-c="'+c+'"]')
async function move(c,taken,origin,remote=null){
 let p=s.turn,away=p!==seat,source=away?$('fan').lastElementChild:findCard('hand',c)
 if(!source||busy)return
 let prev=snapshot(),from=origin||rect(source),oldDeal=s.deal
 if(remote)s=remote
 else if(net?.guest){
  if(blocked())return
  net.pending={c,taken};heartbeat();networkLabel();return
 }else{
  if(!play(s,c,taken))return
  if(net){net.rev++;publishState()}
 }
 busy=true;save();rustle()
 let targets=taken.map(x=>findCard('table',x))
 let target=targets[0]||$('table')
 let w=parseFloat(document.body.style.getPropertyValue('--tw'))
 let [x,y]=center(rect(target))
 if(targets.length){[x,y]=center(rect(targets[Math.floor((targets.length-1)/2)]))}
 let end={left:x-w/2,top:y-w*.7,width:w,height:w*1.4}
 let ghost=floating(c,end,w)
 source.style.visibility='hidden'
 $('status').innerHTML=''
 if(!taken.length){
  sel=null;picks=[]
  let visible=s.done?[...Array.from($('table').children,el=>+el.dataset.c),c]:s.table
  layout(visible.length)
  $('table').innerHTML=visible.map(card).join('')
  $('hand').querySelector('.selected')?.classList.remove('selected')
  let slot=findCard('table',c)
  slot.style.visibility='hidden'
  end=rect(slot)
  let base=rect(ghost)
  let fly=animate(ghost,[{transform:offset(from,base)+(away?' rotateY(86deg)':'')},{transform:offset(end,base)}],345)
  ghost.style.transform=offset(end,base)
  await Promise.all([fly,arrange(prev)])
  slot.style.visibility=''

 }else{
  for(let el of targets)el.classList.add('selected')
  await animate(ghost,[{transform:offset(from,end)+(away?' rotateY(95deg)':' rotate(-4deg)')},{transform:'rotate(5deg) translate(12%,5%)'}],325)
  ghost.style.transform='rotate(5deg) translate(12%,5%)'
  if(s.log[0].sweep)$('notice').textContent='Pastra! +'+s.opts.sweep
  await sleep(away?480:120)
  await collect(p,[...targets,ghost])
  if(s.log[0].sweep)await sleep(300)
  $('notice').textContent=''
 }
 ghost.remove();sel=null;picks=[]
 let before=snapshot()
 if(s.done&&s.left){
  await sleep(260)
  await collect(s.last,Array.from($('table').children).filter(el=>!targets.includes(el)))
  await sleep(350)
 }
 if(local&&!s.done){busy=false;paused=false;return handoff()}
 render()
 await arrange(before,oldDeal!==s.deal)
 busy=false
 if(paused){paused=false;menu()}else schedule()
}
function schedule(){
 clearTimeout(timer)
 if(dialog.open||busy)return
 if(net){networkLabel();if(s.done)results();return}
 if(s.done)return results()
 if(local)return
 if(s.turn)timer=setTimeout(()=>move(...choose(s)),850)
}
window.onresize=layout
async function opening(){
 busy=true;render();await arrange(new Map(),true);busy=false
 if(paused){paused=false;menu()}else schedule()
}
function show(title,html){
 if(busy||drag)return
 clearTimeout(timer)
 article.innerHTML='<h2 id="title">'+title+'</h2>'+html
 if(!dialog.open)dialog.showModal()
 animate(article,[{opacity:.2,transform:'translateY(6px)'},{}],165)
 dialog.scrollTop=0
}
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>{if(net&&!net.active)return leaveRoom();if(!s.done)schedule()}
function btn(title,fn,primary=false){return '<button class="'+(primary?'primary':'')+'" onclick="'+fn+'">'+title+'</button>'}
function menu(){
 if(busy){paused=true;return}
 if(net)return roomMenu()
 show('Paused','<p>Round '+s.round+' · Deal '+s.deal+' of '+24/s.opts.size+' · First to '+s.opts.target+' · '+s.deck.length+' in deck'+'</p>'+btn(covered?'Back':'Resume','dialog.close()',true)+btn('Play online','onlineIntro()')+btn(local?(games[0]?'Resume solo game':'Play solo'):(games[1]?'Resume two players':'Two players · Pass & play'),'switchMode()')+btn('Scorecard','scores()')+btn('Move history','historyView()')+btn('How to play','rules()')+btn(sound?'Sound on':'Sound off','toggleSound()')+btn('New game & house rules','settings()'))
}
$('menu').onclick=menu
function rules(){
 let o=s.opts
 show('How to play',`<p>Reach <b>${o.target} points</b> to win. Both players get ${o.size} cards. Four start on the table. Play one card per turn. The first player alternates each round.</p>
 ${local?'<p><b>Pass and play.</b> Pass the device after each move. Tap Show my hand only when it’s your turn. Solo and shared games save separately.</p>':''}
 <p><b>Tap a card</b> in your hand. Choose matching table cards, then tap Capture. A single option is selected for you. Tap Play to leave a card that can’t capture. You can also drag a card to the table. If several matches are possible, select your group first.</p>
 <p><b>Match or add.</b> A 7 can take a 7 or a 3 and 4. Aces count as 1. Queens and Kings match their own rank only. ${o.multi?'You can take several separate matches with one card.':'Choose one matching card or group.'}</p>
 <p><b>Jacks</b> take the entire table. On an empty table they stay in play.</p>
 <p><b>Captured cards</b> stack beside each score. Tap a pile to inspect it. The score updates at the end of the round.</p>
 <p><b>Pastra!</b> Clear the table to earn ${o.sweep} points. Jacks and the final play of the round earn no sweep bonus.</p>
 <p>When both hands run out, deal again. After the last deal, leftover cards go to the last player to capture. Points are added at round end. A tie at the target means another round.</p>
 <p><b>Scoring</b><br>Most cards · ${o.majority} (tie earns 0)<br>Each Ace · ${o.ace}<br>Each Jack · ${o.jack}<br>10♦ · ${o.ten}<br>2♣ · ${o.two}</p>`+btn('Back to game','dialog.close()',true))
}
function historyView(){
 show('Move history',s.log.map(m=>'<div class="row"><small>Deal '+m.deal+'</small><span>'+describe(m)+'</span></div>').join('')||'<p>No moves yet this round.</p>')
}
function scoreTable(){
 let row=(a,b,c)=>'<div class="row"><span>'+a+'</span><span>'+b+'</span><span>'+c+'</span></div>'
 let x=breakdown(s,0),y=breakdown(s,1)
 return row('Round '+s.round,player(0),player(1))+row('Cards won',s.won[0].length,s.won[1].length)+row('Sweeps',...s.sweeps)+'<p><b>'+(s.done?'Round points':'Provisional points')+'</b></p>'+['Most cards','Aces','Jacks','10♦','2♣','Pastra'].map((a,i)=>row(a,x[i],y[i])).join('')+row('Round total',total(x),total(y))+row('<b>Match / '+s.opts.target+'</b>',...s.scores)
}
function scores(){if(s.done)return results();show('Scorecard',scoreTable()+btn('Resume','dialog.close()',true))}
$('opp').onclick=$('me').onclick=scores
function results(){
 show(s.over?player(+(s.scores[1]>s.scores[0]))+' won!':'Round complete',scoreTable()+(s.left?'<p>'+player(s.last)+' took'+' the last '+s.left+' table card'+(s.left===1?'':'s')+'.</p>':'')+(net?.guest?'<p>Waiting for the host to continue.</p>':btn(s.over?'Play again':'Next round','next()',true))+btn('Move history','historyView()')+(net?btn('Leave online game','leaveRoom()'):''))
}
function next(){if(net?.guest)return;s=start(s.opts,s.over?null:s);if(net){net.rev++;publishState()}sel=null;picks=[];dialog.close();begin()}
function settings(){
 const fields=[['level','CPU difficulty',[[0,'Relaxed'],[1,'Tactical']]],['size','Cards per hand',[4,6]],['target','Winning score',[31,51,61,100,101,151,201,251]],['multi','Multiple captures',[[1,'Allowed'],[0,'One group']]],['sweep','Pastra'],['majority','Most cards'],['ace','Each Ace'],['jack','Each Jack'],['ten','10♦'],['two','2♣']]
 show(local?'New two-player game':'New solo game',fields.filter(([k])=>!local||k!=='level').map(([key,name,options])=>'<label>'+name+'<select id="'+key+'">'+(options||[0,1,2,3,4,5,10,20]).map(v=>{
 let [val,title]=Array.isArray(v)?v:[v,v]
 return '<option value="'+val+'" '+(val===s.opts[key]?'selected':'')+'>'+title+'</option>'
 }).join('')+'</select></label>').join('')+'<p>Only the current '+(local?'two-player':'solo')+' match will be replaced.</p>'+btn('Start new game','restart()',true)+btn('Cancel','menu()'))
}
function restart(){
 let o={}
 for(let k in defaults)o[k]=$(k)?+$(k).value:s.opts[k]
 s=start(o);sel=null;picks=[];dialog.close();begin()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&local&&!s.done&&!covered&&!busy&&!drag)handoff()})
initOnline()
function toggleSound(){sound=!sound;rustle();save();menu()}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
