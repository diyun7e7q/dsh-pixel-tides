// Only subscription metadata is read. No prompt, reasoning text, file names or tool arguments.
function classifyCalls(calls){
 if(!calls?.length)return ''
 for(let i=calls.length-1;i>=0;i--){
  const call=calls[i]
  if(!['start','preparing','prepare',undefined].includes(call.phase))continue
  const sub=classifyCalls(call.subCalls)
  if(sub)return sub
  const n=(call.name||'').toLowerCase().split(/[./:]/).pop()
  if(/(^|_)(search|find|glob|grep|fetch|lookup|browse|web|query)(_|$)/.test(n))return 'searching'
  if(/(^|_)(read|list|view|open|inspect|load|cat|ls)(_|$)/.test(n))return 'reading'
  if(/(^|_)(edit|write|patch|replace|bash|pwsh|shell|run|powershell|exec|execute|python|terminal|create)(_|$)/.test(n))return 'coding'
 }
 return ''
}
function phaseOf(s){
 if(s.removed)return 'idle'
 if(s.promptError||s.openState==='error')return 'error'
 if(s.running)return 'running'
 if(s.lastAgentError)return 'error'
 if(s.pendingSubmissions?.length||s.awaitingFirstTurn)return 'pending'
 return 'idle'
}
function mood(phase,pending,activity,rest){
 if(pending)return 'waiting'
 if(phase==='error')return 'error'
 if(phase==='running')return activity||'thinking'
 if(phase==='pending')return 'thinking'
 return rest
}

function localDayKey(ms){
 const d=new Date(ms)
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function computeStreak(allDays,today){
 const cur=new Date(today)
 if(!allDays.get(localDayKey(cur.getTime()))){
  cur.setDate(cur.getDate()-1)
  if(!allDays.get(localDayKey(cur.getTime())))return 0
 }
 let count=0
 while(allDays.get(localDayKey(cur.getTime()))){
  count++
  cur.setDate(cur.getDate()-1)
 }
 return count
}

const VOYAGE_STAGES=[
 [1,'跃出近地轨道','Low Earth Orbit'],
 [5,'掠过月球静海','Sea of Tranquility'],
 [15,'穿过火星轨道','Mars Crossing'],
 [35,'巡航木星环带','Jovian Rings'],
 [70,'抵达土星光环','Saturnian Halo'],
 [120,'越过柯伊伯带','Kuiper Frontier'],
 [200,'航向猎户旋臂','Orion Arm'],
 [360,'深空星海远航','Deep Starlight']
]

function voyageMilestone(totalSessions,lang='zh'){
 if(!totalSessions||totalSessions<1)return null
 let idx=0
 for(let i=0;i<VOYAGE_STAGES.length;i++){
  if(totalSessions>=VOYAGE_STAGES[i][0])idx=i
 }
 const en=lang==='en'
 const stage=en?VOYAGE_STAGES[idx][2]:VOYAGE_STAGES[idx][1]
 const next=VOYAGE_STAGES[idx+1]||null
 const rem=next?next[0]-totalSessions:0
 const text=en?`${totalSessions} ${totalSessions===1?'voyage':'voyages'} · ${stage}`:`累计 ${totalSessions} 次星航 · ${stage}`
 const hint=en
  ?(next?`Complete ${rem} more ${rem===1?'session':'sessions'} to reach "${next[2]}"`:'Deep Starlight voyage reached')
  :(next?`再完成 ${rem} 次会话即可「${next[1]}」`:'已抵达深空星海远航阶段')
 return {stage,text,hint,nextAt:next?next[0]:null}
}

function summarizeSessions(snapshot,range='all',now=new Date()){
 const raw=snapshot?.byId?Object.values(snapshot.byId):Array.isArray(snapshot?.items)?snapshot.items:[]
 const real=raw.filter(s=>s&&!s.blank&&!s.parentSessionId&&typeof s.updatedAt==='number'&&s.updatedAt>0)
 const today=new Date(now.getFullYear(),now.getMonth(),now.getDate())
 const todayKey=localDayKey(today.getTime())
 const cutoff=range==='7d'?today.getTime()-6*86400000:range==='30d'?today.getTime()-29*86400000:0
 const inRange=cutoff?real.filter(s=>s.updatedAt>=cutoff):real
 const allDays=new Map(),rangeDays=new Set(),hours=new Array(24).fill(0),workspaces=new Map()
 let todayCount=0,runningCount=0
 for(const s of real){
  const k=localDayKey(s.updatedAt)
  allDays.set(k,(allDays.get(k)||0)+1)
  if(k===todayKey)todayCount++
 }
 for(const s of inRange){
  rangeDays.add(localDayKey(s.updatedAt))
  if(s.running)runningCount++
  hours[new Date(s.updatedAt).getHours()]++
  if(s.cwd){
   const base=s.cwd.replace(/[\\/]+$/,'').split(/[\\/]/).pop()||s.cwd
   workspaces.set(base,(workspaces.get(base)||0)+1)
  }
 }
 let peakHour=null,peakHourCount=0
 for(let h=0;h<24;h++)if(hours[h]>peakHourCount){peakHourCount=hours[h];peakHour=h}
 let topWorkspace='',topWsCount=0
 for(const [name,count] of workspaces)if(count>topWsCount){topWsCount=count;topWorkspace=name}
 // 26-week (182-day) contribution heatmap ending Saturday of current week
 const end=new Date(today)
 end.setDate(end.getDate()+(6-end.getDay()))
 const start=new Date(end)
 start.setDate(start.getDate()-181)
 let peakDay=0
 const rawHeat=[]
 for(let i=0;i<182;i++){
  const d=new Date(start);d.setDate(start.getDate()+i)
  const key=localDayKey(d.getTime())
  const future=d>today
  const count=future?0:(allDays.get(key)||0)
  if(count>peakDay)peakDay=count
  // The 26-week grid is always visible, but cells outside the selected range are quieted in the UI.
  rawHeat.push({date:key,count,future,scoped:!cutoff||d.getTime()>=cutoff})
 }
 const heat=rawHeat.map(cell=>({
  date:cell.date,
  count:cell.count,
  future:cell.future,
  scoped:cell.scoped,
  level:cell.future?'future':cell.count===0?0:Math.min(4,Math.max(1,Math.ceil(cell.count/Math.max(1,peakDay)*4)))
 }))
 return {
  sessions:inRange.length,
  totalSessions:real.length,
  activeDays:rangeDays.size,
  totalActiveDays:allDays.size,
  streak:computeStreak(allDays,today),
  peakHour:peakHour===null?'—':`${String(peakHour).padStart(2,'0')}:00`,
  peakHourCount,
  workspaces:workspaces.size,
  today:todayCount,
  running:runningCount,
  topWorkspace:topWorkspace||'—',
  heat
 }
}
