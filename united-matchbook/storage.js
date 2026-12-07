'use strict';

const baseline=publishedMatches.map(m=>({stand:'',block:'',row:'',seat:'',note:'',photos:[],...m}));

const diaryStore=(()=>{
 let connection;
 function open(){
  if(!connection) connection=new Promise((resolve,reject)=>{
   const request=indexedDB.open('united-matchbook-public-v1',1);
   request.onupgradeneeded=()=>{
    request.result.createObjectStore('matches',{keyPath:'id'});
   };
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>{connection=null;reject(Error('Browser storage is unavailable. Check your browser settings and try again.'));};
  });
  return connection;
 }
 async function run(mode,operate){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('matches',mode);
   tx.onabort=()=>reject(Error('The browser could not save that change. Check available storage and try again.'));
   const request=operate(tx.objectStore('matches'));
   tx.oncomplete=()=>resolve(request?.result);
  });
 }
 return {
  async list(){
   const all=new Map(baseline.map(row=>[row.id,row]));
   for(const row of await run('readonly',s=>s.getAll())){
    if(row.hidden)all.delete(row.id);else all.set(row.id,row);
   }
   return [...all.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.opponent.localeCompare(b.opponent));
  },
  put(row){return run('readwrite',s=>s.put(row));},
  remove(id){return run('readwrite',s=>baseline.some(row=>row.id===id)?s.put({id,hidden:true}):s.delete(id));}
 };
})();
