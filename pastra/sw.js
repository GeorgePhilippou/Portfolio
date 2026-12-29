const prefix='pastra-'+self.registration.scope+'-'
const version=prefix+'8'
const files=['./','index.html','style.css','engine.js','ranks.js','online.js','game.js','back.svg','icon.png']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const request=e.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  try{return await fetch(request,{cache:'no-cache'})}
  catch{
   const cache=await caches.open(version)
   return await cache.match(request,{ignoreSearch:true})||Response.error()
  }
 })())
}
