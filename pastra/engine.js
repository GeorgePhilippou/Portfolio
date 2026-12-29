const rank=c=>c%13+1, suit=c=>Math.floor(c/13), symbol=c=>'♠♥♣♦'[suit(c)], label=c=>['','A',2,3,4,5,6,7,8,9,10,'J','Q','K'][rank(c)]+symbol(c)
const defaults={size:4,target:101,sweep:10,majority:3,ten:3,two:2,jack:1,ace:1,multi:1,level:1}
function start(opts,prev){
 let deck=Array.from({length:52},(_,i)=>i)
 for(let i=51;i;i--){
  let j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 let s={opts,deck,table:deck.splice(0,4),hands:[[],[]],won:[[],[]],sweeps:[0,0],scores:prev?.scores||[0,0],round:(prev?.round||0)+1,log:[],deal:0,last:null}
 s.turn=(s.round-1)%2
 dealCards(s)
 return s
}
function dealCards(s){
 s.deal++
 for(let h of s.hands)h.push(...s.deck.splice(0,s.opts.size))
}
function combinations(card,table){
 let n=rank(card),out=[]
 if(n===11)return table.length?[table.slice()]:[]
 function search(i,total,cards){
  if(!total){out.push(cards);return}
  for(;i<table.length;i++){
   let r=rank(table[i])
   if(r<=total&&(n<=10||r===n))search(i+1,total-r,[...cards,table[i]])
  }
 }
 search(0,n,[])
 return out
}
function valid(c,chosen,multi){
 if(!chosen.length)return false
 if(rank(c)===11)return true
 return combinations(c,chosen).some(g=>g.length===chosen.length||multi&&g.includes(chosen[0])&&valid(c,chosen.filter(x=>!g.includes(x)),multi))
}
function points(c,o){
 return c===48?o.ten:c===27?o.two:rank(c)===1?o.ace:rank(c)===11?o.jack:0
}
function breakdown(s,p){
 let w=s.won[p],o=s.opts
 return [w.length>s.won[1-p].length?o.majority:0,w.filter(c=>rank(c)===1).length*o.ace,w.filter(c=>rank(c)===11).length*o.jack,w.includes(48)?o.ten:0,w.includes(27)?o.two:0,s.sweeps[p]*o.sweep]
}
const total=arr=>arr.reduce((a,b)=>a+b,0)
function play(s,c,taken){
 let p=s.turn,h=s.hands[p],end=s.deck.length+h.length+s.hands[1-p].length===1
 if(s.done||!h.includes(c)||new Set(taken).size!==taken.length||taken.some(x=>!s.table.includes(x)))return false
 if(taken.length?!valid(c,taken,s.opts.multi)||rank(c)===11&&taken.length!==s.table.length:combinations(c,s.table).length)return false
 h.splice(h.indexOf(c),1)
 let sweep=false
 if(taken.length){
  s.table=s.table.filter(x=>!taken.includes(x))
  s.last=p
  s.won[p].push(c,...taken)
  if(!s.table.length&&rank(c)!==11&&!end){s.sweeps[p]++;sweep=true}
 }else s.table.push(c)
 s.log.unshift({p,c,taken,sweep,deal:s.deal})
 s.turn=1-p
 if(end){
  s.left=s.table.length
  if(s.last!==null)s.won[s.last].push(...s.table.splice(0))
  s.done=true
  s.scores=s.scores.map((v,i)=>v+total(breakdown(s,i)))
  s.over=Math.max(...s.scores)>=s.opts.target&&s.scores[0]!==s.scores[1]
 }else if(!h.length&&!s.hands[s.turn].length)dealCards(s)
 return true
}
function choose(s){
 let best=-Infinity,move
 for(let c of s.hands[s.turn]){
  let groups=combinations(c,s.table)
  for(let g of groups.length?groups:[[]]){
   let a=g.slice()
   if(s.opts.multi)for(let b of groups)if(!b.some(x=>a.includes(x)))a.push(...b)
   let value=a.length?a.length+total([c,...a].map(x=>points(x,s.opts)))*1.6+(a.length===s.table.length&&rank(c)!==11?s.opts.sweep+2:0): -points(c,s.opts)
   if(rank(c)===11)value-=2.4
   let rest=s.table.filter(x=>!a.includes(x))
   if(!a.length)rest.push(c)
   if(rest.length&&(rest.length===1||total(rest.map(rank))<=10))value-=2
   value+=Math.random()*(s.opts.level?0.4:10)
   if(value>best){best=value;move=[c,a]}
  }
 }
 return move
}
