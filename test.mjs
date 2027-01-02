import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('.',import.meta.url))
const file=p=>fs.readFileSync(dir+p,'utf8')

const palettes=new Function(file('src/palettes.js')+';return {THEME_PALETTES,buildThemeTokens,buildPaletteCss}')()
const state=new Function(file('src/state.js')+';return {classifyCalls,phaseOf,mood,summarizeSessions,voyageMilestone}')()
const art=new Function(file('src/art.js')+';return {states,ACCESSORIES,PET_REACTIONS,PET_REACTION_POPS,PET_REACTION_DURATIONS,frameSVG,particleSVG,miniScene,pickPetReaction,playPetReaction,icon}')()
const con88=new Function(file('src/constellations88.js')+';return {CONSTELLATIONS_88,CONSTELLATION_BY_ID,ZODIAC_SIGNS,ZODIAC_IDS,ZODIAC_BY_ID,formatRaDec,ensureConstellations88,isConstellations88Loaded,getConstellations88,getConstellationById}')()
const insc=new Function(file('src/inscriptions.js')+';return {INSCRIPTIONS_88,NATAL_INSCRIPTIONS_12,getConstellationInscription,constellationGlyphSVG,ZODIAC_GLYPH_PATHS,ELEMENT_GLYPH_PATHS}')()
const astro=new Function(
 'CONSTELLATIONS_88','CONSTELLATION_BY_ID','ZODIAC_SIGNS','getConstellationInscription','constellationGlyphSVG',
 file('src/astrology.js')+';return {ASTRO_WEIGHTS,ELEMENT_META,DAY_RULERS,MAJOR_ASPECTS,DEFAULT_NATAL,normalizeNatal,getNatalMaxDays,getNatalSunSign,computeJulianDay,computeSolarPosition,computeLunarPhase,getDayRuler,detectMajorAspect,generateDailyReading,clearDailyReadingCache,getDailyReadingCacheSize}'
)(con88.CONSTELLATIONS_88,con88.CONSTELLATION_BY_ID,con88.ZODIAC_SIGNS,insc.getConstellationInscription,insc.constellationGlyphSVG)
const space=new Function('CONSTELLATIONS_88','formatRaDec',file('src/space.js')+';return {SKY_THEMES,withScaledAlpha,createSkyScene,createMiniWhalePod,createRippleScene,constellationFloat,spawnShootingStar}')(con88.CONSTELLATIONS_88,con88.formatRaDec)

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
 // Left sidebar refinement uses persistent semantic selectors and whale-blue active indicator
 const cssSrc=file('src/theme.css')
 assert.match(cssSrc,/\[class\*="_root"\]:has\(\[class\*="_newSessionRow"\]\):not\(\[class\*="_collapsed"\]\) button\[class\*="_newSession"\]/)
 assert.match(cssSrc,/\[data-row-key\^="session:"\]:is\(\[aria-selected="true"\],\[aria-current="page"\],\[class\*="_selected"\]\)::before/)
})

test('all 88 IAU constellations have Western metadata, lazy catalog enrichment, and 100 unique bilingual inscriptions',()=>{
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

  const ins=insc.getConstellationInscription(c.id,c.zodiac?2:1)
  assert.ok(ins.zh&&ins.zh.length>=8&&ins.en&&ins.en.length>=16,`invalid inscription for ${c.id}`)
  assert.ok(!zhSeen.has(ins.zh),`duplicate zh inscription: ${ins.zh}`)
  assert.ok(!enSeen.has(ins.en),`duplicate en inscription: ${ins.en}`)
  zhSeen.add(ins.zh);enSeen.add(ins.en)

  const glyph=insc.constellationGlyphSVG(c.id,c.element)
  assert.match(glyph,/class="tide-glyph-svg/)
  assert.match(glyph,/stroke="currentColor"/)
  assert.ok(!glyph.includes('tide-con-ring'),`forbidden outer astrolabe ring found in ${c.id}`)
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
  assert.equal(sliderPosition(11,width),0)
  assert.equal(sliderPosition(width/2,width),.5)
  assert.equal(sliderPosition(width-11,width),1)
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
 let teamEnabledState=false
 const teamCalls=[],teamDefaults=[]
 const scope={
  inject(_,fn){fn(scope)},
  remote:{agentTeams:{async setEnabled(sid,en){teamCalls.push([sid,en]);teamEnabledState=en;return {ok:true}}}},
  get(name){return name==='configForms'?{get:k=>k==='agent-team'?{set:async(f,v)=>{teamDefaults.push([f,v]);return true}}:null}:null},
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
 const openedPanes=[]
 const renderTree=(extra={})=>{
  idx=0
  const root=Registered({sessionId:'s1',modelDirectory:directory,locked:false,reportFailure:m=>failures.push(m),openPane:p=>openedPanes.push(p),useProjection:k=>k==='agentTeam'?{enabled:teamEnabledState}:undefined,...extra})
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
 assert.ok(find(tree,'tide-model-stars tide-model-stars-a'),'GPU starlight layer renders cleanly inside capsule fill')
 assert.ok(find(tree,'tide-model-knob-carrier'),'circular thumb moves on GPU transform carrier')
 assert.equal(find(tree,'tide-model-track').props['data-peak'],undefined,'peak state stays off below highest tier')
 // Top-left lightning bolt toggles Agent Team directly in 1 click without opening subpane
 const bolt=find(tree,'tide-team-bolt')
 assert.ok(bolt,'top-left lightning bolt mounts when Agent Team projection is present')
 assert.equal(bolt.props.role,'switch')
 assert.equal(bolt.props['data-team-on'],'false')
 assert.equal(bolt.children[0]?.props?.fill,'none','off-state lightning bolt renders as muted hollow outline')
 await bolt.props.onClick({stopPropagation(){}})
 assert.deepEqual(teamCalls.at(-1),['s1',true],'first click enables Agent Team directly')
 assert.deepEqual(teamDefaults.at(-1),['defaultEnabled',true])
 assert.equal(openedPanes.length,0,'1-click toggle must NOT navigate into a subpane')
 tree=renderTree()
 assert.equal(find(tree,'tide-team-bolt').props['data-team-on'],'true','lightning bolt lights up when Agent Team is enabled')
 assert.equal(find(tree,'tide-team-bolt').children[0]?.props?.fill,'currentColor','on-state lightning bolt renders solid glowing fill')
 await find(tree,'tide-team-bolt').props.onClick({stopPropagation(){}})
 assert.deepEqual(teamCalls.at(-1),['s1',false],'second click disables Agent Team directly')
 tree=renderTree()
 assert.equal(find(tree,'tide-team-bolt').props['data-team-on'],'false')
 // Top-right reset icon resets non-default effort back to default
 const resetBtn=find(tree,'tide-effort-reset')
 assert.ok(resetBtn,'top-right effort reset button renders symmetrically')
 assert.equal(resetBtn.props['data-dirty'],'false','reset button stays quiet while already on default effort')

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

 // Dragging across supported stops updates live step directly via DOM var (zero React re-render storm) and commits on release
 snap={...snap,current:{provider:'deepseek-account',model:'m1',reasoningEffort:'high'}}
 tree=renderTree()
 const rect={left:0,top:0,right:204,bottom:30,width:204}
 const trackEl={focus(){},setPointerCapture(){},getBoundingClientRect:()=>rect,style:{setProperty(){}}}
 find(tree,'tide-model-track').props.onPointerDown({isPrimary:true,button:0,pointerId:1,clientX:102,clientY:15,currentTarget:trackEl})
 find(tree,'tide-model-track').props.onPointerMove({pointerId:1,clientX:196,clientY:15,currentTarget:trackEl})
 tree=renderTree()
 assert.equal(find(tree,'tide-model-track').props['aria-valuetext'],'极高')
 assert.equal(textOf(find(tree,'tide-level-current')),'极高')
 assert.equal(find(tree,'tide-model-track').props['data-peak'],'','peak state activates smoothly on highest effort')
 await find(tree,'tide-model-track').props.onPointerUp({pointerId:1,clientX:196,clientY:15,currentTarget:trackEl})
 assert.deepEqual(selected.at(-1),{provider:'deepseek-account',model:'m1',reasoningEffort:'xhigh'})

 // Keyboard ArrowLeft steps down; writer-held failure surfaces localized message
 tree=renderTree()
 nextResult={ok:false,error:{code:'session/writer-held'}}
 await find(tree,'tide-model-track').props.onKeyDown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}})
 assert.deepEqual(selected.at(-1),{provider:'deepseek-account',model:'m1',reasoningEffort:'high'})
 // Shifting to low makes top-right reset icon active and restores default (high) on click
 snap={...snap,current:{provider:'deepseek-account',model:'m1',reasoningEffort:'low'}}
 tree=renderTree()
 const dirtyReset=find(tree,'tide-effort-reset')
 assert.equal(dirtyReset.props['data-dirty'],'true')
 await dirtyReset.props.onClick({stopPropagation(){}})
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
 assert.match(file('src/theme.css'),/\.tide-model-stars-a/)
 assert.match(file('src/theme.css'),/backdrop-filter:none!important/)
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

 // 3. Magnetic detent pull & zero-canvas GPU starlight capsule contract
 const {effortMagnet}=new Function(file('src/models.js')+';return {effortMagnet}')()
 assert.equal(effortMagnet(1),1)
 assert.ok(effortMagnet(1.12)<1.12&&effortMagnet(1.12)>1,'magnet pulls smoothly toward nearest detent')
 assert.ok(effortMagnet(0.88)>0.88&&effortMagnet(0.88)<1,'magnet pulls symmetrically from below')
 assert.ok(!file('src/models.js').includes('getContext'), 'slider uses pure GPU CSS starlight with zero 2D canvas loop overhead')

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
 assert.match(css,/:is\(\[data-phase=active\],\[data-content-phase=active\]\) \[data-conversation-scroll\]\{[^}]*mask-image:linear-gradient/)
})

test('tour controls stay quiet at rest and the native model menu follows both themes',()=>{
 const css=file('src/theme.css')
 const paletteCss=palettes.buildPaletteCss()
 const clientSrc=file('src/client.js')

 assert.ok(!/onDblClick|['"]dblclick['"]/.test(clientSrc),'tour must not advance on an implicit double click')
 assert.match(clientSrc,/tour\?'星海巡游':'巡游星海'/)
 assert.match(clientSrc,/tour\?h\('span',\{className:'tide-tour-name'\},en\?con\.en:con\.zh\):null/,'idle tour hides the redundant star name')
 assert.match(clientSrc,/InscriptionPlaque,\{reading,tour\}/,'touring syncs the inscription plaque live with the sky canvas')
 assert.match(clientSrc,/巡游预览/)
 assert.match(clientSrc,/用巡游按钮切换 88 星座/)
 assert.match(css,/\.tide-tour\{[^}]*opacity:\.54;[^}]*transition:opacity 180ms ease/)
 assert.match(css,/\.tide-tour:hover,\.tide-tour:focus-within\{opacity:1\}/)
 assert.match(css,/\.tide-tour-btn\{[^}]*border:0;[^}]*background:transparent;/,'tour arrows are borderless glyphs')
 assert.match(css,/@media\(hover:none\)\{\.tide-tour\{opacity:\.72\}/)
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.tide-tour,\.tide-tour-btn\{transition:none\}\}/)

 assert.ok(css.includes('body[data-tides] [data-composer-card] [class*="_root"] > button[class*="_trigger"][aria-haspopup="menu"]'))
 assert.match(css,/data-composer-card[^\n]*button\[class\*="_trigger"\]\[aria-haspopup="menu"\]:hover:not\(:disabled\),/)
 assert.match(css,/button\[role="menuitemradio"\]\[aria-checked="true"\]/)
 assert.match(css,/body\[data-tides\] \[data-model-menu\] input\[class\*="_search"\]:focus/)
 assert.match(paletteCss,/--tide-menu-shadow:0 22px 56px rgba\(0,0,0,\.64\)/)
 assert.match(paletteCss,/--tide-menu-shadow:0 20px 52px rgba\(15,18,24,\.15\)/)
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

test('re-entrant theme/change never wipes --tide-* tokens and single-source palettes inject full CSS',async()=>{
 const built=file('./client.js')
 const paletteCss=palettes.buildPaletteCss()
 // Single-source palettes must inject full --tide-* tokens into built CSS so ThemePresenter token clears can never leave black-on-dark text
 assert.match(paletteCss,/body\[data-tides=midnight\][^{]*\{[^}]*--tide-ink:#f2f3f5;[^}]*--tide-heat-4:#f0f2f5;/)
 assert.match(paletteCss,/body\[data-tides=dawn\][^{]*\{[^}]*--tide-ink:#15181e;[^}]*--tide-heat-4:#181c22;/)
 assert.ok(built.includes('--tide-ink:#f2f3f5;')&&built.includes('--tide-ink:#15181e;'),'built client.js embeds generated dual-theme CSS tokens')
 assert.ok(file('src/theme.css').includes('%%palettes%%'),'theme.css consumes build-time single-source palettes')

 // Reproduce the exact DSH 0.4.0-rc.2 bug: plugin registers theme/change BEFORE host ThemePresenter,
 // then host adopt() emits 'dark'. Deferred microtask restoration must ensure ThemePresenter finishes on tides-midnight.
 const styleMap=new Map(),dataset={},listeners=[]
 const fakeBody={
  dataset,
  style:{fontSize:'',setProperty(k,v){styleMap.set(k,v)},removeProperty(k){styleMap.delete(k)}},
  toggleAttribute(){},removeAttribute(){}
 }
 const fakeDoc={
  hidden:false,
  head:{appendChild(){}},
  body:fakeBody,
  createElement(){return {textContent:'',className:'',style:{setProperty(){}},setAttribute(){},removeAttribute(){},hasAttribute(){return false},remove(){}}},
  getElementById(){return null},querySelector(){return null},
  addEventListener(){},removeEventListener(){}
 }
 let mod
 new Function('window','document','localStorage','matchMedia','requestAnimationFrame','cancelAnimationFrame',built)(
  {addEventListener(){},removeEventListener(){},__ModuleLoader__:{load(m){mod=m.factory(()=>({}))}}},
  fakeDoc,{getItem(){return null},setItem(){},removeItem(){}},
  ()=>({matches:false,addEventListener(){},removeEventListener(){}}),()=>1,()=>{}
 )
 const themes=new Map([['dark',{id:'dark',colorScheme:'dark',tokens:{}}]])
 let active=themes.get('dark')
 const emit=snap=>{for(const fn of [...listeners])fn(snap)}
 const fakeTheme={
  register(def){themes.set(def.id,def);return ()=>themes.delete(def.id)},
  getTheme(){return {active}},
  setTheme(id){active=themes.get(id);emit({active})}
 }
 let disposeA=null,disposeB=null
 const fakeCtx={
  effect(fn){disposeA=fn()},
  inject(deps,fn){
   if(deps.includes('theme'))fn({
    theme:fakeTheme,
    on(ev,cb){if(ev==='theme/change')listeners.push(cb);return ()=>{}},
    effect(f){disposeB=f()}
   })
  }
 }
 // 1. Mount plugin FIRST (its theme/change listener is registered before ThemePresenter)
 mod.apply(fakeCtx)
 // 2. Mount simulated host ThemePresenter AFTER plugin
 let appliedId=null,appliedKeys=[]
 const presenterApply=snap=>{
  for(const k of appliedKeys)styleMap.delete(k)
  appliedKeys=[]
  appliedId=snap.active.id
  for(const [k,v] of Object.entries(snap.active.tokens||{})){styleMap.set(k,v);appliedKeys.push(k)}
 }
 presenterApply(fakeTheme.getTheme())
 listeners.push(presenterApply)
 assert.equal(appliedId,'tides-midnight')

 // 3. Host adopt() forces 'dark' — previously our sync setTheme ran first, then stale 'dark' wiped all tokens!
 fakeTheme.setTheme('dark')
 await new Promise(r=>queueMicrotask(r))
 assert.equal(appliedId,'tides-midnight','ThemePresenter must settle on tides-midnight after host adopt()')
 assert.equal(styleMap.get('--tide-ink'),'#f2f3f5','--tide-ink must remain intact after re-entrant theme/change')
 assert.equal(styleMap.get('--tide-bg'),'#000000','--tide-bg must remain pure OLED black')
 disposeB?.();disposeA?.()
})

test('constellation catalog lazy-loads on first access and dead SVG renderer is removed',()=>{
 const fresh=new Function(file('src/constellations88.js')+';return {CONSTELLATIONS_88,CONSTELLATION_BY_ID,isConstellations88Loaded,getConstellations88,getConstellationById}')()
 assert.equal(fresh.isConstellations88Loaded(),false,'evaluating constellations88.js must NOT eagerly compute 88 constellations')
 assert.ok(!file('src/constellations88.js').includes('renderConstellationSVG'),'unused runtime renderConstellationSVG removed')
 const ori=fresh.getConstellationById('Ori')
 assert.equal(fresh.isConstellations88Loaded(),true,'first read triggers lazy one-time enrichment')
 assert.equal(ori.en,'Orion')
 assert.equal(typeof ori.eclipticLon,'number')
 assert.equal(fresh.getConstellations88().length,88)
 assert.equal(fresh.CONSTELLATION_BY_ID.Tau.zh,'金牛座')
})

test('daily astrology reading caches hits by date+natal and evicts cleanly past LRU cap',()=>{
 astro.clearDailyReadingCache()
 assert.equal(astro.getDailyReadingCacheSize(),0)
 const d1=new Date('2027-01-01T12:00:00')
 const n1={enabled:true,month:9,day:8}
 const r1=astro.generateDailyReading(d1,n1)
 const r2=astro.generateDailyReading(new Date('2027-01-01T20:45:00'),{enabled:true,month:9,day:8})
 assert.strictEqual(r1,r2,'same local day and natal config hits exact cached object')
 assert.equal(astro.getDailyReadingCacheSize(),1)

 const rAnon=astro.generateDailyReading(d1,{enabled:false,month:9,day:8})
 assert.notStrictEqual(r1,rAnon,'disabling natal uses distinct cache slot')
 assert.equal(astro.getDailyReadingCacheSize(),2)

 for(let i=0;i<22;i++){
  astro.generateDailyReading(new Date(2027,1,1+i,12,0,0),null)
 }
 assert.ok(astro.getDailyReadingCacheSize()<=16,'LRU cache stays strictly bounded at <=16 entries')
})

test('frame throttling, typing yield, listener hygiene, whale rapid-click and semantic selectors',()=>{
 const clientSrc=file('src/client.js')
 const modelsSrc=file('src/models.js')
 const cssSrc=file('src/theme.css')

 // M1: mountHeroChipLayout rAF-coalesces body mutations, ignores model-menu churn, and matches both phase attrs
 assert.match(clientSrc,/if\(Array\.isArray\(records\)&&records\.length&&records\.every\(r=>r\.target\?\.closest\?\.\('\[data-model-menu\]'\)\)\)return/)
 assert.match(clientSrc,/if\(changed&&stack&&seat\)measure\(\)/)
 assert.match(clientSrc,/attributeFilter:\['data-phase','data-content-phase'\]/)

 // M2: SpaceSky caps chat quiet sky to 30fps, restricts typing yield to editable fields, and halts rAF while busy
 assert.match(clientSrc,/const FRAME_MS=hero\?1000\/60:1000\/30/)
 assert.match(clientSrc,/if\(document\.hidden\|\|!onscreen\|\|busy\)\{last=0;nextPaintAt=0;return\}/)
 assert.match(clientSrc,/if\(!editable\)return/)
 assert.match(clientSrc,/if\(raf\)\{cancelAnimationFrame\(raf\);raf=0;last=0;nextPaintAt=0\}/)
 assert.match(clientSrc,/busyTimer=setTimeout\(\(\)=>\{busy=false;start\(\)\},180\)/)

 // M3: Slider uses zero JS canvas rAF loop, disables MenuSurface _material backdrop-filter, overrides host min-width, and hides nested agent-team slot row
 assert.ok(!modelsSrc.includes('requestAnimationFrame'),'slider drag & starlight need zero JS rAF loop')
 assert.match(cssSrc,/min-width:0!important/)
 assert.match(cssSrc,/\[data-model-menu\]:has\(\.tide-model-panel\) > \[class\*="_material"\]\{[^}]*display:none!important/)
 assert.match(cssSrc,/\[data-model-menu\]:has\(\.tide-model-panel\) \[data-model-menu-pane="agent-team"\]/)
 assert.match(cssSrc,/\.tide-model-knob-carrier\{[^}]*transform:translate3d/)

 // M4: withScaledAlpha memoization produces identical scaled rgba values
 assert.equal(space.withScaledAlpha('rgba(200, 210, 255, 0.5)',0.5),'rgba(200,210,255,0.250)')
 assert.equal(space.withScaledAlpha('rgba(200, 210, 255, 0.5)',0.5),'rgba(200,210,255,0.250)')

 // M5: Whale rapid-click chaining, ResizeObserver patrol width cache, and pop timer cleanup
 assert.match(clientSrc,/now-lastTriggerAtRef\.current<140/)
 assert.match(clientSrc,/playbackRef\.current\.cancel\(\)/)
 assert.match(clientSrc,/popTimersRef\.current\.add\(tid\)/)
 assert.match(clientSrc,/for\(const tid of popTimersRef\.current\)clearTimeout\(tid\)/)
 assert.match(clientSrc,/if\(pause>0\)\{pause--;return\}/)

 // S3: Only one window 'tide-sector-change' listener across the entire client (owned by Frame)
 const sectorListeners=clientSrc.match(/addEventListener\('tide-sector-change'/g)||[]
 assert.equal(sectorListeners.length,1,'TourControls must receive tour from Frame instead of adding a duplicate listener')

 // S5 & S6: Zero transient animation attributes; persistent semantic selectors & alignment fixes in place
 assert.ok(!cssSrc.includes('data-sidebar-animating'),'transient sidebar animation attribute must stay eliminated')
 assert.match(cssSrc,/\.tide-picker-list\{[^}]*margin:0 -8px;/)
 assert.match(cssSrc,/\.tide-mood-tag\{[^}]*right:calc\(100% \+ 8px\);/)
 assert.match(cssSrc,/\.tide-pet:has\(\.tide-acc-host\) \.tide-mood-tag\{right:calc\(100% \+ 26px\)\}/)
})

test('DSH 0.3 & 0.4 manifest compatibility and clean isolated desktop install / unlink / reinstall round-trip',()=>{
 const pkg=JSON.parse(file('package.json'))
 // Compatible with both DSH 0.3.x (>=0.3.0-rc.3) and 0.4.x
 assert.equal(pkg.engines.dsh,'>=0.3.0-rc.3')
 assert.equal(pkg.exports['./package.json'],'./package.json')
 assert.equal(pkg.exports['./cordis.patch.yml'],'./cordis.patch.yml')
 assert.ok(!pkg.files.some(f=>f.startsWith('scripts/')||f.startsWith('src/')),'dev scripts and raw sources stay excluded from published package')

 // Isolated temporary DSH_HOME round-trip verifying clean install, check, unlink, idempotent unlink, and reinstall
 const sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'dsh-pixel-tides-rt-'))
 try{
  const fakeHome=path.join(sandbox,'.dsh')
  const profile=path.join(fakeHome,'profiles','desktop')
  fs.mkdirSync(path.join(profile,'node_modules'),{recursive:true})
  const origPkg=JSON.stringify({
   name:'dsh-profile-desktop',
   dependencies:{'@deepseek-ai/dsh-desktop-host':'0.4.0-rc.2'},
   dsh:{profile:{bundles:['@deepseek-ai/dsh-desktop-host']}}
  },null,2)+'\n'
  const origLock=[
   "lockfileVersion: '9.0'",
   '',
   'importers:',
   '  .:',
   '    dependencies:',
   '      @deepseek-ai/dsh-desktop-host:',
   '        specifier: 0.4.0-rc.2',
   '        version: 0.4.0-rc.2',
   ''
  ].join('\n')
  const pkgPath=path.join(profile,'package.json')
  const lockPath=path.join(profile,'pnpm-lock.yaml')
  const linkDest=path.join(profile,'node_modules','dsh-pixel-tides')
  fs.writeFileSync(pkgPath,origPkg)
  fs.writeFileSync(lockPath,origLock)

  const script=path.join(dir,'scripts','install-desktop.mjs')
  const run=(...args)=>execFileSync(process.execPath,[script,...args],{env:{...process.env,DSH_HOME:fakeHome},encoding:'utf8',stdio:'pipe'})

  assert.match(run('--check'),/Checked \(not installed\)/)
  assert.match(run('--unlink'),/Already unlinked/,'--unlink is safely idempotent when not installed')

  // Probe whether this environment permits NTFS junction / symlink creation
  let canLink=false
  const probeLink=path.join(sandbox,'probe-link')
  try{
   fs.symlinkSync(dir,probeLink,process.platform==='win32'?'junction':'dir')
   fs.unlinkSync(probeLink)
   canLink=true
  }catch{}

  if(canLink){
   assert.match(run(),/Installed dsh-pixel-tides/)
   assert.ok(fs.lstatSync(linkDest).isSymbolicLink(),'install creates symlink/junction')
   assert.match(run('--check'),/Linked:/)
   assert.match(run('--reinstall'),/Installed dsh-pixel-tides/)
   assert.ok(fs.lstatSync(linkDest).isSymbolicLink(),'reinstall leaves clean symlink/junction')
   assert.match(run('--unlink'),/Unlinked dsh-pixel-tides/)
   assert.equal(fs.existsSync(linkDest),false,'unlink removes symlink cleanly')
   assert.equal(fs.readFileSync(pkgPath,'utf8'),origPkg,'unlink restores package.json byte-for-byte')
   assert.equal(fs.readFileSync(lockPath,'utf8'),origLock,'unlink restores pnpm-lock.yaml byte-for-byte')
   assert.match(run('--unlink'),/Already unlinked/,'second --unlink is safely idempotent')
  }else{
   // Even when sandbox blocks symlink creation, install failure must roll back package.json & pnpm-lock.yaml cleanly
   assert.throws(()=>run(),/EPERM/)
   assert.equal(fs.readFileSync(pkgPath,'utf8'),origPkg,'failed install leaves package.json untouched')
   assert.equal(fs.readFileSync(lockPath,'utf8'),origLock,'failed install leaves pnpm-lock.yaml untouched')
  }
 }finally{
  fs.rmSync(sandbox,{recursive:true,force:true})
 }
})

test('Alabaster Dawn stays cool platinum-white (zero yellow cast) and mini sci-fi whales breach restrainedly in both directions',()=>{
 const dawn=space.SKY_THEMES.dawn
 // Every Dawn milkyGlow / beaconHalo / sunCorona wash must stay cool (blue >= red, zero yellow/ochre cast)
 for(const col of [...dawn.milkyGlow,dawn.beaconHalo,dawn.sunCorona]){
  const m=col.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  assert.ok(m,`valid rgba token: ${col}`)
  assert.ok(Number(m[3])>=Number(m[1]),`Dawn wash ${col} must stay cool platinum/silver without yellowing`)
 }
 // Restrained mini sci-fi whales: max 2 horizon lanes, alternating left/right directions, never in upper sky
 const pod=space.createMiniWhalePod(1200,640,'dawn',dawn,520279)
 assert.ok(pod.lanes.length>=1&&pod.lanes.length<=2,'strictly restrained to 1-2 open-water lanes')
 const dirs=new Set()
 let quietSamples=0,activeSamples=0
 for(let t=0;t<40;t+=0.5){
  const list=pod.sampleState(t,false)
  if(list.length===0)quietSamples++
  else activeSamples++
  for(const w of list){
   dirs.add(w.dir)
   assert.ok(w.y>=640*0.72&&w.y<=640+12,`breaching mini whale stays strictly near waterline (y=${w.y})`)
  }
 }
 assert.deepEqual([...dirs].sort((a,b)=>a-b),[-1,1],'mini whales alternate breaching both leftward and rightward')
 assert.ok(quietSamples>activeSamples*0.5,'plenty of calm open-water rest between breaches')
})

test('English mode syncs host locale bi-directionally, translates hero headline fallback, and keeps Dawn cool-white',()=>{
 const built=file('./client.js')
 const cssSrc=file('src/theme.css')
 const modelsSrc=file('src/models.js')

 // 1. Zero yellow/beige leaks in Dawn miniScene preview and native fallback menu CSS
 const dawnTile=art.miniScene('dawn')
 assert.ok(!/#dec89a|#bfa46f/i.test(dawnTile),'Dawn miniScene preview must stay cool platinum-silver without yellow tint')
 assert.ok(dawnTile.includes('#eef2f9')&&dawnTile.includes('#8c9bb5'),'Dawn miniScene uses cool silver-pearl sun tones')
 assert.ok(!/#faf5e9|#e6e2da|#926622/i.test(cssSrc),'Dawn fallback menu CSS contains zero yellow/beige colors')
 assert.ok(!/body\[data-tides\] \[data-phase=hero\] /.test(cssSrc),'all hero CSS selectors support both data-phase and data-content-phase')

 // 2. Effort labels map cleanly to English even when host provides localized Chinese effort names
 const {effortChoices}=new Function(modelsSrc+';return {effortChoices}')()
 const cnEfforts=[{id:'low',name:'低'},{id:'high',name:'高'},{id:'max',name:'最大'}]
 const choice={selection:{provider:'deepseek-account',model:'m1'},reasoning:{defaultEffort:'high',efforts:cnEfforts}}
 assert.deepEqual(effortChoices(choice,'high','en').map(x=>x.name),['Low','High','Max'])
 assert.match(modelsSrc,/\/\[\\u4e00-\\u9fff\]\/\.test\(nativeTeam\.title\)/,'English team tooltip never mixes Chinese native label')

 // 3. Bi-directional ctx.locale sync + Hero headline DOM fallback ("探索未至之境" -> "Into the Unknown", "预览版" -> "Preview")
 const makeMockRuntime=(initialStorage,initialHostLocale)=>{
  const store=new Map(Object.entries(initialStorage||{}))
  const dataset={}
  const localeCalls=[]
  let hostLocale=initialHostLocale
  let onLocaleChange=null
  const textNode={nodeType:3,nodeValue:'探索未至之境'}
  const badgeNode={nodeType:1,textContent:'预览版',matches:sel=>sel.includes('_previewBadge'),closest:()=>null,childNodes:[]}
  const headlineEl={nodeType:1,childNodes:[textNode,badgeNode],matches:()=>false,closest:()=>null}
  const fakeBody={
   dataset,
   style:{fontSize:'',setProperty(){},removeProperty(){}},
   toggleAttribute(){},removeAttribute(){}
  }
  const fakeDoc={
   hidden:false,
   head:{appendChild(){}},
   body:fakeBody,
   createElement(){return {textContent:'',className:'',style:{setProperty(){}},setAttribute(){},removeAttribute(){},hasAttribute(){return false},remove(){}}},
   getElementById(){return null},
   querySelector(sel){return sel.includes('_headline')?headlineEl:null},
   addEventListener(){},removeEventListener(){}
  }
  let mod
  new Function('window','document','localStorage','matchMedia','requestAnimationFrame','cancelAnimationFrame','ResizeObserver','MutationObserver',built)(
   {addEventListener(){},removeEventListener(){},__ModuleLoader__:{load(m){mod=m.factory(()=>({}))}}},
   fakeDoc,
   {getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
   ()=>({matches:false,addEventListener(){},removeEventListener(){}}),
   fn=>{fn();return 1},()=>{},
   class{observe(){}disconnect(){}},
   class{observe(){}disconnect(){}}
  )
  const disposes=[]
  const fakeLocale={
   getLocale(){return {active:hostLocale}},
   setLocale(id){localeCalls.push(id);hostLocale=id;onLocaleChange?.({active:id})}
  }
  mod.apply({
   effect(fn){disposes.push(fn())},
   inject(deps,fn){
    if(deps.includes('locale'))fn({
     locale:fakeLocale,
     on(ev,cb){if(ev==='locale/change')onLocaleChange=cb;return ()=>{}},
     effect(f){disposes.push(f())}
    })
   }
  })
  return {
   dataset,localeCalls,textNode,badgeNode,store,
   emitHostLocale(id){hostLocale=id;onLocaleChange?.({active:id})},
   dispose(){disposes.forEach(d=>{try{d?.()}catch{}})}
  }
 }

 // Case A: Fresh install on English DSH automatically adopts host 'en' & translates fallback headline
 const rtA=makeMockRuntime(null,'en')
 assert.equal(rtA.dataset.tidesLang,'en','fresh install adopts host English locale')
 assert.equal(rtA.localeCalls.length,0,'fresh install does not overwrite host locale')
 assert.equal(rtA.textNode.nodeValue,'Into the Unknown','Hero headline translates cleanly in EN mode')
 assert.equal(rtA.badgeNode.textContent,'Preview','Hero preview badge translates cleanly in EN mode')
 // Switching host locale back to 'zh' restores headline cleanly and syncs prefs
 rtA.emitHostLocale('zh')
 assert.equal(rtA.dataset.tidesLang,'zh')
 assert.equal(rtA.textNode.nodeValue,'探索未至之境','Hero headline restores original Chinese cleanly')
 assert.equal(rtA.badgeNode.textContent,'预览版','Hero preview badge restores original Chinese cleanly')
 rtA.dispose()

 // Case B: Saved 'en' preference in Pixel Tides pushes 'en' to host locale.setLocale on boot & cleans up on dispose
 const rtB=makeMockRuntime({'dsh-pixel-tides/v2':JSON.stringify({lang:'en'})},'zh')
 assert.deepEqual(rtB.localeCalls,['en'],'saved EN preference syncs host locale via locale.setLocale("en")')
 assert.equal(rtB.dataset.tidesLang,'en')
 assert.equal(rtB.textNode.nodeValue,'Into the Unknown')
 rtB.dispose()
 assert.equal(rtB.textNode.nodeValue,'探索未至之境','dispose restores patched headline DOM text cleanly')
 assert.equal(rtB.badgeNode.textContent,'预览版','dispose restores patched badge DOM text cleanly')
})

test('active working chat preserves 1:1 Home cosmos parity and reuses DSH official PixelWhale via priority shadowing',()=>{
 const reading=astro.generateDailyReading(new Date(2027,0,2,12,0,0),null)
 for(const theme of ['midnight','dawn']){
  const heroScene=space.createSkyScene(1280,820,theme,{
   hero:true,binaryMist:true,starLabels:true,ocean:true,constellations:true,bodies:true,
   density:55,dailyConstellation:reading.constellation,dailyTier:reading.tier,roster:reading.roster
  })
  const chatScene=space.createSkyScene(1280,820,theme,{
   hero:false,richChat:true,binaryMist:true,starLabels:true,ocean:true,constellations:true,bodies:true,
   density:55,chatLevel:72,dailyConstellation:reading.constellation,dailyTier:reading.tier,roster:reading.roster
  })
  const sample=scene=>{
   let rects=0,strokes=0,arcs=0,binaryDigits=0,captions=[]
   const ctx={
    fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',textBaseline:'',globalAlpha:1,
    fillRect(){rects++},
    fillText(t){if(t==='0'||t==='1')binaryDigits++;else if(typeof t==='string'&&t.length>2)captions.push(t)},
    beginPath(){},moveTo(){},lineTo(){},rect(){},clip(){},save(){},restore(){},translate(){},rotate(){},scale(){},
    arc(){arcs++},fill(){},stroke(){strokes++},
    createLinearGradient(){return {addColorStop(){}}},
    createRadialGradient(){return {addColorStop(){}}}
   }
   scene.draw(ctx,2.4,0.016,[],[],0,false,'thinking')
   return {rects,strokes,arcs,binaryDigits,captions}
  }
  const hRes=sample(heroScene),cRes=sample(chatScene)
  assert.equal(chatScene.horizonY,heroScene.horizonY,`horizon matches Home 1:1 in ${theme}`)
  assert.ok(cRes.rects>=hRes.rects*0.90,`active chat starfield & ocean density matches Home in ${theme} (${cRes.rects} vs ${hRes.rects})`)
  assert.ok(cRes.strokes>=hRes.strokes*0.90,`active chat constellations & diffraction spikes match Home in ${theme} (${cRes.strokes} vs ${hRes.strokes})`)
  assert.ok(cRes.binaryDigits>=38,`active chat preserves full waterline 01 surf-wake in ${theme} (got ${cRes.binaryDigits})`)
  assert.ok(cRes.captions.some(c=>c.includes(reading.constellation.en.toUpperCase())),'focal constellation caption & telemetry remain visible in active chat')

  // Active-chat mini whale pod stays strictly in open left/right ocean margins (never behind centered chat column)
  const quietPod=space.createMiniWhalePod(1280,705,theme,space.SKY_THEMES[theme],520260,true)
  assert.equal(quietPod.lanes.length,2,'wide active chat mounts flanking left & right mini-whale ocean lanes')
  assert.equal(quietPod.sampleState(5.0,true).length,0,'static/reduced-motion active chat keeps mini whales completely still')
  for(let s=0;s<35;s+=0.5){
   for(const w of quietPod.sampleState(s,false)){
    assert.ok(w.x<1280*0.26||w.x>1280*0.74,`active-chat mini whale stays in open flank margin (x=${Math.round(w.x)})`)
   }
  }
 }

 // Verify NativeWhaleProxy shadows DSH's official id:'pixel-whale' at priority:-10 and passes hero:true in active chat
 const built=file('./client.js')
 const regs=[]
 const origCalls=[]
 const OrigPixelWhale=props=>{origCalls.push(props);return {type:'orig-whale',props}}
 const slotEntries=[{options:{name:'conversation.hero.frame',id:'pixel-whale',priority:0},component:OrigPixelWhale}]
 const h=(type,props,...children)=>({type,props:props||{},children})
 const React={
  Fragment:Symbol('Fragment'),
  createElement:h,
  useState(init){return [typeof init==='function'?init():init,()=>{}]},
  useRef(init){return {current:init}},
  useMemo(fn){return fn()},
  useCallback(fn){return fn},
  useEffect(){},
  useSyncExternalStore(_,getSnap){return getSnap()}
 }
 let mod
 const attrs=new Set()
 const fakeBody={
  dataset:{},
  style:{fontSize:'',setProperty(){},removeProperty(){}},
  toggleAttribute(k,on){if(on)attrs.add(k);else attrs.delete(k)},
  removeAttribute(k){attrs.delete(k)}
 }
 const fakeDoc={
  hidden:false,head:{appendChild(){}},body:fakeBody,
  createElement(){return {textContent:'',className:'',style:{setProperty(){}},setAttribute(){},removeAttribute(){},hasAttribute(){return false},remove(){}}},
  getElementById(){return null},querySelector(){return null},
  addEventListener(){},removeEventListener(){}
 }
 new Function('window','document','localStorage','matchMedia','requestAnimationFrame','cancelAnimationFrame','ResizeObserver','MutationObserver',built)(
  {addEventListener(){},removeEventListener(){},__ModuleLoader__:{load(m){mod=m.factory(()=>React)}}},
  fakeDoc,
  {getItem(){return null},setItem(){},removeItem(){}},
  ()=>({matches:false,addEventListener(){},removeEventListener(){}}),
  ()=>1,()=>{},class{observe(){}disconnect(){}},class{observe(){}disconnect(){}}
 )
 const disposes=[]
 mod.apply({
  effect(fn){disposes.push(fn())},
  inject(deps,fn){
   if(deps.includes('slots'))fn({
    slots:{
     inject(_,cb){cb()},
     entries(name){return name==='conversation.hero.frame'?slotEntries:[]},
     subscribe(){return ()=>{}},
     register(opts,comp){
      regs.push({opts,comp})
      if(opts.name==='conversation.hero.frame')slotEntries.push({options:opts,component:comp})
      return ()=>{}
     }
    }
   })
  }
 })
 const proxy=regs.find(r=>r.opts.name==='conversation.hero.frame'&&r.opts.id==='pixel-whale')
 assert.ok(proxy,'registers NativeWhaleProxy on conversation.hero.frame with id pixel-whale')
 assert.equal(proxy.opts.priority,-10,'shadows official priority:0 pixel-whale cleanly without collision')
 const rendered=proxy.comp({hero:false,useTheme:'mock-theme',children:'chat-scroll'})
 assert.equal(rendered.type,OrigPixelWhale,'delegates directly to DSH official PixelWhale component')
 assert.equal(rendered.props.hero,true,'keeps official PixelWhale mounted (hero:true) during active working chat')
 assert.equal(rendered.props.useTheme,'mock-theme','forwards host useTheme hook intact')
 assert.equal(rendered.children[0]?.props?.['data-tide-whale-trigger'],'','embeds silent auto-breach trigger span inside Zuoq9q_layer')
 assert.equal(rendered.children[1],'chat-scroll','forwards conversation scroll children cleanly')
 assert.ok(attrs.has('data-tides-chat-sky'),'syncs data-tides-chat-sky body attribute')
 disposes.forEach(d=>d?.())
 assert.ok(!attrs.has('data-tides-chat-sky')&&!attrs.has('data-tides-working'),'dispose removes chat-sky & working body attributes cleanly')

 // Verify SpaceSky ignores synthetic data-tide-whale-trigger clicks so auto-breach never spawns unwanted meteors
 const clientSrc=file('src/client.js')
 assert.match(clientSrc,/t\.hasAttribute\?\.\('data-tide-whale-trigger'\)/)
 assert.match(file('src/theme.css'),/\[data-tides-chat-sky\] :is\(\[data-phase=active\],\[data-content-phase=active\]\) \[data-home-whale\]/)
})
