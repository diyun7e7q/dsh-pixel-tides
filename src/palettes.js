// Single source of truth for Nocturne Tide (Pure Black OLED) and Alabaster Dawn (Pure White Minimalist).
// Consumed both at build time (injected into theme.css) and at runtime (themeDefinition in client.js).
const THEME_PALETTES={
 midnight:{
  colorScheme:'dark',
  bubble:'#141519',
  cardShadow:'0 4px 16px rgba(0,0,0,.58)',
  menuShadow:'0 22px 56px rgba(0,0,0,.64),0 4px 14px rgba(0,0,0,.44),inset 0 1px 0 rgba(255,255,255,.05)',
  inscWeight:'300',
  vars:{
   bg:'#000000',side:'#08090d',panel:'#101114',tile:'#16181c',box:'#0c0d0f',sel:'#1c1e24',
   line:'#22242a',focus:'#5a6070',ink:'#f2f3f5',sub:'#a3a8b3',dim:'#686e7a',
   accent:'#f2f3f5','accent-fg':'#08080a',link:'#d8dde6',
   'insc-title':'#f2f3f5','insc-latin':'#aeb4c0','insc-zh':'#e2e5eb','insc-en':'#858b98','insc-meta':'#686e7a','insc-tier3':'#dfd0b4',
   'whale-blue':'#5c7bff','whale-light':'#e6ebff',
   'heat-0':'#16171a','heat-1':'#2b2e35','heat-2':'#555b66','heat-3':'#959ca8','heat-4':'#f0f2f5'
  }
 },
 dawn:{
  colorScheme:'light',
  bubble:'#f4f5f7',
  cardShadow:'0 2px 10px rgba(15,18,24,.04)',
  menuShadow:'0 20px 52px rgba(15,18,24,.15),0 4px 14px rgba(15,18,24,.07),inset 0 1px 0 rgba(255,255,255,.72)',
  inscWeight:'400',
  vars:{
   bg:'#ffffff',side:'#f7f8fa',panel:'#f3f4f6',tile:'#ffffff',box:'#ffffff',sel:'#eceef2',
   line:'#e4e6eb',focus:'#525a66',ink:'#15181e',sub:'#505763',dim:'#7a828f',
   accent:'#181c22','accent-fg':'#ffffff',link:'#2e343e',
   'insc-title':'#15181e','insc-latin':'#505763','insc-zh':'#232830','insc-en':'#69717e','insc-meta':'#7a828f','insc-tier3':'#3d5075',
   'whale-blue':'#4d6bfe','whale-light':'#dfe6ff',
   'heat-0':'#f0f1f4','heat-1':'#d4d8df','heat-2':'#9ea5b1','heat-3':'#5b6270','heat-4':'#181c22'
  }
 }
}

function buildThemeTokens(which){
 const key=which==='dawn'?'dawn':'midnight'
 const spec=THEME_PALETTES[key]
 const palette=spec.vars
 const tokens={}
 for(const [k,v] of Object.entries(palette))tokens['--tide-'+k]=v
 const alias=(value,keys)=>keys.split(' ').forEach(name=>{tokens['--dsw-alias-'+name]=value})
 alias(palette.bg,'bg-base bg-layer-1 bg-layer-2')
 alias(palette.box,'bg-layer-3')
 alias(palette.panel,'bg-module-platform bg-overlay interactive-bg-hover-solid')
 alias(palette.line,'border-l1 border-l2 border-l2-darkmode-thin border-l3 border-l4 settings-card-stroke')
 alias(palette.ink,'label-primary label-primary-bluish label-primary-dimmed brand-text')
 alias(palette.sub,'label-secondary label-tertiary')
 alias(palette.dim,'label-caption label-dimmed')
 alias(palette.link,'state-business-primary')
 alias(palette.sel,'state-business-tertiary interactive-bg-active')
 for(const [k,v] of Object.entries({
  'input-major':palette.box,
  'sidebar-fill':palette.side,
  'sidebar-nav-item-active':palette.sel,
  'sidebar-nav-item-active-accent':palette.sel,
  bubble:spec.bubble,
  'bubble-highlight':palette.sel
 }))tokens['--dsw-specific-'+k]=v
 return {key,dark:spec.colorScheme==='dark',colorScheme:spec.colorScheme,spec,palette,tokens}
}

function buildPaletteCss(){
 return ['midnight','dawn'].map(which=>{
  const {key,spec,tokens}=buildThemeTokens(which)
  const lines=Object.entries(tokens).map(([k,v])=>` ${k}:${v};`)
  lines.push(` --tide-card-shadow:${spec.cardShadow};`)
  lines.push(` --tide-menu-shadow:${spec.menuShadow};`)
  lines.push(` --tide-insc-weight:${spec.inscWeight};`)
  return `body[data-tides=${key}],\nbody[data-tides=${key}][data-ds-dark-theme]{\n${lines.join('\n')}\n}`
 }).join('\n')
}
