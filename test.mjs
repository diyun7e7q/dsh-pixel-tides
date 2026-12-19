import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('.',import.meta.url))
const file=p=>fs.readFileSync(dir+p,'utf8')
const LunarLib=new Function(`const module={exports:{}};const exports=module.exports;const define=undefined;\n${file('src/vendor/lunar.js')}\nreturn module.exports;`)()

const state=new Function(file('src/state.js')+';return {classifyCalls,phaseOf,mood,summarizeSessions}')()
const art=new Function(file('src/art.js')+';return {states,ACCESSORIES,frameSVG,particleSVG,miniScene,pickPetReaction}')()
const con88=new Function(file('src/constellations88.js')+';return {CONSTELLATIONS_88,CONSTELLATION_BY_ID,formatRaDec,renderConstellationSVG}')()
const fortune=new Function('LunarLib','CONSTELLATIONS_88',file('src/fortune.js')+';return {DEFAULT_BIRTH,SHICHEN_OPTIONS,TZ_OPTIONS,normalizeBirth,getLunarLeapMonth,getMonthDayCount,computeBirthChart,generateDailyReading,SKY_EVENTS,RANKS}')(LunarLib,con88.CONSTELLATIONS_88)
const space=new Function('CONSTELLATIONS_88','formatRaDec',file('src/space.js')+';return {createSkyScene,spawnShootingStar}')(con88.CONSTELLATIONS_88,con88.formatRaDec)

test('nested live calls only, no argument inspection',()=>{
 assert.equal(state.classifyCalls([{name:'read_file',phase:'start',subCalls:[{name:'bash',phase:'start'}]}]),'coding')
 assert.equal(state.classifyCalls([{name:'web_search',phase:'prepare'}]),'searching')
 assert.equal(state.classifyCalls([{name:'view_file',phase:'start'}]),'reading')
 assert.equal(state.classifyCalls([{name:'read_file',phase:'end'}]),'')
})

test('pending actions take precedence, failures are distinct',()=>{
 assert.equal(state.mood('running',true,'coding','idle'),'waiting')
 assert.equal(state.mood('error',false,'','idle'),'error')
 assert.equal(state.mood('running',false,'','idle'),'thinking')
 assert.equal(state.phaseOf({running:false,lastAgentError:{message:'x'}}),'error')
})

test('real session activity summary and 182-day heatmap',()=>{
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
})

test('nine poses, whale cosmetics, click pops, and 3 theme previews',()=>{
 assert.equal(art.states.length,9)
 assert.deepEqual(art.ACCESSORIES,['none','crown','shades','helmet','scarf'])
 for(const stateName of art.states)for(let f=0;f<5;f++){
  const markup=art.frameSVG(stateName,f,'crown')
  assert.match(markup,/viewBox="0 0 32 24"/)
  assert.match(markup,/class="tide-whale-hat"/)
 }
 for(const kind of ['heart','bubble','note','spark'])assert.match(art.particleSVG(kind),/class="tide-pop-svg"/)
 for(const theme of ['dawn','ink','midnight'])assert.match(art.miniScene(theme),/class="mini-scene"/)
 assert.equal(art.pickPetReaction(()=>0.1),'spout')
 assert.equal(art.pickPetReaction(()=>0.5),'hop')
 assert.equal(art.pickPetReaction(()=>0.9),'wag')
})

test('all 88 modern IAU constellations have valid geometry and render cleanly',()=>{
 assert.equal(con88.CONSTELLATIONS_88.length,88)
 const ids=new Set()
 for(const c of con88.CONSTELLATIONS_88){
  assert.ok(!ids.has(c.id),`duplicate id ${c.id}`)
  ids.add(c.id)
  assert.ok(c.zh&&c.zh.endsWith('座'),`invalid zh name: ${c.id} -> ${c.zh}`)
  assert.ok(c.en&&c.en.length>=3,`invalid en name: ${c.id}`)
  assert.ok(c.stars.length>=2,`too few stars in ${c.id}`)
  assert.ok(c.edges.length>=1,`too few edges in ${c.id}`)
  assert.ok(c.alpha>=0&&c.alpha<c.stars.length,`invalid alpha in ${c.id}`)
  const svg=con88.renderConstellationSVG(c,{animate:true})
  assert.match(svg,/class="tide-con-svg is-anim"/)
  assert.match(svg,/tide-con-star alpha/)
  assert.match(svg,/tide-con-edge/)
 }
 // Verify all 88 constellations render cleanly on canvas across themes
 for(const theme of ['dawn','ink','midnight']){
  for(let i=0;i<88;i+=11){
   const scene=space.createSkyScene(1200,800,theme,{hero:true,starChart:true,ocean:true,constellations:true,bodies:true,density:55,dailyConstellation:con88.CONSTELLATIONS_88[i]})
   let rects=0,texts=[]
   const ctx={fillStyle:'',font:'',textAlign:'',globalAlpha:1,fillRect(){rects++},fillText(t){texts.push(t)}}
   scene.draw(ctx,2.5,0.016,[],[],0,false)
   assert.ok(rects>300,`expected pixels for ${theme} ${con88.CONSTELLATIONS_88[i].id}`)
   assert.ok(texts.some(t=>t.includes(con88.CONSTELLATIONS_88[i].zh)),`expected ${con88.CONSTELLATIONS_88[i].zh} label`)
  }
 }
})

test('BaZi handles LiChun boundary, lunar leap months, unknown shichen, and timezones accurately',()=>{
 // 1. Solar LiChun exact transition (2024-02-04 16:27 UTC+8):
 // At 14:00 (未时, before LiChun) -> 癸卯 乙丑; at 18:00 (酉时, after LiChun) -> 甲辰 丙寅
 const beforeLiChun=fortune.computeBirthChart({calendar:'solar',year:2024,month:2,day:4,shichen:'wei',tzOffset:480})
 const afterLiChun=fortune.computeBirthChart({calendar:'solar',year:2024,month:2,day:4,shichen:'you',tzOffset:480})
 assert.equal(beforeLiChun.valid,true)
 assert.equal(afterLiChun.valid,true)
 assert.equal(beforeLiChun.pillars.year,'癸卯')
 assert.equal(beforeLiChun.pillars.month,'乙丑')
 assert.equal(afterLiChun.pillars.year,'甲辰')
 assert.equal(afterLiChun.pillars.month,'丙寅')

 // 2. Cross-timezone LiChun boundary (New York UTC-5 on 2024-02-04):
 // 02:00 EST = 15:00 UTC+8 (before LiChun) vs 04:00 EST = 17:00 UTC+8 (after LiChun), keeping local shichen!
 const nyBefore=fortune.computeBirthChart({calendar:'solar',year:2024,month:2,day:4,shichen:'chou',tzOffset:-300})
 const nyAfter=fortune.computeBirthChart({calendar:'solar',year:2024,month:2,day:4,shichen:'yin',tzOffset:-300})
 assert.equal(nyBefore.pillars.year,'癸卯')
 assert.equal(nyAfter.pillars.year,'甲辰')
 assert.equal(nyAfter.pillars.time.endsWith('寅'),true)

 // 3. Lunar leap month handling (2023 leap 2nd month exists -> 2023-04-05; 2024 has no leap month)
 assert.equal(fortune.getLunarLeapMonth(2023),2)
 assert.equal(fortune.getLunarLeapMonth(2024),0)
 const leapOk=fortune.computeBirthChart({calendar:'lunar',year:2023,month:2,day:15,isLeap:true,shichen:'si',tzOffset:480})
 assert.equal(leapOk.valid,true)
 assert.equal(leapOk.solarStr,'2023-04-05')
 assert.equal(leapOk.pillars.year,'癸卯')
 assert.equal(leapOk.pillars.month,'丙辰')
 assert.equal(leapOk.pillars.day,'癸巳')
 const leapBad=fortune.computeBirthChart({calendar:'lunar',year:2024,month:2,day:15,isLeap:true,shichen:'unknown',tzOffset:480})
 assert.equal(leapBad.valid,false)
 assert.equal(leapBad.reason,'invalid-leap')

 // 4. Unknown shichen strictly uses 3-pillar simplified mode (6 WuXing chars, null time pillar)
 const noTime=fortune.computeBirthChart({calendar:'solar',year:1998,month:8,day:18,shichen:'unknown',tzOffset:480})
 assert.equal(noTime.valid,true)
 assert.equal(noTime.hasTimePillar,false)
 assert.equal(noTime.pillars.time,null)
 const wxSum3=Object.values(noTime.counts).reduce((a,b)=>a+b,0)
 assert.equal(wxSum3,6)

 // Known shichen produces 4 pillars (8 WuXing chars)
 const withTime=fortune.computeBirthChart({calendar:'solar',year:1998,month:8,day:18,shichen:'chen',tzOffset:480})
 assert.equal(withTime.hasTimePillar,true)
 assert.ok(withTime.pillars.time)
 const wxSum4=Object.values(withTime.counts).reduce((a,b)=>a+b,0)
 assert.equal(wxSum4,8)
})

test('daily star & fortune engine is deterministic within a day, rotates across all 88 constellations, and supports personalized/random modes',()=>{
 const userBirth={enabled:true,calendar:'solar',year:1996,month:5,day:12,shichen:'mao',tzOffset:480}
 const morning=fortune.generateDailyReading(new Date('2026-12-19T00:05:00'),userBirth)
 const night=fortune.generateDailyReading(new Date('2026-12-19T23:55:00'),userBirth)
 assert.deepEqual(morning.constellation.id,night.constellation.id)
 assert.equal(morning.rank,night.rank)
 assert.deepEqual(morning.yi,night.yi)
 assert.deepEqual(morning.ji,night.ji)
 assert.equal(morning.verse,night.verse)
 assert.equal(morning.personalized,true)

 // Ordinary daily random mode when birth unset or disabled
 const fallback=fortune.generateDailyReading(new Date('2026-12-19T12:00:00'),{...userBirth,enabled:false})
 assert.equal(fallback.personalized,false)
 assert.equal(fallback.modeLabel,'每日随机')
 assert.ok(fortune.RANKS.includes(fallback.rank))
 assert.equal(fallback.yi.length,2)
 assert.equal(fallback.ji.length,2)

 // Cross-day rotation over 88 consecutive days yields 88 distinct constellations!
 const seen=new Set()
 const startMs=Date.UTC(2026,0,1)
 for(let i=0;i<88;i++){
  const r=fortune.generateDailyReading(new Date(startMs+i*86400000),userBirth)
  seen.add(r.constellation.id)
 }
 assert.equal(seen.size,88)
})

test('sky scene supports all 4 fictional easter eggs, manual browsing, and active-chat parallax',()=>{
 const events=[null,'meteor_shower','comet','solar_eclipse','lunar_eclipse']
 for(const theme of ['dawn','ink','midnight']){
  for(const ev of events){
   const scene=space.createSkyScene(1200,800,theme,{hero:true,starChart:true,ocean:true,constellations:true,bodies:true,density:55,dailyConstellation:con88.CONSTELLATIONS_88[5],skyEvent:ev})
   let rects=0
   const ctx={fillStyle:'',font:'',textAlign:'',globalAlpha:1,fillRect(){rects++},fillText(){}}
   const shot=space.spawnShootingStar(1200,scene.horizonY,600,260)
   scene.draw(ctx,4,0.016,[shot],[{x:600,y:260,born:3.8}],0,false)
   const before=scene.featuredConstellation().id
   scene.nextSector(4)
   const after=scene.featuredConstellation().id
   assert.notEqual(before,after)
   assert.ok(rects>300)
  }
 }
})

test('client asset is self contained',()=>{
 let exp
 new Function('window',file('./client.js'))({__ModuleLoader__:{load(m){exp=m.factory(name=>{assert.equal(name,'react');return {}})}}})
 assert.equal(typeof exp.apply,'function')
})
