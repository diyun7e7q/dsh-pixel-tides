// Pixel Tides v2.0 — Crisp Minimalist 3-Tier Living Starfield, Pixel Sun/Moon & Water Shimmer
// Dual Themes Only: Pure Black OLED (midnight, default) & Pure White Minimalist (dawn, zero high-sat blue).
// Aesthetic discipline: razor-sharp pinpoint stars, needle-thin optical crosshair spikes, whisper-clean
// exponential alpha sheen (NEVER muddy circular blobs on every star), fading hairline edges, and airy sky space.
const SKY_PX=2
const WORK_GLINT_OFFSETS=[[-44,22],[32,-24],[52,13]]

function skyHash(n,seed){
 let x=(Math.imul(n|0,0x27d4eb2d)^(seed|0))|0
 x=Math.imul(x^(x>>>15),0x85ebca6b)
 x=Math.imul(x^(x>>>13),0xc2b2ae35)
 return ((x^(x>>>16))>>>0)/4294967296
}

const SKY_THEMES={
 // Pure Black OLED (#000000) — razor-sharp luminance & needle-spike hierarchy
 midnight:{
  horizonRatio:.85,
  bodyX:.88,bodyY:.16,
  bgStars:['#ffffff','#d4d8e0','#8f96a3','#5c626e'],
  shotColors:['#ffffff','#c0c6d0','#707784','#363a42'],
  moonCore:'#f4f5f7',
  moonRim:'#a4aab4',
  workLight:'rgba(138,182,238,0.40)',
  glint:'#c2ddff',
  shimmer:['#e2e5ea','#8a909b','#40444d'],
  horizonLine:'rgba(255,255,255,0.14)',
  telemetry:'rgba(196,204,218,0.78)',
  tiers:{
   // Tier 1: Quiet refined deep-sky pinpoints
   1:{
    core:'#9aa2af',alphaCore:'#d4dbe6',
    spike:'rgba(212,219,230,0.44)',subSpike:null,
    haloInner:'rgba(200,210,226,0.14)',haloOuter:null,
    lineEnd:'rgba(168,176,190,0.28)',lineMid:'rgba(168,176,190,0.08)',
    dust:['rgba(188,196,210,0.24)','rgba(148,156,170,0.16)'],
    label:'rgba(184,192,206,0.84)',
    lineW:.70,starMin:.85,starMax:1.25,alphaR:1.65,
    spikeLen:6,secSpikeLen:0,haloR:5.5,outerHaloR:0,
    dustCount:4,breathPeriod:11.0,breathAmp:.10
   },
   // Tier 2: Zodiac 12 — crisp luminous silver-white pinpoints + needle crosshair on primary stars
   2:{
    core:'#dce4f0',alphaCore:'#ffffff',
    spike:'rgba(244,248,255,0.88)',subSpike:'rgba(208,220,238,0.34)',
    haloInner:'rgba(220,232,248,0.26)',haloOuter:null,
    lineEnd:'rgba(224,234,248,0.52)',lineMid:'rgba(204,216,234,0.14)',
    dust:['rgba(232,240,252,0.42)','rgba(186,200,220,0.24)'],
    label:'rgba(224,232,244,0.78)',
    lineW:.85,starMin:1.10,starMax:1.65,alphaR:2.20,
    spikeLen:15,secSpikeLen:5.5,haloR:11,outerHaloR:0,
    dustCount:9,breathPeriod:7.4,breathAmp:.16
   },
   // Tier 3: Natal Peak — pure radiant core, razor-long crosshair spikes, delicate silver-champagne alpha sheen
   3:{
    core:'#f3eee4',alphaCore:'#ffffff',
    spike:'rgba(255,255,255,0.96)',subSpike:'rgba(234,216,182,0.54)',
    haloInner:'rgba(255,255,255,0.34)',haloOuter:'rgba(224,202,162,0.22)',
    lineEnd:'rgba(255,251,242,0.68)',lineMid:'rgba(232,216,188,0.20)',
    dust:['rgba(255,252,244,0.56)','rgba(230,210,172,0.42)'],
    label:'rgba(244,234,214,0.90)',
    lineW:1.0,starMin:1.30,starMax:1.95,alphaR:2.75,
    spikeLen:23,secSpikeLen:9.5,haloR:11,outerHaloR:21,
    dustCount:14,breathPeriod:5.6,breathAmp:.22
   }
  }
 },
 // Pure White Minimalist (#ffffff) — razor-crisp engraving feel, ZERO muddy gray balls, ZERO bright blue
 dawn:{
  horizonRatio:.85,
  bodyX:.88,bodyY:.16,
  bgStars:['#adb4be','#c4cad2','#9aa2ad','#d2d7de'],
  shotColors:['#3a414d','#868e9c','#c6ccd4'],
  sunCore:'#dec89a',
  sunRim:'#bfa46f',
  workLight:'rgba(219,165,76,0.46)',
  glint:'#a57b39',
  shimmer:['#d4c29a','#bec5cf','#dfe3e8'],
  horizonLine:'rgba(124,132,144,0.24)',
  telemetry:'rgba(64,72,86,0.90)',
  tiers:{
   // Tier 1: Mist silver-gray pinpoints (雾银灰)
   1:{
    core:'#a4acb8',alphaCore:'#7d8694',
    spike:'rgba(125,134,148,0.42)',subSpike:null,
    haloInner:'rgba(156,164,176,0.12)',haloOuter:null,
    lineEnd:'rgba(148,156,168,0.34)',lineMid:'rgba(148,156,168,0.10)',
    dust:['rgba(152,160,172,0.28)','rgba(176,182,192,0.18)'],
    label:'rgba(68,76,90,0.92)',
    lineW:.70,starMin:.85,starMax:1.25,alphaR:1.65,
    spikeLen:6,secSpikeLen:0,haloR:5.5,outerHaloR:0,
    dustCount:4,breathPeriod:11.0,breathAmp:.10
   },
   // Tier 2: Zodiac 12 — crisp cool ink slate pinpoints + subtle pale silver alpha sheen + razor hairline spikes
   2:{
    core:'#4b5563',alphaCore:'#262d38',
    spike:'rgba(38,45,56,0.78)',subSpike:'rgba(112,122,138,0.34)',
    haloInner:'rgba(154,164,180,0.24)',haloOuter:null,
    lineEnd:'rgba(62,71,84,0.52)',lineMid:'rgba(116,126,140,0.14)',
    dust:['rgba(104,114,128,0.38)','rgba(148,156,168,0.24)'],
    label:'rgba(48,56,68,0.82)',
    lineW:.85,starMin:1.10,starMax:1.65,alphaR:2.20,
    spikeLen:15,secSpikeLen:5.5,haloR:11,outerHaloR:0,
    dustCount:9,breathPeriod:7.4,breathAmp:.16
   },
   // Tier 3: Natal Peak — ink-black core + restrained champagne gold/silver exponential alpha sheen + crisp spikes
   3:{
    core:'#1f242c',alphaCore:'#101318',
    spike:'rgba(16,19,24,0.90)',subSpike:'rgba(176,148,96,0.60)',
    haloInner:'rgba(156,164,176,0.28)',haloOuter:'rgba(194,166,112,0.26)',
    lineEnd:'rgba(24,28,34,0.64)',lineMid:'rgba(166,144,102,0.22)',
    dust:['rgba(176,152,106,0.48)','rgba(110,118,132,0.32)'],
    label:'rgba(20,24,30,0.88)',
    lineW:1.0,starMin:1.30,starMax:1.95,alphaR:2.75,
    spikeLen:22,secSpikeLen:9.5,haloR:11,outerHaloR:21,
    dustCount:14,breathPeriod:5.6,breathAmp:.22
   }
  }
 }
}

function drawPixelMoon(ctx,cx,cy,radius,px,core,rimColor){
 const cols=Math.ceil(radius/px)
 for(let j=-cols;j<=cols;j++){
  for(let i=-cols;i<=cols;i++){
   const x=i*px,y=j*px
   const d=Math.hypot(x,y)
   const cut=Math.hypot(x-radius*.43,y+radius*.08)
   if(d<=radius&&cut>=radius*.86){
    const rim=d>radius-px*1.5||cut<radius*.86+px*1.5
    ctx.fillStyle=rim?rimColor:core
    ctx.fillRect(Math.round(cx+x),Math.round(cy+y),px,px)
   }
  }
 }
}

function drawPixelSun(ctx,cx,cy,radius,px,core,rimColor,time){
 const cols=Math.ceil(radius/px)
 for(let j=-cols;j<=cols;j++){
  for(let i=-cols;i<=cols;i++){
   const d=Math.hypot(i*px,j*px)
   if(d<=radius){
    const isRim=d>=radius-px*1.35
    ctx.fillStyle=isRim?rimColor:core
    ctx.fillRect(Math.round(cx+i*px),Math.round(cy+j*px),px,px)
   }
  }
 }
 ctx.fillStyle=rimColor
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

// Parse rgba() to scale alpha smoothly for true exponential light falloff (zero flat muddy circles)
function withScaledAlpha(rgbaStr,factor){
 const m=rgbaStr&&rgbaStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
 if(!m)return rgbaStr
 const a=Math.max(0,Math.min(1,(m[4]!==undefined?parseFloat(m[4]):1)*factor))
 return `rgba(${m[1]},${m[2]},${m[3]},${a.toFixed(3)})`
}

// True exponential optical sheen (concentrated near center, feathers seamlessly to zero with zero visible disc edge)
function drawOpticalSheen(ctx,x,y,radius,color,alpha){
 if(radius<=1||!color||alpha<=.005)return
 if(typeof ctx.createRadialGradient==='function'&&typeof ctx.beginPath==='function'&&typeof ctx.arc==='function'){
  const prev=ctx.globalAlpha
  ctx.globalAlpha=alpha
  const g=ctx.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color)
  g.addColorStop(0.22,withScaledAlpha(color,0.42))
  g.addColorStop(0.55,withScaledAlpha(color,0.10))
  g.addColorStop(1,withScaledAlpha(color,0))
  ctx.fillStyle=g
  ctx.beginPath()
  ctx.arc(x,y,radius,0,Math.PI*2)
  ctx.fill()
  ctx.globalAlpha=prev
 }else{
  const prev=ctx.globalAlpha
  ctx.globalAlpha=alpha*.35
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x-2),Math.round(y-2),4,4)
  ctx.globalAlpha=prev
 }
}

// Needle-thin optical crosshair diffraction spikes (watchmaker precision, crisp jewel-like glint)
function drawNeedleSpikes(ctx,x,y,len,color,alpha,diagLen=0,diagColor=null){
 if(len<=1.5||alpha<=.01)return
 const prev=ctx.globalAlpha
 if(typeof ctx.createLinearGradient==='function'&&typeof ctx.beginPath==='function'&&typeof ctx.moveTo==='function'){
  const drawAxis=(dx,dy,l,col,w)=>{
   const g=ctx.createLinearGradient(x-dx*l,y-dy*l,x+dx*l,y+dy*l)
   g.addColorStop(0,withScaledAlpha(col,0))
   g.addColorStop(0.32,withScaledAlpha(col,0.30))
   g.addColorStop(0.50,col)
   g.addColorStop(0.68,withScaledAlpha(col,0.30))
   g.addColorStop(1,withScaledAlpha(col,0))
   ctx.strokeStyle=g
   ctx.lineWidth=w
   ctx.beginPath()
   ctx.moveTo(x-dx*l,y-dy*l)
   ctx.lineTo(x+dx*l,y+dy*l)
   ctx.stroke()
  }
  ctx.globalAlpha=alpha
  drawAxis(1,0,len,color,.82)
  drawAxis(0,1,len,color,.82)
  if(diagLen>1.5){
   const d=Math.SQRT1_2
   ctx.globalAlpha=alpha*.75
   drawAxis(d,d,diagLen,diagColor||color,.65)
   drawAxis(d,-d,diagLen,diagColor||color,.65)
  }
 }else{
  ctx.fillStyle=color
  ctx.globalAlpha=alpha
  const l=Math.round(len)
  ctx.fillRect(Math.round(x-l),Math.round(y),l*2+1,1)
  ctx.fillRect(Math.round(x),Math.round(y-l),1,l*2+1)
 }
 ctx.globalAlpha=prev
}

// Crisp hairline constellation edge that fades gracefully toward midpoint while keeping generous gap around star pinpoints
function drawFadingEdge(ctx,x0,y0,x1,y1,lineW,endCol,midCol,gap,alpha,progress=1){
 if(progress<=0||alpha<=.01)return
 const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy)
 if(dist<=gap*2+2)return
 const ux=dx/dist,uy=dy/dist
 const sx=x0+ux*gap,sy=y0+uy*gap
 const fullLen=dist-gap*2
 const ex=sx+ux*fullLen*Math.min(1,progress)
 const ey=sy+uy*fullLen*Math.min(1,progress)
 const prev=ctx.globalAlpha
 ctx.globalAlpha=alpha
 if(typeof ctx.createLinearGradient==='function'&&typeof ctx.beginPath==='function'&&typeof ctx.moveTo==='function'){
  const g=ctx.createLinearGradient(sx,sy,ex,ey)
  g.addColorStop(0,endCol)
  g.addColorStop(0.5,midCol)
  g.addColorStop(1,endCol)
  ctx.strokeStyle=g
  ctx.lineWidth=lineW
  ctx.beginPath()
  ctx.moveTo(sx,sy)
  ctx.lineTo(ex,ey)
  ctx.stroke()
 }else{
  ctx.fillStyle=endCol
  const steps=Math.max(2,Math.floor(fullLen/5))
  const lim=Math.max(1,Math.floor(steps*Math.min(1,progress)))
  for(let i=1;i<=lim;i++){
   const t=i/(steps+1)
   ctx.fillRect(Math.round(sx+(ex-sx)*t),Math.round(sy+(ey-sy)*t),1,1)
  }
 }
 ctx.globalAlpha=prev
}

function drawStarCore(ctx,x,y,r,color,alpha){
 const prev=ctx.globalAlpha
 ctx.globalAlpha=alpha
 ctx.fillStyle=color
 if(typeof ctx.beginPath==='function'&&typeof ctx.arc==='function'){
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
 }else{
  const sz=Math.max(1,Math.round(r*2))
  ctx.fillRect(Math.round(x-r),Math.round(y-r),sz,sz)
 }
 ctx.globalAlpha=prev
}

// Project constellation geometry + identify top-2 brightest stars (so only primary stars get optical spikes/sheen, never every dot!)
function projectTierConstellation(con,tier,cx,cy,boxSize,seedOffset,isFeatured=false){
 if(!con)return null
 const boxX=cx-boxSize/2
 const boxY=cy-boxSize/2
 const mags=con.mags||con.stars.map((_,i)=>i===con.alpha?1:0.50)
 const pts=con.stars.map(([nx,ny],i)=>({
  x:boxX+(nx/100)*boxSize,
  y:boxY+(ny/100)*boxSize,
  mag:mags[i]??(i===con.alpha?1:0.50),
  phase:skyHash(i*17+seedOffset,901)*Math.PI*2
 }))
 // Find the 2nd brightest non-alpha star index (must be visually separated from alpha so spikes never collide)
 const alphaIdx=con.alpha||0
 const alphaPt=pts[alphaIdx]||pts[0]
 let betaIdx=-1,betaMag=-1
 for(let i=0;i<pts.length;i++){
  if(i===alphaIdx)continue
  if(alphaPt&&Math.hypot(pts[i].x-alphaPt.x,pts[i].y-alphaPt.y)<boxSize*.18)continue
  if(pts[i].mag>betaMag){betaMag=pts[i].mag;betaIdx=i}
 }
 const edges=con.edges||[]
 const dustCount=tier===3?14:tier===2?9:4
 const dust=[]
 for(let i=0;i<dustCount;i++){
  let bx=cx,by=cy
  if(edges.length>0){
   const [ai,bi]=edges[i%edges.length]
   const a=pts[ai],b=pts[bi]
   if(a&&b){
    const t=skyHash(i*31+seedOffset,331)
    bx=a.x+(b.x-a.x)*t
    by=a.y+(b.y-a.y)*t
   }
  }
  const spread=tier===3?boxSize*.16:tier===2?boxSize*.14:boxSize*.11
  const ang=skyHash(i*23+seedOffset,547)*Math.PI*2
  const rad=(0.35+skyHash(i*29+seedOffset,719)*0.65)*spread
  dust.push({
   x:bx+Math.cos(ang)*rad,
   y:by+Math.sin(ang)*rad,
   size:1,
   drift:(skyHash(i*19+seedOffset,419)-.5)*2.8,
   phase:skyHash(i*37+seedOffset,223)*Math.PI*2,
   colorIdx:i%2
  })
 }
 return {
  id:con.id,
  zh:con.zh,
  en:con.en,
  ra:con.ra,
  dec:con.dec,
  alpha:alphaIdx,
  beta:betaIdx,
  tier,
  isFeatured,
  cx,cy,boxSize,
  pts,edges,dust,
  phase:skyHash(seedOffset*41+3,613)*Math.PI*2,
  glow:0
 }
}

// Companions sway on two slow, incommensurate oscillations with a barely perceptible tilt,
// like constellations suspended in still water. The daily focal star keeps its original anchor.
function constellationFloat(node,time){
 if(node.isFeatured){
  return {
   x:Math.sin(time*.11+node.phase)*(node.tier===3?2.2:1.6),
   y:Math.cos(time*.08+node.phase)*(node.tier===3?1.6:1.2),
   angle:0
  }
 }
 const near=node.tier>=2
 const amp=near?Math.min(9,Math.max(5.5,node.boxSize*.045)):Math.min(5.5,Math.max(3.2,node.boxSize*.04))
 const pace=near?1:.82
 const phase=node.phase
 const x=amp*(.68*Math.sin(time*.19*pace+phase)+.32*Math.sin(time*.071*pace+phase*1.7)+.06*Math.sin(time*.43*pace+phase*.6))
 const y=amp*.72*(.62*Math.cos(time*.16*pace+phase*1.25)+.38*Math.sin(time*.093*pace+phase*1.9))
 const angle=near
  ?.013*Math.sin(time*.12*pace+phase*1.35)+.0045*Math.sin(time*.057*pace+phase*.7)
  :.007*Math.sin(time*.10*pace+phase*1.35)+.0025*Math.sin(time*.049*pace+phase*.7)
 return {x,y,angle}
}

function createSkyScene(width,height,theme,opts={}){
 const themeKey=theme==='dawn'?'dawn':'midnight'
 const pal=SKY_THEMES[themeKey]
 const hero=Boolean(opts.hero)
 const showOcean=Boolean(opts.ocean)
 const showLabels=opts.starLabels!==false
 const horizonY=showOcean?Math.max(180,Math.round(height*(hero?pal.horizonRatio:.86))):height
 const skyHeight=horizonY
 const density=Math.max(.2,Math.min(1.8,(opts.density||55)/55))
 const chatScale=hero?1:Math.max(.2,Math.min(1,(opts.chatLevel||72)/100))
 const seed=520260+(themeKey==='dawn'?19:0)
 const areaScale=(width*skyHeight)/(1180*740)

 // 1. Living background micro-starfield + subtle diagonal pinpoint Milky Way whisper band
 const count=Math.round((themeKey==='dawn'?52:hero?156:116)*density*Math.max(.55,Math.min(1.5,areaScale)))
 const stars=[]
 for(let i=0;i<count;i++){
  const inMilkyBand=i%3===0
  let sx,sy
  if(inMilkyBand){
   // Crisp 1px pinpoint band sweeping quietly from lower-left sky toward upper-right moon/sun
   const t=skyHash(i*5+1,seed)
   const spread=(skyHash(i*5+2,seed)+skyHash(i*11+3,seed)-1)*skyHeight*.22
   sx=t*width
   sy=Math.max(8,Math.min(skyHeight-12,skyHeight*(.82-t*.68)+spread))
  }else{
   sx=skyHash(i*5+1,seed)*width
   sy=skyHash(i*5+2,seed)*(skyHeight-16)+8
  }
  const q=skyHash(i*5+3,seed)
  const color=pal.bgStars[Math.floor(skyHash(i*5+4,seed)*pal.bgStars.length)]
  const size=inMilkyBand?1.0:(q>.90?1.6:q>.58?1.15:1.0)
  const depth=.03+skyHash(i*7+1,seed)*.09
  const driftX=-(0.45+depth*7.2)-(skyHash(i*9+2,seed)-.5)*.32
  const driftY=(skyHash(i*9+5,seed)-.5)*.20
  stars.push({
   x:sx,y:sy,size,color,depth,driftX,driftY,
   phase:skyHash(i*5+5,seed)*Math.PI*2,
   alpha:inMilkyBand?(.14+skyHash(i*7+3,seed)*.34):(.22+skyHash(i*7+3,seed)*.62)
  })
 }

 const catalog=typeof CONSTELLATIONS_88!=='undefined'&&CONSTELLATIONS_88.length?CONSTELLATIONS_88:[]
 const dailyCon=opts.dailyConstellation||catalog[0]||null
 const dailyTier=opts.dailyTier||(dailyCon?.zodiac?2:1)
 const roster=opts.roster||null
 let browseOffset=opts.sectorIndex||0
 let transition=null
 let thinkEase=0,workTime=0,lastTime=null

 // Spacious, uncrowded sky layout:
 //   - 1 primary daily centerpiece in the open right-center vault (synced 1:1 with inscription)
 //   - 1-2 clean daily-refreshed Tier 2 Zodiac companions (crisp & prominent, well spaced)
 //   - 1-2 quiet distant Tier 1 deep-sky whispers on the outer margins (leaving 80%+ open breathing sky!)
 const focalCx=Math.round(width*(width>980?.75:.71))
 const focalCy=Math.round(skyHeight*.48)
 const focalBox=Math.round(Math.min(width*.23,skyHeight*.38))

 const tier2Slots=[
  {cx:Math.round(width*.42),cy:Math.round(skyHeight*.68),size:Math.round(Math.min(width*.165,skyHeight*.25)),minW:860},
  {cx:Math.round(width*.70),cy:Math.round(skyHeight*.19),size:Math.round(Math.min(width*.145,skyHeight*.22)),minW:1080}
 ]
 const tier1Slots=[
  {cx:Math.round(width*.09),cy:Math.round(skyHeight*.42),size:Math.round(Math.min(width*.115,skyHeight*.19)),minW:880},
  {cx:Math.round(width*.91),cy:Math.round(skyHeight*.68),size:Math.round(Math.min(width*.105,skyHeight*.17)),minW:1120}
 ]

 function buildPermanentNodes(){
  const nodes=[]
  const used=new Set()

  // 1. Today's Birth-Driven Daily Constellation (refreshes every day; focal centerpiece)
  let focalCon=null,focalTier=1
  if(browseOffset>0&&catalog.length){
   const baseIdx=Math.max(0,catalog.findIndex(c=>c.id===dailyCon?.id))
   focalCon=catalog[(baseIdx+browseOffset)%catalog.length]
   focalTier=opts.natalSignId&&focalCon.id===opts.natalSignId?3:(focalCon.zodiac?2:1)
  }else if(dailyCon){
   focalCon=dailyCon
   focalTier=dailyTier
  }
  if(focalCon){
   used.add(focalCon.id)
   nodes.push(projectTierConstellation(focalCon,focalTier,focalCx,focalCy,focalBox,11,true))
  }

  // 2. Daily-refreshed Zodiac 12 background companions (1-2 clean prominent anchors, never cluttered)
  const t2List=(roster?.tier2||catalog.filter(c=>c.zodiac).slice(0,2)).filter(c=>c&&!used.has(c.id))
  for(let i=0;i<tier2Slots.length&&i<t2List.length;i++){
   const slot=tier2Slots[i]
   if(slot.minW&&width<slot.minW)continue
   const c=t2List[i]
   used.add(c.id)
   nodes.push(projectTierConstellation(c,2,slot.cx,slot.cy,slot.size,31+i*7,false))
  }

  // 3. Quiet distant Tier 1 deep-sky accents (1-2 delicate silhouettes in outer margins)
  const t1List=(roster?.tier1||catalog.filter(c=>!c.zodiac).slice(0,2)).filter(c=>c&&!used.has(c.id))
  for(let i=0;i<tier1Slots.length&&i<t1List.length;i++){
   const slot=tier1Slots[i]
   if(slot.minW&&width<slot.minW)continue
   const c=t1List[i]
   used.add(c.id)
   nodes.push(projectTierConstellation(c,1,slot.cx,slot.cy,slot.size,71+i*11,false))
  }
  return nodes
 }

 let permanentNodes=buildPermanentNodes()

 function drawTieredConstellation(ctx,node,time,dt,visibility,starProg,edgeProg,shift,alphaScale,showCaption,thinkAmt){
  if(!node||visibility<=.01)return
  if(node.glow>0)node.glow=Math.max(0,node.glow-dt*.55)
  const spec=pal.tiers[node.tier]||pal.tiers[1]

  const breathWave=Math.sin((time+workTime*.18)*Math.PI*2/spec.breathPeriod+node.phase)
  const breath=1+breathWave*(spec.breathAmp*(1+thinkAmt*.22))
  const glowBoost=1+node.glow*.55+(node.isFeatured?thinkAmt*.22:0)
  // True foreground/background visual depth: today's focal constellation ALWAYS commands the canvas,
  // while companion constellations recede cleanly into distant depth (never overshadowing today's star).
  const depthVis=node.isFeatured?1:(node.tier>=2?.44:.30)
  const effVis=visibility*depthVis
  const focalBoost=node.isFeatured&&node.tier===1

  const pose=constellationFloat(node,time)
  const poseCos=Math.cos(pose.angle),poseSin=Math.sin(pose.angle)
  const place=(px,py)=>{
   const dx=px-node.cx,dy=py-node.cy
   return [node.cx+dx*poseCos-dy*poseSin+pose.x,node.cy+dx*poseSin+dy*poseCos-shift+pose.y]
  }

  // 1. Crisp 1px micro-stardust flecks (sparse & clean, never cloudy)
  for(let i=0;i<node.dust.length;i++){
   const d=node.dust[i]
   const [dx,dy]=place(d.x+Math.sin(time*.22+d.phase)*d.drift,d.y+Math.cos(time*.18+d.phase)*(d.drift*.6))
   if(dy<6||dy>skyHeight-6)continue
   const tw=.52+.48*Math.sin(time*.9+workTime*.35+d.phase)
   ctx.fillStyle=spec.dust[d.colorIdx%spec.dust.length]
   ctx.globalAlpha=Math.min(1,tw*breath*alphaScale*effVis*Math.min(1,starProg*1.4))
   ctx.fillRect(Math.round(dx),Math.round(dy),1,1)
  }

  // 2. Crisp hairline gradually fading edges (clean gap around star pinpoints)
  if(edgeProg>0&&node.edges.length){
   const totalEdges=node.edges.length
   const gap=node.tier===3?5.5:node.tier===2?4.5:(focalBoost?4.0:3.2)
   const edgeW=(focalBoost?.84:spec.lineW)+(node.isFeatured?thinkAmt*.15:0)
   const edgeAlpha=Math.min(1,breath*glowBoost*alphaScale*effVis*(focalBoost?1.35:1))
   for(let ei=0;ei<totalEdges;ei++){
    const [a,b]=node.edges[ei]
    const pa=node.pts[a],pb=node.pts[b]
    if(!pa||!pb)continue
    const ep=Math.max(0,Math.min(1,edgeProg*totalEdges-ei*.7))
    if(ep<=0)continue
    const [x1,y1]=place(pa.x,pa.y)
    const [x2,y2]=place(pb.x,pb.y)
    if(y1<4&&y2<4)continue
    if(y1>skyHeight-4&&y2>skyHeight-4)continue
    drawFadingEdge(ctx,x1,y1,x2,y2,edgeW,spec.lineEnd,spec.lineMid,gap,edgeAlpha,ep)
   }
   // Calm starlight pulse bead tracing the focal constellation's edges on Tier 3 OR during Agent thinking state
   const pulseAlpha=node.tier===3?1:(node.isFeatured&&thinkAmt>.04?thinkAmt*.82:0)
   if(pulseAlpha>.02&&edgeProg>=.96&&time>0){
    const cyc=(time*.18+workTime*.12)%totalEdges
    const ei=Math.floor(cyc)
    const frac=cyc-ei
    const [ea,eb]=node.edges[ei]
    const pa=node.pts[ea],pb=node.pts[eb]
    if(pa&&pb){
     const [bx,by]=place(pa.x+(pb.x-pa.x)*frac,pa.y+(pb.y-pa.y)*frac)
     if(by>8&&by<skyHeight-8){
      const light=pulseAlpha*alphaScale*effVis
      drawOpticalSheen(ctx,bx,by,5.5+thinkAmt*5,spec.haloOuter||spec.haloInner,.58*light)
      drawStarCore(ctx,bx,by,1.2+thinkAmt*.4,spec.alphaCore,.84*light)
     }
    }
   }
  }

  // 3. Pinpoint Stars — optical sheen & needle diffraction spikes ONLY on primary alpha (and subtly beta),
  //    keeping all other stars ultra-clean sharp pinpoints with ZERO blurry blobs!
  const totalStars=node.pts.length
  for(let i=0;i<totalStars;i++){
   const sp=Math.max(0,Math.min(1,starProg*totalStars-i*.55))
   if(sp<=0)continue
   const pt=node.pts[i]
   const [sx,sy]=place(pt.x,pt.y)
   if(sy<6||sy>skyHeight-6)continue
   const isAlpha=i===node.alpha
   const isBeta=i===node.beta
   const starTw=.86+.14*Math.sin(time*1.1+workTime*.3+pt.phase)
   const starAlpha=Math.min(1,starTw*breath*glowBoost*alphaScale*effVis*sp*(focalBoost?1.18:1))
   const baseR=isAlpha?spec.alphaR:(spec.starMin+(spec.starMax-spec.starMin)*pt.mag)
   const r=focalBoost?baseR*1.16:baseR

   // Exponential air-sheen ONLY on Alpha star (and subtle faint trace on Beta for Tier 3)
   if(isAlpha){
    if(spec.outerHaloR>0){
     drawOpticalSheen(ctx,sx,sy,spec.outerHaloR*(0.94+0.12*breathWave),spec.haloOuter,starAlpha)
    }
    if(spec.haloR>0){
     drawOpticalSheen(ctx,sx,sy,(focalBoost?8.5:spec.haloR)*(0.95+0.10*breathWave),spec.haloInner,starAlpha)
    }
    const baseSpike=focalBoost?10.5:(node.isFeatured?spec.spikeLen*1.08:spec.spikeLen*.78)
    drawNeedleSpikes(ctx,sx,sy,baseSpike*(0.94+0.12*breathWave+node.glow*.22+thinkAmt*.14),spec.spike,starAlpha,node.isFeatured?spec.secSpikeLen:0,spec.subSpike)
   }else if(isBeta&&node.tier>=2&&node.isFeatured){
    if(node.tier===3&&spec.haloR>0){
     drawOpticalSheen(ctx,sx,sy,spec.haloR*.65,spec.haloInner,starAlpha*.68)
    }
    drawNeedleSpikes(ctx,sx,sy,spec.spikeLen*(node.tier===3?.52:.44),spec.spike,starAlpha*.76,node.tier===3?spec.secSpikeLen*.42:0,spec.subSpike)
   }

   drawStarCore(ctx,sx,sy,r,isAlpha?spec.alphaCore:spec.core,starAlpha)
  }

  // 4. Clean understated bilingual caption well below constellation footprint
  if(showCaption&&showLabels&&typeof ctx.fillText==='function'){
   let maxY=node.cy-shift+pose.y,minX=node.cx+pose.x,maxX=node.cx+pose.x
   for(const pt of node.pts){
    const [px,py]=place(pt.x,pt.y)
    if(py>maxY)maxY=py
    if(px<minX)minX=px
    if(px>maxX)maxX=px
   }
   const cxLabel=Math.max(56,Math.min(width-56,(minX+maxX)/2))
   const ly=maxY+(node.tier===3?18:15)
   if(ly>24&&ly<skyHeight-12){
    ctx.fillStyle=spec.label
    // Keep tiny captions above the estimated WCAG AA contrast floor without turning them into UI chrome.
    ctx.globalAlpha=Math.min(1,(.96+node.glow*.2)*alphaScale*visibility*Math.min(1,starProg*2))
    ctx.font=node.tier===3
     ?'500 10px Cinzel, Georgia, serif'
     :node.tier===2
     ?'500 9.5px Cinzel, Georgia, serif'
     :'400 9px Cinzel, Georgia, serif'
    ctx.textAlign='center'
    const label=node.tier>=2||node.isFeatured
     ?`${node.en.toUpperCase()} · ${node.zh}`
     :node.en.toUpperCase()
    ctx.fillText(label,Math.round(cxLabel),Math.round(ly))
    ctx.textAlign='left'
   }
  }
 }

 return {
  horizonY,
  sectorIndex(){return browseOffset},
  tiersSummary(){
   const counts={1:0,2:0,3:0}
   for(const n of permanentNodes)counts[n.tier]=(counts[n.tier]||0)+1
   return counts
  },
  featuredConstellation(){
   if(browseOffset>0&&catalog.length){
    const baseIdx=Math.max(0,catalog.findIndex(c=>c.id===dailyCon?.id))
    return catalog[(baseIdx+browseOffset)%catalog.length]
   }
   return dailyCon||permanentNodes[0]||null
  },
  stepSector(delta,time=0){
   if(!catalog.length)return {index:0,code:'',zh:'',en:'',id:''}
   const prev=permanentNodes[0]||null
   browseOffset=((browseOffset+delta)%catalog.length+catalog.length)%catalog.length
   permanentNodes=buildPermanentNodes()
   const next=permanentNodes[0]||null
   transition={fromNode:prev,toNode:next,start:time}
   return {index:browseOffset,code:next?next.zh:'',zh:next?next.zh:'',en:next?next.en:'',id:next?next.id:''}
  },
  nextSector(time=0){return this.stepSector(1,time)},
  prevSector(time=0){return this.stepSector(-1,time)},
  resetSector(time=0){
   if(browseOffset===0)return {index:0,code:dailyCon?dailyCon.zh:'',zh:dailyCon?dailyCon.zh:'',en:dailyCon?dailyCon.en:'',id:dailyCon?dailyCon.id:''}
   const prev=permanentNodes[0]||null
   browseOffset=0
   permanentNodes=buildPermanentNodes()
   const next=permanentNodes[0]||null
   transition={fromNode:prev,toNode:next,start:time}
   return {index:0,code:next?next.zh:'',zh:next?next.zh:'',en:next?next.en:'',id:next?next.id:''}
  },
  pulseNear(cx,cy){
   for(const node of permanentNodes){
    if(Math.hypot(node.cx-cx,node.cy-cy)<Math.max(150,node.boxSize*.9)){
     node.glow=1
    }
   }
  },
  pulseConstellation(conId){
   let hit=false
   for(const node of permanentNodes){
    if(node.id===conId){node.glow=1;hit=true}
   }
   if(!hit&&permanentNodes[0])permanentNodes[0].glow=1
  },
  draw(ctx,time,dt,shots,bursts,scrollY=0,isStatic=false,agentMood='idle'){
   const px=SKY_PX
   const targetThink=agentMood==='thinking'||agentMood==='reading'||agentMood==='searching'||agentMood==='coding'?1:0
   thinkEase=isStatic?0:(thinkEase+(targetThink-thinkEase)*Math.min(1,dt*1.8))
   // Accumulate only the extra motion. Scaling the entire clock would shift
   // the sky by minutes of drift on a mood change in a long-running chat.
   if(isStatic||lastTime===null||time<lastTime)workTime=0
   else workTime+=(time-lastTime)*thinkEase
   lastTime=time
   const flowTime=time+workTime*.34

   const wrapY=y=>{
    const m=skyHeight-12
    if(m<=20)return y
    return ((((y-6)%m)+m)%m)+6
   }
   const wrapX=x=>(((x%width)+width)%width)

   // 1. Living Ambient Starfield (quiet stratified westward celestial flow)
   const starAlphaBase=(themeKey==='dawn'?.58:.90)*chatScale*(1+thinkEase*.12)
   for(let i=0;i<stars.length;i++){
    const s=stars[i]
    const twinkle=isStatic?1:(.62+.38*Math.sin(time*1.05+workTime*.25+s.phase))
    ctx.globalAlpha=starAlphaBase*s.alpha*twinkle
    ctx.fillStyle=s.color
    const sx=wrapX(s.x+flowTime*s.driftX)
    const sy=wrapY(s.y+flowTime*s.driftY-(hero?0:scrollY*s.depth))
    ctx.fillRect(Math.round(sx),Math.round(sy),s.size,s.size)
   }

   // 2. Crisp 3-Tier Constellation Vault (Tier 1 -> Tier 2 -> Tier 3 painter's order, airy & zero muddy blobs)
   if(opts.constellations&&permanentNodes.length){
    const shift=hero?0:Math.round((scrollY*.032)%Math.max(80,skyHeight*.30))
    const cScale=chatScale*(themeKey==='dawn'?.96:1)
    const starProg=isStatic?1:Math.min(1,Math.max(.38,time/.85))
    const edgeProg=isStatic?1:Math.min(1,Math.max(0,(time-.25)/1.45))

    const ordered=[...permanentNodes].sort((a,b)=>(a.isFeatured?10:a.tier)-(b.isFeatured?10:b.tier))
    for(const node of ordered){
     const inLeftZone=hero&&width<1120&&node.cx<width*.48&&node.cy<skyHeight*.50
     const vis=inLeftZone?.45:1
     const showCap=hero&&node.isFeatured
     if(transition&&!isStatic&&node===permanentNodes[0]){
      const prog=(time-transition.start)/1.1
      if(prog>=0&&prog<1){
       const eased=prog*prog*(3-2*prog)
       if(transition.fromNode){
        drawTieredConstellation(ctx,transition.fromNode,time,dt,(1-eased)*vis,1,1,shift,cScale,showCap,thinkEase)
       }
       drawTieredConstellation(ctx,node,time,dt,eased*vis,Math.min(1,prog*1.5),Math.max(0,(prog-.15)/.85),shift,cScale,showCap,thinkEase)
       continue
      }else{
       transition=null
      }
     }
     drawTieredConstellation(ctx,node,time,dt,vis,starProg,edgeProg,shift,cScale,showCap,thinkEase)
    }
   }

   // 3. Quiet Upper-Right Astronomical Coordinates
   const activeCon=this.featuredConstellation()
   if(showLabels&&hero&&activeCon&&typeof ctx.fillText==='function'){
    ctx.fillStyle=pal.telemetry
    ctx.globalAlpha=chatScale*.94
    ctx.font='9px Cinzel, Georgia, serif'
    ctx.textAlign='right'
    const prefix=browseOffset===0?'':'CELESTIAL TOUR · '
    ctx.fillText(`${prefix}${activeCon.en.toUpperCase()}  ${formatRaDec(activeCon)}`,width-22,22)
    ctx.textAlign='left'
   }

   // 4. Preserved Pixel Celestial Body (Pixel Sun on Pure White; Pixel Crescent Moon on Pure Black OLED)
   const bx=Math.round(width*(hero?.88:pal.bodyX))
   const by=Math.round(skyHeight*(hero?.16:pal.bodyY))
   if(opts.bodies){
    const bodyAlpha=(themeKey==='dawn'?.90:.94)*(hero?1:Math.min(.84,chatScale*.95))
    if(thinkEase>.01){
     const light=thinkEase*chatScale
     const radius=Math.min(148,width*.18,skyHeight*.24)
     drawOpticalSheen(ctx,bx,by,radius,pal.workLight,light*(.88+.12*Math.sin(time*1.2)))
     // Three pixel glints, staggered so the whole cluster never flashes at once.
     ctx.fillStyle=pal.glint
     for(let i=0;i<WORK_GLINT_OFFSETS.length;i++){
      const [dx,dy]=WORK_GLINT_OFFSETS[i]
      const x=bx+dx,y=by+dy
      const tw=.62+.30*Math.sin(time*1.6+i*2.1)
      ctx.globalAlpha=light*tw
      ctx.fillRect(x,y,px,px)
      if(i===2)continue
      ctx.globalAlpha=light*tw*tw*.8
      ctx.fillRect(x-2,y,6,1)
      ctx.fillRect(x,y-3,1,8)
     }
    }
    ctx.globalAlpha=bodyAlpha+(1-bodyAlpha)*thinkEase*.32*chatScale
    if(themeKey==='dawn'){
     const r=Math.min(hero?19:14,Math.max(12,Math.round(Math.min(width,height)*(hero?.021:.016))))
     drawPixelSun(ctx,bx,by,r,px,pal.sunCore,pal.sunRim,time)
    }else{
     const r=Math.min(hero?26:20,Math.max(15,Math.round(Math.min(width,height)*(hero?.028:.022))))
     drawPixelMoon(ctx,bx,by,r,px,pal.moonCore,pal.moonRim)
    }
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
      ctx.globalAlpha=fade*(1-i/15)*(themeKey==='dawn'?.76:.92)*Math.max(.55,chatScale)
      const sz=i===0?px+1:i<5?px:1
      ctx.fillRect(x,y,sz,sz)
     }
    }
   }

   // 6. Click Starlight Needle Crosshair Pulse (zero circular rings)
   if(bursts.length){
    for(let b=bursts.length-1;b>=0;b--){
     const burst=bursts[b]
     const age=time-burst.born
     if(age>.72){bursts.splice(b,1);continue}
     const p=age/.72
     const a=(1-p)*(themeKey==='dawn'?.60:.84)*Math.max(.55,chatScale)
     drawNeedleSpikes(ctx,burst.x,burst.y,6+p*22,pal.shotColors[0],a,3+p*10,pal.shotColors[1])
     ctx.globalAlpha=a*.85
     ctx.fillStyle=pal.shotColors[0]
     for(let k=0;k<4;k++){
      const ang=k*(Math.PI/2)
      const dist=5+p*18
      ctx.fillRect(Math.round((burst.x+Math.cos(ang)*dist)/px)*px,Math.round((burst.y+Math.sin(ang)*dist)/px)*px,px,px)
     }
    }
   }

   // 7. Preserved Minimalist Pixel Water Shimmer & Sun/Moon Reflection (gently attuned during thinking)
   if(showOcean){
    const seaH=height-horizonY
    const wp=3
    const oceanAlpha=hero?1:chatScale*.76
    const waveTime=time+workTime*.24
    ctx.fillStyle=pal.horizonLine
    ctx.globalAlpha=oceanAlpha
    for(let x=0;x<width;x+=wp*6){
     const wave=Math.sin(x*.014+waveTime*.75)
     if(wave>-.25){
      const len=wave>.45?wp*4:wp*2
      ctx.fillRect(x,horizonY,len,1)
     }
    }
    if(opts.bodies){
     const rows=Math.min(hero?9:6,Math.floor((seaH-10)/9))
     for(let r=0;r<rows;r++){
      const ry=horizonY+6+r*9
      const taper=1-r/(rows+1.5)
      const baseW=Math.max(wp*2,(themeKey==='dawn'?44:52)*taper)
      const drift=Math.round(Math.sin(waveTime*1.65+r*1.25)*7/wp)*wp
      const w=Math.max(wp*2,Math.round((baseW+Math.sin(waveTime*1.3+r*2.0)*8)/wp)*wp)
      ctx.fillStyle=pal.shimmer[Math.min(pal.shimmer.length-1,Math.floor(r/3))]
      ctx.globalAlpha=(themeKey==='dawn'?.54:.60)*taper*taper*oceanAlpha*(1+thinkEase*.24)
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
     ctx.globalAlpha=(themeKey==='dawn'?.26:.24)*tw*fadeY*oceanAlpha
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
