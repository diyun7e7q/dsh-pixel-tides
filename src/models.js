// Keep provider/model IDs opaque and follow the native picker's provider order.
function modelGroups(groups){
 const rank=id=>id==='deepseek-account'?0:id==='deepseek-official'?1:2
 return [...groups].sort((a,b)=>rank(a.id)-rank(b.id)).map(group=>({
  id:group.id,
  name:group.id==='deepseek-account'?'DeepSeek 账号':group.name||group.id,
  models:group.models.map(model=>{
   const selection={provider:group.id,model:model.id}
   if(model.reasoning?.defaultEffort!==undefined)selection.reasoningEffort=model.reasoning.defaultEffort
   return {name:model.name||model.id,selection,reasoning:model.reasoning}
  })
 }))
}

function modelChoices(groups){
 return modelGroups(groups).flatMap(group=>group.models)
}

const EFFORT_LABELS={none:'关闭',off:'关闭',minimal:'最低',low:'低',medium:'中',high:'高',xhigh:'极高',max:'最高'}

// Offer only the reasoning levels actually exposed by the host for this model.
function effortChoices(choice,currentEffort){
 const reasoning=choice?.reasoning
 if(!reasoning?.efforts?.length)return []
 const {provider,model}=choice.selection
 const hideOff=provider==='deepseek-account'||provider==='deepseek-official'
 const levels=reasoning.efforts.filter(e=>!hideOff||e.id!=='off'||e.id===reasoning.defaultEffort||e.id===currentEffort)
 const result=levels.map(e=>{
  const name=e.name||e.id
  return {
   id:e.id,
   name:EFFORT_LABELS[String(name).toLowerCase()]||name,
   selection:{provider,model,reasoningEffort:e.id}
  }
 })
 if(reasoning.defaultEffort===undefined)result.unshift({id:undefined,name:'默认',selection:{provider,model}})
 return result
}

function sliderPosition(x,width){
 // The 22px star-orb thumb's center stops 11px inside each end of the rail.
 return Math.min(1,Math.max(0,(x-11)/Math.max(1,width-22)))
}

function sameModel(a,b){
 return a?.provider===b?.provider&&a?.model===b?.model
}

const STAR_PATH='M12 1.2 L14 10 L22.8 12 L14 14 L12 22.8 L10 14 L1.2 12 L10 10 Z'
const FILL_GLINTS=[
 {x:'22px',y:'32%',s:8,d:'0s'},
 {x:'64px',y:'68%',s:6,d:'.7s'},
 {x:'108px',y:'34%',s:10,d:'1.4s'},
 {x:'152px',y:'68%',s:7,d:'2.1s'},
 {x:'194px',y:'36%',s:9,d:'2.8s'}
]

// This slot exists only in the native picker's open root pane. DSH owns
// positioning, click-outside dismissal and Esc dismissal. Switching models
// happens inline inside this card so the slider stays open seamlessly.
function mountModelSlider(ctx){
 ctx.inject(['slots','sessions','modelDirectories'],scope=>{
  const name='conversation.input.model.options'
  scope.slots.inject(name,()=>scope.slots.register({
   name,id:'dsh-pixel-tides.slider',order:-10,
   inject:sessionId=>{
    const address=scope.sessions.subagentAddress(sessionId)
    if(address&&address.mode!=='continuable')return {modelDirectory:null}
    return {modelDirectory:scope.modelDirectories.directoryFor(sessionId)}
   }
  },({sessionId,modelDirectory,locked,reportFailure})=>
   modelDirectory?h(ModelSlider,{key:sessionId,directory:modelDirectory,locked,reportFailure}):null))
 })

 function ModelSlider({directory,locked,reportFailure}){
  const store=directory.store
  const state=React.useSyncExternalStore(React.useCallback(fn=>store.subscribe(fn),[store]),()=>store.getSnapshot())
  const groups=React.useMemo(()=>modelGroups(state.groups),[state.groups])
  const choices=React.useMemo(()=>groups.flatMap(g=>g.models),[groups])
  const current=choices.findIndex(c=>sameModel(c.selection,state.current))
  const [optimisticModel,setOptimisticModel]=React.useState(null)
  const choice=(optimisticModel&&choices.find(c=>sameModel(c.selection,optimisticModel)))||choices[current]
  const effort=optimisticModel&&!sameModel(optimisticModel,state.current)
   ?choice?.reasoning?.defaultEffort
   :(state.current?.reasoningEffort??choice?.reasoning?.defaultEffort)
  const levels=React.useMemo(()=>effortChoices(choice,effort),[choice,effort])
  const index=levels.findIndex(c=>c.selection.reasoningEffort===effort)
  const busy=locked||!!state.pending||state.status==='loading'
  const track=React.useRef(null)
  const searchInput=React.useRef(null)
  const drag=React.useRef(null)
  const [preview,setPreview]=React.useState(null)
  const [dragging,setDragging]=React.useState(false)
  const [settling,setSettling]=React.useState(null)
  const [pickerOpen,setPickerOpen]=React.useState(false)
  const [query,setQuery]=React.useState('')

  const last=levels.length-1
  const pending=state.pending&&sameModel(state.pending,choice?.selection)
   ?levels.findIndex(c=>c.selection.reasoningEffort===state.pending.reasoningEffort):-1
  const active=pending>=0?pending:(settling??index)
  const position=preview??(Math.max(0,active)/Math.max(1,last))
  const shown=preview===null?active:Math.round(preview*last)
  const modelName=choice?.name||''
  const effortName=levels[shown]?.name??effort??'中'
  const canSwitchModel=choices.length>1

  function cancel(){
   drag.current=null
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
    reportFailure?.(result.error?.code==='session/writer-held'?'会话正在其他窗口使用':'切换失败，请重试')
   }catch{
    setSettling(null)
    reportFailure?.('切换失败，请重试')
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
    reportFailure?.(result.error?.code==='session/writer-held'?'会话正在其他窗口使用':'切换模型失败，请重试')
   }catch{
    setOptimisticModel(null)
    reportFailure?.('切换模型失败，请重试')
   }
  }

  function positionAt(e){
   const rect=e.currentTarget.getBoundingClientRect()
   return sliderPosition(e.clientX-rect.left,rect.width)
  }
  function start(e){
   if(busy||!e.isPrimary||e.button!==0)return
   e.currentTarget.focus({preventScroll:true})
   e.currentTarget.setPointerCapture?.(e.pointerId)
   drag.current={id:e.pointerId,startX:e.clientX,moved:false}
   setPreview(positionAt(e))
  }
  function move(e){
   if(drag.current?.id!==e.pointerId)return
   if(!drag.current.moved&&Math.abs(e.clientX-drag.current.startX)>2){
    drag.current.moved=true
    setDragging(true)
   }
   setPreview(positionAt(e))
  }
  function finish(e){
   if(drag.current?.id!==e.pointerId)return
   const targetIdx=Math.round(positionAt(e)*last)
   cancel()
   const rect=e.currentTarget.getBoundingClientRect()
   if(e.clientY<rect.top-48||e.clientY>rect.bottom+48)return
   chooseEffort(levels[targetIdx],targetIdx)
  }
  function onKey(e){
   if(e.key==='Escape'&&drag.current!==null){
    cancel()
    e.stopPropagation()
    return
   }
   const base=Math.max(0,active)
   const next={ArrowLeft:base-1,ArrowDown:base-1,ArrowRight:base+1,ArrowUp:base+1,Home:0,End:last}[e.key]
   if(next===undefined||busy)return
   e.preventDefault()
   e.stopPropagation()
   const clamped=Math.max(0,Math.min(last,next))
   chooseEffort(levels[clamped],clamped)
  }
  function onPanelKey(e){
   if(e.key==='Escape'&&pickerOpen){
    e.preventDefault()
    e.stopPropagation()
    setPickerOpen(false)
    setQuery('')
   }
  }

  if(!choice||(last<1&&!canSwitchModel))return null
  const needle=query.trim().toLowerCase()
  const filteredGroups=pickerOpen?groups.map(g=>({
   ...g,
   models:needle?g.models.filter(m=>m.name.toLowerCase().includes(needle)||g.name.toLowerCase().includes(needle)):g.models
  })).filter(g=>g.models.length):[]

  const starSvg=(size,cls,style)=>h('svg',{width:size,height:size,viewBox:'0 0 24 24',className:cls,style,'aria-hidden':true},
   h('path',{d:STAR_PATH,fill:'currentColor'}))

  return h('div',{className:'tide-model-panel','aria-busy':busy,'data-picking':pickerOpen?'':undefined,onKeyDown:onPanelKey},
   h('button',{type:'button',className:'tide-model-name',disabled:busy||!canSwitchModel,
    'aria-expanded':canSwitchModel?pickerOpen:undefined,'aria-label':'切换模型：'+modelName,
    onClick:e=>{e.stopPropagation();if(canSwitchModel){setPickerOpen(v=>!v);setQuery('')}}
   },h('span',null,modelName)),
   pickerOpen
    ?h('div',{className:'tide-model-picker',role:'listbox','aria-label':'选择模型',onClick:e=>e.stopPropagation()},
      choices.length>=6?h('div',{className:'tide-picker-search'},
       h('input',{ref:searchInput,type:'text',value:query,placeholder:'搜索模型...',
        'aria-label':'搜索模型',onChange:e=>setQuery(e.target.value),onKeyDown:e=>e.stopPropagation()})
      ):null,
      h('div',{className:'tide-picker-list'},
       filteredGroups.length
        ?filteredGroups.map(g=>h('div',{key:g.id,className:'tide-picker-group'},
          groups.length>1?h('div',{className:'tide-picker-head'},g.name):null,
          g.models.map(m=>{
           const on=sameModel(m.selection,choice.selection)
           return h('button',{key:g.id+':'+m.selection.model,type:'button',role:'option','aria-selected':on,
            className:'tide-picker-opt','data-selected':on?'':undefined,disabled:busy,
            onClick:e=>selectModel(m,e)
           },
            h('span',{className:'tide-picker-label'},m.name),
            on?starSvg(10,'tide-picker-star'):null
           )
          })
         ))
        :h('div',{className:'tide-picker-empty'},'未找到匹配模型')
      )
     )
    :last>=1
     ?h('div',{className:'tide-model-track',ref:track,role:'slider',tabIndex:0,'aria-disabled':busy,
       'aria-label':'推理强度','aria-valuemin':0,'aria-valuemax':last,'aria-valuenow':Math.max(0,shown),
       'aria-valuetext':effortName,'data-dragging':dragging?'':undefined,'data-active':preview!==null?'':undefined,
       style:{'--pos':position},onPointerDown:start,onPointerMove:move,
       onPointerUp:finish,onPointerCancel:cancel,onLostPointerCapture:cancel,onKeyDown:onKey
      },
       h('div',{className:'tide-model-rail','aria-hidden':true},
        h('div',{className:'tide-model-fill'},
         h('div',{className:'tide-model-glints'},FILL_GLINTS.map((g,i)=>
          starSvg(g.s,'tide-model-glint',{left:g.x,top:g.y,'--delay':g.d})))
        ),
        h('div',{className:'tide-model-stops'},levels.map((c,i)=>{
         const reached=i<=position*last+.001
         return h('span',{key:i,className:'tide-model-stop','data-reached':reached?'':undefined,
          style:{left:i/last*100+'%'}},starSvg(7,'tide-stop-star'))
        }))
       ),
       h('div',{className:'tide-model-knob','aria-hidden':true},starSvg(10,'tide-knob-star')),
       h('div',{className:'tide-model-tip','aria-hidden':true},effortName)
      )
     :h('div',{className:'tide-model-none'},'该模型不支持调节强度')
  )
 }
}
