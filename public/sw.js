const base=self.registration.scope
const prefix='serie-public:'+base+':'
const version=prefix+'7'
const files=['./','./profile.js','./icon-192.png','./icon-512.png','./catalog.js','./editor.js','./editor.css','./app.js','./diary.js','./mobile.js','./features.js','./style.css','./icon.svg','./manifest.webmanifest','./config.json']
const assets=new Set(files.map(path=>new URL(path,base).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await Promise.all([...assets].map(async url=>{
    await cache.add(new Request(url,{cache:'reload'}))
  }))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  if(url.origin==='https://raw.githubusercontent.com'&&
     /^\/yuhonas\/free-exercise-db\/main\/exercises\/[a-zA-Z0-9_-]+\/[01][.]jpg$/.test(url.pathname)&&!url.search){
    event.respondWith((async()=>{
      const photos=await caches.open('serie-photos:'+base)
      const hit=await photos.match(request)
      if(hit)return hit
      const response=await fetch(request)
      if(response.ok&&response.headers.get('content-type')?.startsWith('image/'))
        await photos.put(request,response.clone()).catch(()=>{})
      return response
    })())
    return
  }
  url.search=''
  const key=url.href===base+'index.html'?base:url.href
  if(!assets.has(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(request,{cache:'no-store'})
      if(response.ok){
        if(key===base||!response.headers.get('content-type')?.includes('text/html'))
          await cache.put(key,response.clone()).catch(()=>{})
        return response
      }
      return await cache.match(key)||response
    }catch(error){
      const saved=await cache.match(key)
      if(saved)return saved
      throw error
    }
  })())
})
