const base=self.registration.scope
const prefix='serie-public:'+base+':'
const CACHE_VERSION='8'
const CACHE_SHELL=prefix+CACHE_VERSION
const CACHE_RUNTIME=CACHE_SHELL+':runtime'
const files=[
  './index.html','./profile.js','./icon-192.png','./icon-512.png','./catalog.json',
  './editor.js','./editor.css','./app.js','./diary.js','./mobile.js','./features.js',
  './style.css','./icon.svg','./manifest.json','./config.json'
]
const assets=new Set(files.map(path=>new URL(path,base).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const shell=await caches.open(CACHE_SHELL)
  await shell.addAll(files.map(path=>new Request(new URL(path,base),{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name==='serie-photos:'+base||
      (name.startsWith(prefix)&&name!==CACHE_SHELL&&name!==CACHE_RUNTIME))await caches.delete(name)
  }
  await self.clients.claim()
})()))

async function cachedAsset(request,key,image){
  const shell=await caches.open(CACHE_SHELL)
  if(assets.has(key)){
    const saved=await shell.match(key)
    if(saved)return saved
  }
  const runtime=await caches.open(CACHE_RUNTIME)
  const hit=await runtime.match(request)
  if(hit)return hit
  try{
    const response=await fetch(request)
    if(response.ok&&(!image||response.headers.get('content-type')?.startsWith('image/'))){
      await runtime.put(request,response.clone()).catch(()=>{})
      return response
    }
    // Un error HTTP en la primera foto permite que la interfaz pruebe la segunda.
    if(!image||response.type==='opaque'||(!response.ok&&key.endsWith('/0.jpg')))return response
  }catch(error){
    if(!image)throw error
  }
  return await shell.match('./icon.svg')||Response.error()
}

self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  const local=url.href.startsWith(base)
  const photo=url.origin==='https://raw.githubusercontent.com'&&
    /^\/yuhonas\/free-exercise-db\/main\/exercises\/[a-zA-Z0-9_-]+\/[01][.]jpg$/.test(url.pathname)
  if(!local&&!photo)return
  if(request.mode==='navigate'){
    event.respondWith(cachedAsset(request,new URL('./index.html',base).href,false))
    return
  }
  url.search=''
  const image=photo||request.destination==='image'||/\.(png|svg|jpe?g|webp|gif|avif)$/i.test(url.pathname)
  if(image||assets.has(url.href)||/\.(css|js|json|woff2?)$/i.test(url.pathname))
    event.respondWith(cachedAsset(request,url.href,image))
})
