// The link fragment contains a private key. The relay only sees a random
// room address and authenticated ciphertext. Never publish retained messages.
let net=null
const enc=new TextEncoder(),dec=new TextDecoder()
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('')
const inviteToken=()=>/^#play=[a-f0-9]{96}$/.test(location.hash)?location.hash.slice(6):null
const sessionKey='pastra.online.v1'
function restoreRoom(){
 try{return JSON.parse(sessionStorage.getItem(sessionKey))}catch{return null}
}
function persistRoom(){
 if(!net||!net.active)return
 const {token,guest,id,peer,rev}=net
 try{sessionStorage.setItem(sessionKey,JSON.stringify({token,guest,id,peer,rev,state:s}))}catch{}
}

// MQTT 3.1.1 over a binary WebSocket. Clean sessions and QoS 0. The game
// acknowledges moves by revision and reconciles missed messages on heartbeat.
function relay(room,onPacket){
 const topic='pastra/v1/'+room.token.slice(0,32)
 const textField=value=>[0,value.length,...enc.encode(value)]
 const socket=new WebSocket('wss://broker.emqx.io:8084/mqtt','mqtt')
 socket.binaryType='arraybuffer'
 let buffer=new Uint8Array(),ready=false
 function frame(header,body){
  if(socket.readyState!==1)return
  let size=body.length,bytes=[header]
  do{const digit=size%128;size=Math.floor(size/128);bytes.push(digit+(size?128:0))}while(size)
  socket.send(new Uint8Array([...bytes,...body]))
 }
 socket.onopen=()=>frame(16,[...textField('MQTT'),4,2,0,45,...textField('p'+randomHex(10))])
 socket.onmessage=event=>{
  if(room!==net||room.pipe?.socket!==socket)return
  const chunk=new Uint8Array(event.data)
  if(chunk.length+buffer.length>65536)return socket.close()
  buffer=new Uint8Array([...buffer,...chunk])
  while(buffer.length>=2){
   let i=1,n=0,digit
   do{
    if(i===buffer.length)return
    if(i>4)return socket.close()
    digit=buffer[i++];n+=(digit&127)*128**(i-2)
   }while(digit&128)
   if(buffer.length<i+n)return
   const type=buffer[0],body=buffer.slice(i,i+n)
   buffer=buffer.slice(i+n)
   if(type===32){
    if(body[1]!==0)return socket.close()
    frame(130,[0,1,...textField(topic),0])
   }else if(type===144){
    if(body[2]!==0)return socket.close()
    ready=true;room.connected=true;room.last=Date.now();networkLabel();heartbeat()
   }else if(type===48&&body[0]===0&&body[1]===topic.length&&dec.decode(body.slice(2,2+topic.length))===topic){
    onPacket(body.slice(2+topic.length))
   }
  }
 }
 socket.onclose=()=>{
  if(net!==room||room.pipe?.socket!==socket)return
  room.connected=false;room.live=false;networkLabel()
  room.retry=setTimeout(()=>connect(room),2400)
 }
 return {socket,send:data=>{if(ready)frame(48,[...textField(topic),...data])}}
}
function connect(room){
 if(room!==net)return
 clearTimeout(room.retry);room.retry=null
 room.connected=false;room.last=Date.now()
 room.pipe=relay(room,async data=>{
  if(data.length<29||data.length>24000)return
  try{
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},room.key,data.slice(12))
   if(room===net)receive(JSON.parse(dec.decode(bytes)))
  }catch{/* Ignore foreign or malformed traffic on the public broker. */}
 })
}
async function send(payload){
 const room=net
 if(!room?.connected)return
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=enc.encode(JSON.stringify({...payload,id:room.id,guest:room.guest,rev:room.rev}))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},room.key,data)
 if(net===room||payload.type==='left')room.pipe.send([...iv,...new Uint8Array(cipher)])
}
function publishState(){
 const publicState={...s,deck:Array(s.deck.length).fill(null),hands:[Array(s.hands[0].length).fill(null),s.hands[1]]}
 send({type:'state',state:publicState,to:net.peer})
}
function heartbeat(){
 if(!net)return
 if(net.ended)return
 if(net.guest)send({type:'poll',action:net.pending||null})
 else send({type:'ping'})
}
function networkLabel(){
 if(!net)return
 const label=!net.connected?'Connecting…':net.ended?'Player left':net.live?'Online':net.active?'Reconnecting…':'Waiting for player'
 $('mode').textContent=label
 if($('connection'))$('connection').textContent=label
 if(net.active&&!busy&&!s.done){
  $('notice').textContent=!net.live?(net.ended?'Player left':'Reconnecting…'):net.pending?'Sending…':''
 }
}
function receive(msg){
 const room=net
 if(!room||msg.guest===room.guest||!Number.isSafeInteger(msg.rev)||!/^[a-f0-9]{24}$/.test(msg.id))return
 if(room.peer&&room.peer!==msg.id)return
 if(msg.to&&msg.to!==room.id)return
 if(msg.type==='left'){
  room.live=false;room.ended=true;networkLabel();return
 }
 if(room.ended)return
 if(!room.guest&&msg.type==='poll'){
  room.peer=msg.id;room.live=true;room.last=Date.now()
  if(!room.active){
   room.active=true;room.rev=1
   s=start({...s.opts});launchRoom()
  }
  networkLabel()
  if(msg.rev!==room.rev||msg.action&&s.turn!==1)return publishState()
  const a=msg.action
  if(a&&s.turn===1&&!busy&&!dialog.open&&!s.done&&Array.isArray(a.taken)&&a.taken.length<=52&&Number.isInteger(a.c)){
   move(a.c,a.taken)
  }else send({type:'ping'})
 }else if(room.guest&&['ping','state'].includes(msg.type)){
  room.last=Date.now()
  if(msg.type==='ping'){
   if(!room.active||msg.rev>room.rev){if(!busy&&!drag)heartbeat()}
   else{room.live=true;networkLabel()}
   return
  }
  if(msg.rev<=room.rev||busy||drag||!safeSnapshot(msg.state))return
  const next=msg.state
  room.peer=msg.id;room.live=true;room.rev=msg.rev;room.pending=null
  if(!room.active){
   room.active=true;s=next;launchRoom();return
  }
  if(dialog.open)dialog.close()
  networkLabel()
  const m=next.log[0]
  if(next.round===s.round&&next.log.length===s.log.length+1&&m.p===s.turn){
   move(m.c,m.taken,null,next)
  }else{
   s=next;sel=null;picks=[];opening()
  }
 }
}
// Only numeric game fields may reach rendering code, even from an untrusted invite.
function safeSnapshot(v){
 const num=n=>Number.isSafeInteger(n)&&n>=0
 const cards=a=>Array.isArray(a)&&a.length<=52&&a.every(c=>num(c)&&c<52)
 const pair=a=>Array.isArray(a)&&a.length===2
 return v&&[0,1].includes(v.turn)&&num(v.round)&&num(v.deal)&&num(v.left??0)&&
  v.opts&&Object.keys(defaults).every(k=>num(v.opts[k]))&&[4,6].includes(v.opts.size)&&
  cards(v.table)&&pair(v.hands)&&Array.isArray(v.hands[0])&&v.hands[0].length<=6&&cards(v.hands[1])&&
  pair(v.scores)&&v.scores.every(num)&&pair(v.won)&&v.won.every(cards)&&pair(v.sweeps)&&v.sweeps.every(num)&&
  Array.isArray(v.deck)&&Array.isArray(v.log)&&v.log.length<=48&&v.log.every(m=>[0,1].includes(m.p)&&cards([m.c])&&cards(m.taken)&&num(m.deal))
}
function launchRoom(){
 local=false;seat=+net.guest;covered=false;sel=null;picks=[]
 document.querySelector('main').inert=false;$('handoff').hidden=true
 dialog.close();opening()
}
function inviteURL(){return location.origin+location.pathname+'#play='+net.token}
function lobby(){
 const guest=net.guest
 show(guest?'Joining game':'Invite a friend',
  '<p id="connection" role="status"></p>'+
  (guest?'<p>Keep this page open while the host connects.</p>':'<p>Send this link privately to one person. Keep this tab open while you play.</p><input id="invite" readonly aria-label="Private invitation link">'+btn('Copy invite link','copyInvite()',true)+(navigator.share?btn('Share link','shareInvite()'):''))+
  btn('Cancel','leaveRoom()'))
 if(!guest)$('invite').value=inviteURL()
 networkLabel()
}
async function copyInvite(){
 const field=$('invite')
 try{await navigator.clipboard.writeText(field.value);$('connection').textContent='Link copied'}catch{field.focus();field.select()}
}
function shareInvite(){navigator.share({title:'Pastra',url:inviteURL()}).catch(()=>{})}
function onlineIntro(guest=false){
 show(guest?'Join Pastra':'Play online','<p>'+(guest?'Join your friend on this device.':'Create a private link to play on separate devices with your current house rules.')+'</p><p>Messages are encrypted and sent through EMQX’s public MQTT relay. Anyone with the link has the game key. Only share it with your opponent.</p>'+btn(guest?'Join game':'Create invite link',guest?'openRoom(true)':'openRoom(false)',true)+btn('Cancel','cancelOnline()'))
}
function cancelOnline(){
 if(inviteToken())history.replaceState(null,'',location.pathname)
 dialog.close()
}
async function openRoom(guest,saved=null){
 if(!crypto.subtle||location.protocol==='file:')return show('Online play','<p>Open the hosted game in Safari to play online.</p>')
 const token=saved?.token||(guest?inviteToken():randomHex(48))
 if(!token)return cancelOnline()
 clearTimeout(timer)
 const room=net={token,guest,id:saved?.id||randomHex(12),peer:saved?.peer,rev:saved?.rev||0,active:!!saved,prior:{s,local,seat,covered}}
 room.key=await crypto.subtle.importKey('raw',new Uint8Array(token.slice(32).match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['encrypt','decrypt'])
 if(room!==net)return
 if(saved){s=saved.state;launchRoom()}else lobby()
 connect(room)
 room.tick=setInterval(()=>{
  if(net!==room)return
  if(Date.now()-room.last>16000){
   room.live=false;networkLabel()
   if(!room.retry&&room.pipe.socket.readyState<2&&(!room.connected||room.active))room.pipe.socket.close()
  }
  heartbeat()
 },4500)
}
function leaveRoom(){
 if(!net)return
 const room=net
 clearInterval(room.tick);clearTimeout(room.retry)
 if(room.live)send({type:'left'}).finally(()=>room.pipe?.socket.close())
 else room.pipe?.socket.close()
 net=null
 try{sessionStorage.removeItem(sessionKey)}catch{}
 if(inviteToken())history.replaceState(null,'',location.pathname)
 s=room.prior.s;local=room.prior.local;seat=room.prior.seat;covered=false;sel=null;picks=[]
 $('notice').textContent='';dialog.close();begin()
}
window.addEventListener('online',()=>{
 if(!net||net.ended)return
 if(net.pipe?.socket.readyState>=2)connect(net)
 else heartbeat()
})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&net?.active&&!net.ended)heartbeat()
})
function roomMenu(){
 show('Online game','<p id="connection"></p><p>Keep this tab open. If the connection drops, the game will try to reconnect.</p>'+btn('Resume','dialog.close()',true)+btn('Scorecard','scores()')+btn('Move history','historyView()')+btn('How to play','rules()')+btn('Leave online game','leaveRoom()'))
 networkLabel()
}
function initOnline(){
 const stored=restoreRoom(),token=inviteToken()
 if(stored&&(!token||stored.token===token)){openRoom(stored.guest,stored);return}
 if(token){if(local)handoff();else render();onlineIntro(true);return}
 if(local||fresh)begin();else{render();schedule()}
}
