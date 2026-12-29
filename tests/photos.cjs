// node tests/photos.cjs [árbol JSON de GitHub con recursive=1]
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const dir=__dirname+'/../public/'
const read=file=>fs.readFileSync(dir+file,'utf8')
const api=vm.runInNewContext(['profile.js','editor.js','features.js'].map(read).join('\n')+
  '\n;initializeCatalog(catalogRows);({resolveMove,validateMove,photoIndex,catalogRows,exerciseAliases,exercisePreview})',
  {catalogRows:JSON.parse(read('catalog.json')),URL,escapeText:String,Image:class {},document:{baseURI:'https://example.org/gym-pwa-public/',
    createElement:()=>({append(img){this.img=img}})}})
const {resolveMove,validateMove,photoIndex,catalogRows,exerciseAliases}=api
const terms=`jalon al pecho|jalón al pecho|jalon tras nuca|dominadas|remo en polea|remo con barra|remo con mancuerna|remo en maquina|face pulls|pullover|press banca|press inclinado|press declinado|aperturas|contractora|pec deck|fondos|press militar|press hombros|elevaciones laterales|pajaros|deltoides posterior|curl biceps|curl predicador|curl martillo|extension triceps|jalon triceps|frances|antebrazo|abductores|abductor|abducción cadera|aductores|aductor|aducción cadera|gemelos|gemelo|elevación de talones|elevaciones de talones|pantorrilla|pantorrillas|sóleo|silla gemelos|prensa|sentadilla|zancadas|búlgara|peso muerto|peso muerto rumano|hip thrust|puente glúteo|patada glúteo|extensión cuádriceps|curl femoral|remo|predicador|martillo|tríceps`.split('|')
for(const name of terms)assert.ok(photoIndex.has('db_'+resolveMove({name})?.[0]),name)
for(const [id,names] of Object.entries({
  Thigh_Abductor:['abduc','abductro','ABDUCTORES (máquina)','abducción de cadera'],
  Thigh_Adductor:['aduc','adutcores','aducción de cadera'],
  Standing_Calf_Raises:['gemel','gemleos','elevaciones de talones'],
  Seated_Calf_Raise:['sóleo','soleo','silla de gemelos']
}))for(const name of names)assert.equal(resolveMove({name})?.[0],id,name)
for(const [id,names] of Object.entries(exerciseAliases)){
  assert.ok(photoIndex.has('db_'+id),id)
  for(const name of names)assert.equal(resolveMove({name})?.[0],id,name)
}
assert.equal(resolveMove({name:'JALÓN al pecho (agarre neutro)'})[0],'Wide-Grip_Lat_Pulldown')
assert.equal(resolveMove({name:'Remo con cable unilateral'})[0],'Seated_Cable_Rows')
for(const name of ['press','curl','polea','remo barra mancuerna'])assert.ok(!resolveMove({name}),name)
const move={id:'manual_1',name:'Mi ejercicio',catalogId:'db_Face_Pull',muscle:'Hombro',
  repsMin:8,repsMax:12,sets:3,rest:90,rir:'2'}
validateMove(move)
assert.equal(resolveMove({...move,id:'db_Pullups'})[0],'Face_Pull')
assert.equal(resolveMove({...move,name:'gemelos'})[0],'Face_Pull')
assert.throws(()=>validateMove({...move,catalogId:'db_Burpees'}))
const {img}=api.exercisePreview({...move,catalogId:undefined,name:'jalon al pecho'})
const folder='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/'
assert.equal(img.src,folder+'0.jpg')
img.onerror()
assert.equal(img.src,folder+'1.jpg')
assert.equal(api.exercisePreview({...move,catalogId:undefined,id:'db_Burpees'}).img,undefined)
const local=fs.readdirSync(dir)
for(const [,file] of read('index.html').matchAll(/(?:src|href)="(?:\.\/)?([^"]+)"/g))
  if(!file.startsWith('http')&&!file.startsWith('#'))assert.ok(local.includes(file),file)
for(const [,file] of read('sw.js').matchAll(/'\.\/([^']+)'/g))assert.ok(local.includes(file),file)
if(process.argv[2]){
  const tree=JSON.parse(fs.readFileSync(process.argv[2]))
  assert.equal(tree.truncated,false)
  const paths=new Set(tree.tree.filter(f=>f.size>0).map(f=>f.path))
  for(const [id] of catalogRows){
    for(const file of ['0.jpg','1.jpg']){
      const path='exercises/'+id+'/'+file
      assert.equal(paths.has(path),photoIndex.has('db_'+id),path)
    }
  }
}
console.log(terms.length,'términos OK.',photoIndex.size,'entradas con foto de',catalogRows.length)
