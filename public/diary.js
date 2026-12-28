const diary = (() => {
  const fields=['kcal','protein','carbs','fat']
  const positive=n=>Number.isFinite(n)&&n>0
  const amount=n=>Number.isFinite(n)&&n>=0
  const score=n=>n==null||(Number.isInteger(n)&&n>=1&&n<=5)
  const text=s=>typeof s==='string'&&s.trim().length>0
  function validDay(d){
    return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&
      Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
  }
  function validate(data){
    const rows=(list,test)=>Array.isArray(list)&&list.every(r=>validDay(r?.day)&&test(r))
    if(data?.version!==1 ||
      !rows(data.sessions,s=>text(s.routine)&&score(s.fatigue)&&score(s.sleep)&&
        Array.isArray(s.sets)&&s.sets.length>0&&s.sets.length<=500&&s.sets.every(x=>
          text(x?.exercise)&&text(x.unit)&&Number.isInteger(x.number)&&x.number>0&&
          amount(x.kg)&&Number.isInteger(x.reps)&&x.reps>0&&x.reps<=9999)) ||
      !rows(data.meals,m=>text(m.name)&&m.name.length<=120&&fields.every(k=>amount(m[k]))) ||
      !rows(data.metrics,m=>positive(m.kg)&&(m.waist==null||positive(m.waist))&&
        (m.fat==null||(amount(m.fat)&&m.fat<=100))) ||
      new Set(data.metrics.map(m=>m.day)).size!==data.metrics.length)
      throw Error('Revisa el formato y los valores del diario.')
    return data
  }
  function read(){
    return state().diary
  }
  function save(path,item,routine){
    const data=read()
    if(path==='sessions'){
      const moves=new Map(routine.exercises.map(e=>[e.id,e]))
      item={...item,routineName:routine.name,sets:item.sets.map(x=>{
        const exercise=moves.get(x.exercise)
        return {...x,unit:exercise.unit||'reps',exerciseName:exercise.name}
      })}
    }
    if(path==='metrics')data.metrics=data.metrics.filter(m=>m.day!==item.day)
    data[path].push(item)
    commit({diary:validate(data)})
  }
  function view(from,end){
    const data=read()
    const start=new Date(Date.parse(end)-6*86400000).toISOString().slice(0,10)
    const ordered=rows=>rows.filter(r=>r.day<=end).sort((a,b)=>a.day.localeCompare(b.day))
    const history=ordered(data.sessions), body=ordered(data.metrics)
    const week=history.filter(s=>s.day>=start)
    const meals=data.meals.filter(m=>m.day>=start&&m.day<=end)
    const round=n=>Math.round(n*100)/100
    function average(field){
      const recorded=week.filter(s=>s[field]!=null)
      return recorded.length?round(sum(recorded,s=>s[field])/recorded.length):null
    }
    const records=new Map(), prs=[]
    let volume=0
    for(const s of history){
      const best=new Map()
      for(const x of s.sets){
        if(!x.unit.startsWith('rep')||!x.kg)continue
        if(s.day>=start)volume+=x.kg*x.reps
        best.set(x.exercise,Math.max(best.get(x.exercise)||0,round(rm(x.kg,x.reps))))
      }
      for(const [exercise,kg] of best){
        const previous=records.get(exercise)
        if(s.day>=start&&kg>previous)prs.push({day:s.day,exercise,estimated_1rm_kg:kg,previous_kg:previous})
        records.set(exercise,Math.max(previous||0,kg))
      }
    }
    return [history.filter(s=>s.day>=from),body.filter(m=>m.day>=from),meals.filter(m=>m.day===end),{
      start,end,sessions:week.length,sets:sum(week,s=>s.sets.length),volume_kg:round(volume),prs,
      fatigue_avg:average('fatigue'),sleep_avg:average('sleep'),
      meal_days:new Set(meals.map(m=>m.day)).size,
      nutrition:Object.fromEntries(fields.map(k=>[k,round(sum(meals,m=>m[k]))]))
    }]
  }
  return {read,save,view,validate}
})()
