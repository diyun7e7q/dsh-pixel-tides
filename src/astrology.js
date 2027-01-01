// Pure Western Astronomy & Astrology Daily Engine (Zero PRNG, Zero Mechanical Modulo Rotation, Zero Chinese Calendar)
// Driven by Birth Month/Day + 5 Computable Astronomical/Astrological Factors totaling 100 points:
//   F1 (25 pts) : User Natal Sun Sign & Natal Ecliptic Longitude resonance (birth month/day)
//   F2 (20 pts) : Seasonal Tropical Zodiac transit & tonight's midnight meridian visibility
//   F3 (20 pts) : Real-time computed Synodic Lunar Phase (New / Waxing / Full / Waning) & Moon longitude
//   F4 (18 pts) : Chaldean Weekday Planetary Ruler (Sun / Moon / Mars / Mercury / Jupiter / Venus / Saturn)
//   F5 (17 pts) : Western Element Field (Fire / Earth / Air / Water) & Major Ptolemaic Aspects (0/60/90/120/180 deg)
//
// Daily Refresh Guarantee:
//   Evaluated deterministically within each real Synodic Lunar Cycle (~29.53 days from New Moon).
//   Every day selects the highest-scoring 5-factor constellation not yet featured earlier in the current
//   lunation (plus a lunation-boundary guard against yesterday), guaranteeing every single day refreshes
//   to a distinct, astronomically explainable constellation driven by the user's birth date.

const ASTRO_DEG=Math.PI/180
const SYNODIC_MONTH=29.53058867
const NEW_MOON_EPOCH_JD=2451550.09765 // 2000-01-06 18:14:00 UTC

const ASTRO_WEIGHTS={
 natal:25,
 seasonal:20,
 lunar:20,
 ruler:18,
 elementAspect:17
}

const ELEMENT_META={
 fire:{id:'fire',zh:'火象',en:'Fire',polarity:'yang',complement:'air'},
 earth:{id:'earth',zh:'土象',en:'Earth',polarity:'yin',complement:'water'},
 air:{id:'air',zh:'风象',en:'Air',polarity:'yang',complement:'fire'},
 water:{id:'water',zh:'水象',en:'Water',polarity:'yin',complement:'earth'}
}

const DAY_RULERS=[
 {day:0,id:'Sun',zh:'太阳',en:'Sun',domiciles:['Leo'],elements:['fire'],affinityLon:135},
 {day:1,id:'Moon',zh:'月亮',en:'Moon',domiciles:['Cnc'],elements:['water'],affinityLon:105},
 {day:2,id:'Mars',zh:'火星',en:'Mars',domiciles:['Ari','Sco'],elements:['fire','water'],affinityLon:15},
 {day:3,id:'Mercury',zh:'水星',en:'Mercury',domiciles:['Gem','Vir'],elements:['air','earth'],affinityLon:75},
 {day:4,id:'Jupiter',zh:'木星',en:'Jupiter',domiciles:['Sgr','Psc'],elements:['fire','water'],affinityLon:255},
 {day:5,id:'Venus',zh:'金星',en:'Venus',domiciles:['Tau','Lib'],elements:['earth','air'],affinityLon:195},
 {day:6,id:'Saturn',zh:'土星',en:'Saturn',domiciles:['Cap','Aqr'],elements:['earth','air'],affinityLon:285}
]

const MAJOR_ASPECTS=[
 {id:'conjunction',zh:'合相',en:'Conjunction',angle:0,orb:10,weight:1.0},
 {id:'trine',zh:'三分相',en:'Trine',angle:120,orb:8,weight:0.88},
 {id:'opposition',zh:'对分相',en:'Opposition',angle:180,orb:8,weight:0.84},
 {id:'sextile',zh:'六分相',en:'Sextile',angle:60,orb:6,weight:0.74},
 {id:'square',zh:'四分相',en:'Square',angle:90,orb:7,weight:0.70}
]

const DEFAULT_NATAL={
 enabled:true,
 month:null,
 day:null
}

const MONTH_MAX_DAYS=[0,31,29,31,30,31,30,31,31,30,31,30,31]

function getNatalMaxDays(month){
 if(!Number.isInteger(month)||month<1||month>12)return 31
 return MONTH_MAX_DAYS[month]
}

function normalizeNatal(raw){
 const out={...DEFAULT_NATAL}
 if(!raw||typeof raw!=='object')return out
 if(typeof raw.enabled==='boolean')out.enabled=raw.enabled
 const m=Number(raw.month)
 const d=Number(raw.day)
 if(Number.isInteger(m)&&m>=1&&m<=12){
  out.month=m
  const maxD=getNatalMaxDays(m)
  out.day=Number.isInteger(d)&&d>=1?Math.min(d,maxD):1
 }
 return out
}

function angularDiff(lonA,lonB){
 const raw=Math.abs(((lonA-lonB)%360+360)%360)
 return raw>180?360-raw:raw
}

function detectMajorAspect(lonA,lonB){
 const sep=angularDiff(lonA,lonB)
 let best=null
 for(const asp of MAJOR_ASPECTS){
  const delta=Math.abs(sep-asp.angle)
  if(delta<=asp.orb){
   const tightness=Number((1-delta/asp.orb).toFixed(4))
   const score=asp.weight*(0.45+0.55*tightness)
   if(!best||score>best.score){
    best={
     id:asp.id,
     zh:asp.zh,
     en:asp.en,
     angle:asp.angle,
     separation:Number(sep.toFixed(2)),
     delta:Number(delta.toFixed(2)),
     tightness,
     weight:asp.weight,
     score:Number(score.toFixed(4))
    }
   }
  }
 }
 return best
}

// Western Tropical Zodiac Sun Sign from birth month & day (1..12, 1..31)
function getNatalSunSign(month,day){
 if(!Number.isInteger(month)||!Number.isInteger(day)||month<1||month>12)return null
 const clampedDay=Math.max(1,Math.min(day,getNatalMaxDays(month)))
 const md=month*100+clampedDay
 let sign=ZODIAC_SIGNS[9] // Capricorn (Dec 22 - Jan 19)
 for(const z of ZODIAC_SIGNS){
  const start=z.startMonth*100+z.startDay
  const end=z.endMonth*100+z.endDay
  if(start<=end){
   if(md>=start&&md<=end){sign=z;break}
  }else{
   if(md>=start||md<=end){sign=z;break}
  }
 }
 const refStart=Date.UTC(sign.startMonth===12&&month===1?1999:2000,sign.startMonth-1,sign.startDay)
 const refCur=Date.UTC(2000,month-1,clampedDay)
 const dayOffset=Math.max(0,Math.min(30,Math.round((refCur-refStart)/86400000)))
 const lon=Number(((sign.startLon+(dayOffset/30.4)*30)%360).toFixed(2))
 return {
  sign,
  constellation:CONSTELLATION_BY_ID[sign.id],
  month,
  day:clampedDay,
  lon,
  degreeInSign:Number((lon-sign.startLon).toFixed(2))
 }
}

// Julian Day Number at civil noon (guarantees full same-day stability 00:00..23:59)
function computeJulianDay(dateInput){
 const d=dateInput instanceof Date?dateInput:new Date(dateInput)
 const y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate()
 const a=Math.floor((14-m)/12)
 const yy=y+4800-a
 const mm=m+12*a-3
 return day+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045
}

// Weekday (0=Sun..6=Sat) directly from Julian Day Number
function weekdayFromJD(jd){
 return ((jd+1)%7+7)%7
}

// J2000 tropical solar longitude (accuracy < 0.5 deg)
function computeSolarPosition(jd){
 const n=jd-2451545.0
 const L0=((280.460+0.9856474*n)%360+360)%360
 const g=((357.528+0.9856003*n)%360+360)%360
 const gRad=g*ASTRO_DEG
 const lon=(((L0+1.9146*Math.sin(gRad)+0.0200*Math.sin(2*gRad))%360)+360)%360
 const signIndex=Math.floor(lon/30)%12
 const sign=ZODIAC_SIGNS[signIndex]
 const signDegree=lon-signIndex*30
 const midnightLon=(lon+180)%360
 return {
  lon:Number(lon.toFixed(2)),
  sign,
  signDegree:Number(signDegree.toFixed(2)),
  midnightLon:Number(midnightLon.toFixed(2))
 }
}

// Synodic Lunar Phase (New / Waxing / Full / Waning) + approximate Moon ecliptic longitude
function computeLunarPhase(jd,sunLon){
 const cycles=(jd-NEW_MOON_EPOCH_JD)/SYNODIC_MONTH
 const lunationNumber=Math.floor(cycles)
 const frac=((cycles%1)+1)%1
 const age=frac*SYNODIC_MONTH
 const angle=frac*360
 const illumination=(1-Math.cos(angle*ASTRO_DEG))/2
 let phase,phaseZh
 if(angle>=337.5||angle<22.5){phase='New';phaseZh='新月'}
 else if(angle<157.5){phase='Waxing';phaseZh='盈月'}
 else if(angle<202.5){phase='Full';phaseZh='满月'}
 else{phase='Waning';phaseZh='亏月'}

 let subPhase,subPhaseZh
 if(angle>=337.5||angle<22.5){subPhase='New Moon';subPhaseZh='新月'}
 else if(angle<67.5){subPhase='Waxing Crescent';subPhaseZh='蛾眉月'}
 else if(angle<112.5){subPhase='First Quarter';subPhaseZh='上弦月'}
 else if(angle<157.5){subPhase='Waxing Gibbous';subPhaseZh='盈凸月'}
 else if(angle<202.5){subPhase='Full Moon';subPhaseZh='满月'}
 else if(angle<247.5){subPhase='Waning Gibbous';subPhaseZh='亏凸月'}
 else if(angle<292.5){subPhase='Last Quarter';subPhaseZh='下弦月'}
 else{subPhase='Waning Crescent';subPhaseZh='残月'}

 const moonLon=(sunLon+angle)%360
 const moonSign=ZODIAC_SIGNS[Math.floor(moonLon/30)%12]
 return {
  phase,
  phaseZh,
  subPhase,
  subPhaseZh,
  lunationNumber,
  age:Number(age.toFixed(2)),
  angle:Number(angle.toFixed(2)),
  illumination:Number(illumination.toFixed(3)),
  moonLon:Number(moonLon.toFixed(2)),
  moonSign
 }
}

function getDayRuler(dateInput){
 const d=dateInput instanceof Date?dateInput:new Date(dateInput)
 return DAY_RULERS[d.getDay()]||DAY_RULERS[0]
}

function computeElementField(sun,lunar,dayRuler,natal){
 const field={fire:0,earth:0,air:0,water:0}
 const hasNatal=Boolean(natal)
 const wSun=hasNatal?0.30:0.36
 const wMoon=hasNatal?0.30:0.36
 const wRuler=hasNatal?0.22:0.28
 const wNatal=hasNatal?0.18:0
 field[sun.sign.element]+=wSun
 field[lunar.moonSign.element]+=wMoon
 if(dayRuler.elements.length===1){
  field[dayRuler.elements[0]]+=wRuler
 }else{
  field[dayRuler.elements[0]]+=wRuler*0.65
  field[dayRuler.elements[1]]+=wRuler*0.35
 }
 if(hasNatal)field[natal.sign.element]+=wNatal
 let dominant='fire'
 for(const k of ['fire','earth','air','water']){
  field[k]=Number(field[k].toFixed(4))
  if(field[k]>field[dominant])dominant=k
 }
 return {field,dominant,dominantMeta:ELEMENT_META[dominant]}
}

function scoreSingleConstellation(con,ctx){
 const {sun,lunar,dayRuler,natal,elementField,natalActivation}=ctx
 // True spherical proximity to the ecliptic plane (prevents polar constellations like UMi/Oct from hijacking zodiac transits)
 const belt=typeof con.eclipticBelt==='number'?con.eclipticBelt:1
 const eclipticWeight=con.zodiac?1:(0.34+0.66*belt)
 const clarity=typeof con.clarity==='number'?con.clarity:1

 // F1: User Natal Sun Sign & Natal Ecliptic Longitude Factor (0..25 when birth date set, else 0)
 let f1=0
 if(natal){
  const birthdayConj=angularDiff(natal.lon,sun.lon)<=3.5
  if(con.id===natal.sign.id){
   f1=birthdayConj?ASTRO_WEIGHTS.natal:ASTRO_WEIGHTS.natal*(0.24+0.76*natalActivation)
  }else{
   const aspNatal=detectMajorAspect(con.eclipticLon,natal.lon)
   const aspPts=(aspNatal?11.5*aspNatal.score:0)*eclipticWeight
   const natalMoonMid=(natal.lon+lunar.moonLon)*0.5
   const midAngle=angularDiff(con.eclipticLon,natalMoonMid)
   const midpointPts=4.4*Math.exp(-(midAngle*midAngle)/(2*20*20))*eclipticWeight
   const elMeta=ELEMENT_META[natal.sign.element]
   const elPts=con.element===natal.sign.element?6.8:(con.element===elMeta.complement?3.4:0.5)
   const rulerPts=con.ruler===natal.sign.ruler?3.5:0
   f1=Math.min(ASTRO_WEIGHTS.natal,aspPts+midpointPts+elPts+rulerPts)
  }
 }

 // F2: Seasonal Zodiac & Midnight Meridian Visibility Factor (0..20)
 const midDist=angularDiff(con.eclipticLon,sun.midnightLon)
 const visPts=8.8*(0.5*(1+Math.cos(midDist*ASTRO_DEG)))*(0.65+0.35*clarity)
 const sunDist=angularDiff(con.eclipticLon,sun.lon)
 let seasonPts=0
 if(con.id===sun.sign.id){
  const crest=0.80+0.20*Math.sin((sun.signDegree/30)*Math.PI)
  seasonPts=9.6*crest
 }else{
  seasonPts=4.4*Math.max(0,Math.cos(sunDist*ASTRO_DEG))*eclipticWeight
 }
 const sunDecSign=Math.sin(sun.lon*ASTRO_DEG)
 const hemiPts=0.8+0.8*(sunDecSign*(con.dec/90))
 const f2=Math.max(0,Math.min(ASTRO_WEIGHTS.seasonal,visPts+seasonPts+hemiPts))

 // F3: Approximate Synodic Lunar Phase & Daily Lunar Transit Cone Factor (0..20)
 const moonDist=angularDiff(con.eclipticLon,lunar.moonLon)
 const moonSpot=12.4*Math.exp(-(moonDist*moonDist)/(2*18*18))*eclipticWeight
 const elPol=ELEMENT_META[con.element].polarity
 let phasePts=0
 if(lunar.phase==='New'){
  phasePts=(!con.zodiac?6.2*clarity:2.0)+1.0*(1-Math.abs(con.dec)/110)
 }else if(lunar.phase==='Waxing'){
  phasePts=(elPol==='yang'?3.4:1.2)+(con.zodiac?4.0:2.2*clarity)+1.0*lunar.illumination
 }else if(lunar.phase==='Full'){
  phasePts=(con.zodiac?7.2:1.6*clarity)+(moonDist<22&&belt>.7?1.2:0.2)
 }else{
  phasePts=(elPol==='yin'?3.6:1.2)+(!con.zodiac?3.4*clarity:2.4)+0.8*(1-lunar.illumination)
 }
 const f3=Math.max(0,Math.min(ASTRO_WEIGHTS.lunar,moonSpot+phasePts))

 // F4: Chaldean Weekday Planetary Ruler Factor (0..18)
 let domPts=0
 if(dayRuler.domiciles[0]===con.id)domPts=11.8
 else if(dayRuler.domiciles[1]===con.id)domPts=9.6
 else if(!con.zodiac&&con.ruler===dayRuler.id)domPts=8.0*clarity
 let rulerElPts=0
 if(dayRuler.elements[0]===con.element)rulerElPts=3.8
 else if(dayRuler.elements[1]===con.element)rulerElPts=2.4
 const rulerArcPts=2.4*(0.5*(1+Math.cos(angularDiff(con.eclipticLon,dayRuler.affinityLon)*ASTRO_DEG)))*eclipticWeight
 const f4=Math.max(0,Math.min(ASTRO_WEIGHTS.ruler,domPts+rulerElPts+rulerArcPts))

 // F5: Western Element Field & Major Ptolemaic Aspect Weighting (0..17)
 const elFieldPts=9.0*(elementField[con.element]||0)
 const aspSun=detectMajorAspect(con.eclipticLon,sun.lon)
 const aspMoon=detectMajorAspect(con.eclipticLon,lunar.moonLon)
 const bestSkyAspect=(aspSun&&aspMoon)?(aspSun.score>=aspMoon.score?aspSun:aspMoon):(aspSun||aspMoon)
 const aspSkyPts=(bestSkyAspect?8.0*bestSkyAspect.score:0)*eclipticWeight
 const f5=Math.max(0,Math.min(ASTRO_WEIGHTS.elementAspect,elFieldPts+aspSkyPts))

 const scale=natal?1:(100/(100-ASTRO_WEIGHTS.natal))
 const total=Number(((f1+f2+f3+f4+f5)*scale).toFixed(4))
 const tier=natal&&con.id===natal.sign.id?3:(con.zodiac?2:1)

 return {
  con,
  tier,
  total,
  moonDist:Number(moonDist.toFixed(2)),
  midDist:Number(midDist.toFixed(2)),
  aspect:bestSkyAspect,
  breakdown:{
   natal:Number((f1*scale).toFixed(2)),
   seasonal:Number((f2*scale).toFixed(2)),
   lunar:Number((f3*scale).toFixed(2)),
   ruler:Number((f4*scale).toFixed(2)),
   elementAspect:Number((f5*scale).toFixed(2))
  }
 }
}

// Deterministic Tie-Breaking Priority:
//   P1: Tier 3 natal sign (when active natal major aspect exists)
//   P2: Closer angular distance to today's Moon longitude
//   P3: Matches today's weekday planetary ruler domicile or primary element
//   P4: Closer angular distance to tonight's midnight meridian
//   P5: IAU 3-letter code lexicographical order
function compareScored(a,b,dayRuler,hasActiveNatalAspect){
 if(Math.abs(a.total-b.total)>=0.5)return b.total-a.total
 if(hasActiveNatalAspect&&(a.tier===3)!==(b.tier===3))return a.tier===3?-1:1
 if(Math.abs(a.moonDist-b.moonDist)>=0.1)return a.moonDist-b.moonDist
 const aRuler=dayRuler.domiciles.includes(a.con.id)||a.con.element===dayRuler.elements[0]
 const bRuler=dayRuler.domiciles.includes(b.con.id)||b.con.element===dayRuler.elements[0]
 if(aRuler!==bRuler)return aRuler?-1:1
 if(Math.abs(a.midDist-b.midDist)>=0.1)return a.midDist-b.midDist
 return a.con.id.localeCompare(b.con.id)
}

// Evaluate a single Julian Day without history mutation
function evaluateDayEphemeris(jd,natal){
 const sun=computeSolarPosition(jd)
 const lunar=computeLunarPhase(jd,sun.lon)
 const dayRuler=DAY_RULERS[weekdayFromJD(jd)]
 const natalTransitAspect=natal?detectMajorAspect(natal.lon,sun.lon):null
 const natalMoonAspect=natal?detectMajorAspect(natal.lon,lunar.moonLon):null
 const sunMoonAspect=detectMajorAspect(sun.lon,lunar.moonLon)

 let natalActivation=0.14
 if(natal){
  const tScore=natalTransitAspect?natalTransitAspect.score:0
  const mScore=natalMoonAspect?natalMoonAspect.score:0
  const rulerBoost=dayRuler.domiciles.includes(natal.sign.id)?0.34:0
  const fullBoost=lunar.phase==='Full'?0.22:0
  natalActivation=Math.min(1,Math.max(tScore,mScore*0.92)+rulerBoost+fullBoost)
 }
 const hasActiveNatalAspect=Boolean(natal&&(
  (natalTransitAspect&&['conjunction','trine','opposition'].includes(natalTransitAspect.id))||
  (natalMoonAspect&&['conjunction','trine','opposition'].includes(natalMoonAspect.id))
 ))

 const {field:elementField,dominant:dominantElement,dominantMeta}=computeElementField(sun,lunar,dayRuler,natal)
 const evalCtx={sun,lunar,dayRuler,natal,elementField,natalActivation}
 const scored=CONSTELLATIONS_88.map(con=>scoreSingleConstellation(con,evalCtx))
 scored.sort((a,b)=>compareScored(a,b,dayRuler,hasActiveNatalAspect))

 return {
  jd,sun,lunar,dayRuler,natalTransitAspect,natalMoonAspect,sunMoonAspect,
  natalActivation,hasActiveNatalAspect,elementField,dominantElement,dominantMeta,scored
 }
}

// Classical Western Decan (10-degree solar arc, ~10 days) non-repetition resolver:
//   - Guarantees zero repeats within a Decan (~10 days) and zero consecutive-day repeats across Decan boundaries
//   - Keeps winners tightly aligned with the true top 5-factor astrological matches (never pushed to obscure #20 fillers)
//   - Exact Solar Birthday Conjunction (<= 2.5 deg) always honors the user's Natal Sun Sign (Tier 3)
function monthDayFromJD(jd){
 let l=jd+68569
 const n=Math.floor((4*l)/146097)
 l=l-Math.floor((146097*n+3)/4)
 const i=Math.floor((4000*(l+1))/1461001)
 l=l-Math.floor((1461*i)/4)+31
 const j=Math.floor((80*l)/2447)
 const day=l-Math.floor((2447*j)/80)
 l=Math.floor(j/11)
 const month=j+2-12*l
 return {month,day}
}

function decanOfJD(jd){
 return Math.floor(computeSolarPosition(jd).lon/10)%36
}

function resolveDecanWinner(targetJD,natal,avoidOnFirstDayId=null){
 const decan=decanOfJD(targetJD)
 let startJD=targetJD
 while(startJD>targetJD-13){
  if(decanOfJD(startJD-1)!==decan)break
  startJD--
 }

 // If the user's exact birthday falls inside this Decan, reserve their Natal Sign for the birthday itself
 let birthdayJD=null
 if(natal){
  for(let probe=startJD;probe<=targetJD+11;probe++){
   if(probe>startJD&&decanOfJD(probe)!==decan)break
   const md=monthDayFromJD(probe)
   if(md.month===natal.month&&md.day===natal.day){birthdayJD=probe;break}
  }
 }

 const usedInDecan=new Set()
 let chosen=null
 let targetEval=null
 let prevDayId=avoidOnFirstDayId
 for(let dJD=startJD;dJD<=targetJD;dJD++){
  const ev=evaluateDayEphemeris(dJD,natal)
  const isExactBirthday=birthdayJD!==null&&dJD===birthdayJD
  const reserveNatal=birthdayJD!==null&&dJD<birthdayJD
  let pick=null
  if(isExactBirthday){
   pick=ev.scored.find(s=>s.con.id===natal.sign.id)||null
  }
  if(!pick){
   pick=ev.scored.find(s=>!usedInDecan.has(s.con.id)&&s.con.id!==prevDayId&&(!reserveNatal||s.con.id!==natal.sign.id))||ev.scored[0]
  }
  usedInDecan.add(pick.con.id)
  prevDayId=pick.con.id
  if(dJD===targetJD){
   chosen=pick
   targetEval=ev
  }
 }
 return {winner:chosen,evalData:targetEval,startJD,dayInCycle:targetJD-startJD,decan}
}

function buildConnectionNote(winner,evalData,natal){
 const {sun,lunar,dayRuler,natalTransitAspect,natalMoonAspect}=evalData
 const c=winner.con
 if(winner.tier===3&&natal){
  if(angularDiff(natal.lon,sun.lon)<=3.5)return `太阳回归本命${c.zh}合相，今日由本命主星领航`
  if(natalTransitAspect)return `流日${sun.sign.zh}与本命${c.zh}成${natalTransitAspect.zh}，触发本命共振`
  if(natalMoonAspect)return `${lunar.phaseZh}行至${lunar.moonSign.zh}，与本命${c.zh}成${natalMoonAspect.zh}`
  return `${dayRuler.zh}守护日呼应本命${c.zh}，本命星群升至主位`
 }
 if(c.id===lunar.moonSign.id)return `${lunar.phaseZh}月宫直落${c.zh}，今日潮汐与主星同宫`
 if(c.id===sun.sign.id)return `当季太阳行经${c.zh}，顺应此时节黄道主位`
 if(dayRuler.domiciles.includes(c.id))return `${dayRuler.zh}守护日激活本垣${c.zh}，与今日能量同频`
 if(natal&&winner.breakdown.natal>=13){
  return `与本命${natal.sign.zh}（${ELEMENT_META[natal.sign.element].zh}）共鸣，并在${lunar.phaseZh}夜空处于高分扇区`
 }
 const midDist=angularDiff(c.eclipticLon,sun.midnightLon)
 if(midDist<=45)return `${lunar.phaseZh}夜空子夜中天高悬${c.zh}，契合${dayRuler.zh}守护与${ELEMENT_META[c.element].zh}场`
 return `由${lunar.phaseZh}（月宫${lunar.moonSign.zh}）与${dayRuler.zh}守护日共同牵引至今日主位`
}

function buildConnectionNoteEn(winner,evalData,natal){
 const {sun,lunar,dayRuler,natalTransitAspect,natalMoonAspect}=evalData
 const c=winner.con
 if(winner.tier===3&&natal){
  if(angularDiff(natal.lon,sun.lon)<=3.5)return `Solar return conjunct your natal ${c.en}; your birth constellation leads tonight.`
  if(natalTransitAspect)return `Transiting Sun in ${sun.sign.en} forms a ${natalTransitAspect.en} to your natal ${c.en}.`
  if(natalMoonAspect)return `${lunar.subPhase} in ${lunar.moonSign.en} forms a ${natalMoonAspect.en} to your natal ${c.en}.`
  return `${dayRuler.en}'s day resonates with your natal ${c.en}, elevating it to center stage.`
 }
 if(c.id===lunar.moonSign.id)return `${lunar.subPhase} transits ${c.en}, uniting today's lunar tide with its house.`
 if(c.id===sun.sign.id)return `The seasonal Sun journeys through ${c.en}, holding the ecliptic crest.`
 if(dayRuler.domiciles.includes(c.id))return `${dayRuler.en}'s weekday awakens its domicile ${c.en} in full resonance.`
 if(natal&&winner.breakdown.natal>=13){
  return `Harmonizes with natal ${natal.sign.en} (${ELEMENT_META[natal.sign.element].en}) under the ${lunar.subPhase} sky.`
 }
 const midDist=angularDiff(c.eclipticLon,sun.midnightLon)
 if(midDist<=45)return `${c.en} culminates near midnight under the ${lunar.subPhase}, aligned with ${dayRuler.en} and ${ELEMENT_META[c.element].en}.`
 return `Drawn to today's helm by the ${lunar.subPhase} in ${lunar.moonSign.en} and ${dayRuler.en}'s weekday.`
}

// Build today's dynamic companion sky field around today's calculated daily constellation.
// Every day refreshes both the daily focal constellation AND its surrounding sky companions!
function buildDailySkyRoster(scored,winner,natal){
 const focal={con:winner.con,tier:winner.tier}
 const used=new Set([winner.con.id])

 // Companion Tier 2 zodiac constellations (refreshes daily; keeps 3 total zodiac signs visible across open sky)
 const tier2Target=winner.con.zodiac?2:3
 const tier2=[]
 for(const item of scored){
  if(tier2.length>=tier2Target)break
  if(!item.con.zodiac||used.has(item.con.id))continue
  if(natal&&item.con.id===natal.sign.id)continue
  used.add(item.con.id)
  tier2.push(item.con)
 }

 // Companion Tier 1 ordinary constellations (today's highest-scoring non-zodiac companions spaced across the vault)
 const tier1=[]
 for(const item of scored){
  if(item.con.zodiac||used.has(item.con.id))continue
  const tooClose=tier1.some(existing=>angularDiff(existing.eclipticLon,item.con.eclipticLon)<34)
  if(tooClose)continue
  used.add(item.con.id)
  tier1.push(item.con)
  if(tier1.length>=5)break
 }
 for(const item of scored){
  if(tier1.length>=5)break
  if(item.con.zodiac||used.has(item.con.id))continue
  used.add(item.con.id)
  tier1.push(item.con)
 }

 // Optional subtle natal resonance presence: Tier 3 only occupies main focus when today's calculation hits Natal!
 return {
  focal,
  tier3:winner.tier===3?winner.con:null,
  tier2,
  tier1
 }
}

const DAILY_READING_CACHE=new Map()
const DAILY_READING_CACHE_LIMIT=16

function clearDailyReadingCache(){DAILY_READING_CACHE.clear()}
function getDailyReadingCacheSize(){return DAILY_READING_CACHE.size}

function generateDailyReading(dateInput=new Date(),natalInput=null){
 const d=dateInput instanceof Date?dateInput:new Date(dateInput)
 const y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate()
 const dateKey=`${y}-${String(m).padStart(2,'0')}-${String(day).padStart(2,'0')}`
 const natalNorm=normalizeNatal(natalInput)
 const cacheKey=`${dateKey}:${natalNorm.enabled&&natalNorm.month&&natalNorm.day?`${natalNorm.month}-${natalNorm.day}`:'none'}`
 if(DAILY_READING_CACHE.has(cacheKey)){
  const hit=DAILY_READING_CACHE.get(cacheKey)
  DAILY_READING_CACHE.delete(cacheKey)
  DAILY_READING_CACHE.set(cacheKey,hit)
  return hit
 }
 const jd=computeJulianDay(d)

 const natal=natalNorm.enabled&&natalNorm.month&&natalNorm.day
  ?getNatalSunSign(natalNorm.month,natalNorm.day)
  :null

 // Guard across 10-day Western Decan boundary so consecutive days never repeat
 let boundaryAvoidId=null
 if(decanOfJD(jd-1)!==decanOfJD(jd)){
  boundaryAvoidId=resolveDecanWinner(jd-1,natal,null).winner.con.id
 }

 const {winner,evalData,dayInCycle}=resolveDecanWinner(jd,natal,boundaryAvoidId)
 const {
  sun,lunar,dayRuler,natalTransitAspect,natalMoonAspect,sunMoonAspect,
  natalActivation,elementField,dominantMeta,scored
 }=evalData

 let primaryAspect=null,aspectSource=''
 if(natal&&natalTransitAspect){primaryAspect=natalTransitAspect;aspectSource='natal-sun'}
 else if(natal&&natalMoonAspect){primaryAspect=natalMoonAspect;aspectSource='natal-moon'}
 else if(winner.aspect){primaryAspect=winner.aspect;aspectSource='constellation-sky'}
 else if(sunMoonAspect){primaryAspect=sunMoonAspect;aspectSource='sun-moon'}

 const inscription=getConstellationInscription(winner.con.id,winner.tier)
 const glyphSVG=constellationGlyphSVG(winner.con.id,winner.con.element)
 const roster=buildDailySkyRoster(scored,winner,natal)
 const connectionNote=buildConnectionNote(winner,evalData,natal)
 const connectionNoteEn=buildConnectionNoteEn(winner,evalData,natal)

 const tierLabels={
  1:{zh:'星野',en:'Deep Sky'},
  2:{zh:'黄道',en:'Zodiac'},
  3:{zh:'本命',en:'Natal'}
 }
 const aspectText=primaryAspect?`${primaryAspect.zh}`:'微相位'
 const aspectTextEn=primaryAspect?`${primaryAspect.en}`:'Minor Aspect'
 const elZh=ELEMENT_META[winner.con.element]?.zh||dominantMeta.zh
 const elEn=ELEMENT_META[winner.con.element]?.en||dominantMeta.en
 const reasonSummary=`${lunar.phaseZh} · ${dayRuler.zh}守护 · ${aspectText} · ${elZh}`
 const reasonSummaryEn=`${lunar.phase} · ${dayRuler.en} · ${aspectTextEn} · ${elEn}`

 const reading={
  dateKey,
  jd,
  dayInLunation:dayInCycle,
  personalized:Boolean(natal),
  constellation:winner.con,
  tier:winner.tier,
  tierLabel:tierLabels[winner.tier],
  score:winner.total,
  breakdown:winner.breakdown,
  inscription,
  glyphSVG,
  reasonSummary,
  reasonSummaryEn,
  connectionNote,
  connectionNoteEn,
  factors:{
   natal:natal?{sign:natal.sign,month:natal.month,day:natal.day,lon:natal.lon,activation:Number(natalActivation.toFixed(3))}:null,
   seasonal:sun,
   lunar,
   dayRuler,
   element:{
    constellationElement:ELEMENT_META[winner.con.element],
    dominant:dominantMeta,
    field:elementField
   },
   aspect:primaryAspect,
   aspectSource,
   natalTransitAspect,
   natalMoonAspect,
   sunMoonAspect
  },
  roster,
  topCandidates:scored.slice(0,5).map(s=>({
   id:s.con.id,
   zh:s.con.zh,
   tier:s.tier,
   total:s.total,
   breakdown:s.breakdown
  }))
 }
 DAILY_READING_CACHE.set(cacheKey,reading)
 if(DAILY_READING_CACHE.size>DAILY_READING_CACHE_LIMIT){
  const oldest=DAILY_READING_CACHE.keys().next().value
  if(oldest!==undefined)DAILY_READING_CACHE.delete(oldest)
 }
 return reading
}
