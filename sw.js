// G°Life offline helper. It never needs to change: a new index.html is picked up
// in the background and used the next time the app is opened.
const CACHE='glife-single',PAGE='./index.html'
async function refresh(){
 const response=await fetch(PAGE,{cache:'no-cache'})
 if(!response.ok||!(await response.clone().text()).includes('name="glife-app"'))throw Error('unexpected page')
 await (await caches.open(CACHE)).put(PAGE,response.clone())
 return response
}
self.addEventListener('install',event=>event.waitUntil(refresh().then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('glife-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 if(event.request.mode!=='navigate')return
 const fresh=refresh()
 event.waitUntil(fresh.catch(()=>{}))
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(PAGE)).then(hit=>hit||fresh).catch(()=>fetch(event.request)))
})
