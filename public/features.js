let audioContext
function primeAudio(){
  if(prefs?.sound===false)return
  try{
    audioContext??=new (window.AudioContext||window.webkitAudioContext)()
    audioContext.resume().catch(()=>{})
  }catch{}
}
function alarm(){
  try{if(prefs?.buzz!==false)navigator.vibrate?.([180,80,180])}catch{}
  if(prefs?.sound===false||!audioContext)return
  try{
    const ctx=audioContext,t=ctx.currentTime
    const tone=ctx.createOscillator(),gain=ctx.createGain()
    tone.frequency.setValueAtTime(660,t)
    tone.frequency.setValueAtTime(880,t+.14)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.17,t+.02)
    gain.gain.exponentialRampToValueAtTime(.001,t+.45)
    tone.connect(gain).connect(ctx.destination)
    tone.start(t)
    tone.stop(t+.46)
  }catch{}
}

const dayMs=86400000
function estimate(points,end,target){
  const recent=points.map(([d,w])=>[(Date.parse(d)-Date.parse(end))/dayMs,w]).filter(([x])=>x>=-27)
  if(recent.length<3||recent.at(-1)[0]-recent[0][0]<7)
    return 'Faltan registros para estimar la fecha. Anota al menos 3 pesos que abarquen 7 días en las últimas 4 semanas.'
  const mean=sum(recent,p=>p[0])/recent.length
  const slope=sum(recent,([x,y])=>(x-mean)*y)/sum(recent,([x])=>(x-mean)**2)
  const [offset,kg]=recent.at(-1)
  if((target-kg)*slope<=0)return 'Sin fecha estimada. La tendencia reciente no se acerca a la meta.'
  const days=offset+Math.ceil((target-kg)/slope)
  if(days<1||days>3650)return 'Sin fecha fiable. Actualiza tus medidas para recalcular la tendencia.'
  const date=new Date(Date.parse(end)+days*dayMs)
  return 'Fecha estimada · '+date.toLocaleDateString('es-ES',{dateStyle:'long',timeZone:'UTC'})+' · '+fmt(slope*7)+' kg/semana'
}
function drawWeight(body,start,end){
  const merged=new Map(body.filter(m=>m.day>=start&&m.day<=end).map(m=>[m.day,m.kg]))
  const points=[...merged].sort(([a],[b])=>a.localeCompare(b))
  const {initial,target}=prefs||{}
  let html=chart('Peso corporal · kg',points)
  if(points.length&&initial&&target&&initial!==target){
    const ratio=(points.at(-1)[1]-initial)/(target-initial)
    const percent=Math.max(0,Math.min(100,ratio*100))
    html+=`<div class="line"><h2>${fmt(initial)} → ${fmt(target)} kg</h2><b>${fmt(percent)} %</b></div>
      <progress aria-label="Objetivo de peso" max="100" value="${percent}"></progress>
      <p>${ratio>=1?'Meta alcanzada':estimate(points,end,target)}</p>`
  }else if(points.length)html+='<p>Personaliza el peso de partida y el objetivo en Ajustes para ver el avance.</p>'
  else html+='<p>Guarda tu primera medida para calcular el progreso y la fecha estimada.</p>'
  $('#weight').innerHTML=html
}

// Coordenadas de la mitad derecha de cada silueta. Se reflejan en el eje central.
const regions=[
  [/pecho/i,0,'M2 32 Q12 27 20 34 L17 46 Q9 50 2 45Z'],
  [/deltoides|hombro/i,0,'M17 29 Q29 29 28 43 L21 39Z'],
  [/posterior/i,1,'M17 29 Q29 29 28 43 L21 39Z'],
  [/dorsal|espalda/i,1,'M2 31 L20 34 L13 59 L2 49Z'],
  [/tríceps/i,1,'M21 41 L28 44 L31 59 L25 57Z'],
  [/bíceps|braquial/i,0,'M21 41 L28 44 L31 59 L25 57Z'],
  [/antebrazo|braquiorradial/i,0,'M26 61 L32 60 L38 81 L34 82Z'],
  [/abdominal|core/i,0,'M2 50 H9 L8 74 L2 78Z'],
  [/cuello/i,0,'M0 22 H6 L8 27 H0Z'],
  [/trapecio/i,1,'M0 23 L20 30 L0 42Z'],
  [/aductores/i,0,'M2 85 L10 82 L6 105Z'],
  [/abductores/i,0,'M14 72 L18 76 L18 94 L13 86Z'],
  [/oblicuos/i,0,'M11 49 L17 48 L14 70 L10 74Z'],
  [/glúteo/i,1,'M2 70 L15 70 Q23 92 2 87Z'],
  [/isquio/i,1,'M3 90 L17 90 L14 111 L6 110Z'],
  [/cuádriceps/i,0,'M3 83 L17 76 Q21 94 13 111 L6 109Z'],
  [/gemelos|sóleo/i,1,'M7 117 Q18 111 17 130 L12 143Z']
]
function muscleMap(muscle){
  const half='M0 22 H6 L8 25 L22 29 Q29 30 30 43 L34 60 L40 84 Q42 95 35 89 L31 79 L21 48 L16 65 Q22 86 16 113 Q22 127 14 150 L19 155 H7 L3 116 L0 92'
  return `<svg viewBox="0 0 220 180" role="img" aria-label="Zona muscular: ${escapeText(muscle)}">
    ${['Frente','Espalda'].map((title,i)=>`<g transform="translate(${55+110*i} 0)">
      <ellipse cy="14" rx="9" ry="11" fill="#77736e"/>
      ${[1,-1].map(dir=>`<g transform="scale(${dir} 1)">
        <path d="${half}" fill="#77736e"/>
        ${regions.filter(([match,side])=>side===i&&match.test(muscle)).map(([, ,d])=>`<path d="${d}" fill="#ffcc91"/>`).join('')}
      </g>`).join('')}
      <text y="174" text-anchor="middle" fill="currentColor" font-size="11">${title}</text></g>`).join('')}
  </svg>`
}

function renderDiagram(exercise){
  $('#diagram').replaceChildren(exercisePreview(exercise))
  $('#muscle').textContent=exercise.muscle
}

// Solo los ID conocidos del catálogo pueden solicitar una imagen externa.
function exercisePreview(exercise,observer){
  const box=document.createElement('span')
  box.className='movePreview'
  box.innerHTML=muscleMap(exercise.muscle)
  const row=resolveMove(exercise)
  if(!row||withoutPhotos.has(row[0]))return box
  const img=new Image()
  img.loading='eager'
  img.decoding='async'
  img.alt='Ejemplo de '+exercise.name
  img.referrerPolicy='no-referrer'
  img.crossOrigin='anonymous'
  img.onload=()=>box.replaceChildren(img)
  const folder='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'+encodeURIComponent(row[0])+'/'
  const src=folder+'0.jpg'
  img.onerror=()=>{
    if(img.src===src){img.src=folder+'1.jpg';return}
    img.remove()
    box.dispatchEvent(new Event('photoerror'))
  }
  box.append(img)
  if(observer){
    img.dataset.src=src
    observer.observe(img)
  }else img.src=src
  return box
}
