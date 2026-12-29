const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt = n => n.toLocaleString('es-ES',{maximumFractionDigits:2})
const sum = (arr,fn) => arr.reduce((v,x)=>v+fn(x),0)
const day = $('#day')
day.value = new Intl.DateTimeFormat('sv-SE').format(new Date())
const labels = {kcal:'Energía · kcal', protein:'Proteína · g', carbs:'Hidratos · g', fat:'Grasas · g'}
let plans, config, plan, sessions=[], metrics=[], toast
function notify(text){
  const output=$('output')
  clearTimeout(toast)
  output.textContent=text
  output.hidden=false
  toast=setTimeout(()=>output.hidden=true,4000)
}
function failure(error){notify(error.message || 'No se pudo conectar')}
all('nav button').forEach(button=>button.onclick=()=>{
  all('nav button').forEach(b=>b.ariaPressed=String(b===button))
  all('section').forEach(s=>s.hidden=s.id!==button.dataset.page)
  window.scrollTo(0,0)
})
function pick(r){
  all('#ratings button').forEach(b=>b.ariaPressed='false')
  plan=r
  $('#trainingHead').hidden=!r
  $('#emptyPlan').hidden=!!r
  $('.hero').hidden=$('#work').hidden=!r
  if(!r){$('#cards').replaceChildren();return}
  $('#plan').textContent=r.name
  $('#focus').textContent=r.focus
  all('#plans button').forEach((b,i)=>{
    b.ariaPressed=String(plans[i]===r)
    if(plans[i]===r) $('#plans').scrollLeft=b.offsetLeft-$('#plans').offsetLeft-10
  })
  $('#cards').innerHTML=r.exercises.map((e,i)=>`
    <article><small>${String(i+1).padStart(2,'0')} / ${escapeText(e.muscle)}</small>
    <div class="line"><h2>${escapeText(e.name)}</h2>
    <button class="past" type="button" aria-label="Última sesión de ${escapeText(e.name)}" aria-haspopup="dialog">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l4 2"/>
      </svg></button></div>
    <div class="line"><span>${e.sets} × ${e.repsMin}–${e.repsMax} · RIR ${escapeText(e.rir)}</span>
    <button type="button" data-rest="${e.rest}">◷ ${e.rest} s</button></div>
    <div class="row"><span>N.º</span><span>kg</span><span>${escapeText(e.unit||'reps')}</span><span>Hecha</span></div>
    ${Array.from({length:e.sets},(_,j)=>`<div class="row set" data-index="${i}" data-number="${j+1}">
    <span>${j+1}</span><input aria-label="Peso en kg" type="number" step="any" min="0" placeholder="0">
    <input aria-label="${escapeText(e.unit||'Repeticiones')}" type="number" min="1" max="9999" placeholder="${e.repsMin}">
    <button type="button" aria-label="Completar serie ${j+1}" aria-pressed="false">✓</button></div>`).join('')}</article>`).join('')
  all('.past').forEach((b,i)=>b.onclick=()=>showLast(r.exercises[i]).catch(()=>$('#lastSets').textContent='Historial no disponible.'))
  all('[data-rest]').forEach(b=>b.onclick=()=>startTimer(+b.dataset.rest))
  all('.set').forEach(row=>{
    const button=row.querySelector('button')
    const [kg,reps]=row.querySelectorAll('input')
    button.onclick=()=>{
      const check=button.ariaPressed!=='true'
      if(check){
        reps.required=true
        if(!kg.reportValidity()||!reps.reportValidity()){reps.required=false;return}
        startTimer(plan.exercises[row.dataset.index].rest)
      }
      button.ariaPressed=String(check)
      kg.readOnly=reps.readOnly=check
      reps.required=check
      count()
    }
  })
  count()
}
function checked(){return all('.set').filter(row=>row.querySelector('button').ariaPressed==='true')}
function count(){
  const n=checked().length, total=all('.set').length
  $('#count').textContent=n+' / '+total+' series'
  $('#done').max=total
  $('#done').value=n
}
function discardOK(){
  return !all('.set input').some(input=>input.value) || confirm('¿Descartar las series sin guardar?')
}
let deadline,remaining,interval
function tick(){
  const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000))
  $('#clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  if(!seconds){
    $('#timer').close()
    clearInterval(interval)
    alarm()
    notify('Descanso terminado')
  }
}
function startTimer(seconds){
  primeAudio()
  remaining=0
  deadline=Date.now()+seconds*1000
  $('#pause').textContent='Pausar'
  $('#timer').showModal()
  clearInterval(interval)
  interval=setInterval(tick,250)
  tick()
}
$('#rest').onclick=()=>startTimer(90)
$('#timer').onclose=()=>clearInterval(interval)
$('#skip').onclick=()=>$('#timer').close()
$('#pause').onclick=()=>{
  if(remaining) startTimer(remaining/1000)
  else{
    remaining=Math.max(1,deadline-Date.now())
    clearInterval(interval)
    $('#pause').textContent='Seguir'
  }
}
$('#add').onclick=()=>{
  if(remaining){remaining+=15000;deadline=Date.now()+remaining}
  else deadline+=15000
  tick()
}
const rm=(kg,reps)=>reps===1?kg:kg*(1+reps/30)
function calculate(){
  const [total,bar,reps]=all('#tools input').map(x=>x.valueAsNumber)
  let left=(total-bar)/2
  if(!(left>=0 && bar>=0 && reps>0 && Number.isInteger(reps))) {
    $('#result').textContent='Revisa el peso total, la barra y las repeticiones.'
    return
  }
  const plates=[]
  for(const size of [25,20,15,10,5,2.5,1.25]){
    const n=Math.floor(left/size)
    if(n) plates.push(n+' × '+fmt(size))
    left-=n*size
  }
  $('#result').textContent='Por lado · '+(plates.join(' + ')||'Sin discos')+(left?' (faltan '+fmt(left)+' kg por lado)':'')+' · 1RM estimada '+fmt(rm(total,reps))+' kg'
}
$('#calc').onclick=()=>{calculate();$('#tools').showModal()}
$('#tools').oninput=calculate
$('#fields').innerHTML=Object.entries(labels).map(([k,label])=>`<label>${label}<input required type="number" step="any" min="0" name="${k}"></label>`).join('')
function showMeals(items){
  $('#macros').innerHTML=Object.entries(labels).map(([k,label])=>{
    const value=sum(items,m=>m[k]), goal=prefs?.goals[k]
    if(!goal)return `<div class="line noGoal"><small>${label}</small><b>${fmt(value)}</b></div>`
    const left=Math.max(0,goal-value)
    return `<small>${label}</small><div class="grid">
      <div>Actual<b>${fmt(value)}</b></div><div>Objetivo<b>${fmt(goal)}</b></div>
      <div>Restante<b>${fmt(left)}</b></div></div>
      <progress aria-label="${label}" value="${value}" max="${goal}"></progress>`
  }).join('')
  $('#list').innerHTML=items.map(m=>`<article><div class="line"><b>${escapeText(m.name)}</b><span>${fmt(m.kcal)} kcal</span></div>
    <small>P ${fmt(m.protein)} · H ${fmt(m.carbs)} · G ${fmt(m.fat)} g</small></article>`).join('')
}
function chart(title,points){
  if(!points.length) return '<p>'+title+' · Sin registros</p>'
  const vals=points.map(p=>p[1]), min=Math.min(...vals), max=Math.max(...vals)
  const first=Date.parse(points[0][0]), span=Date.parse(points.at(-1)[0])-first
  const coords=points.map(([date,value],i)=>[6+288*(span?(Date.parse(date)-first)/span:i/Math.max(1,points.length-1)),max===min?40:72-64*(value-min)/(max-min)])
  return `<p>${title}<span>${fmt(vals.at(-1))}</span></p>
  <svg viewBox="0 0 300 80" role="img" aria-label="${title}">
  <path d="M0 72H300 M0 40H300 M0 8H300" stroke="#ffffff19"/>
  <polyline points="${coords.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>
  ${coords.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"><title>${points[i][0]} · ${fmt(vals[i])}</title></circle>`).join('')}</svg>
  <div class="line"><small>${points[0][0]}</small><small>${points.at(-1)[0]}</small></div>`
}
function draw(){
  const strength=[],volume=[]
  for(const s of sessions){
    const sets=s.sets.filter(x=>x.unit.startsWith('rep'))
    const best=sets.filter(x=>x.exercise===$('#exercise').value).map(x=>rm(x.kg,x.reps))
    if(best.length) strength.push([s.day,Math.max(...best)])
    volume.push([s.day,sum(sets,x=>x.reps*x.kg)])
  }
  $('#charts').innerHTML=chart('1RM estimada · kg',strength)+chart('Volumen por sesión · kg',volume)+

    chart('Cintura · cm',metrics.filter(m=>m.waist).map(m=>[m.day,m.waist]))
}
async function refresh(){
  const d=day.value
  const start=new Date(Date.parse(d)-(+$('#range').value-1)*86400000).toISOString().slice(0,10)
  const [history,body,items,week]=diary.view(start,d)
  sessions=history
  drawWeight(body,start,d)
  metrics=body
  $('#history').innerHTML=history.filter(s=>s.day===d).map(s=>{
    const routine=plans.find(r=>r.id===s.routine)
    const rows=s.sets.map(x=>{
      const exercise=routine?.exercises.find(e=>e.id===x.exercise)
      return `<p>${escapeText(x.exerciseName||exercise?.name||x.exercise)} · #${x.number} · ${fmt(x.kg)} kg × ${x.reps} ${escapeText(x.unit)}</p>`
    })
    return `<article><details><summary>Guardado · ${escapeText(s.routineName||routine?.name||s.routine)} · ${s.sets.length} series</summary>
      <p>Fatiga ${s.fatigue??'—'} · Sueño ${s.sleep??'—'}</p>${rows.join('')}</details></article>`
  }).join('')
  $('#period').textContent=week.start+' — '+week.end
  $('#summary').innerHTML=`<div>Sesiones<b>${week.sessions}</b></div><div>Series<b>${week.sets}</b></div><div>kg totales<b>${fmt(week.volume_kg)}</b></div>`
  $('#summary').innerHTML+=`<div>PRs<b>${week.prs.length}</b></div><div>Fatiga<b>${week.fatigue_avg??'—'}</b></div><div>Sueño<b>${week.sleep_avg??'—'}</b></div>`
  const current=metrics.find(m=>m.day===d)
  for(const input of all('#metric input')) input.value=current?.[input.name]??''
  showMeals(items)
  draw()
}
function bind(form,path){
  form.onsubmit=async event=>{
    event.preventDefault()
    const data={day:day.value}
    for(const [k,v] of new FormData(form)) data[k]=k==='name'?v.trim():v===''?null:Number(v)
    if(path==='sessions'){
      data.routine=plan.id
      for(const b of all('#ratings [aria-pressed=true]')) data[b.dataset.score]=Number(b.value)
      data.sets=checked().map(row=>{
        const [kg,reps]=row.querySelectorAll('input')
        return {exercise:plan.exercises[row.dataset.index].id,number:+row.dataset.number,kg:+kg.value,reps:+reps.value}
      })
      if(!data.sets.length)return notify('Marca al menos una serie con ✓')
      if(all('.set input').some(x=>!x.readOnly&&x.value)&&!confirm('Solo se guardarán las series marcadas. ¿Continuar?'))return
    }
    const reviewing=form.id==='confirmMeal'
    if(reviewing) data.day=form.dataset.day
    const button=form.querySelector('.primary')
    button.disabled=true
    if(reviewing) $('#cancelScan').disabled=true
    try{
      diary.save(path,data,plan)
      if(reviewing){
        $('#review').close()
        $('#scan').reset()
        scanStatus.textContent=''
      }
      if(path==='sessions') pick(plan)
      if(path==='meals') form.reset()
      notify('Guardado en este navegador')
      await refresh()
    }catch(error){
      if(reviewing && $('#review').open) $('#saveError').textContent=error.message
      else failure(error)
    }
    finally{
      button.disabled=false
      if(reviewing) $('#cancelScan').disabled=false
    }
  }
}
bind($('#meal'),'meals')
bind($('#metric'),'metrics')
bind($('#work'),'sessions')
$('#range').onchange=()=>refresh().catch(failure)
$('#exercise').onchange=draw
function renderPlans(){
  const selected=$('#exercise').value
  $('#plans').replaceChildren()
  $('#exercise').replaceChildren()
  const exercises=new Map()
  plans.forEach(r=>{
    const b=document.createElement('button')
    b.textContent=r.name
    b.onclick=()=>{if(r!==plan&&discardOK())pick(r)}
    $('#plans').append(b)
    r.exercises.filter(e=>!e.isTime).forEach(e=>exercises.set(e.id,e.name))
  })
  exercises.forEach((name,id)=>$('#exercise').add(new Option(name,id)))
  if(exercises.has(selected))$('#exercise').value=selected
}
async function init(){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(console.error)
  const [settings,rows]=await Promise.all(['./config.json','./catalog.json'].map(async path=>{
    const response=await fetch(path)
    if(!response.ok)throw new Error('Error al cargar '+path)
    return response.json()
  }))
  config=settings
  initializeCatalog(rows)
  setupProfile()
  setupEditor()
  renderPlans()
  let active=day.value
  function selectDay(){
    active=day.value
    pick(plans.find(r=>r.day===new Date(active).getUTCDay())||plans[0])
    refresh().catch(failure)
  }
  day.onchange=()=>{
    if(!day.value||!discardOK()){day.value=active;return}
    selectDay()
  }
  selectDay()
}

for(const [field,title,scale] of [['fatigue','Fatiga','Mínima → Máxima'],['sleep','Sueño','Muy malo → Excelente']]){
  const group=document.createElement('fieldset')
  group.innerHTML=`<legend>${title} · ${scale}</legend><div class="line"></div>`
  for(let n=1;n<=5;n++){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.score=field
    button.value=button.textContent=n
    button.ariaPressed='false'
    button.onclick=()=>{
      const active=button.ariaPressed==='true'
      group.querySelectorAll('button').forEach(b=>b.ariaPressed='false')
      button.ariaPressed=String(!active)
    }
    group.querySelector('div').append(button)
  }
  $('#ratings').append(group)
}

const reviewForm=$('#confirmMeal')
reviewForm.innerHTML=$('#meal article').innerHTML
reviewForm.querySelector('#fields').id='reviewFields'
reviewForm.querySelector('button').textContent='Confirmar y guardar'
bind(reviewForm,'meals')
$('#cancelScan').onclick=()=>$('#review').close()
$('#review').oncancel=e=>{
  if(reviewForm.querySelector('button').disabled)e.preventDefault()
}
$('#review').onclose=()=>reviewForm.reset()
const camera=$('#camera'),live=$('#live'),capture=$('#capture')
const scanStatus=$('#scanStatus')
let cameraRequest=0
function stopCamera(){
  cameraRequest++
  live.srcObject?.getTracks().forEach(track=>track.stop())
  live.srcObject=null
  capture.disabled=true
  camera.close()
}
$('#closeCamera').onclick=stopCamera
camera.oncancel=stopCamera
camera.onclose=()=>{if(!camera.open&&live.srcObject)stopCamera()}
window.addEventListener('pagehide',stopCamera)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&camera.open)stopCamera()
})
$('#openCamera').onclick=async()=>{
  if(!scannerReady())return
  scanStatus.textContent=''
  if(!window.isSecureContext){
    scanStatus.textContent='La cámara necesita HTTPS. Abre la web con HTTPS o sube una foto desde la galería.'
    return
  }
  if(!navigator.mediaDevices?.getUserMedia){
    scanStatus.textContent='Este navegador no permite abrir la cámara. Usa «Subir desde galería».'
    return
  }
  const id=++cameraRequest
  capture.disabled=true
  $('#cameraStatus').textContent='Esperando permiso de cámara…'
  camera.showModal()
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
    if(id!==cameraRequest||!camera.open){
      stream.getTracks().forEach(track=>track.stop())
      return
    }
    live.srcObject=stream
    stream.getVideoTracks()[0].onended=()=>{
      if(id!==cameraRequest)return
      stopCamera()
      scanStatus.textContent='Se perdió la cámara. Vuelve a abrirla o usa la galería.'
    }
    await live.play()
    if(id!==cameraRequest)return
    $('#cameraStatus').textContent=scanMode==='direct'?'La captura se enviará directamente a Google Gemini.':'La captura se enviará a tu proxy.'
    capture.disabled=!scannerReady()
  }catch(error){
    if(id!==cameraRequest)return
    stopCamera()
    scanStatus.textContent=(error.name==='NotAllowedError'?'Permiso de cámara denegado. Habilítalo en el navegador.':'No se pudo abrir la cámara. Comprueba que esté disponible.')+' También puedes usar «Subir desde galería».'
  }
}
function jpeg(source){
  const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight
  if(!w||!h)throw Error('No se pudo leer la imagen. Inténtalo de nuevo.')
  const ratio=Math.min(1,1024/Math.max(w,h))
  const canvas=$('#frame')
  canvas.width=Math.max(1,Math.round(w*ratio))
  canvas.height=Math.max(1,Math.round(h*ratio))
  try{
    canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height)
    return canvas.toDataURL('image/jpeg',.82).split(',')[1]
  }finally{canvas.width=canvas.height=0}
}
capture.onclick=()=>{
  let image
  try{image=jpeg(live)}
  catch{scanStatus.textContent='No se pudo capturar la foto. Inténtalo de nuevo.'}
  finally{stopCamera()}
  if(image)analyseMeal(image)
}
$('#photo').onchange=async event=>{
  const file=event.target.files[0]
  event.target.value=''
  if(!file)return
  if(!scannerReady())return
  if(file.size>15*1024*1024||!file.type.startsWith('image/')){
    scanStatus.textContent='Elige una imagen de hasta 15 MB.'
    return
  }
  const photo=new Image()
  photo.src=URL.createObjectURL(file)
  setScanning(true)
  let image
  try{
    await photo.decode()
    image=jpeg(photo)
  }catch{scanStatus.textContent='No se pudo leer la foto. Usa JPEG o PNG.'}
  finally{
    URL.revokeObjectURL(photo.src)
    photo.removeAttribute('src')
    setScanning(false)
  }
  if(image)analyseMeal(image)
}
function setScanning(busy){
  for(const control of [...$('#scan').elements,day,$('#settingsButton')])control.disabled=busy
}
$('#scan').onsubmit=event=>{
  event.preventDefault()
  analyseMeal('')
}
async function analyseMeal(image){
  if(!scannerReady())return
  const text=$('#scan textarea').value.trim(),date=day.value
  if(!image&&!text){scanStatus.textContent='Describe la comida para analizar el texto.';return}
  setScanning(true)
  scanStatus.textContent='Analizando la comida…'
  try{
    const data=await scanFood(text,image)
    for(const input of reviewForm.querySelectorAll('input'))input.value=data[input.name]
    reviewForm.dataset.day=date
    $('#scanDay').textContent=date
    $('#saveError').textContent=scanStatus.textContent=''
    $('#review').showModal()
  }catch(error){scanStatus.textContent=error.message}
  finally{setScanning(false)}
}
init().catch(failure)