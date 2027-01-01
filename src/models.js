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
 // The 22px circular thumb's center stops 11px inside each end of the 18px capsule track.
 return Math.min(1,Math.max(0,(x-11)/Math.max(1,width-22)))
}

// Subtle magnetic detent pull near each effort stop without fighting continuous drags.
function effortMagnet(value){
 const delta=value-Math.round(value)
 const dist=Math.abs(delta)
 if(dist<.001||dist>.5)return value
 const t=1-dist/.5
 return value-delta*(.54+.36*t)*t*t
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

const PIN_PATH='M5.5 2.5h5l-.6 4.2L12 9H4l2.1-2.3-.6-4.2ZM8 9v4.5'
const BOLT_PATH='M9.3 1.4L3.5 9.1h4.2L6.4 14.6l6.1-7.8H8.3L9.3 1.4Z'
const RESET_ARC='M4.2 6.2A5.2 5.2 0 1 1 3.8 10.6'
const RESET_HEAD='M2.8 3.6v2.9h2.9'
const NOOP_PROJECTION=()=>undefined

// Mounted inside DSH's native model menu root pane. DSH owns positioning,
// click-outside dismissal and Esc dismissal; switching models stays inline
// inside this card so users can adjust effort right after picking a model.
function mountModelSlider(ctx,useLang){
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
  const searchInput=React.useRef(null)
  const drag=React.useRef(null)
  const [dragStep,setDragStep]=React.useState(null)
  const [dragging,setDragging]=React.useState(false)
  const [settling,setSettling]=React.useState(null)
  const [pickerOpen,setPickerOpen]=React.useState(false)
  const [query,setQuery]=React.useState('')
  const [pins,setPins]=React.useState(loadPins)

  const last=levels.length-1
  const pending=state.pending&&sameModel(state.pending,choice?.selection)
   ?levels.findIndex(c=>c.selection.reasoningEffort===state.pending.reasoningEffort):-1
  const active=pending>=0?pending:(settling??index)
  const shown=dragStep!==null?dragStep:Math.max(0,active)
  const restPos=Math.max(0,active)/Math.max(1,last)
  const isPeak=last>=1&&shown===last&&levels[shown]?.id!==undefined
  const modelName=choice?.name||''
  const effortName=levels[shown]?.name??effort??(en?'Default':'默认')
  const canSwitchModel=choices.length>1

  function setTrackPos(pos){
   track.current?.style?.setProperty?.('--pos',String(pos))
  }
  function cancel(){
   drag.current=null
   setDragging(false)
   setDragStep(null)
   setTrackPos(restPos)
  }
  React.useLayoutEffect(()=>{
   drag.current=null
   setDragging(false)
   setDragStep(null)
   setSettling(null)
  },[levels,busy,index])
  React.useLayoutEffect(()=>{
   if(!drag.current)setTrackPos(restPos)
  },[restPos])
  React.useLayoutEffect(()=>{
   if(optimisticModel&&sameModel(optimisticModel,state.current))setOptimisticModel(null)
  },[state.current,optimisticModel])
  React.useLayoutEffect(()=>{
   if(pickerOpen&&choices.length>=6)searchInput.current?.focus({preventScroll:true})
  },[pickerOpen,choices.length])
  // Mirror DSH's native Agent Team option only when useProjection didn't supply it directly.
  React.useLayoutEffect(()=>{
   if(teamProj!==undefined)return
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
  },[pickerOpen,teamProj])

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
   e.currentTarget.focus({preventScroll:true})
   e.currentTarget.setPointerCapture?.(e.pointerId)
   const pos=positionAt(e)
   const step=Math.max(0,Math.min(last,Math.round(pos*last)))
   drag.current={id:e.pointerId,startX:e.clientX,moved:false,lastPos:pos,step}
   setTrackPos(pos)
   setDragStep(step)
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
   // Direct CSS custom property update: zero React re-renders during continuous pointer motion.
   setTrackPos(pulled)
   const nextStep=Math.max(0,Math.min(last,Math.round(pulled*last)))
   if(nextStep!==drag.current.step){
    drag.current.step=nextStep
    setDragStep(nextStep)
   }
  }
  function finish(e){
   if(drag.current?.id!==e.pointerId)return
   const wasMoved=drag.current.moved
   const startVal=(drag.current.lastPos??positionAt(e))*last
   const rect=e.currentTarget.getBoundingClientRect()
   const outOfBounds=e.clientY<rect.top-48||e.clientY>rect.bottom+48
   drag.current=null
   setDragging(false)
   setDragStep(null)
   if(outOfBounds){setTrackPos(restPos);return}
   const targetIdx=Math.max(0,Math.min(last,Math.round(wasMoved?startVal:positionAt(e)*last)))
   setTrackPos(targetIdx/Math.max(1,last))
   chooseEffort(levels[targetIdx],targetIdx)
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
    }catch{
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

  const boltSvg=on=>h('svg',{width:14,height:14,viewBox:'0 0 16 16',fill:on?'currentColor':'none',stroke:'currentColor',strokeWidth:on?.45:1.5,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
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
         'data-team-on':teamEnabled?'true':'false',
         'data-pending':teamPending?'true':undefined,
         disabled:teamDisabled,
         title:teamEnabled?(en?`Disable ${teamLabel}`:`关闭${teamLabel}`):(en?`Enable ${teamLabel}`:`开启${teamLabel}`),
         'aria-label':`${teamLabel} (${teamEnabled?(en?'On':'已开启'):(en?'Off':'已关闭')})`,
         onClick:toggleAgentTeam
        },boltSvg(teamEnabled)):null
       ),
       h('div',{className:'tide-model-center'},
        last>=1?h('span',{className:'tide-level-current','aria-live':'polite','aria-atomic':true},effortName):null,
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
         'aria-label':en?'Reasoning effort':'推理强度','aria-valuemin':0,'aria-valuemax':last,'aria-valuenow':shown,
         'aria-valuetext':effortName,'data-dragging':dragging?'':undefined,'data-active':dragStep!==null?'':undefined,
         'data-peak':isPeak?'':undefined,
         style:{'--pos':restPos},onPointerDown:start,onPointerMove:move,
         onPointerUp:finish,onPointerCancel:cancel,onLostPointerCapture:cancel,onKeyDown:onKey
        },
         h('div',{className:'tide-model-rail','aria-hidden':true},
          h('div',{className:'tide-model-stops'},levels.map((c,i)=>
           h('span',{key:c.id??i,className:'tide-model-stop',
            'data-default':i===defaultIdx?'':undefined,
            'data-current':i===shown?'':undefined
           })
          )),
          h('div',{className:'tide-model-fill'},
           h('span',{className:'tide-model-stars tide-model-stars-a'}),
           h('span',{className:'tide-model-stars tide-model-stars-b'})
          )
         ),
         h('div',{className:'tide-model-knob-carrier','aria-hidden':true},
          h('div',{className:'tide-model-knob'})
         )
        )
       :h('div',{className:'tide-model-none'},en?'Effort not adjustable for this model':'该模型不支持调节强度')
     )
  )
 }
}
