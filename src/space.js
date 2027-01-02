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
  bgStars:['#ffffff','#eef4ff','#d8e4fa','#f6ead4','#c2cee6','#8e9ab2','#646e82'],
  milkyGlow:['rgba(176,200,240,0.042)','rgba(218,200,168,0.026)','rgba(130,158,218,0.034)'],
  beaconSpike:'rgba(242,247,255,0.82)',
  beaconHalo:'rgba(198,218,248,0.24)',
  binaryInk:'#dbe7ff',
  binaryAccent:'#ffffff',
  binaryBokeh:'#aec2e6',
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
 // Pure White Minimalist (#ffffff) — crisp platinum-silver & obsidian-ink star-atlas on pure white (ZERO yellow/beige cast, ZERO loud saturation)
 dawn:{
  horizonRatio:.85,
  bodyX:.88,bodyY:.16,
  bgStars:['#1b2230','#313c4f','#4c5a72','#6b7b94','#8a9ab2','#3c4b64','#596a86'],
  milkyGlow:['rgba(148,166,198,0.125)','rgba(176,190,214,0.115)','rgba(128,144,174,0.095)'],
  beaconSpike:'rgba(24,32,46,0.86)',
  beaconHalo:'rgba(144,164,198,0.34)',
  binaryInk:'#2b3648',
  binaryAccent:'#111622',
  binaryBokeh:'#5c6a82',
  shotColors:['#232c3b','#68758a','#aeb9ca'],
  sunCore:'#eef2f9',
  sunRim:'#8c9bb5',
  sunCorona:'rgba(154,174,208,0.26)',
  workLight:'rgba(112,142,198,0.38)',
  glint:'#465f8c',
  shimmer:['#8494ad','#a8b5c8','#cdd6e4'],
  horizonLine:'rgba(92,104,124,0.32)',
  telemetry:'rgba(48,56,70,0.92)',
  tiers:{
   // Tier 1: Refined platinum-slate engraving pinpoints (clearly legible on pure white)
   1:{
    core:'#647188',alphaCore:'#3e4a60',
    spike:'rgba(68,79,98,0.62)',subSpike:'rgba(132,148,176,0.36)',
    haloInner:'rgba(148,164,192,0.20)',haloOuter:null,
    lineEnd:'rgba(94,106,126,0.52)',lineMid:'rgba(126,138,158,0.22)',
    dust:['rgba(114,126,146,0.44)','rgba(148,162,186,0.34)'],
    label:'rgba(52,60,74,0.92)',
    lineW:.78,starMin:.95,starMax:1.38,alphaR:1.85,
    spikeLen:8.5,secSpikeLen:3.2,haloR:7.5,outerHaloR:0,
    dustCount:8,breathPeriod:11.0,breathAmp:.10
   },
   // Tier 2: Zodiac 12 — crisp obsidian-slate pinpoints + cool crystal-silver sheen + hairline spikes
   2:{
    core:'#303b4e',alphaCore:'#161d2a',
    spike:'rgba(22,30,42,0.88)',subSpike:'rgba(104,122,154,0.52)',
    haloInner:'rgba(146,164,196,0.30)',haloOuter:null,
    lineEnd:'rgba(42,52,68,0.64)',lineMid:'rgba(108,120,142,0.24)',
    dust:['rgba(80,92,112,0.52)','rgba(126,144,174,0.40)'],
    label:'rgba(34,42,56,0.90)',
    lineW:.92,starMin:1.20,starMax:1.78,alphaR:2.35,
    spikeLen:17,secSpikeLen:7.0,haloR:12.5,outerHaloR:0,
    dustCount:13,breathPeriod:7.4,breathAmp:.16
   },
   // Tier 3: Natal Peak — deep obsidian-ink core + cool platinum-sapphire optical sheen + crisp spikes
   3:{
    core:'#151b26',alphaCore:'#0b0f16',
    spike:'rgba(12,16,24,0.94)',subSpike:'rgba(92,118,168,0.70)',
    haloInner:'rgba(144,164,198,0.34)',haloOuter:'rgba(116,144,196,0.32)',
    lineEnd:'rgba(18,24,34,0.72)',lineMid:'rgba(102,122,158,0.30)',
    dust:['rgba(96,120,164,0.54)','rgba(86,98,118,0.44)'],
    label:'rgba(16,20,28,0.92)',
    lineW:1.05,starMin:1.36,starMax:2.02,alphaR:2.85,
    spikeLen:24,secSpikeLen:10.5,haloR:13,outerHaloR:23,
    dustCount:18,breathPeriod:5.6,breathAmp:.22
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

// Parse rgba() with memoized lookup to scale alpha smoothly without per-frame regex churn
const _rgbaParseCache=new Map()
const _scaledAlphaCache=new Map()
const _sheenSpriteCache=new Map()

function withScaledAlpha(rgbaStr,factor){
 if(!rgbaStr)return rgbaStr
 const cacheKey=rgbaStr+'|'+factor
 const cached=_scaledAlphaCache.get(cacheKey)
 if(cached!==undefined)return cached
 let parsed=_rgbaParseCache.get(rgbaStr)
 if(parsed===undefined){
  const m=rgbaStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  parsed=m?[m[1],m[2],m[3],m[4]!==undefined?parseFloat(m[4]):1]:null
  if(_rgbaParseCache.size>128)_rgbaParseCache.clear()
  _rgbaParseCache.set(rgbaStr,parsed)
 }
 if(!parsed)return rgbaStr
 const a=Math.max(0,Math.min(1,parsed[3]*factor))
 const out=`rgba(${parsed[0]},${parsed[1]},${parsed[2]},${a.toFixed(3)})`
 if(_scaledAlphaCache.size>256)_scaledAlphaCache.clear()
 _scaledAlphaCache.set(cacheKey,out)
 return out
}

function getSheenSprite(color){
 let sprite=_sheenSpriteCache.get(color)
 if(sprite!==undefined)return sprite
 if(typeof document==='undefined'||typeof document.createElement!=='function')return null
 const size=128,half=size/2
 const c=document.createElement('canvas')
 c.width=size;c.height=size
 const gctx=c.getContext?.('2d')
 if(!gctx||typeof gctx.createRadialGradient!=='function')return null
 const g=gctx.createRadialGradient(half,half,0,half,half,half)
 g.addColorStop(0,color)
 g.addColorStop(0.22,withScaledAlpha(color,0.42))
 g.addColorStop(0.55,withScaledAlpha(color,0.10))
 g.addColorStop(1,withScaledAlpha(color,0))
 gctx.fillStyle=g
 gctx.fillRect(0,0,size,size)
 if(_sheenSpriteCache.size>48)_sheenSpriteCache.clear()
 _sheenSpriteCache.set(color,c)
 return c
}

// True exponential optical sheen (concentrated near center, feathers seamlessly to zero with zero visible disc edge)
function drawOpticalSheen(ctx,x,y,radius,color,alpha){
 if(radius<=1||!color||alpha<=.005)return
 if(radius<=96&&typeof ctx.drawImage==='function'){
  const sprite=getSheenSprite(color)
  if(sprite){
   const prev=ctx.globalAlpha
   ctx.globalAlpha=alpha
   ctx.drawImage(sprite,x-radius,y-radius,radius*2,radius*2)
   ctx.globalAlpha=prev
   return
  }
 }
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

// Project constellation geometry with delicate astronomical survey triangulation, nebula lobes & stardust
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
 // Find the 2nd brightest non-alpha star index (separated from alpha so spikes never collide)
 const alphaIdx=con.alpha||0
 const alphaPt=pts[alphaIdx]||pts[0]
 let betaIdx=-1,betaMag=-1
 for(let i=0;i<pts.length;i++){
  if(i===alphaIdx)continue
  if(alphaPt&&Math.hypot(pts[i].x-alphaPt.x,pts[i].y-alphaPt.y)<boxSize*.16)continue
  if(pts[i].mag>betaMag){betaMag=pts[i].mag;betaIdx=i}
 }
 const edges=con.edges||[]
 // Build delicate secondary astronomical triangulation chords so constellations look intricate rather than bare sticks
 const primarySet=new Set(edges.map(([a,b])=>a<b?`${a}:${b}`:`${b}:${a}`))
 const subEdges=[]
 const maxSub=isFeatured?18:(tier>=2?11:5)
 const maxDist=boxSize*(isFeatured?.46:.40)
 for(let i=0;i<pts.length&&subEdges.length<maxSub;i++){
  const cands=[]
  for(let j=i+1;j<pts.length;j++){
   if(primarySet.has(`${i}:${j}`))continue
   const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y)
   if(d>boxSize*.10&&d<=maxDist)cands.push([j,d])
  }
  cands.sort((a,b)=>a[1]-b[1])
  for(let k=0;k<Math.min(2,cands.length)&&subEdges.length<maxSub;k++){
   subEdges.push([i,cands[k][0]])
  }
 }
 // Sculpted constellation nebula lobes centered on alpha + weighted star clusters
 const nebula=[]
 if(pts.length){
  let sx=0,sy=0
  for(const p of pts){sx+=p.x;sy+=p.y}
  nebula.push({x:sx/pts.length,y:sy/pts.length,r:boxSize*(isFeatured?.48:.38)})
  if(alphaPt)nebula.push({x:alphaPt.x,y:alphaPt.y,r:boxSize*(isFeatured?.30:.22)})
  if(betaIdx>=0&&pts[betaIdx])nebula.push({x:pts[betaIdx].x,y:pts[betaIdx].y,r:boxSize*(isFeatured?.26:.19)})
 }
 const dustCount=isFeatured?34:(tier===3?28:tier===2?18:10)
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
  const spread=isFeatured?boxSize*.20:(tier===3?boxSize*.18:tier===2?boxSize*.15:boxSize*.12)
  const ang=skyHash(i*23+seedOffset,547)*Math.PI*2
  const rad=(0.25+skyHash(i*29+seedOffset,719)*0.75)*spread
  dust.push({
   x:bx+Math.cos(ang)*rad,
   y:by+Math.sin(ang)*rad,
   size:i%5===0?1.5:1,
   drift:(skyHash(i*19+seedOffset,419)-.5)*4.2,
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
  pts,edges,subEdges,nebula,dust,
  cruiseSpeed:isFeatured?0:-(tier>=2?(14+skyHash(seedOffset*7+1,313)*7):(7.5+skyHash(seedOffset*7+1,313)*4.5)),
  phase:skyHash(seedOffset*41+3,613)*Math.PI*2,
  glow:0
 }
}

// Living deep-space orbital drift: the focal constellation cruises gracefully in the foreground
// while companion constellations stream continuously across the sky in true parallax depth.
function constellationFloat(node,time,width=0){
 const phase=node.phase||0
 if(node.isFeatured){
  const ampX=Math.min(28,Math.max(16,(node.boxSize||220)*.095))
  const ampY=Math.min(16,Math.max(10,(node.boxSize||220)*.058))
  const x=ampX*(.70*Math.sin(time*.42+phase)+.30*Math.sin(time*.19+phase*1.6))
  const y=ampY*(.68*Math.cos(time*.34+phase*1.2)+.32*Math.sin(time*.17+phase*2.1))
  const angle=.034*Math.sin(time*.28+phase)+.012*Math.cos(time*.14+phase*1.5)
  return {x,y,angle,edgeFade:1}
 }
 const near=node.tier>=2
 const pace=near?1:.76
 const swayY=(near?14:9)*(.66*Math.cos(time*.36*pace+phase*1.2)+.34*Math.sin(time*.17*pace+phase*1.9))
 const angle=(near?.038:.022)*Math.sin(time*.28*pace+phase*1.3)+.010*Math.sin(time*.13*pace+phase*.7)
 const speed=typeof node.cruiseSpeed==='number'?node.cruiseSpeed:-(near?16:9)
 let x=0,edgeFade=1
 if(width>0){
  const pad=Math.max(90,(node.boxSize||140)*.62)
  const span=width+pad*2
  const rawX=((node.cx+time*speed+pad)%span+span)%span-pad
  x=rawX-node.cx
  const margin=Math.min(130,width*.14)
  const leftFade=Math.max(0,Math.min(1,(rawX+pad*.45)/Math.max(1,margin)))
  const rightFade=Math.max(0,Math.min(1,(width+pad*.45-rawX)/Math.max(1,margin)))
  edgeFade=Math.min(leftFade,rightFade)
 }else{
  const amp=near?Math.min(18,Math.max(11,(node.boxSize||150)*.10)):Math.min(12,Math.max(7,(node.boxSize||110)*.09))
  x=amp*(.68*Math.sin(time*.42*pace+phase)+.32*Math.sin(time*.18*pace+phase*1.7))
 }
 return {x,y:swayY,angle,edgeFade}
}

function createSkyScene(width,height,theme,opts={}){
 const themeKey=theme==='dawn'?'dawn':'midnight'
 const pal=SKY_THEMES[themeKey]
 const hero=Boolean(opts.hero)
 const richChat=!hero&&Boolean(opts.richChat)
 const showOcean=Boolean(opts.ocean)
 const showLabels=opts.starLabels!==false
 const lang=opts.lang==='en'?'en':'zh'
 const horizonY=showOcean?Math.max(180,Math.round(height*((hero||richChat)?pal.horizonRatio:.86))):height
 const skyHeight=horizonY
 const density=Math.max(.2,Math.min(1.8,(opts.density||55)/55))
 const chatScale=hero?1:Math.max(.2,Math.min(1,(opts.chatLevel||72)/100))
 const seed=520260+(themeKey==='dawn'?19:0)
 const areaScale=(width*skyHeight)/(1180*740)

 // 1. Lush 4-layer deep-space starfield: diagonal Milky Way river, stratified vault, open star clusters & 1st-mag beacons
 const baseCount=themeKey==='dawn'?((hero||richChat)?700:280):((hero||richChat)?720:300)
 const count=Math.round(baseCount*density*Math.max(.68,Math.min(1.6,areaScale)))
 const stars=[]
 for(let i=0;i<count;i++){
  const inMilkyBand=i%10<5
  let sx,sy
  if(inMilkyBand){
   // Rich diagonal Milky Way river sweeping from lower-left sky up toward upper-right moon/sun
   const t=skyHash(i*5+1,seed)
   const g=(skyHash(i*5+2,seed)+skyHash(i*11+3,seed)+skyHash(i*17+7,seed)-1.5)/1.5
   const spread=g*skyHeight*.26
   sx=t*width
   sy=Math.max(8,Math.min(skyHeight-10,skyHeight*(.86-t*.72)+spread))
  }else{
   sx=skyHash(i*5+1,seed)*width
   sy=skyHash(i*5+2,seed)*(skyHeight-14)+7
  }
  const q=skyHash(i*5+3,seed)
  const color=pal.bgStars[Math.floor(skyHash(i*5+4,seed)*pal.bgStars.length)]
  const size=(q>.94?2.3:q>.80?1.75:q>.48?1.35:1.1)+(themeKey==='dawn'&&q>.72?.25:0)
  const depth=.03+skyHash(i*7+1,seed)*.09
  // Lively 3-layer deep-space parallax drift (far 7-13 px/s, mid 16-27 px/s, near 30-45 px/s)
  const driftX=-(6+Math.pow((depth-.03)/.09,1.25)*38)-(skyHash(i*9+2,seed)*2.2)
  const driftY=1.0+((depth-.03)/.09)*5.2+(skyHash(i*9+5,seed)-.5)*1.4
  stars.push({
   x:sx,y:sy,size,color,depth,driftX,driftY,
   phase:skyHash(i*5+5,seed)*Math.PI*2,
   twinkleSpeed:1.1+skyHash(i*13+4,seed)*1.6,
   alpha:inMilkyBand?(.34+skyHash(i*7+3,seed)*.62):(.38+skyHash(i*7+3,seed)*.60)
  })
 }

 // 1b. Open micro-star clusters (Pleiades-like sparkling jewel knots cruising smoothly in mid-depth)
 if(hero||richChat){
  const clusters=[[.18,.70,11],[.54,.19,10],[.88,.54,10],[.65,.77,9]]
  for(let ci=0;ci<clusters.length;ci++){
   const [cxF,cyF,n]=clusters[ci]
   const cx=width*cxF,cy=skyHeight*cyF
   const cSpeed=-(13+ci*3.5)
   for(let j=0;j<n;j++){
    const ang=skyHash(ci*97+j*13+1,seed)*Math.PI*2
    const rad=(4+skyHash(ci*97+j*13+2,seed)*30)*(j===0?.2:1)
    stars.push({
     x:cx+Math.cos(ang)*rad,
     y:Math.max(10,Math.min(skyHeight-10,cy+Math.sin(ang)*rad*.75)),
     size:j<2?2.1:1.35,
     color:pal.bgStars[j%3],
     depth:.06,
     driftX:cSpeed,
     driftY:2.2,
     phase:skyHash(ci*97+j*13+5,seed)*Math.PI*2,
     twinkleSpeed:1.45+skyHash(ci*97+j*13+6,seed)*1.1,
     alpha:.64+skyHash(ci*97+j*13+7,seed)*.36
    })
   }
  }
 }

 // 1c. First-magnitude beacon stars with razor-sharp 4-point diffraction crosshairs cruising in mid-parallax
 const beacons=[]
 const beaconCount=(hero||richChat)?Math.round((themeKey==='dawn'?44:42)*Math.max(.68,Math.min(1.4,density))):0
 for(let b=0;b<beaconCount;b++){
  const bx=skyHash(b*29+3,seed+71)*width
  const by=14+skyHash(b*29+7,seed+71)*(skyHeight-30)
  const mag=skyHash(b*29+11,seed+71)
  beacons.push({
   x:bx,y:by,
   r:1.25+mag*.85,
   spikeLen:7+mag*10,
   haloR:8+mag*7.5,
   color:pal.bgStars[Math.floor(skyHash(b*29+13,seed+71)*4)],
   phase:skyHash(b*29+17,seed+71)*Math.PI*2,
   speed:1.25+skyHash(b*29+19,seed+71)*1.4,
   driftX:-(13+mag*15),
   driftY:1.8+mag*2.4
  })
 }

 // 1d. Diagonal Milky Way nebula depth washes (ultra-subtle optical sheen, preserving pure OLED black corners)
 const milkyBands=(hero||richChat)?[
  {x:.14,y:.80,rx:.24,ry:.16,c:0},
  {x:.36,y:.64,rx:.26,ry:.17,c:2},
  {x:.56,y:.48,rx:.28,ry:.18,c:0},
  {x:.74,y:.33,rx:.26,ry:.17,c:1},
  {x:.86,y:.20,rx:.20,ry:.15,c:0}
 ]:[]

 // 1e. Lively waterline 01 binary breach wake + ephemeral pointer/click trail (strictly clear of constellations)
 const binaryMist=opts.binaryMist?createBinaryMist(width,height,horizonY,themeKey,pal,seed):null
 // 1f. Restrained directional breaching mini sci-fi whales (open lower-horizon lanes on Hero; flanking ocean margins in active chat)
 const miniWhales=(hero||richChat)&&showOcean?createMiniWhalePod(width,horizonY,themeKey,pal,seed,!hero):null

 const catalog=typeof CONSTELLATIONS_88!=='undefined'&&CONSTELLATIONS_88.length?CONSTELLATIONS_88:[]
 const dailyCon=opts.dailyConstellation||catalog[0]||null
 const dailyTier=opts.dailyTier||(dailyCon?.zodiac?2:1)
 const roster=opts.roster||null
 let browseOffset=opts.sectorIndex||0
 let transition=null
 let thinkEase=0,workTime=0,lastTime=null

 // Rich multi-depth celestial vault layout:
 //   - 1 commanding Hero Focal Constellation in the open right-center foreground
 //   - 3 Tier 2 Zodiac Constellations cruising continuously across mid-depth parallax lanes
 //   - 3 Tier 1 Deep-Sky Constellations drifting serenely across distant background lanes
 const focalCx=Math.round(width*(width>980?.73:.69))
 const focalCy=Math.round(skyHeight*.47)
 const focalBox=Math.round(Math.min(width*.27,skyHeight*.43))

 const tier2Slots=[
  {cx:Math.round(width*.38),cy:Math.round(skyHeight*.68),size:Math.round(Math.min(width*.185,skyHeight*.28)),minW:760},
  {cx:Math.round(width*.66),cy:Math.round(skyHeight*.19),size:Math.round(Math.min(width*.165,skyHeight*.24)),minW:960},
  {cx:Math.round(width*.94),cy:Math.round(skyHeight*.32),size:Math.round(Math.min(width*.160,skyHeight*.24)),minW:1080}
 ]
 const tier1Slots=[
  {cx:Math.round(width*.12),cy:Math.round(skyHeight*.46),size:Math.round(Math.min(width*.135,skyHeight*.21)),minW:760},
  {cx:Math.round(width*.52),cy:Math.round(skyHeight*.74),size:Math.round(Math.min(width*.130,skyHeight*.20)),minW:920},
  {cx:Math.round(width*.90),cy:Math.round(skyHeight*.66),size:Math.round(Math.min(width*.125,skyHeight*.19)),minW:1080}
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

  // 2. Daily-refreshed Zodiac 12 mid-depth cruising companions (up to 3 across parallax lanes)
  const t2Pool=[...(roster?.tier2||[]),...catalog.filter(c=>c.zodiac)]
  const t2List=[]
  for(const c of t2Pool){
   if(!c||used.has(c.id))continue
   used.add(c.id)
   t2List.push(c)
   if(t2List.length>=tier2Slots.length)break
  }
  for(let i=0;i<tier2Slots.length&&i<t2List.length;i++){
   const slot=tier2Slots[i]
   if(slot.minW&&width<slot.minW)continue
   nodes.push(projectTierConstellation(t2List[i],2,slot.cx,slot.cy,slot.size,31+i*7,false))
  }

  // 3. Distant Tier 1 deep-sky companions (up to 3 cruising across background vault)
  const t1Pool=[...(roster?.tier1||[]),...catalog.filter(c=>!c.zodiac)]
  const t1List=[]
  for(const c of t1Pool){
   if(!c||used.has(c.id))continue
   used.add(c.id)
   t1List.push(c)
   if(t1List.length>=tier1Slots.length)break
  }
  for(let i=0;i<tier1Slots.length&&i<t1List.length;i++){
   const slot=tier1Slots[i]
   if(slot.minW&&width<slot.minW)continue
   nodes.push(projectTierConstellation(t1List[i],1,slot.cx,slot.cy,slot.size,71+i*11,false))
  }
  return nodes
 }

 let permanentNodes=buildPermanentNodes()

 function drawTieredConstellation(ctx,node,time,dt,visibility,starProg,edgeProg,shift,alphaScale,showCaption,thinkAmt){
  if(!node||visibility<=.01)return
  if(node.glow>0)node.glow=Math.max(0,node.glow-dt*.55)
  const spec=pal.tiers[node.tier]||pal.tiers[1]

  const breathWave=Math.sin((time+workTime*.24)*Math.PI*2/Math.max(4.2,spec.breathPeriod*.82)+node.phase)
  const breath=1+breathWave*(spec.breathAmp*(1.15+thinkAmt*.22))
  const glowBoost=1+node.glow*.6+(node.isFeatured?thinkAmt*.24:0)
  const pose=constellationFloat(node,time,width)
  const curCx=node.cx+pose.x,curCy=node.cy+pose.y-shift
  const inStack=hero&&!node.isFeatured&&curCx<Math.min(width*.48,430)&&curCy<Math.min(skyHeight*.54,390)
  // Foreground Hero Focal Constellation commands the vault; cruising companions stay richly legible with parallax depth
  const depthVis=(node.isFeatured?1.08:(node.tier>=2?.68:.48))*(inStack?.42:1)*(pose.edgeFade??1)
  const effVis=Math.min(1.18,visibility*depthVis)
  if(effVis<=.015)return
  const focalBoost=node.isFeatured&&node.tier===1

  const poseCos=Math.cos(pose.angle),poseSin=Math.sin(pose.angle)
  const place=(px,py)=>{
   const dx=px-node.cx,dy=py-node.cy
   return [node.cx+dx*poseCos-dy*poseSin+pose.x,node.cy+dx*poseSin+dy*poseCos-shift+pose.y]
  }

  // 0. Sculpted Constellation Nebula Silhouette (elevates constellations from bare sticks into luminous celestial bodies)
  if(node.nebula?.length&&(node.isFeatured||node.tier>=2)&&typeof ctx.createRadialGradient==='function'){
   const nebColor=node.tier===3
    ?(spec.haloOuter||spec.haloInner)
    :(themeKey==='dawn'?'rgba(146,164,196,0.145)':'rgba(176,204,248,0.10)')
   const nebAlpha=(node.isFeatured?(themeKey==='dawn'?.66:.62):(themeKey==='dawn'?.40:.34))*breath*alphaScale*Math.min(1,effVis)*Math.min(1,starProg*1.5)
   for(let i=0;i<node.nebula.length;i++){
    const lb=node.nebula[i]
    const [lx,ly]=place(lb.x,lb.y)
    drawOpticalSheen(ctx,lx,ly,lb.r*(.95+.08*breathWave),nebColor,nebAlpha*(i===0?.72:.46))
   }
  }

  // 1. Rich Micro-Stardust Veil hugging the constellation silhouette
  for(let i=0;i<node.dust.length;i++){
   const d=node.dust[i]
   const [dx,dy]=place(d.x+Math.sin(time*.42+d.phase)*d.drift,d.y+Math.cos(time*.34+d.phase)*(d.drift*.65))
   if(dy<6||dy>skyHeight-6||dx<2||dx>width-2)continue
   const tw=.48+.52*Math.sin(time*1.35+workTime*.4+d.phase)
   ctx.fillStyle=spec.dust[d.colorIdx%spec.dust.length]
   ctx.globalAlpha=Math.min(1,tw*breath*alphaScale*effVis*Math.min(1,starProg*1.4))
   ctx.fillRect(Math.round(dx),Math.round(dy),d.size||1,d.size||1)
  }

  // 2a. Delicate Astronomical Triangulation Survey Chords (intricate star-atlas filigree behind primary figure)
  if(edgeProg>.25&&node.subEdges?.length&&typeof ctx.beginPath==='function'&&typeof ctx.moveTo==='function'){
   const prevAlpha=ctx.globalAlpha
   ctx.save?.()
   ctx.setLineDash?.([2,4.5])
   ctx.strokeStyle=spec.lineEnd
   ctx.lineWidth=node.isFeatured?.62:.48
   ctx.globalAlpha=Math.min(.42,(node.isFeatured?.30:.18)*breath*alphaScale*effVis*Math.min(1,(edgeProg-.25)/.75))
   ctx.beginPath()
   for(let si=0;si<node.subEdges.length;si++){
    const [a,b]=node.subEdges[si]
    const pa=node.pts[a],pb=node.pts[b]
    if(!pa||!pb)continue
    const [x1,y1]=place(pa.x,pa.y)
    const [x2,y2]=place(pb.x,pb.y)
    if((y1<4&&y2<4)||(y1>skyHeight-4&&y2>skyHeight-4))continue
    ctx.moveTo(x1,y1)
    ctx.lineTo(x2,y2)
   }
   ctx.stroke()
   ctx.setLineDash?.([])
   ctx.restore?.()
   ctx.globalAlpha=prevAlpha
  }

  // 2b. Dual-Pass Luminous Primary Star-Lines + Flowing Energy Pulses
  if(edgeProg>0&&node.edges.length){
   const totalEdges=node.edges.length
   const gap=node.isFeatured?5.5:(node.tier>=2?4.5:3.5)
   const edgeW=(node.isFeatured?1.28:(focalBoost?.95:spec.lineW*1.12))+(node.isFeatured?thinkAmt*.18:0)
   const edgeAlpha=Math.min(1,breath*glowBoost*alphaScale*effVis*(node.isFeatured?1.22:1.05))
   for(let ei=0;ei<totalEdges;ei++){
    const [a,b]=node.edges[ei]
    const pa=node.pts[a],pb=node.pts[b]
    if(!pa||!pb)continue
    const ep=Math.max(0,Math.min(1,edgeProg*totalEdges-ei*.65))
    if(ep<=0)continue
    const [x1,y1]=place(pa.x,pa.y)
    const [x2,y2]=place(pb.x,pb.y)
    if(y1<4&&y2<4)continue
    if(y1>skyHeight-4&&y2>skyHeight-4)continue
    // Luminous atmospheric under-glow stroke on featured & Tier 2/3 primary edges
    if((node.isFeatured||node.tier>=2)&&typeof ctx.beginPath==='function'){
     drawFadingEdge(ctx,x1,y1,x2,y2,edgeW*3.2,spec.haloInner||spec.lineEnd,spec.lineMid,gap,edgeAlpha*(node.isFeatured?.34:.18),ep)
    }
    drawFadingEdge(ctx,x1,y1,x2,y2,edgeW,spec.lineEnd,spec.lineMid,gap,edgeAlpha,ep)
   }
   // Continuous luminous starlight pulses tracing the constellation's lines (always alive on Hero & gently on Tier 2)
   const pulseStreams=node.isFeatured?2:(node.tier>=2?1:0)
   if(pulseStreams>0&&edgeProg>=.90&&time>0){
    const pulseBase=(node.isFeatured?.92:.46)+thinkAmt*.22
    for(let ps=0;ps<pulseStreams;ps++){
     const cyc=(time*(node.isFeatured?.55:.34)+workTime*.18+ps*(totalEdges/pulseStreams)+node.phase)%totalEdges
     const ei=Math.floor(cyc)
     const frac=cyc-ei
     const [ea,eb]=node.edges[ei]
     const pa=node.pts[ea],pb=node.pts[eb]
     if(pa&&pb){
      const [bx,by]=place(pa.x+(pb.x-pa.x)*frac,pa.y+(pb.y-pa.y)*frac)
      if(by>8&&by<skyHeight-8&&bx>4&&bx<width-4){
       const light=Math.min(1,pulseBase*alphaScale*effVis)
       drawOpticalSheen(ctx,bx,by,(node.isFeatured?8.5:5.5)+thinkAmt*4,spec.haloOuter||spec.haloInner,.68*light)
       drawStarCore(ctx,bx,by,(node.isFeatured?1.65:1.15)+thinkAmt*.35,spec.alphaCore,.92*light)
      }
     }
    }
   }
  }

  // 3. Jewel-Grade Multi-Magnitude Star Nodes + Precision Astrolabe Corner Ticks on Hero Alpha
  const totalStars=node.pts.length
  for(let i=0;i<totalStars;i++){
   const sp=Math.max(0,Math.min(1,starProg*totalStars-i*.5))
   if(sp<=0)continue
   const pt=node.pts[i]
   const [sx,sy]=place(pt.x,pt.y)
   if(sy<6||sy>skyHeight-6||sx<2||sx>width-2)continue
   const isAlpha=i===node.alpha
   const isBeta=i===node.beta
   const starTw=.82+.18*Math.sin(time*1.55+workTime*.35+pt.phase)
   const starAlpha=Math.min(1,starTw*breath*glowBoost*alphaScale*effVis*sp*(node.isFeatured?1.2:1))
   const baseR=isAlpha?spec.alphaR*(node.isFeatured?1.18:1):(spec.starMin+(spec.starMax-spec.starMin)*pt.mag)*(node.isFeatured?1.12:1)
   const r=focalBoost?baseR*1.16:baseR

   if(isAlpha){
    if(spec.outerHaloR>0){
     drawOpticalSheen(ctx,sx,sy,spec.outerHaloR*(node.isFeatured?1.22:1)*(0.94+0.12*breathWave),spec.haloOuter,starAlpha)
    }
    if(spec.haloR>0){
     drawOpticalSheen(ctx,sx,sy,(focalBoost?11:spec.haloR*(node.isFeatured?1.28:1))*(0.95+0.10*breathWave),spec.haloInner,starAlpha)
    }
    const baseSpike=focalBoost?15:(node.isFeatured?Math.max(18,spec.spikeLen*1.26):spec.spikeLen*.92)
    drawNeedleSpikes(ctx,sx,sy,baseSpike*(0.94+0.12*breathWave+node.glow*.22+thinkAmt*.14),spec.spike,starAlpha,node.isFeatured?Math.max(8,spec.secSpikeLen*1.12):spec.secSpikeLen*.6,spec.subSpike||spec.spike)
    // Open watchmaker quadrant reticle brackets slowly rotating around Hero Alpha star (zero closed rings)
    if(node.isFeatured&&typeof ctx.beginPath==='function'&&typeof ctx.arc==='function'){
     const rr=13.5+breathWave*1.2
     const rot=time*.22+node.phase
     const prevA=ctx.globalAlpha
     ctx.strokeStyle=spec.subSpike||spec.spike
     ctx.lineWidth=.72
     ctx.globalAlpha=Math.min(.62,starAlpha*.46)
     for(let q=0;q<4;q++){
      const a0=rot+q*(Math.PI/2)-.24
      ctx.beginPath()
      ctx.arc(sx,sy,rr,a0,a0+.48)
      ctx.stroke()
     }
     ctx.globalAlpha=prevA
    }
   }else if(isBeta&&(node.isFeatured||node.tier>=2)){
    if(spec.haloR>0){
     drawOpticalSheen(ctx,sx,sy,spec.haloR*(node.isFeatured?.82:.55),spec.haloInner,starAlpha*.74)
    }
    drawNeedleSpikes(ctx,sx,sy,Math.max(10,spec.spikeLen*(node.isFeatured?.68:.48)),spec.spike,starAlpha*.84,node.isFeatured?Math.max(4.5,spec.secSpikeLen*.52):0,spec.subSpike)
   }else if(node.isFeatured&&pt.mag>=.42){
    // Give every major star on the Hero Constellation a crisp mini diamond crosshair instead of plain flat dots
    drawOpticalSheen(ctx,sx,sy,5.5,spec.haloInner,starAlpha*.48)
    drawNeedleSpikes(ctx,sx,sy,5.2+pt.mag*4.5,spec.spike,starAlpha*.62)
   }else if(node.tier>=2&&pt.mag>=.62){
    drawNeedleSpikes(ctx,sx,sy,4.2+pt.mag*3.0,spec.spike,starAlpha*.48)
   }

   drawStarCore(ctx,sx,sy,r,isAlpha?spec.alphaCore:spec.core,starAlpha)
  }

  // 4. Clean bilingual astronomical caption gliding smoothly with the constellation
  if(showCaption&&showLabels&&typeof ctx.fillText==='function'){
   let maxY=node.cy-shift+pose.y,minX=node.cx+pose.x,maxX=node.cx+pose.x
   for(const pt of node.pts){
    const [px,py]=place(pt.x,pt.y)
    if(py>maxY)maxY=py
    if(px<minX)minX=px
    if(px>maxX)maxX=px
   }
   const cxLabel=Math.max(56,Math.min(width-56,(minX+maxX)/2))
   const ly=maxY+(node.tier===3?20:17)
   if(ly>24&&ly<skyHeight-12){
    ctx.fillStyle=spec.label
    ctx.globalAlpha=Math.min(1,(.96+node.glow*.2)*alphaScale*visibility*Math.min(1,starProg*2))
    ctx.font=node.tier===3
     ?'500 10.5px Cinzel, Georgia, serif'
     :node.tier===2
     ?'500 10px Cinzel, Georgia, serif'
     :'400 9.5px Cinzel, Georgia, serif'
    ctx.textAlign='center'
    const label=(lang!=='en'&&(node.tier>=2||node.isFeatured))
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
  setPointer(pt){
   if(binaryMist)binaryMist.setPointer(pt)
  },
  addBinarySplash(cx,cy,time){
   if(binaryMist)binaryMist.splash(cx,cy,time)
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

   // 0. Subtle Diagonal Milky Way Nebula Depth Washes (optical radial sheen, zero flat discs)
   if(milkyBands.length&&typeof ctx.createRadialGradient==='function'){
    const mwAlpha=chatScale*(1+thinkEase*.18)
    for(let i=0;i<milkyBands.length;i++){
     const b=milkyBands[i]
     const breath=isStatic?1:(.92+.08*Math.sin(time*.35+i*1.4))
     drawOpticalSheen(ctx,b.x*width,b.y*skyHeight,Math.max(width*b.rx,skyHeight*b.ry),pal.milkyGlow[b.c%pal.milkyGlow.length],mwAlpha*breath)
    }
   }

   // 1. Lush Stratified Deep-Space Starfield (Milky Way river + vault + open clusters)
   const starAlphaBase=(themeKey==='dawn'?1.0:1.0)*chatScale*(1+thinkEase*.12)
   for(let i=0;i<stars.length;i++){
    const s=stars[i]
    const twinkle=isStatic?1:(.58+.42*Math.sin(time*(s.twinkleSpeed||1.05)+workTime*.25+s.phase))
    const sx=wrapX(s.x+flowTime*s.driftX)
    const sy=wrapY(s.y+flowTime*s.driftY-(hero?0:scrollY*s.depth))
    ctx.globalAlpha=Math.min(1,starAlphaBase*s.alpha*twinkle)
    ctx.fillStyle=s.color
    ctx.fillRect(Math.round(sx),Math.round(sy),s.size,s.size)
   }

   // 1b. Hero First-Magnitude Beacon Stars (razor 4-point diffraction spikes cruising smoothly across the sky)
   if(beacons.length&&typeof ctx.beginPath==='function'&&typeof ctx.arc==='function'){
    const bAlphaBase=(themeKey==='dawn'?.94:.96)*chatScale*(1+thinkEase*.16)
    for(let i=0;i<beacons.length;i++){
     const b=beacons[i]
     const tw=isStatic?1:(.58+.42*Math.sin(time*b.speed+workTime*.35+b.phase))
     const bx=wrapX(b.x+flowTime*b.driftX)
     const by=wrapY(b.y+flowTime*b.driftY)
     const inStack=hero&&bx<Math.min(width*.46,415)&&by<Math.min(skyHeight*.52,375)
     const a=Math.min(1,bAlphaBase*tw*(inStack?.25:1))
     drawOpticalSheen(ctx,bx,by,b.haloR*(.92+.14*tw),pal.beaconHalo,a*.75)
     drawNeedleSpikes(ctx,bx,by,b.spikeLen*(.88+.20*tw),pal.beaconSpike,a*.84)
     drawStarCore(ctx,bx,by,b.r,b.color,a)
    }
   }

   // 1c. Dynamic Waterline 01 Binary Surf-Wake & Ephemeral Motion Trails (never overlapping upper constellations)
   if(binaryMist){
    binaryMist.draw(ctx,time,isStatic,thinkEase,chatScale)
   }
   // 1d. Restrained Directional Breaching Mini Sci-Fi Whales (strictly along open horizon lanes)
   if(miniWhales){
    miniWhales.draw(ctx,time,isStatic,thinkEase,chatScale)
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
     const showCap=(hero||richChat)&&node.isFeatured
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
   if(showLabels&&(hero||richChat)&&activeCon&&typeof ctx.fillText==='function'){
    ctx.fillStyle=pal.telemetry
    ctx.globalAlpha=chatScale*.94
    ctx.font='9px Cinzel, Georgia, serif'
    ctx.textAlign='right'
    const prefix=browseOffset===0?'':'CELESTIAL TOUR · '
    ctx.fillText(`${prefix}${activeCon.en.toUpperCase()}  ${formatRaDec(activeCon)}`,width-22,22)
    ctx.textAlign='left'
   }

   // 4. Preserved Pixel Celestial Body (Pixel Sun on Pure White; Pixel Crescent Moon on Pure Black OLED)
   const bx=Math.round(width*((hero||richChat)?.88:pal.bodyX))
   const by=Math.round(skyHeight*((hero||richChat)?.16:pal.bodyY))
   if(opts.bodies){
    const bodyAlpha=(themeKey==='dawn'?.90:.94)*((hero||richChat)?Math.max(.84,chatScale):Math.min(.84,chatScale*.95))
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
     const r=Math.min((hero||richChat)?23:17,Math.max(14,Math.round(Math.min(width,height)*((hero||richChat)?.025:.019))))
     // Illuminated cool platinum-silver solar corona halo so Alabaster Dawn matches Midnight's celestial richness
     if((hero||richChat)&&pal.sunCorona){
      const coronaBreath=isStatic?1:(.94+.06*Math.sin(time*.7))
      drawOpticalSheen(ctx,bx,by,r*3.4*coronaBreath,pal.sunCorona,bodyAlpha*.92)
     }
     drawPixelSun(ctx,bx,by,r,px,pal.sunCore,pal.sunRim,time)
    }else{
     const r=Math.min((hero||richChat)?26:20,Math.max(15,Math.round(Math.min(width,height)*((hero||richChat)?.028:.022))))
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
    const oceanAlpha=hero?1:chatScale*(richChat?.96:.76)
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
     const rows=Math.min((hero||richChat)?9:6,Math.floor((seaH-10)/9))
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

// =========================================================================
// Defocused 01 Binary Breach Mist (True Depth-of-Field Bokeh Vapor around Whale Leap)
// Pre-renders 3 optical blur tiers onto a tiny cached offscreen atlas ONCE per theme/resize
// for crisp Gaussian defocus at native 60fps with zero per-frame filter overhead.
// =========================================================================
function buildBinaryAtlas(pal){
 if(typeof document==='undefined')return null
 try{
  const cell=44,dpr=2
  const off=document.createElement('canvas')
  off.width=cell*8*dpr
  off.height=cell*dpr
  const g=off.getContext('2d')
  if(!g)return null
  g.scale(dpr,dpr)
  g.textAlign='center'
  g.textBaseline='middle'
  // 4 true optical depth-of-field tiers: foreground giant bokeh -> deep bokeh -> soft mid -> crisp spray
  const specs=[
   {blur:4.2,font:'500 22px Consolas, TidesPixel, monospace',color:pal.binaryBokeh},
   {blur:2.4,font:'500 16px Consolas, TidesPixel, monospace',color:pal.binaryBokeh},
   {blur:1.15,font:'500 12.5px Consolas, TidesPixel, monospace',color:pal.binaryInk},
   {blur:.3,font:'400 10px Consolas, TidesPixel, monospace',color:pal.binaryAccent}
  ]
  for(let tier=0;tier<4;tier++){
   const sp=specs[tier]
   g.font=sp.font
   g.fillStyle=sp.color
   g.filter=`blur(${sp.blur}px)`
   for(let bit=0;bit<2;bit++){
    const idx=tier*2+bit
    g.fillText(bit===0?'0':'1',idx*cell+cell/2,cell/2)
   }
  }
  g.filter='none'
  return {canvas:off,cell,dpr}
 }catch{return null}
}

function createBinaryMist(width,height,horizonY,themeKey,pal,seed){
 const atlas=buildBinaryAtlas(pal)
 const isDawn=themeKey==='dawn'
 const surfWakes=[]
 const trails=[]
 const splashes=[]
 let lastPt=null,lastTime=0

 // 42 lively binary 0/1 surf-wake droplets strictly hugging the lower ocean horizon (well below constellations!)
 const seaBand=Math.max(40,height-horizonY)
 for(let i=0;i<42;i++){
  const u=skyHash(i*19+1,seed+901)
  surfWakes.push({
   x:u*width,
   y:horizonY-10+skyHash(i*19+3,seed+901)*Math.min(seaBand*.65,54),
   speed:-(24+skyHash(i*19+5,seed+901)*28),
   hopAmp:10+skyHash(i*19+6,seed+901)*22,
   rate:.22+skyHash(i*19+7,seed+901)*.26,
   phase:skyHash(i*19+8,seed+901),
   flipRate:1.4+skyHash(i*19+9,seed+901)*1.8,
   scale:.78+skyHash(i*19+10,seed+901)*.42,
   alphaBase:.28+skyHash(i*19+11,seed+901)*.38
  })
 }

 const stamp=(ctx,bit,tier,x,y,scale,alpha)=>{
  if(alpha<=.012)return
  if(atlas&&typeof ctx.drawImage==='function'){
   const idx=tier*2+(bit?1:0)
   const sz=atlas.cell*scale
   ctx.globalAlpha=alpha
   ctx.drawImage(
    atlas.canvas,
    idx*atlas.cell*atlas.dpr,0,atlas.cell*atlas.dpr,atlas.cell*atlas.dpr,
    Math.round(x-sz/2),Math.round(y-sz/2),sz,sz
   )
  }else if(typeof ctx.fillText==='function'){
   ctx.font=tier===0?'500 18px Consolas, monospace':tier===1?'500 14px Consolas, monospace':tier===2?'500 11.5px Consolas, monospace':'400 10px Consolas, monospace'
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   ctx.fillStyle=tier===3?pal.binaryAccent:(tier===2?pal.binaryInk:pal.binaryBokeh)
   ctx.globalAlpha=alpha*(tier===0?.45:tier===1?.68:1)
   ctx.fillText(bit?'1':'0',Math.round(x),Math.round(y))
   ctx.textAlign='left'
   ctx.textBaseline='alphabetic'
  }
 }

 return {
  setPointer(pt){
   if(!pt){lastPt=null;return}
   const x=pt.x*width,y=pt.y*horizonY
   // Emit sleek ephemeral defocused 0/1 wake ribbons only while cursor actively moves
   if(lastPt&&Math.hypot(x-lastPt.x,y-lastPt.y)>18){
    const dx=x-lastPt.x,dy=y-lastPt.y
    for(let k=0;k<2;k++){
     trails.push({
      x:x+(k-.5)*10,y:y+(k-.5)*8,
      vx:-dx*.22+(k-.5)*18,vy:-dy*.22-14,
      born:lastTime,life:.85+k*.25,
      bit:(trails.length+k)%2,scale:.82+k*.24
     })
    }
    if(trails.length>28)trails.splice(0,trails.length-28)
    lastPt={x,y}
   }else if(!lastPt){
    lastPt={x,y}
   }
  },
  splash(cx,cy,time){
   for(let i=0;i<14;i++){
    const ang=-Math.PI*.92+(i/13)*Math.PI*.84+(skyHash(i*7+Math.floor(cx+cy),seed)-.5)*.32
    const spd=44+skyHash(i*11+Math.floor(time*17),seed)*84
    splashes.push({
     x:cx+(skyHash(i*5+2,seed)-.5)*22,
     y:cy+(skyHash(i*5+3,seed)-.5)*14,
     vx:Math.cos(ang)*spd,
     vy:Math.sin(ang)*spd-16,
     born:time,
     life:1.35+skyHash(i*13+3,seed)*.55,
     bit:i%2,
     softStart:i%2===0,
     scale:.88+skyHash(i*17+5,seed)*.42
    })
   }
   if(splashes.length>40)splashes.splice(0,splashes.length-40)
  },
  draw(ctx,time,isStatic,thinkEase,chatScale){
   lastTime=time
   const baseVis=(isDawn?.76:.94)*chatScale*(1+thinkEase*.22)

   // 1. Waterline 01 binary surf-wake skimming & leaping gracefully along the pixel ocean horizon
   for(let i=0;i<surfWakes.length;i++){
    const w=surfWakes[i]
    const age=isStatic?w.phase:((time*w.rate+w.phase)%1)
    const x=((((w.x+(isStatic?0:time*w.speed))%width)+width)%width)
    const arcY=Math.sin(age*Math.PI)*w.hopAmp
    const y=w.y-arcY
    const env=Math.sin(age*Math.PI)
    const tier=age<.28?3:(age<.60?2:(age<.84?1:0))
    const bit=Math.floor((isStatic?0:time*w.flipRate)+w.phase*19)%2
    const alpha=Math.min(.72,env*w.alphaBase*baseVis*(tier===0?.62:1))
    stamp(ctx,bit,tier,x,y,w.scale*(.88+age*.34),alpha)
   }

   // 2. Ephemeral cursor wake 0/1 motion trails (zero clutter at rest)
   for(let i=trails.length-1;i>=0;i--){
    const tr=trails[i]
    const age=(time-tr.born)/tr.life
    if(age<0||age>=1){trails.splice(i,1);continue}
    const ease=1-(1-age)*(1-age)
    const x=tr.x+tr.vx*ease,y=tr.y+tr.vy*ease
    const tier=age<.25?3:(age<.55?2:(age<.82?1:0))
    const fade=(1-age)*(1-age)
    stamp(ctx,tr.bit,tier,x,y,tr.scale*(.85+age*.45),fade*.58*baseVis)
   }

   // 3. Click binary sea-spray splash dissolving cleanly into defocused bokeh
   for(let i=splashes.length-1;i>=0;i--){
    const s=splashes[i]
    const age=(time-s.born)/s.life
    if(age<0||age>=1){splashes.splice(i,1);continue}
    const ease=1-(1-age)*(1-age)
    const x=s.x+s.vx*ease
    const y=s.y+s.vy*ease
    const tier=s.softStart?(age<.40?2:(age<.70?1:0)):(age<.22?3:(age<.50?2:(age<.78?1:0)))
    const fade=Math.min(1,age/.12)*(1-age)
    const bit=(s.bit+Math.floor(age*3))%2
    stamp(ctx,bit,tier,x,y,s.scale*(.88+age*.46),fade*.70*baseVis)
   }
   ctx.globalAlpha=1
  }
 }
}

// =========================================================================
// Restrained Directional Breaching Mini Sci-Fi Whales
// Strictly confined to 1-2 open-water horizon lanes with generous quiet intervals
// and alternating leap directions (rightward / leftward) — never crowding the sky.
// =========================================================================
const MINI_WHALE_SHAPE=[
 '..............01110.....',
 '..1.........01111110....',
 '.101.......1111111110...',
 '..101....0111111111110..',
 '...0101011111111111111..',
 '..101..01111111111110...',
 '.10.....01111001100.....',
 '.........010............',
 '........01..............'
]

function createMiniWhalePod(width,horizonY,themeKey,pal,seed,quiet=false){
 const isDawn=themeKey==='dawn'
 const lanes=quiet
  ?[
   // Active-chat flanking ocean margins (safely clear of the centered 770px chat column & composer)
   {baseX:width*.88,span:Math.min(126,Math.max(76,width*.10)),peakH:Math.min(54,Math.max(34,horizonY*.082)),cycle:11.8,breachDur:2.8,phase:8.6,scale:.90,firstDir:-1}
  ]
  :[
   // Primary open-sea lane on the right side (safely clear of left welcome card and upper constellations)
   {baseX:width*.77,span:Math.min(144,Math.max(88,width*.12)),peakH:Math.min(64,Math.max(40,horizonY*.098)),cycle:9.6,breachDur:2.9,phase:7.7,scale:1,firstDir:-1}
  ]
 if(quiet&&width>=960){
  lanes.push({baseX:width*.12,span:Math.min(118,Math.max(74,width*.095)),peakH:Math.min(48,Math.max(32,horizonY*.074)),cycle:15.4,breachDur:2.6,phase:3.4,scale:.82,firstDir:1})
 }else if(!quiet&&width>=940){
  // Secondary lower-center open water lane on wide screens only, staggered completely out of phase
  lanes.push({baseX:width*.44,span:Math.min(122,Math.max(78,width*.10)),peakH:Math.min(52,Math.max(36,horizonY*.080)),cycle:13.2,breachDur:2.6,phase:3.5,scale:.86,firstDir:1})
 }

 const drawWhaleBody=(ctx,x,y,angle,dir,scale,alpha,time)=>{
  const cols=MINI_WHALE_SHAPE[0].length,rows=MINI_WHALE_SHAPE.length
  const cell=2.25*scale
  const ox=-cols*cell*.5,oy=-rows*cell*.5
  ctx.save?.()
  if(typeof ctx.translate==='function'&&typeof ctx.rotate==='function'&&typeof ctx.scale==='function'){
   ctx.translate(x,y)
   ctx.rotate(angle)
   ctx.scale(dir,1)
  }
  const hasText=typeof ctx.fillText==='function'
  if(hasText){
   ctx.font=`500 ${Math.max(4,Math.round(cell*1.65))}px Consolas, TidesPixel, monospace`
   ctx.textAlign='center'
   ctx.textBaseline='middle'
  }
  const flipTick=Math.floor(time*6)
  for(let r=0;r<rows;r++){
   const line=MINI_WHALE_SHAPE[r]
   for(let c=0;c<cols;c++){
    const ch=line[c]
    if(ch==='.')continue
    const px=ox+(c+.5)*cell,py=oy+(r+.5)*cell
    const isEye=r===3&&c===18
    const isEdge=ch==='0'
    const isBelly=r>=5&&c>=9
    const bit=((ch==='1'?1:0)+(flipTick+c*3+r*5))%2
    const lum=isEye?1:(isEdge?.54:(isBelly?.70:.94))
    ctx.globalAlpha=alpha*lum
    ctx.fillStyle=isEye?pal.binaryAccent:(isEdge||isBelly?pal.binaryBokeh:pal.binaryInk)
    const dot=isEdge?cell*.64:cell*.84
    ctx.fillRect(px-dot*.5,py-dot*.5,dot,dot)
    if(hasText&&!isEdge&&(c+r)%2===0){
     ctx.globalAlpha=alpha*(isBelly?.52:.80)
     ctx.fillStyle=pal.binaryAccent
     ctx.fillText(bit?'1':'0',px,py)
    }
   }
  }
  if(hasText){ctx.textAlign='left';ctx.textBaseline='alphabetic'}
  ctx.restore?.()
 }

 return {
  lanes,
  sampleState(time,isStatic){
   const active=[]
   for(let li=0;li<lanes.length;li++){
    const ln=lanes[li]
    if(isStatic){
     if(!quiet&&li===0)active.push({lane:li,x:ln.baseX,y:horizonY-ln.peakH*.88,angle:0.06,dir:ln.firstDir,u:.46,alpha:.82,scale:ln.scale,entryX:ln.baseX-ln.firstDir*ln.span*.5,exitX:ln.baseX+ln.firstDir*ln.span*.5})
     continue
    }
    const t=time+ln.phase
    const cycleIdx=Math.floor(t/ln.cycle)
    const local=t-cycleIdx*ln.cycle
    if(local<0||local>ln.breachDur)continue
    const u=local/ln.breachDur
    // Alternate leap direction across cycles so mini whales breach both leftward and rightward naturally
    const dir=(cycleIdx%2===0)?ln.firstDir:-ln.firstDir
    const shift=(skyHash(cycleIdx*17+li*31+3,seed+401)-.5)*Math.min(quiet?44:72,width*(quiet?.035:.06))
    const minX=width*(quiet?.07:.18),maxX=width*(quiet?.93:.88)
    const cx=Math.max(minX,Math.min(maxX,ln.baseX+shift))
    const startX=cx-dir*ln.span*.5
    const endX=cx+dir*ln.span*.5
    const x=startX+(endX-startX)*u
    const arc=Math.sin(u*Math.PI)
    const y=horizonY+10-arc*(ln.peakH+10)
    // Instantaneous velocity tangent for realistic nose-up emergence -> level crest -> nose-down plunge
    const vx=(endX-startX)/ln.breachDur
    const vy=-Math.PI*Math.cos(u*Math.PI)*(ln.peakH+10)/ln.breachDur
    const rawAngle=Math.atan2(vy,Math.abs(vx))*dir
    const angle=Math.max(-.72,Math.min(.72,rawAngle))
    const env=Math.min(1,u/.10)*Math.min(1,(1-u)/.10)
    active.push({lane:li,x,y,angle,dir,u,alpha:env*(isDawn?.84:.92),scale:ln.scale,entryX:startX,exitX:endX})
   }
   return active
  },
  draw(ctx,time,isStatic,thinkEase,chatScale){
   const active=this.sampleState(time,isStatic)
   if(!active.length)return
   const visScale=chatScale*(quiet?(.68+thinkEase*.30):(1+thinkEase*.18))

   // Clip cleanly at the waterline so whales truly emerge out of and plunge back under the sea surface
   ctx.save?.()
   if(typeof ctx.beginPath==='function'&&typeof ctx.rect==='function'&&typeof ctx.clip==='function'){
    ctx.beginPath()
    ctx.rect(0,0,width,horizonY+3)
    ctx.clip()
   }

   for(let i=0;i<active.length;i++){
    const w=active[i]
    const a=Math.min(1,w.alpha*visScale)
    // Subtle optical aura hugging the breaching baby whale
    drawOpticalSheen(ctx,w.x,w.y,22*w.scale,pal.beaconHalo,a*.42)

    // Delicate trailing 01 micro-droplets arcing behind the tail fluke
    if(!isStatic&&typeof ctx.fillText==='function'){
     ctx.font='400 8.5px Consolas, TidesPixel, monospace'
     ctx.textAlign='center'
     ctx.textBaseline='middle'
     for(let k=1;k<=5;k++){
      const tu=w.u-k*.042
      if(tu<=.02||tu>=.98)continue
      const tx=w.entryX+(w.exitX-w.entryX)*tu
      const ty=horizonY+10-Math.sin(tu*Math.PI)*(lanes[w.lane].peakH+10)+k*1.6
      const fade=(1-k/6)*a*.62
      ctx.globalAlpha=fade
      ctx.fillStyle=k<=2?pal.binaryAccent:pal.binaryBokeh
      ctx.fillText((k+Math.floor(time*5))%2?'1':'0',Math.round(tx),Math.round(ty))
     }
     ctx.textAlign='left'
     ctx.textBaseline='alphabetic'
    }

    drawWhaleBody(ctx,w.x,w.y,w.angle,w.dir,w.scale,a,time)

    // Waterline breach & plunge splash spray (only right at launch u<.26 and splashdown u>.74)
    if(!isStatic&&(w.u<.26||w.u>.74)){
     const isEntry=w.u<.26
     const su=isEntry?(w.u/.26):((w.u-.74)/.26)
     const sx=isEntry?w.entryX:w.exitX
     const fade=Math.sin(su*Math.PI)*a*.75
     for(let p=0;p<6;p++){
      const spread=(p-2.5)*7.5*(.4+su*.9)
      const lift=Math.sin(su*Math.PI)*(9+(p%3)*7)*w.scale
      ctx.globalAlpha=fade*(p%2===0?.95:.65)
      ctx.fillStyle=p%2===0?pal.binaryAccent:pal.binaryInk
      ctx.fillRect(Math.round(sx+spread),Math.round(horizonY-lift),2,2)
     }
    }
   }
   ctx.restore?.()

   // Subtle expanding pixel water-ripple bars right on the horizon at breach / splashdown
   if(!isStatic){
    for(let i=0;i<active.length;i++){
     const w=active[i]
     const a=Math.min(1,w.alpha*visScale)
     const drawRipple=(rx,su)=>{
      if(su<=0||su>=1)return
      const rw=Math.round((14+su*44)*w.scale)
      ctx.globalAlpha=(1-su)*a*.58
      ctx.fillStyle=pal.shimmer[0]
      ctx.fillRect(Math.round(rx-rw/2),horizonY+1,rw,1)
      if(su>.18){
       const rw2=Math.round((8+su*26)*w.scale)
       ctx.globalAlpha=(1-su)*a*.34
       ctx.fillRect(Math.round(rx-rw2/2),horizonY+4,rw2,1)
      }
     }
     if(w.u<.36)drawRipple(w.entryX,w.u/.36)
     if(w.u>.68)drawRipple(w.exitX,(w.u-.68)/.32)
    }
   }
   ctx.globalAlpha=1
  }
 }
}

// =========================================================================
// Celestial Character Ripples Background (adapted from zkforge/dsh-claude-desktop-theme, MIT)
// =========================================================================
const RIPPLE_GLYPHS='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ·✦✧'
const RIPPLE_HEART=[0.808,0.237,-0.047,-0.187,-0.048,-0.046,-0.005,-0.035]
function rippleSmooth(a,b,v){
 const t=Math.max(0,Math.min(1,(v-a)/(b-a)))
 return t*t*(3-2*t)
}
function rippleNoise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy
 const sx=fx*fx*fx*(fx*(fx*6-15)+10),sy=fy*fy*fy*(fy*(fy*6-15)+10)
 const h=(a,b)=>skyHash(a*374761+b*668265,1337)
 const top=h(ix,iy)+(h(ix+1,iy)-h(ix,iy))*sx
 const bot=h(ix,iy+1)+(h(ix+1,iy+1)-h(ix,iy+1))*sx
 return (top+(bot-top)*sy)*2-1
}
function rippleHeartReach(ang){
 let r=0
 for(let i=0;i<RIPPLE_HEART.length;i++)r+=RIPPLE_HEART[i]*Math.cos(i*ang)
 return r
}
function createRippleScene(width,height,theme){
 const themeKey=theme==='dawn'?'dawn':'midnight'
 const gw=10,gh=16
 const cols=Math.ceil(width/gw),rows=Math.ceil(height/gh)
 const cells=[]
 for(let r=0;r<rows;r++){
  const y=r*gh+gh*.5
  const edgeY=rippleSmooth(0,Math.min(90,height*.16),Math.min(y,height-y))
  for(let c=0;c<cols;c++){
   const x=c*gw+gw*.5
   const edgeX=rippleSmooth(0,Math.min(90,width*.14),Math.min(x,width-x))
   // Keep the left hero stats & inscription stack comfortably legible while ripples shimmer freely elsewhere.
   const inStackX=1-rippleSmooth(width*.52,width*.66,x)
   const inStackY=1-rippleSmooth(height*.58,height*.74,y)
   const stackQuiet=1-inStackX*inStackY*.76
   const grain=skyHash(c*19+r*997,409)
   cells.push({c,r,x,y,grain,edge:edgeX*edgeY*stackQuiet})
  }
 }
 const impulses=[]
 const scale=Math.max(320,Math.min(width,height,900))
 const ink=themeKey==='dawn'?'#6a7280':'#cbd7ea'
 const accent=themeKey==='dawn'?'#4d6bfe':'#eef4ff'

 return {
  addImpulse(nx,ny,time){
   impulses.push({x:nx*width,y:ny*height,born:time,heart:skyHash(Math.floor(nx*997+ny*311+time*13),31)<.45})
   if(impulses.length>8)impulses.shift()
  },
  draw(ctx,time,isStatic,chatScale=1){
   const t=isStatic?2.4:time*.45
   ctx.font='11px Consolas, TidesPixel, monospace'
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   for(let i=impulses.length-1;i>=0;i--){
    if(time-impulses[i].born>2.8)impulses.splice(i,1)
   }
   for(let i=0;i<cells.length;i++){
    const cell=cells[i]
    if(cell.edge<.02)continue
    const nx=cell.x/scale,ny=cell.y/scale
    const u=nx+.24*rippleNoise(nx*2+t*.08,ny*2-t*.10)
    const v=ny+.22*rippleNoise(nx*2.2+19-t*.09,ny*2+t*.07)
    const dA=Math.hypot((u-.2)*.86,v-.62)
    const dB=Math.hypot(u-1.08,(v+.16)*.8)
    const fA=Math.sin(dA*9.2-t*2.0)
    const fB=Math.sin(dB*7.8-t*1.5)
    const crest=rippleSmooth(.62,.96,fA*.62+fB*.45)
    const dash=rippleSmooth(.10,.45,rippleNoise(u*7.5-t*.12,v*7.5+t*.08))
    let light=crest*dash*.42
    let clickGlow=0
    for(let k=0;k<impulses.length;k++){
     const imp=impulses[k]
     const age=(time-imp.born)/2.8
     if(age<0||age>=1)continue
     const dx=(cell.x-imp.x)/scale,dy=(cell.y-imp.y)/scale
     const rad=age*1.18,thick=.032+age*.03
     let dist=Math.hypot(dx,dy)
     if(imp.heart&&dist>.001)dist=dist/Math.max(.45,rippleHeartReach(Math.atan2(dx,-dy)))
     const f=(dist-rad)/thick
     if(Math.abs(f)<3.5){
      const fade=rippleSmooth(0,.06,age)*(1-rippleSmooth(.42,1,age))
      clickGlow+=Math.exp(-f*f)*fade*.72
     }
    }
    const total=light*(1-Math.min(1,clickGlow*2))+clickGlow
    const alpha=Math.min(.68,(.016+cell.grain*.014)+total*1.35*(.5+.5*cell.grain))*cell.edge*chatScale
    if(alpha<.022)continue
    const tick=isStatic?0:Math.floor((time*1000)/(340+cell.grain*420)+cell.grain*17)
    const gIdx=Math.floor(skyHash(cell.c+tick*1013,cell.r)*RIPPLE_GLYPHS.length)
    ctx.fillStyle=clickGlow>.18?accent:ink
    ctx.globalAlpha=alpha
    ctx.fillText(RIPPLE_GLYPHS[gIdx],cell.x,cell.y)
   }
   ctx.globalAlpha=1
  }
 }
}
