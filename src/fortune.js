// Local Chinese Calendar (BaZi / GanZhi / WuXing / JieQi) & Deterministic Daily Star Fortune Engine
// Powered locally by lunar-javascript (MIT). Zero network calls, zero external AI APIs.

const SHICHEN_OPTIONS=[
 {id:'unknown',label:'未知（仅排三柱）',hour:12,minute:0},
 {id:'zi_early',label:'早子时 · 00:00-01:00',hour:0,minute:30},
 {id:'chou',label:'丑时 · 01:00-03:00',hour:2,minute:0},
 {id:'yin',label:'寅时 · 03:00-05:00',hour:4,minute:0},
 {id:'mao',label:'卯时 · 05:00-07:00',hour:6,minute:0},
 {id:'chen',label:'辰时 · 07:00-09:00',hour:8,minute:0},
 {id:'si',label:'巳时 · 09:00-11:00',hour:10,minute:0},
 {id:'wu',label:'午时 · 11:00-13:00',hour:12,minute:0},
 {id:'wei',label:'未时 · 13:00-15:00',hour:14,minute:0},
 {id:'shen',label:'申时 · 15:00-17:00',hour:16,minute:0},
 {id:'you',label:'酉时 · 17:00-19:00',hour:18,minute:0},
 {id:'xu',label:'戌时 · 19:00-21:00',hour:20,minute:0},
 {id:'hai',label:'亥时 · 21:00-23:00',hour:22,minute:0},
 {id:'zi_late',label:'晚子时 · 23:00-24:00',hour:23,minute:30}
]

const TZ_OPTIONS=[
 {offset:480,label:'UTC+8 · 北京 / 上海 / 台北'},
 {offset:540,label:'UTC+9 · 东京 / 首尔'},
 {offset:420,label:'UTC+7 · 曼谷 / 雅加达'},
 {offset:330,label:'UTC+5:30 · 新德里'},
 {offset:240,label:'UTC+4 · 迪拜'},
 {offset:60,label:'UTC+1 · 巴黎 / 柏林'},
 {offset:0,label:'UTC+0 · 伦敦'},
 {offset:-300,label:'UTC-5 · 纽约 / 多伦多'},
 {offset:-360,label:'UTC-6 · 芝加哥'},
 {offset:-480,label:'UTC-8 · 洛杉矶 / 旧金山'},
 {offset:600,label:'UTC+10 · 悉尼'},
 {offset:720,label:'UTC+12 · 奥克兰'}
]

const STEM_EL={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'}
const BRANCH_EL={'寅':'木','卯':'木','巳':'火','午':'火','辰':'土','戌':'土','丑':'土','未':'土','申':'金','酉':'金','亥':'水','子':'水'}
const EL_SHENG={'木':'火','火':'土','土':'金','金':'水','水':'木'}
const EL_KE={'木':'土','土':'水','水':'火','火':'金','金':'木'}
const ELEMENTS=['木','火','土','金','水']

const DEFAULT_BIRTH={
 enabled:true,
 calendar:'solar',
 year:null,
 month:1,
 day:1,
 isLeap:false,
 shichen:'unknown',
 tzOffset:480,
 place:''
}

function normalizeBirth(raw){
 const b={...DEFAULT_BIRTH}
 if(!raw||typeof raw!=='object')return b
 if(typeof raw.enabled==='boolean')b.enabled=raw.enabled
 if(raw.calendar==='solar'||raw.calendar==='lunar')b.calendar=raw.calendar
 if(Number.isInteger(raw.year)&&raw.year>=1920&&raw.year<=2030)b.year=raw.year
 if(Number.isInteger(raw.month)&&raw.month>=1&&raw.month<=12)b.month=raw.month
 if(Number.isInteger(raw.day)&&raw.day>=1&&raw.day<=31)b.day=raw.day
 if(typeof raw.isLeap==='boolean')b.isLeap=raw.isLeap
 if(SHICHEN_OPTIONS.some(o=>o.id===raw.shichen))b.shichen=raw.shichen
 if(Number.isInteger(raw.tzOffset)&&raw.tzOffset>=-720&&raw.tzOffset<=840)b.tzOffset=raw.tzOffset
 if(typeof raw.place==='string')b.place=raw.place.slice(0,28)
 return b
}

function getLunarLeapMonth(year){
 if(!Number.isInteger(year)||year<1901||year>2099)return 0
 try{return LunarLib.LunarYear.fromYear(year).getLeapMonth()||0}catch{return 0}
}

function getMonthDayCount(calendar,year,month,isLeap=false){
 if(!Number.isInteger(year)||!Number.isInteger(month)||month<1||month>12)return 30
 if(calendar==='lunar'){
  try{
   const leap=getLunarLeapMonth(year)
   const signed=isLeap&&leap===month?-month:month
   const m=LunarLib.LunarMonth.fromYm(year,signed)
   return m?m.getDayCount():29
  }catch{return 29}
 }
 return new Date(year,month,0).getDate()
}

function fnv1a32(str){
 let h=0x811c9dc5
 for(let i=0;i<str.length;i++){
  h^=str.charCodeAt(i)
  h=Math.imul(h,0x01000193)
 }
 return h>>>0
}

function mulberry32(seed){
 let a=seed>>>0
 return ()=>{
  a=(a+0x6d2b79f5)>>>0
  let t=Math.imul(a^(a>>>15),1|a)
  t=(t+Math.imul(t^(t>>>7),61|t))^t
  return ((t^(t>>>14))>>>0)/4294967296
 }
}

// Convert local birthplace civil wall-clock time to UTC+8 (Beijing Time) so astronomical solar terms (立春/节气)
// are evaluated at the exact global astronomical instant while preserving local day/hour pillars.
function localWallToUtc8(year,month,day,hour,minute,tzOffset){
 const utcMs=Date.UTC(year,month-1,day,hour,minute,0)-tzOffset*60000
 const bj=new Date(utcMs+480*60000)
 return {
  year:bj.getUTCFullYear(),
  month:bj.getUTCMonth()+1,
  day:bj.getUTCDate(),
  hour:bj.getUTCHours(),
  minute:bj.getUTCMinutes()
 }
}

function computeBirthChart(birthInput){
 const b=normalizeBirth(birthInput)
 if(!b.year)return {valid:false,empty:true,reason:'unset'}
 const shichenOpt=SHICHEN_OPTIONS.find(o=>o.id===b.shichen)||SHICHEN_OPTIONS[0]
 const hasTimePillar=shichenOpt.id!=='unknown'
 const localH=shichenOpt.hour
 const localM=shichenOpt.minute

 let localSolarY,localSolarM,localSolarD,lunarDesc='',leapUsed=false
 if(b.calendar==='lunar'){
  const leapMonth=getLunarLeapMonth(b.year)
  if(b.isLeap&&leapMonth!==b.month){
   return {valid:false,empty:false,reason:'invalid-leap',message:`${b.year} 年农历没有闰${b.month}月`}
  }
  const signedMonth=b.isLeap?-b.month:b.month
  leapUsed=b.isLeap
  const maxDays=getMonthDayCount('lunar',b.year,b.month,b.isLeap)
  const day=Math.min(b.day,maxDays)
  try{
   const lunarObj=LunarLib.Lunar.fromYmdHms(b.year,signedMonth,day,localH,localM,0)
   const s=lunarObj.getSolar()
   localSolarY=s.getYear();localSolarM=s.getMonth();localSolarD=s.getDay()
   lunarDesc=`农历 ${lunarObj.getYearInChinese()}年${lunarObj.getMonthInChinese()}月${lunarObj.getDayInChinese()}`
  }catch{
   return {valid:false,empty:false,reason:'invalid-date',message:'农历日期无效，请检查年月日'}
  }
 }else{
  const maxDays=getMonthDayCount('solar',b.year,b.month,false)
  const day=Math.min(b.day,maxDays)
  localSolarY=b.year;localSolarM=b.month;localSolarD=day
 }

 // Exact UTC+8 instant for astronomical LiChun & JieQi year/month pillar boundary
 const bj=localWallToUtc8(localSolarY,localSolarM,localSolarD,localH,localM,b.tzOffset)
 const bjSolar=LunarLib.Solar.fromYmdHms(bj.year,bj.month,bj.day,bj.hour,bj.minute,0)
 const bjLunar=bjSolar.getLunar()
 const bjEC=bjLunar.getEightChar()
 bjEC.setSect(2)

 // Local civil solar date/time for Day & Hour pillars (identical to bjEC when tzOffset === 480)
 const localSolar=LunarLib.Solar.fromYmdHms(localSolarY,localSolarM,localSolarD,localH,localM,0)
 const localLunar=localSolar.getLunar()
 const localEC=localLunar.getEightChar()
 localEC.setSect(2)

 if(!lunarDesc){
  lunarDesc=`农历 ${localLunar.getYearInChinese()}年${localLunar.getMonthInChinese()}月${localLunar.getDayInChinese()}`
 }

 const yearPillar=bjEC.getYear()
 const monthPillar=bjEC.getMonth()
 const dayPillar=localEC.getDay()
 const timePillar=hasTimePillar?localEC.getTime():null

 const pillars=[yearPillar,monthPillar,dayPillar]
 if(timePillar)pillars.push(timePillar)

 const counts={'木':0,'火':0,'土':0,'金':0,'水':0}
 for(const gz of pillars){
  const g=gz[0],z=gz[1]
  if(STEM_EL[g])counts[STEM_EL[g]]++
  if(BRANCH_EL[z])counts[BRANCH_EL[z]]++
 }

 const dayStem=dayPillar[0]
 const dayElement=STEM_EL[dayStem]||'木'
 const monthBranch=monthPillar[1]
 const monthElement=BRANCH_EL[monthBranch]||'土'

 // Traditional balance heuristic: check if month branch supports/generates day master + count share
 const supportCount=counts[dayElement]+counts[Object.keys(EL_SHENG).find(k=>EL_SHENG[k]===dayElement)||dayElement]
 const monthSupports=monthElement===dayElement||EL_SHENG[monthElement]===dayElement
 const totalChars=pillars.length*2
 const dayStrong=(supportCount/totalChars)>(monthSupports?.44:.55)

 // Weakest element among the five, favoring balancing element (扶抑)
 let weakest=ELEMENTS[0],strongest=ELEMENTS[0]
 for(const el of ELEMENTS){
  if(counts[el]<counts[weakest])weakest=el
  if(counts[el]>counts[strongest])strongest=el
 }
 const generatingMe=Object.keys(EL_SHENG).find(k=>EL_SHENG[k]===dayElement)||'水'
 const iGenerate=EL_SHENG[dayElement]||'火'
 const favorableElement=dayStrong?iGenerate:generatingMe

 const jieqi=bjLunar.getPrevJieQi()?bjLunar.getPrevJieQi().getName():''
 const onJieQiDay=Boolean(bjLunar.getJieQi())
 const solarStr=`${localSolarY}-${String(localSolarM).padStart(2,'0')}-${String(localSolarD).padStart(2,'0')}`
 const fingerprint=`v1|${yearPillar}|${monthPillar}|${dayPillar}|${timePillar||'none'}|${b.tzOffset}`

 return {
  valid:true,
  empty:false,
  hasTimePillar,
  leapUsed,
  solarStr,
  lunarDesc,
  jieqi,
  onJieQiDay,
  pillars:{year:yearPillar,month:monthPillar,day:dayPillar,time:timePillar},
  pillarText:pillars.join(' · '),
  dayStem,
  dayElement,
  monthElement,
  counts,
  weakest,
  strongest,
  favorableElement,
  fingerprint
 }
}

// Curated grounded lexicon: coding, learning, work, rest, and everyday life.
// Zero AI cliches, zero empty platitudes, zero fatalistic/anxious messaging.
const YI_POOL=[
 {text:'重构一段旧函数',tag:'refactor'},
 {text:'补全边界单元测试',tag:'test'},
 {text:'清理无用依赖与配置',tag:'clean'},
 {text:'拆分复杂任务成小步',tag:'plan'},
 {text:'通读一份底层文档',tag:'read'},
 {text:'排查积压的偶发日志',tag:'debug'},
 {text:'整理目录与命名规范',tag:'clean'},
 {text:'给重要改动写好注释',tag:'doc'},
 {text:'手写一页思路草图',tag:'note'},
 {text:'复盘本周踩过的坑',tag:'review'},
 {text:'精读一篇技术长文',tag:'read'},
 {text:'整理收藏夹与笔记',tag:'clean'},
 {text:'学一个小工具快捷键',tag:'learn'},
 {text:'先收尾最小的待办项',tag:'finish'},
 {text:'对齐需求边界再动工',tag:'plan'},
 {text:'回复搁置已久的消息',tag:'comm'},
 {text:'把零散灵感记进文档',tag:'note'},
 {text:'压缩并归档旧项目',tag:'clean'},
 {text:'核对一次数据备份',tag:'backup'},
 {text:'提炼可复用的代码片段',tag:'refactor'},
 {text:'关掉多余的浏览器标签',tag:'focus'},
 {text:'留出半小时专注阅读',tag:'read'},
 {text:'给眼睛远眺放松五分钟',tag:'rest'},
 {text:'出门散步二十分钟',tag:'walk'},
 {text:'泡一杯温热清茶',tag:'tea'},
 {text:'收拾桌面的线材杂物',tag:'tidy'},
 {text:'按时吃一顿温热正餐',tag:'meal'},
 {text:'比平时早睡半小时',tag:'sleep'},
 {text:'听一张安静的纯音乐',tag:'calm'},
 {text:'晒一会儿午后自然光',tag:'walk'},
 {text:'做几组肩颈拉伸',tag:'stretch'},
 {text:'少看碎片信息流',tag:'focus'},
 {text:'和信任的人聊聊近况',tag:'comm'},
 {text:'把待办清单砍掉一半',tag:'simplify'},
 {text:'验证一个搁置的假设',tag:'test'},
 {text:'给常用脚本补上报错提示',tag:'debug'},
 {text:'记录今天完成的三件小事',tag:'review'},
 {text:'给工作区换个清爽排版',tag:'tidy'},
 {text:'慢下来检查临界条件',tag:'test'},
 {text:'为下周留出缓冲时间',tag:'plan'},
 {text:'重写一段含糊的说明文档',tag:'doc'},
 {text:'尝试用更简单的方式实现',tag:'simplify'},
 {text:'多喝两杯温水',tag:'tea'},
 {text:'把手机放远半小时',tag:'focus'},
 {text:'整理照片或本地文件',tag:'clean'},
 {text:'给未解问题列三条线索',tag:'debug'},
 {text:'把重复操作写成小命令',tag:'refactor'},
 {text:'留一点空白发会儿呆',tag:'rest'}
]

const JI_POOL=[
 {text:'深夜临时大改架构',tag:'refactor'},
 {text:'同时开太多并行分支',tag:'focus'},
 {text:'凭记忆跳过回归验证',tag:'test'},
 {text:'边改需求边赶着上线',tag:'plan'},
 {text:'空腹硬撑连轴加班',tag:'meal'},
 {text:'囤积上百未读标签页',tag:'focus'},
 {text:'情绪上头时立刻回复',tag:'comm'},
 {text:'过度打磨次要小细节',tag:'simplify'},
 {text:'忽略编译与日志告警',tag:'debug'},
 {text:'熬夜追着改最后一个坑',tag:'sleep'},
 {text:'没想清楚就推倒重来',tag:'refactor'},
 {text:'在模糊需求里硬写代码',tag:'plan'},
 {text:'一次改动混入太多主题',tag:'clean'},
 {text:'长时间低头不活动肩颈',tag:'stretch'},
 {text:'睡前刷太久高刺激内容',tag:'sleep'},
 {text:'把小问题拖成大返工',tag:'finish'},
 {text:'不看报错原文直接盲试',tag:'debug'},
 {text:'为了省事复制粘贴一大段',tag:'refactor'},
 {text:'在疲惫时做关键取舍',tag:'rest'},
 {text:'同时追三条不相关主线',tag:'focus'},
 {text:'忘记保存或提交阶段成果',tag:'backup'},
 {text:'拿别人的节奏催促自己',tag:'calm'},
 {text:'冷着胃口随便糊弄一餐',tag:'meal'},
 {text:'把草稿当成定稿发出去',tag:'doc'},
 {text:'靠咖啡硬顶困意',tag:'sleep'},
 {text:'没测边界情况就收工',tag:'test'},
 {text:'把桌面堆满临时文件',tag:'tidy'},
 {text:'陷入无休止的工具比较',tag:'simplify'},
 {text:'被零碎弹窗打断整块时间',tag:'focus'},
 {text:'急着否定尚未验证的想法',tag:'review'},
 {text:'把所有事情都标成紧急',tag:'plan'},
 {text:'闷头苦想却不写下来',tag:'note'},
 {text:'久坐两小时不起身走动',tag:'walk'},
 {text:'在噪音里勉强推进难题',tag:'calm'},
 {text:'跳过阅读说明直接硬改',tag:'read'},
 {text:'一上来就追求一步到位',tag:'simplify'},
 {text:'忽略身体发出的疲倦信号',tag:'rest'},
 {text:'在未对齐前急着铺开细节',tag:'plan'},
 {text:'给小改动加过多抽象层',tag:'simplify'},
 {text:'晚饭吃得过晚过急',tag:'meal'}
]

const VERSES=[
 '先把眼前这一步走稳，剩下的自然会接上。',
 '今天适合做减法，删掉多余的比添新的更有效。',
 '慢半拍看清全局，往往比立刻动身更快。',
 '把卡住的地方写下来，答案通常藏在问题里。',
 '不必一次做完，先把最顺手的一角收好。',
 '留一点空白给呼吸，思路才不会打结。',
 '稳住自己的节奏，比赶上热闹更重要。',
 '细小而确切的推进，胜过宏大却空转的计划。',
 '遇到分叉口时，选更简单、更容易回退的那条。',
 '先把手头的事清干净，晚上会睡得更踏实。',
 '好代码和好日子一样，都怕堆砌，喜留白。',
 '不必急着给今天下结论，安静做好分内事。',
 '换个角度看同一段问题，常常豁然开朗。',
 '先确认事实，再谈判断，能省去一半内耗。',
 '把复杂问题拆成三行，就能看清落脚点。',
 '顺风时多留余量，平淡时照常耕耘。',
 '累的时候停五分钟，比硬扛一小时走得远。',
 '不确定的事留给明天验证，今天只管落笔。',
 '保持轻盈，别让昨天的草稿占满今天的桌台。',
 '微小的修正日积月累，也会走出清晰航线。',
 '少一点预设，多看一眼实际运行的结果。',
 '专心做好一件事，时间就会显得很宽裕。',
 '天气和思绪都会流动，不必抓着一阵云不放。',
 '把重复的事整理顺了，灵感才有地方落脚。',
 '今天宜轻装前行，先解决看得见的阻滞。',
 '允许自己有平淡的一天，平淡最养精力。',
 '把重要的小事做扎实，比追新花样更省心。',
 '如果一时理不清头绪，先出门吹会儿风。',
 '清晰的边界感，是今天最好的效率工具。',
 '把大目标缩成二十分钟能起步的小动作。',
 '安静的时候，最容易听见真正关键的线索。',
 '别怕删改初稿，真正的好结构都是修出来的。',
 '守住基本盘，偶尔的小插曲自然不成问题。',
 '在熟悉的事务里发现一处小改进，就值回今天。',
 '给自己留半小时不被打扰的窗口。',
 '先点亮一盏灯，不必等整片海都亮起来。',
 '与其反复权衡，不如先做个最小验证。',
 '放轻松，很多难题睡一觉起来就变简单了。',
 '收拢注意力，让精力落在真正重要的事上。',
 '把旧账清一笔，心头就松一分。',
 '慢工细活的日子，最适合把基础垫平。',
 '少看一点噪音，眼睛和心都会更亮。',
 '一步一印，航程自然会一点点展开。',
 '记下此刻的想法，未来的你会感谢这份备忘。',
 '温和对待今天的进度，完成比完美更实在。',
 '从最容易验证的环节下手，局面就会活起来。',
 '风轻云淡的时候，适合整理行囊再出发。',
 '今夜星轨缓缓移动，明日自有新的起点。'
]

const SKY_EVENTS=[
 {id:'meteor_shower',label:'流星雨',note:'虚构像素彩蛋 · 非真实天象预报'},
 {id:'comet',label:'像素彗星',note:'虚构像素彩蛋 · 非真实天象预报'},
 {id:'solar_eclipse',label:'像素日食',note:'虚构像素彩蛋 · 非真实天象预报'},
 {id:'lunar_eclipse',label:'像素月食',note:'虚构像素彩蛋 · 非真实天象预报'}
]

const RANKS=['大吉','中吉','小吉','平','末吉']

function elementRelationText(todayEl,userEl){
 if(!todayEl||!userEl)return ''
 if(todayEl===userEl)return `同气${todayEl}旺`
 if(EL_SHENG[todayEl]===userEl)return `${todayEl}生${userEl} · 得助`
 if(EL_SHENG[userEl]===todayEl)return `${userEl}生${todayEl} · 舒展`
 if(EL_KE[userEl]===todayEl)return `${userEl}克${todayEl} · 务实`
 if(EL_KE[todayEl]===userEl)return `${todayEl}克${userEl} · 宜稳`
 return `${todayEl}${userEl}交汇`
}

// Deterministic daily star & fortune reading.
// Guarantees same user + same local day => identical output; different days => automatic fresh reading.
function generateDailyReading(dateInput=new Date(),birthInput=null){
 const d=dateInput instanceof Date?dateInput:new Date(dateInput)
 const y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate()
 const dateKey=`${y}-${String(m).padStart(2,'0')}-${String(day).padStart(2,'0')}`
 const dayNumber=Math.floor(Date.UTC(y,m-1,day)/86400000)

 // Today's authentic Chinese calendar metadata via lunar-javascript
 const todaySolar=LunarLib.Solar.fromYmdHms(y,m,day,12,0,0)
 const todayLunar=todaySolar.getLunar()
 const todayEC=todayLunar.getEightChar()
 const todayYearGZ=todayEC.getYear()
 const todayMonthGZ=todayEC.getMonth()
 const todayDayGZ=todayEC.getDay()
 const todayStemEl=STEM_EL[todayDayGZ[0]]||'木'
 const todayBranchEl=BRANCH_EL[todayDayGZ[1]]||'土'
 const todayJieQi=todayLunar.getJieQi()||(todayLunar.getPrevJieQi()?todayLunar.getPrevJieQi().getName():'')
 const todayLunarShort=`${todayLunar.getMonthInChinese()}月${todayLunar.getDayInChinese()}`

 const bNorm=normalizeBirth(birthInput)
 const chart=bNorm.enabled&&bNorm.year?computeBirthChart(bNorm):{valid:false,empty:true}
 const personalized=Boolean(chart.valid&&bNorm.enabled)
 const userKey=personalized?chart.fingerprint:'open-daily-v1'

 // 1. Deterministic 88-constellation per-user permutation (any 88 consecutive days cover all 88 constellations)
 const totalCon=CONSTELLATIONS_88.length
 const slot=((dayNumber%totalCon)+totalCon)%totalCon
 const permRng=mulberry32(fnv1a32(`con88-cycle|${userKey}`))
 const order=Array.from({length:totalCon},(_,i)=>i)
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(permRng()*(i+1))
  const tmp=order[i];order[i]=order[j];order[j]=tmp
 }
 const constellationIndex=order[slot]
 const constellation=CONSTELLATIONS_88[constellationIndex]

 // 2. Daily deterministic PRNG for rank, Yi/Ji, verse, and rare fictional sky easter egg
 const rng=mulberry32(fnv1a32(`fortune|${dateKey}|${todayDayGZ}|${userKey}`))

 // Traditional Five-Element score (calm, bounded bias; never extreme or anxious)
 let score=rng()*100
 let elementNote=`${todayStemEl}${todayBranchEl}之日`
 if(personalized){
  let bias=0
  if(EL_SHENG[todayStemEl]===chart.dayElement)bias+=11
  else if(todayStemEl===chart.dayElement)bias+=6
  else if(EL_SHENG[chart.dayElement]===todayStemEl)bias+=4
  else if(EL_KE[chart.dayElement]===todayStemEl)bias+=1
  else if(EL_KE[todayStemEl]===chart.dayElement)bias-=6
  if(todayStemEl===chart.favorableElement||todayBranchEl===chart.favorableElement)bias+=8
  if(todayStemEl===chart.weakest||todayBranchEl===chart.weakest)bias+=5
  score=Math.max(0,Math.min(100,score+bias))
  elementNote=elementRelationText(todayStemEl,chart.dayElement)
 }

 const rank=score>=82?RANKS[0]:score>=58?RANKS[1]:score>=34?RANKS[2]:score>=14?RANKS[3]:RANKS[4]

 // Pick 2 distinct Yi and 2 distinct non-conflicting Ji
 const yiIdx1=Math.floor(rng()*YI_POOL.length)
 let yiIdx2=Math.floor(rng()*(YI_POOL.length-1))
 if(yiIdx2>=yiIdx1)yiIdx2++
 const yiItems=[YI_POOL[yiIdx1],YI_POOL[yiIdx2]]
 const usedTags=new Set(yiItems.map(x=>x.tag))

 const jiCandidates=JI_POOL.filter(x=>!usedTags.has(x.tag))
 const jiIdx1=Math.floor(rng()*jiCandidates.length)
 let jiIdx2=Math.floor(rng()*(jiCandidates.length-1))
 if(jiIdx2>=jiIdx1)jiIdx2++
 const jiItems=[jiCandidates[jiIdx1],jiCandidates[jiIdx2]]

 const verse=VERSES[Math.floor(rng()*VERSES.length)]

 // ~9% rare fictional visual easter egg (explicitly marked as non-astronomical fun)
 const eggRoll=rng()
 const skyEvent=eggRoll<.09?SKY_EVENTS[Math.floor((eggRoll/.09)*SKY_EVENTS.length)%SKY_EVENTS.length]:null

 return {
  dateKey,
  personalized,
  modeLabel:personalized?(chart.hasTimePillar?'四柱排盘':'三柱排盘'):'每日随机',
  constellation,
  constellationIndex,
  rank,
  yi:yiItems.map(x=>x.text),
  ji:jiItems.map(x=>x.text),
  verse,
  skyEvent,
  calendar:{
   lunarShort:todayLunarShort,
   yearGZ:todayYearGZ,
   monthGZ:todayMonthGZ,
   dayGZ:todayDayGZ,
   jieqi:todayJieQi,
   elementNote
  },
  chart:personalized?chart:null
 }
}
