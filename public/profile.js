// Cada origen y ruta tienen un único diario independiente.
const storeKey='serie:public:v1:'+new URL('.',document.baseURI).pathname
const translations={
  Dumbbell_Bench_Press:'Press de banca con mancuernas',Dumbbell_Shoulder_Press:'Press de hombros',
  Triceps_Pushdown:'Extensión de tríceps en polea',Side_Lateral_Raise:'Elevaciones laterales',
  'Wide-Grip_Lat_Pulldown':'Jalón al pecho',Seated_Cable_Rows:'Remo sentado en polea',
  Dumbbell_Bicep_Curl:'Curl de bíceps',Leg_Press:'Prensa de piernas',Lying_Leg_Curls:'Curl femoral tumbado',
  Standing_Calf_Raises:'Elevación de gemelos',Goblet_Squat:'Sentadilla goblet',Pushups:'Flexiones',
  Dumbbell_Incline_Row:'Remo con pecho apoyado',Hammer_Curls:'Curl martillo',Face_Pull:'Face pull',
  Leg_Extensions:'Extensión de rodilla',Seated_Leg_Curl:'Curl femoral sentado'
}
const geminiKeySlot=storeKey+':geminiKey'
let prefs,proxy='',scanPassword='',scanMode='proxy'
function showScannerFields(){
  const direct=$('#scanMode').value==='direct'
  $('#proxyFields').hidden=$('#proxyFields').disabled=direct
  $('#directFields').hidden=$('#directFields').disabled=!direct
}
function blankDay(){
  return {id:'day_'+uid(),name:'Nuevo día',focus:'Personalizada',day:-1,exercises:[]}
}
function state(){
  const raw=localStorage.getItem(storeKey)
  return raw?JSON.parse(raw):{version:1,profile:null,plans:[],diary:{version:1,sessions:[],metrics:[],meals:[]}}
}
function commit(changes){
  const next={...state(),...changes}
  try{localStorage.setItem(storeKey,JSON.stringify(next))}
  catch{throw Error('No se pudo guardar. Comprueba los permisos y el espacio del navegador.')}
}
function checkProfile(p){
  const optional=n=>n===null||Number.isFinite(n)&&n>0
  if(!validText(p?.appName,28)||!optional(p.initial)||!optional(p.target)||
     typeof p.sound!=='boolean'||typeof p.buzz!=='boolean'||!Object.keys(labels).every(k=>optional(p.goals?.[k])))
    throw Error('Revisa los datos del perfil.')
  return {appName:p.appName,initial:p.initial,target:p.target,sound:p.sound,buzz:p.buzz,
    goals:Object.fromEntries(Object.keys(labels).map(k=>[k,p.goals[k]]))}
}
function backup(){
  try{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(state(),null,2)],{type:'application/json'}))
    link.download='serie-backup-'+day.value+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }catch(error){profileError(error)}
}
function profileError(error){
  if($('#settings').open)$('#settingsError').textContent=error.message
  else failure(error)
}
async function readJSON(file){
  if(!file||file.size>10000000)throw Error('Elige un archivo JSON de hasta 10 MB.')
  try{return JSON.parse(await file.text())}catch{throw Error('El archivo no contiene JSON válido.')}
}
async function restoreBackup(event){
  const file=event.target.files[0]
  event.target.value=''
  if(!file)return
  try{
    const data=await readJSON(file)
    if(event.target.id==='startFile'&&Array.isArray(data)){
      showDraft(validatePlans(data))
      $('#planFiles').open=false
      $('#editor').showModal()
      return
    }
    if(data?.version!==1||!Array.isArray(data.plans))throw Error('Se necesita una copia completa de Serie.')
    const next={version:1,profile:data.profile===null?null:checkProfile(data.profile),
      plans:data.plans.length?validatePlans(data.plans):[],diary:diary.validate(data.diary)}
    if(!confirm('¿Reemplazar el perfil, las rutinas y el diario de este navegador? La copia contiene '+next.diary.sessions.length+' sesiones y '+next.diary.meals.length+' comidas.'))return
    commit(next)
    location.reload()
  }catch(error){profileError(error)}
}
function showPreferences(){
  for(const k of ['appName','initial','target'])$('#'+k).value=prefs?.[k]??''
  for(const k of ['sound','buzz'])$('#'+k).checked=prefs?.[k]??true
  for(const k in labels)$('#goal-'+k).value=prefs?.goals[k]??''
  $('#scanMode').value=scanMode
  const hasKey=!!localStorage.getItem(geminiKeySlot)
  $('#geminiKey').placeholder=hasKey?'Guardada · escribe para sustituir':'Pega tu clave personal'
  $('#geminiKey').value=''
  $('#forgetLabel').hidden=$('#removeOnSwitch').hidden=!hasKey
  $('#forgetKey').checked=$('#geminiKey').disabled=false
  showScannerFields()
  $('#proxy').value=proxy
  $('#scanPassword').value=scanPassword
  $('#settingsError').textContent=''
  $('#restOptions').open=$('#extras').open=$('#accountFiles').open=false
  $('#settings').showModal()
  $('#settings').scrollTop=0
}
function updateProfile(){
  $('#brand').textContent=prefs?.appName||config.name
  document.title=$('#brand').textContent+' · Entrenamiento'
  const direct=scanMode==='direct'
  const ready=scannerReady()
  $('#destination').textContent=ready
    ?direct?'Análisis directo · La foto o descripción se enviará a Google Gemini.':
      'Solo al analizar se envía la foto o descripción a '+new URL(proxy).host+' y Gemini.'
    :'Activa el escáner en Ajustes → IA / Escáner. Puedes registrar comidas a mano.'
  $('#scan').hidden=!ready
}
function workerURL(value){
  if(!value)return ''
  let url
  try{url=new URL(value)}catch{}
  if(!url||url.protocol!=='https:'||url.username||url.password||url.search||url.hash)
    throw Error('Usa una URL HTTPS sin credenciales, parámetros ni fragmentos.')
  return url.href
}
async function saveProfile(event){
  event.preventDefault()
  try{
    const readNumber=id=>$(id).value===''?null:$(id).valueAsNumber
    const profile=checkProfile({appName:$('#appName').value.trim()||config.name,
      initial:readNumber('#initial'),target:readNumber('#target'),sound:$('#sound').checked,buzz:$('#buzz').checked,
      goals:Object.fromEntries(Object.keys(labels).map(k=>[k,readNumber('#goal-'+k)]))})
    const mode=$('#scanMode').value
    const direct=mode==='direct'
    const url=direct?proxy:workerURL($('#proxy').value.trim())
    const password=direct?'':$('#scanPassword').value.trim()
    const key=direct?$('#geminiKey').value.trim():''
    if(key&&/\s/.test(key))throw Error('Revisa la clave de Gemini. No debe contener espacios.')
    commit({profile})
    if(!direct||$('#forgetKey').checked)localStorage.removeItem(geminiKeySlot)
    else if(key)localStorage.setItem(geminiKeySlot,key)
    localStorage.setItem(storeKey+':scanMode',mode)
    localStorage.setItem(storeKey+':scanner',url)
    if(url&&password)sessionStorage.setItem(storeKey+':password',password)
    else sessionStorage.removeItem(storeKey+':password')
    prefs=profile
    scanMode=mode
    proxy=url
    scanPassword=url?password:''
    updateProfile()
    $('#settings').close()
    await refresh()
  }catch(error){profileError(error)}
}
function setupProfile(){
  const saved=state()
  plans=saved.plans
  prefs=saved.profile
  try{
    if(localStorage.getItem(storeKey+':scanMode')==='direct')scanMode='direct'
    proxy=workerURL(localStorage.getItem(storeKey+':scanner'))
    scanPassword=sessionStorage.getItem(storeKey+':password')||''
  }catch{}
  $('#goals').innerHTML=Object.entries(labels).map(([k,label])=>
    `<label>${label}<input type="number" step="any" min="0.1" id="goal-${k}"></label>`).join('')
  $('#settingsButton').disabled=false
  $('#settingsButton').onclick=showPreferences
  $('#startImport').onclick=()=>$('#startFile').click()
  $('#startFile').onchange=restoreBackup
  $('#preferences').onsubmit=saveProfile
  $('#scanMode').onchange=showScannerFields
  $('#forgetKey').onchange=()=>{
    $('#geminiKey').disabled=$('#forgetKey').checked
    $('#geminiKey').value=''
  }
  $('#settings').onclose=()=>{$('#scanPassword').value=$('#geminiKey').value=''}
  $('#cancelSettings').onclick=()=>$('#settings').close()
  $('#myPlans').onclick=()=>{$('#settings').close();$('#editPlans').click()}
  $('#createDay').onclick=()=>$('#editPlans').click()
  $('#proxy').oninput=()=>$('#scanPassword').value=''
  $('#downloadAll').onclick=$('#backup').onclick=backup
  $('#loadAll').onclick=$('#restore').onclick=()=>$('#backupFile').click()
  $('#backupFile').onchange=restoreBackup
  updateProfile()
}
