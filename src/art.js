// Pixel Tides artwork: 32x24 DeepSeek pixel whale (inspired by zkforge/dsh-claude-desktop-theme, MIT)
// with restrained pixel accessories, click pops, 9 status props, and minimalist 2-theme previews.
function grid(w,h){
 const px=Array.from({length:h},()=>Array(w).fill(''))
 function rect(x,y,a,b,c){for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)if(px[j]&&i>=0&&i<w)px[j][i]=c}
 function rows(y,pairs,c){pairs.forEach(([a,b],n)=>rect(a,y+n,b-a+1,1,c))}
 function svg(cls=''){
  const shapes={}
  px.forEach((row,y)=>{for(let x=0;x<w;){const c=row[x];let i=x+1;while(i<w&&row[i]===c)i++;
   if(c)shapes[c]=(shapes[c]||'')+`M${x} ${y}h${i-x}v1h-${i-x}z`;x=i}})
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(shapes).map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('')}</svg>`
 }
 return {rect,rows,svg,px}
}

const WHALE_TAIL='M23 12V8H22V5H23V2H24V4H26V5H27V7H28V6H30V5H32V8H31V10H29V11H27V14H25V16H22Z'
const WHALE_BODY='M1 11V9H2V7H4V5H7V4H12V5H15V4H18V5H17V7H19V9H21V11H24V15H23V18H21V20H19V22H16V23H10V22H7V21H5V19H3V17H2V14H1Z'
const WHALE_BELLY='M3 11H6V12H9V13H11V15H13V17H15V19H18V21H15V20H12V18H10V19H11V20H9V19H7V18H6V17H5V15H4V13H3Z'
const WHALE_FIN='M17 17H19V18H21V19H24V20H26V21H23V22H20V21H18V20H17Z'
const WHALE_EYE='M17 11H19V12H20V14H18V13H17Z'
const WHALE_EYE_SHUT='M17 12H20V13H17Z'

const ACCESSORIES=['none','crown','shades','helmet','scarf']
const ACCESSORY_LABELS={none:'原生',crown:'小皇冠',shades:'像素墨镜',helmet:'宇航头盔',scarf:'暖围巾'}
const ACCESSORY_LABELS_EN={none:'Classic',crown:'Crown',shades:'Shades',helmet:'Helmet',scarf:'Scarf'}

function whaleCosmetic(cosmetic='none'){
 if(cosmetic==='crown'){
  return `<g class="tide-whale-hat">`+
   `<path fill="#8f6b24" d="M7 3H15V4H7Z"/>`+
   `<path fill="#dfc06b" d="M7 0H8V2H10V-1H12V2H14V0H15V3H7Z"/>`+
   `<path fill="#f5e7b8" d="M10 -1H11V1H10Z M7 1H8V2H7Z"/>`+
   `<path fill="#c45c5c" d="M10 2H12V3H10Z"/>`+
   `</g>`
 }
 if(cosmetic==='shades'){
  return `<g class="tide-whale-hat">`+
   `<path fill="#111111" d="M14 10H22V11H23V12H22V14H20V15H17V14H16V12H14Z"/>`+
   `<path fill="#292929" d="M16 11H21V14H17V12H16Z"/>`+
   `<path fill="#d4d4d4" d="M17 11H19V12H17Z M19 12H20V13H19Z"/>`+
   `</g>`
 }
 if(cosmetic==='helmet'){
  return `<g class="tide-whale-hat">`+
   `<path fill="rgba(220,228,240,0.16)" d="M4 3H19V4H21V6H22V14H21V16H19V17H4V16H2V14H1V6H2V4H4Z"/>`+
   `<path fill="#cbd4e2" d="M5 2H18V3H5Z M3 3H5V4H3Z M18 3H20V4H18Z M2 4H3V6H2Z M20 4H21V6H20Z M1 6H2V15H1Z M21 6H22V15H21Z M2 15H4V16H2Z M19 15H21V16H19Z"/>`+
   `<path fill="#ffffff" d="M5 4H8V5H5Z M4 5H6V6H4Z"/>`+
   `<path fill="#c9945b" d="M4 16H19V17H4Z"/>`+
   `</g>`
 }
 if(cosmetic==='scarf'){
  return `<g class="tide-whale-hat">`+
   `<path fill="#b84a4a" d="M11 16H22V18H24V19H26V21H23V20H21V19H12V18H11Z"/>`+
   `<path fill="#e2c89f" d="M14 16H16V18H14Z M19 16H21V18H19Z M24 19H25V21H24Z"/>`+
   `<path fill="#8a3333" d="M12 18H21V19H12Z"/>`+
   `</g>`
 }
 return ''
}

function whale(frame=0,state='idle',standalone=false,cosmetic='none'){
 const blue=standalone?'#4d6bfe':'var(--tide-whale-blue, #4d6bfe)'
 const light=standalone?'#dfe6ff':'var(--tide-whale-light, #dfe6ff)'
 const shut=state==='sleep'||frame===4
 const spoutVis=state==='done'?'1':'0'
 return `<svg xmlns="http://www.w3.org/2000/svg" class="whale tide-whale-art" viewBox="0 0 32 24" width="32" height="24" shape-rendering="crispEdges" aria-hidden="true">`+
  `<g class="tide-whale-body">`+
  `<path class="tide-whale-tail" fill="${blue}" d="${WHALE_TAIL}"/>`+
  `<path fill="${blue}" d="${WHALE_BODY}"/>`+
  `<path class="tide-whale-belly" fill="${light}" d="${WHALE_BELLY}"/>`+
  `<path class="tide-whale-fin" fill="${blue}" d="${WHALE_FIN}"/>`+
  `<path class="tide-whale-eye" fill="${light}" d="${WHALE_EYE}"${shut?' style="opacity:0"':''}/>`+
  `<path class="tide-whale-eye-shut" fill="${light}" d="${WHALE_EYE_SHUT}"${shut?' style="opacity:1"':''}/>`+
  whaleCosmetic(cosmetic)+
  `<g class="tide-whale-spout-position" transform="translate(3 0)">`+
  `<g class="tide-whale-spout tide-whale-spout-stem" style="opacity:${spoutVis}"><path fill="${blue}" d="M9 4V-3H10V-4H11V4Z M7 -4H9V-2H7Z M11 -4H13V-2H11Z"/></g>`+
  `<g class="tide-whale-spout tide-whale-spout-left" style="opacity:0"><path fill="${blue}" d="M6 -5H8V-3H6Z"/></g>`+
  `<g class="tide-whale-spout tide-whale-spout-right" style="opacity:0"><path fill="${blue}" d="M12 -5H14V-3H12Z"/></g>`+
  `<g class="tide-whale-spout tide-whale-spout-top" style="opacity:0"><path fill="${blue}" d="M9 -7H11V-5H9Z"/></g>`+
  `</g></g></svg>`
}

function particleSVG(kind){
 const {rect:r,svg}=grid(9,9)
 if(kind==='heart'){
  const c='#d96b78',hi='#f2b8c0'
  r(1,2,3,2,c);r(5,2,3,2,c);r(1,4,7,1,c);r(2,5,5,1,c);r(3,6,3,1,c);r(4,7,1,1,c);r(2,2,1,1,hi)
 }else if(kind==='bubble'){
  const c='#9eb4d6',hi='#ffffff'
  r(2,1,5,1,c);r(1,2,1,5,c);r(7,2,1,5,c);r(2,7,5,1,c);r(3,3,1,1,hi);r(2,4,1,1,hi)
 }else if(kind==='note'){
  const c='#d4b26a'
  r(4,1,4,1,c);r(4,2,1,5,c);r(7,2,1,4,c);r(2,6,3,2,c);r(5,5,3,2,c)
 }else if(kind==='star'){
  const c='#d4b26a',hi='#f7ebd0',core='#ffffff'
  r(4,0,1,9,c);r(0,4,9,1,c);r(3,3,3,3,hi);r(4,4,1,1,core)
 }else if(kind==='drop'){
  const c='#5c7bff',hi='#dfe6ff'
  r(4,1,1,1,c);r(3,2,3,2,c);r(2,4,5,3,c);r(3,7,3,1,c);r(3,4,1,2,hi)
 }else{
  const c='#b8b8b8',hi='#ffffff'
  r(3,3,3,3,hi);r(2,4,1,1,c);r(6,4,1,1,c);r(4,2,1,1,c);r(4,6,1,1,c)
 }
 return svg('tide-pop-svg')
}

const PET_REACTIONS=['spout','hop','wag','flip','dive','nuzzle','dash','sing']
const PET_REACTION_POPS={
 spout:['drop','bubble','spark'],
 hop:['spark','bubble','star'],
 wag:['note','spark','bubble'],
 flip:['star','spark','drop'],
 dive:['drop','bubble','spark'],
 nuzzle:['heart','heart','spark'],
 dash:['spark','star','bubble'],
 sing:['note','note','bubble']
}
const PET_REACTION_DURATIONS={
 spout:1050,hop:680,wag:900,flip:860,dive:1080,nuzzle:960,dash:820,sing:1120
}
const PET_REACTION_POSES={
 hop:[[0,0,0,0,1,1],[.12,0,1,0,1.09,.84],[.29,0,-8,-5,.94,1.07],[.47,0,-10,-3,1,1],[.72,0,0,0,1.1,.86],[.86,0,-2,0,.98,1.02],[1,0,0,0,1,1]],
 spout:[[0,0,0,0,1,1],[.16,0,1,-3,1.05,.93],[.32,0,-2,3,.98,1.02],[.58,0,-1,0,1,1],[.8,0,0,0,1,1],[1,0,0,0,1,1]],
 wag:[[0,0,0,0,1,1],[.2,-1,0,-3,1,1],[.4,1,0,3,1,1],[.6,-1,0,-2,1,1],[.8,1,0,2,1,1],[1,0,0,0,1,1]],
 flip:[[0,0,0,0,1,1],[.14,0,2,0,1.12,.82],[.30,0,-10,-90,.96,1.06],[.46,0,-13,-180,1,1],[.62,0,-10,-270,.96,1.06],[.78,0,-2,-360,1.04,.94],[.88,0,1,-360,1.09,.88],[1,0,0,-360,1,1]],
 dive:[[0,0,0,0,1,1],[.16,-1,-2,-18,1.03,.96],[.36,-3,5,-26,.94,1.06],[.50,-4,6,-14,.96,1.04],[.68,0,-9,14,.95,1.07],[.82,1,-4,6,1.04,.94],[.92,0,1,-2,1.08,.90],[1,0,0,0,1,1]],
 nuzzle:[[0,0,0,0,1,1],[.16,-2,0,-9,1.04,.95],[.34,2,1,9,1.05,.94],[.54,-2,0,-8,1.04,.95],[.74,2,0,7,1.03,.96],[.90,-1,0,-3,1.01,.99],[1,0,0,0,1,1]],
 dash:[[0,0,0,0,1,1],[.18,4,1,4,1.07,.91],[.40,-11,-1,-3,1.13,.87],[.58,-12,-2,11,.94,1.08],[.76,-5,0,-4,1.03,.96],[.90,-1,0,2,1.01,.99],[1,0,0,0,1,1]],
 sing:[[0,0,0,0,1,1],[.18,0,-2,10,.98,1.03],[.36,-1,-5,13,1.02,.98],[.54,1,-2,7,.99,1.02],[.72,-1,-5,12,1.02,.98],[.88,0,-1,5,1,1],[1,0,0,0,1,1]]
}

function pickPetReaction(random=Math.random,last=null){
 const pool=last&&PET_REACTIONS.includes(last)?PET_REACTIONS.filter(r=>r!==last):PET_REACTIONS
 const draw=random()
 const idx=Math.max(0,Math.min(pool.length-1,Math.floor(draw*pool.length)))
 return pool[idx]
}

function playPetReaction(art,reaction,reducedMotion,speed=1){
 const animations=[],completions=[]
 const rate=Math.max(0.5,Math.min(2,speed||1))
 const baseDur=Math.round((PET_REACTION_DURATIONS[reaction]||900)/rate)
 const animate=(part,frames,easing='linear',duration=baseDur)=>{
  const node=art.querySelector('.tide-whale-'+part)
  if(!node||typeof node.animate!=='function')return
  const anim=node.animate(frames.map(f=>({easing,...f})),{duration,fill:'none'})
  animations.push(anim)
  const done=anim.finished
  void done.catch(()=>{})
  completions.push(done)
 }
 try{
  if(reducedMotion){
   animate('eye',[{opacity:0},{opacity:0}],'linear',200)
   animate('eye-shut',[{opacity:1},{opacity:1}],'linear',200)
  }else{
   const poses=PET_REACTION_POSES[reaction]||PET_REACTION_POSES.hop
   animate('body',poses.map(([offset,x,y,angle,sx,sy])=>({
    offset,transform:`translate(${x}px, ${y}px) rotate(${angle}deg) scale(${sx}, ${sy})`
   })))
   if(reaction==='hop'){
    animate('tail',[{transform:'translateY(0)'},{transform:'translateY(-2px)',offset:.3},{transform:'translateY(0)'}],'steps(4, end)')
   }else if(reaction==='spout'){
    animate('spout-stem',[{opacity:0,offset:0},{opacity:0,offset:.23},{opacity:1,offset:.24},{opacity:1,offset:.44},{opacity:0,offset:.51},{opacity:0,offset:1}],'steps(1, end)')
    for(const [part,x,y] of [['left',-5,2],['right',5,2],['top',0,-3]]){
     animate('spout-'+part,[
      {opacity:0,transform:'translate(0, 0)',offset:0},
      {opacity:0,transform:'translate(0, 0)',offset:.28},
      {opacity:1,transform:'translate(0, 0)',offset:.3},
      {opacity:1,transform:`translate(${x}px, ${-4+y}px)`,offset:.5},
      {opacity:1,transform:`translate(${x*1.4}px, ${y}px)`,offset:.65},
      {opacity:0,transform:`translate(${x*1.6}px, ${y+3}px)`,offset:.76},
      {opacity:0,offset:1}
     ],'steps(4, end)')
    }
   }else if(reaction==='flip'){
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(-18deg)',offset:.2},{transform:'rotate(16deg)',offset:.55},{transform:'rotate(-8deg)',offset:.82},{transform:'rotate(0deg)'}],'steps(4, end)')
    animate('fin',[{transform:'translateY(0)'},{transform:'translateY(-2px)',offset:.35},{transform:'translateY(1px)',offset:.7},{transform:'translateY(0)'}],'steps(3, end)')
   }else if(reaction==='dive'){
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(-20deg)',offset:.22},{transform:'rotate(14deg)',offset:.58},{transform:'rotate(-12deg)',offset:.8},{transform:'rotate(0deg)'}],'steps(4, end)')
    animate('spout-stem',[{opacity:0,offset:0},{opacity:0,offset:.61},{opacity:1,offset:.63},{opacity:1,offset:.78},{opacity:0,offset:.85},{opacity:0,offset:1}],'steps(1, end)')
    for(const [part,x,y] of [['left',-4,1],['right',4,1],['top',0,-2]]){
     animate('spout-'+part,[
      {opacity:0,transform:'translate(0, 0)',offset:0},
      {opacity:0,transform:'translate(0, 0)',offset:.63},
      {opacity:1,transform:'translate(0, 0)',offset:.66},
      {opacity:1,transform:`translate(${x}px, ${-3+y}px)`,offset:.8},
      {opacity:0,transform:`translate(${x*1.4}px, ${y+2}px)`,offset:.94},
      {opacity:0,offset:1}
     ],'steps(3, end)')
    }
   }else if(reaction==='nuzzle'){
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(-11deg)',offset:.25},{transform:'rotate(11deg)',offset:.55},{transform:'rotate(-8deg)',offset:.82},{transform:'rotate(0deg)'}],'steps(3, end)')
    animate('fin',[{transform:'translateY(0)'},{transform:'translateY(-2px)',offset:.2},{transform:'translateY(0)',offset:.4},{transform:'translateY(-2px)',offset:.65},{transform:'translateY(0)'}],'steps(2, end)')
   }else if(reaction==='dash'){
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(14deg)',offset:.16},{transform:'rotate(-22deg)',offset:.34},{transform:'rotate(16deg)',offset:.52},{transform:'rotate(-12deg)',offset:.72},{transform:'rotate(0deg)'}],'steps(3, end)')
    animate('fin',[{transform:'translateY(0)'},{transform:'translateY(1px)',offset:.38},{transform:'translateY(-2px)',offset:.6},{transform:'translateY(0)'}],'steps(3, end)')
   }else if(reaction==='sing'){
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(-9deg)',offset:.25},{transform:'rotate(9deg)',offset:.55},{transform:'rotate(-7deg)',offset:.8},{transform:'rotate(0deg)'}],'steps(3, end)')
    animate('fin',[{transform:'translateY(0)'},{transform:'translateY(-2px)',offset:.18},{transform:'translateY(0)',offset:.36},{transform:'translateY(-2px)',offset:.54},{transform:'translateY(0)',offset:.72},{transform:'translateY(-2px)',offset:.88},{transform:'translateY(0)'}],'steps(2, end)')
   }else{
    animate('tail',[{transform:'rotate(0deg)'},{transform:'rotate(-17deg)',offset:.2},{transform:'rotate(11deg)',offset:.4},{transform:'rotate(-14deg)',offset:.6},{transform:'rotate(9deg)',offset:.8},{transform:'rotate(0deg)'}],'steps(3, end)')
    animate('fin',[{transform:'translateY(0)'},{transform:'translateY(-2px)',offset:.22},{transform:'translateY(0)',offset:.4},{transform:'translateY(-1px)',offset:.6},{transform:'translateY(0)'}],'steps(2, end)')
   }
   const blinkWindow={
    spout:[.23,.73],wag:[.08,.3],hop:[.66,.83],flip:[.26,.74],
    dive:[.24,.62],nuzzle:[.08,.90],dash:[.16,.44],sing:[.16,.78]
   }[reaction]||[.66,.83]
   animate('eye',[{opacity:1,offset:0},{opacity:0,offset:blinkWindow[0]},{opacity:1,offset:blinkWindow[1]},{opacity:1,offset:1}],'steps(1, end)')
   animate('eye-shut',[{opacity:0,offset:0},{opacity:1,offset:blinkWindow[0]},{opacity:0,offset:blinkWindow[1]},{opacity:0,offset:1}],'steps(1, end)')
  }
 }catch(e){
  for(const anim of animations)anim.cancel()
  throw e
 }
 return {
  finished:Promise.allSettled(completions).then(()=>{}),
  cancel(){for(const anim of animations)anim.cancel()}
 }
}

function icon(n,size=18){
 let {rect:r,svg}=grid(16,16),c='currentColor'
 function line(x,y,a,b,w=1){let m=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=m;i++)r(Math.round(x+(a-x)*i/m),Math.round(y+(b-y)*i/m),w,w,c)}
 function outline(x,y,a,b){line(x+1,y,a-1,y);line(x+1,b,a-1,b);line(x,y+1,x,b-1);line(a,y+1,a,b-1)}
 const path=(...pts)=>{for(let i=2;i<pts.length;i+=2)line(...pts.slice(i-2,i+2))}
 switch(n){
 case 'new':case 'plus':line(2,7,13,7,2);line(7,2,7,13,2);break
 case 'search':outline(2,2,10,10);r(3,3,1,1,c);r(9,3,1,1,c);r(9,9,1,1,c);r(3,9,1,1,c);line(10,10,13,13,2);break
 case 'plugin':path(2,4,5,4,5,2,6,1,8,1,9,2,9,4,12,4,12,7,14,7,15,8,15,9,14,10,12,10,12,14,8,14,8,12,7,11,6,11,5,12,5,14,2,14,2,10,4,10,4,8,2,8,2,4);break
 case 'clock':path(5,1,10,1,14,5,14,10,10,14,5,14,1,10,1,5,5,1);path(7,4,7,8,10,10);break
 case 'more':for(let i of [2,7,12])r(i,7,2,2,c);break
 case 'folder':case 'addfolder':path(1,5,1,3,6,3,8,5,14,5,14,13,1,13,1,5,12,5);if(n==='addfolder'){r(9,0,7,8,'');line(12,1,12,7);line(9,4,15,4)}break
 case 'down':case 'right':for(let i=0;i<5;i++){if(n==='down'){line(3+i,5+i,4+i,5+i);line(12-i,5+i,11-i,5+i)}else{line(5+i,3+i,5+i,4+i);line(5+i,12-i,5+i,11-i)}}break
 case 'leftbar':case 'rightbar':outline(1,2,14,13);line(n==='leftbar'?5:10,3,n==='leftbar'?5:10,12);break
 case 'tune':for(let [y,x] of [[5,10],[11,5]]){line(1,y,14,y);r(x-1,y-2,3,5,c);r(x,y-1,1,3,'')}break
 case 'arrow':line(7,3,7,13,2);line(2,8,7,3,2);line(12,8,7,3,2);break
 case 'shield':path(2,4,7,1,13,4,13,9,8,14,7,14,2,9,2,4);path(5,7,7,9,10,6);break
 case 'plan':case 'read':outline(2,1,13,14);line(5,5,10,5);line(5,8,10,8);line(5,11,8,11);break
 case 'term':outline(0,2,15,13);path(3,5,6,8,3,11);line(8,10,11,10);break
 case 'mode':for(let [x,y] of [[1,9],[10,9],[5,1]])outline(x,y,x+4,y+4);line(3,8,5,5);line(9,5,12,8);line(6,12,9,12);break
 case 'copy':outline(5,5,14,14);path(3,10,1,10,1,1,10,1,10,3);break
 case 'check':line(2,8,6,12,2);line(6,12,13,4,2);break
 case 'edit':path(1,14,2,10,11,1,14,4,5,13,1,14);line(9,3,12,6);break
 case 'refresh':path(2,7,3,5,6,2,10,2,14,6,14,2);line(10,6,14,6);path(13,9,12,11,9,14,5,14,1,10,1,14);line(1,10,5,10);break
 case 'user':outline(5,1,10,7);path(2,14,2,12,5,9,10,9,13,12,13,14,2,14);break
 case 'models':path(1,5,7,1,8,1,14,5,8,9,7,9,1,5);path(1,9,7,13,8,13,14,9);break
 case 'close':line(3,3,12,12);line(3,12,12,3);break
 case 'menu':for(let i of [4,8,12])line(2,i,13,i);break
 case 'paint':outline(1,2,12,7);path(13,4,14,4,14,9,7,9,7,14,8,14,8,10);break
 case 'gear':outline(2,2,13,13);outline(5,5,10,10);for(let i of [0,13]){r(i,6,3,4,c);r(6,i,4,3,c)}for(let i of [2,11])for(let j of [2,11])r(i,j,3,3,c);break
 case 'bell':path(1,12,3,10,3,5,6,2,9,2,12,5,12,10,14,12,1,12);r(6,13,4,2,c);break
 case 'undo':path(6,3,2,7,6,11);path(2,7,11,7,13,9,13,12);break
 case 'mic':outline(5,1,10,10);path(2,7,2,10,5,13,10,13,13,10,13,7);r(7,13,2,3,c);break
 }
 return `<i style="width:${size}px;height:${size}px">${svg()}</i>`
}

const states=['idle','thinking','reading','coding','searching','waiting','done','sleep','error']
const labels=['待机','思考','阅读','编程','搜索','等待授权','完成','休眠','异常']

function accessory(state,f){
 const {rect:r,svg}=grid(20,24)
 const main='#7384a6',light='#b8c4d9',paper='#ebeef5',ink='#262b38',amber='#c99b52',err='#cf5555'
 const t=f%3
 function box(x,y,w,h,c){r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)}
 if(state==='reading'){
  box(4,5,12,16,paper);r(12,6,3,3,light);r(14,6,1,1,ink)
  for(let j=0;j<4;j++)r(6,9+j*3,j===3?4:7,1,j===t?main:ink)
 }else if(state==='coding'){
  box(2,7,16,11,ink);r(4,9,12,7,'#141518')
  r(5,10,4,1,light);r(7,12,6,1,paper);r(7,14,2+2*t,1,main);r(5,14,1,1,amber)
  r(1,18,18,3,main);r(3,19,14,1,paper)
 }else if(state==='searching'){
  const y=4+t
  r(5,y,7,11,ink);r(3,y+2,11,7,ink)
  r(5,y+2,7,7,paper);r(6,y+3,3,2,'#ffffff')
  for(let n=0;n<6;n++)r(11+n,y+9+n,2,2,ink)
 }else if(state==='waiting'){
  box(5,5,10,15,paper);r(3,4,14,2,main);r(3,19,14,2,main)
  for(let j=0;j<3;j++){r(7+j,7+j,6-2*j,1,amber);r(7+j,17-j,6-2*j,1,amber)}
  r(9,11+t,2,2,amber)
 }else if(state==='thinking'){
  for(let j=0;j<3;j++)r(3+j*5,j===t?8:10,3,3,j===t?light:main)
 }else if(state==='sleep'){
  const dy=t===1?-1:0
  r(10,6+dy,5,1,light);r(13,7+dy,1,1,light);r(12,8+dy,1,1,light);r(11,9+dy,1,1,light);r(10,10+dy,5,1,light)
  r(5,13-dy,4,1,main);r(7,14-dy,1,1,main);r(6,15-dy,1,1,main);r(5,16-dy,4,1,main)
 }else if(state==='error'){
  const x=8+(t===1?1:0)
  r(x,4,3,8,err);r(x,14,3,3,err)
 }else if(state==='done'){
  r(9,4+t,2,8,amber);r(6,7+t,8,2,amber)
  r(15,12-t,1,5,light);r(13,14-t,5,1,light)
 }
 return svg('action')
}

const cacheFrames=new Map()
function frameSVG(state,f,cosmetic='none'){
 const k=state+':'+f+':'+cosmetic
 if(!cacheFrames.has(k))cacheFrames.set(k,whale(f,state,false,cosmetic)+accessory(state,f))
 return cacheFrames.get(k)
}

function miniScene(which){
 const {rect:r,svg}=grid(64,34)
 if(which==='dawn'){
  // Pure White Minimalist (#ffffff): champagne pixel sun, mist silver/slate stars (zero bright blue), pale shimmer
  r(49,5,4,4,'#dec89a');r(50,3,2,1,'#bfa46f');r(50,10,2,1,'#bfa46f');r(47,6,1,2,'#bfa46f');r(54,6,1,2,'#bfa46f')
  for(const [x,y,c] of [[10,7,'#a6aeb9'],[16,10,'#56606e'],[21,6,'#a6aeb9'],[30,8,'#14171c'],[29,8,'#c4aa78'],[31,8,'#c4aa78'],[30,7,'#c4aa78'],[30,9,'#c4aa78'],[40,12,'#56606e']])r(x,y,1,1,c)
  for(const [x,y,w] of [[8,28,7],[24,29,9],[45,27,10],[47,29,6],[49,31,3]])r(x,y,w,1,'#d4d8df')
 }else{
  // Pure OLED Black (#000000): white crescent moon, 3-tier starfield with sharp focal star & water reflection
  for(const [x,y] of [[50,5],[51,5],[49,6],[50,6],[48,7],[49,7],[48,8],[49,8],[48,9],[49,9],[49,10],[50,10],[50,11],[51,11]])r(x,y,1,1,'#f4f5f7')
  for(const [x,y,c] of [[8,6,'#9ea6b2'],[15,10,'#d8dee8'],[23,6,'#9ea6b2'],[32,9,'#ffffff'],[31,9,'#dfd0b4'],[33,9,'#dfd0b4'],[32,8,'#dfd0b4'],[32,10,'#dfd0b4'],[41,13,'#a8b0bc']])r(x,y,1,1,c)
  r(38,4,1,1,'#ffffff');r(39,3,1,1,'#b4bcc8');r(40,2,1,1,'#5c626e')
  for(const [x,y,w,c] of [[46,27,9,'#d2d6de'],[48,29,6,'#7c828e'],[49,31,3,'#3e424b'],[13,29,7,'#262830']])r(x,y,w,1,c)
 }
 return svg('mini-scene')
}
