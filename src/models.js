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
  const idKey=String(e.id??'').toLowerCase()
  const nameKey=String(name).toLowerCase()
  const label=lang==='en'
   ?(dict[idKey]||dict[nameKey]||name)
   :(dict[nameKey]||(name===e.id?dict[idKey]:name)||name)
  return {
   id:e.id,
   name:label,
   selection:{provider,model,reasoningEffort:e.id}
  }
 })
 if(reasoning.defaultEffort===undefined)result.unshift({id:undefined,name:lang==='en'?'Default':'默认',selection:{provider,model}})
 return result
}

function sliderPosition(x,width){
 // The 14px architectural thumb's center stops 7px inside each end of the track.
 return Math.min(1,Math.max(0,(x-7)/Math.max(1,width-14)))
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

// Dynamic 30fps shimmering pixel-energy matrix across ALL effort tiers:
//   - Low -> High: flowing Starlight-Tide pixel stream scaled to the live thumb position
//   - Peak (XHigh/Max): full-rail Claude-inspired cosmic plasma pixel matrix with sweeping waves & sparks
const PIXEL_FLOW_PALETTES={
 midnight:{
  // Base starlight-tide stream (matches Nocturne Tide whale-blue + starlight silver)
  tideBg:[18,22,34],
  tideDeep:[48,74,168],
  tideMid:[78,112,235],
  tideBright:[132,168,255],
  tideSpark:[236,244,255],
  // Peak overdrive cosmic plasma (vibrant Claude violet-indigo + electric cyan-white sparks)
  leftColor:[42,36,68],
  deepViolet:[114,76,226],
  deepMid:[136,88,242],
  midPurple:[164,104,252],
  softMid:[144,126,252],
  softLilac:[188,132,255],
  paleCool:[118,176,255],
  highlightColor:[226,204,255],
  peakColor:[255,250,255]
 },
 dawn:{
  // Base starlight-tide stream (crisp sapphire-ink + cool platinum-silver glints on alabaster)
  tideBg:[234,237,244],
  tideDeep:[88,114,224],
  tideMid:[114,142,246],
  tideBright:[158,180,255],
  tideSpark:[250,252,255],
  // Peak overdrive crystalline amethyst-sapphire aurora on pure white
  leftColor:[218,212,238],
  deepViolet:[118,82,222],
  deepMid:[138,94,238],
  midPurple:[162,108,248],
  softMid:[132,126,244],
  softLilac:[184,136,252],
  paleCool:[112,162,248],
  highlightColor:[232,216,255],
  peakColor:[255,252,255]
 }
}
function drawEffortPixelField(canvas,elapsedMs,reduced,themeKey,opts={}){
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

 const isDawn=themeKey==='dawn'
 const pal=PIXEL_FLOW_PALETTES[isDawn?'dawn':'midnight']
 const progress=clamp(typeof opts.progress==='number'?opts.progress:1,0,1)
 const peakMix=clamp(typeof opts.peakMix==='number'?opts.peakMix:(opts.peak===false?0:1),0,1)
 const dragBoost=opts.dragging?1:0
 const snapPulse=clamp(typeof opts.snapPulse==='number'?opts.snapPulse:0,0,1)
 const thumbNx=(7+progress*Math.max(1,w-14))/Math.max(1,w)

 const peakTones=[
  pal.deepViolet,pal.deepViolet,pal.deepMid,pal.deepMid,
  pal.midPurple,pal.midPurple,pal.softMid,
  pal.softLilac,pal.softLilac,pal.paleCool,pal.midPurple
 ]
 const cell=h<=19?4.35:(w<250?4.5:5),gap=.95
 const cols=Math.ceil(w/cell),rows=Math.ceil(h/cell)
 // Peak flows energetically right-to-left & waves forward; non-peak starlight streams toward the thumb
 const speedScale=1+dragBoost*.65+peakMix*.55
 const rawFlow=(elapsedMs*speedScale)/2200
 const flowCycle=Math.floor(rawFlow)
 const easedFlow=flowCycle+smooth(0,1,rawFlow-flowCycle)
 const tideFlow=(elapsedMs*(.55+progress*.85+dragBoost*.9))/1800
 const sweepBand=(elapsedMs/1700)%1.4-.2
 const reveal=reduced?1:smooth(0,1,(opts.peakElapsedMs??elapsedMs)/520)
 const frontier=1-reveal

 ctx.save?.()
 if(typeof ctx.beginPath==='function'&&typeof ctx.clip==='function'){
  ctx.beginPath()
  if(typeof ctx.roundRect==='function')ctx.roundRect(0,0,w,h,7)
  else if(typeof ctx.rect==='function')ctx.rect(0,0,w,h)
  ctx.clip()
 }

 for(let row=0;row<rows;row++){
  for(let col=0;col<cols;col++){
   const x=col*cell,y=row*cell
   const nx=(x+cell*.5)/Math.max(1,w)
   const baseHash=Math.abs(Math.sin(col*12.9898+row*78.233)*43758.5453)%1
   const tempoHash=Math.abs(Math.sin(col*7.13+row*19.41)*19341.731)%1
   const phaseHash=Math.abs(Math.sin(col*31.17+row*11.93)*28437.123)%1
   const chromaHash=Math.abs(Math.sin(col*9.47+row*67.13)*15823.917)%1

   // --- Layer A: Starlight-Tide Pixel Stream (active up to the thumb on Low / Medium / High) ---
   const insideFill=1-smooth(thumbNx-.02,thumbNx+.035,nx)
   const aheadAmbient=peakMix<=.01?(isDawn?.14:.18)*(1-smooth(thumbNx,thumbNx+.35,nx)):0
   let tideAlpha=0
   let tideCol=pal.tideMid
   if(insideFill>.01||aheadAmbient>.01){
    const streamWave=Math.pow(.5+.5*Math.sin((nx*7.5-tideFlow*2.4+row*.35+baseHash*.4)*Math.PI*2),2.6)
    const glintWave=Math.pow(.5+.5*Math.sin((elapsedMs*.0042*(.7+tempoHash)+phaseHash*6.28)),4.5)
    const nearThumb=Math.exp(-Math.pow((nx-thumbNx)/.11,2))
    const gradT=clamp(nx/Math.max(.08,thumbNx),0,1)
    const baseBlend=gradT<.55
     ?[mix(pal.tideDeep[0],pal.tideMid[0],gradT/.55),mix(pal.tideDeep[1],pal.tideMid[1],gradT/.55),mix(pal.tideDeep[2],pal.tideMid[2],gradT/.55)]
     :[mix(pal.tideMid[0],pal.tideBright[0],(gradT-.55)/.45),mix(pal.tideMid[1],pal.tideBright[1],(gradT-.55)/.45),mix(pal.tideMid[2],pal.tideBright[2],(gradT-.55)/.45)]
    const sparkAmt=clamp(streamWave*.46+glintWave*(.34+progress*.32)+nearThumb*(.42+dragBoost*.28+snapPulse*.45),0,1)
    tideCol=sparkAmt>.72
     ?[mix(baseBlend[0],pal.tideSpark[0],.82),mix(baseBlend[1],pal.tideSpark[1],.82),mix(baseBlend[2],pal.tideSpark[2],.82)]
     :[mix(baseBlend[0],pal.tideBright[0],sparkAmt*.65),mix(baseBlend[1],pal.tideBright[1],sparkAmt*.65),mix(baseBlend[2],pal.tideBright[2],sparkAmt*.65)]
    const energyFloor=.42+progress*.34+nearThumb*.24
    tideAlpha=insideFill>aheadAmbient
     ?insideFill*clamp(energyFloor+streamWave*.28+glintWave*.20+snapPulse*.25,0,1)
     :aheadAmbient*(.45+.55*glintWave)
   }

   // --- Layer B: Peak Cosmic Plasma Overdrive (ignites full rail smoothly when peakMix > 0) ---
   let peakAlpha=0
   let peakRgb=pal.midPurple
   if(peakMix>.005){
    const revA=smooth(frontier-.12,frontier+.08,nx)
    if(revA>.002){
     const purpleAmt=smooth(.03,.76,nx)
     const fieldInt=smooth(0,.22,nx)*.88+.18
     const depthBias=smooth(.22,.96,nx)

     const period=380+tempoHash*1100
     const localT=elapsedMs*speedScale+phaseHash*period
     const cycle=Math.floor(localT/period)
     const cycleProg=(localT%period)/period
     const cycleHash=Math.abs(Math.sin(col*17.17+row*41.73+cycle*13.11)*24634.6345)%1
     const widthHash=Math.abs(Math.sin(col*5.37+row*29.11+cycle*7.43)*17391.443)%1

     const pulseCenter=.22+cycleHash*.56
     const pulseWidth=.10+widthHash*.09
     const pulseDist=(cycleProg-pulseCenter)/pulseWidth
     const pulseEnv=Math.exp(-pulseDist*pulseDist*1.35)
     const irregular=pulseEnv*(cycleHash>.10?1:.32)

     const flowCoord=(nx-easedFlow*1.15)*8.5
     const flowIdx=Math.floor(flowCoord)
     const flowProg=smooth(0,1,flowCoord-flowIdx)
     const fA=Math.abs(Math.sin(flowIdx*18.31+row*37.17)*19283.173)%1
     const fB=Math.abs(Math.sin((flowIdx+1)*18.31+row*37.17)*19283.173)%1
     const clusterGate=smooth(.36,.78,mix(fA,fB,flowProg))
     const wavePhase=(nx-easedFlow*1.25+row*.08+baseHash*.03)*Math.PI*2
     const dirWave=Math.pow(.5+.5*Math.cos(wavePhase),3.2)
     const sweepGlow=Math.exp(-Math.pow((nx-sweepBand-row*.03)/.12,2))*.85
     const dirFlow=Math.max(clusterGate,dirWave*.75,sweepGlow)
     const flicker=Math.max(irregular*(.52+dirFlow*.58),dirFlow*(.48+baseHash*.32))

     const revGlow=reveal<.995
      ?Math.exp(-((nx-frontier)**2)/.014)*(1-smooth(.68,1,reveal))
      :0
     const snapGlow=snapPulse*Math.exp(-Math.pow((nx-thumbNx)/.28,2))*.8
     const lightAmt=Math.max(flicker,revGlow*(.55+baseHash*.45),snapGlow)

     const peakHi=lightAmt>.42&&irregular>.15&&cycleHash>.22
     const hotHi=lightAmt>.68&&(irregular>.26||sweepGlow>.52)&&cycleHash>.38
     const hiAmt=peakHi?.96:clamp(lightAmt*(.52+cycleHash*.34),0,.76)

     const toneDrift=baseHash*.24+depthBias*.30+cycleProg*.34+easedFlow*.24+cycleHash*.18+Math.sin(elapsedMs*.0019+phaseHash*Math.PI*2)*.16
     const tonePos=(((toneDrift%1)+1)%1)*peakTones.length
     const toneIdx=Math.floor(tonePos)
     const toneMix=tonePos-toneIdx
     const tA=peakTones[toneIdx],tB=peakTones[(toneIdx+1)%peakTones.length]
     const cellTone=[mix(tA[0],tB[0],toneMix),mix(tA[1],tB[1],toneMix),mix(tA[2],tB[2],toneMix)]

     const nudge=(chromaHash-.5)*16+depthBias*14
     const varied=[
      clamp(cellTone[0]+nudge*.35,96,216),
      clamp(cellTone[1]-depthBias*10+(baseHash-.5)*14,72,196),
      clamp(cellTone[2]+depthBias*10+(cycleHash-.5)*10,210,255)
     ]
     const baseCol=[
      mix(pal.leftColor[0],varied[0],purpleAmt),
      mix(pal.leftColor[1],varied[1],purpleAmt),
      mix(pal.leftColor[2],varied[2],purpleAmt)
     ]
     peakRgb=hotHi
      ?[mix(baseCol[0],pal.peakColor[0],.94),mix(baseCol[1],pal.peakColor[1],.94),mix(baseCol[2],pal.peakColor[2],.94)]
      :[mix(baseCol[0],pal.highlightColor[0],hiAmt),mix(baseCol[1],pal.highlightColor[1],hiAmt),mix(baseCol[2],pal.highlightColor[2],hiAmt)]

     const baseAlpha=(isDawn?.78:.74)+baseHash*.20
     peakAlpha=peakMix*revA*fieldInt*((peakHi||hotHi)?1:clamp(baseAlpha+flicker*.22,0,1))
    }
   }

   const outAlpha=Math.max(tideAlpha*(1-peakMix*.78),peakAlpha)
   if(outAlpha<=.015)continue
   const colMix=peakAlpha/(peakAlpha+tideAlpha*(1-peakMix*.78)+.0001)
   ctx.globalAlpha=clamp(outAlpha,0,1)
   ctx.fillStyle=mixRgb(tideCol,peakRgb,colMix)
   ctx.fillRect(x+gap*.5,y+gap*.5,cell-gap,cell-gap)
  }
 }
 ctx.globalAlpha=1
 ctx.restore?.()
}

const PIN_PATH='M5.5 2.5h5l-.6 4.2L12 9H4l2.1-2.3-.6-4.2ZM8 9v4.5'
const BOLT_PATH='M9.4 1.5L3.8 9.2h4.1L6.6 14.5l5.6-7.7H8.1L9.4 1.5Z'
const RESET_ARC='M4.2 6.2A5.2 5.2 0 1 1 3.8 10.6'
const RESET_HEAD='M2.8 3.6v2.9h2.9'
const NOOP_PROJECTION=()=>undefined

// Mounted inside DSH's native model menu root pane. DSH owns positioning,
// click-outside dismissal and Esc dismissal; switching models stays inline
// inside this card so users can adjust effort right after picking a model.
function mountModelSlider(ctx,useLang,useTheme){
 let setAgentTeam=null
 try{
  ctx?.inject?.(['remote','remote:agentTeams'],tScope=>{
   const toggle=async(sessionId,enabled)=>{
    const res=await tScope.remote.agentTeams.setEnabled(sessionId,enabled)
    if(!res?.ok)throw (res?.error||new Error('agent-team toggle failed'))
    try{await tScope.get?.('configForms')?.get?.('agent-team')?.set?.('defaultEnabled',enabled)}catch{}
   }
   setAgentTeam=toggle
   tScope.effect?.(()=>()=>{if(setAgentTeam===toggle)setAgentTeam=null})
  })
 }catch{}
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
    },({sessionId,modelDirectory,locked,reportFailure,openPane,useProjection})=>
     modelDirectory?h(ModelSlider,{key:sessionId,sessionId,directory:modelDirectory,locked,reportFailure,openPane,useProjection}):null))
   }catch{}
  })
 }catch{}

 function ModelSlider({sessionId,directory,locked,reportFailure,openPane,useProjection}){
  const lang=(typeof useLang==='function'?useLang():(typeof document!=='undefined'&&document.body?.dataset?.tidesLang==='en'?'en':'zh'))==='en'?'en':'zh'
  const themeKey=(typeof useTheme==='function'?useTheme():(typeof document!=='undefined'&&document.body?.dataset?.tides==='dawn'?'dawn':'midnight'))==='dawn'?'dawn':'midnight'
  const en=lang==='en'
  const teamProj=(typeof useProjection==='function'?useProjection:NOOP_PROJECTION)('agentTeam')
  const panelRef=React.useRef(null)
  const [nativeTeam,setNativeTeam]=React.useState({found:false,enabled:false,title:'',disabled:false})
  const [teamPending,setTeamPending]=React.useState(false)
  const [optimisticTeam,setOptimisticTeam]=React.useState(null)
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
  const fieldStateRef=React.useRef({progress:0,peak:false,dragging:false,theme:'midnight',peakAt:0,snapAt:0})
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
  // Detect & mirror DSH's native Agent Team option inside the open model menu so our top-left lightning bolt stays 100% synced.
  React.useLayoutEffect(()=>{
   const menu=panelRef.current?.closest?.('[data-model-menu]')
   if(!menu)return
   const readNative=()=>{
    const btn=menu.querySelector('button[data-model-menu-pane="agent-team"]:not(.tide-team-bolt)')
    if(!btn){
     setNativeTeam(prev=>prev.found?{found:false,enabled:false,title:'',disabled:false}:prev)
     return
    }
    const title=btn.querySelector('[class*="_summaryLabel"]')?.textContent?.trim()||''
    const st=btn.querySelector('[class*="_state"]')?.textContent?.trim()||''
    const enabled=Boolean(st)&&!/^(关闭|off|disabled|未开启)$/i.test(st)
    const disabled=Boolean(btn.disabled)
    setNativeTeam(prev=>(prev.found&&prev.enabled===enabled&&prev.title===title&&prev.disabled===disabled)?prev:{found:true,enabled,title,disabled})
   }
   readNative()
   const mo=typeof MutationObserver==='function'?new MutationObserver(readNative):null
   mo?.observe(menu,{childList:true,subtree:true,characterData:true,attributes:true})
   return ()=>mo?.disconnect()
  },[pickerOpen])
  React.useLayoutEffect(()=>{
   const prev=prevShownRef.current
   prevShownRef.current={idx:shown,text:effortName}
   if(prev.idx<0||prev.text===effortName)return
   const nowTs=typeof performance!=='undefined'?performance.now():Date.now()
   fieldStateRef.current.snapAt=nowTs
   clearTimeout(labelTimerRef.current)
   const dir=shown>=prev.idx?1:-1
   const seq=++labelSeqRef.current
   setLabelSwap({outgoing:prev.text,dir,seq})
   labelTimerRef.current=setTimeout(()=>setLabelSwap(cur=>cur?.seq===seq?null:cur),200)
  },[shown,effortName])
  React.useEffect?.(()=>()=>{stopSpring();clearTimeout(labelTimerRef.current)},[])

  // Sync live slider state into ref so the 30fps dynamic pixel canvas transitions seamlessly without restarting.
  const nowRefTs=typeof performance!=='undefined'?performance.now():Date.now()
  if(isPeak&&!fieldStateRef.current.peak)fieldStateRef.current.peakAt=nowRefTs
  fieldStateRef.current.progress=position
  fieldStateRef.current.peak=isPeak
  fieldStateRef.current.dragging=dragging||springing
  fieldStateRef.current.theme=themeKey

  // Always-alive 30fps dynamic pixel-energy matrix across ALL tiers (pauses cleanly when hidden or reduced-motion).
  React.useEffect?.(()=>{
   if(pickerOpen||last<1||!pixelCanvas.current)return
   const canvas=pixelCanvas.current
   const still=typeof document!=='undefined'&&(document.body?.hasAttribute('data-tides-still')||
    (typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches))
   let raf=0,lastPaint=0,started=typeof performance!=='undefined'?performance.now():Date.now()
   let smoothProg=fieldStateRef.current.progress
   let smoothPeak=fieldStateRef.current.peak?1:0
   const size=()=>{
    const rect=canvas.getBoundingClientRect?.()
    if(!rect||!rect.width||!rect.height)return
    const ratio=Math.min((typeof window!=='undefined'&&window.devicePixelRatio)||1,2)
    const cw=Math.round(rect.width*ratio),ch=Math.round(rect.height*ratio)
    if(canvas.width!==cw)canvas.width=cw
    if(canvas.height!==ch)canvas.height=ch
   }
   const paintFrame=now=>{
    if(!canvas.width||!canvas.height)size()
    const st=fieldStateRef.current
    if(still){
     smoothProg=st.progress
     smoothPeak=st.peak?1:0
    }else{
     smoothProg+=(st.progress-smoothProg)*.28
     smoothPeak+=((st.peak?1:0)-smoothPeak)*.18
    }
    const snapAge=st.snapAt?Math.max(0,now-st.snapAt):9999
    const snapPulse=snapAge<380?1-snapAge/380:0
    drawEffortPixelField(canvas,now-started,still,st.theme,{
     progress:smoothProg,
     peak:st.peak,
     peakMix:smoothPeak,
     peakElapsedMs:st.peakAt?Math.max(0,now-st.peakAt):now-started,
     dragging:st.dragging,
     snapPulse
    })
   }
   const draw=now=>{
    raf=0
    if(typeof document!=='undefined'&&document.hidden)return
    if(still||now-lastPaint>=33){
     lastPaint=now
     paintFrame(now)
    }
    if(!still)raf=requestAnimationFrame(draw)
   }
   const onVis=()=>{
    if(typeof document!=='undefined'&&document.hidden){
     cancelAnimationFrame(raf);raf=0
    }else if(!still&&!raf){
     lastPaint=0
     raf=requestAnimationFrame(draw)
    }
   }
   const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{size();paintFrame(typeof performance!=='undefined'?performance.now():Date.now())}):null
   ro?.observe(canvas)
   if(typeof document!=='undefined')document.addEventListener('visibilitychange',onVis)
   size()
   draw(started)
   return ()=>{
    cancelAnimationFrame(raf)
    ro?.disconnect()
    if(typeof document!=='undefined')document.removeEventListener('visibilitychange',onVis)
   }
  },[pickerOpen,last,themeKey])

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

  const hasAgentTeam=teamProj!==undefined||nativeTeam.found
  const liveTeamEnabled=teamProj!==undefined?Boolean(teamProj.enabled):nativeTeam.enabled
  const teamEnabled=optimisticTeam!==null?optimisticTeam:liveTeamEnabled
  const cleanNativeTitle=nativeTeam.title&&(!en||!/[\u4e00-\u9fff]/.test(nativeTeam.title))?nativeTeam.title:''
  const teamLabel=cleanNativeTitle||(en?'Agent Team':'智能体团队协作')
  const teamDisabled=busy||teamPending||nativeTeam.disabled
  React.useLayoutEffect(()=>{
   if(optimisticTeam!==null&&liveTeamEnabled===optimisticTeam)setOptimisticTeam(null)
  },[liveTeamEnabled,optimisticTeam])
  const toggleAgentTeam=async e=>{
   e?.stopPropagation?.()
   if(teamDisabled)return
   const next=!teamEnabled
   if(typeof setAgentTeam==='function'&&sessionId){
    setOptimisticTeam(next)
    setTeamPending(true)
    try{
     await setAgentTeam(sessionId,next)
    }catch(err){
     setOptimisticTeam(null)
     reportFailure?.(en?'Could not toggle Agent Team, please retry':'切换智能体团队协作失败，请重试')
    }finally{
     setTeamPending(false)
    }
    return
   }
   if(typeof openPane==='function'){
    openPane({key:'agent-team',title:teamLabel})
    return
   }
   const nativeBtn=panelRef.current?.closest?.('[data-model-menu]')?.querySelector('button[data-model-menu-pane="agent-team"]:not(.tide-team-bolt)')
   nativeBtn?.click?.()
  }
  const canReset=!busy&&defaultIdx>=0&&shown!==defaultIdx
  const resetEffort=e=>{
   e?.stopPropagation?.()
   if(!canReset)return
   chooseEffort(levels[defaultIdx],defaultIdx)
  }

  const boltSvg=on=>h('svg',{width:13,height:13,viewBox:'0 0 16 16',fill:on?'currentColor':'none',stroke:'currentColor',strokeWidth:on?.5:1.45,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   h('path',{d:BOLT_PATH}))
  const resetSvg=()=>h('svg',{width:12,height:12,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',strokeWidth:1.4,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   h('path',{d:RESET_ARC}),h('path',{d:RESET_HEAD}))

  return h('div',{ref:panelRef,className:'tide-model-panel','aria-busy':busy,'data-picking':pickerOpen?'':undefined,'data-peak':isPeak?'':undefined,onKeyDown:onPanelKey},
   pickerOpen
    ?h(React.Fragment,null,
      h('div',{className:'tide-model-head tide-model-head-picking'},
       h('button',{type:'button',className:'tide-model-name',disabled:busy||!canSwitchModel,
        'aria-expanded':canSwitchModel?true:undefined,'aria-label':(en?'Switch model: ':'切换模型：')+modelName,
        onClick:e=>{e.stopPropagation();setPickerOpen(false);setQuery('')}
       },h('span',null,modelName))
      ),
      h('div',{className:'tide-model-picker',role:'listbox','aria-label':en?'Select model':'选择模型',onClick:e=>e.stopPropagation()},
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
     )
    :h(React.Fragment,null,
      h('div',{className:'tide-model-head'},
       h('div',{className:'tide-model-side tide-model-side-left'},
        hasAgentTeam?h('button',{
         type:'button',role:'switch',className:'tide-team-bolt',
         'aria-checked':teamEnabled,
         'data-model-menu-pane':'agent-team',
         'data-team-on':teamEnabled?'true':'false',
         'data-pending':teamPending?'true':undefined,
         disabled:teamDisabled,
         title:teamEnabled?(en?`Disable ${teamLabel}`:`关闭${teamLabel}`):(en?`Enable ${teamLabel}`:`开启${teamLabel}`),
         'aria-label':`${teamLabel} (${teamEnabled?(en?'On':'已开启'):(en?'Off':'已关闭')})`,
         onClick:toggleAgentTeam
        },boltSvg(teamEnabled)):null
       ),
       h('div',{className:'tide-model-center'},
        last>=1?h('span',{className:'tide-level-stage','data-longest':longestEffort,'aria-live':'polite','aria-atomic':true},
         labelSwap?h('span',{key:'out-'+labelSwap.seq,className:'tide-level-outgoing',style:{'--dy':(labelSwap.dir*-3)+'px'},'aria-hidden':true},labelSwap.outgoing):null,
         h('span',{key:'cur-'+shown,className:'tide-level-current',style:{'--dy':((labelSwap?.dir||1)*3)+'px'}},effortName)
        ):null,
        h('button',{type:'button',className:'tide-model-name',disabled:busy||!canSwitchModel,
         'aria-expanded':canSwitchModel?false:undefined,'aria-label':(en?'Switch model: ':'切换模型：')+modelName,
         onClick:e=>{e.stopPropagation();if(canSwitchModel){setPickerOpen(true);setQuery('')}}
        },h('span',null,modelName))
       ),
       h('div',{className:'tide-model-side tide-model-side-right'},
        last>=1&&defaultIdx>=0?h('button',{
         type:'button',className:'tide-effort-reset',
         disabled:!canReset,
         'data-dirty':canReset?'true':'false',
         title:en?`Reset to default (${levels[defaultIdx]?.name||''})`:`恢复默认强度（${levels[defaultIdx]?.name||''}）`,
         'aria-label':en?'Reset effort to default':'恢复默认推理强度',
         onClick:resetEffort
        },resetSvg()):null
       )
      ),
      last>=1
       ?h('div',{className:'tide-model-track',ref:track,role:'slider',tabIndex:0,'aria-disabled':busy,
         'aria-label':en?'Reasoning effort':'推理强度','aria-valuemin':0,'aria-valuemax':last,'aria-valuenow':Math.max(0,shown),
         'aria-valuetext':effortName,'data-dragging':dragging||springing?'':undefined,'data-active':preview!==null?'':undefined,
         'data-peak':isPeak?'':undefined,
         style:{'--pos':position},onPointerDown:start,onPointerMove:move,
         onPointerUp:finish,onPointerCancel:cancel,onLostPointerCapture:cancel,onKeyDown:onKey
        },
         h('div',{className:'tide-model-rail','aria-hidden':true},
          h('div',{className:'tide-model-fill'}),
          h('div',{className:'tide-ultra-fallback'}),
          h('canvas',{ref:pixelCanvas,className:'tide-effort-pixels'}),
          h('div',{className:'tide-model-stops'},levels.map((c,i)=>
           h('span',{key:c.id??i,className:'tide-model-stop',
            'data-default':i===defaultIdx?'':undefined,
            'data-current':i===shown?'':undefined
           })
          ))
         ),
         h('div',{className:'tide-model-knob','aria-hidden':true})
        )
       :h('div',{className:'tide-model-none'},en?'Effort not adjustable for this model':'该模型不支持调节强度')
     )
  )
 }
}
