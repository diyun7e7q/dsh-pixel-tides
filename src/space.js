// Pixel Tides 88-Constellation Living Sky Canvas & Translucent Pixel Water Shimmer
// Synchronizes today's exclusive IAU constellation into the rotating astrolabe dome,
// gently cycles neighboring constellations from the 88-constellation catalog,
// supports progressive star-then-edge reveal, fictional sky easter eggs, and active-chat parallax.
const SKY_PX=2
const COMPANION_DURATION=20 // seconds per gentle companion constellation cycle

function skyHash(n,seed){
 let x=(Math.imul(n|0,0x27d4eb2d)^(seed|0))|0
 x=Math.imul(x^(x>>>15),0x85ebca6b)
 x=Math.imul(x^(x>>>13),0xc2b2ae35)
 return ((x^(x>>>16))>>>0)/4294967296
}

const SKY_THEMES={
 // Dawn (08:00 Clear Morning): Pure White (#ffffff) + cool silver-slate dotted orbits + bright golden morning pixel sun
 dawn:{
  horizonRatio:.85,
  bodyX:.88,bodyY:.17,
  starColors:['#8a99b0','#a8b5c8','#df9824'],
  alphaColor:'#df9824',
  lineColor:'rgba(76,92,116,0.48)',
  chartLine:'rgba(104,118,140,0.40)',
  chartInner:'rgba(70,104,201,0.26)',
  chartLabel:'rgba(68,82,104,0.78)',
  shotColors:['#3559c7','#df9824','#b8c4d6'],
  moonCore:'#f5c249',
  moonRim:'#db8e22',
  eclipseCore:'#243044',
  shimmer:['#e0a030','#aebcd0','#dce4ef'],
  horizonLine:'rgba(110,126,150,0.30)'
 },
 // Dusk (18:30 Golden-Hour): Warm smoked charcoal (#241f1e) + low-horizon orange-gold setting pixel sun + warm amber starlight
 ink:{
  horizonRatio:.85,
  bodyX:.86,bodyY:.76,
  starColors:['#fae3be','#f2b878','#c99670','#8f705c'],
  alphaColor:'#f5bc72',
  lineColor:'rgba(240,180,122,0.42)',
  chartLine:'rgba(228,162,106,0.28)',
  chartInner:'rgba(242,174,108,0.22)',
  chartLabel:'rgba(240,194,148,0.74)',
  shotColors:['#fff0d4','#f2a358','#bd6738','#5e3524'],
  sunBands:['#fae2aa','#f5ba68','#e6863f','#c95c32'],
  moonCore:'#f5c078',
  moonRim:'#d4753a',
  eclipseCore:'#261d1b',
  shimmer:['#f5b562','#df7d3d','#8c4327'],
  horizonLine:'rgba(236,156,94,0.34)'
 },
 // Midnight (00:00 Pure Starfield): Pure Black (#000000) + crisp white pixel starfield & orbits + white pixel crescent moon
 midnight:{
  horizonRatio:.85,
  bodyX:.88,bodyY:.17,
  starColors:['#ffffff','#d8d8d8','#a6a6a6','#ececec'],
  alphaColor:'#ffffff',
  lineColor:'rgba(255,255,255,0.38)',
  chartLine:'rgba(255,255,255,0.26)',
  chartInner:'rgba(255,255,255,0.18)',
  chartLabel:'rgba(235,235,235,0.62)',
  shotColors:['#ffffff','#cccccc','#888888','#444444'],
  moonCore:'#f5f5f5',
  moonRim:'#a8a8a8',
  eclipseCore:'#9c5d49',
  shimmer:['#e6e6e6','#969696','#4a4a4a'],
  horizonLine:'rgba(255,255,255,0.14)'
 }
}

function drawPixelLine(ctx,x0,y0,x1,y1,step,px,progress=1){
 if(progress<=0)return
 const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy)
 if(dist<step)return
 const n=Math.floor(dist/step)
 const limit=Math.max(1,Math.floor(n*Math.min(1,progress)))
 for(let i=1;i<limit;i++){
  const t=i/n
  const x=Math.round((x0+dx*t)/px)*px
  const y=Math.round((y0+dy*t)/px)*px
  ctx.fillRect(x,y,px,px)
 }
}

function drawDottedCircle(ctx,cx,cy,radius,dotStepRad,ticks,angleOffset=0){
 if(radius<14)return
 for(let a=0;a<Math.PI*2;a+=dotStepRad){
  const ang=a+angleOffset
  const x=Math.round(cx+Math.cos(ang)*radius)
  const y=Math.round(cy+Math.sin(ang)*radius)
  ctx.fillRect(x,y,1,1)
 }
 if(ticks){
  const step=Math.PI*2/ticks
  for(let k=0;k<ticks;k++){
   const ang=k*step+angleOffset
   const major=k%6===0
   const len=major?6:3
   const cos=Math.cos(ang),sin=Math.sin(ang)
   for(let d=0;d<len;d++){
    ctx.fillRect(Math.round(cx+cos*(radius-d)),Math.round(cy+sin*(radius-d)),1,1)
   }
  }
 }
}

function drawPixelMoon(ctx,cx,cy,radius,px,core,rimColor,eclipsed,eclipseRim){
 const cols=Math.ceil(radius/px)
 for(let j=-cols;j<=cols;j++){
  for(let i=-cols;i<=cols;i++){
   const x=i*px,y=j*px
   const d=Math.hypot(x,y)
   const cut=Math.hypot(x-radius*.43,y+radius*.08)
   if(d<=radius&&cut>=radius*.86){
    const rim=d>radius-px*1.5||cut<radius*.86+px*1.5
    ctx.fillStyle=eclipsed?(rim?eclipseRim:rimColor):(rim?rimColor:core)
    ctx.fillRect(Math.round(cx+x),Math.round(cy+y),px,px)
   }
  }
 }
}

function drawPixelSun(ctx,cx,cy,radius,px,core,rimColor,time,eclipsed,eclipseCore){
 const cols=Math.ceil(radius/px)
 for(let j=-cols;j<=cols;j++){
  for(let i=-cols;i<=cols;i++){
   const d=Math.hypot(i*px,j*px)
   if(d<=radius){
    const isRim=d>=radius-px*1.35
    if(eclipsed){
     ctx.fillStyle=isRim?core:eclipseCore
    }else{
     ctx.fillStyle=isRim?rimColor:core
    }
    ctx.fillRect(Math.round(cx+i*px),Math.round(cy+j*px),px,px)
   }
  }
 }
 // 12 crisp pixel rays slowly rotating
 ctx.fillStyle=eclipsed?core:rimColor
 const rot=time*.035
 for(let k=0;k<12;k++){
  const a=k*(Math.PI/6)+rot
  const len=k%2===0?8:4
  const r0=radius+3
  for(let d=0;d<len;d+=2){
   ctx.fillRect(Math.round(cx+Math.cos(a)*(r0+d)),Math.round(cy+Math.sin(a)*(r0+d)),1,1)
  }
 }
}

function drawDuskSettingSun(ctx,cx,horizonY,radius,px,bands,time,eclipsed,eclipseCore){
 // 18:30 Golden-Hour pixel setting sun resting just above the pixel horizon line
 // Strictly quantized horizontal atmospheric bands (zero blur, zero neon glow)
 const cy=horizonY-Math.round(radius*.76)
 const cols=Math.ceil(radius/px)
 const baseAlpha=ctx.globalAlpha
 for(let j=-cols;j<=cols;j++){
  const y=cy+j*px
  if(y>=horizonY-1)continue
  const frac=(j+cols)/(cols*2)
  if(frac>.78&&j%2===0&&Math.abs(j)<cols)continue
  const bandIdx=Math.min(bands.length-1,Math.floor(frac*bands.length))
  for(let i=-cols;i<=cols;i++){
   const d=Math.hypot(i*px,j*px)
   if(d<=radius){
    const isRim=d>=radius-px*1.3
    ctx.fillStyle=eclipsed?(isRim?bands[1]:eclipseCore):bands[bandIdx]
    ctx.fillRect(Math.round(cx+i*px),Math.round(y),px,px)
   }
  }
 }
 // Subtle horizontal golden-hour afterglow stipple ticks along the horizon flanking the setting sun
 const span=Math.round(radius*3.4)
 const pulse=.72+.28*Math.sin(time*.65)
 for(let step=1;step<=3;step++){
  const wy=horizonY-step*4
  const half=Math.round(span*(1-step*.22))
  ctx.fillStyle=bands[Math.min(bands.length-1,step)]
  ctx.globalAlpha=baseAlpha*(step===1?.68:step===2?.42:.24)*pulse
  for(let dx=-half;dx<=half;dx+=px*3){
   if(Math.abs(dx)<radius+4)continue
   ctx.fillRect(Math.round(cx+dx),wy,px*2,1)
  }
 }
 ctx.globalAlpha=baseAlpha
}

function drawPixelComet(ctx,width,skyHeight,pal,time,alphaScale){
 // Gentle looping fictional pixel comet across upper right-to-left sky
 const cycle=(time*.042)%1
 const cx=Math.round(width*(1.08-cycle*1.16))
 const cy=Math.round(skyHeight*(.11+cycle*.19))
 if(cx<-40||cx>width+40||cy<8||cy>skyHeight-24)return
 const px=SKY_PX
 for(let i=0;i<16;i++){
  const tx=cx+i*4
  const ty=cy-i*1.6
  const fade=1-i/16
  ctx.fillStyle=pal.shotColors[Math.min(pal.shotColors.length-1,Math.floor(i/4))]
  ctx.globalAlpha=alphaScale*fade*.82
  const sz=i===0?px+1:i<5?px:1
  ctx.fillRect(Math.round(tx/px)*px,Math.round(ty/px)*px,sz,sz)
  if(i>1&&i<11&&i%2===0){
   ctx.globalAlpha=alphaScale*fade*.36
   ctx.fillRect(Math.round((tx+2)/px)*px,Math.round((ty-3)/px)*px,1,1)
   ctx.fillRect(Math.round((tx+3)/px)*px,Math.round((ty+3)/px)*px,1,1)
  }
 }
}

// Project a normalized 0..100 IAU constellation into a target box on the canvas
function projectConstellation(con,boxX,boxY,boxSize){
 if(!con)return null
 return {
  id:con.id,
  zh:con.zh,
  en:con.en,
  ra:con.ra,
  dec:con.dec,
  alpha:con.alpha||0,
  pts:con.stars.map(([nx,ny])=>({
   x:Math.round(boxX+(nx/100)*boxSize),
   y:Math.round(boxY+(ny/100)*boxSize)
  })),
  edges:con.edges||[],
  glow:0
 }
}

function drawStarChart(ctx,width,skyHeight,pal,alphaScale,scrollShift,time,featuredCon,browseOffset){
 const cx=Math.round(width*.77)
 const cy=Math.round(skyHeight*.45)-scrollShift
 const R=Math.round(Math.min(width*.38,skyHeight*.54))
 const tilt=featuredCon?((featuredCon.dec||0)/90)*.09:0
 const outerAngle=time*.014+tilt
 const innerAngle=-time*.022-tilt*1.4
 ctx.fillStyle=pal.chartLine
 ctx.globalAlpha=alphaScale
 // Outer graduated meridian ring (24 RA hour ticks)
 drawDottedCircle(ctx,cx,cy,R,.016,24,outerAngle)
 // Inner counter-rotating celestial tropic ring
 ctx.fillStyle=pal.chartInner||pal.chartLine
 drawDottedCircle(ctx,cx,cy,Math.round(R*.64),.024,12,innerAngle)
 // Polar astrolabe center reticle (minimal crosshair, no AI sparkles)
 ctx.fillStyle=pal.chartLine
 drawDottedCircle(ctx,cx,cy,Math.round(R*.15),.075,4,outerAngle*2)
 ctx.fillRect(cx-6,cy,13,1)
 ctx.fillRect(cx,cy-6,1,13)
 // Cardinal coordinate ticks on outer ring
 const labels=['00h','06h','12h','18h']
 for(let k=0;k<4;k++){
  const ang=-Math.PI/2+k*(Math.PI/2)+outerAngle
  const rx=Math.round(cx+Math.cos(ang)*R)
  const ry=Math.round(cy+Math.sin(ang)*R)
  ctx.fillRect(rx-3,ry,7,1)
  ctx.fillRect(rx,ry-3,1,7)
  if(typeof ctx.fillText==='function'){
   const lx=Math.round(cx+Math.cos(ang)*(R+13))
   const ly=Math.round(cy+Math.sin(ang)*(R+13))
   if(lx>24&&lx<width-24&&ly>16&&ly<skyHeight-10){
    ctx.fillStyle=pal.chartLabel
    ctx.globalAlpha=alphaScale*.78
    ctx.font='9px TidesPixel, ui-monospace, Consolas, monospace'
    ctx.textAlign='center'
    ctx.fillText(labels[k],lx,ly+3)
    ctx.fillStyle=pal.chartLine
    ctx.globalAlpha=alphaScale
   }
  }
 }
 // Subtle galactic ecliptic dotted arc
 const arcSteps=Math.max(76,Math.round(width/10))
 const eclipticPhase=Math.sin(time*.16)*.024+tilt
 for(let i=0;i<=arcSteps;i++){
  const t=i/arcSteps
  const x=Math.round(t*width)
  const y=Math.round(skyHeight*(.76+tilt*.35-(.58+tilt*.5)*t-Math.sin(t*Math.PI)*(.13+eclipticPhase)))-Math.round(scrollShift*.55)
  if(y>4&&y<skyHeight-4){
   ctx.fillRect(x,y,1,1)
   if(i%12===0)ctx.fillRect(x,y-2,1,5)
  }
 }
 // Quiet vertical margin ruler ticks
 for(const mx of [Math.round(width*.05),Math.round(width*.95)]){
  for(let y=20;y<skyHeight-16;y+=8)ctx.fillRect(mx,y,1,1)
  for(let y=52;y<skyHeight-32;y+=76)ctx.fillRect(mx-2,y,5,1)
 }
 // Upper-right telemetry showing featured constellation from 88-constellation catalog
 if(typeof ctx.fillText==='function'&&featuredCon){
  const prefix=browseOffset===0?'今日星象':'巡天星图'
  ctx.fillStyle=pal.chartLabel
  ctx.globalAlpha=alphaScale*.88
  ctx.font='10px TidesPixel, ui-monospace, Consolas, monospace'
  ctx.textAlign='right'
  ctx.fillText(`${prefix} · ${featuredCon.zh} ${featuredCon.en}   ${formatRaDec(featuredCon)}`,width-22,24)
  ctx.textAlign='left'
 }
}

function createSkyScene(width,height,theme,opts={}){
 const pal=SKY_THEMES[theme]||SKY_THEMES.midnight
 const hero=Boolean(opts.hero)
 const showOcean=Boolean(opts.ocean)
 const showChart=opts.starChart!==false
 const horizonY=showOcean?Math.max(180,Math.round(height*(hero?pal.horizonRatio:.86))):height
 const skyHeight=horizonY
 const density=Math.max(.2,Math.min(1.8,(opts.density||55)/55))
 const chatScale=hero?1:Math.max(.2,Math.min(1,(opts.chatLevel||72)/100))
 const skyEvent=opts.skyEvent||null
 const seed=512026+(theme==='ink'?43:theme==='dawn'?19:0)
 const areaScale=(width*skyHeight)/(1180*740)
 const count=Math.round((theme==='dawn'?44:hero?128:106)*density*Math.max(.55,Math.min(1.5,areaScale)))
 const stars=[]
 for(let i=0;i<count;i++){
  const sx=skyHash(i*5+1,seed)*width
  const sy=skyHash(i*5+2,seed)*(skyHeight-14)+6
  const q=skyHash(i*5+3,seed)
  const color=pal.starColors[Math.floor(skyHash(i*5+4,seed)*pal.starColors.length)]
  // Pure crisp pixel dots & squares (strictly NO 4-pointed AI sparkle icons)
  const size=q>.86?2:1
  const depth=.04+skyHash(i*7+1,seed)*.08
  const driftX=(skyHash(i*9+2,seed)-.5)*2.0
  stars.push({x:Math.round(sx),y:Math.round(sy),size,color,depth,driftX,phase:skyHash(i*5+5,seed)*6.28,alpha:.28+skyHash(i*7+3,seed)*.68})
 }

 const catalog=typeof CONSTELLATIONS_88!=='undefined'&&CONSTELLATIONS_88.length?CONSTELLATIONS_88:[]
 const dailyId=opts.dailyConstellation?.id
 const baseIndex=Math.max(0,catalog.findIndex(c=>c.id===dailyId))
 let browseOffset=opts.sectorIndex||0
 let transition=null // {fromIdx,toIdx,start}

 // Focal astrolabe box on the right half (clear of left activity & daily fortune column)
 const mainBoxSize=Math.round(Math.min(width*.31,skyHeight*.48))
 const mainBoxX=Math.round(width*.77-mainBoxSize/2)
 const mainBoxY=Math.round(skyHeight*.45-mainBoxSize/2)

 // Subtle companion box in the lower-left open sky
 const compBoxSize=Math.round(Math.min(width*.16,skyHeight*.25))
 const compBoxX=Math.round(width*.09)
 const compBoxY=Math.round(skyHeight*.60)

 const cacheMain=new Map()
 const cacheComp=new Map()
 const getMain=idx=>{
  const k=((idx%catalog.length)+catalog.length)%catalog.length
  if(!cacheMain.has(k))cacheMain.set(k,projectConstellation(catalog[k],mainBoxX,mainBoxY,mainBoxSize))
  return cacheMain.get(k)
 }
 const getComp=idx=>{
  const k=((idx%catalog.length)+catalog.length)%catalog.length
  if(!cacheComp.has(k))cacheComp.set(k,projectConstellation(catalog[k],compBoxX,compBoxY,compBoxSize))
  return cacheComp.get(k)
 }

 function currentMainIdx(){
  return catalog.length?(baseIndex+browseOffset)%catalog.length:0
 }

 function drawConstellation(ctx,c,time,dt,visibility,starProg,edgeProg,shift,alphaScale,showLabels){
  if(!c||visibility<=.01)return
  if(c.glow>0)c.glow=Math.max(0,c.glow-dt*.5)
  const driftX=Math.round(Math.sin(time*.13)*3)
  const driftY=Math.round(Math.cos(time*.09)*2)
  // 1. Progressive dotted constellation lines (emerge as stars light up)
  if(edgeProg>0){
   ctx.fillStyle=pal.lineColor
   ctx.globalAlpha=(.88+c.glow*.8)*alphaScale*visibility
   const totalEdges=c.edges.length
   for(let ei=0;ei<totalEdges;ei++){
    const [a,b]=c.edges[ei]
    const ep=Math.max(0,Math.min(1,edgeProg*totalEdges-ei))
    if(ep<=0)continue
    const x1=c.pts[a].x+driftX,y1=c.pts[a].y-shift+driftY
    const x2=c.pts[b].x+driftX,y2=c.pts[b].y-shift+driftY
    if(y1<4&&y2<4)continue
    if(y1>skyHeight-4&&y2>skyHeight-4)continue
    drawPixelLine(ctx,x1,y1,x2,y2,5,1,ep)
   }
   // Subtle gliding light bead along constellation edges once fully traced
   if(edgeProg>=.98&&totalEdges>0&&time>0){
    const cyc=(time*.24)%totalEdges
    const ei=Math.floor(cyc)
    const frac=cyc-ei
    const [ea,eb]=c.edges[ei]
    const bx0=Math.round(c.pts[ea].x+(c.pts[eb].x-c.pts[ea].x)*frac)+driftX
    const by0=Math.round(c.pts[ea].y+(c.pts[eb].y-c.pts[ea].y)*frac)-shift+driftY
    if(by0>6&&by0<skyHeight-6){
     ctx.fillStyle=pal.alphaColor
     ctx.globalAlpha=.65*alphaScale*visibility
     ctx.fillRect(bx0,by0,2,2)
    }
   }
  }
  // 2. Crisp pixel star nodes lighting up sequentially
  const totalStars=c.pts.length
  for(let i=0;i<totalStars;i++){
   const sp=Math.max(0,Math.min(1,starProg*totalStars-i*.65))
   if(sp<=0)continue
   const pt=c.pts[i]
   const px0=pt.x+driftX,py=pt.y-shift+driftY
   if(py<6||py>skyHeight-6)continue
   const isAlpha=i===c.alpha
   const tw=.76+.24*Math.sin(time*1.3+i*1.1)
   ctx.globalAlpha=Math.min(1,((isAlpha?.96:.78)+c.glow*.4)*tw*alphaScale*visibility*sp)
   ctx.fillStyle=isAlpha?pal.alphaColor:pal.starColors[0]
   if(isAlpha){
    ctx.fillRect(px0-1,py-1,3,3)
    if(showChart){
     ctx.fillStyle=pal.chartLine
     ctx.globalAlpha=(.9+c.glow*.6)*alphaScale*visibility*sp
     drawDottedCircle(ctx,px0,py,7,.52,0,time*.22)
    }
   }else{
    ctx.fillRect(px0-1,py-1,2,2)
   }
  }
  // 3. Minimal clean Chinese + English label beside alpha star
  if(showLabels&&showChart&&typeof ctx.fillText==='function'){
   const anchor=c.pts[c.alpha]||c.pts[0]
   const lx=anchor.x+driftX,ly=anchor.y-shift+driftY
   if(ly>18&&ly<skyHeight-14){
    ctx.fillStyle=pal.chartLabel
    ctx.globalAlpha=Math.min(1,(.80+c.glow*.6)*alphaScale*visibility*Math.min(1,starProg*2))
    ctx.font='10px TidesPixel, ui-monospace, Consolas, monospace'
    ctx.textAlign='left'
    ctx.fillText(`${c.zh} · ${c.en}`,lx+11,ly-4)
   }
  }
 }

 return {
  horizonY,
  sectorIndex(){return browseOffset},
  featuredConstellation(){return catalog[currentMainIdx()]||null},
  nextSector(time=0){
   if(!catalog.length)return {index:0,code:''}
   const prev=currentMainIdx()
   browseOffset=(browseOffset+1)%catalog.length
   const next=currentMainIdx()
   transition={fromIdx:prev,toIdx:next,start:time}
   return {index:browseOffset,code:catalog[next].zh}
  },
  pulseNear(cx,cy){
   for(const c of [getMain(currentMainIdx())]){
    if(!c)continue
    for(const pt of c.pts){
     if(Math.hypot(pt.x-cx,pt.y-cy)<175){c.glow=1;break}
    }
   }
  },
  draw(ctx,time,dt,shots,bursts,scrollY=0,isStatic=false){
   const px=SKY_PX
   const wrapY=y=>{
    const m=skyHeight-10
    if(m<=20)return y
    return ((((y-5)%m)+m)%m)+5
   }
   const wrapX=x=>(((x%width)+width)%width)
   const chartShift=hero?0:Math.round((scrollY*.028)%Math.max(80,skyHeight*.28))
   const mainIdx=currentMainIdx()
   const mainCon=catalog[mainIdx]||null

   // 1. Living Rotating Celestial Astrolabe & Dotted Orbits
   if(showChart){
    drawStarChart(ctx,width,skyHeight,pal,chatScale*(theme==='dawn'?.96:1),chartShift,time,mainCon,browseOffset)
   }
   // 2. Crisp Pixel Starfield (pure dots & squares, zero AI sparkles)
   const starAlphaBase=(theme==='dawn'?.62:.92)*chatScale
   for(let i=0;i<stars.length;i++){
    const s=stars[i]
    const twinkle=isStatic?1:(.58+.42*Math.sin(time*1.25+s.phase))
    ctx.globalAlpha=starAlphaBase*s.alpha*twinkle
    ctx.fillStyle=s.color
    const sx=Math.round(wrapX(s.x+time*s.driftX*.4))
    const sy=hero||!scrollY?s.y:Math.round(wrapY(s.y-scrollY*s.depth))
    ctx.fillRect(sx,sy,s.size,s.size)
   }
   // 3. Synchronized Daily Exclusive Constellation (stars light up first, edges trace smoothly) + Cycling Companion
   if(opts.constellations&&catalog.length){
    const shift=hero?0:Math.round((scrollY*.035)%Math.max(80,skyHeight*.32))
    const cScale=chatScale*(theme==='dawn'?.94:1)
    if(transition&&!isStatic){
     const prog=(time-transition.start)/1.25
     if(prog>=0&&prog<1){
      const eased=prog*prog*(3-2*prog)
      drawConstellation(ctx,getMain(transition.fromIdx),time,dt,1-eased,1,1,shift,cScale,true)
      drawConstellation(ctx,getMain(transition.toIdx),time,dt,eased,Math.min(1,prog*1.6),Math.max(0,(prog-.18)/.82),shift,cScale,true)
     }else{
      transition=null
      drawConstellation(ctx,getMain(mainIdx),time,dt,1,1,1,shift,cScale,true)
     }
    }else{
     // Initial entrance reveal: stars light up over 0..0.9s, edges trace over 0.35..1.9s
     const starProg=isStatic?1:Math.min(1,Math.max(.35,time/.9))
     const edgeProg=isStatic?1:Math.min(1,Math.max(0,(time-.3)/1.6))
     drawConstellation(ctx,getMain(mainIdx),time,dt,1,starProg,edgeProg,shift,cScale,true)
    }
    // Gentle cycling companion constellation in lower-left open margin
    if(width>880){
     const rawComp=isStatic?0:(time/COMPANION_DURATION)
     const compStep=Math.floor(rawComp)
     const compLocal=rawComp-compStep
     const compIdx=(mainIdx+17+compStep*7)%catalog.length
     const compFade=isStatic?.52:(compLocal<.14?compLocal/.14:compLocal>.86?(1-compLocal)/.14:1)*.52
     const compStarProg=isStatic?1:Math.min(1,compLocal/.14)
     const compEdgeProg=isStatic?1:Math.min(1,Math.max(0,(compLocal-.05)/.20))
     drawConstellation(ctx,getComp(compIdx),time,dt,compFade,compStarProg,compEdgeProg,shift,cScale*.8,false)
    }
   }
   // 4. Celestial Body (High Pixel Sun on Dawn; Low Horizon Golden-Hour Setting Sun on Dusk; White Crescent Moon on Midnight)
   const bx=Math.round(width*(hero?.85:pal.bodyX))
   const by=Math.round(skyHeight*(hero?.19:pal.bodyY))
   if(opts.bodies){
    ctx.globalAlpha=(theme==='dawn'?.90:theme==='ink'?.94:.94)*(hero?1:Math.min(.84,chatScale*.95))
    if(theme==='dawn'){
     const r=Math.min(hero?19:14,Math.max(12,Math.round(Math.min(width,height)*(hero?.021:.016))))
     drawPixelSun(ctx,bx,by,r,px,pal.moonCore,pal.moonRim,time,skyEvent==='solar_eclipse',pal.eclipseCore)
    }else if(theme==='ink'){
     const r=Math.min(hero?30:22,Math.max(18,Math.round(Math.min(width,height)*(hero?.033:.024))))
     drawDuskSettingSun(ctx,bx,horizonY,r,px,pal.sunBands,time,skyEvent==='solar_eclipse'||skyEvent==='lunar_eclipse',pal.eclipseCore)
    }else{
     const r=Math.min(hero?26:20,Math.max(15,Math.round(Math.min(width,height)*(hero?.028:.022))))
     drawPixelMoon(ctx,bx,by,r,px,pal.moonCore,pal.moonRim,skyEvent==='lunar_eclipse',pal.eclipseCore)
    }
   }
   // 4b. Rare Fictional Pixel Comet Easter Egg
   if(skyEvent==='comet'&&!isStatic){
    drawPixelComet(ctx,width,skyHeight,pal,time,chatScale)
   }
   // 5. Crisp Pixel Shooting Stars
   if(shots.length){
    for(let s=shots.length-1;s>=0;s--){
     const shot=shots[s]
     const age=time-shot.born
     if(age>=shot.life){shots.splice(s,1);continue}
     const fade=Math.min(1,age/(.18*shot.life))*Math.min(1,(shot.life-age)/(.35*shot.life))
     const speed=Math.hypot(shot.vx,shot.vy)
     for(let i=0;i<14;i++){
      const at=age-(i*6)/speed
      if(at<0)continue
      const x=Math.round((shot.x+shot.vx*at)/px)*px
      const y=Math.round((shot.y+shot.vy*at)/px)*px
      if(showOcean&&y>=horizonY)continue
      const col=pal.shotColors[Math.min(pal.shotColors.length-1,Math.floor(i/4))]
      ctx.fillStyle=col
      ctx.globalAlpha=fade*(1-i/15)*(theme==='dawn'?.78:.92)*Math.max(.55,chatScale)
      const sz=i===0?px+1:i<5?px:1
      ctx.fillRect(x,y,sz,sz)
     }
    }
   }
   // 6. Click Coordinate Reticle Pulse
   if(bursts.length){
    for(let b=bursts.length-1;b>=0;b--){
     const burst=bursts[b]
     const age=time-burst.born
     if(age>.75){bursts.splice(b,1);continue}
     const p=age/.75
     ctx.globalAlpha=(1-p)*(theme==='dawn'?.62:.85)*Math.max(.55,chatScale)
     ctx.fillStyle=pal.shotColors[0]
     if(showChart)drawDottedCircle(ctx,burst.x,burst.y,Math.round(6+p*26),.24,4,p*1.1)
     for(let k=0;k<8;k++){
      const ang=(k*Math.PI)/4
      const dist=5+p*20
      const x=Math.round((burst.x+Math.cos(ang)*dist)/px)*px
      const y=Math.round((burst.y+Math.sin(ang)*dist)/px)*px
      ctx.fillRect(x,y,px,px)
     }
    }
   }
   // 7. Minimalist Pixel Water Shimmer
   if(showOcean){
    const seaH=height-horizonY
    const wp=3
    const oceanAlpha=hero?1:chatScale*.76
    ctx.fillStyle=pal.horizonLine
    ctx.globalAlpha=oceanAlpha
    for(let x=0;x<width;x+=wp*6){
     const wave=Math.sin(x*.014+time*.75)
     if(wave>-.25){
      const len=wave>.45?wp*4:wp*2
      ctx.fillRect(x,horizonY,len,1)
     }
    }
    if(opts.bodies){
     const rows=Math.min(hero?(theme==='ink'?11:9):6,Math.floor((seaH-10)/(theme==='ink'?8:9)))
     for(let r=0;r<rows;r++){
      const ry=horizonY+6+r*(theme==='ink'?8:9)
      const taper=1-r/(rows+1.5)
      const baseW=Math.max(wp*2,(theme==='ink'?74:theme==='dawn'?44:52)*taper)
      const drift=Math.round(Math.sin(time*1.65+r*1.25)*7/wp)*wp
      const w=Math.max(wp*2,Math.round((baseW+Math.sin(time*1.3+r*2.0)*8)/wp)*wp)
      ctx.fillStyle=pal.shimmer[Math.min(pal.shimmer.length-1,Math.floor(r/(theme==='ink'?3.6:3)))]
      ctx.globalAlpha=(theme==='ink'?.76:theme==='dawn'?.54:.60)*taper*taper*oceanAlpha
      ctx.fillRect(Math.round((bx-w/2+drift)/wp)*wp,ry,w,2)
     }
    }
    const usableH=Math.max(12,seaH-42)
    for(let i=0;i<20;i++){
     const frac=skyHash(i*13+5,seed)
     const sy=horizonY+6+Math.round((frac*usableH)/6)*6
     const baseX=skyHash(i*13+2,seed)*width
     const shift=Math.sin(time*.8+i*1.7)*7
     const sx=Math.round((baseX+shift)/wp)*wp
     const tw=.35+.65*Math.max(0,Math.sin(time*1.35+i*2.1))
     const fadeY=1-frac*.75
     const segW=skyHash(i*13+9,seed)>.6?wp*5:wp*3
     ctx.fillStyle=pal.shimmer[i%pal.shimmer.length]
     ctx.globalAlpha=(theme==='dawn'?.26:.24)*tw*fadeY*oceanAlpha
     ctx.fillRect(sx,sy,segW,1)
    }
   }
   ctx.globalAlpha=1
  }
 }
}

function spawnShootingStar(width,height,clickX,clickY){
 const speed=440+200*Math.random()
 const fromClick=typeof clickX==='number'&&typeof clickY==='number'
 const incoming=!fromClick||Math.random()<.7
 const direction=fromClick?(Math.random()<.5?1:-1):-1
 const targetX=fromClick?clickX:width*(.32+Math.random()*.48)
 const targetY=fromClick?clickY:height*(.14+Math.random()*.38)
 const startX=incoming?(direction>0?-36:width+36):targetX
 const distance=Math.abs(startX-targetX)
 let angle=(22+24*Math.random())*Math.PI/180
 if(incoming&&targetY-distance*Math.tan(angle)<10){
  angle=Math.max(Math.PI/18,Math.atan(Math.max(8,targetY-10)/Math.max(40,distance)))
 }
 return {
  x:startX,
  y:targetY-distance*Math.tan(angle),
  vx:direction*speed*Math.cos(angle),
  vy:speed*Math.sin(angle),
  life:incoming?2.0:1.35,
  born:0
 }
}
