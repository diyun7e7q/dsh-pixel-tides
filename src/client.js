const h=React.createElement
const storageKey='dsh-pixel-tides/v2'
const legacyStorageKey='dsh-pixel-tides/v1'
const base={
 theme:'midnight',
 font:true,
 fs:15,
 cnFont:'noto',
 motion:true,
 size:48,
 hat:'none',
 patrol:true,
 whaleBadge:true,
 stats:true,
 inscription:true,
 natal:{...DEFAULT_NATAL},
 sky:true,
 starLabels:true,
 ocean:true,
 constellations:true,
 skyLight:true,
 skyChat:true,
 chatSkyLevel:72,
 bodies:true,
 density:55,
 frequency:24,
 speed:1,
 reduce:false,
 eco:false
}
const choices={
 theme:['midnight','dawn'],
 cnFont:['noto','wenkai'],
 hat:ACCESSORIES,
 fs:[14,15,16,17,18],
 size:[32,48,64],
 frequency:[12,24,48,90],
 speed:[0.5,1,1.5,2]
}
const CN_FONT_LABELS={
 noto:'Noto Serif SC（思源宋体）',
 wenkai:'霞鹜文楷（LXGW WenKai）'
}

function loadPrefs(){
 const prefs={...base,natal:{...DEFAULT_NATAL}}
 try{
  const rawV2=localStorage.getItem(storageKey)
  const rawLegacy=rawV2?null:localStorage.getItem(legacyStorageKey)
  const obj=JSON.parse(rawV2||rawLegacy||'{}')
  if(!rawV2&&rawLegacy){
   // Migrate v1 prefs cleanly: keep supported themes or default to Pure Black OLED (midnight)
   prefs.theme=obj.theme==='dawn'?'dawn':'midnight'
   if(typeof obj.fortune==='boolean')prefs.inscription=obj.fortune
   if(typeof obj.starChart==='boolean')prefs.starLabels=obj.starChart
   if(obj.birth&&obj.birth.calendar==='solar'&&obj.birth.year&&obj.birth.month&&obj.birth.day){
    prefs.natal=normalizeNatal({enabled:obj.birth.enabled!==false,month:obj.birth.month,day:obj.birth.day})
   }
  }
  for(const [k,v] of Object.entries(prefs)){
   if(k==='natal'){
    if(obj.natal)prefs.natal=normalizeNatal(obj.natal)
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
 const key=which==='dawn'?'dawn':'midnight'
 const dark=key==='midnight'
 const palette=dark
  // Pure Black OLED (#000000): default primary theme, crisp luminance hierarchy, Blue Whale accent
  ?{
   bg:'#000000',side:'#060607',panel:'#101114',tile:'#16181c',box:'#0c0d0f',sel:'#1c1e24',
   line:'#22242a',focus:'#5a6070',ink:'#f2f3f5',sub:'#a3a8b3',dim:'#686e7a',
   accent:'#f2f3f5','accent-fg':'#08080a',link:'#d8dde6',
   'insc-title':'#f2f3f5','insc-latin':'#aeb4c0','insc-zh':'#e2e5eb','insc-en':'#858b98','insc-meta':'#686e7a','insc-tier3':'#dfd0b4',
   'whale-blue':'#5c7bff','whale-light':'#e6ebff',
   'heat-0':'#16171a','heat-1':'#2b2e35','heat-2':'#555b66','heat-3':'#959ca8','heat-4':'#f0f2f5'
  }
  // Pure White Minimalist (#ffffff): strictly NO high-saturation blue; Blue Whale is the sole vivid color accent
  :{
   bg:'#ffffff',side:'#f7f8fa',panel:'#f3f4f6',tile:'#ffffff',box:'#ffffff',sel:'#eceef2',
   line:'#e4e6eb',focus:'#525a66',ink:'#15181e',sub:'#505763',dim:'#7a828f',
   accent:'#181c22','accent-fg':'#ffffff',link:'#2e343e',
   'insc-title':'#15181e','insc-latin':'#505763','insc-zh':'#232830','insc-en':'#69717e','insc-meta':'#7a828f','insc-tier3':'#8f7950',
   'whale-blue':'#4d6bfe','whale-light':'#dfe6ff',
   'heat-0':'#f0f1f4','heat-1':'#d4d8df','heat-2':'#9ea5b1','heat-3':'#5b6270','heat-4':'#181c22'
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
  bubble:dark?'#141519':'#f4f5f7',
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
 return {id:'tides-'+key,colorScheme:dark?'dark':'light',tokens,icons}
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
 let prefs=loadPrefs()
 const subs=new Set()
 let liveAgentMood='idle'
 const setLiveMood=m=>{liveAgentMood=m||'idle'}

 const style=document.createElement('style')
 style.textContent=CSS_TEXT
 document.head.appendChild(style)
 const disposers=['midnight','dawn'].map(which=>ctx.theme.register(themeDefinition(which)))
 let applyingTheme=false

 const sync=()=>{
  const still=prefs.reduce||prefs.eco||media.matches
  document.body.dataset.tides=prefs.theme
  document.body.dataset.tidesCnFont=prefs.cnFont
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
 const updateNatal=patch=>{
  const next=normalizeNatal(patch===null?DEFAULT_NATAL:{...prefs.natal,...patch})
  update('natal',next)
 }
 const resetPrefs=()=>{
  prefs={...base,natal:{...DEFAULT_NATAL}}
  try{
   localStorage.removeItem(legacyStorageKey)
   localStorage.setItem(storageKey,JSON.stringify(prefs))
  }catch{}
  sync()
  subs.forEach(fn=>fn())
 }
 sync()

 const onMedia=()=>{sync();subs.forEach(fn=>fn())}
 const caretEl=document.createElement('span')
 caretEl.className='tide-caret'
 caretEl.setAttribute('aria-hidden','true')
 let caretHost=null,caretTarget=null,caretRaf=0,typingTimer=0
 const hideCaret=()=>{
  caretEl.removeAttribute('data-show')
  caretEl.removeAttribute('data-typing')
  if(caretTarget){caretTarget.removeAttribute('data-tide-caret');caretTarget=null}
 }
 const positionCaret=()=>{
  caretRaf=0
  try{
   const el=document.activeElement
   if(!el?.matches?.('[data-composer-card] [contenteditable=true]')||el.hasAttribute('data-tide-ime')||document.hidden){
    hideCaret();return
   }
   const host=el.closest('[data-composer-card] > [class*="_scroll"]')
   const sel=document.getSelection?.()
   if(!host||!sel||!sel.rangeCount||!sel.isCollapsed||!el.contains(sel.anchorNode)){
    hideCaret();return
   }
   const range=sel.getRangeAt(0)
   const rects=range.getClientRects?.()
   let r=rects&&rects.length?rects[rects.length-1]:range.getBoundingClientRect?.()
   if(!r||r.height<1){
    if(sel.anchorNode?.nodeType===1&&sel.anchorNode!==el){
     const br=sel.anchorNode.getBoundingClientRect?.()
     if(br&&br.height>=1)r={left:br.left,top:br.top,bottom:br.bottom,height:br.height}
    }
    if((!r||r.height<1)&&!(el.textContent||'').replace(/[\u200b\s]/g,'').length){
     const er=el.getBoundingClientRect()
     const cs=getComputedStyle(el)
     const lh=parseFloat(cs.lineHeight)||24
     const pl=parseFloat(cs.paddingLeft)||0
     const pt=parseFloat(cs.paddingTop)||0
     r={left:er.left+pl,top:er.top+pt,bottom:er.top+pt+lh,height:lh}
    }
   }
   if(!r||r.height<1){hideCaret();return}
   const hr=host.getBoundingClientRect()
   if(r.bottom<hr.top||r.top>hr.bottom){hideCaret();return}
   if(caretHost!==host){
    if(caretHost)caretHost.removeEventListener('scroll',scheduleCaret)
    host.appendChild(caretEl)
    host.addEventListener('scroll',scheduleCaret,{passive:true})
    caretHost=host
   }
   if(caretTarget&&caretTarget!==el)caretTarget.removeAttribute('data-tide-caret')
   caretTarget=el
   const hPx=Math.min(20,Math.max(15,Math.round(r.height*.82)))
   const cx=Math.round(r.left-hr.left-host.clientLeft+host.scrollLeft)
   const cy=Math.round(r.top-hr.top-host.clientTop+host.scrollTop+(r.height-hPx)/2)
   caretEl.style.setProperty('--cx',cx+'px')
   caretEl.style.setProperty('--cy',cy+'px')
   caretEl.style.height=hPx+'px'
   caretEl.setAttribute('data-show','')
   el.setAttribute('data-tide-caret','1')
  }catch{hideCaret()}
 }
 const scheduleCaret=()=>{if(!caretRaf)caretRaf=requestAnimationFrame(positionCaret)}
 const markTyping=()=>{
  if(caretEl.hasAttribute('data-show')){
   caretEl.setAttribute('data-typing','')
   clearTimeout(typingTimer)
   typingTimer=setTimeout(()=>caretEl.removeAttribute('data-typing'),460)
  }
  scheduleCaret()
 }
 const onCompStart=e=>{if(e.target?.setAttribute)e.target.setAttribute('data-tide-ime','1');hideCaret()}
 const onCompEnd=e=>{if(e.target?.removeAttribute)e.target.removeAttribute('data-tide-ime');scheduleCaret()}
 const onVis=()=>{document.body.toggleAttribute('data-tides-still',document.hidden||prefs.reduce||prefs.eco||media.matches);if(document.hidden)hideCaret();else scheduleCaret()}
 media.addEventListener('change',onMedia)
 document.addEventListener('compositionstart',onCompStart,true)
 document.addEventListener('compositionend',onCompEnd,true)
 document.addEventListener('selectionchange',scheduleCaret)
 document.addEventListener('focusin',scheduleCaret,true)
 document.addEventListener('focusout',hideCaret,true)
 document.addEventListener('input',markTyping,true)
 document.addEventListener('keydown',markTyping,true)
 window.addEventListener('blur',hideCaret)
 window.addEventListener('resize',scheduleCaret)
 document.addEventListener('visibilitychange',onVis)
 const unmountHeroLayout=mountHeroChipLayout()
 ctx.effect?.(()=>()=>{
  unmountHeroLayout()
  offTheme?.()
  disposers.forEach(d=>d?.())
  style.remove()
  cancelAnimationFrame(caretRaf)
  clearTimeout(typingTimer)
  hideCaret()
  if(caretHost)caretHost.removeEventListener('scroll',scheduleCaret)
  caretEl.remove()
  media.removeEventListener('change',onMedia)
  document.removeEventListener('compositionstart',onCompStart,true)
  document.removeEventListener('compositionend',onCompEnd,true)
  document.removeEventListener('selectionchange',scheduleCaret)
  document.removeEventListener('focusin',scheduleCaret,true)
  document.removeEventListener('focusout',hideCaret,true)
  document.removeEventListener('input',markTyping,true)
  document.removeEventListener('keydown',markTyping,true)
  window.removeEventListener('blur',hideCaret)
  window.removeEventListener('resize',scheduleCaret)
  document.removeEventListener('visibilitychange',onVis)
  document.body.removeAttribute('data-tides')
  document.body.removeAttribute('data-tides-cn-font')
  document.body.removeAttribute('data-tides-font')
  document.body.removeAttribute('data-tides-still')
 })

 const usePrefs=()=>React.useSyncExternalStore(fn=>(subs.add(fn),()=>subs.delete(fn)),()=>prefs)
 mountModelSlider(ctx)

 // Automatically refreshes across local midnight without restarting DSH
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
   return generateDailyReading(new Date(yy,mm-1,dd,12,0,0),p.natal)
  },[dayKey,p.natal])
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
  const current=mood(phase,pending,activity,rest)
  React.useEffect(()=>{
   setLiveMood(current)
   if(current==='done'){
    try{window.dispatchEvent(new CustomEvent('tide-star-pulse'))}catch{}
   }
   return ()=>setLiveMood('idle')
  },[current])
  return h(Pet,{state:current})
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
  const dailyTier=reading?.tier||1
  const roster=reading?.roster||null
  const natalSignId=reading?.factors?.natal?.sign?.id||null
  const readingKey=`${reading?.dateKey||''}:${dailyCon?.id||''}:${natalSignId||'anon'}`

  React.useEffect(()=>{
   if(!show)return
   const canvas=canvasRef.current
   const host=canvas?.closest('[data-conversation-content]')||canvas?.parentElement
   if(!canvas||!host)return
   const ctx2d=canvas.getContext('2d')
   if(!ctx2d)return
   const baseFreq=p.frequency
   let width=0,height=0,ratio=1,scene=null,raf=0,last=0,elapsed=0,busy=false,onscreen=true,nextAuto=Math.min(2.6,baseFreq*0.3)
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
     starLabels:p.starLabels,
     ocean:p.ocean,
     constellations:p.constellations,
     bodies:p.bodies,
     density:p.density,
     chatLevel:p.chatSkyLevel,
     sectorIndex:sectorRef.current,
     dailyConstellation:dailyCon,
     dailyTier,
     natalSignId,
     roster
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
    scene.draw(ctx2d,still?0:elapsed*p.speed,dt,still?[]:shots,still?[]:bursts,readScroll(),still,liveAgentMood)
   }
    const tick=now=>{
     raf=0
     if(document.hidden||!onscreen){last=0;return}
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
      nextAuto=elapsed+Math.max(6,baseFreq/Math.max(.5,p.speed))
     }
     paint(dt)
    }
    if(!still)raf=requestAnimationFrame(tick)
   }
    const start=()=>{
     if(still){paint(0);return}
     if(!raf&&!document.hidden&&onscreen){last=0;raf=requestAnimationFrame(tick)}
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
    const announce=res=>{if(res)window.dispatchEvent(new CustomEvent('tide-sector-change',{detail:res}))}
    const tour=(action,tNow)=>{
     if(!scene)return null
     const res=action==='prev'?scene.prevSector(tNow):action==='reset'?scene.resetSector(tNow):scene.nextSector(tNow)
     if(res&&typeof res.index==='number')sectorRef.current=res.index
     announce(res)
     return res
    }
    const onTour=e=>{
     if(document.hidden)return
     const action=e?.detail?.action
     if(!['next','prev','reset'].includes(action))return
     const res=tour(action,elapsed*p.speed)
     if(res){paint(0);start()}
    }
   const onStarPulse=e=>{
    if(!scene||!width||!height)return
    const cid=e?.detail?.id||dailyCon?.id
    if(cid)scene.pulseConstellation(cid)
    else scene.pulseNear(Math.round(width*.73),Math.round((scene.horizonY||height)*.47))
    paint(0)
    start()
   }
    const onKeyDown=e=>{if(!['Shift','Control','Alt','Meta'].includes(e.key)&&!e.ctrlKey&&!e.metaKey)busy=true}
    const onKeyUp=()=>{busy=false}
    const onVis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else start()}
    const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
     onscreen=entries.some(entry=>entry.isIntersecting)
     if(onscreen)start()
     else{cancelAnimationFrame(raf);raf=0;last=0}
    },{threshold:0.01}):null
    rebuild()
    start()
    io?.observe(canvas)
    host.addEventListener('click',onClick,{passive:true})
    window.addEventListener('tide-star-pulse',onStarPulse)
    window.addEventListener('tide-tour',onTour)
    document.addEventListener('keydown',onKeyDown,{capture:true,passive:true})
    document.addEventListener('keyup',onKeyUp,{capture:true,passive:true})
    window.addEventListener('blur',onKeyUp)
    document.addEventListener('visibilitychange',onVis)
    return ()=>{
    cancelAnimationFrame(raf)
    io?.disconnect()
    ro.disconnect()
    host.removeEventListener('click',onClick)
    window.removeEventListener('tide-star-pulse',onStarPulse)
    window.removeEventListener('tide-tour',onTour)
    document.removeEventListener('keydown',onKeyDown,{capture:true})
    document.removeEventListener('keyup',onKeyUp,{capture:true})
    window.removeEventListener('blur',onKeyUp)
    document.removeEventListener('visibilitychange',onVis)
   }
  },[show,hero,p.theme,p.starLabels,p.ocean,p.constellations,p.bodies,p.density,p.chatSkyLevel,p.frequency,p.speed,still,readingKey])
  if(!show)return null
  return h('canvas',{ref:canvasRef,className:'tide-space-canvas'+(hero?'':' tide-space-quiet'),'aria-hidden':true})
 }

 // Activity Overview & 26-week (182-day) contribution heatmap; every metric respects the range tab.
 function ActivityCard({useSessions}){
  const p=usePrefs()
  const [range,setRange]=React.useState('all')
  const [tip,setTip]=React.useState(null)
  const sessions=useSessions?useSessions(s=>s):null
  const data=React.useMemo(()=>summarizeSessions(sessions,range),[sessions,range])
  if(!p.stats)return null
  const cols=[]
  for(let c=0;c<26;c++)cols.push(data.heat.slice(c*7,c*7+7))
  const todayCell=data.heat.find(cell=>cell.date===localDayKey(Date.now()))||null
  const shown=tip||todayCell
  const monthOf=date=>Number(date.slice(5,7))
  const months=cols.map((col,ci)=>{
   const startM=monthOf(col[0].date),endM=monthOf(col[6].date)
   if(ci===0)return `${startM}月`
   const prevEndM=monthOf(cols[ci-1][6].date)
   if(startM!==prevEndM)return `${startM}月`
   if(endM!==startM)return `${endM}月`
   return ''
  })
  const moveTip=delta=>{
   let idx=shown?data.heat.findIndex(cell=>cell.date===shown.date):data.heat.length-1
   if(idx<0)idx=data.heat.length-1
   let next=idx+delta
   while(next>=0&&next<data.heat.length&&data.heat[next].future)next+=delta
   if(next>=0&&next<data.heat.length)setTip(data.heat[next])
  }
  const onHeatKey=e=>{
   const moves={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}
   if(moves[e.key]){e.preventDefault();moveTip(moves[e.key])}
   else if(e.key==='Home'){e.preventDefault();setTip(data.heat.find(cell=>!cell.future)||null)}
   else if(e.key==='End'){e.preventDefault();setTip([...data.heat].reverse().find(cell=>!cell.future)||null)}
  }
  const metrics=[
   ['会话',String(data.sessions)],
   ['活跃天',String(data.activeDays)],
   ['高峰',data.peakHour,data.peakHourCount?`所选范围共 ${data.peakHourCount} 次会话`:'所选范围暂无会话'],
   ['今日',String(data.today),'今日数据不随时间范围切换'],
   ['常用',data.topWorkspace]
  ]
  return h('section',{className:'tide-stats','aria-label':'会话活动概览'},
   h('div',{className:'tide-stats-head'},
    h('span',{className:'tide-stats-title'},'活动概览'),
    h('div',{className:'tide-stats-seg',role:'tablist','aria-label':'统计时间范围'},
     [['all','全部'],['30d','30天'],['7d','7天']].map(([id,label])=>
      h('button',{key:id,type:'button',role:'tab','aria-selected':range===id,className:'tide-stats-btn',onClick:()=>setRange(id)},label)
     )
    )
   ),
   h('div',{className:'tide-stats-line'},
    metrics.map(([label,val,title])=>
     h('div',{key:label,className:'tide-metric'},
      h('span',{className:'tide-metric-k'},label),
      h('span',{className:'tide-metric-v',title:title||val},val)
     )
    )
   ),
   h('div',{className:'tide-heat-months','aria-hidden':true},
    months.map((label,ci)=>h('span',{key:ci,className:'tide-heat-month'},label))
   ),
   h('div',{
    className:'tide-heat',role:'group',tabIndex:0,
    'aria-label':'近 26 周会话活跃热力图，按最后活动日统计。使用方向键逐日浏览，Home 和 End 跳到首尾。',
    onKeyDown:onHeatKey,
    onFocus:()=>{if(!tip)setTip(todayCell)}
   },
    cols.map((col,ci)=>
     h('div',{key:ci,className:'tide-heat-col'},
      col.map(cell=>
       h('span',{
        key:cell.date,
        className:'tide-heat-cell',
        'data-level':String(cell.level),
        'data-scope':cell.scoped?'in':'out',
        'data-active':shown&&shown.date===cell.date?'true':undefined,
        onMouseEnter:cell.level==='future'?undefined:()=>setTip(cell),
        onClick:cell.level==='future'?undefined:()=>setTip(cell)
       })
      )
     )
    )
   ),
   h('div',{className:'tide-stats-foot'},
    h('span',{className:'tide-stats-tip','aria-live':'polite'},shown?`${shown.date} · ${shown.count} 次会话 · 按最后活动日`:'近 26 周会话'),
    h('span',{className:'tide-heat-legend','aria-hidden':true},
     h('span',null,'少'),
     [0,1,2,3,4].map(level=>h('i',{key:level,'data-level':String(level)})),
     h('span',null,'多')
    )
   )
  )
 }

 // Borderless Celestial Inscription Plaque in welcome whitespace below the 26-week heatmap.
 // Syncs live with TourControls when browsing the 88-constellation catalog so canvas & copy always match.
 function InscriptionPlaque({reading,tour}){
  const p=usePrefs()
  const [open,setOpen]=React.useState(false)
  if(!p.inscription||!reading?.constellation)return null
  const tourCon=tour?.id?CONSTELLATION_BY_ID[tour.id]:null
  const isTouring=Boolean(tourCon&&tour?.index>0)
  const natalSignId=reading?.factors?.natal?.sign?.id||null
  const con=isTouring?tourCon:reading.constellation
  const tier=isTouring?(natalSignId&&con.id===natalSignId?3:(con.zodiac?2:1)):reading.tier
  const tierLabel=tier===3?'本命':tier===2?'黄道':'星野'
  const insc=isTouring?getConstellationInscription(con.id,tier):reading.inscription
  const glyph=isTouring?constellationGlyphSVG(con.id,con.element):reading.glyphSVG
  const pulse=()=>{
   try{window.dispatchEvent(new CustomEvent('tide-star-pulse',{detail:{id:con.id}}))}catch{}
  }
  const toggle=()=>{
   if(isTouring){pulse();return}
   setOpen(v=>!v)
   pulse()
  }
  const f=reading.factors||{}
  const scale=reading.personalized?1:100/(100-ASTRO_WEIGHTS.natal)
  const makeRow=(key,label,weight,detail)=>{
   const value=Number(reading.breakdown?.[key]||0)
   const max=weight*scale
   return {key,label,value,max,pct:max?Math.max(0,Math.min(100,value/max*100)):0,detail}
  }
  const natal=f.natal,sun=f.seasonal,lunar=f.lunar,ruler=f.dayRuler,el=f.element||{},aspect=f.aspect
  const rows=[
   makeRow('natal','本命太阳',ASTRO_WEIGHTS.natal,natal?`${natal.sign.zh} ${natal.sign.en} · 本命太阳黄经约 ${natal.lon}°`:'未设置出生月日，本项不计入，其余四项已归一'),
   makeRow('seasonal','当季黄道',ASTRO_WEIGHTS.seasonal,sun?`太阳行至${sun.sign.zh} ${sun.signDegree}° · 子夜中天约 ${sun.midnightLon}°`:'—'),
   makeRow('lunar','月相潮汐',ASTRO_WEIGHTS.lunar,lunar?`${lunar.phaseZh} · ${lunar.subPhaseZh} · 月龄约 ${lunar.age} 天 · 估算月宫${lunar.moonSign.zh}`:'—'),
   makeRow('ruler','星期守护',ASTRO_WEIGHTS.ruler,ruler?`${ruler.zh}守护日 · 本垣 ${ruler.domiciles.map(id=>CONSTELLATION_BY_ID[id]?.zh||id).join(' / ')}`:'—'),
   makeRow('elementAspect','元素相位',ASTRO_WEIGHTS.elementAspect,el.constellationElement?`属${el.constellationElement.zh} · 主导${el.dominant?.zh||''}${aspect?` · 主相位${aspect.zh}`:' · 无紧密主相位'}`:'—')
  ]
  const elMeta=ELEMENT_META[con.element]
  const metaSummary=isTouring
   ?`巡游预览 · ${elMeta?elMeta.zh+' · ':''}${con.zodiac?'黄道十二星座':'现代 IAU 星座'}`
   :reading.reasonSummary
  return h('section',{
   className:'tide-inscription',
   'data-tier':String(tier),
   'data-open':!isTouring&&open?'true':undefined,
   'data-touring':isTouring?'true':undefined,
   'aria-label':isTouring?'巡游星座铭文':'今日星象铭文'
  },
   h('div',{
    className:'tide-insc-trigger',role:'button',tabIndex:0,
    'aria-expanded':!isTouring&&open,
    'aria-label':isTouring?`${con.zh}巡游铭文，点击呼应天幕星群`:`${con.zh}今日星象铭文，${open?'收起':'展开'}五因子解读并呼应天幕星群`,
    title:isTouring?`${con.zh} · ${con.en} · 点击呼应天幕星群`:`${con.zh} · ${con.en} · 点击${open?'收起':'展开'}解读并呼应天幕星群`,
    onClick:toggle,
    onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}
   },
    h('div',{className:'tide-insc-head'},
     h('span',{className:'tide-insc-glyph','aria-hidden':true,dangerouslySetInnerHTML:{__html:glyph}}),
     h('span',{className:'tide-insc-zh-name'},con.zh),
     h('span',{className:'tide-insc-latin'},con.en.toUpperCase()),
     h('span',{className:'tide-insc-tier','data-tier':String(tier)},tierLabel)
    ),
    h('p',{className:'tide-insc-zh'},insc.zh),
    h('p',{className:'tide-insc-en'},insc.en),
    h('div',{className:'tide-insc-meta'},
     h('span',null,metaSummary),
     h('span',{className:'tide-insc-coord'},formatRaDec(con)),
     !isTouring?h('span',{className:'tide-insc-toggle','aria-hidden':true},open?'收起解读':'解读五因子'):null
    )
   ),
   !isTouring&&open?h('div',{className:'tide-insc-details'},
    reading.connectionNote?h('div',{className:'tide-insc-link'},reading.connectionNote):null,
    h('div',{className:'tide-factors-head'},
     h('span',null,'五因子 · 每日选星评分'),
     h('strong',null,`${Number(reading.score).toFixed(1)} / 100`)
    ),
    rows.map(r=>h('div',{key:r.key,className:'tide-factor','data-key':r.key},
     h('div',{className:'tide-factor-top'},
      h('span',{className:'tide-factor-k'},r.label),
      h('span',{className:'tide-factor-v'},r.max>0?`${r.value.toFixed(1)} / ${Number(r.max.toFixed(1))}`:'未计入')
     ),
     h('div',{className:'tide-factor-bar','aria-hidden':true},h('span',{style:{width:`${r.pct}%`}})),
     h('div',{className:'tide-factor-note'},r.detail)
    )),
    h('p',{className:'tide-insc-note'},'评分只用于每日星海选星，是审美化的主题玩法，不是天文测量或运势预测。月相与月宫按平均朔望周期估算；出生月日仅保存在本机浏览器。')
   ):null
  )
 }

 // Discoverable, keyboard-friendly star tour synced with the hero sky canvas.
 function TourControls({reading}){
  const p=usePrefs()
  const [tour,setTour]=React.useState(null)
  const dayKey=reading?.dateKey||''
  React.useEffect(()=>{setTour(null)},[dayKey])
  React.useEffect(()=>{
   const on=ev=>{const d=ev?.detail;if(d&&typeof d.index==='number')setTour(d.index===0?null:d)}
   window.addEventListener('tide-sector-change',on)
   return ()=>window.removeEventListener('tide-sector-change',on)
  },[])
  const enabled=p.sky&&p.constellations&&(p.theme!=='dawn'||p.skyLight)
  if(!enabled||!reading?.constellation)return null
  const send=action=>{try{window.dispatchEvent(new CustomEvent('tide-tour',{detail:{action}}))}catch{}}
  const con=tour||reading.constellation
  return h('div',{className:'tide-tour','data-touring':tour?'true':'false'},
   h('button',{type:'button',className:'tide-tour-btn',onClick:()=>send('prev'),'aria-label':'巡游上一座星座',title:'上一座星座'},'‹'),
   h('div',{className:'tide-tour-now',role:'status','aria-live':'polite'},
    h('span',{className:'tide-tour-k'},tour?'星海巡游':'巡游星海'),
    tour?h('span',{className:'tide-tour-name'},con.zh):null,
    tour?h('span',{className:'tide-tour-en'},con.en.toUpperCase()):null,
    tour?h('span',{className:'tide-tour-count'},`${tour.index} / ${CONSTELLATIONS_88.length}`):null
   ),
   h('button',{type:'button',className:'tide-tour-btn',onClick:()=>send('next'),'aria-label':'巡游下一座星座',title:'下一座星座'},'›'),
   tour?h('button',{type:'button',className:'tide-tour-reset',onClick:()=>send('reset')},'回到今日'):null
  )
 }

 function Frame({hero,useSessions,children}){
  const p=usePrefs()
  const reading=useDailyReading()
  const [tour,setTour]=React.useState(null)
  const dayKey=reading?.dateKey||''
  React.useEffect(()=>{setTour(null)},[dayKey])
  React.useEffect(()=>{
   const on=ev=>{const d=ev?.detail;if(d&&typeof d.index==='number')setTour(d.index===0?null:d)}
   window.addEventListener('tide-sector-change',on)
   return ()=>window.removeEventListener('tide-sector-change',on)
  },[])
  const showTour=hero&&p.sky&&p.constellations&&(p.theme!=='dawn'||p.skyLight)
  const showHeroStack=hero&&(p.stats||p.inscription||showTour)
  return h(React.Fragment,null,
   h(SpaceSky,{hero,reading}),
   showHeroStack?h('div',{className:'tide-hero-stack'},
    h(ActivityCard,{useSessions}),
    h(InscriptionPlaque,{reading,tour}),
    showTour?h(TourControls,{reading}):null
   ):null,
   children
  )
 }

 function HeroBrand(){
  return h('span',{className:'tide-hero'},h(Pet,{hero:true}))
 }

 function Settings(){
  const p=usePrefs()
  const [confirmReset,setConfirmReset]=React.useState(false)
  const n=p.natal||DEFAULT_NATAL
  const natalInfo=React.useMemo(()=>n.month&&n.day?getNatalSunSign(n.month,n.day):null,[n.month,n.day])
  const maxDays=n.month?getNatalMaxDays(n.month):31
  React.useEffect(()=>{
   if(!confirmReset)return
   const timer=setTimeout(()=>setConfirmReset(false),3500)
   return ()=>clearTimeout(timer)
  },[confirmReset])

  function row(label,k,unit=''){
   const control=choices[k]?h('select',{value:p[k],'aria-label':label,onChange:e=>{
    const raw=e.target.value
    update(k,typeof base[k]==='number'?Number(raw):raw)
   }},
    choices[k].map(v=>h('option',{key:v,value:v},k==='cnFont'?CN_FONT_LABELS[v]:(v+unit)))):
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

  const onMonthChange=val=>{
   const m=val?Number(val):null
   if(!m){updateNatal({month:null,day:null});return}
   const md=getNatalMaxDays(m)
   updateNatal({month:m,day:Math.min(n.day||1,md)})
  }

  return h('div',{className:'tide-config'},
   h('div',{className:'tide-config-head'},
    h('h2',null,'像素皮肤'),
    h('button',{
     type:'button',className:'tide-reset-btn','data-confirm':confirmReset?'true':undefined,
     onClick:()=>{
      if(confirmReset){resetPrefs();setConfirmReset(false)}
      else setConfirmReset(true)
     }
    },confirmReset?'再点一次确认':'恢复默认设置')
   ),
   h('div',{className:'tide-duo'},
    tile('midnight','纯黑 OLED'),
    tile('dawn','纯白极简')
   ),
   h('h3',null,'西方星象与铭文',h('small',null,'本命太阳 · 当季黄道 · 当日月相 · 星期守护星 · 元素相位')),
   row('首页星座铭文','inscription'),
   row('中文铭文字体','cnFont'),
   h('div',{className:'tide-row'},'按出生日期推算每日星座',
    h('button',{
     type:'button',role:'switch','aria-label':'按出生日期推算每日星座',
     'aria-checked':n.enabled,
     onClick:()=>updateNatal({enabled:!n.enabled})
    })
   ),
   h('div',{className:'tide-natal-box'},
    h('div',{className:'tide-row'},'出生月日',
     h('div',{className:'tide-date-group'},
      h('select',{
       'aria-label':'出生月份',value:n.month?String(n.month):'',
       onChange:e=>onMonthChange(e.target.value)
      },
       h('option',{value:''},'未设置'),
       Array.from({length:12},(_,i)=>i+1).map(m=>h('option',{key:m,value:String(m)},`${m} 月`))
      ),
      n.month?h('select',{
       'aria-label':'出生日期',value:String(Math.min(n.day||1,maxDays)),
       onChange:e=>updateNatal({day:Number(e.target.value)})
      },
       Array.from({length:maxDays},(_,i)=>i+1).map(d=>h('option',{key:d,value:String(d)},`${d} 日`))
      ):null
     )
    ),
    natalInfo?h('div',{className:'tide-natal-summary'},
     h('div',{className:'tide-natal-main'},
      h('span',{className:'tide-insc-glyph','aria-hidden':true,dangerouslySetInnerHTML:{__html:constellationGlyphSVG(natalInfo.sign.id,natalInfo.sign.element)}}),
      h('span',{className:'tide-natal-name'},natalInfo.sign.zh),
      h('span',{className:'tide-natal-latin'},natalInfo.sign.en.toUpperCase()),
      h('span',{className:'tide-natal-tag'},`${ELEMENT_META[natalInfo.sign.element].zh} · ${DAY_RULERS.find(r=>r.id===natalInfo.sign.ruler)?.zh||natalInfo.sign.ruler}守护`),
      h('button',{
       type:'button',className:'tide-clear-btn',
       onClick:()=>updateNatal(null)
      },'清除')
     ),
     h('div',{className:'tide-natal-sub'},
      n.enabled
       ?'每日选星会参考你的本命太阳星座与当日黄道、月相、守护星及相位，本命共振峰值日以 Tier 3 最高层级呈现。'
       :'已暂停出生月日个性化，当前仅参考当季黄道、月相与守护星逐日选星。'
     )
    ):h('div',{className:'tide-natal-hint'},'设置出生月日后，每天选星会参考你的太阳星座与当日估算星象（一个朔望月内不重复）。出生月日只保存在本机浏览器，可随时清除。')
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
   h('h3',null,'动态星场与水波',h('small',null,'单击发流星 · 用巡游按钮切换 88 星座')),
   row('星空装饰','sky'),
   p.sky?h(React.Fragment,null,
    row('星座星名标注','starLabels'),
    row('星空星座连线','constellations'),
    row('像素水波倒影','ocean'),
    row('天体星月','bodies'),
    p.theme==='dawn'?row('纯白主题显示星场','skyLight'):null,
    row('对话页星空','skyChat'),
    p.skyChat?row('对话页星空亮度','chatSkyLevel'):null,
    row('星空密度','density'),
    row('流星间隔','frequency',' 秒')
   ):h('div',{className:'tide-hint'},'星空装饰关闭时，仅保留今日主星与鲸鱼，不再绘制背景星场、水波或天体。'),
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
