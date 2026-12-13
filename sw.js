const version="yunchu-game-c1-33b078a9478b2add",assets=["c1/art/account.webp","c1/art/boy.webp","c1/art/chest.webp","c1/art/coins.webp","c1/art/comfort.webp","c1/art/confess.webp","c1/art/copy.webp","c1/art/cord.webp","c1/art/cover.webp","c1/art/dame.webp","c1/art/dawntea.webp","c1/art/dayloom.webp","c1/art/drawers.webp","c1/art/end1.webp","c1/art/end2.webp","c1/art/end3.webp","c1/art/end4.webp","c1/art/end5.webp","c1/art/fold.webp","c1/art/frost.webp","c1/art/gate.webp","c1/art/grapes.webp","c1/art/guard.webp","c1/art/hall.webp","c1/art/hands.webp","c1/art/husband.webp","c1/art/ink.webp","c1/art/keeper.webp","c1/art/key.webp","c1/art/kitchen.webp","c1/art/lady.webp","c1/art/ledger.webp","c1/art/loom.webp","c1/art/lotus.webp","c1/art/luo.webp","c1/art/maid.webp","c1/art/matron.webp","c1/art/message.webp","c1/art/mother.webp","c1/art/mule.webp","c1/art/past.webp","c1/art/portrait.webp","c1/art/queen.webp","c1/art/reveal.webp","c1/art/ribbon.webp","c1/art/secret.webp","c1/art/speech.webp","c1/art/stable.webp","c1/art/supper.webp","c1/art/threshold.webp","c1/art/title.webp","c1/art/vendor.webp","c1/art/verify.webp","c1/art/wintergate.webp"];
const root=self.registration.scope,entry=root+'c1/',known=new Set(assets.map(n=>root+n));
const pages=new Set([root,root+'index.html',entry,entry+'index.html']);
async function store(cache,url){
 const r=await fetch(url,{cache:'reload'});
 if(!r.ok)throw Error('Not ready');
 if(url===entry&&!(await r.clone().text()).includes(version))throw Error('Different release');
 await cache.put(url,r)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 await Promise.all([entry,root+'c1/art/title.webp',root+'c1/art/cover.webp',root+'c1/art/portrait.webp',root+'c1/art/past.webp'].map(u=>store(c,u)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const k of await caches.keys())if(k.startsWith('yunchu-game-')&&k!==version)await caches.delete(k)
})()));
let filling;
async function warm(){
 const c=await caches.open(version),urls=[...known];
 const work=async()=>{while(urls.length){const u=urls.shift();try{if(!await c.match(u))await store(c,u)}catch{}}};
 await Promise.all([work(),work()])
}
self.addEventListener('message',e=>{
 if(e.data==='warm-c1'){if(!filling)filling=warm().finally(()=>{filling=null});e.waitUntil(filling)}
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=e.request.url.split('?')[0];
 if(pages.has(u)&&e.request.mode==='navigate'){
  e.respondWith((async()=>{
   const c=await caches.open(version);
   try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok&&(await r.clone().text()).includes('name="game-release"'))return r}catch{}
   return await c.match(entry)||fetch(e.request)
  })());return;
 }
 if(known.has(u))e.respondWith((async()=>{
  const c=await caches.open(version),hit=await c.match(u);if(hit)return hit;
  const r=await fetch(e.request);if(r.ok)try{await c.put(u,r.clone())}catch{}return r
 })())
});
