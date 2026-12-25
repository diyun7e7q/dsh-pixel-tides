import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('.',import.meta.url))
const file=p=>fs.readFileSync(dir+p,'utf8')

const state=new Function(file('src/state.js')+';return {classifyCalls,phaseOf,mood,summarizeSessions}')()
const art=new Function(file('src/art.js')+';return {states,ACCESSORIES,frameSVG,particleSVG,miniScene,pickPetReaction}')()
const con88=new Function(file('src/constellations88.js')+';return {CONSTELLATIONS_88,CONSTELLATION_BY_ID,ZODIAC_SIGNS,ZODIAC_IDS,ZODIAC_BY_ID,formatRaDec,renderConstellationSVG}')()
const insc=new Function(file('src/inscriptions.js')+';return {INSCRIPTIONS_88,NATAL_INSCRIPTIONS_12,getConstellationInscription,constellationGlyphSVG,ZODIAC_GLYPH_PATHS,ELEMENT_GLYPH_PATHS}')()
const astro=new Function(
 'CONSTELLATIONS_88','CONSTELLATION_BY_ID','ZODIAC_SIGNS','getConstellationInscription','constellationGlyphSVG',
 file('src/astrology.js')+';return {ASTRO_WEIGHTS,ELEMENT_META,DAY_RULERS,MAJOR_ASPECTS,DEFAULT_NATAL,normalizeNatal,getNatalMaxDays,getNatalSunSign,computeJulianDay,computeSolarPosition,computeLunarPhase,getDayRuler,detectMajorAspect,generateDailyReading}'
)(con88.CONSTELLATIONS_88,con88.CONSTELLATION_BY_ID,con88.ZODIAC_SIGNS,insc.getConstellationInscription,insc.constellationGlyphSVG)
const space=new Function('CONSTELLATIONS_88','formatRaDec',file('src/space.js')+';return {SKY_THEMES,createSkyScene,constellationFloat,spawnShootingStar}')(con88.CONSTELLATIONS_88,con88.formatRaDec)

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
 for(const kind of ['heart','bubble','note','spark'])assert.match(art.particleSVG(kind),/class="tide-pop-svg"/)
 assert.match(art.miniScene('midnight'),/class="mini-scene"/)
 assert.match(art.miniScene('dawn'),/class="mini-scene"/)
 // Dusk / ink theme completely removed: miniScene should not emit old Dusk sunset bands
 assert.ok(!art.miniScene('dawn').includes('#eb964d'))
 assert.ok(!art.miniScene('midnight').includes('#eb964d'))
 assert.equal(art.pickPetReaction(()=>0.1),'spout')
 assert.equal(art.pickPetReaction(()=>0.5),'hop')
 assert.equal(art.pickPetReaction(()=>0.9),'wag')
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

test('constellation companions float and tilt gently while the focal star keeps its original anchor',()=>{
 const times=Array.from({length:481},(_,i)=>i*.75)
 for(const tier of [1,2]){
  const boxSize=tier===2?158:110
  const node={isFeatured:false,tier,phase:1.234+tier*.4,boxSize}
  const amp=tier===2?Math.min(9,Math.max(5.5,boxSize*.045)):Math.min(5.5,Math.max(3.2,boxSize*.04))
  const poses=times.map(t=>space.constellationFloat(node,t))
  for(const p of poses){
   assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.angle))
   assert.ok(Math.abs(p.x)<=amp*1.06+1e-9,`tier ${tier} horizontal drift stays gentle`)
   assert.ok(Math.abs(p.y)<=amp*.72+1e-9,`tier ${tier} vertical drift stays gentle`)
   assert.ok(Math.abs(p.angle)<=(tier===2?.0175:.0095)+1e-9,`tier ${tier} tilt stays barely perceptible`)
  }
  const spread=key=>Math.max(...poses.map(p=>p[key]))-Math.min(...poses.map(p=>p[key]))
  assert.ok(spread('x')>1.5,`tier ${tier} companion visibly drifts horizontally`)
  assert.ok(spread('y')>1.0,`tier ${tier} companion visibly drifts vertically`)
  assert.ok(spread('angle')>(tier===2?.006:.002),`tier ${tier} companion has a slow living tilt`)
  const later=poses.at(-1)
  assert.ok(Math.hypot(later.x-poses[0].x,later.y-poses[0].y)>.05,`tier ${tier} motion is not static`)
 }
 const focal={isFeatured:true,tier:3,phase:.77,boxSize:230}
 for(const t of times.filter((_,i)=>i%19===0)){
  const p=space.constellationFloat(focal,t)
  assert.ok(Math.abs(p.x-Math.sin(t*.11+.77)*2.2)<1e-12)
  assert.ok(Math.abs(p.y-Math.cos(t*.08+.77)*1.6)<1e-12)
  assert.equal(p.angle,0,'the focal star stays upright')
 }
 const spaceSrc=file('src/space.js')
 assert.ok(!/const driftX=Math\.sin\(time/.test(spaceSrc),'old shared constellation translation should be replaced')
 assert.match(spaceSrc,/const \[sx,sy\]=place\(pt\.x,pt\.y\)/,'stars are projected through the companion pose')
})

test('tour controls stay quiet at rest and model switching uses the themed Codex-style surface',()=>{
 const css=file('src/theme.css')
 const clientSrc=file('src/client.js')

 assert.ok(!/onDblClick|['"]dblclick['"]/.test(clientSrc),'tour must not advance on an implicit double click')
 assert.match(clientSrc,/tour\?'星海巡游':'巡游星海'/)
 assert.match(clientSrc,/tour\?h\('span',\{className:'tide-tour-name'\},con\.zh\):null/,'idle tour hides the redundant star name')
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

test('built client.js is self-contained and free of LunarLib',()=>{
 const built=file('./client.js')
 assert.ok(!built.includes('LunarLib'),'built client.js must not contain LunarLib')
 let exp
 new Function('window',built)({__ModuleLoader__:{load(m){exp=m.factory(name=>{assert.equal(name,'react');return {}})}}})
 assert.equal(typeof exp.apply,'function')
})
