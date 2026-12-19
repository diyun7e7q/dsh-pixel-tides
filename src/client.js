const h=React.createElement
const storageKey='dsh-pixel-tides/v1'
const base={
 theme:'dawn',font:true,fs:15,motion:true,size:48,hat:'none',patrol:true,whaleBadge:true,stats:true,
 fortune:true,fortuneVerse:true,
 birth:{...DEFAULT_BIRTH},
 sky:true,starChart:true,ocean:true,constellations:true,skyLight:true,skyChat:true,chatSkyLevel:72,bodies:true,density:55,frequency:24,
 speed:1,reduce:false,eco:false
}
const choices={
 theme:['dawn','ink','midnight'],
 hat:ACCESSORIES,
 fs:[14,15,16,17,18],
 size:[32,48,64],
 frequency:[12,24,48,90],
 speed:[0.5,1,1.5,2]
}
function loadPrefs(dark){
 const prefs={...base,theme:dark?'midnight':'dawn',birth:{...DEFAULT_BIRTH}}
 try{
  const obj=JSON.parse(localStorage.getItem(storageKey)||'{}')
  for(const [k,v] of Object.entries(prefs)){
   if(k==='birth'){
    prefs.birth=normalizeBirth(obj.birth)
    continue
   }
   if(typeof obj[k]!==typeof v)continue
   if(choices[k]&&!choices[k].includes(obj[k]))continue
   prefs[k]=k==='density'?Math.max(5,Math.min(100,obj[k])):k==='chatSkyLevel'?Math.max(20,Math.min(100,obj[k])):obj[k]
  }
 }catch{}
 return prefs
}
function themeDefinition(which){
 const dark=which!=='dawn'
 const palette=which==='midnight'
  // Midnight: Pure OLED Black (#000000) + crisp white pixel starfield & orbits; blue whale as main color accent
  ?{
   bg:'#000000',side:'#080808',panel:'#101010',tile:'#181818',box:'#0d0d0d',sel:'#1e1e1e',
   line:'#242424',focus:'#525252',ink:'#f0f0f0',sub:'#a6a6a6',dim:'#6b6b6b',
   accent:'#f0f0f0','accent-fg':'#0a0a0a',link:'#dcdcdc',
   'star-accent':'#ffffff',
   'whale-blue':'#5c7bff','whale-light':'#e6ebff',
   'heat-0':'#181818','heat-1':'#2d2d2d','heat-2':'#575757','heat-3':'#999999','heat-4':'#f0f0f0'
  }
  :which==='ink'
  // Dusk (18:30 Golden-Hour): Warm smoked charcoal (#241f1e) + sunlit apricot-amber accents (zero olive khaki, zero AI neon)
  ?{
   bg:'#241f1e',side:'#1c1817',panel:'#2b2523',tile:'#332c29',box:'#292321',sel:'#3d2d25',
   line:'#382f2c',focus:'#cc7d42',ink:'#f3eae0',sub:'#bfaea0',dim:'#8a7b70',
   accent:'#e08b49','accent-fg':'#1c1817',link:'#eea464',
   'star-accent':'#f4b572',
   'whale-blue':'#6684ec','whale-light':'#eaedf8',
   'heat-0':'#302926','heat-1':'#573b29','heat-2':'#8c5532','heat-3':'#c4763d','heat-4':'#f0a35c'
  }
  // Dawn (08:00 Clear Morning): Pure white (#ffffff) + cool morning-mist slate sidebar + cobalt accents + bright pixel sun
  :{
   bg:'#ffffff',side:'#f4f7fb',panel:'#f6f8fb',tile:'#ffffff',box:'#ffffff',sel:'#e9f0fd',
   line:'#e2e8f0',focus:'#4668c9',ink:'#18202c',sub:'#526074',dim:'#8391a5',
   accent:'#3559c7','accent-fg':'#ffffff',link:'#3254bd',
   'star-accent':'#df9824',
   'whale-blue':'#4d6bfe','whale-light':'#dfe6ff',
   'heat-0':'#edf1f7','heat-1':'#c8daf5','heat-2':'#89aef0','heat-3':'#4e7de3','heat-4':'#2b52b8'
  }
 const tokens={}
 for(const [k,v] of Object.entries(palette))tokens['--tide-'+k]=v
 const alias=(value,keys)=>keys.split(' ').forEach(key=>tokens['--dsw-alias-'+key]=value)
 alias(palette.bg,'bg-base bg-layer-1 bg-layer-2')
 alias(palette.box,'bg-layer-3')
 alias(palette.panel,'bg-module-platform bg-overlay interactive-bg-hover-solid')
 alias(palette.line,'border-l1 border-l2 border-l2-darkmode-thin border-l3 border-l4 settings-card-stroke')
 alias(palette.ink,'label-primary label-primary-bluish label-primary-dimmed brand-text')
 alias(palette.sub,'label-secondary label-tertiary')
 alias(palette.dim,'label-caption label-dimmed')
 alias(palette.link,'state-business-primary')
 alias(palette.sel,'state-business-tertiary interactive-bg-active')
 for(const [k,v] of Object.entries({
  'input-major':palette.box,
  'sidebar-fill':palette.side,
  'sidebar-nav-item-active':palette.sel,
  'sidebar-nav-item-active-accent':palette.sel,
  bubble:which==='midnight'?'#151515':which==='ink'?'#2c2624':'#f3f6fb',
  'bubble-highlight':palette.sel
 }))tokens['--dsw-specific-'+k]=v
 const icons={},mapping={
  'search-outline':'search','plus-outline':'plus','settings-outline':'gear','clock-outline':'clock',
  'chevron-down-outline':'down','chevron-right-outline':'right','panel-left-outline':'leftbar',
  'panel-right-outline':'rightbar','folder-open':'folder','folder-close':'folder','folder-open-outline':'folder',
  'edit-outline':'edit','refresh-outline':'refresh','copy-outline':'copy','close-outline':'close',
  'check-outline':'check','shield-outline':'shield','project-add-outline':'addfolder',
  'cordis-plugin-outline':'plugin','plugin-pinwheel-outline':'plugin','alarm-clock-outline':'clock',
  'checklist-outline':'plan','ellipsis-outline':'more'
 }
 for(const [key,name] of Object.entries(mapping))for(const w of ['regular','medium']){
  const id='dsw-icon-'+key+'-'+w
  if(document.getElementById(id))icons[id]=icon(name).match(/<svg.*<\/svg>/)[0]
 }
 return {id:'tides-'+which,colorScheme:dark?'dark':'light',tokens,icons}
}

function mountHeroChipLayout(){
 let stack=null,seat=null,row=null,sizes=null,muts=null
 const observe=()=>{
  sizes?.disconnect()
  if(seat)sizes?.observe(seat)
  if(row)sizes?.observe(row)
 }
 const measure=()=>{
  if(!stack||!seat||!seat.isConnected)return
  const stacked=stack.hasAttribute('data-tide-hero-stacked')
  const seatWidth=stacked?0:seat.getBoundingClientRect().width
  if(!stacked&&seatWidth<=0)return
  let shouldStack=false
  if(row&&row.isConnected){
   const rowWidth=row.getBoundingClientRect().width
   const tools=row.querySelector('[class*="_tools"]')
   const trailing=row.querySelector('[class*="_trailing"]')
   const toolsW=tools?Math.max(0,tools.getBoundingClientRect().width-(parseFloat(getComputedStyle(tools).paddingLeft)||0)):0
   const trailingW=trailing?trailing.getBoundingClientRect().width:0
   const estSeat=stacked?Math.max(180,seat.scrollWidth):seatWidth
   const needed=estSeat+toolsW+Math.max(96,trailingW)+24
   shouldStack=stacked?rowWidth<needed+16:rowWidth<needed
  }
  if(shouldStack!==stacked){
   if(shouldStack)stack.setAttribute('data-tide-hero-stacked','')
   else stack.removeAttribute('data-tide-hero-stacked')
  }
  if(!shouldStack){
   const w=Math.round(seat.getBoundingClientRect().width)
   if(w>0)stack.style.setProperty('--tide-workspace-seat',w+'px')
  }
 }
 const sync=()=>{
  const nextSeat=document.querySelector('[data-phase="hero"] [class*="_heroWorkspaceRow"]')
  const nextStack=nextSeat?.closest('[class*="_composerHero"]')||null
  if(nextStack!==stack){
   stack?.style.removeProperty('--tide-workspace-seat')
   stack?.removeAttribute('data-tide-hero-stacked')
   stack=nextStack
  }
  const nextRow=stack?.querySelector('[data-composer-card] > [class*="_row"]')||null
  if(nextSeat!==seat||nextRow!==row){seat=nextSeat;row=nextRow;observe()}
  measure()
 }
 try{
  sizes=new ResizeObserver(measure)
  muts=new MutationObserver(sync)
  muts.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-phase']})
  sync()
  window.addEventListener('resize',measure,{passive:true})
 }catch{}
 return ()=>{
  sizes?.disconnect()
  muts?.disconnect()
  window.removeEventListener('resize',measure)
  stack?.style.removeProperty('--tide-workspace-seat')
  stack?.removeAttribute('data-tide-hero-stacked')
 }
}

function apply(ctx){
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 let prefs=loadPrefs(ctx.theme.getTheme?.()?.active?.colorScheme==='dark')
 const subs=new Set()
 const style=document.createElement('style')
 style.textContent=CSS_TEXT
 document.head.appendChild(style)
 const disposers=['dawn','ink','midnight'].map(which=>ctx.theme.register(themeDefinition(which)))
 let applyingTheme=false

 const sync=()=>{
  const still=prefs.reduce||prefs.eco||media.matches
  document.body.dataset.tides=prefs.theme
  document.body.toggleAttribute('data-tides-font',prefs.font)
  document.body.toggleAttribute('data-tides-still',still)
  document.body.style.fontSize=prefs.fs+'px'
  document.body.style.setProperty('--tide-pet',prefs.size+'px')
  document.body.style.setProperty('--tide-rate',String(prefs.speed))
  applyingTheme=true
  try{ctx.theme.setTheme('tides-'+prefs.theme)}finally{applyingTheme=false}
 }
 const offTheme=ctx.on?.('theme/change',snap=>{
  if(applyingTheme)return
  const want='tides-'+prefs.theme
  if(snap?.active?.id!==want){
   applyingTheme=true
   try{ctx.theme.setTheme(want)}finally{applyingTheme=false}
  }
 })
 const update=(k,v)=>{
  prefs={...prefs,[k]:v}
  try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}
  sync()
  subs.forEach(fn=>fn())
 }
 const updateBirth=patch=>{
  const next=normalizeBirth(patch===null?DEFAULT_BIRTH:{...prefs.birth,...patch})
  update('birth',next)
 }
 sync()

 const onMedia=()=>{sync();subs.forEach(fn=>fn())}
 const onCompStart=e=>{if(e.target?.setAttribute)e.target.setAttribute('data-tide-ime','1')}
 const onCompEnd=e=>{if(e.target?.removeAttribute)e.target.removeAttribute('data-tide-ime')}
 const onVis=()=>{document.body.toggleAttribute('data-tides-still',document.hidden||prefs.reduce||prefs.eco||media.matches)}
 media.addEventListener('change',onMedia)
 document.addEventListener('compositionstart',onCompStart,true)
 document.addEventListener('compositionend',onCompEnd,true)
 document.addEventListener('visibilitychange',onVis)
 const unmountHeroLayout=mountHeroChipLayout()
 ctx.effect?.(()=>()=>{
  unmountHeroLayout()
  offTheme?.()
  disposers.forEach(d=>d?.())
  style.remove()
  media.removeEventListener('change',onMedia)
  document.removeEventListener('compositionstart',onCompStart,true)
  document.removeEventListener('compositionend',onCompEnd,true)
  document.removeEventListener('visibilitychange',onVis)
  document.body.removeAttribute('data-tides')
  document.body.removeAttribute('data-tides-font')
  document.body.removeAttribute('data-tides-still')
 })

 const usePrefs=()=>React.useSyncExternalStore(fn=>(subs.add(fn),()=>subs.delete(fn)),()=>prefs)

 // Automatically updates across local midnight without restarting DSH
 function useDailyKey(){
  const [dayKey,setDayKey]=React.useState(()=>localDayKey(Date.now()))
  React.useEffect(()=>{
   let timer=0
   const schedule=()=>{
    const now=new Date()
    const next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,2)
    const wait=Math.max(1500,Math.min(86400000,next.getTime()-now.getTime()))
    timer=setTimeout(()=>{
     setDayKey(localDayKey(Date.now()))
     schedule()
    },wait)
   }
   schedule()
   const onFocus=()=>{
    const cur=localDayKey(Date.now())
    setDayKey(prev=>prev===cur?prev:cur)
   }
   window.addEventListener('focus',onFocus)
   return ()=>{clearTimeout(timer);window.removeEventListener('focus',onFocus)}
  },[])
  return dayKey
 }

 function useDailyReading(){
  const p=usePrefs()
  const dayKey=useDailyKey()
  return React.useMemo(()=>{
   const [yy,mm,dd]=dayKey.split('-').map(Number)
   return generateDailyReading(new Date(yy,mm-1,dd,12,0,0),p.birth)
  },[dayKey,p.birth])
 }

 const POP_KINDS=['bubble','heart','note','spark']
 const MOOD_TAGS={
  thinking:'思考中',reading:'阅读中',searching:'搜索中',coding:'编程中',
  waiting:'等待回应',done:'已完成',sleep:'休眠中',error:'出错了'
 }

 function Pet({hero=false,state='idle'}){
  const p=usePrefs()
  const [frame,setFrame]=React.useState(0)
  const [reaction,setReaction]=React.useState(null)
  const [pops,setPops]=React.useState([])
  const [swim,setSwim]=React.useState({x:0,dir:-1})
  const btnRef=React.useRef(null)
  const hoverRef=React.useRef(false)
  const playbackRef=React.useRef(null)
  const comboRef=React.useRef({count:0,at:0})
  const popSeq=React.useRef(0)
  const moving=p.motion&&!p.reduce&&!p.eco&&!media.matches

  const spawnPops=React.useCallback((extra=false)=>{
   const now=Date.now()
   const combo=now-comboRef.current.at<1400?comboRef.current.count+1:1
   comboRef.current={count:combo,at:now}
   const total=extra?3:Math.min(4,1+(combo>1?1:0)+(combo>2?1:0))
   const batch=[]
   for(let i=0;i<total;i++){
    const id=++popSeq.current
    const kind=combo>=3&&i===0?'heart':POP_KINDS[(id+i)%POP_KINDS.length]
    const dx=Math.round((Math.random()-.5)*26)
    batch.push({id,kind,dx,delay:i*70})
   }
   setPops(prev=>[...prev.slice(-6),...batch])
   setTimeout(()=>{
    const ids=new Set(batch.map(x=>x.id))
    setPops(prev=>prev.filter(x=>!ids.has(x.id)))
   },1100)
  },[])

  const trigger=React.useCallback((forced,withPops=true)=>{
   if(playbackRef.current||document.hidden||state==='sleep')return
   const art=btnRef.current?.querySelector('.tide-whale-art')
   if(!art)return
   const next=forced||pickPetReaction()
   const play=playPetReaction(art,next,!moving,p.speed)
   playbackRef.current=play
   setReaction(next)
   if(withPops&&moving)spawnPops(next==='spout')
   void play.finished.then(()=>{
    if(playbackRef.current!==play)return
    playbackRef.current=null
    setReaction(null)
   })
  },[moving,p.speed,state,spawnPops])

  React.useEffect(()=>{
   setFrame(0)
   if(!moving||state==='idle')return
   let tick=0
   const timer=setInterval(()=>{
    if(document.hidden)return
    tick++
    setFrame(Math.floor(tick/3)%4)
   },Math.round(145/p.speed))
   return ()=>clearInterval(timer)
  },[state,moving,p.speed])

  React.useEffect(()=>{
   if(hero||!p.patrol||!moving||state!=='idle'){
    setSwim({x:0,dir:-1})
    return
   }
   let x=0,dir=-1,pause=34
   const timer=setInterval(()=>{
    if(document.hidden||hoverRef.current||playbackRef.current)return
    const card=btnRef.current?.closest('[data-composer-card]')
    const cardW=card?card.getBoundingClientRect().width:0
    const maxTravel=Math.max(0,Math.min(520,Math.round(cardW-p.size-56)))
    if(maxTravel<40){if(x!==0){x=0;setSwim({x:0,dir:-1})};return}
    if(pause>0){pause--;return}
    const step=Math.max(1,Math.round(1.6*p.speed))
    x+=dir*step
    if(x<=-maxTravel){x=-maxTravel;dir=1;pause=Math.round(28+Math.random()*36)}
    else if(x>=0){x=0;dir=-1;pause=Math.round(40+Math.random()*48)}
    else if(Math.random()<.008){pause=Math.round(18+Math.random()*26)}
    setSwim({x,dir})
   },55)
   return ()=>clearInterval(timer)
  },[hero,p.patrol,p.size,p.speed,moving,state])

  React.useEffect(()=>{
   if(state==='done'&&moving)trigger('hop',true)
  },[state,moving,trigger])

  React.useEffect(()=>()=>{
   playbackRef.current?.cancel()
   playbackRef.current=null
  },[])

  const whaleHtml=React.useMemo(()=>whale(state==='sleep'?4:0,state,false,p.hat),[state,p.hat])
  const accHtml=React.useMemo(()=>state==='idle'?'':accessory(state,frame),[state,frame])
  const moodTag=!hero&&p.whaleBadge&&MOOD_TAGS[state]?MOOD_TAGS[state]:''
  const cls='tide-pet '+(hero?'tide-brand-whale':'tide-small')+(moving?' tide-move':'')
  const stylePos=!hero&&swim.x!==0?{transform:`translateX(${swim.x}px)`}:undefined
  return h('button',{
   ref:btnRef,
   type:'button',
   className:cls,
   style:stylePos,
   'aria-label':'与像素小鲸鱼互动',
   title:hero?'点我互动':'点我喷水 / 轻跳 / 摆尾',
   'data-mood':state,
   'data-facing':!hero&&swim.dir>0?'right':'left',
   'data-reaction':reaction||undefined,
   onMouseEnter:()=>{hoverRef.current=true},
   onMouseLeave:()=>{hoverRef.current=false},
   onMouseDown:e=>e.stopPropagation(),
   onClick:e=>{e.stopPropagation();trigger(null,true)}
  },
   h('span',{className:'tide-whale-host',dangerouslySetInnerHTML:{__html:whaleHtml}}),
   accHtml?h('span',{className:'tide-acc-host','aria-hidden':true,dangerouslySetInnerHTML:{__html:accHtml}}):null,
   moodTag?h('span',{className:'tide-mood-tag','aria-hidden':true},moodTag):null,
   pops.length?h('span',{className:'tide-pops','aria-hidden':true},
    pops.map(pop=>h('span',{
     key:pop.id,
     className:'tide-pop',
     style:{'--dx':pop.dx+'px',animationDelay:pop.delay+'ms'},
     dangerouslySetInnerHTML:{__html:particleSVG(pop.kind)}
    }))
   ):null
  )
 }

 function Stream({useSession,useChat,useSessionStatus,sessionId}){
  const phase=useSession(phaseOf)
  const pending=useSessionStatus(s=>Boolean(s.get(sessionId)?.pendingInteraction))
  const activity=useChat(s=>classifyCalls(s.legacy?.runningCalls))
  const previous=React.useRef({sessionId,phase})
  const [rest,setRest]=React.useState('idle')
  React.useEffect(()=>{
   const was=previous.current
   previous.current={sessionId,phase}
   const done=phase==='idle'&&was.phase==='running'&&was.sessionId===sessionId
   setRest(done?'done':'idle')
   if(phase!=='idle')return
   let end,nap
   const wake=()=>{clearTimeout(end);clearTimeout(nap);setRest('idle');nap=setTimeout(()=>setRest('sleep'),90000)}
   if(done)end=setTimeout(wake,2100)
   else wake()
   document.addEventListener('keydown',wake)
   document.addEventListener('pointerdown',wake)
   return ()=>{clearTimeout(end);clearTimeout(nap);document.removeEventListener('keydown',wake);document.removeEventListener('pointerdown',wake)}
  },[phase,sessionId])
  return h(Pet,{state:mood(phase,pending,activity,rest)})
 }

 function WhaleSlot(props){
  if(!props.useSession||!props.useChat||!props.useSessionStatus)return h(Pet)
  return h(Stream,{...props,key:props.sessionId})
 }

 function SpaceSky({hero,reading}){
  const p=usePrefs()
  const canvasRef=React.useRef(null)
  const sectorRef=React.useRef(0)
  const lastDailyRef=React.useRef(reading?.constellation?.id||'')
  if(reading?.constellation?.id&&reading.constellation.id!==lastDailyRef.current){
   lastDailyRef.current=reading.constellation.id
   sectorRef.current=0
  }
  const show=p.sky&&(p.theme!=='dawn'||p.skyLight)&&(hero||p.skyChat)
  const still=p.reduce||p.eco||media.matches
  const dailyCon=reading?.constellation||null
  const skyEventId=reading?.skyEvent?.id||null

  React.useEffect(()=>{
   if(!show)return
   const canvas=canvasRef.current
   const host=canvas?.closest('[data-conversation-content]')||canvas?.parentElement
   if(!canvas||!host)return
   const ctx2d=canvas.getContext('2d')
   if(!ctx2d)return
   const baseFreq=skyEventId==='meteor_shower'?Math.max(4,Math.round(p.frequency*.32)):p.frequency
   let width=0,height=0,ratio=1,scene=null,raf=0,last=0,elapsed=0,busy=false,nextAuto=Math.min(2.2,baseFreq*0.3)
   const shots=[],bursts=[]
   const rebuild=()=>{
    const rect=host.getBoundingClientRect()
    ratio=Math.min(window.devicePixelRatio||1,2)
    width=Math.max(1,Math.round(rect.width))
    height=Math.max(1,Math.round(rect.height))
    const cw=Math.round(width*ratio),ch=Math.round(height*ratio)
    if(canvas.width!==cw)canvas.width=cw
    if(canvas.height!==ch)canvas.height=ch
    scene=createSkyScene(width,height,p.theme,{
     hero,
     starChart:p.starChart,
     ocean:p.ocean,
     constellations:p.constellations,
     bodies:p.bodies,
     density:p.density,
     chatLevel:p.chatSkyLevel,
     sectorIndex:sectorRef.current,
     dailyConstellation:dailyCon,
     skyEvent:skyEventId
    })
   }
   const readScroll=()=>{
    if(hero)return 0
    const scroller=host.querySelector('[data-conversation-scroll]')
    return scroller?scroller.scrollTop:0
   }
   const paint=dt=>{
    if(!scene||!width||!height)return
    ctx2d.setTransform(ratio,0,0,ratio,0,0)
    ctx2d.clearRect(0,0,width,height)
    scene.draw(ctx2d,still?0:elapsed*p.speed,dt,still?[]:shots,still?[]:bursts,readScroll(),still)
   }
   const tick=now=>{
    raf=0
    if(document.hidden){last=0;return}
    let dt=0
    if(last){
     dt=Math.min(.05,Math.max(0,(now-last)/1000))
     elapsed+=dt
    }
    last=now
    if(!busy){
     if(baseFreq>0&&elapsed>=nextAuto){
      const s=spawnShootingStar(width,scene?scene.horizonY:height)
      s.born=elapsed*p.speed
      shots.push(s)
      nextAuto=elapsed+Math.max(skyEventId==='meteor_shower'?3:6,baseFreq/Math.max(.5,p.speed))
     }
     paint(dt)
    }
    if(!still)raf=requestAnimationFrame(tick)
   }
   const start=()=>{
    if(still){paint(0);return}
    if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(tick)}
   }
   const onResize=()=>{rebuild();paint(0)}
   const ro=new ResizeObserver(onResize)
   ro.observe(host)
   const onClick=e=>{
    if(still||document.hidden||e.defaultPrevented||e.button!==0)return
    const t=e.target
    if(!t||!host.contains(t)||typeof t.closest!=='function')return
    if(t.closest('a,button,input,textarea,select,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="tab"],[role="menu"],[role="dialog"],[data-composer-card],.tide-hero-stack,.tide-pet'))return
    const rect=canvas.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return
    const cx=e.clientX-rect.left,cy=e.clientY-rect.top
    const tNow=elapsed*p.speed
    const s=spawnShootingStar(width,scene?scene.horizonY:height,cx,Math.min(cy,(scene?scene.horizonY:height)-12))
    s.born=tNow
    shots.push(s)
    bursts.push({x:cx,y:cy,born:tNow})
    scene?.pulseNear(cx,cy)
    start()
   }
   const onDblClick=e=>{
    if(document.hidden||e.defaultPrevented)return
    const t=e.target
    if(!t||!host.contains(t)||typeof t.closest!=='function')return
    if(t.closest('a,button,input,textarea,select,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="tab"],[role="menu"],[role="dialog"],[data-composer-card],.tide-hero-stack,.tide-pet'))return
    try{window.getSelection()?.removeAllRanges()}catch{}
    const tNow=elapsed*p.speed
    const res=scene?.nextSector(tNow)
    if(res&&typeof res.index==='number')sectorRef.current=res.index
    const rect=canvas.getBoundingClientRect()
    bursts.push({x:e.clientX-rect.left,y:e.clientY-rect.top,born:tNow})
    paint(0)
    start()
   }
   const onStarPulse=()=>{
    if(!scene||!width||!height)return
    scene.pulseNear(Math.round(width*.77),Math.round((scene.horizonY||height)*.45))
    paint(0)
    start()
   }
   const onKeyDown=e=>{if(!['Shift','Control','Alt','Meta'].includes(e.key)&&!e.ctrlKey&&!e.metaKey)busy=true}
   const onKeyUp=()=>{busy=false}
   const onVis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else start()}
   rebuild()
   start()
   host.addEventListener('click',onClick,{passive:true})
   host.addEventListener('dblclick',onDblClick,{passive:true})
   window.addEventListener('tide-star-pulse',onStarPulse)
   document.addEventListener('keydown',onKeyDown,{capture:true,passive:true})
   document.addEventListener('keyup',onKeyUp,{capture:true,passive:true})
   document.addEventListener('visibilitychange',onVis)
   return ()=>{
    cancelAnimationFrame(raf)
    ro.disconnect()
    host.removeEventListener('click',onClick)
    host.removeEventListener('dblclick',onDblClick)
    window.removeEventListener('tide-star-pulse',onStarPulse)
    document.removeEventListener('keydown',onKeyDown,{capture:true})
    document.removeEventListener('keyup',onKeyUp,{capture:true})
    document.removeEventListener('visibilitychange',onVis)
   }
  },[show,hero,p.theme,p.starChart,p.ocean,p.constellations,p.bodies,p.density,p.chatSkyLevel,p.frequency,p.speed,still,dailyCon?.id,skyEventId])
  if(!show)return null
  return h('canvas',{ref:canvasRef,className:'tide-space-canvas'+(hero?'':' tide-space-quiet'),'aria-hidden':true})
 }

 // Slim, quiet, borderless-feel Activity Overview preserving core metrics and 26-week heatmap
 function ActivityCard({useSessions}){
  const p=usePrefs()
  const [range,setRange]=React.useState('all')
  const [tip,setTip]=React.useState(null)
  const sessions=useSessions?useSessions(s=>s):null
  const data=React.useMemo(()=>summarizeSessions(sessions,range),[sessions,range])
  if(!p.stats)return null
  const cols=[]
  for(let c=0;c<26;c++)cols.push(data.heat.slice(c*7,c*7+7))
  const metrics=[
   ['会话',String(data.sessions)],
   ['活跃天',String(data.activeDays)],
   ['高峰',data.peakHour],
   ['今日',String(data.today)],
   ['常用',data.topWorkspace]
  ]
  return h('section',{className:'tide-stats','aria-label':'会话活动概览',onMouseLeave:()=>setTip(null)},
   h('div',{className:'tide-stats-head'},
    h('span',{className:'tide-stats-title'},'活动概览'),
    h('div',{className:'tide-stats-seg',role:'tablist'},
     [['all','全部'],['30d','30天'],['7d','7天']].map(([id,label])=>
      h('button',{key:id,type:'button',role:'tab','aria-selected':range===id,className:'tide-stats-btn',onClick:()=>setRange(id)},label)
     )
    )
   ),
   h('div',{className:'tide-stats-line'},
    metrics.map(([label,val])=>
     h('div',{key:label,className:'tide-metric'},
      h('span',{className:'tide-metric-k'},label),
      h('span',{className:'tide-metric-v',title:val},val)
     )
    )
   ),
   h('div',{className:'tide-heat',role:'img','aria-label':'近 26 周会话活跃热力图'},
    cols.map((col,ci)=>
     h('div',{key:ci,className:'tide-heat-col'},
      col.map(cell=>
       h('span',{
        key:cell.date,
        className:'tide-heat-cell',
        'data-level':String(cell.level),
        onMouseEnter:cell.level==='future'?undefined:()=>setTip(cell)
       })
      )
     )
    )
   ),
   tip?h('div',{className:'tide-stats-foot'},`${tip.date} · ${tip.count} 次会话`):null
  )
 }

 // Minimalist Daily Star & Fortune module under Activity Overview (visible on new conversation welcome page only)
 function DailyAstroPanel({reading}){
  const p=usePrefs()
  const [animKey,setAnimKey]=React.useState(0)
  if(!p.fortune||!reading?.constellation)return null
  const still=p.reduce||p.eco||media.matches
  const con=reading.constellation
  const svgHtml=React.useMemo(()=>renderConstellationSVG(con,{animate:!still}),[con.id,still,animKey])
  const replay=()=>{
   if(!still)setAnimKey(k=>k+1)
   try{window.dispatchEvent(new CustomEvent('tide-star-pulse'))}catch{}
  }
  return h('section',{className:'tide-astro','aria-label':'每日星象与运势'},
   h('button',{
    type:'button',
    className:'tide-astro-map',
    title:`${con.zh} (${con.en}) · ${formatRaDec(con)} · 点击呼应背景星图`,
    onClick:replay,
    dangerouslySetInnerHTML:{__html:svgHtml}
   }),
   h('div',{className:'tide-astro-body'},
    h('div',{className:'tide-astro-top'},
     h('span',{className:'tide-astro-zh'},con.zh),
     h('span',{className:'tide-astro-en'},con.en),
     h('span',{className:'tide-astro-rank','data-rank':reading.rank},reading.rank),
     reading.skyEvent?h('span',{className:'tide-astro-egg',title:reading.skyEvent.note},`彩蛋·${reading.skyEvent.label}`):null
    ),
    h('div',{className:'tide-astro-meta'},
     `${reading.calendar.lunarShort} · ${reading.calendar.dayGZ}日${reading.calendar.jieqi?' · '+reading.calendar.jieqi:''} · ${reading.calendar.elementNote}`,
     h('span',{className:'tide-astro-mode'},reading.modeLabel)
    ),
    h('div',{className:'tide-astro-yiji'},
     h('div',{className:'tide-yiji-row'},
      h('span',{className:'tide-yiji-k is-yi'},'宜'),
      h('span',{className:'tide-yiji-v'},reading.yi.join(' · '))
     ),
     h('div',{className:'tide-yiji-row'},
      h('span',{className:'tide-yiji-k is-ji'},'忌'),
      h('span',{className:'tide-yiji-v'},reading.ji.join(' · '))
     )
    ),
    p.fortuneVerse&&reading.verse?h('div',{className:'tide-astro-verse'},reading.verse):null
   )
  )
 }

 function Frame({hero,useSessions,children}){
  const p=usePrefs()
  const reading=useDailyReading()
  const showHeroStack=hero&&(p.stats||p.fortune)
  return h(React.Fragment,null,
   h(SpaceSky,{hero,reading}),
   showHeroStack?h('div',{className:'tide-hero-stack'},
    h(ActivityCard,{useSessions}),
    h(DailyAstroPanel,{reading})
   ):null,
   children
  )
 }

 function HeroBrand(){
  return h('span',{className:'tide-hero'},h(Pet,{hero:true}))
 }

 function Settings(){
  const p=usePrefs()
  const b=p.birth||DEFAULT_BIRTH
  const chart=React.useMemo(()=>b.year?computeBirthChart(b):{valid:false,empty:true},[b])
  const leapMonth=b.year&&b.calendar==='lunar'?getLunarLeapMonth(b.year):0
  const maxDays=b.year?getMonthDayCount(b.calendar,b.year,b.month,b.isLeap&&leapMonth===b.month):31
  const years=React.useMemo(()=>{
   const out=[]
   for(let y=2026;y>=1920;y--)out.push(y)
   return out
  },[])

  function row(label,k,unit=''){
   const control=choices[k]?h('select',{value:p[k],'aria-label':label,onChange:e=>update(k,Number(e.target.value))},
    choices[k].map(v=>h('option',{key:v,value:v},v+unit))):
    k==='density'||k==='chatSkyLevel'?h('span',{className:'tide-slider'},h('input',{type:'range',min:k==='chatSkyLevel'?20:5,max:100,value:p[k],'aria-label':label,onChange:e=>update(k,Number(e.target.value))}),p[k]+'%'):
    h('button',{type:'button',role:'switch','aria-label':label,'aria-checked':p[k],onClick:()=>update(k,!p[k])})
   return h('div',{className:'tide-row'},label,control)
  }
  function tile(which,label){
   const selected=p.theme===which
   return h('button',{type:'button',className:'tide-tile '+which,'aria-pressed':selected,onClick:()=>update('theme',which)},
    h('span',{className:'tide-mini','aria-hidden':true,dangerouslySetInnerHTML:{__html:miniScene(which)+whale(0,'idle',true,p.hat)}}),
    h('span',null,label,selected?' ✓':''))
  }

  const onYearChange=val=>{
   const y=val?Number(val):null
   if(!y){updateBirth({year:null,isLeap:false});return}
   const nextLeap=b.calendar==='lunar'?getLunarLeapMonth(y):0
   const isLeap=b.calendar==='lunar'&&b.isLeap&&nextLeap===b.month
   const md=getMonthDayCount(b.calendar,y,b.month,isLeap)
   updateBirth({year:y,isLeap,day:Math.min(b.day,md)})
  }
  const onMonthChange=val=>{
   const m=Number(val)
   const isLeap=b.calendar==='lunar'&&b.isLeap&&leapMonth===m
   const md=b.year?getMonthDayCount(b.calendar,b.year,m,isLeap):31
   updateBirth({month:m,isLeap,day:Math.min(b.day,md)})
  }
  const onCalendarChange=cal=>{
   const nextLeap=cal==='lunar'&&b.year?getLunarLeapMonth(b.year):0
   const isLeap=cal==='lunar'&&b.isLeap&&nextLeap===b.month
   const md=b.year?getMonthDayCount(cal,b.year,b.month,isLeap):31
   updateBirth({calendar:cal,isLeap,day:Math.min(b.day,md)})
  }

  return h('div',{className:'tide-config'},
   h('h2',null,'像素皮肤'),
   h('div',{className:'tide-trio'},
    tile('dawn','晨曦 Dawn'),
    tile('ink','暮色 Dusk'),
    tile('midnight','星海 Midnight')
   ),
   h('h3',null,'每日星象',h('small',null,'88 星座本地排盘 · 仅作传统文化娱乐')),
   row('首页每日星象与运势','fortune'),
   row('显示简短寄语','fortuneVerse'),
   h('div',{className:'tide-row'},'启用生辰个性化运势',
    h('button',{
     type:'button',role:'switch','aria-label':'启用生辰个性化运势',
     'aria-checked':b.enabled,
     onClick:()=>updateBirth({enabled:!b.enabled})
    })
   ),
   h('div',{className:'tide-birth-box'},
    h('div',{className:'tide-row'},'历法类型',
     h('div',{className:'tide-seg'},
      [['solar','公历'],['lunar','农历']].map(([id,lbl])=>
       h('button',{
        key:id,type:'button',className:'tide-seg-btn','aria-pressed':b.calendar===id,
        onClick:()=>onCalendarChange(id)
       },lbl)
      )
     )
    ),
    h('div',{className:'tide-row'},'出生日期',
     h('div',{className:'tide-date-group'},
      h('select',{
       'aria-label':'出生年份',value:b.year?String(b.year):'',
       onChange:e=>onYearChange(e.target.value)
      },
       h('option',{value:''},'未填写'),
       years.map(y=>h('option',{key:y,value:String(y)},`${y} 年`))
      ),
      b.year?h('select',{
       'aria-label':'出生月份',value:String(b.month),
       onChange:e=>onMonthChange(e.target.value)
      },
       Array.from({length:12},(_,i)=>i+1).map(m=>h('option',{key:m,value:String(m)},`${m} 月`))
      ):null,
      b.year?h('select',{
       'aria-label':'出生日期',value:String(Math.min(b.day,maxDays)),
       onChange:e=>updateBirth({day:Number(e.target.value)})
      },
       Array.from({length:maxDays},(_,i)=>i+1).map(d=>h('option',{key:d,value:String(d)},`${d} 日`))
      ):null
     )
    ),
    b.year&&b.calendar==='lunar'&&leapMonth===b.month?h('div',{className:'tide-row'},`闰${b.month}月`,
     h('button',{
      type:'button',role:'switch','aria-label':'是否闰月',
      'aria-checked':b.isLeap,
      onClick:()=>{
       const next=!b.isLeap
       const md=getMonthDayCount('lunar',b.year,b.month,next)
       updateBirth({isLeap:next,day:Math.min(b.day,md)})
      }
     })
    ):null,
    h('div',{className:'tide-row'},'出生时辰',
     h('select',{
      'aria-label':'出生时辰',value:b.shichen,
      onChange:e=>updateBirth({shichen:e.target.value})
     },
      SHICHEN_OPTIONS.map(o=>h('option',{key:o.id,value:o.id},o.label))
     )
    ),
    h('div',{className:'tide-row'},'出生地时区',
     h('select',{
      'aria-label':'出生地时区',value:String(b.tzOffset),
      onChange:e=>updateBirth({tzOffset:Number(e.target.value)})
     },
      TZ_OPTIONS.map(o=>h('option',{key:o.offset,value:String(o.offset)},o.label))
     )
    ),
    h('div',{className:'tide-row'},'出生地（可选）',
     h('input',{
      type:'text',className:'tide-input',value:b.place,maxLength:28,
      placeholder:'如 北京 / 成都 / 东京',
      'aria-label':'出生地',
      onChange:e=>updateBirth({place:e.target.value})
     })
    ),
    chart.valid?h('div',{className:'tide-birth-summary'},
     h('div',{className:'tide-birth-pillars'},
      h('span',{className:'tide-birth-k'},chart.hasTimePillar?'本地四柱':'本地三柱（未设时辰）'),
      h('span',{className:'tide-birth-v'},chart.pillarText)
     ),
     h('div',{className:'tide-birth-sub'},
      `${chart.solarStr} · ${chart.lunarDesc}${chart.jieqi?' · '+chart.jieqi+'后':''}${chart.onJieQiDay&&!chart.hasTimePillar?'（节气交界日按正午参考）':''}`
     ),
     h('div',{className:'tide-birth-wx'},
      ELEMENTS.map(el=>h('span',{key:el,className:'tide-wx-chip'},`${el} ${chart.counts[el]}`)),
      h('button',{
       type:'button',className:'tide-clear-btn',
       onClick:()=>updateBirth(null)
      },'清除生辰')
     )
    ):b.year&&chart.message?h('div',{className:'tide-birth-warn'},chart.message):h('div',{className:'tide-birth-hint'},'未填写出生日期时，自动使用普通每日随机星象模式。'),
    h('p',{className:'tide-disclaimer'},'生辰信息仅保存在本机浏览器存储中，不会上传网络或调用外部接口。每日星象与运势结合传统干支历法与本地确定性算法生成，仅作传统文化与像素主题娱乐，不用于预测健康、财富或重大人生决定。')
   ),
   h('h3',null,'像素鲸鱼',h('small',null,'点击可喷水 / 轻跳 / 摆尾')),
   h('div',{className:'tide-hats'},
    ACCESSORIES.map(hat=>
     h('button',{
      key:hat,type:'button',className:'tide-hat-btn','aria-pressed':p.hat===hat,
      onClick:()=>update('hat',hat)
     },
      h('span',{className:'tide-hat-preview','aria-hidden':true,dangerouslySetInnerHTML:{__html:whale(0,'idle',true,hat)}}),
      h('span',null,ACCESSORY_LABELS[hat])
     )
    )
   ),
   row('动态鲸鱼','motion'),
   row('输入框自由游动','patrol'),
   row('工作状态微标','whaleBadge'),
   row('鲸鱼尺寸','size',' px'),
   h('h3',null,'动态星图与水波',h('small',null,'单击发流星 · 双击巡游 88 星座')),
   row('星空装饰','sky'),
   row('天文星图坐标','starChart'),
   row('像素星座连线','constellations'),
   row('像素水波倒影','ocean'),
   row('天体星月','bodies'),
   row('晨曦显示星图','skyLight'),
   row('对话页星空','skyChat'),
   row('对话页星空亮度','chatSkyLevel'),
   row('星空密度','density'),
   row('流星间隔','frequency',' 秒'),
   h('h3',null,'界面与性能'),
   row('像素字体','font'),
   row('字体大小','fs',' px'),
   row('首页活动概览','stats'),
   row('动画速度','speed',' ×'),
   row('减少动画','reduce'),
   row('低性能模式','eco')
  )
 }

 function mount(name,component,options={}){
  ctx.slots.inject(name,()=>ctx.slots.register({name,id:'dsh-pixel-tides',...options},component))
 }
 mount('settings.section',Settings,{order:30,label:()=>'像素皮肤'})
 mount('settings.section.icon',()=>h('span',{className:'tide-brush',dangerouslySetInnerHTML:{__html:icon('paint',16)}}))
 mount('conversation.hero.brand.mark',HeroBrand)
 mount('conversation.input.overlay',WhaleSlot)
 mount('conversation.hero.frame',Frame)
}
