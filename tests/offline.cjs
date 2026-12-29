const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const scope='https://example.org/gym-pwa-public/'
const read=file=>fs.readFileSync(__dirname+'/../public/'+file)
const events={},stores=new Map()
const key=req=>new URL(req.url||req,scope).href
let online=true,claimed=false,skipped=false
const caches={
  keys:()=>[...stores.keys()],
  delete:name=>stores.delete(name),
  open(name){
    if(!stores.has(name))stores.set(name,new Map())
    const store=stores.get(name)
    return {
      addAll(requests){
        for(const req of requests){
          assert.ok(req.url.startsWith(scope))
          store.set(req.url,new Response(read(req.url.slice(scope.length))))
        }
      },
      match:req=>store.get(key(req))?.clone(),
      async put(req,res){store.set(key(req),res)}
    }
  }
}
const self={
  registration:{scope},clients:{claim(){claimed=true}},
  skipWaiting(){skipped=true},
  addEventListener(type,handler){events[type]=handler}
}
const files=vm.runInNewContext(read('sw.js')+'\n;files',{
  self,caches,URL,Request,Response,
  async fetch(){
    if(!online)throw Error('offline')
    return new Response('photo',{headers:{'Content-Type':'image/jpeg'}})
  }
})
function dispatch(type,request){
  let pending
  const capture=p=>{pending=p}
  events[type]({request,waitUntil:capture,respondWith:capture})
  return pending
}
function get(url,mode,method='GET'){
  return dispatch('fetch',{url:key(url),mode,method})
}
async function test(){
  const manifest=JSON.parse(read('manifest.json'))
  assert.equal(manifest.start_url,'./')
  assert.equal(manifest.scope,'./')
  for(const {src} of manifest.icons)assert.ok(files.includes(src))
  for(const file of files)assert.match(file,/^\.\/[\w.-]+$/)
  const old='serie-public:'+scope+':7'
  caches.open(old)
  caches.open('other')
  await dispatch('install')
  await dispatch('activate')
  assert.ok(claimed&&skipped&&!stores.has(old)&&stores.has('other'))
  assert.equal(get('https://example.workers.dev/scan'),undefined)
  assert.equal(get('./config.json',null,'POST'),undefined)
  const folder='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Abductor/'
  await get(folder+'0.jpg')
  online=false
  for(const file of files){
    const res=await get(file)
    assert.ok(read(file).equals(Buffer.from(await res.arrayBuffer())),file)
  }
  assert.equal(await (await get('./?start','navigate')).text(),read('index.html').toString())
  assert.equal(await (await get(folder+'0.jpg')).text(),'photo')
  assert.equal(await (await get(folder+'1.jpg')).text(),read('icon.svg').toString())
  console.log(files.length,'archivos OK. Simulacion offline OK.')
}
test()
