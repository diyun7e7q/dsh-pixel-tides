const h=React.createElement
const storageKey='dsh-pixel-tides/v2'
const legacyStorageKey='dsh-pixel-tides/v1'
const base={
 theme:'midnight',
 lang:'zh',
 heroBg:'starwhale',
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
 lang:['zh','en'],
 heroBg:['starwhale','native-whale','sky','ripples'],
 cnFont:['noto','wenkai'],
 hat:ACCESSORIES,
 fs:[14,15,16,17,18],
 size:[32,48,64],
 frequency:[12,24,48,90],
 speed:[0.5,1,1.5,2]
}
const THEME_NAMES={
 zh:{midnight:'玄夜星潮',dawn:'素昼晴汐'},
 en:{midnight:'Nocturne Tide',dawn:'Alabaster Dawn'}
}
const HERO_BG_LABELS={
 zh:{
  starwhale:'星海 + 科幻黑白巨鲸',
  'native-whale':'仅科幻黑白巨鲸',
  sky:'纯星海',
  ripples:'字符星波纹'
 },
 en:{
  starwhale:'Starfield + Sci-Fi Whale',
  'native-whale':'Sci-Fi Whale Only',
  sky:'Starfield Only',
  ripples:'ASCII Star Ripples'
 }
}
const CN_FONT_LABELS={
 zh:{
  noto:'Noto Serif SC（思源宋体）',
  wenkai:'霞鹜文楷（LXGW WenKai）'
 },
 en:{
  noto:'Noto Serif SC',
  wenkai:'LXGW WenKai'
 }
}
const MONTH_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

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

function hasSavedLang(){
 try{
  const raw=localStorage.getItem(storageKey)
  if(!raw)return false
  const obj=JSON.parse(raw)
  return obj?.lang==='zh'||obj?.lang==='en'
 }catch{return false}
}

function themeDefinition(which){
 const {key,colorScheme,tokens}=buildThemeTokens(which)
 const icons={},mapping={
  'search-outline':'search','plus-outline':'plus','settings-outline':'gear','clock-outline':'clock',
  'chevron-down-outline':'down','chevron-right-outline':'right','panel-left-outline':'leftbar',
  'panel-right-outline':'rightbar','folder-open':'folder','folder-close':'folder','folder-open-outline':'folder',
  'edit-outline':'edit','refresh-outline':'refresh','copy-outline':'copy','close-outline':'close',
  'check-outline':'check','shield-outline':'shield','project-add-outline':'addfolder',
  'cordis-plugin-outline':'plugin','plugin-pinwheel-outline':'plugin','alarm-clock-outline':'clock',
  'checklist-outline':'plan','ellipsis-outline':'more'
 }
 for(const [iconKey,name] of Object.entries(mapping))for(const w of ['regular','medium']){
  const id='dsw-icon-'+iconKey+'-'+w
  if(document.getElementById(id))icons[id]=icon(name).match(/<svg.*<\/svg>/)[0]
 }
 return {id:'tides-'+key,colorScheme,tokens,icons}
}

function mountHeroChipLayout(getLang){
 let stack=null,seat=null,row=null,sizes=null,muts=null,syncRaf=0
 const patchedNodes=new Map()
 const syncHeadline=()=>{
  const en=typeof getLang==='function'&&getLang()==='en'
  const headline=document.querySelector(':is([data-phase="hero"],[data-content-phase="hero"]) [class*="_headline"]')
  if(en&&headline){
   const walk=el=>{
    for(const n of el.childNodes||[]){
     if(n.nodeType===3){
      const raw=n.nodeValue||'',trim=raw.trim()
      if(trim==='探索未至之境'){
       if(!patchedNodes.has(n))patchedNodes.set(n,raw)
       n.nodeValue=raw.replace('探索未至之境','Into the Unknown')
      }
     }else if(n.nodeType===1){
      if(n.matches?.('[class*="_previewBadge"]')&&n.textContent?.trim()==='预览版'){
       if(!patchedNodes.has(n))patchedNodes.set(n,n.textContent)
       n.textContent='Preview'
      }else if(!n.closest?.('.tide-hero')){
       walk(n)
      }
     }
    }
   }
   walk(headline)
  }else if(!en&&patchedNodes.size){
   for(const [node,orig] of patchedNodes){
    try{if(node.nodeType===3)node.nodeValue=orig;else node.textContent=orig}catch{}
   }
   patchedNodes.clear()
  }
 }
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
  syncRaf=0
  syncHeadline()
  const nextSeat=document.querySelector(':is([data-phase="hero"],[data-content-phase="hero"]) [class*="_heroWorkspaceRow"]')
  if(!nextSeat&&!stack)return
  const nextStack=nextSeat?.closest('[class*="_composerHero"]')||null
  if(nextStack!==stack){
   stack?.style.removeProperty('--tide-workspace-seat')
   stack?.removeAttribute('data-tide-hero-stacked')
   stack=nextStack
  }
  const nextRow=stack?.querySelector('[data-composer-card] > [class*="_row"]')||null
  const changed=nextSeat!==seat||nextRow!==row
  if(changed){seat=nextSeat;row=nextRow;observe()}
  if(changed&&stack&&seat)measure()
 }
 const scheduleSync=records=>{
  if(Array.isArray(records)&&records.length&&records.every(r=>r.target?.closest?.('[data-model-menu]')))return
  if(!syncRaf)syncRaf=requestAnimationFrame(sync)
 }
 try{
  sizes=new ResizeObserver(measure)
  muts=new MutationObserver(scheduleSync)
  muts.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-phase','data-content-phase']})
  sync()
  window.addEventListener('resize',measure,{passive:true})
 }catch{}
 return {
  syncHeadline,
  dispose(){
   if(syncRaf){cancelAnimationFrame(syncRaf);syncRaf=0}
   for(const [node,orig] of patchedNodes){
    try{if(node.nodeType===3)node.nodeValue=orig;else node.textContent=orig}catch{}
   }
   patchedNodes.clear()
   sizes?.disconnect()
   muts?.disconnect()
   window.removeEventListener('resize',measure)
   stack?.style.removeProperty('--tide-workspace-seat')
   stack?.removeAttribute('data-tide-hero-stacked')
  }
 }
}

function apply(ctx){
 const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false,addEventListener(){},removeEventListener(){}}
 let prefs=loadPrefs()
 const subs=new Set()
 let liveAgentMood='idle'
 const moodSubs=new Set()
 const isWorkingMood=m=>m==='thinking'||m==='reading'||m==='searching'||m==='coding'
 const setLiveMood=m=>{
  const next=m||'idle'
  if(liveAgentMood===next)return
  const wasWorking=isWorkingMood(liveAgentMood)
  liveAgentMood=next
  const nowWorking=isWorkingMood(next)
  try{document.body.toggleAttribute('data-tides-working',nowWorking)}catch{}
  if(nowWorking!==wasWorking)moodSubs.forEach(fn=>{try{fn(nowWorking)}catch{}})
 }
 const runWhen=(deps,fn)=>{
  try{
   if(typeof ctx?.inject==='function'){ctx.inject(deps,scope=>{try{fn(scope)}catch{}});return}
   if(ctx&&deps.every(k=>ctx[k]))fn(ctx)
  }catch{}
 }

 const style=document.createElement('style')
 style.textContent=CSS_TEXT
 document.head.appendChild(style)
 let themeApi=null
 let applyingTheme=false
 let localeApi=null
 let applyingLocale=false
 let heroLayout=null
 let fallbackTokens=[]
 const toLang=id=>String(id||'').toLowerCase().startsWith('en')?'en':'zh'
 const syncHostLocale=lang=>{
  if(!localeApi?.setLocale)return
  const target=lang==='en'?'en':'zh'
  const cur=String(localeApi.getLocale?.()?.active||'')
  if(cur===target)return
  applyingLocale=true
  try{localeApi.setLocale(target)}catch{}finally{applyingLocale=false}
 }

 const clearFallbackTokens=()=>{
  for(const k of fallbackTokens)document.body.style.removeProperty(k)
  fallbackTokens=[]
 }
 const applyFallbackTokens=which=>{
  const def=themeDefinition(which)
  clearFallbackTokens()
  for(const [k,v] of Object.entries(def.tokens)){
   document.body.style.setProperty(k,v)
   fallbackTokens.push(k)
  }
  document.body.toggleAttribute('data-ds-dark-theme',def.colorScheme==='dark')
 }

 const sync=()=>{
  const still=prefs.reduce||prefs.eco||media.matches
  const showNativeWhale=prefs.heroBg==='starwhale'||prefs.heroBg==='native-whale'
  document.body.dataset.tides=prefs.theme
  document.body.dataset.tidesLang=prefs.lang
  document.body.dataset.tidesCnFont=prefs.cnFont
  document.body.dataset.tidesHeroBg=prefs.heroBg
  document.body.toggleAttribute('data-tides-font',prefs.font)
  document.body.toggleAttribute('data-tides-still',still)
  document.body.toggleAttribute('data-tides-native-whale',showNativeWhale)
  document.body.toggleAttribute('data-tides-chat-sky',Boolean(prefs.skyChat))
  document.body.style.fontSize=prefs.fs+'px'
  document.body.style.setProperty('--tide-pet',prefs.size+'px')
  document.body.style.setProperty('--tide-rate',String(prefs.speed))
  if(themeApi){
   clearFallbackTokens()
   applyingTheme=true
   try{themeApi.setTheme('tides-'+prefs.theme)}catch{applyFallbackTokens(prefs.theme)}finally{applyingTheme=false}
  }else{
   applyFallbackTokens(prefs.theme)
  }
 }
 runWhen(['theme'],scope=>{
  if(!scope.theme?.register||!scope.theme?.setTheme)return
  themeApi=scope.theme
  let disposed=false
  let restoreQueued=false
  const defer=typeof queueMicrotask==='function'?queueMicrotask:fn=>Promise.resolve().then(fn)
  const disposers=['midnight','dawn'].map(which=>{
   const def=themeDefinition(which)
   try{return scope.theme.register(def)}catch{
    try{return scope.theme.register({...def,icons:undefined})}catch{return null}
   }
  })
  const offTheme=scope.on?.('theme/change',snap=>{
   if(disposed||applyingTheme||!themeApi)return
   const want='tides-'+prefs.theme
   if(snap?.active?.id!==want&&!restoreQueued){
    // Defer re-assertion out of the synchronous theme/change dispatch so downstream
    // host ThemePresenter finishes applying the stale event first, then receives ours last.
    restoreQueued=true
    defer(()=>{
     restoreQueued=false
     if(disposed||!themeApi)return
     const target='tides-'+prefs.theme
     if(themeApi.getTheme?.()?.active?.id===target)return
     applyingTheme=true
     try{themeApi.setTheme(target)}catch{applyFallbackTokens(prefs.theme)}finally{applyingTheme=false}
    })
   }
  })
  sync()
  scope.effect?.(()=>()=>{
   disposed=true
   offTheme?.()
   disposers.forEach(d=>{try{d?.()}catch{}})
   if(themeApi===scope.theme)themeApi=null
  })
 })
 // Sync language bi-directionally with DSH's native locale service so switching EN/中文 translates the entire host UI
 // (including the Hero "Into the Unknown / 探索未至之境" headline, Preview badge, sidebar and composer) cleanly.
 runWhen(['locale'],scope=>{
  if(!scope.locale?.getLocale)return
  localeApi=scope.locale
  if(hasSavedLang()){
   syncHostLocale(prefs.lang)
  }else{
   const hostLang=toLang(scope.locale.getLocale()?.active)
   if(hostLang!==prefs.lang){
    prefs={...prefs,lang:hostLang}
    sync()
    heroLayout?.syncHeadline?.()
    subs.forEach(fn=>fn())
   }
  }
  const offLocale=scope.on?.('locale/change',snap=>{
   if(applyingLocale)return
   const next=toLang(snap?.active)
   if(next!==prefs.lang){
    prefs={...prefs,lang:next}
    try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}
    sync()
    heroLayout?.syncHeadline?.()
    subs.forEach(fn=>fn())
   }
  })
  scope.effect?.(()=>()=>{
   offLocale?.()
   if(localeApi===scope.locale)localeApi=null
  })
 })
 const update=(k,v)=>{
  prefs={...prefs,[k]:v}
  try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}
  sync()
  if(k==='lang'){syncHostLocale(v);heroLayout?.syncHeadline?.()}
  subs.forEach(fn=>fn())
 }
 const updateNatal=patch=>{
  const next=normalizeNatal(patch===null?DEFAULT_NATAL:{...prefs.natal,...patch})
  update('natal',next)
 }
 const resetPrefs=()=>{
  const keepLang=localeApi?toLang(localeApi.getLocale?.()?.active):base.lang
  prefs={...base,lang:keepLang,natal:{...DEFAULT_NATAL}}
  try{
   localStorage.removeItem(legacyStorageKey)
   localStorage.setItem(storageKey,JSON.stringify(prefs))
  }catch{}
  sync()
  heroLayout?.syncHeadline?.()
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
 const isComposerInput=()=>Boolean(document.activeElement?.matches?.('[data-composer-card] [contenteditable=true]'))
 const scheduleCaret=()=>{
  if(!caretTarget&&!isComposerInput())return
  if(!caretRaf)caretRaf=requestAnimationFrame(positionCaret)
 }
 const markTyping=()=>{
  if(!caretTarget&&!isComposerInput())return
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
 heroLayout=mountHeroChipLayout(()=>prefs.lang)
 ctx.effect?.(()=>()=>{
  heroLayout?.dispose?.()
  heroLayout=null
  clearFallbackTokens()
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
  document.body.removeAttribute('data-tides-lang')
  document.body.removeAttribute('data-tides-cn-font')
  document.body.removeAttribute('data-tides-hero-bg')
  document.body.removeAttribute('data-tides-font')
  document.body.removeAttribute('data-tides-still')
  document.body.removeAttribute('data-tides-native-whale')
  document.body.removeAttribute('data-tides-chat-sky')
  document.body.removeAttribute('data-tides-working')
 })

 const usePrefs=()=>React.useSyncExternalStore(fn=>(subs.add(fn),()=>subs.delete(fn)),()=>prefs)
 mountModelSlider(ctx,()=>usePrefs().lang)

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

 const POP_KINDS=['bubble','heart','note','spark','star','drop']
 const MOOD_TAGS={
  zh:{
   thinking:'思考中',reading:'阅读中',searching:'搜索中',coding:'编程中',
   waiting:'等待回应',done:'已完成',sleep:'休眠中',error:'出错了'
  },
  en:{
   thinking:'Thinking',reading:'Reading',searching:'Searching',coding:'Coding',
   waiting:'Waiting',done:'Done',sleep:'Sleeping',error:'Error'
  }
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
  const lastTriggerAtRef=React.useRef(0)
  const lastReactionRef=React.useRef(null)
  const comboRef=React.useRef({count:0,at:0})
  const popSeq=React.useRef(0)
  const popTimersRef=React.useRef(new Set())
  const moving=p.motion&&!p.reduce&&!p.eco&&!media.matches

  const spawnPops=React.useCallback((kindName,combo=1)=>{
   const palette=PET_REACTION_POPS[kindName]||POP_KINDS
   const festive=combo>=5&&combo%5===0
   const extra=festive||kindName==='spout'||kindName==='flip'||kindName==='sing'
   const total=festive?4:extra?3:Math.min(4,1+(combo>1?1:0)+(combo>2?1:0))
   const batch=[]
   for(let i=0;i<total;i++){
    const id=++popSeq.current
    const kind=festive&&i===0?'star':combo>=3&&i===0&&kindName!=='dive'?'heart':palette[(id+i)%palette.length]
    const dx=Math.round((Math.random()-.5)*30)
    batch.push({id,kind,dx,delay:i*72})
   }
   setPops(prev=>[...prev.slice(-6),...batch])
   const tid=setTimeout(()=>{
    popTimersRef.current.delete(tid)
    const ids=new Set(batch.map(x=>x.id))
    setPops(prev=>prev.filter(x=>!ids.has(x.id)))
   },1150)
   popTimersRef.current.add(tid)
  },[])

  const trigger=React.useCallback((forced,withPops=true)=>{
   if(document.hidden||state==='sleep')return
   const now=Date.now()
   if(playbackRef.current){
    if(forced||now-lastTriggerAtRef.current<140)return
    playbackRef.current.cancel()
    playbackRef.current=null
   }
   const art=btnRef.current?.querySelector('.tide-whale-art')
   if(!art)return
   lastTriggerAtRef.current=now
   const combo=forced?1:(now-comboRef.current.at<1800?comboRef.current.count+1:1)
   if(!forced)comboRef.current={count:combo,at:now}
   const next=forced||(combo>=5&&combo%5===0?(lastReactionRef.current==='flip'?'spout':'flip'):pickPetReaction(Math.random,lastReactionRef.current))
   lastReactionRef.current=next
   const play=playPetReaction(art,next,!moving,p.speed)
   playbackRef.current=play
   setReaction(next)
   if(withPops&&moving)spawnPops(next,combo)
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
   let x=0,dir=-1,pause=34,cardW=0
   const card=btnRef.current?.closest('[data-composer-card]')||null
   const syncCardW=()=>{cardW=card?card.getBoundingClientRect().width:0}
   syncCardW()
   const ro=card&&typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
    const w=entries[0]?.contentRect?.width
    if(typeof w==='number'&&w>0)cardW=w
    else syncCardW()
   }):null
   if(card)ro?.observe(card)
   const timer=setInterval(()=>{
    if(document.hidden||hoverRef.current||playbackRef.current)return
    if(pause>0){pause--;return}
    if(cardW<=0)syncCardW()
    const maxTravel=Math.max(0,Math.min(520,Math.round(cardW-p.size-56)))
    if(maxTravel<40){if(x!==0){x=0;setSwim({x:0,dir:-1})};return}
    const step=Math.max(1,Math.round(1.6*p.speed))
    x+=dir*step
    if(x<=-maxTravel){x=-maxTravel;dir=1;pause=Math.round(28+Math.random()*36)}
    else if(x>=0){x=0;dir=-1;pause=Math.round(40+Math.random()*48)}
    else if(Math.random()<.008){pause=Math.round(18+Math.random()*26)}
    setSwim({x,dir})
   },55)
   return ()=>{clearInterval(timer);ro?.disconnect()}
  },[hero,p.patrol,p.size,p.speed,moving,state])

  React.useEffect(()=>{
   if(state==='done'&&moving)trigger('hop',true)
  },[state,moving,trigger])

  React.useEffect(()=>()=>{
   playbackRef.current?.cancel()
   playbackRef.current=null
   for(const tid of popTimersRef.current)clearTimeout(tid)
   popTimersRef.current.clear()
  },[])

  const whaleHtml=React.useMemo(()=>whale(state==='sleep'?4:0,state,false,p.hat),[state,p.hat])
  const accHtml=React.useMemo(()=>state==='idle'?'':accessory(state,frame),[state,frame])
  const en=p.lang==='en'
  const moodDict=en?MOOD_TAGS.en:MOOD_TAGS.zh
  const moodTag=!hero&&p.whaleBadge&&moodDict[state]?moodDict[state]:''
  const cls='tide-pet '+(hero?'tide-brand-whale':'tide-small')+(moving?' tide-move':'')
  const stylePos=!hero&&swim.x!==0?{transform:`translateX(${swim.x}px)`}:undefined
  return h('button',{
   ref:btnRef,
   type:'button',
   className:cls,
   style:stylePos,
   'aria-label':en?'Interact with the pixel whale':'与像素小鲸鱼互动',
   title:hero
    ?(en?'Click me · 8 pixel tricks':'点我互动 · 8 种像素动作')
    :(en?'Click me · Spout / Flip / Dive / Nuzzle / Sing':'点我互动 · 喷水 / 翻滚 / 破浪 / 撒娇 / 鲸歌'),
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

 const noopSlotHook=()=>''
 function Stream({useSession,useChat,useSessionStatus,sessionId}){
  const phase=(useSession||noopSlotHook)(s=>s?phaseOf(s):'idle')||'idle'
  const pending=Boolean((useSessionStatus||noopSlotHook)(s=>s?.get?.(sessionId)?.pendingInteraction))
  const activity=(useChat||noopSlotHook)(s=>classifyCalls(s?.legacy?.runningCalls||s?.runningCalls))||''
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
  if(!props.useSession&&!props.useChat&&!props.useSessionStatus)return h(Pet)
  const hookKey=`${props.sessionId||''}:${props.useSession?1:0}:${props.useChat?1:0}:${props.useSessionStatus?1:0}`
  return h(Stream,{...props,key:hookKey})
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
  const heroMode=hero?p.heroBg:'sky'
  const show=hero
   ?(heroMode==='native-whale'?false:(p.sky&&(p.theme!=='dawn'||p.skyLight)))
   :(p.skyChat&&(p.theme!=='dawn'||p.skyLight)&&p.sky)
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
   const isRipples=heroMode==='ripples'
   const withBinaryMist=hero?heroMode==='starwhale':p.heroBg==='starwhale'
   const FRAME_MS=hero?1000/60:1000/30
   let width=0,height=0,ratio=1,scene=null,rippleScene=null,raf=0,last=0,nextPaintAt=0,elapsed=0,busy=false,busyTimer=0,onscreen=true,nextAuto=Math.min(2.6,baseFreq*0.3)
   const shots=[],bursts=[]
   const rebuild=()=>{
    const rect=host.getBoundingClientRect()
    ratio=Math.min(window.devicePixelRatio||1,2)
    width=Math.max(1,Math.round(rect.width))
    height=Math.max(1,Math.round(rect.height))
    const cw=Math.round(width*ratio),ch=Math.round(height*ratio)
    if(canvas.width!==cw)canvas.width=cw
    if(canvas.height!==ch)canvas.height=ch
    if(isRipples){
     scene=null
     rippleScene=createRippleScene(width,height,p.theme)
     return
    }
    rippleScene=null
    scene=createSkyScene(width,height,p.theme,{
     hero,
     richChat:!hero&&p.sky,
     lang:p.lang,
     binaryMist:withBinaryMist,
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
    if(!width||!height)return
    ctx2d.setTransform(ratio,0,0,ratio,0,0)
    ctx2d.clearRect(0,0,width,height)
    if(isRipples){
     rippleScene?.draw(ctx2d,still?0:elapsed*p.speed,still,1)
     return
    }
    if(!scene)return
    scene.draw(ctx2d,still?0:elapsed*p.speed,dt,still?[]:shots,still?[]:bursts,readScroll(),still,liveAgentMood)
   }
   const tick=now=>{
    raf=0
    if(document.hidden||!onscreen||busy){last=0;nextPaintAt=0;return}
    let dt=0
    if(last){
     dt=Math.min(.05,Math.max(0,(now-last)/1000))
     elapsed+=dt
    }
    last=now
    if(nextPaintAt===0||now>=nextPaintAt){
     nextPaintAt=nextPaintAt===0||now-nextPaintAt>FRAME_MS*2?now+FRAME_MS:nextPaintAt+FRAME_MS
     if(!isRipples&&baseFreq>0&&elapsed>=nextAuto){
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
    if(!raf&&!busy&&!document.hidden&&onscreen){last=0;nextPaintAt=0;raf=requestAnimationFrame(tick)}
   }
   const onResize=()=>{rebuild();paint(0)}
   const ro=new ResizeObserver(onResize)
   ro.observe(host)
   const onPointerMove=e=>{
    if(!withBinaryMist||still||document.hidden||!scene||!width||!height)return
    if(e.target?.closest?.('[data-model-menu]'))return
    const rect=canvas.getBoundingClientRect()
    const skyH=scene.horizonY||height
    scene.setPointer?.({
     x:Math.max(0,Math.min(1,(e.clientX-rect.left)/Math.max(1,width))),
     y:Math.max(0,Math.min(1,(e.clientY-rect.top)/Math.max(1,skyH)))
    })
   }
   const onPointerLeave=()=>{if(withBinaryMist)scene?.setPointer?.(null)}
   const onClick=e=>{
    if(still||document.hidden||e.defaultPrevented||e.button!==0)return
    const t=e.target
    if(!t||!host.contains(t)||typeof t.closest!=='function')return
    if(t.hasAttribute?.('data-tide-whale-trigger'))return
    if(t.closest('a,button,input,textarea,select,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="tab"],[role="menu"],[role="dialog"],[data-composer-card],.tide-hero-stack,.tide-pet'))return
    const rect=canvas.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return
    const cx=e.clientX-rect.left,cy=e.clientY-rect.top
    const tNow=elapsed*p.speed
    if(isRipples){
     rippleScene?.addImpulse(cx/Math.max(1,width),cy/Math.max(1,height),tNow)
     start()
     return
    }
    const s=spawnShootingStar(width,scene?scene.horizonY:height,cx,Math.min(cy,(scene?scene.horizonY:height)-12))
    s.born=tNow
    shots.push(s)
    bursts.push({x:cx,y:cy,born:tNow})
    scene?.pulseNear(cx,cy)
    if(withBinaryMist)scene?.addBinarySplash?.(cx,cy,tNow)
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
    if(document.hidden||isRipples)return
    const action=e?.detail?.action
    if(!['next','prev','reset'].includes(action))return
    const res=tour(action,elapsed*p.speed)
    if(res){paint(0);start()}
   }
   const onStarPulse=e=>{
    if(isRipples||!scene||!width||!height)return
    const cid=e?.detail?.id||dailyCon?.id
    if(cid)scene.pulseConstellation(cid)
    else scene.pulseNear(Math.round(width*.73),Math.round((scene.horizonY||height)*.47))
    paint(0)
    start()
   }
   // Yield decorative sky frames while actively typing in an editable field, halting rAF cleanly until typing pauses.
   const onKeyDown=e=>{
    if(still||e.ctrlKey||e.metaKey||['Shift','Control','Alt','Meta'].includes(e.key))return
    const t=e.target
    const editable=Boolean(t&&(t.isContentEditable||t.tagName==='INPUT'||t.tagName==='TEXTAREA'))
    if(!editable)return
    busy=true
    if(raf){cancelAnimationFrame(raf);raf=0;last=0;nextPaintAt=0}
    clearTimeout(busyTimer)
    busyTimer=setTimeout(()=>{busy=false;start()},180)
   }
   const onBlur=()=>{clearTimeout(busyTimer);if(busy){busy=false;start()}}
   const onVis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;nextPaintAt=0}else start()}
   const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    onscreen=entries.some(entry=>entry.isIntersecting)
    if(onscreen)start()
    else{cancelAnimationFrame(raf);raf=0;last=0;nextPaintAt=0}
   },{threshold:0.01}):null
   rebuild()
   start()
   io?.observe(canvas)
   host.addEventListener('click',onClick,{passive:true})
   if(withBinaryMist){
    host.addEventListener('pointermove',onPointerMove,{passive:true})
    host.addEventListener('pointerleave',onPointerLeave,{passive:true})
   }
   window.addEventListener('tide-star-pulse',onStarPulse)
   window.addEventListener('tide-tour',onTour)
   document.addEventListener('keydown',onKeyDown,{capture:true,passive:true})
   window.addEventListener('blur',onBlur)
   document.addEventListener('visibilitychange',onVis)
   return ()=>{
    cancelAnimationFrame(raf)
    clearTimeout(busyTimer)
    io?.disconnect()
    ro.disconnect()
    host.removeEventListener('click',onClick)
    if(withBinaryMist){
     host.removeEventListener('pointermove',onPointerMove)
     host.removeEventListener('pointerleave',onPointerLeave)
    }
    window.removeEventListener('tide-star-pulse',onStarPulse)
    window.removeEventListener('tide-tour',onTour)
    document.removeEventListener('keydown',onKeyDown,{capture:true})
    window.removeEventListener('blur',onBlur)
    document.removeEventListener('visibilitychange',onVis)
   }
  },[show,hero,heroMode,p.heroBg,p.sky,p.skyChat,p.theme,p.lang,p.starLabels,p.ocean,p.constellations,p.bodies,p.density,p.chatSkyLevel,p.frequency,p.speed,still,readingKey])
  if(!show)return null
  return h('canvas',{ref:canvasRef,className:'tide-space-canvas'+(hero?'':' tide-space-quiet'),'aria-hidden':true})
 }

 // Activity Overview & 26-week (182-day) contribution heatmap; every metric respects the range tab.
 function ActivityCard({useSessions}){
  const p=usePrefs()
  const en=p.lang==='en'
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
  const fmtMonth=m=>en?(MONTH_EN[m-1]||String(m)):`${m}月`
  const months=cols.map((col,ci)=>{
   const startM=monthOf(col[0].date),endM=monthOf(col[6].date)
   if(ci===0)return fmtMonth(startM)
   const prevEndM=monthOf(cols[ci-1][6].date)
   if(startM!==prevEndM)return fmtMonth(startM)
   if(endM!==startM)return fmtMonth(endM)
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
  const metrics=en?[
   ['Sessions',String(data.sessions)],
   ['Active',String(data.activeDays)],
   ['Streak',`${data.streak}d`,'Consecutive active days up to today'],
   ['Peak',data.peakHour,data.peakHourCount?`${data.peakHourCount} sessions in selected range`:'No sessions in selected range'],
   ['Today',String(data.today),'Today count stays fixed across ranges'],
   ['Top',data.topWorkspace]
  ]:[
   ['会话',String(data.sessions)],
   ['活跃天',String(data.activeDays)],
   ['连续',data.streak?`${data.streak}天`:'0天','截至今日的连续活跃天数'],
   ['高峰',data.peakHour,data.peakHourCount?`所选范围共 ${data.peakHourCount} 次会话`:'所选范围暂无会话'],
   ['今日',String(data.today),'今日数据不随时间范围切换'],
   ['常用',data.topWorkspace]
  ]
  const milestone=voyageMilestone(data.totalSessions,p.lang)
  const ranges=en?[['all','All'],['30d','30d'],['7d','7d']]:[['all','全部'],['30d','30天'],['7d','7天']]
  const footText=shown
   ?(en?`${shown.date} · ${shown.count} ${shown.count===1?'session':'sessions'} · last activity`:`${shown.date} · ${shown.count} 次会话 · 按最后活动日`)
   :(en?'Last 26 weeks':'近 26 周会话')
  return h('section',{className:'tide-stats','aria-label':en?'Session Activity Overview':'会话活动概览'},
   h('div',{className:'tide-stats-head'},
    h('span',{className:'tide-stats-title'},en?'Activity':'活动概览'),
    h('div',{className:'tide-stats-seg',role:'tablist','aria-label':en?'Activity range':'统计时间范围'},
     ranges.map(([id,label])=>
      h('button',{key:id,type:'button',role:'tab','aria-selected':range===id,className:'tide-stats-btn',onClick:()=>setRange(id)},label)
     )
    )
   ),
   h('div',{className:'tide-stats-grid'},
    metrics.map(([label,val,title])=>
     h('div',{key:label,className:'tide-stat-tile',title:title||val},
      h('span',{className:'tide-metric-k'},label),
      h('span',{className:'tide-metric-v'},val)
     )
    )
   ),
   h('div',{className:'tide-heat-months','aria-hidden':true},
    months.map((label,ci)=>h('span',{key:ci,className:'tide-heat-month'},label))
   ),
   h('div',{
    className:'tide-heat',role:'group',tabIndex:0,
    'aria-label':en
     ?'26-week session activity heatmap by last active day. Use arrow keys to browse, Home and End to jump.'
     :'近 26 周会话活跃热力图，按最后活动日统计。使用方向键逐日浏览，Home 和 End 跳到首尾。',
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
    h('span',{className:'tide-stats-tip','aria-live':'polite'},footText),
    h('span',{className:'tide-heat-legend','aria-hidden':true},
     h('span',null,en?'Less':'少'),
     [0,1,2,3,4].map(level=>h('i',{key:level,'data-level':String(level)})),
     h('span',null,en?'More':'多')
    )
   ),
   milestone?h('div',{className:'tide-stats-milestone',title:milestone.hint},milestone.text):null
  )
 }

 // Borderless Celestial Inscription Plaque in welcome whitespace below the 26-week heatmap.
 // Syncs live with TourControls when browsing the 88-constellation catalog so canvas & copy always match.
 function InscriptionPlaque({reading,tour}){
  const p=usePrefs()
  const en=p.lang==='en'
  const [open,setOpen]=React.useState(false)
  if(!p.inscription||!reading?.constellation)return null
  const tourCon=tour?.id?CONSTELLATION_BY_ID[tour.id]:null
  const isTouring=Boolean(tourCon&&tour?.index>0)
  const natalSignId=reading?.factors?.natal?.sign?.id||null
  const con=isTouring?tourCon:reading.constellation
  const tier=isTouring?(natalSignId&&con.id===natalSignId?3:(con.zodiac?2:1)):reading.tier
  const tierLabel=en?(tier===3?'Natal':tier===2?'Zodiac':'Sky'):(tier===3?'本命':tier===2?'黄道':'星野')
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
  const rows=en?[
   makeRow('natal','Natal Sun',ASTRO_WEIGHTS.natal,natal?`${natal.sign.en} · Natal solar longitude ~${natal.lon}°`:'Birth date not set; excluded while the other four factors normalize'),
   makeRow('seasonal','Seasonal Zodiac',ASTRO_WEIGHTS.seasonal,sun?`Sun in ${sun.sign.en} ${sun.signDegree}° · Midnight meridian ~${sun.midnightLon}°`:'—'),
   makeRow('lunar','Lunar Tide',ASTRO_WEIGHTS.lunar,lunar?`${lunar.subPhase} · Age ~${lunar.age}d · Est. Moon in ${lunar.moonSign.en}`:'—'),
   makeRow('ruler','Day Ruler',ASTRO_WEIGHTS.ruler,ruler?`${ruler.en}'s day · Domicile ${ruler.domiciles.map(id=>CONSTELLATION_BY_ID[id]?.en||id).join(' / ')}`:'—'),
   makeRow('elementAspect','Element & Aspect',ASTRO_WEIGHTS.elementAspect,el.constellationElement?`${el.constellationElement.en} · Dominant ${el.dominant?.en||''}${aspect?` · ${aspect.en}`:' · No tight major aspect'}`:'—')
  ]:[
   makeRow('natal','本命太阳',ASTRO_WEIGHTS.natal,natal?`${natal.sign.zh} ${natal.sign.en} · 本命太阳黄经约 ${natal.lon}°`:'未设置出生月日，本项不计入，其余四项已归一'),
   makeRow('seasonal','当季黄道',ASTRO_WEIGHTS.seasonal,sun?`太阳行至${sun.sign.zh} ${sun.signDegree}° · 子夜中天约 ${sun.midnightLon}°`:'—'),
   makeRow('lunar','月相潮汐',ASTRO_WEIGHTS.lunar,lunar?`${lunar.phaseZh} · ${lunar.subPhaseZh} · 月龄约 ${lunar.age} 天 · 估算月宫${lunar.moonSign.zh}`:'—'),
   makeRow('ruler','星期守护',ASTRO_WEIGHTS.ruler,ruler?`${ruler.zh}守护日 · 本垣 ${ruler.domiciles.map(id=>CONSTELLATION_BY_ID[id]?.zh||id).join(' / ')}`:'—'),
   makeRow('elementAspect','元素相位',ASTRO_WEIGHTS.elementAspect,el.constellationElement?`属${el.constellationElement.zh} · 主导${el.dominant?.zh||''}${aspect?` · 主相位${aspect.zh}`:' · 无紧密主相位'}`:'—')
  ]
  const elMeta=ELEMENT_META[con.element]
  const metaSummary=isTouring
   ?(en?`Tour preview · ${elMeta?elMeta.en+' · ':''}${con.zodiac?'Zodiac':'IAU Constellation'}`:`巡游预览 · ${elMeta?elMeta.zh+' · ':''}${con.zodiac?'黄道十二星座':'现代 IAU 星座'}`)
   :(en?(reading.reasonSummaryEn||reading.reasonSummary):reading.reasonSummary)
  const noteText=en?(reading.connectionNoteEn||reading.connectionNote):reading.connectionNote
  return h('section',{
   className:'tide-inscription',
   'data-lang':p.lang,
   'data-tier':String(tier),
   'data-open':!isTouring&&open?'true':undefined,
   'data-touring':isTouring?'true':undefined,
   'aria-label':isTouring?(en?'Tour Constellation Inscription':'巡游星座铭文'):(en?'Daily Celestial Inscription':'今日星象铭文')
  },
   h('div',{
    className:'tide-insc-trigger',role:'button',tabIndex:0,
    'aria-expanded':!isTouring&&open,
    'aria-label':en
     ?(isTouring?`${con.en} tour inscription, click to pulse sky`:`${con.en} daily inscription, click to ${open?'collapse':'expand'} 5-factor breakdown`)
     :(isTouring?`${con.zh}巡游铭文，点击呼应天幕星群`:`${con.zh}今日星象铭文，${open?'收起':'展开'}五因子解读并呼应天幕星群`),
    title:en
     ?(isTouring?`${con.en} · Click to pulse sky`:`${con.en} · Click to ${open?'hide':'show'} breakdown`)
     :(isTouring?`${con.zh} · ${con.en} · 点击呼应天幕星群`:`${con.zh} · ${con.en} · 点击${open?'收起':'展开'}解读并呼应天幕星群`),
    onClick:toggle,
    onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}
   },
    h('div',{className:'tide-insc-head'},
     h('span',{className:'tide-insc-glyph','aria-hidden':true,dangerouslySetInnerHTML:{__html:glyph}}),
     h('span',{className:'tide-insc-zh-name'},en?con.en:con.zh),
     h('span',{className:'tide-insc-latin'},en?con.id.toUpperCase():con.en.toUpperCase()),
     h('span',{className:'tide-insc-tier','data-tier':String(tier)},tierLabel)
    ),
    !en?h('p',{className:'tide-insc-zh'},insc.zh):null,
    h('p',{className:'tide-insc-en'},insc.en),
    h('div',{className:'tide-insc-meta'},
     h('span',null,metaSummary),
     h('span',{className:'tide-insc-coord'},formatRaDec(con)),
     !isTouring?h('span',{className:'tide-insc-toggle','aria-hidden':true},en?(open?'Hide':'5 Factors'):(open?'收起解读':'解读五因子')):null
    )
   ),
   !isTouring&&open?h('div',{className:'tide-insc-details'},
    noteText?h('div',{className:'tide-insc-link'},noteText):null,
    h('div',{className:'tide-factors-head'},
     h('span',null,en?'5-Factor Daily Selection Score':'五因子 · 每日选星评分'),
     h('strong',null,`${Number(reading.score).toFixed(1)} / 100`)
    ),
    rows.map(r=>h('div',{key:r.key,className:'tide-factor','data-key':r.key},
     h('div',{className:'tide-factor-top'},
      h('span',{className:'tide-factor-k'},r.label),
      h('span',{className:'tide-factor-v'},r.max>0?`${r.value.toFixed(1)} / ${Number(r.max.toFixed(1))}`:(en?'Excluded':'未计入'))
     ),
     h('div',{className:'tide-factor-bar','aria-hidden':true},h('span',{style:{width:`${r.pct}%`}})),
     h('div',{className:'tide-factor-note'},r.detail)
    )),
    h('p',{className:'tide-insc-note'},en
     ?'Scores only pick today\'s featured constellation as an aesthetic theme ritual—not an astronomical measurement or fortune forecast. Lunar phase is estimated from the mean synodic cycle; your birth date stays local in this browser.'
     :'评分只用于每日星海选星，是审美化的主题玩法，不是天文测量或运势预测。月相与月宫按平均朔望周期估算；出生月日仅保存在本机浏览器。')
   ):null
  )
 }

 // Discoverable, keyboard-friendly star tour synced with the hero sky canvas.
 function TourControls({reading,tour}){
  const p=usePrefs()
  const en=p.lang==='en'
  const enabled=p.sky&&p.constellations&&p.heroBg!=='native-whale'&&p.heroBg!=='ripples'&&(p.theme!=='dawn'||p.skyLight)
  if(!enabled||!reading?.constellation)return null
  const send=action=>{try{window.dispatchEvent(new CustomEvent('tide-tour',{detail:{action}}))}catch{}}
  const con=tour||reading.constellation
  const tourTitle=en?(tour?'Touring':'Star Tour'):(tour?'星海巡游':'巡游星海')
  return h('div',{className:'tide-tour','data-touring':tour?'true':'false'},
   h('button',{type:'button',className:'tide-tour-btn',onClick:()=>send('prev'),'aria-label':en?'Previous constellation':'巡游上一座星座',title:en?'Previous constellation':'上一座星座'},'‹'),
   h('div',{className:'tide-tour-now',role:'status','aria-live':'polite'},
    h('span',{className:'tide-tour-k'},tourTitle),
    tour?h('span',{className:'tide-tour-name'},en?con.en:con.zh):null,
    tour&&!en?h('span',{className:'tide-tour-en'},con.en.toUpperCase()):null,
    tour?h('span',{className:'tide-tour-count'},`${tour.index} / ${getConstellations88().length}`):null
   ),
   h('button',{type:'button',className:'tide-tour-btn',onClick:()=>send('next'),'aria-label':en?'Next constellation':'巡游下一座星座',title:en?'Next constellation':'下一座星座'},'›'),
   tour?h('button',{type:'button',className:'tide-tour-reset',onClick:()=>send('reset')},en?'Today':'回到今日'):null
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
  const showTour=hero&&p.sky&&p.constellations&&p.heroBg!=='native-whale'&&p.heroBg!=='ripples'&&(p.theme!=='dawn'||p.skyLight)
  const showHeroStack=hero&&(p.stats||p.inscription||showTour)
  return h(React.Fragment,null,
   h(SpaceSky,{hero,reading}),
   showHeroStack?h('div',{className:'tide-hero-stack'},
    h(ActivityCard,{useSessions}),
    h(InscriptionPlaque,{reading,tour}),
    showTour?h(TourControls,{reading,tour}):null
   ):null,
   children
  )
 }

 function HeroBrand(){
  return h('span',{className:'tide-hero'},h(Pet,{hero:true}))
 }

 function Settings(){
  const p=usePrefs()
  const en=p.lang==='en'
  const themeNames=THEME_NAMES[en?'en':'zh']
  const heroBgLabels=HERO_BG_LABELS[en?'en':'zh']
  const cnFontLabels=CN_FONT_LABELS[en?'en':'zh']
  const hatLabels=en?ACCESSORY_LABELS_EN:ACCESSORY_LABELS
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
    choices[k].map(v=>h('option',{key:v,value:v},k==='cnFont'?cnFontLabels[v]:k==='heroBg'?heroBgLabels[v]:(v+unit)))):
    k==='density'||k==='chatSkyLevel'?h('span',{className:'tide-slider'},h('input',{type:'range',min:k==='chatSkyLevel'?20:5,max:100,value:p[k],'aria-label':label,onChange:e=>update(k,Number(e.target.value))}),p[k]+'%'):
    h('button',{type:'button',role:'switch','aria-label':label,'aria-checked':p[k],onClick:()=>update(k,!p[k])})
   return h('div',{className:'tide-row'},label,control)
  }

  function tile(which,label){
   const selected=p.theme===which
   return h('button',{type:'button',className:'tide-tile '+which,'aria-pressed':selected,onClick:()=>update('theme',which)},
    h('span',{className:'tide-mini','aria-hidden':true,dangerouslySetInnerHTML:{__html:miniScene(which)+whale(0,'idle',true,p.hat)}}),
    h('span',null,h('span',null,label),selected?h('span',{className:'tide-tile-check','aria-hidden':true},'✓'):null))
  }

  const onMonthChange=val=>{
   const m=val?Number(val):null
   if(!m){updateNatal({month:null,day:null});return}
   const md=getNatalMaxDays(m)
   updateNatal({month:m,day:Math.min(n.day||1,md)})
  }

  const rulerMatch=natalInfo?DAY_RULERS.find(r=>r.id===natalInfo.sign.ruler):null

  return h('div',{className:'tide-config'},
   h('div',{className:'tide-config-head'},
    h('h2',null,en?'Pixel Tides':'像素皮肤'),
    h('div',{className:'tide-head-actions'},
     h('div',{className:'tide-lang-seg',role:'group','aria-label':en?'Language':'界面语言'},
      h('button',{type:'button',className:'tide-lang-btn','aria-pressed':!en,onClick:()=>update('lang','zh')},'中文'),
      h('button',{type:'button',className:'tide-lang-btn','aria-pressed':en,onClick:()=>update('lang','en')},'EN')
     ),
     h('button',{
      type:'button',className:'tide-reset-btn','data-confirm':confirmReset?'true':undefined,
      onClick:()=>{
       if(confirmReset){resetPrefs();setConfirmReset(false)}
       else setConfirmReset(true)
      }
     },confirmReset?(en?'Confirm reset':'再点一次确认'):(en?'Reset defaults':'恢复默认设置'))
    )
   ),
   h('div',{className:'tide-duo'},
    tile('midnight',themeNames.midnight),
    tile('dawn',themeNames.dawn)
   ),
   h('h3',null,en?'Celestial Ephemeris & Inscriptions':'西方星象与铭文',
    h('small',null,en?'Natal Sun · Seasonal Zodiac · Lunar Phase · Day Ruler · Aspect':'本命太阳 · 当季黄道 · 当日月相 · 星期守护星 · 元素相位')),
   row(en?'Home constellation inscription':'首页星座铭文','inscription'),
   !en?row('中文铭文字体','cnFont'):null,
   h('div',{className:'tide-row'},en?'Personalize daily star by birth date':'按出生日期推算每日星座',
    h('button',{
     type:'button',role:'switch','aria-label':en?'Personalize daily star by birth date':'按出生日期推算每日星座',
     'aria-checked':n.enabled,
     onClick:()=>updateNatal({enabled:!n.enabled})
    })
   ),
   h('div',{className:'tide-natal-box'},
    h('div',{className:'tide-row'},en?'Birth month & day':'出生月日',
     h('div',{className:'tide-date-group'},
      h('select',{
       'aria-label':en?'Birth month':'出生月份',value:n.month?String(n.month):'',
       onChange:e=>onMonthChange(e.target.value)
      },
       h('option',{value:''},en?'Unset':'未设置'),
       Array.from({length:12},(_,i)=>i+1).map(m=>h('option',{key:m,value:String(m)},en?MONTH_EN[m-1]:`${m} 月`))
      ),
      n.month?h('select',{
       'aria-label':en?'Birth day':'出生日期',value:String(Math.min(n.day||1,maxDays)),
       onChange:e=>updateNatal({day:Number(e.target.value)})
      },
       Array.from({length:maxDays},(_,i)=>i+1).map(d=>h('option',{key:d,value:String(d)},en?String(d):`${d} 日`))
      ):null
     )
    ),
    natalInfo?h('div',{className:'tide-natal-summary'},
     h('div',{className:'tide-natal-main'},
      h('span',{className:'tide-insc-glyph','aria-hidden':true,dangerouslySetInnerHTML:{__html:constellationGlyphSVG(natalInfo.sign.id,natalInfo.sign.element)}}),
      h('span',{className:'tide-natal-name'},en?natalInfo.sign.en:natalInfo.sign.zh),
      h('span',{className:'tide-natal-latin'},en?natalInfo.sign.id.toUpperCase():natalInfo.sign.en.toUpperCase()),
      h('span',{className:'tide-natal-tag'},en
       ?`${ELEMENT_META[natalInfo.sign.element].en} · Ruled by ${rulerMatch?.en||natalInfo.sign.ruler}`
       :`${ELEMENT_META[natalInfo.sign.element].zh} · ${rulerMatch?.zh||natalInfo.sign.ruler}守护`),
      h('button',{
       type:'button',className:'tide-clear-btn',
       onClick:()=>updateNatal(null)
      },en?'Clear':'清除')
     ),
     h('div',{className:'tide-natal-sub'},
      n.enabled
       ?(en
        ?'Daily star selection weighs your Natal Sun alongside seasonal zodiac, lunar phase, day ruler and aspects; peak resonance elevates to Tier 3.'
        :'每日选星会参考你的本命太阳星座与当日黄道、月相、守护星及相位，本命共振峰值日以 Tier 3 最高层级呈现。')
       :(en
        ?'Birth-date personalization is paused; daily selection currently follows seasonal zodiac, lunar phase and weekday ruler.'
        :'已暂停出生月日个性化，当前仅参考当季黄道、月相与守护星逐日选星。')
     )
    ):h('div',{className:'tide-natal-hint'},en
     ?'Set your birth month and day to weave your Sun sign into daily constellation selection. Stored only in this local browser and clearable anytime.'
     :'设置出生月日后，每天选星会参考你的太阳星座与当日估算星象（一个朔望月内不重复）。出生月日只保存在本机浏览器，可随时清除。')
   ),
   h('h3',null,en?'Pixel Whale':'像素鲸鱼',h('small',null,en?'Click for 8 interactive pixel tricks':'点击可触发 8 种像素互动动作')),
   h('div',{className:'tide-hats'},
    ACCESSORIES.map(hat=>
     h('button',{
      key:hat,type:'button',className:'tide-hat-btn','aria-pressed':p.hat===hat,
      onClick:()=>update('hat',hat)
     },
      h('span',{className:'tide-hat-preview','aria-hidden':true,dangerouslySetInnerHTML:{__html:whale(0,'idle',true,hat)}}),
      h('span',null,hatLabels[hat])
     )
    )
   ),
   row(en?'Animated whale':'动态鲸鱼','motion'),
   row(en?'Free swim along composer':'输入框自由游动','patrol'),
   row(en?'Live status badge':'工作状态微标','whaleBadge'),
   row(en?'Whale size':'鲸鱼尺寸','size',' px'),
   h('h3',null,en?'Starfield & Water Ripples':'动态星场与水波',
    h('small',null,en?'Layers native sci-fi whale & starfield by default · Click for meteors · Tour all 88 constellations':'默认叠加宿主黑白科幻大鲸鱼与星海 · 单击发流星 · 用巡游按钮切换 88 星座')),
   row(en?'Home background mode':'主页背景模式','heroBg'),
   p.heroBg==='native-whale'?h(React.Fragment,null,
    h('div',{className:'tide-hint'},en
     ?'Shows only the native monochrome sci-fi ASCII whale on Home; chat starfield can still be toggled independently.'
     :'仅展示宿主黑白科幻动态字符大鲸鱼；对话页星空仍可单独开关。'),
    row(en?'Chat starfield':'对话页星空','skyChat'),
    p.skyChat?row(en?'Chat starfield brightness':'对话页星空亮度','chatSkyLevel'):null
   ):p.heroBg==='ripples'?h(React.Fragment,null,
    row(en?'Sky decoration':'星空装饰','sky'),
    p.sky&&p.theme==='dawn'?row(en?'Show starfield in Alabaster Dawn':'素昼晴汐显示星场','skyLight'):null,
    h('div',{className:'tide-hint'},en
     ?'Click empty space on Home to send ASCII star ripples; active chats keep the quiet starfield.'
     :'单击首页空白处可激起字符星波纹；对话页继续沿用星海背景。'),
    row(en?'Chat starfield':'对话页星空','skyChat'),
    p.skyChat?row(en?'Chat starfield brightness':'对话页星空亮度','chatSkyLevel'):null
   ):h(React.Fragment,null,
    row(en?'Sky decoration':'星空装饰','sky'),
    p.sky?h(React.Fragment,null,
     row(en?'Constellation labels':'星座星名标注','starLabels'),
     row(en?'Constellation lines':'星空星座连线','constellations'),
     row(en?'Pixel ocean reflection':'像素水波倒影','ocean'),
     row(en?'Celestial sun & moon':'天体星月','bodies'),
     p.theme==='dawn'?row(en?'Show starfield in Alabaster Dawn':'素昼晴汐显示星场','skyLight'):null,
     row(en?'Chat starfield':'对话页星空','skyChat'),
     p.skyChat?row(en?'Chat starfield brightness':'对话页星空亮度','chatSkyLevel'):null,
     row(en?'Starfield density':'星空密度','density'),
     row(en?'Meteor interval':'流星间隔','frequency',en?' s':' 秒')
    ):h('div',{className:'tide-hint'},en
     ?'When off, only today\'s featured star and whale remain—no background starfield, ocean or celestial bodies are drawn.'
     :'星空装饰关闭时，仅保留今日主星与鲸鱼，不再绘制背景星场、水波或天体。')
   ),
   h('h3',null,en?'Interface & Performance':'界面与性能'),
   row(en?'Pixel font':'像素字体','font'),
   row(en?'Font size':'字体大小','fs',' px'),
   row(en?'Home activity overview':'首页活动概览','stats'),
   row(en?'Animation speed':'动画速度','speed',' ×'),
   row(en?'Reduce motion':'减少动画','reduce'),
   row(en?'Low-power mode':'低性能模式','eco')
  )
 }

 runWhen(['slots'],scope=>{
  if(!scope.slots?.inject||!scope.slots?.register)return
  const mount=(name,component,options={})=>{
   try{scope.slots.inject(name,()=>scope.slots.register({name,id:'dsh-pixel-tides',...options},component))}catch{}
  }
  mount('settings.section',Settings,{order:30,label:()=>prefs.lang==='en'?'Pixel Tides':'像素皮肤'})
  mount('settings.section.icon',()=>h('span',{className:'tide-brush',dangerouslySetInnerHTML:{__html:icon('paint',16)}}))
  mount('conversation.hero.brand.mark',HeroBrand)
  mount('conversation.input.overlay',WhaleSlot)
  mount('conversation.hero.frame',Frame)
  // Keep DSH's own official PixelWhale (id:'pixel-whale') seamlessly mounted in active working chats too
  // via priority shadowing, passing hero:true whenever starwhale/native-whale + skyChat is active,
  // and gently pulsing it on enter, periodically, and when AI starts working (without spawning fake meteors).
  if(typeof scope.slots.entries==='function'){
   let NativeWhaleProxy
   const findOrig=()=>scope.slots.entries('conversation.hero.frame')
    .find(e=>e?.options?.id==='pixel-whale'&&e.component&&e.component!==NativeWhaleProxy)?.component||null
   const subSlot=cb=>typeof scope.slots.subscribe==='function'?scope.slots.subscribe('conversation.hero.frame',cb):()=>{}
   NativeWhaleProxy=function NativeWhaleProxy(props){
    const p=usePrefs()
    const triggerRef=React.useRef(null)
    const Orig=React.useSyncExternalStore?React.useSyncExternalStore(subSlot,findOrig,findOrig):findOrig()
    const wantNative=p.heroBg==='starwhale'||p.heroBg==='native-whale'
    const wantInChat=!props.hero&&wantNative&&p.skyChat&&(p.theme!=='dawn'||p.skyLight)
    const activeHero=Boolean(props.hero||wantInChat)
    const still=p.reduce||p.eco||media.matches

    React.useEffect(()=>{
     if(!Orig||!activeHero||!wantNative||still)return
     const pulse=()=>{
      const el=triggerRef.current
      if(!el||!el.isConnected||document.hidden)return
      if(document.querySelector('[role="menu"],[role="dialog"],[role="listbox"],[data-model-menu],[data-shortcut-modal]'))return
      const sel=window.getSelection?.()
      if(sel&&!sel.isCollapsed)return
      try{el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,button:0}))}catch{}
     }
     const initTimer=setTimeout(pulse,props.hero?900:1050)
     const beatMs=()=>isWorkingMood(liveAgentMood)?12000:18500
     let loopTimer=0
     const arm=()=>{clearTimeout(loopTimer);loopTimer=setTimeout(()=>{pulse();arm()},beatMs())}
     arm()
     let workTimer=0
     const onMood=working=>{
      if(!working)return
      clearTimeout(workTimer)
      workTimer=setTimeout(()=>{pulse();arm()},750)
     }
     moodSubs.add(onMood)
     return ()=>{
      clearTimeout(initTimer)
      clearTimeout(loopTimer)
      clearTimeout(workTimer)
      moodSubs.delete(onMood)
     }
    },[Orig,activeHero,props.hero,wantNative,still])

    if(!Orig)return props.children
    return h(Orig,{...props,hero:activeHero},
     h('span',{
      ref:triggerRef,
      'data-tide-whale-trigger':'',
      'aria-hidden':true,
      style:{position:'absolute',width:0,height:0,overflow:'hidden',pointerEvents:'none'}
     }),
     props.children
    )
   }
   try{
    scope.slots.inject('conversation.hero.frame',()=>
     scope.slots.register({name:'conversation.hero.frame',id:'pixel-whale',priority:-10},NativeWhaleProxy)
    )
   }catch{}
  }
 })
}
