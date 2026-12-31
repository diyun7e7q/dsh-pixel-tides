import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('.',import.meta.url))
const file=p=>fs.readFileSync(dir+p,'utf8')

const state=new Function(file('src/state.js')+';return {classifyCalls,phaseOf,mood,summarizeSessions,voyageMilestone}')()
const art=new Function(file('src/art.js')+';return {states,ACCESSORIES,PET_REACTIONS,PET_REACTION_POPS,PET_REACTION_DURATIONS,frameSVG,particleSVG,miniScene,pickPetReaction,playPetReaction,icon}')()
const con88=new Function(file('src/constellations88.js')+';return {CONSTELLATIONS_88,CONSTELLATION_BY_ID,ZODIAC_SIGNS,ZODIAC_IDS,ZODIAC_BY_ID,formatRaDec,renderConstellationSVG}')()
const insc=new Function(file('src/inscriptions.js')+';return {INSCRIPTIONS_88,NATAL_INSCRIPTIONS_12,getConstellationInscription,constellationGlyphSVG,ZODIAC_GLYPH_PATHS,ELEMENT_GLYPH_PATHS}')()
const astro=new Function(
 'CONSTELLATIONS_88','CONSTELLATION_BY_ID','ZODIAC_SIGNS','getConstellationInscription','constellationGlyphSVG',
 file('src/astrology.js')+';return {ASTRO_WEIGHTS,ELEMENT_META,DAY_RULERS,MAJOR_ASPECTS,DEFAULT_NATAL,normalizeNatal,getNatalMaxDays,getNatalSunSign,computeJulianDay,computeSolarPosition,computeLunarPhase,getDayRuler,detectMajorAspect,generateDailyReading}'
)(con88.CONSTELLATIONS_88,con88.CONSTELLATION_BY_ID,con88.ZODIAC_SIGNS,insc.getConstellationInscription,insc.constellationGlyphSVG)
const space=new Function('CONSTELLATIONS_88','formatRaDec',file('src/space.js')+';return {SKY_THEMES,createSkyScene,createRippleScene,constellationFloat,spawnShootingStar}')(con88.CONSTELLATIONS_88,con88.formatRaDec)

test('v1.0.0 core preserved: nested live calls & mood precedence',()=>{
 assert.equal(state.classifyCalls([{name:'read_file',phase:'start',subCalls:[{name:'bash',phase:'start'}]}]),'coding')
 assert.equal(state.classifyCalls([{name:'web_search',phase:'prepare'}]),'searching')
 assert.equal(state.classifyCalls([{name:'view_file',phase:'start'}]),'reading')
 assert.equal(state.classifyCalls([{name:'read_file',phase:'end'}]),'')
 assert.equal(state.mood('running',true,'coding','idle'),'waiting')
 assert.equal(state.mood('error',false,'','idle'),'error')
 assert.equal(state.mood('running',false,'','idle'),'thinking')
 assert.equal(state.phaseOf({running:false,lastAgentError:{message:'x'}}),'error')
})

test('v1.0.0 core preserved: real session activity summary and 26-week (182-day) heatmap',()=>{
 const now=new Date('2026-04-20T15:30:00')
 const snap={byId:{
  a:{id:'a',updatedAt:new Date('2026-04-20T10:00:00').getTime(),cwd:'E:/DSH-Pixel'},
  b:{id:'b',updatedAt:new Date('2026-04-20T10:30:00').getTime(),cwd:'E:/DSH-Pixel'},
  c:{id:'c',updatedAt:new Date('2026-04-10T21:10:00').getTime(),cwd:'E:/Other'},
  blank:{id:'blank',blank:true,updatedAt:now.getTime()},
  sub:{id:'sub',parentSessionId:'a',updatedAt:now.getTime()}
 }}
 const all=state.summarizeSessions(snap,'all',now)
 assert.equal(all.sessions,3)
 assert.equal(all.activeDays,2)
 assert.equal(all.today,2)
 assert.equal(all.workspaces,2)
 assert.equal(all.topWorkspace,'DSH-Pixel')
 assert.equal(all.peakHour,'10:00')
 assert.equal(all.heat.length,182)
 const week=state.summarizeSessions(snap,'7d',now)
 assert.equal(week.sessions,2)
 assert.equal(week.activeDays,1)
 assert.equal(all.peakHourCount,2)
 assert.equal(all.heat.every(cell=>cell.scoped),true)
 assert.equal(week.heat.find(cell=>cell.date==='2026-04-20').scoped,true)
 assert.equal(week.heat.find(cell=>cell.date==='2026-04-10').scoped,false)
})

test('activity range tabs scope every derived metric; old sessions do not dominate a short range',()=>{
 const now=new Date('2026-04-20T15:30:00')
 const snap={byId:{
  old1:{id:'old1',updatedAt:new Date('2026-03-10T21:05:00').getTime(),cwd:'E:/Old'},
  old2:{id:'old2',updatedAt:new Date('2026-03-11T21:25:00').getTime(),cwd:'E:/Old'},
  old3:{id:'old3',updatedAt:new Date('2026-03-11T21:45:00').getTime(),cwd:'E:/Old'},
  recent1:{id:'recent1',updatedAt:new Date('2026-04-20T10:00:00').getTime(),cwd:'E:/New'},
  recent2:{id:'recent2',updatedAt:new Date('2026-04-19T10:30:00').getTime(),cwd:'E:/New',running:true}
 }}
 const all=state.summarizeSessions(snap,'all',now)
 assert.equal(all.peakHour,'21:00')
 assert.equal(all.peakHourCount,3)
 assert.equal(all.topWorkspace,'Old')
 for(const range of ['7d','30d']){
  const scoped=state.summarizeSessions(snap,range,now)
  assert.equal(scoped.sessions,2)
  assert.equal(scoped.activeDays,2)
  assert.equal(scoped.peakHour,'10:00',`${range} peak must ignore out-of-range sessions`)
  assert.equal(scoped.peakHourCount,2)
  assert.equal(scoped.topWorkspace,'New')
  assert.equal(scoped.running,1)
  assert.equal(scoped.today,1)
  assert.equal(scoped.heat.filter(cell=>cell.scoped&&!cell.future).length,range==='7d'?7:30)
 }
})

test('whale animations & accessories preserved; theme previews converged to 2 themes only',()=>{
 assert.equal(art.states.length,9)
 assert.deepEqual(art.ACCESSORIES,['none','crown','shades','helmet','scarf'])
 for(const stateName of art.states)for(let f=0;f<5;f++){
  const markup=art.frameSVG(stateName,f,'crown')
  assert.match(markup,/viewBox="0 0 32 24"/)
  assert.match(markup,/class="tide-whale-hat"/)
 }
 for(const kind of ['heart','bubble','note','spark','star','drop'])assert.match(art.particleSVG(kind),/class="tide-pop-svg"/)
 assert.match(art.miniScene('midnight'),/class="mini-scene"/)
 assert.match(art.miniScene('dawn'),/class="mini-scene"/)
 // Dusk / ink theme completely removed: miniScene should not emit old Dusk sunset bands
 assert.ok(!art.miniScene('dawn').includes('#eb964d'))
 assert.ok(!art.miniScene('midnight').includes('#eb964d'))
 // Expanded 8 pixel-whale click reactions with anti-repeat selection and full choreography
 assert.deepEqual(art.PET_REACTIONS,['spout','hop','wag','flip','dive','nuzzle','dash','sing'])
 for(const r of art.PET_REACTIONS){
  assert.ok(art.PET_REACTION_DURATIONS[r]>=600,`duration defined for ${r}`)
  assert.ok(Array.isArray(art.PET_REACTION_POPS[r])&&art.PET_REACTION_POPS[r].length>=3,`particles mapped for ${r}`)
  const animated=[]
  const mockArt={querySelector(sel){return {animate(frames,opts){animated.push({sel,frames,opts});return {finished:Promise.resolve(),cancel(){}}}}}}
  art.playPetReaction(mockArt,r,false,1)
  assert.ok(animated.some(a=>a.sel==='.tide-whale-body'),`${r} animates body`)
  assert.ok(animated.some(a=>a.sel==='.tide-whale-eye'),`${r} animates eye`)
 }
 for(const last of art.PET_REACTIONS){
  for(const draw of [0,0.25,0.5,0.75,0.999]){
   assert.notEqual(art.pickPetReaction(()=>draw,last),last,`pickPetReaction never repeats ${last}`)
  }
 }
 // Search pixel icon uses non-collapsing coordinates (10, not 11) so 14px UI buttons keep right/bottom edges intact
 assert.ok(!art.icon('search').includes('M11 3h1'), 'search icon avoids 14px crispEdges stroke collapse')
 // Left sidebar refinement uses stable selectors and whale-blue active indicator
 const cssSrc=file('src/theme.css')
 assert.match(cssSrc,/\[class\*="_root"\]:has\(\[class\*="_newSessionRow"\]\):not\(\[class\*="_collapsed"\]\) button\[class\*="_newSession"\]/)
 assert.match(cssSrc,/\[data-row-key\^="session:"\]\[class\*="_selected"\]::before/)
})

test('all 88 IAU constellations have Western metadata, frameless SVG (no outer ring), and 100 unique bilingual inscriptions',()=>{
 assert.equal(con88.CONSTELLATIONS_88.length,88)
 assert.equal(con88.ZODIAC_SIGNS.length,12)
 const zodiacCount=con88.CONSTELLATIONS_88.filter(c=>c.zodiac).length
 assert.equal(zodiacCount,12)
 assert.equal(con88.CONSTELLATIONS_88.length-zodiacCount,76)

 const validElements=new Set(['fire','earth','air','water'])
 const zhSeen=new Set(),enSeen=new Set()
 for(const c of con88.CONSTELLATIONS_88){
  assert.ok(validElements.has(c.element),`invalid element for ${c.id}: ${c.element}`)
  assert.ok(typeof c.eclipticLon==='number'&&c.eclipticLon>=0&&c.eclipticLon<360,`invalid eclipticLon for ${c.id}`)
  assert.equal(c.mags.length,c.stars.length)
  assert.equal(c.mags[c.alpha],1)

  const svg=con88.renderConstellationSVG(c,{animate:true})
  assert.ok(!svg.includes('tide-con-ring'),`forbidden outer astrolabe ring found in ${c.id}`)
  assert.match(svg,/tide-con-star alpha/)

  const ins=insc.getConstellationInscription(c.id,c.zodiac?2:1)
  assert.ok(ins.zh&&ins.zh.length>=8&&ins.en&&ins.en.length>=16,`invalid inscription for ${c.id}`)
  assert.ok(!zhSeen.has(ins.zh),`duplicate zh inscription: ${ins.zh}`)
  assert.ok(!enSeen.has(ins.en),`duplicate en inscription: ${ins.en}`)
  zhSeen.add(ins.zh);enSeen.add(ins.en)

  const glyph=insc.constellationGlyphSVG(c.id,c.element)
  assert.match(glyph,/class="tide-glyph-svg/)
  assert.match(glyph,/stroke="currentColor"/)
 }

 // Verify all 12 Tier 3 dedicated natal inscriptions are distinct from Tier 2 & Tier 1
 for(const z of con88.ZODIAC_SIGNS){
  const t2=insc.getConstellationInscription(z.id,2)
  const t3=insc.getConstellationInscription(z.id,3)
  assert.notEqual(t3.zh,t2.zh,`Tier 3 natal zh must elevate beyond Tier 2 for ${z.id}`)
  assert.notEqual(t3.en,t2.en,`Tier 3 natal en must elevate beyond Tier 2 for ${z.id}`)
  assert.ok(!zhSeen.has(t3.zh),`duplicate Tier 3 zh: ${t3.zh}`)
  assert.ok(!enSeen.has(t3.en),`duplicate Tier 3 en: ${t3.en}`)
  zhSeen.add(t3.zh);enSeen.add(t3.en)
 }
 assert.equal(zhSeen.size,100)
 assert.equal(enSeen.size,100)
})

test('Western astrology engine: 5 factors, boundaries, lunar phases, planetary rulers, and major aspects',()=>{
 assert.equal(Object.values(astro.ASTRO_WEIGHTS).reduce((a,b)=>a+b,0),100)

 // Natal tropical zodiac date boundaries including leap day Feb 29
 const boundaries=[
  [3,21,'Ari'],[4,19,'Ari'],[4,20,'Tau'],[5,20,'Tau'],[5,21,'Gem'],[6,21,'Gem'],
  [6,22,'Cnc'],[7,22,'Cnc'],[7,23,'Leo'],[8,22,'Leo'],[8,23,'Vir'],[9,22,'Vir'],
  [9,23,'Lib'],[10,23,'Lib'],[10,24,'Sco'],[11,22,'Sco'],[11,23,'Sgr'],[12,21,'Sgr'],
  [12,22,'Cap'],[1,19,'Cap'],[1,20,'Aqr'],[2,18,'Aqr'],[2,19,'Psc'],[2,29,'Psc'],[3,20,'Psc']
 ]
 for(const [m,d,exp] of boundaries){
  assert.equal(astro.getNatalSunSign(m,d).sign.id,exp,`expected ${exp} for ${m}/${d}`)
 }

 // All 7 Chaldean weekday planetary rulers
 const expectedRulers=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn']
 const seenRulers=[]
 for(let i=0;i<7;i++){
  // 2026-12-20 is Sunday
  seenRulers.push(astro.getDayRuler(new Date(2026,11,20+i,12,0,0)).id)
 }
 assert.deepEqual(seenRulers,expectedRulers)

 // All 4 primary lunar phases appear naturally across a 30-day synodic cycle
 const phases=new Set()
 for(let i=0;i<30;i++){
  const jd=astro.computeJulianDay(new Date(2026,5,1+i,12,0,0))
  const sun=astro.computeSolarPosition(jd)
  phases.add(astro.computeLunarPhase(jd,sun.lon).phase)
 }
 assert.deepEqual([...phases].sort(),['Full','New','Waning','Waxing'])

 // All 5 Ptolemaic major aspects detected cleanly
 assert.equal(astro.detectMajorAspect(15,18).id,'conjunction')
 assert.equal(astro.detectMajorAspect(15,74).id,'sextile')
 assert.equal(astro.detectMajorAspect(15,103).id,'square')
 assert.equal(astro.detectMajorAspect(15,134).id,'trine')
 assert.equal(astro.detectMajorAspect(15,193).id,'opposition')
 assert.equal(astro.detectMajorAspect(15,52),null)
})

test('Western astrology engine: same-day stability, zero consecutive repeats, birth-date personalization, and 3-tier elevation',()=>{
 const natalVirgo={enabled:true,month:9,day:8}
 const natalAries={enabled:true,month:4,day:5}

 // 1. Strict same-day determinism across times of day
 const morning=astro.generateDailyReading(new Date('2026-12-24T00:05:00'),natalVirgo)
 const midnight=astro.generateDailyReading(new Date('2026-12-24T23:55:00'),natalVirgo)
 assert.deepEqual(morning,midnight)
 assert.equal(morning.personalized,true)
 assert.ok(morning.reasonSummary.includes(morning.factors.lunar.phaseZh))
 assert.ok(morning.reasonSummary.includes(morning.factors.dayRuler.zh))

 // 2. Explainable score breakdown sums cleanly to total
 const sumBreakdown=Object.values(morning.breakdown).reduce((a,b)=>a+b,0)
 assert.ok(Math.abs(sumBreakdown-morning.score)<0.1,`breakdown sum ${sumBreakdown} vs score ${morning.score}`)

 // 3. Different birth dates produce distinct daily constellations & exact birthday honors Tier 3 Natal Sign
 const ariesReading=astro.generateDailyReading(new Date('2026-12-25T12:00:00'),natalAries)
 const virgoXmas=astro.generateDailyReading(new Date('2026-12-25T12:00:00'),natalVirgo)
 const capBirthday=astro.generateDailyReading(new Date('2026-12-25T12:00:00'),{enabled:true,month:12,day:25})
 const virBirthday=astro.generateDailyReading(new Date('2026-09-08T12:00:00'),natalVirgo)
 assert.notEqual(virgoXmas.constellation.id,ariesReading.constellation.id,'different birth dates should drive distinct daily constellations')
 assert.equal(capBirthday.constellation.id,'Cap','exact birthday must honor Tier 3 Natal Sun Sign')
 assert.equal(capBirthday.tier,3)
 assert.equal(virBirthday.constellation.id,'Vir','exact Virgo birthday must honor Tier 3 Natal Sun Sign')
 assert.equal(virBirthday.tier,3)
 assert.ok(capBirthday.connectionNote&&capBirthday.connectionNote.length>=8,'expected clear astrological connectionNote')
 // High-latitude polar constellations must be attenuated by true ecliptic latitude (UMi does not hijack Dec 25 Full Moon)
 assert.ok(con88.CONSTELLATION_BY_ID.UMi.eclipticBelt<0.55,'polar UMi must have low eclipticBelt')
 assert.notEqual(ariesReading.constellation.id,'UMi')
 assert.notEqual(virgoXmas.constellation.id,'UMi')
 assert.equal(morning.factors.natal.sign.id,'Vir')
 assert.equal(ariesReading.factors.natal.sign.id,'Ari')
 assert.ok(ariesReading.roster.tier2.length>=2&&ariesReading.roster.tier2.length<=3)
 assert.equal(ariesReading.roster.tier1.length,5)

 // 4. Unset natal degrades gracefully to Tier 1 + Tier 2 without fabricating Tier 3
 const anon=astro.generateDailyReading(new Date('2026-12-24T12:00:00'),null)
 assert.equal(anon.personalized,false)
 assert.equal(anon.roster.tier3,null)
 assert.notEqual(anon.tier,3)
 assert.equal(anon.breakdown.natal,0)

 // 5. Across a full 365-day year: ZERO consecutive-day repeats, Decan relevance, and all 3 tiers appear cleanly
 const tierCounts={1:0,2:0,3:0},ids=new Set()
 let prevId='',repeats=0
 let sampleNatalDay=null
 for(let i=0;i<365;i++){
  const d=new Date(2026,0,1+i,12,0,0)
  const r=astro.generateDailyReading(d,natalVirgo)
  tierCounts[r.tier]++
  ids.add(r.constellation.id)
  if(r.constellation.id===prevId)repeats++
  prevId=r.constellation.id
  if(r.tier===3&&!sampleNatalDay)sampleNatalDay=r
 }
 assert.equal(repeats,0,'daily constellation must refresh to a different constellation every day (zero consecutive repeats)')
 assert.ok(tierCounts[1]>=100,`expected rich Tier 1 days, got ${tierCounts[1]}`)
 assert.ok(tierCounts[2]>=100,`expected substantial Tier 2 days, got ${tierCounts[2]}`)
 assert.ok(tierCounts[3]>=18&&tierCounts[3]<=50,`expected balanced Tier 3 natal resonance days across 36 Decans, got ${tierCounts[3]}`)
 assert.ok(ids.size>=35,`expected broad annual constellation diversity, got ${ids.size}`)
 assert.ok(sampleNatalDay&&sampleNatalDay.constellation.id==='Vir'&&sampleNatalDay.roster.tier3.id==='Vir')
})

test('3-tier sky scene renders daily focal constellation (Tier 1/2/3) cleanly in dual themes (no Dusk, no bright blue on pure white, no astrolabe rings)',()=>{
 assert.deepEqual(Object.keys(space.SKY_THEMES).sort(),['dawn','midnight'])

 // Ensure pure white theme palette has zero high-saturation bright blue tokens
 const dawnJson=JSON.stringify(space.SKY_THEMES.dawn)
 assert.ok(!/#(?:3559c7|4668c9|4d6bfe|2b52b8|4e7de3|0070f3)/i.test(dawnJson),'forbidden high-saturation blue in Pure White sky palette')

 // Find a genuine Tier 3 natal resonance day for Virgo (9/8) so we verify Tier 1 + Tier 2 + Tier 3 rendering together
 let natalDayReading=null
 for(let i=0;i<35;i++){
  const r=astro.generateDailyReading(new Date(2026,8,1+i,12,0,0),{enabled:true,month:9,day:8})
  if(r.tier===3){natalDayReading=r;break}
 }
 assert.ok(natalDayReading,'expected a genuine Tier 3 natal resonance day within a lunar month')

 for(const theme of ['midnight','dawn']){
  const scene=space.createSkyScene(1440,936,theme,{
   hero:true,starLabels:true,ocean:true,constellations:true,bodies:true,density:55,
   dailyConstellation:natalDayReading.constellation,dailyTier:natalDayReading.tier,
   natalSignId:'Vir',roster:natalDayReading.roster
  })
  const counts=scene.tiersSummary()
  assert.equal(counts[3],1,`expected Tier 3 natal focal constellation on natal day in ${theme}`)
  assert.ok(counts[2]>=2,`expected Tier 2 zodiac companions in ${theme}`)
  assert.ok(counts[1]>=1,`expected Tier 1 ordinary companions in ${theme}`)

  let rects=0,arcs=0,strokes=0,texts=[]
  const ctx={
   fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',globalAlpha:1,
   fillRect(){rects++},
   fillText(t){texts.push(t)},
   beginPath(){},moveTo(){},lineTo(){},
   arc(){arcs++},fill(){},stroke(){strokes++},
   createLinearGradient(){return {addColorStop(){}}},
   createRadialGradient(){return {addColorStop(){}}}
  }
  const shot=space.spawnShootingStar(1440,scene.horizonY,720,300)
  scene.draw(ctx,3.2,0.016,[shot],[{x:720,y:300,born:3.0}],0,false,'thinking')
  assert.ok(rects>250,`expected pixel sun/moon, starfield, stardust & water shimmer in ${theme}`)
  assert.ok(strokes>20,`expected fading constellation lines & diffraction spikes in ${theme}`)
  assert.ok(arcs>20,`expected tiered star cores & alpha optical sheen in ${theme}`)
  assert.ok(texts.some(t=>t.includes('VIRGO')),`expected daily focal constellation label in ${theme}`)

  const before=scene.featuredConstellation().id
  scene.nextSector(4)
  const after=scene.featuredConstellation().id
  assert.notEqual(before,after)
  const back=scene.prevSector(4)
  assert.equal(back.index,0,'prev should step back to today\'s focal constellation')
  assert.equal(scene.featuredConstellation().id,before)
  const forward=scene.stepSector(2,4)
  assert.equal(forward.index,2)
  const forwardId=scene.featuredConstellation().id
  assert.notEqual(forwardId,before)
  const backward=scene.prevSector(4)
  assert.equal(backward.index,1,'prev should step back exactly one constellation')
  assert.notEqual(scene.featuredConstellation().id,forwardId)
  const reset=scene.resetSector(4)
  assert.equal(reset.index,0,'reset should return to today\'s focal constellation')
  assert.equal(scene.featuredConstellation().id,before)
 }
})

test('work light follows active moods, chat brightness and sky controls in both themes',()=>{
 for(const theme of ['midnight','dawn']){
  const sceneFor=(opts={})=>space.createSkyScene(1000,720,theme,{bodies:true,...opts})
  const light=(scene,mood,still=false)=>{
   let glow=0
   const ctx={
    globalAlpha:1,fillRect(){},beginPath(){},arc(){},fill(){},
    createRadialGradient(){glow=this.globalAlpha;return {addColorStop(){}}}
   }
   scene.draw(ctx,10,.05,[],[],0,still,mood)
   assert.equal(ctx.globalAlpha,1)
   return glow
  }
  const scene=sceneFor()
  for(const mood of ['idle','waiting','error','done','sleep'])assert.equal(light(scene,mood),0)
  const first=light(scene,'thinking')
  assert.ok(first>0)
  for(const mood of ['reading','searching','coding'])assert.equal(light(sceneFor(),mood),first)
  const peak=light(scene,'coding')
  const fading=light(scene,'idle')
  assert.ok(fading>0&&fading<peak)
  for(let i=0;i<50;i++)light(scene,'idle')
  assert.equal(light(scene,'idle'),0)
  assert.ok(light(sceneFor({chatLevel:20}),'thinking')<first)
  assert.equal(light(sceneFor({bodies:false}),'thinking'),0)
  assert.equal(light(scene,'thinking',true),0)
 }
})

test('starting work after a long idle period keeps the starfield in place',()=>{
 const scene=space.createSkyScene(1100,800,'midnight')
 const frame=(time,mood)=>{
  const stars=[]
  scene.draw({fillRect(x,y){stars.push([x,y])}},time,.016,[],[],0,false,mood)
  return stars
 }
 const before=frame(3600,'idle')
 const after=frame(3600.016,'coding')
 assert.ok(before.length>0)
 assert.equal(after.length,before.length)
 for(let i=0;i<before.length;i++){
  const dx=Math.abs(after[i][0]-before[i][0])
  assert.ok(Math.min(dx,1100-dx)<=1,'no horizontal jump when the speed changes')
 }
})

test('constellations cruise smoothly through deep space with living tilt and parallax wrap',()=>{
 const times=Array.from({length:241},(_,i)=>i*.25)
 // Companions cruise continuously across the sky width with smooth edge fade and living tilt
 for(const tier of [1,2]){
  const boxSize=tier===2?168:124
  const node={isFeatured:false,tier,cx:640,cy:320,phase:1.234+tier*.4,boxSize}
  const poses=times.map(t=>space.constellationFloat(node,t,1280))
  for(const p of poses){
   assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.angle))
   assert.ok(p.edgeFade>=0&&p.edgeFade<=1)
  }
  const spread=key=>Math.max(...poses.map(p=>p[key]))-Math.min(...poses.map(p=>p[key]))
  assert.ok(spread('x')>200,`tier ${tier} companion cruises visibly across the sky`)
  assert.ok(spread('y')>8,`tier ${tier} companion sways vertically`)
  assert.ok(spread('angle')>(tier===2?.03:.018),`tier ${tier} companion tilts gracefully`)
 }
 // Focal constellation glides smoothly in an orbital Lissajous drift with living tilt
 const focal={isFeatured:true,tier:3,cx:920,cy:340,phase:.77,boxSize:250}
 const fPoses=times.map(t=>space.constellationFloat(focal,t,1280))
 const fSpread=key=>Math.max(...fPoses.map(p=>p[key]))-Math.min(...fPoses.map(p=>p[key]))
 assert.ok(fSpread('x')>20,'focal constellation glides visibly horizontally')
 assert.ok(fSpread('y')>12,'focal constellation glides visibly vertically')
 assert.ok(fSpread('angle')>.03,'focal constellation carries a living orbital tilt')
 const spaceSrc=file('src/space.js')
 assert.ok(!/const driftX=Math\.sin\(time/.test(spaceSrc),'old shared constellation translation should be replaced')
 assert.match(spaceSrc,/const \[sx,sy\]=place\(pt\.x,pt\.y\)/,'stars are projected through the companion pose')
})

test('model slider exposes only the reasoning strengths actually supported by the host model',()=>{
 const {modelChoices,effortChoices,sameModel,sliderPosition}=new Function(file('src/models.js')+';return {modelChoices,effortChoices,sameModel,sliderPosition}')()
 const efforts=[{id:'off',name:'Off'},{id:'high',name:'High'},{id:'max',name:'最大'}]
 const groups=[
  {id:'local',name:'Local',models:[{id:'a/b',name:'Demo',reasoning:{efforts}}]},
  {id:'deepseek-official',models:[{id:'b',name:'Other'}]},
  {id:'deepseek-account',models:[{id:'a/b',name:'Demo',reasoning:{defaultEffort:'high',efforts}}]}
 ]
 const items=modelChoices(groups)
 assert.equal(groups[0].id,'local')
 assert.equal(items[0].name,'Demo')
 assert.equal(items[1].name,'Other')
 assert.deepEqual(items[0].selection,{provider:'deepseek-account',model:'a/b',reasoningEffort:'high'})
 assert.deepEqual(items[2].selection,{provider:'local',model:'a/b'})
 assert.ok(!sameModel(items[0].selection,items[2].selection))
 assert.ok(sameModel(items[0].selection,{...items[0].selection,reasoningEffort:'max'}))
 // Only real host-supported efforts are offered (no synthetic unsupported levels)
 assert.deepEqual(effortChoices(items[0],'high').map(c=>c.name),['高','最大'])
 assert.deepEqual(effortChoices(items[0],'off').map(c=>c.name),['关闭','高','最大'])
 assert.deepEqual(effortChoices(items[1]),[])
 assert.deepEqual(effortChoices(items[2]).map(c=>c.name),['默认','关闭','高','最大'])
 for(const width of [184,232,310,346]){
  assert.equal(sliderPosition(-10,width),0)
  assert.equal(sliderPosition(8,width),0)
  assert.equal(sliderPosition(width/2,width),.5)
  assert.equal(sliderPosition(width-8,width),1)
  assert.equal(sliderPosition(width+10,width),1)
 }
})

test('slider switches models inline without exiting and adjusts only supported strengths',async()=>{
 const hooks=[]
 let idx=0
 const h=(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity).filter(c=>c!==null&&c!==undefined&&c!==false)})
 const React={
  Fragment:Symbol('Fragment'),
  createElement:h,
  useState(init){const i=idx++;if(!(i in hooks))hooks[i]=typeof init==='function'?init():init;return [hooks[i],v=>{hooks[i]=typeof v==='function'?v(hooks[i]):v}]},
  useRef(init){const i=idx++;if(!(i in hooks))hooks[i]={current:init};return hooks[i]},
  useMemo(fn,deps){const i=idx++;if(!hooks[i]||deps.some((d,k)=>!Object.is(d,hooks[i].d[k])))hooks[i]={v:fn(),d:deps};return hooks[i].v},
  useCallback(fn,deps){return React.useMemo(()=>fn,deps)},
  useLayoutEffect(){idx++},
  useEffect(){idx++},
  useSyncExternalStore(_,getSnap){idx++;return getSnap()}
 }
 const mount=new Function('React','h',file('src/models.js')+';return mountModelSlider')(React,h)
 let Registered
 const scope={
  inject(_,fn){fn(scope)},
  sessions:{subagentAddress:()=>undefined},
  modelDirectories:{directoryFor:()=>null},
  slots:{inject(_,fn){fn()},register(_,comp){Registered=comp}}
 }
 mount(scope)
 const efforts=[
  {id:'low',name:'Low'},
  {id:'high',name:'High'},
  {id:'xhigh',name:'XHigh'}
 ]
 let snap={
  status:'ready',
  current:{provider:'deepseek-account',model:'m1',reasoningEffort:'high'},
  groups:[
   {id:'deepseek-account',models:[{id:'m1',name:'DeepSeek-R1',reasoning:{defaultEffort:'high',efforts}}]},
   {id:'deepseek-official',name:'Official',models:[{id:'m2',name:'DeepSeek-V3.2'}]}
  ]
 }
 const selected=[],failures=[]
 let nextResult={ok:true}
 const directory={
  store:{subscribe:()=>()=>{},getSnapshot:()=>snap},
  async select(sel){
   selected.push(sel)
   if(nextResult.ok)snap={...snap,current:sel}
   return nextResult
  }
 }
 const renderTree=()=>{
  idx=0
  const root=Registered({sessionId:'s1',modelDirectory:directory,locked:false,reportFailure:m=>failures.push(m)})
  return root.type(root.props)
 }
 const find=(node,cls)=>!node||typeof node!=='object'?null:(node.props?.className===cls?node:(node.children||[]).map(c=>find(c,cls)).find(Boolean)||null)
 const findAll=(node,cls,out=[])=>{if(!node||typeof node!=='object')return out;if(node.props?.className===cls)out.push(node);(node.children||[]).forEach(c=>findAll(c,cls,out));return out}
 const textOf=node=>typeof node==='string'||typeof node==='number'?String(node):Array.isArray(node?.children)?node.children.map(textOf).join(''):''

 // Shows clean model name + animated strength header + exact 3 supported stops (no synthetic unsupported medium slot)
 let tree=renderTree()
 assert.equal(textOf(find(tree,'tide-model-name')),'DeepSeek-R1')
 assert.equal(textOf(find(tree,'tide-level-current')),'高')
 assert.equal(find(tree,'tide-model-track').props['aria-valuemax'],2)
 assert.equal(find(tree,'tide-model-stops').children.length,3)
 assert.equal(find(tree,'tide-effort-pixels'),null,'pixel matrix stays off below peak effort')

 // Clicking model name opens inline model picker; pin button & 1-4 shortcuts work without closing
 let stopCount=0
 find(tree,'tide-model-name').props.onClick({stopPropagation(){stopCount++}})
 tree=renderTree()
 assert.equal(stopCount,1)
 const opts=findAll(tree,'tide-picker-opt')
 assert.equal(opts.length,2)
 await opts[1].props.onClick({stopPropagation(){stopCount++}})
 assert.equal(stopCount,2)
 assert.deepEqual(selected.at(-1),{provider:'deepseek-official',model:'m2'})
 tree=renderTree()
 assert.equal(find(tree,'tide-model-picker'),null,'picker collapses back to panel')
 assert.equal(textOf(find(tree,'tide-model-name')),'DeepSeek-V3.2','new model stays mounted in card')
 assert.equal(find(tree,'tide-model-track'),null,'no fake slider for non-reasoning model')
 assert.equal(textOf(find(tree,'tide-model-none')),'该模型不支持调节强度')

 // Dragging across supported stops previews peak pixel-flow matrix and commits on release
 snap={...snap,current:{provider:'deepseek-account',model:'m1',reasoningEffort:'high'}}
 tree=renderTree()
 const rect={left:0,top:0,right:216,bottom:32,width:216}
 const trackEl={focus(){},setPointerCapture(){},getBoundingClientRect:()=>rect}
 find(tree,'tide-model-track').props.onPointerDown({isPrimary:true,button:0,pointerId:1,clientX:108,clientY:16,currentTarget:trackEl})
 find(tree,'tide-model-track').props.onPointerMove({pointerId:1,clientX:208,clientY:16,currentTarget:trackEl})
 tree=renderTree()
 assert.equal(find(tree,'tide-model-track').props['aria-valuetext'],'极高')
 assert.equal(textOf(find(tree,'tide-level-current')),'极高')
 assert.ok(find(tree,'tide-effort-pixels'),'peak effort mounts the 30fps shimmering pixel matrix canvas')
 await find(tree,'tide-model-track').props.onPointerUp({pointerId:1,clientX:208,clientY:16,currentTarget:trackEl})
 assert.deepEqual(selected.at(-1),{provider:'deepseek-account',model:'m1',reasoningEffort:'xhigh'})

 // Keyboard ArrowLeft steps down; writer-held failure surfaces localized message
 tree=renderTree()
 nextResult={ok:false,error:{code:'session/writer-held'}}
 await find(tree,'tide-model-track').props.onKeyDown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}})
 assert.deepEqual(selected.at(-1),{provider:'deepseek-account',model:'m1',reasoningEffort:'high'})
 assert.equal(failures.at(-1),'会话正在其他窗口使用')

 // Reopen inline picker and verify keyboard shortcut '2' switches directly to second quick model
 nextResult={ok:true}
 find(tree,'tide-model-name').props.onClick({stopPropagation(){}})
 tree=renderTree()
 tree.props.onKeyDown({key:'2',target:null,preventDefault(){},stopPropagation(){}})
 assert.deepEqual(selected.at(-1),{provider:'deepseek-official',model:'m2'})
})

test('slider mounts only inside the native model menu and skips restricted sessions',()=>{
 const mount=new Function(file('src/models.js')+';return mountModelSlider')()
 const directory={},seen=[]
 let entry,render
 const scope={
  inject(deps,fn){assert.ok(deps.includes('modelDirectories'));fn(scope)},
  sessions:{subagentAddress:id=>id==='normal'?undefined:{mode:id}},
  modelDirectories:{directoryFor(id){seen.push(id);return directory}},
  slots:{
   inject(name,fn){assert.equal(name,'conversation.input.model.options');fn()},
   register(opts,component){entry=opts;render=component}
  }
 }
 mount(scope)
 assert.equal(entry.name,'conversation.input.model.options')
 assert.equal(entry.inject('normal').modelDirectory,directory)
 assert.equal(entry.inject('continuable').modelDirectory,directory)
 assert.equal(render(entry.inject('readonly')),null)
 assert.deepEqual(seen,['normal','continuable'])
 assert.ok(!file('src/models.js').includes('conversation.input.dock'))
 assert.match(file('src/theme.css'),/\.tide-effort-pixels/)
 assert.match(file('src/theme.css'),/\.tide-ultra-fallback/)
 assert.match(file('src/theme.css'),/\[data-tides-still\] \.tide-model-panel \*[^}]*transition:none!important;animation:none!important/)
 assert.ok(file('client.js').includes(file('src/models.js')))
})

test('native sci-fi ASCII whale layering, character ripples, magnetic pixel matrix, streak & chat polish work cleanly',()=>{
 // 1. Default hero mode enables DSH's native monochrome sci-fi ASCII giant whale + defocused 01 binary mist + rich starfield
 const clientSrc=file('src/client.js')
 assert.match(clientSrc,/heroBg:'starwhale'/)
 assert.match(clientSrc,/showNativeWhale=prefs\.heroBg==='starwhale'\|\|prefs\.heroBg==='native-whale'/)
 assert.match(clientSrc,/toggleAttribute\('data-tides-native-whale',showNativeWhale\)/)
 assert.match(clientSrc,/binaryMist:withBinaryMist/)
 for(const theme of ['midnight','dawn']){
  const rich=space.createSkyScene(1280,860,theme,{hero:true,binaryMist:true,ocean:true,constellations:true,bodies:true,density:55})
  let rects=0,binaryDigits=0,arcs=0
  const ctx={
   fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',textBaseline:'',globalAlpha:1,
   fillRect(){rects++},
   fillText(t){if(t==='0'||t==='1')binaryDigits++},
   beginPath(){},moveTo(){},lineTo(){},arc(){arcs++},fill(){},stroke(){},
   createLinearGradient(){return {addColorStop(){}}},
   createRadialGradient(){return {addColorStop(){}}}
  }
  rich.setPointer({x:.66,y:.52})
  rich.setPointer({x:.72,y:.54})
  rich.addBinarySplash(820,440,2.0)
  rich.draw(ctx,2.3,.016,[],[],0,false,'idle')
  assert.ok(rects>(theme==='dawn'?280:650),`rich hero starfield should draw lush stars in ${theme}, got ${rects}`)
  assert.ok(binaryDigits>=24,`waterline 01 binary wake + motion trail should emit 0/1 glyphs in ${theme}, got ${binaryDigits}`)
 }

 // 2. Celestial character ripples scene
 for(const theme of ['midnight','dawn']){
  const ripples=space.createRippleScene(960,640,theme)
  ripples.addImpulse(.5,.5,1.0)
  let glyphs=0
  const ctx={font:'',textAlign:'',textBaseline:'',fillStyle:'',globalAlpha:1,fillText(){glyphs++}}
  ripples.draw(ctx,1.4,false,1)
  assert.ok(glyphs>100,`character ripples draws glyphs in ${theme}`)
 }

 // 3. Magnetic detent pull & 30fps peak pixel-flow canvas
 const {effortMagnet,drawEffortPixelField}=new Function(file('src/models.js')+';return {effortMagnet,drawEffortPixelField}')()
 assert.equal(effortMagnet(1),1)
 assert.ok(effortMagnet(1.12)<1.12&&effortMagnet(1.12)>1,'magnet pulls smoothly toward nearest detent')
 assert.ok(effortMagnet(0.88)>0.88&&effortMagnet(0.88)<1,'magnet pulls symmetrically from below')
 for(const theme of ['midnight','dawn']){
  let cells=0
  const canvas={
   width:432,height:40,
   getContext(){return {
    fillStyle:'',globalAlpha:1,
    setTransform(){},clearRect(){},save(){},restore(){},beginPath(){},roundRect(){},clip(){},
    fillRect(){cells++}
   }}
  }
  drawEffortPixelField(canvas,1200,false,theme)
  assert.ok(cells>100,`peak pixel matrix fills crisp 4-row grid in ${theme}`)
 }

 // 4. Streak calculation & astronomical voyage milestone grounded in real sessions
 const now=new Date('2026-04-20T15:30:00')
 const streakSnap={byId:{
  s1:{id:'s1',updatedAt:new Date('2026-04-20T10:00:00').getTime(),cwd:'E:/DSH-Pixel'},
  s2:{id:'s2',updatedAt:new Date('2026-04-19T14:00:00').getTime(),cwd:'E:/DSH-Pixel'},
  s3:{id:'s3',updatedAt:new Date('2026-04-18T09:00:00').getTime(),cwd:'E:/DSH-Pixel'},
  s4:{id:'s4',updatedAt:new Date('2026-04-16T11:00:00').getTime(),cwd:'E:/Other'}
 }}
 const summary=state.summarizeSessions(streakSnap,'all',now)
 assert.equal(summary.streak,3)
 assert.equal(summary.totalSessions,4)
 assert.equal(state.voyageMilestone(0),null)
 const ms=state.voyageMilestone(12)
 assert.match(ms.text,/累计 12 次星航/)
 assert.equal(ms.nextAt,15)

 // 5. CSS rules for native monochrome sci-fi whale layering, 3x2 stats grid & chat micro-polish
 const css=file('src/theme.css')
 assert.match(css,/body\[data-tides\]:not\(\[data-tides-native-whale\]\) \[data-home-whale\]\{display:none\}/)
 assert.match(css,/body\[data-tides\]\[data-tides-native-whale\] \[data-home-whale\]\{/)
 assert.match(css,/\.tide-stats-grid\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/)
 assert.match(css,/\[data-phase=active\] \[data-conversation-scroll\]\{[^}]*mask-image:linear-gradient/)
})

test('tour controls stay quiet at rest and the native model menu follows both themes',()=>{
 const css=file('src/theme.css')
 const clientSrc=file('src/client.js')

 assert.ok(!/onDblClick|['"]dblclick['"]/.test(clientSrc),'tour must not advance on an implicit double click')
 assert.match(clientSrc,/tour\?'星海巡游':'巡游星海'/)
 assert.match(clientSrc,/tour\?h\('span',\{className:'tide-tour-name'\},en\?con\.en:con\.zh\):null/,'idle tour hides the redundant star name')
 assert.match(clientSrc,/InscriptionPlaque,\{reading,tour\}/,'touring syncs the inscription plaque live with the sky canvas')
 assert.match(clientSrc,/巡游预览/)
 assert.match(clientSrc,/用巡游按钮切换 88 星座/)
 assert.match(css,/\.tide-tour\{[^}]*opacity:\.42;[^}]*transition:opacity 180ms ease/)
 assert.match(css,/\.tide-tour:hover,\.tide-tour:focus-within\{opacity:1\}/)
 assert.match(css,/\.tide-tour-btn\{[^}]*border:0;[^}]*background:transparent;/,'tour arrows are borderless glyphs')
 assert.match(css,/@media\(hover:none\)\{\.tide-tour\{opacity:\.72\}/)
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.tide-tour,\.tide-tour-btn\{transition:none\}\}/)

 assert.ok(css.includes('body[data-tides] [data-composer-card] [class*="_root"] > button[class*="_trigger"][aria-haspopup="menu"]'))
 assert.match(css,/data-composer-card[^\n]*button\[class\*="_trigger"\]\[aria-haspopup="menu"\]:hover:not\(:disabled\),/)
 assert.match(css,/button\[role="menuitemradio"\]\[aria-checked="true"\]/)
 assert.match(css,/body\[data-tides\] \[data-model-menu\] input\[class\*="_search"\]:focus/)
 assert.match(css,/--tide-menu-shadow:0 22px 56px rgba\(0,0,0,\.64\)/)
 assert.match(css,/--tide-menu-shadow:0 20px 52px rgba\(15,18,24,\.15\)/)
 assert.match(css,/\[data-menu-group-heading\]/)
 assert.ok(!/caret-shape\s*:\s*block/.test(css),'block caret should not obscure typed characters')
 assert.match(css,/caret-shape:bar/)
 assert.match(css,/\.tide-caret\{[^}]*width:2\.5px/)
 assert.match(clientSrc,/addEventListener\('selectionchange',scheduleCaret\)/)
 assert.match(clientSrc,/removeEventListener\('selectionchange',scheduleCaret\)/)
})

test('sky annotations meet WCAG AA contrast on both OLED black and pure white',()=>{
 const channel=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}
 const luminance=c=>.2126*channel(c[0])+.7152*channel(c[1])+.0722*channel(c[2])
 const blend=(token,bg)=>{
  const [r,g,b,a]=token.match(/[\d.]+/g).map(Number)
  return [r*a+bg[0]*(1-a),g*a+bg[1]*(1-a),b*a+bg[2]*(1-a)]
 }
 const contrast=(fg,bg)=>{
  const a=luminance(fg),b=luminance(bg)
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 }
 for(const [name,bg] of [['midnight',[0,0,0]],['dawn',[255,255,255]]]){
  const theme=space.SKY_THEMES[name]
  for(const [token,value] of [['tier1 label',theme.tiers[1].label],['telemetry',theme.telemetry]]){
   const ratio=contrast(blend(value,bg),bg)
   assert.ok(ratio>=4.5,`${name} ${token} contrast ${ratio.toFixed(2)}:1 must be at least 4.5:1`)
  }
 }
})

test('theme hygiene: Dusk completely removed, zero Chinese calendar remnants, typography CSS vars present, no ShouJin font',()=>{
 const css=file('src/theme.css')
 const clientSrc=file('src/client.js')
 const spaceSrc=file('src/space.js')

 // Zero Dusk / ink theme remnants
 assert.ok(!/data-tides=ink|\.tide-tile\.ink|暮色|Dusk|tides-ink|drawDuskSettingSun/.test(css+clientSrc+spaceSrc),'found leftover Dusk/ink theme reference')

 // Zero Chinese BaZi / Lunar / WuXing remnants
 assert.ok(!/LunarLib|八字|五行|立春|生辰|时辰|闰月|农历|大吉|小吉|SHICHEN/.test(css+clientSrc+spaceSrc),'found leftover Chinese calendar reference')

 // Open-source SIL OFL font CSS variables present, zero ShouJin, zero external CDN imports
 assert.match(css,/--tide-font-latin:.*Cinzel/)
 assert.match(css,/--tide-font-cn-serif:.*Noto Serif SC/)
 assert.match(css,/--tide-font-cn-wenkai:.*LXGW WenKai/)
 assert.ok(!/瘦金|ShouJin/i.test(css+clientSrc),'forbidden ShouJin font detected')
 assert.ok(!/@import\s+url\(https?:\/\//i.test(css),'external CDN font import should not be used')

 // Default main theme is Pure Black OLED (midnight)
 assert.match(clientSrc,/theme:'midnight'/)
 assert.match(clientSrc,/theme:\['midnight','dawn'\]/)

 // Trust: decorative astrology and approximate lunar phase must be labelled honestly in UI
 assert.ok(!/实时月相|实时天象/.test(clientSrc),'client UI should not describe an approximate daily reading as real-time astronomy')
 assert.match(clientSrc,/月相与月宫按平均朔望周期估算/)
 assert.match(clientSrc,/不是天文测量或运势预测/)
 assert.match(clientSrc,/只保存在本机浏览器/)

 // New interactions keep keyboard focus visible and expose their state
 assert.match(css,/\.tide-heat:focus-visible/)
 assert.match(css,/\.tide-insc-trigger:focus-visible/)
 assert.match(css,/\.tide-tour-btn:focus-visible/)
 assert.match(clientSrc,/tide-sector-change/)
 assert.match(clientSrc,/resetPrefs\(\)/)
})

test('built client.js is self-contained, free of LunarLib and resilient across DSH versions',()=>{
 const built=file('./client.js')
 assert.ok(!built.includes('LunarLib'),'built client.js must not contain LunarLib')
 let exp
 new Function('window',built)({__ModuleLoader__:{load(m){exp=m.factory(name=>{assert.equal(name,'react');return {}})}}})
 assert.equal(typeof exp.apply,'function')
 // Zero hard top-level Cordis service locks (never stalls if DSH renames uiSession.sessionStatus -> uiSession:sessionStatus)
 assert.deepEqual(exp.inject,[])
 const pkg=JSON.parse(file('package.json'))
 assert.equal(pkg.engines.dsh,'>=0.3.0-rc.3','engines.dsh must not caret-lock 0.3.x and reject 0.4.x+')
 assert.deepEqual(pkg.dsh.client.inject,['@deepseek-ai/dsh-client-ui-theme','@deepseek-ai/dsh-client-ui-renderer'])

 // Verify apply(ctx) degrades gracefully with fallback tokens even if host theme/slots services are absent
 const styleMap=new Map(),attrs=new Set(),dataset={},headChildren=[]
 const fakeBody={
  dataset,
  style:{
   fontSize:'',
   setProperty(k,v){styleMap.set(k,v)},
   removeProperty(k){styleMap.delete(k)}
  },
  toggleAttribute(k,on){if(on)attrs.add(k);else attrs.delete(k)},
  removeAttribute(k){attrs.delete(k)}
 }
 const fakeDoc={
  hidden:false,
  head:{appendChild(el){headChildren.push(el)}},
  body:fakeBody,
  createElement(tag){return {tag,textContent:'',className:'',style:{setProperty(){}},setAttribute(){},removeAttribute(){},hasAttribute(){return false},remove(){}}},
  getElementById(){return null},
  querySelector(){return null},
  addEventListener(){},removeEventListener(){}
 }
 const fakeWin={addEventListener(){},removeEventListener(){}}
 let disposeFn=null,mod
 const runInMock=new Function('window','document','localStorage','matchMedia','requestAnimationFrame','cancelAnimationFrame',built)
 runInMock(Object.assign(fakeWin,{__ModuleLoader__:{load(m){mod=m.factory(()=>({}))}}}),fakeDoc,{getItem(){return null},setItem(){},removeItem(){}},()=>({matches:false,addEventListener(){},removeEventListener(){}}),()=>1,()=>{})
 mod.apply({effect(fn){disposeFn=fn()}})
 assert.equal(headChildren.length,1,'CSS stylesheet mounts even without host services')
 assert.equal(dataset.tides,'midnight')
 assert.equal(styleMap.get('--tide-bg'),'#000000','fallback tokens keep theme palette alive if ctx.theme is unavailable')
 assert.ok(typeof disposeFn==='function')
 disposeFn()
 assert.equal(styleMap.has('--tide-bg'),false,'dispose cleans up fallback tokens cleanly')
})

test('poetic dual-theme names and full ZH/EN bilingual switching across settings, slider, sky & milestones',()=>{
 const clientSrc=file('src/client.js')
 // Poetic theme names in both Chinese and English
 assert.match(clientSrc,/midnight:'玄夜星潮',dawn:'素昼晴汐'/)
 assert.match(clientSrc,/midnight:'Nocturne Tide',dawn:'Alabaster Dawn'/)
 assert.match(clientSrc,/lang:\['zh','en'\]/)
 assert.match(clientSrc,/className:'tide-lang-seg'/)

 // English voyage milestone & astrological reading copy
 const enMs=state.voyageMilestone(12,'en')
 assert.equal(enMs.text,'12 voyages · Sea of Tranquility')
 assert.match(enMs.hint,/Mars Crossing/)
 const reading=astro.generateDailyReading(new Date('2026-12-24T12:00:00'),{enabled:true,month:9,day:8})
 assert.ok(reading.reasonSummaryEn&&!/[\u4e00-\u9fff]/.test(reading.reasonSummaryEn),'English reason summary contains no Chinese')
 assert.ok(reading.connectionNoteEn&&!/[\u4e00-\u9fff]/.test(reading.connectionNoteEn),'English connection note contains no Chinese')

 // Model slider effort labels localize cleanly to English
 const {effortChoices,modelGroups}=new Function(file('src/models.js')+';return {effortChoices,modelGroups}')()
 const groupsEn=modelGroups([{id:'deepseek-account',name:'Account',models:[{id:'m1',name:'DeepSeek',reasoning:{defaultEffort:'high',efforts:[{id:'low',name:'Low'},{id:'high',name:'High'},{id:'xhigh',name:'XHigh'}]}}]}],'en')
 assert.equal(groupsEn[0].name,'DeepSeek Account')
 assert.deepEqual(effortChoices(groupsEn[0].models[0],'high','en').map(x=>x.name),['Low','High','XHigh'])

 // Sky canvas caption respects lang='en' (Latin/English only, no Chinese suffix)
 const texts=[]
 const sceneEn=space.createSkyScene(1280,860,'midnight',{
  hero:true,lang:'en',starLabels:true,ocean:false,constellations:true,bodies:false,density:20,
  dailyConstellation:con88.CONSTELLATION_BY_ID.Ori,dailyTier:2
 })
 sceneEn.draw({
  fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',textBaseline:'',globalAlpha:1,
  fillRect(){},fillText(t){texts.push(t)},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},
  createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}
 },2,.016,[],[],0,false,'idle')
 assert.ok(texts.some(t=>t.includes('ORION')),'English sky renders constellation caption')
 assert.ok(texts.every(t=>!/[\u4e00-\u9fff]/.test(t)),'English sky caption contains no Chinese characters')
})
