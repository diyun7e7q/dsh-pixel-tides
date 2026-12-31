// Keep provider/model IDs opaque and follow the native picker's provider order.
function modelGroups(groups,lang='zh'){
 const rank=id=>id==='deepseek-account'?0:id==='deepseek-official'?1:2
 const accountLabel=lang==='en'?'DeepSeek Account':'DeepSeek 账号'
 return [...groups].sort((a,b)=>rank(a.id)-rank(b.id)).map(group=>({
  id:group.id,
  name:group.id==='deepseek-account'?accountLabel:group.name||group.id,
  models:group.models.map(model=>{
   const selection={provider:group.id,model:model.id}
   if(model.reasoning?.defaultEffort!==undefined)selection.reasoningEffort=model.reasoning.defaultEffort
   return {key:group.id+':'+model.id,name:model.name||model.id,selection,reasoning:model.reasoning}
  })
 }))
}

function modelChoices(groups,lang='zh'){
 return modelGroups(groups,lang).flatMap(group=>group.models)
}

const EFFORT_LABELS={none:'关闭',off:'关闭',minimal:'最低',low:'低',medium:'中',high:'高',xhigh:'极高',max:'最高'}
const EFFORT_LABELS_EN={none:'Off',off:'Off',minimal:'Minimal',low:'Low',medium:'Medium',high:'High',xhigh:'XHigh',max:'Max'}

// Offer only the reasoning levels actually exposed by the host for this model.
function effortChoices(choice,currentEffort,lang='zh'){
 const reasoning=choice?.reasoning
 if(!reasoning?.efforts?.length)return []
 const {provider,model}=choice.selection
 const hideOff=provider==='deepseek-account'||provider==='deepseek-official'
 const dict=lang==='en'?EFFORT_LABELS_EN:EFFORT_LABELS
 const levels=reasoning.efforts.filter(e=>!hideOff||e.id!=='off'||e.id===reasoning.defaultEffort||e.id===currentEffort)
 const result=levels.map(e=>{
  const name=e.name||e.id
  return {
   id:e.id,
   name:dict[String(name).toLowerCase()]||name,
   selection:{provider,model,reasoningEffort:e.id}
  }
 })
 if(reasoning.defaultEffort===undefined)result.unshift({id:undefined,name:lang==='en'?'Default':'默认',selection:{provider,model}})
 return result
}

function sliderPosition(x,width){
 // The 16px architectural thumb's center stops 8px inside each end of the track.
 return Math.min(1,Math.max(0,(x-8)/Math.max(1,width-16)))
}

// Tactile magnetic detent pull (adapted from zanwei/claude-model-selector & zkforge/dsh-claude-desktop-theme, MIT).
function effortMagnet(value){
 const delta=value-Math.round(value)
 const dist=Math.abs(delta)
 if(dist<.001||dist>.5)return value
 const t=1-dist/.5
 return value-delta*(.68+.42*t)*t*t
}

function sameModel(a,b){
 return a?.provider===b?.provider&&a?.model===b?.model
}

const PIN_STORAGE_KEY='dsh-pixel-tides/pins'
const PIN_LIMIT=4
function loadPins(){
 try{
  const raw=JSON.parse(localStorage.getItem(PIN_STORAGE_KEY)||'[]')
  return Array.isArray(raw)?raw.filter(x=>typeof x==='string').slice(0,PIN_LIMIT):[]
 }catch{return []}
}
function savePins(pins){
 const clean=pins.filter(x=>typeof x==='string').slice(0,PIN_LIMIT)
 try{localStorage.setItem(PIN_STORAGE_KEY,JSON.stringify(clean))}catch{}
 return clean
}

// Peak-tier 30fps shimmering pixel matrix (adapted from zanwei/claude-model-selector & zkforge/dsh-claude-desktop-theme, MIT).
const PIXEL_FLOW_PALETTES={
 midnight:{
  leftColor:[80,78,88],
  deepViolet:[150,116,196],
  deepMid:[150,128,196],
  midPurple:[162,140,204],
  softMid:[162,152,204],
  softLilac:[174,164,206],
  paleCool:[184,174,206],
  highlightColor:[200,188,224],
  peakColor:[224,214,244]
 },
 dawn:{
  leftColor:[214,210,218],
  deepViolet:[156,120,192],
  deepMid:[156,132,192],
  midPurple:[168,144,204],
  softMid:[168,156,204],
  softLilac:[180,168,204],
  paleCool:[192,180,204],
  highlightColor:[216,204,228],
  peakColor:[236,228,246]
 }
}
function drawEffortPixelField(canvas,elapsedMs,reduced,themeKey){
 const ctx=canvas.getContext?.('2d')
 if(!ctx||!canvas.width||!canvas.height)return
 const ratio=Math.min((typeof window!=='undefined'&&window.devicePixelRatio)||1,2)
 const w=canvas.width/ratio,h=canvas.height/ratio
 ctx.setTransform(ratio,0,0,ratio,0,0)
 ctx.clearRect(0,0,w,h)
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
 const mix=(a,b,t)=>a+(b-a)*t
 const mixRgb=(a,b,t)=>`rgb(${Math.round(mix(a[0],b[0],t))} ${Math.round(mix(a[1],b[1],t))} ${Math.round(mix(a[2],b[2],t))})`

 const pal=PIXEL_FLOW_PALETTES[themeKey==='dawn'?'dawn':'midnight']
 const tones=[
  pal.deepViolet,pal.deepViolet,pal.deepMid,pal.deepMid,
  pal.midPurple,pal.midPurple,pal.midPurple,
  pal.softMid,pal.softMid,pal.softLilac,pal.paleCool
 ]
 const reveal=reduced?1:smooth(0,1,elapsedMs/1000)
 const frontier=1-reveal
 const cell=w<280?5:6,gap=1.1
 const cols=Math.ceil(w/cell),rows=Math.ceil(h/cell)
 const rawFlow=elapsedMs/4000
 const flowCycle=Math.floor(rawFlow)
 const easedFlow=flowCycle+smooth(0,1,rawFlow-flowCycle)

 ctx.save?.()
 if(typeof ctx.beginPath==='function'&&typeof ctx.clip==='function'){
  ctx.beginPath()
  if(typeof ctx.roundRect==='function')ctx.roundRect(0,0,w,h,6)
  else if(typeof ctx.rect==='function')ctx.rect(0,0,w,h)
  ctx.clip()
 }

 for(let row=0;row<rows;row++){
  for(let col=0;col<cols;col++){
   const x=col*cell,y=row*cell
   const nx=(x+cell*.5)/Math.max(1,w)
   const revA=smooth(frontier-.1,frontier+.07,nx)
   if(revA<=.002)continue

   const purpleAmt=smooth(.1,.88,nx)
   const fieldInt=smooth(.04,.38,nx)
   const depthBias=smooth(.35,.95,nx)

   const baseHash=Math.abs(Math.sin(col*12.9898+row*78.233)*43758.5453)%1
   const tempoHash=Math.abs(Math.sin(col*7.13+row*19.41)*19341.731)%1
   const phaseHash=Math.abs(Math.sin(col*31.17+row*11.93)*28437.123)%1
   const chromaHash=Math.abs(Math.sin(col*9.47+row*67.13)*15823.917)%1

   const period=500+tempoHash*1500
   const localT=elapsedMs+phaseHash*period
   const cycle=Math.floor(localT/period)
   const cycleProg=(localT%period)/period
   const cycleHash=Math.abs(Math.sin(col*17.17+row*41.73+cycle*13.11)*24634.6345)%1
   const widthHash=Math.abs(Math.sin(col*5.37+row*29.11+cycle*7.43)*17391.443)%1

   const pulseCenter=.2+cycleHash*.55
   const pulseWidth=.09+widthHash*.08
   const pulseDist=(cycleProg-pulseCenter)/pulseWidth
   const pulseEnv=Math.exp(-pulseDist*pulseDist*1.45)
   const irregular=pulseEnv*(cycleHash>.12?1:.26)

   const flowCoord=(nx+easedFlow)*9
   const flowIdx=Math.floor(flowCoord)
   const flowProg=smooth(0,1,flowCoord-flowIdx)
   const fA=Math.abs(Math.sin(flowIdx*18.31+row*37.17)*19283.173)%1
   const fB=Math.abs(Math.sin((flowIdx+1)*18.31+row*37.17)*19283.173)%1
   const clusterGate=smooth(.46,.84,mix(fA,fB,flowProg))
   const wavePhase=(nx+easedFlow+row*.06+baseHash*.02)*Math.PI*2
   const dirWave=Math.pow(.5+.5*Math.cos(wavePhase),5)
   const dirFlow=Math.max(clusterGate,dirWave*.62)
   const flicker=Math.max(irregular*(.48+dirFlow*.58),dirFlow*(.38+baseHash*.28))

   const revGlow=reveal<.995
    ?Math.exp(-((nx-frontier)**2)/.012)*(1-smooth(.7,1,reveal))
    :0
   const lightAmt=Math.max(flicker,revGlow*(.4+baseHash*.4))

   const peakHi=lightAmt>.4&&irregular>.16&&cycleHash>.26&&clusterGate>.04
   const hotHi=lightAmt>.68&&irregular>.3&&cycleHash>.48&&clusterGate>.12
   const hiAmt=peakHi?.97:clamp(lightAmt*(.44+cycleHash*.3),0,.64)

   const toneDrift=baseHash*.28+depthBias*.28+cycleProg*.38+easedFlow*.18+cycleHash*.2+Math.sin(elapsedMs*.00135+phaseHash*Math.PI*2)*.14
   const tonePos=(((toneDrift%1)+1)%1)*tones.length
   const toneIdx=Math.floor(tonePos)
   const toneMix=tonePos-toneIdx
   const tA=tones[toneIdx],tB=tones[(toneIdx+1)%tones.length]
   const cellTone=[mix(tA[0],tB[0],toneMix),mix(tA[1],tB[1],toneMix),mix(tA[2],tB[2],toneMix)]

   const nudge=(chromaHash-.5)*10+depthBias*12
   const varied=[
    clamp(cellTone[0]+nudge*.35-depthBias*8,140,196),
    clamp(cellTone[1]-depthBias*16+(baseHash-.5)*8,104,168),
    clamp(cellTone[2]+depthBias*6+(cycleHash-.5)*6,182,216)
   ]
   const baseCol=[
    mix(pal.leftColor[0],varied[0],purpleAmt),
    mix(pal.leftColor[1],varied[1],purpleAmt),
    mix(pal.leftColor[2],varied[2],purpleAmt)
   ]
   const colStr=hotHi
    ?mixRgb(baseCol,pal.peakColor,.95)
    :mixRgb(baseCol,pal.highlightColor,hiAmt)

   const baseAlpha=.7+baseHash*.2
   ctx.globalAlpha=(peakHi||hotHi)
    ?revA*fieldInt
    :revA*fieldInt*clamp(baseAlpha+flicker*.12,0,1)
   ctx.fillStyle=colStr
   ctx.fillRect(x+gap*.5,y+gap*.5,cell-gap,cell-gap)
  }
 }
 ctx.globalAlpha=1
 ctx.restore?.()
}

const PIN_PATH='M5.5 2.5h5l-.6 4.2L12 9H4l2.1-2.3-.6-4.2ZM8 9v4.5'

// Mounted inside DSH's native model menu root pane. DSH owns positioning,
// click-outside dismissal and Esc dismissal; switching models stays inline
// inside this card so users can adjust effort right after picking a model.
function mountModelSlider(ctx,useLang){
 try{
  ctx?.inject?.(['slots','sessions','modelDirectories'],scope=>{
   try{
    if(!scope?.slots?.inject||!scope?.slots?.register||!scope?.modelDirectories?.directoryFor)return
    const name='conversation.input.model.options'
    scope.slots.inject(name,()=>scope.slots.register({
     name,id:'dsh-pixel-tides.slider',order:-10,
     inject:sessionId=>{
      try{
       const address=scope.sessions?.subagentAddress?.(sessionId)
       if(address&&address.mode!=='continuable')return {modelDirectory:null}
       return {modelDirectory:scope.modelDirectories.directoryFor(sessionId)}
      }catch{return {modelDirectory:null}}
     }
    },({sessionId,modelDirectory,locked,reportFailure})=>
     modelDirectory?h(ModelSlider,{key:sessionId,directory:modelDirectory,locked,reportFailure}):null))
   }catch{}
  })
 }catch{}

 function ModelSlider({directory,locked,reportFailure}){
  const lang=(typeof useLang==='function'?useLang():(typeof document!=='undefined'&&document.body?.dataset?.tidesLang==='en'?'en':'zh'))==='en'?'en':'zh'
  const en=lang==='en'
  const store=directory.store
  const state=React.useSyncExternalStore(React.useCallback(fn=>store.subscribe(fn),[store]),()=>store.getSnapshot())
  const groups=React.useMemo(()=>modelGroups(state.groups,lang),[state.groups,lang])
  const choices=React.useMemo(()=>groups.flatMap(g=>g.models),[groups])
  const current=choices.findIndex(c=>sameModel(c.selection,state.current))
  const [optimisticModel,setOptimisticModel]=React.useState(null)
  const choice=(optimisticModel&&choices.find(c=>sameModel(c.selection,optimisticModel)))||choices[current]
  const effort=optimisticModel&&!sameModel(optimisticModel,state.current)
   ?choice?.reasoning?.defaultEffort
   :(state.current?.reasoningEffort??choice?.reasoning?.defaultEffort)
  const levels=React.useMemo(()=>effortChoices(choice,effort,lang),[choice,effort,lang])
  const index=levels.findIndex(c=>c.selection.reasoningEffort===effort)
  const defaultIdx=levels.findIndex(c=>c.selection.reasoningEffort===choice?.reasoning?.defaultEffort)
  const busy=locked||!!state.pending||state.status==='loading'
  const track=React.useRef(null)
  const pixelCanvas=React.useRef(null)
  const searchInput=React.useRef(null)
  const drag=React.useRef(null)
  const springRaf=React.useRef(0)
  const samples=React.useRef([])
  const prevShownRef=React.useRef({idx:-1,text:''})
  const labelTimerRef=React.useRef(0)
  const labelSeqRef=React.useRef(0)
  const [preview,setPreview]=React.useState(null)
  const [dragging,setDragging]=React.useState(false)
  const [springing,setSpringing]=React.useState(false)
  const [settling,setSettling]=React.useState(null)
  const [pickerOpen,setPickerOpen]=React.useState(false)
  const [query,setQuery]=React.useState('')
  const [pins,setPins]=React.useState(loadPins)
  const [labelSwap,setLabelSwap]=React.useState(null)

  const last=levels.length-1
  const pending=state.pending&&sameModel(state.pending,choice?.selection)
   ?levels.findIndex(c=>c.selection.reasoningEffort===state.pending.reasoningEffort):-1
  const active=pending>=0?pending:(settling??index)
  const position=preview??(Math.max(0,active)/Math.max(1,last))
  const shown=preview===null?active:Math.round(preview*last)
  const isPeak=last>=1&&shown===last&&levels[shown]?.id!==undefined
  const modelName=choice?.name||''
  const effortName=levels[shown]?.name??effort??(en?'Default':'默认')
  const longestEffort=React.useMemo(()=>levels.reduce((best,l)=>l.name.length>best.length?l.name:best,''),[levels])
  const canSwitchModel=choices.length>1

  function stopSpring(){
   if(springRaf.current){cancelAnimationFrame(springRaf.current);springRaf.current=0}
   setSpringing(false)
  }
  function cancel(){
   stopSpring()
   drag.current=null
   samples.current=[]
   setDragging(false)
   setPreview(null)
  }
  React.useLayoutEffect(()=>{
   cancel()
   setSettling(null)
  },[levels,busy,index])
  React.useLayoutEffect(()=>{
   if(optimisticModel&&sameModel(optimisticModel,state.current))setOptimisticModel(null)
  },[state.current,optimisticModel])
  React.useLayoutEffect(()=>{
   if(pickerOpen&&choices.length>=6)searchInput.current?.focus({preventScroll:true})
  },[pickerOpen,choices.length])
  React.useLayoutEffect(()=>{
   const prev=prevShownRef.current
   prevShownRef.current={idx:shown,text:effortName}
   if(prev.idx<0||prev.text===effortName)return
   clearTimeout(labelTimerRef.current)
   const dir=shown>=prev.idx?1:-1
   const seq=++labelSeqRef.current
   setLabelSwap({outgoing:prev.text,dir,seq})
   labelTimerRef.current=setTimeout(()=>setLabelSwap(cur=>cur?.seq===seq?null:cur),200)
  },[shown,effortName])
  React.useEffect?.(()=>()=>{stopSpring();clearTimeout(labelTimerRef.current)},[])

  // Activate 30fps shimmering pixel matrix on the strongest supported effort tier.
  React.useEffect?.(()=>{
   if(!isPeak||pickerOpen||!pixelCanvas.current)return
   const canvas=pixelCanvas.current
   const still=typeof document!=='undefined'&&(document.body?.hasAttribute('data-tides-still')||
    (typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches))
   const themeKey=typeof document!=='undefined'&&document.body?.dataset?.tides==='dawn'?'dawn':'midnight'
   let raf=0,lastPaint=0,started=typeof performance!=='undefined'?performance.now():Date.now()
   const size=()=>{
    const rect=canvas.getBoundingClientRect?.()
    if(!rect||!rect.width||!rect.height)return
    const ratio=Math.min((typeof window!=='undefined'&&window.devicePixelRatio)||1,2)
    const cw=Math.round(rect.width*ratio),ch=Math.round(rect.height*ratio)
    if(canvas.width!==cw)canvas.width=cw
    if(canvas.height!==ch)canvas.height=ch
   }
   const draw=now=>{
    if(!canvas.width||!canvas.height)size()
    if(still||now-lastPaint>=33){
     lastPaint=now
     drawEffortPixelField(canvas,now-started,still,themeKey)
    }
    if(!still)raf=requestAnimationFrame(draw)
   }
   const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{size();draw(started)}):null
   ro?.observe(canvas)
   size()
   draw(started)
   return ()=>{cancelAnimationFrame(raf);ro?.disconnect()}
  },[isPeak,pickerOpen])

  async function chooseEffort(item,targetIdx){
   const live=store.getSnapshot()
   const liveChoice=choices.find(c=>sameModel(c.selection,live.current))
   const liveEffort=live.current?.reasoningEffort??liveChoice?.reasoning?.defaultEffort
   if(!item||live!==state||busy)return
   if(sameModel(item.selection,live.current)&&item.selection.reasoningEffort===liveEffort){setSettling(null);return}
   setSettling(targetIdx)
   try{
    const result=await directory.select(item.selection)
    if(result.ok){
     const after=store.getSnapshot().current
     if(sameModel(item.selection,after)&&(item.selection.reasoningEffort===after?.reasoningEffort||item.selection.reasoningEffort===undefined))setSettling(null)
     return
    }
    setSettling(null)
    reportFailure?.(result.error?.code==='session/writer-held'
     ?(en?'Session is active in another window':'会话正在其他窗口使用')
     :(en?'Could not update effort, please retry':'切换失败，请重试'))
   }catch{
    setSettling(null)
    reportFailure?.(en?'Could not update effort, please retry':'切换失败，请重试')
   }
  }

  async function selectModel(target,e){
   e?.stopPropagation?.()
   setPickerOpen(false)
   setQuery('')
   const live=store.getSnapshot()
   if(!target||busy||sameModel(target.selection,live.current))return
   setOptimisticModel(target.selection)
   setSettling(null)
   try{
    const result=await directory.select(target.selection)
    if(result.ok){
     if(sameModel(target.selection,store.getSnapshot().current))setOptimisticModel(null)
     return
    }
    setOptimisticModel(null)
    reportFailure?.(result.error?.code==='session/writer-held'
     ?(en?'Session is active in another window':'会话正在其他窗口使用')
     :(en?'Could not switch model, please retry':'切换模型失败，请重试'))
   }catch{
    setOptimisticModel(null)
    reportFailure?.(en?'Could not switch model, please retry':'切换模型失败，请重试')
   }
  }

  function togglePin(key,e){
   e?.stopPropagation?.()
   setPins(prev=>{
    const next=prev.includes(key)?prev.filter(x=>x!==key):(prev.length<PIN_LIMIT?[...prev,key]:prev)
    return savePins(next)
   })
  }

  function positionAt(e){
   const rect=e.currentTarget.getBoundingClientRect()
   return sliderPosition(e.clientX-rect.left,rect.width)
  }
  function start(e){
   if(busy||!e.isPrimary||e.button!==0)return
   stopSpring()
   e.currentTarget.focus({preventScroll:true})
   e.currentTarget.setPointerCapture?.(e.pointerId)
   const pos=positionAt(e)
   drag.current={id:e.pointerId,startX:e.clientX,moved:false,lastPos:pos}
   samples.current=[{t:Date.now(),v:pos*last}]
   setPreview(pos)
  }
  function move(e){
   if(drag.current?.id!==e.pointerId)return
   if(!drag.current.moved&&Math.abs(e.clientX-drag.current.startX)>2){
    drag.current.moved=true
    setDragging(true)
   }
   const raw=positionAt(e)*last
   const pulled=drag.current.moved?effortMagnet(raw)/Math.max(1,last):raw/Math.max(1,last)
   drag.current.lastPos=pulled
   const now=Date.now()
   samples.current=[...samples.current,{t:now,v:pulled*last}].filter(s=>now-s.t<90).slice(-5)
   setPreview(pulled)
  }
  function finish(e){
   if(drag.current?.id!==e.pointerId)return
   const wasMoved=drag.current.moved
   const startVal=(drag.current.lastPos??positionAt(e))*last
   const rect=e.currentTarget.getBoundingClientRect()
   const outOfBounds=e.clientY<rect.top-48||e.clientY>rect.bottom+48
   const hist=samples.current
   drag.current=null
   samples.current=[]
   setDragging(false)
   if(outOfBounds){setPreview(null);return}
   const targetIdx=Math.max(0,Math.min(last,Math.round(wasMoved?startVal:positionAt(e)*last)))
   const reduced=typeof document!=='undefined'&&(document.body?.hasAttribute('data-tides-still')||
    (typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches))
   if(!wasMoved||reduced||Math.abs(targetIdx-startVal)<.01||typeof requestAnimationFrame!=='function'){
    setPreview(null)
    chooseEffort(levels[targetIdx],targetIdx)
    return
   }
   // Damped spring settle carrying release momentum cleanly onto the detent.
   let pos=startVal,vel=0,prevTime=typeof performance!=='undefined'?performance.now():Date.now()
   const first=hist[0],tail=hist[hist.length-1]
   if(first&&tail&&tail.t>first.t)vel=Math.max(-8,Math.min(8,(tail.v-first.v)/Math.max((tail.t-first.t)/1000,.016)))
   setSpringing(true)
   const step=now=>{
    const dt=Math.min((now-prevTime)/1000,.032)
    prevTime=now
    vel+=(-920*(pos-targetIdx)-40*vel)*dt
    pos=Math.max(0,Math.min(last,pos+vel*dt))
    setPreview(pos/Math.max(1,last))
    if(Math.abs(pos-targetIdx)<.004&&Math.abs(vel)<.04){
     springRaf.current=0
     setSpringing(false)
     setPreview(null)
     chooseEffort(levels[targetIdx],targetIdx)
    }else{
     springRaf.current=requestAnimationFrame(step)
    }
   }
   springRaf.current=requestAnimationFrame(step)
  }
  function onKey(e){
   if(e.key==='Escape'&&drag.current!==null){
    cancel()
    e.stopPropagation()
    return
   }
   const base=Math.max(0,active)
   const next={ArrowLeft:base-1,ArrowDown:base-1,PageDown:base-1,ArrowRight:base+1,ArrowUp:base+1,PageUp:base+1,Home:0,End:last}[e.key]
   if(next===undefined||busy)return
   e.preventDefault()
   e.stopPropagation()
   const clamped=Math.max(0,Math.min(last,next))
   chooseEffort(levels[clamped],clamped)
  }

  const pinnedModels=React.useMemo(()=>pins.map(k=>choices.find(c=>c.key===k)).filter(Boolean),[pins,choices])
  const quickModels=pinnedModels.length?pinnedModels:choices.slice(0,PIN_LIMIT)

  function onPanelKey(e){
   if(!pickerOpen)return
   if(e.key==='Escape'){
    e.preventDefault()
    e.stopPropagation()
    setPickerOpen(false)
    setQuery('')
    return
   }
   // Keys 1-4 quickly switch pinned/top models when not typing in search.
   if(!(searchInput.current&&e.target===searchInput.current)&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^[1-4]$/.test(e.key)){
    const target=quickModels[Number(e.key)-1]
    if(target){
     e.preventDefault()
     e.stopPropagation()
     selectModel(target)
    }
   }
  }

  if(!choice||(last<1&&!canSwitchModel))return null
  const needle=query.trim().toLowerCase()
  const pinSet=new Set(pinnedModels.map(m=>m.key))
  const filteredGroups=pickerOpen?groups.map(g=>({
   ...g,
   models:g.models.filter(m=>{
    if(!needle&&pinSet.has(m.key))return false
    return !needle||m.name.toLowerCase().includes(needle)||g.name.toLowerCase().includes(needle)
   })
  })).filter(g=>g.models.length):[]

  const pinSvg=()=>h('svg',{width:13,height:13,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',strokeWidth:1.2,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   h('path',{d:PIN_PATH}))

  const renderModelRow=(m,hint)=>{
   const on=sameModel(m.selection,choice.selection)
   const pinned=pinSet.has(m.key)
   const full=!pinned&&pinnedModels.length>=PIN_LIMIT
   return h('div',{key:(hint?'pin:':'')+m.key,className:'tide-picker-row'},
    h('button',{type:'button',role:'option','aria-selected':on,
     className:'tide-picker-opt','data-selected':on?'':undefined,disabled:busy,
     onClick:e=>selectModel(m,e)
    },
     h('span',{className:'tide-picker-label'},m.name),
     on?h('span',{className:'tide-picker-check','aria-hidden':true},'✓')
      :(hint?h('span',{className:'tide-picker-hint','aria-hidden':true},String(hint)):null)
    ),
    h('button',{type:'button',className:'tide-picker-pin','data-pinned':pinned?'':undefined,
     disabled:busy||full,
     title:pinned?(en?'Unpin':'取消置顶'):(full?(en?'Up to 4 pinned models':'最多置顶 4 个模型'):(en?'Pin model':'置顶常用模型')),
     'aria-label':(pinned?(en?'Unpin ':'取消置顶 '):(en?'Pin ':'置顶 '))+m.name,'aria-pressed':pinned,
     onClick:e=>togglePin(m.key,e)
    },pinSvg())
   )
  }

  const defaultPos=defaultIdx>=0&&last>=1?defaultIdx/last:null

  return h('div',{className:'tide-model-panel','aria-busy':busy,'data-picking':pickerOpen?'':undefined,'data-peak':isPeak?'':undefined,onKeyDown:onPanelKey},
   h('div',{className:'tide-model-head'},
    h('button',{type:'button',className:'tide-model-name',disabled:busy||!canSwitchModel,
     'aria-expanded':canSwitchModel?pickerOpen:undefined,'aria-label':(en?'Switch model: ':'切换模型：')+modelName,
     onClick:e=>{e.stopPropagation();if(canSwitchModel){setPickerOpen(v=>!v);setQuery('')}}
    },h('span',null,modelName)),
    !pickerOpen&&last>=1?h('span',{className:'tide-level-stage','data-longest':longestEffort,'aria-live':'polite','aria-atomic':true},
     labelSwap?h('span',{key:'out-'+labelSwap.seq,className:'tide-level-outgoing',style:{'--dy':(labelSwap.dir*-3)+'px'},'aria-hidden':true},labelSwap.outgoing):null,
     h('span',{key:'cur-'+shown,className:'tide-level-current',style:{'--dy':((labelSwap?.dir||1)*3)+'px'}},effortName)
    ):null
   ),
   pickerOpen
    ?h('div',{className:'tide-model-picker',role:'listbox','aria-label':en?'Select model':'选择模型',onClick:e=>e.stopPropagation()},
      choices.length>=6?h('div',{className:'tide-picker-search'},
       h('input',{ref:searchInput,type:'text',value:query,placeholder:en?'Search models':'搜索模型',
        'aria-label':en?'Search models':'搜索模型',onChange:e=>setQuery(e.target.value),onKeyDown:e=>e.stopPropagation()})
      ):null,
      h('div',{className:'tide-picker-list'},
       !needle&&pinnedModels.length?h('div',{className:'tide-picker-group'},
        h('div',{className:'tide-picker-head'},en?'Pinned':'常用置顶'),
        pinnedModels.map((m,i)=>renderModelRow(m,i+1))
       ):null,
       filteredGroups.length
        ?filteredGroups.map(g=>h('div',{key:g.id,className:'tide-picker-group'},
          groups.length>1||pinnedModels.length?h('div',{className:'tide-picker-head'},g.name):null,
          g.models.map(m=>{
           const qIdx=!pinnedModels.length&&!needle?quickModels.indexOf(m):-1
           return renderModelRow(m,qIdx>=0?qIdx+1:0)
          })
         ))
        :(!pinnedModels.length||needle)?h('div',{className:'tide-picker-empty'},en?'No matching models':'未找到匹配模型'):null
      )
     )
    :last>=1
     ?h(React.Fragment,null,
       h('div',{className:'tide-model-axis','aria-hidden':true},
        h('span',null,en?'Faster':'更快'),
        h('span',null,en?'Smarter':'更强')
       ),
       h('div',{className:'tide-model-track',ref:track,role:'slider',tabIndex:0,'aria-disabled':busy,
        'aria-label':en?'Reasoning effort':'推理强度','aria-valuemin':0,'aria-valuemax':last,'aria-valuenow':Math.max(0,shown),
        'aria-valuetext':effortName,'data-dragging':dragging||springing?'':undefined,'data-active':preview!==null?'':undefined,
        'data-peak':isPeak?'':undefined,
        style:{'--pos':position},onPointerDown:start,onPointerMove:move,
        onPointerUp:finish,onPointerCancel:cancel,onLostPointerCapture:cancel,onKeyDown:onKey
       },
        h('div',{className:'tide-model-rail','aria-hidden':true},
         h('div',{className:'tide-model-fill'}),
         h('div',{className:'tide-ultra-fallback'}),
         isPeak?h('canvas',{ref:pixelCanvas,className:'tide-effort-pixels'}):null,
         h('div',{className:'tide-model-stops'},levels.map((c,i)=>
          h('span',{key:c.id??i,className:'tide-model-stop',
           'data-default':i===defaultIdx?'':undefined,
           'data-current':i===shown?'':undefined
          })
         ))
        ),
        h('div',{className:'tide-model-knob','aria-hidden':true})
       ),
       defaultPos!==null?h('div',{className:'tide-default-row','aria-hidden':true},
        h('span',{className:'tide-default-marker','data-selected':shown===defaultIdx?'':undefined,
         style:{'--default-pos':defaultPos}},en?'Default':'默认')
       ):null
      )
     :h('div',{className:'tide-model-none'},en?'Effort not adjustable for this model':'该模型不支持调节强度')
  )
 }
}
