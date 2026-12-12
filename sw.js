const version="yunchu-game-aa24244f0f75d0c0", files=["./","art/aman.webp","art/anger.webp","art/book.webp","art/carriage.webp","art/cover.webp","art/crowd.webp","art/cup.webp","art/dawn.webp","art/gate.webp","art/grief.webp","art/gu.webp","art/hall.webp","art/lamp.webp","art/letter.webp","art/night.webp","art/old.webp","art/rabbit.webp","art/rain.webp","art/red.webp","art/river.webp","art/room.webp","art/seal.webp","art/sedan.webp","art/silk.webp","art/sun.webp","art/thread.webp","art/title.webp","art/wet.webp","art/wide.webp","art/wine.webp","art/yun.webp"];
// Pages 按项目子路径隔离。完整新版本就绪后，等旧页面退出再切换。
const base=self.registration.scope
const entries=files.map(f=>new URL(f,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 const queue=entries.slice()
 async function fill(){
  while(queue.length){
   const url=queue.shift()
   const response=await fetch(url,{cache:'no-cache'})
   if(!response.ok)throw Error('Resource unavailable')
   await cache.put(url,response)
  }
 }
 await Promise.all([fill(),fill(),fill()])
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('yunchu-game-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 let url=event.request.url
 if(event.request.mode==='navigate'&&[base,base+'index.html'].includes(url.split('?')[0]))url=base
 if(entries.includes(url))event.respondWith(caches.open(version).then(cache=>cache.match(url)).then(hit=>hit||fetch(event.request)))
})
