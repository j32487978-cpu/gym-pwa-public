// El editor solo trabaja sobre una copia. El diario tiene su propio almacenamiento.
const catalogIndex=new Map(),photoIndex=new Map()
// Entradas sin carpeta de imágenes en free-exercise-db.
const withoutPhotos=new Set([
  'Aqua_Jogging','Assault_Runner','Burpees','Butt_Kicks','Fan_Bike','High_Knees',
  'Hiking','Hill_Sprints','Jumping_Jacks','Kettlebell_Halo','Kettlebell_Halo_With_Overhead_Extension',
  'Kettlebell_Overhead_Triceps_Extension','Kickboard_Swimming','Rowing_On_Water','Rucking',
  'Running_Outdoor','Shadow_Boxing','Shuttle_Runs','Sprints','Swimming_Backstroke',
  'Swimming_Breaststroke','Swimming_Butterfly','Swimming_Freestyle','Walking_Outdoor'
])
let library,partialMoves
const copyPlans=rows=>JSON.parse(JSON.stringify(rows))
const folded=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
// Cada clave es el ID original de free-exercise-db.
const exerciseAliases={
  'Wide-Grip_Pulldown_Behind_The_Neck':['jalon tras nuca','jalon trasnuca'],
  Leverage_Iso_Row:['remo en maquina','remo maquina convergente'],
  Face_Pull:['face pulls','tiron a la cara'],
  'Straight-Arm_Dumbbell_Pullover':['pullover','pull over','pullover mancuerna'],
  Butterfly:['contractora','pec deck','aperturas maquina'],
  'Seated_Bent-Over_Rear_Delt_Raise':['pajaros','deltoides posterior','elevaciones posteriores'],
  Preacher_Curl:['predicador','curl predicador','curl scott'],
  'EZ-Bar_Skullcrusher':['frances','press frances','press frances barra z'],
  'Seated_Dumbbell_Palms-Up_Wrist_Curl':['antebrazo','curl muneca','curl antebrazo'],
  'Barbell_Bench_Press_-_Medium_Grip':['press banca','press banca barra','press banca plano','press banca plano barra','press pecho barra','bench press','barbell bench press'],
  'Barbell_Incline_Bench_Press_-_Medium_Grip':['press inclinado','press banca inclinado','press inclinado barra','press banca inclinado barra'],
  Decline_Barbell_Bench_Press:['press declinado','press banca declinado'],
  Dumbbell_Bench_Press:['press pecho mancuernas','press plano mancuernas','press banca plano mancuernas'],
  Incline_Dumbbell_Press:['press inclinado mancuernas','press banca inclinado mancuernas'],
  Dumbbell_Flyes:['aperturas','aperturas mancuernas','aperturas pecho mancuernas'],
  Pushups:['flexiones brazos','flexiones pecho','push ups'],
  'Dips_-_Chest_Version':['fondos pecho'],
  'Dips_-_Triceps_Version':['fondos','fondos paralelas','fondos triceps'],
  Pullups:['dominadas','dominadas pronas','pull ups'],
  'Chin-Up':['dominadas supinas','chin ups'],
  'One-Arm_Dumbbell_Row':['remo mancuerna','remo mancuerna un brazo','remo unilateral mancuerna','dumbbell row'],
  Bent_Over_Barbell_Row:['remo barra','remo inclinado barra','barbell row'],
  Seated_Cable_Rows:['remo','remo polea','remo polea baja','remo sentado polea baja'],
  'Wide-Grip_Lat_Pulldown':['jalon al pecho','jalon dorsal','jalon pecho polea','jalon pecho agarre ancho','lat pulldown'],
  Standing_Military_Press:['press militar','press militar barra','press militar pie','military press'],
  Dumbbell_Shoulder_Press:['press hombros','press militar mancuernas','press hombros mancuernas'],
  Side_Lateral_Raise:['elevaciones laterales','elevaciones laterales mancuernas','vuelos laterales','lateral raises'],
  Front_Dumbbell_Raise:['elevaciones frontales','elevaciones frontales mancuernas'],
  Barbell_Curl:['curl barra','curl biceps barra'],
  Dumbbell_Bicep_Curl:['curl biceps','curl mancuerna','curl biceps mancuernas'],
  Hammer_Curls:['martillo','curl martillo','curl martillo mancuernas'],
  Triceps_Pushdown:['triceps','extension triceps','triceps polea','jalon triceps'],
  'Triceps_Pushdown_-_Rope_Attachment':['triceps cuerda','extension triceps cuerda','extension triceps polea cuerda'],
  Barbell_Squat:['sentadilla','sentadilla barra','sentadilla trasera','squat'],
  Front_Barbell_Squat:['sentadilla frontal','sentadilla frontal barra'],
  Goblet_Squat:['sentadilla copa','sentadilla mancuerna'],
  Barbell_Deadlift:['peso muerto','peso muerto barra','peso muerto convencional','deadlift'],
  Romanian_Deadlift:['peso muerto rumano','peso muerto rumano barra','rdl'],
  Sumo_Deadlift:['peso muerto sumo'],
  Barbell_Hip_Thrust:['hip thrust','empuje cadera','empuje cadera barra'],
  Dumbbell_Lunges:['zancadas','zancadas mancuernas','estocadas mancuernas'],
  Leg_Press:['prensa','prensa piernas inclinada'],
  Leg_Extensions:['extension cuadriceps','extension piernas'],
  Lying_Leg_Curls:['curl femoral','curl piernas tumbado'],
  Thigh_Abductor:['abductor','abductores','abduccion cadera','abductor maquina'],
  Thigh_Adductor:['aductor','aductores','aduccion cadera','aductor maquina'],
  Split_Squat_with_Dumbbells:['bulgara','sentadilla bulgara','zancada bulgara'],
  Barbell_Glute_Bridge:['puente gluteo'],
  Glute_Kickback:['patada gluteo'],
  Seated_Calf_Raise:['soleo','silla gemelos','gemelos sentado','elevacion talones sentado'],
  Standing_Calf_Raises:['gemelo','gemelos','pantorrilla','pantorrillas','gemelos pie','elevacion gemelos pie','elevacion talones'],
  Plank:['plancha','plancha abdominal'],
  Crunches:['abdominales','crunch abdominal'],
  Russian_Twist:['giros rusos']
}
const singularToken={abductores:'abductor',aductores:'aductor',gemelos:'gemelo',
  abduc:'abductor',aduc:'aductor',abduccion:'abductor',aduccion:'aductor',
  pantorrillas:'pantorrilla',talones:'talon',gluteos:'gluteo',bulgaras:'bulgara',
  abducciones:'abductor',aducciones:'aductor',sentados:'sentado',soleos:'soleo',
  mancuernas:'mancuerna',dominadas:'dominada',sentadillas:'sentadilla',
  remos:'remo',presses:'press',curls:'curl',aperturas:'apertura',pajaros:'pajaro',
  cables:'polea',cable:'polea',banco:'banca',dumbbells:'mancuerna',dumbbell:'mancuerna',barbell:'barra',
  elevaciones:'elevacion',laterales:'lateral',frontales:'frontal',extensiones:'extension',
  flexiones:'flexion',zancadas:'zancada',hombros:'hombro',piernas:'pierna',jalones:'jalon'}
function exerciseWords(name){
  return folded(name).split(' ').filter(w=>w&&!/^(de|del|con|en|a|al|la|el|las|los)$/.test(w))
    .map(w=>Object.hasOwn(singularToken,w)?singularToken[w]:w)
}
const exactMoves=new Map(),tokenMoves=new Map()
function indexMove(index,key,row){
  if(key)index.set(key,index.has(key)&&index.get(key)!==row?null:row)
}
// Corrección limitada a raíces inequívocas para no confundir aducción y abducción.
const roots=['abductor','aductor','abduccion','aduccion','gemelo','pantorrilla','soleo']
function nearRoot(word,root){
  if(word.slice(0,2)!==root.slice(0,2)||word.length<4)return false
  if(root.startsWith(word))return true
  if(Math.abs(word.length-root.length)>1)return false
  let i=2
  while(i<word.length&&word[i]===root[i])i++
  if(word.length===root.length)return word.slice(i+1)===root.slice(i+1)||
    (word[i]===root[i+1]&&word[i+1]===root[i]&&word.slice(i+2)===root.slice(i+2))
  return word.length>root.length?word.slice(i+1)===root.slice(i):root.slice(i+1)===word.slice(i)
}
function correctRoot(word){
  const matches=roots.filter(root=>nearRoot(word,root)||nearRoot(word,root+(root.endsWith('r')?'es':'s')))
  return matches.length===1?matches[0]:word
}
function resolveMove({id,catalogId,name=''}){
  const direct=photoIndex.get(catalogId)||catalogIndex.get(id)||catalogIndex.get('db_'+id)||exactMoves.get(folded(name))
  if(direct)return direct
  const words=new Set(exerciseWords(name).map(correctRoot))
  const exact=tokenMoves.get([...words].sort().join(' '))
  if(exact||words.size<2)return exact
  // Exigir el alias completo y al menos dos palabras. Descartar empates entre ejercicios.
  let best,score=0
  for(const [tokens,row] of partialMoves){
    if(!tokens.every(t=>words.has(t)))continue
    const points=tokens.length/words.size
    if(points<0.5||points<score)continue
    if(points>score){best=row;score=points}
    else if(best!==row)best=undefined
  }
  return best
}
const validText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max
const integer=(n,max,min=1)=>Number.isInteger(n)&&n>=min&&n<=max
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(id)&&!(id in Object.prototype)
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('_')
let draft, currentDay, catalogItems, editingIndex, pendingMove
function validateMove(e){
  if(!validId(e?.id)||!validText(e.name,100)||!validText(e.muscle,160)||!validText(e.rir,24)||
      !integer(e.sets,50)||!integer(e.rest,3600)||!integer(e.repsMin,9999)||!integer(e.repsMax,9999)||
      !['reps','reps/lado','s/lado'].includes(e.unit??'reps')||
      (e.isTime!==undefined&&e.isTime!==(e.unit==='s/lado'))||
      (e.catalogId!==undefined&&!photoIndex.has(e.catalogId))||
      Object.keys(e).some(k=>!['id','catalogId','name','muscle','sets','repsMin','repsMax','rest','rir','unit','isTime'].includes(k)))
    throw Error('Revisa el nombre, los músculos, la unidad y los valores del ejercicio.')
  if(e.repsMin>e.repsMax)throw Error('El mínimo no puede superar al máximo.')
}
function emptyDayMessage(day,count){
  const reason='El día «'+(day.name||'Sin nombre')+'» del borrador no tiene ejercicios.'
  return reason+(count>1?' Añade uno o elimina ese día.':' Añade al menos uno.')
}
function validatePlans(rows){
  if(!Array.isArray(rows)||!rows.length||rows.length>60)throw Error('El JSON debe incluir entre 1 y 60 rutinas.')
  const ids=new Set(),days=new Set()
  for(const r of rows){
    if(!validId(r?.id)||ids.has(r.id)||!validText(r.name,60)||typeof r.focus!=='string'||r.focus.length>200||
       !integer(r.day,6,-1)||days.has(r.day)||!Array.isArray(r.exercises)||
       Object.keys(r).some(k=>!['id','name','day','focus','exercises'].includes(k)))
      throw Error('Revisa los nombres, identificadores y días de las rutinas. Cada día semanal solo puede asignarse una vez.')
    ids.add(r.id)
    if(r.day!==-1)days.add(r.day)
    if(!r.exercises.length)throw Error(emptyDayMessage(r,rows.length))
    r.exercises.forEach(validateMove)
    if(new Set(r.exercises.map(e=>e.id)).size!==r.exercises.length||sum(r.exercises,e=>e.sets)>500)
      throw Error(r.name+' contiene ejercicios repetidos o supera 500 series.')
  }
  return rows
}
function buildCatalog(catalogRows){
  return catalogRows.map(row=>{
    const [key,name,main,extra]=row
    const info=[...main,...extra].join(' · ')
    const id='db_'+key
    const translated=translations[key]||name
    const names=[name,translated,...(exerciseAliases[key]||[])]
    for(const label of names){
      indexMove(exactMoves,folded(label),row)
      indexMove(tokenMoves,[...new Set(exerciseWords(label))].sort().join(' '),row)
    }
    return {move:{id,name:translated,muscle:main.join(' / ')},info,search:exerciseWords([...names,info].join(' ')).join(' ')}
  })
}
// free-exercise-db · exercises/LICENSE · ID, nombre, principales, secundarios
function initializeCatalog(rows){
  for(const row of rows){
    catalogIndex.set('db_'+row[0],row)
    if(!withoutPhotos.has(row[0]))photoIndex.set('db_'+row[0],row)
  }
  library=buildCatalog(rows)
  partialMoves=[...tokenMoves]
    .filter(([label,row])=>row&&(label.includes(' ')||roots.includes(label))&&!withoutPhotos.has(row[0]))
    .map(([label,row])=>[label.split(' '),row])
}
const groups=[
  ['Todos',/.*/],['Pecho',/pecho/],['Espalda / Dorsal',/espalda|dorsal|trapecio/],
  ['Hombro',/hombro|deltoides/],['Bíceps',/biceps|braquial/],['Tríceps',/triceps/],
  ['Cuádriceps',/cuadriceps/],['Isquios / Glúteo',/isquio|gluteo/],['Gemelos',/gemelo|soleo/],
  ['Core',/core|abdominal|oblicuo/],['Antebrazo',/antebrazo|braquiorradial/],
  ['Cadera',/aductor|abductor/],['Cuello',/cuello/]
]
const photoObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue
    const img=entry.target
    photoObserver.unobserve(img)
    if(img.isConnected)img.src=img.dataset.src
  }
},{root:document.querySelector('#catalog'),rootMargin:'120px 0px'}):null

function listMoves(){
  photoObserver?.disconnect()
  const target=$('#choices'),name=$('#findMove').value,words=exerciseWords(name)
  const best=resolveMove({name})
  const preferred=best&&'db_'+best[0]
  const pattern=groups[$('#group').selectedIndex][1]
  const used=new Set(currentDay.exercises.map(e=>e.id))
  const matches=catalogItems.filter(item=>pattern.test(folded(item.info))&&
    (item.move.id===preferred||words.every(w=>item.search.includes(w))))
  matches.sort((a,b)=>Number(used.has(a.move.id))-Number(used.has(b.move.id))||
    Number(b.move.id===preferred)-Number(a.move.id===preferred))
  $('#matchCount').textContent=matches.length?matches.length+' ejercicios':'Sin resultados · prueba otro nombre'
  target.replaceChildren()
  $('#catalog').scrollTop=0
  let offset=0
  function page(){
    for(const {move,info} of matches.slice(offset,offset+24)){
      const button=document.createElement('button')
      button.disabled=used.has(move.id)
      button.innerHTML='<b>'+escapeText(move.name)+'</b><span>'+escapeText(info)+(button.disabled?' · Añadido':'')+'</span>'
      button.append(exercisePreview(move,photoObserver))
      button.onclick=()=>openMove(move,-1)
      target.append(button)
    }
    offset+=24
    $('#moreMoves').hidden=offset>=matches.length
  }
  $('#moreMoves').onclick=page
  page()
}
function openMove(move,index){
  editingIndex=index
  pendingMove=move
  const values={sets:3,repsMin:8,repsMax:12,unit:'reps',rest:90,rir:'1-2',name:'',muscle:'',...move}
  const fields=$('#moveForm').elements
  for(const key of Object.keys(values))if(fields.namedItem(key))fields.namedItem(key).value=values[key]
  $('#paramTitle').textContent=index<0?'Añadir ejercicio':'Editar ejercicio'
  $('#paramError').textContent=''
  const input=fields.namedItem('name')
  const picker=$('#photoPicker'),search=$('#photoSearch'),select=fields.namedItem('catalogId')
  search.value=''
  function filterPhotos(selected){
    const words=exerciseWords(search.value)
    const choices=library.filter(({move,search})=>photoIndex.has(move.id)&&
      (move.id===selected||words.every(w=>search.includes(w))))
    select.replaceChildren(new Option('Automática', ''),...choices.map(({move})=>new Option(move.name,move.id)))
    select.value=selected
  }
  filterPhotos(move.catalogId||'')
  search.oninput=()=>filterPhotos(select.value)
  input.oninput=select.onchange=()=>{
    const preview=$('#moveReference')
    const row=resolveMove({id:move.id,name:input.value,catalogId:select.value})
    preview.replaceChildren()
    picker.open=!!select.value
    if(!row||withoutPhotos.has(row[0])){
      if(input.value.trim()){
        preview.textContent='Sin foto asociada. Puedes elegir una del catálogo.'
        picker.open=true
      }
      return
    }
    const photo=exercisePreview({id:'db_'+row[0],name:input.value,muscle:row[2].join(' / ')})
    photo.addEventListener('photoerror',()=>{
      if(!preview.contains(photo))return
      preview.append(' · No se pudo cargar la foto.')
      picker.open=true
    })
    preview.append(photo,translations[row[0]]||row[1])
  }
  input.oninput()
  $('#parameters').showModal()
}
function applyMove(event){
  event.preventDefault()
  const e={id:pendingMove.id}
  for(const [key,value] of new FormData(event.target))
    e[key]=['sets','repsMin','repsMax','rest'].includes(key)?Number(value):value.trim()
  if(!e.catalogId)delete e.catalogId
  if(e.unit==='s/lado')e.isTime=true
  try{validateMove(e)}catch(error){$('#paramError').textContent=error.message;return}
  if(editingIndex===-1)currentDay.exercises.push(e)
  else currentDay.exercises[editingIndex]=e
  $('#parameters').close()
  $('#catalog').close()
  renderDay()
  $('#exerciseList').children[editingIndex<0?currentDay.exercises.length-1:editingIndex].scrollIntoView({block:'nearest'})
}

function renderDay(){
  $('#editorError').textContent=''
  $('#editDay').replaceChildren(...draft.map(r=>new Option(r.name||'Sin nombre',r.id)))
  $('#editDay').value=currentDay.id
  $('#dayName').value=currentDay.name
  $('#weekday').value=currentDay.day
  $('#dayUp').disabled=draft[0]===currentDay
  $('#dayDown').disabled=draft.at(-1)===currentDay
  $('#removeDay').disabled=draft.length===1
  const list=currentDay.exercises
  const sets=sum(list,e=>e.sets)
  $('#editorCount').textContent=list.length+(list.length===1?' ejercicio':' ejercicios')+
    ' · '+sets+(sets===1?' serie':' series')
  $('#exerciseList').replaceChildren()
  list.forEach((e,i)=>{
    const card=document.createElement('article')
    card.innerHTML=`<b>${i+1}. ${escapeText(e.name)}</b>
      <p>${e.sets} × ${e.repsMin}–${e.repsMax} ${e.unit||'reps'} · RIR ${escapeText(e.rir)} · ${e.rest} s</p>
      <div class="line"><button>Editar</button><button aria-label="Subir ejercicio">↑</button>
      <button aria-label="Bajar ejercicio">↓</button><button>Quitar</button></div>`
    const [edit,up,down,remove]=card.querySelectorAll('button')
    edit.onclick=()=>openMove(e,i)
    function moveTo(pos){
      list.splice(i,1)
      list.splice(pos,0,e)
      renderDay()
      $('#exerciseList').children[pos].scrollIntoView({block:'nearest'})
    }
    up.disabled=i===0
    down.disabled=i===list.length-1
    up.onclick=()=>moveTo(i-1)
    down.onclick=()=>moveTo(i+1)
    remove.onclick=()=>{list.splice(i,1);renderDay()}
    $('#exerciseList').append(card)
  })
}
function showDraft(rows,id){
  draft=copyPlans(rows)
  currentDay=draft.find(r=>r.id===id)||draft[0]
  renderDay()
  $('#editor').scrollTop=0
}
function exportPlans(){
  try{
    const blob=new Blob([JSON.stringify(validatePlans(draft),null,2)],{type:'application/json'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download='routines.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }catch(error){$('#editorError').textContent=error.message}
}
async function importPlans(event){
  const file=event.target.files[0]
  event.target.value=''
  if(!file)return
  try{
    if(file.size>4000000)throw Error('Archivo demasiado grande.')
    const rows=validatePlans(JSON.parse(await file.text()))
    if($('#editor').open&&confirm('¿Cargar '+rows.length+' rutinas en el borrador?'))showDraft(rows)
  }catch(error){$('#editorError').textContent=error instanceof SyntaxError?'JSON no válido.':error.message}
}
function showEmptyDay(empty){
  const previous=currentDay
  currentDay=empty
  renderDay()
  $('#editor').scrollTop=0
  const notice=$('#editorError')
  const message=document.createElement('span')
  message.id='emptyDayMessage'
  message.textContent='No se puede guardar. '+emptyDayMessage(empty,draft.length)
  notice.replaceChildren(message)
  if(draft.length>1){
    const remove=document.createElement('button')
    remove.type='button'
    const moreEmpty=draft.some(day=>day!==empty&&!day.exercises.length)
    remove.textContent=moreEmpty?'Quitar día vacío y revisar el siguiente':'Quitar día vacío y guardar'
    remove.onclick=()=>{
      draft.splice(draft.indexOf(empty),1)
      currentDay=previous===empty?draft[0]:previous
      renderDay()
      savePlans()
    }
    notice.append(remove)
  }
  $('#addExercise').focus({preventScroll:true})
}
function savePlans(){
  try{
    const empty=draft.find(day=>!day.exercises.length)
    if(empty)return showEmptyDay(empty)
    validatePlans(draft)
    const next=draft.find(r=>r.id===plan?.id)
    const changed=!next||JSON.stringify(next.exercises)!==JSON.stringify(plan?.exercises)
    const inProgress=all('.set input').some(input=>input.value)||$('#ratings [aria-pressed=true]')
    if(changed&&inProgress)throw Error('Hay un entreno en curso. Guarda la sesión antes de cambiar esta rutina.')
    commit({plans:draft})
    plans=copyPlans(draft)
    renderPlans()
    const active=plans.find(r=>r.id===(inProgress?plan.id:currentDay.id))||plans[0]
    if(inProgress){
      plan=active
      $('#plan').textContent=plan.name
      $('#focus').textContent=plan.focus
      all('#plans button').forEach((b,i)=>b.ariaPressed=String(plans[i]===plan))
    }else pick(active)
    draw()
    $('#editor').close()
    notify('Rutinas guardadas en este navegador')
  }catch(error){$('#editorError').textContent=error.message}
}
function setupEditor(){
  function moveDay(step){
    const index=draft.indexOf(currentDay)
    draft.splice(index,1)
    draft.splice(index+step,0,currentDay)
    renderDay()
  }
  $('#dayUp').onclick=()=>moveDay(-1)
  $('#dayDown').onclick=()=>moveDay(1)
  groups.forEach(([label],i)=>$('#group').add(new Option(label,i)))
  ;['Sin asignar','Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].forEach(
    (label,i)=>$('#weekday').add(new Option(label,i-1)))
  $('#editPlans').disabled=false
  $('#editPlans').onclick=()=>{
    showDraft(plans.length?plans:[blankDay()],plan?.id)
    $('#planFiles').open=false
    $('#editor').showModal()
  }
  $('#exitEditor').onclick=()=>$('#editor').close()
  $('#editDay').onchange=event=>{
    currentDay=draft.find(r=>r.id===event.target.value)
    renderDay()
    $('#editor').scrollTop=0
  }
  $('#dayName').oninput=event=>{
    currentDay.name=event.target.value.trim()
    const message=$('#emptyDayMessage')
    if(message)message.textContent='No se puede guardar. '+emptyDayMessage(currentDay,draft.length)
    $('#editDay').selectedOptions[0].textContent=currentDay.name||'Sin nombre'
  }
  $('#weekday').onchange=event=>{
    const value=Number(event.target.value)
    const other=draft.find(r=>value!==-1&&r.day===value&&r!==currentDay)
    if(other){
      if(!confirm('¿Dejar '+other.name+' sin día semanal para asignar este día?')){
        event.target.value=currentDay.day
        return
      }
      other.day=-1
    }
    currentDay.day=value
  }
  $('#newDay').onclick=()=>{
    currentDay=blankDay()
    draft.push(currentDay)
    renderDay()
    $('#dayName').select()
  }
  $('#removeDay').onclick=()=>{
    if(!confirm('¿Quitar '+currentDay.name+' del borrador?'))return
    draft.splice(draft.indexOf(currentDay),1)
    currentDay=draft[0]
    renderDay()
  }
  $('#addExercise').onclick=()=>{
    const manual=new Map()
    for(const r of draft)for(const e of r.exercises){
      if(e.id.startsWith('manual_'))manual.set(e.id,{move:e,info:e.muscle,search:exerciseWords(e.name+' '+e.muscle).join(' ')})
    }
    catalogItems=[...manual.values(),...library]
    $('#findMove').value=''
    $('#group').selectedIndex=0
    listMoves()
    $('#catalog').showModal()
    $('#catalog').scrollTop=0
  }
  $('#catalog').onclose=()=>photoObserver?.disconnect()
  $('#closeCatalog').onclick=()=>$('#catalog').close()
  $('#findMove').oninput=$('#group').onchange=listMoves
  $('#manual').onclick=()=>openMove({id:'manual_'+uid()},-1)
  $('#cancelMove').onclick=()=>$('#parameters').close()
  $('#moveForm').onsubmit=applyMove
  $('#exportPlans').onclick=exportPlans
  $('#importPlans').onclick=()=>$('#planFile').click()
  $('#planFile').onchange=importPlans
  $('#savePlans').onclick=savePlans
}
