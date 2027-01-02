import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const argIdx=process.argv.indexOf('--out')
const outDir=argIdx>=0&&process.argv[argIdx+1]
 ?path.resolve(process.argv[argIdx+1])
 :path.join(os.tmpdir(),'dsh-pixel-tides-visual')
const profDir=path.join(os.tmpdir(),'dsh-pixel-tides-chrome-profile')
fs.mkdirSync(outDir,{recursive:true})

const read=p=>fs.readFileSync(path.join(project,p),'utf8')
const fontB64=fs.readFileSync(path.join(project,'src/ArkPixel12.woff2')).toString('base64')
const whaleSvg=read('whale.svg')
const paletteCss=new Function(read('src/palettes.js')+';return buildPaletteCss()')()
const css=read('src/theme.css')
 .replace('%%palettes%%',paletteCss)
 .replace('%%wait%%','')
 .replace('%%font%%',fontB64)
 .replaceAll('%%logo%%',encodeURIComponent(whaleSvg).replaceAll("'",'%27'))

const artSrc=read('src/art.js')
const conSrc=read('src/constellations88.js')
const inscSrc=read('src/inscriptions.js')
const astroSrc=read('src/astrology.js')
const spaceSrc=read('src/space.js')
const stateSrc=read('src/state.js')

const helpers=new Function(artSrc+'\n'+conSrc+'\n'+inscSrc+'\n'+astroSrc+'\n'+stateSrc+';return {icon,whale,miniScene,particleSVG,ACCESSORIES,ACCESSORY_LABELS,ACCESSORY_LABELS_EN,generateDailyReading,formatRaDec,summarizeSessions,voyageMilestone}')()
const reading=helpers.generateDailyReading(new Date('2027-01-01T12:00:00'),{enabled:true,month:9,day:8})
const now=new Date('2027-01-01T15:30:00')
const demoSessions={
 byId:Object.fromEntries(Array.from({length:42},(_,i)=>[
  's'+i,
  {id:'s'+i,updatedAt:now.getTime()-i*86400000*(i<5?1:2.3),cwd:i%3===0?'E:/DSH-Pixel':'E:/DSH'}
 ]))
}
const summary=helpers.summarizeSessions(demoSessions,'all',now)
const milestoneZh=helpers.voyageMilestone(summary.totalSessions,'zh')
const milestoneEn=helpers.voyageMilestone(summary.totalSessions,'en')
const ic=n=>helpers.icon(n,15).match(/<svg.*<\/svg>/)[0]

const hostBaseCss=`
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; overflow: hidden; }
.mP3x-q_frame { display: grid; grid-template-columns: 244px 1fr; height: 100%; padding-top: 32px; position: relative; background: var(--dsw-specific-sidebar-fill); }
.mP3x-q_frame::before { content: ""; position: absolute; inset: 0 0 auto; height: 32px; background: var(--dsw-specific-sidebar-fill); }
.mP3x-q_sidebarCol { grid-area: 1/1; overflow: hidden; height: 100%; }
.mP3x-q_centerCol { grid-area: 1/2; background: var(--dsw-alias-bg-base); border-radius: 16px 0 0 0; position: relative; display: flex; flex-direction: column; overflow: hidden; }
.wtg9ga_root { --dsh-sidebar-inline-padding: 8px; --dsh-sidebar-row-padding: 12px; --dsh-sidebar-label-gap: 8px; --dsh-sidebar-paint-inset: 3px; height: 100%; padding: 6px 8px; display: flex; flex-direction: column; font-size: 14px; color: var(--tide-ink); }
.wtg9ga_logoRow { height: 40px; display: flex; align-items: center; padding: 0 0 0 8px; flex: none; }
.wtg9ga_brand { display: inline-flex; align-items: center; background: 0 0; border: 0; padding: 0; color: inherit; }
.wtg9ga_brandIdentity { display: inline-flex; align-items: center; gap: 6px; height: 24px; }
.wtg9ga_brandMark { display: inline-flex; align-items: center; justify-content: center; }
.wtg9ga_brandName { display: inline-flex; align-items: center; gap: 7px; font-size: 17px; font-weight: 500; }
.wtg9ga_buildVersion { font-size: 9px; display: inline-flex; align-items: center; }
.wtg9ga_newSessionRow { margin: 6px 4px 6px; display: flex; }
.wtg9ga_newSession { flex: auto; height: 38px; display: flex; align-items: center; justify-content: center; gap: 6px; }
.wtg9ga_newSessionContent { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.wtg9ga_scrollRegion { flex: 1; display: flex; flex-direction: column; margin-top: 4px; }
.wtg9ga_panelList { display: flex; flex-direction: column; gap: 2px; margin-bottom: 8px; }
.wtg9ga_panelEntry { border-inline: 3px solid transparent; background-clip: padding-box; display: flex; position: relative; }
.wtg9ga_panelRow { flex: 1; display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 5px 9px; border: 0; background: 0 0; text-align: left; }
.wtg9ga_panelGlyph { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; }
.wtg9ga_regionArea { display: flex; flex-direction: column; flex: 1; }
.GAkraW_sectionHeader { height: 36px; padding-left: 12px; display: flex; align-items: center; justify-content: space-between; }
.GAkraW_headerActionList { display: flex; align-items: center; gap: 2px; }
.GAkraW_iconButton { background: 0 0; border: 0; display: inline-flex; align-items: center; justify-content: center; }
.wnFoaW_sessionRow { border-inline: 3px solid transparent; background-clip: padding-box; display: flex; align-items: center; gap: 8px; padding: 0 9px; }
.wtg9ga_footArea { margin-top: auto; padding: 6px 9px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--tide-sub); }
.conv-root { position: relative; flex: 1; display: flex; flex-direction: column; min-height: 0; }
.conv-scroll { flex: 1; display: flex; flex-direction: column; padding: 0 16px; min-height: 0; }
.conv-composerHero { position: relative; display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; }
.conv-headline-wrap { width: 100%; }
.conv-headline { display: flex; align-items: center; }
.conv-seat { width: min(770px, calc(100% - 32px)); margin: auto auto 0; position: relative; z-index: 3; }
.conv-card { position: relative; display: flex; flex-direction: column; }
.conv-card-scroll { position: relative; }
.conv-input { outline: none; }
.conv-row { display: flex; align-items: center; justify-content: space-between; }
.conv-tools, .conv-trailing { display: flex; align-items: center; }
.conv-add, .conv-primary { border: 0; display: inline-flex; align-items: center; justify-content: center; }
.conv-heroWorkspaceRow { display: flex; align-items: center; }
.conv-heroWorkspaceRow button, .conv-row button { background: transparent; border: 0; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
.conv-overlayAnchor { position: absolute; inset: 0 0 100% 0; pointer-events: none; }
`

function buildHeroHtml(theme,lang='zh'){
 const dark=theme==='midnight',en=lang==='en',cols=[]
 for(let c=0;c<26;c++)cols.push(summary.heat.slice(c*7,c*7+7))
 const monthOf=date=>Number(date.slice(5,7))
 const mEn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
 const fmtMonth=m=>en?(mEn[m-1]||String(m)):`${m}月`
 const months=cols.map((col,ci)=>{
  const sm=monthOf(col[0].date),em=monthOf(col[6].date)
  if(ci===0)return fmtMonth(sm)
  const pm=monthOf(cols[ci-1][6].date)
  if(sm!==pm)return fmtMonth(sm)
  if(em!==sm)return fmtMonth(em)
  return ''
 })
 const metrics=en
  ?[['Sessions',summary.sessions],['Active',summary.activeDays],['Streak',summary.streak+'d'],['Peak',summary.peakHour],['Today',summary.today],['Top',summary.topWorkspace]]
  :[['会话',summary.sessions],['活跃天',summary.activeDays],['连续',summary.streak+'天'],['高峰',summary.peakHour],['今日',summary.today],['常用',summary.topWorkspace]]
 const ms=en?milestoneEn:milestoneZh
 const con=reading.constellation
 const tierLabel=en?(reading.tier===3?'Natal':reading.tier===2?'Zodiac':'Sky'):(reading.tier===3?'本命':reading.tier===2?'黄道':'星野')
 return `<!doctype html><html data-windows-titlebar=""><head><meta charset="utf-8"><style>${hostBaseCss}${css}</style></head>
<body data-tides="${theme}" data-tides-lang="${lang}" data-tides-font="" data-tides-hero-bg="starwhale" data-tides-native-whale="" ${dark?'data-ds-dark-theme=""':''}>
<div class="mP3x-q_frame" data-content-phase="hero">
  <div class="mP3x-q_sidebarCol">
    <aside class="wtg9ga_root wtg9ga_windowsTitlebar">
      <div class="wtg9ga_logoRow"><button class="wtg9ga_brand"><span class="wtg9ga_brandIdentity"><span class="wtg9ga_brandMark"><svg></svg></span><span class="wtg9ga_brandName">deepseek <span class="wtg9ga_buildVersion">HARNESS</span></span></span></button></div>
      <div class="wtg9ga_newSessionRow"><button class="wtg9ga_newSession"><span class="wtg9ga_newSessionContent">${ic('plus')}<span class="wtg9ga_newSessionLabel">${en?'New Session':'新会话'}</span></span></button></div>
      <div class="wtg9ga_scrollRegion">
        <div class="wtg9ga_panelList">
          <div class="wtg9ga_panelEntry"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('plugin')}</span><span>${en?'Plugins':'插件'}</span></button></div>
          <div class="wtg9ga_panelEntry"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('clock')}</span><span>${en?'Automations':'自动化任务'}</span></button></div>
          <div class="wtg9ga_panelEntry wtg9ga_panelEntryActive"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('plan')}</span><span>${en?'Context':'上下文洞察'}</span></button></div>
          <div class="wtg9ga_moreAnchor"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('menu')}</span><span>${en?'More':'更多'}</span></button></div>
        </div>
        <div class="wtg9ga_regionArea">
          <div class="GAkraW_sectionHeader"><span class="GAkraW_sectionLabel">${en?'Sessions':'会话'}</span><div class="GAkraW_headerActionList"><button class="GAkraW_iconButton">${ic('search')}</button><button class="GAkraW_iconButton">${ic('tune')}</button><button class="GAkraW_iconButton">${ic('addfolder')}</button></div></div>
          <div class="wnFoaW_sessionRow wnFoaW_selected" data-row-key="session:1"><span>${en?'New Session':'新会话'}</span></div>
          <div class="wnFoaW_sessionRow" data-row-key="session:2"><span>DSH-Pixel v2.4</span></div>
        </div>
      </div>
      <div class="wtg9ga_footArea">${ic('gear')}<span>${en?'Settings':'设置'}</span></div>
    </aside>
  </div>
  <div class="mP3x-q_centerCol">
    <div class="conv-root" data-conversation-content="" data-phase="hero" data-content-phase="hero">
      <canvas id="sky" class="tide-space-canvas"></canvas>
      <div class="tide-hero-stack">
        <section class="tide-stats">
          <div class="tide-stats-head">
            <span class="tide-stats-title">${en?'Activity':'活动概览'}</span>
            <div class="tide-stats-seg">
              <button class="tide-stats-btn" aria-selected="true">${en?'All':'全部'}</button>
              <button class="tide-stats-btn" aria-selected="false">${en?'30d':'30天'}</button>
              <button class="tide-stats-btn" aria-selected="false">${en?'7d':'7天'}</button>
            </div>
          </div>
          <div class="tide-stats-grid">${metrics.map(([k,v])=>`<div class="tide-stat-tile"><span class="tide-metric-k">${k}</span><span class="tide-metric-v">${v}</span></div>`).join('')}</div>
          <div class="tide-heat-months">${months.map(ml=>`<span class="tide-heat-month">${ml}</span>`).join('')}</div>
          <div class="tide-heat">${cols.map(col=>`<div class="tide-heat-col">${col.map(c=>`<span class="tide-heat-cell" data-level="${c.level}" data-scope="in"></span>`).join('')}</div>`).join('')}</div>
          <div class="tide-stats-foot"><span class="tide-stats-tip">${en?'2027-01-01 · 1 session · last activity':'2027-01-01 · 1 次会话 · 按最后活动日'}</span><span class="tide-heat-legend"><span>${en?'Less':'少'}</span><i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i><span>${en?'More':'多'}</span></span></div>
          <div class="tide-stats-milestone">${ms.text}</div>
        </section>
        <section class="tide-inscription" data-lang="${lang}" data-tier="${reading.tier}">
          <div class="tide-insc-trigger">
            <div class="tide-insc-head">
              <span class="tide-insc-glyph">${reading.glyphSVG}</span>
              <span class="tide-insc-zh-name">${en?con.en:con.zh}</span>
              <span class="tide-insc-latin">${en?con.id.toUpperCase():con.en.toUpperCase()}</span>
              <span class="tide-insc-tier" data-tier="${reading.tier}">${tierLabel}</span>
            </div>
            ${!en?`<p class="tide-insc-zh">${reading.inscription.zh}</p>`:''}
            <p class="tide-insc-en">${reading.inscription.en}</p>
            <div class="tide-insc-meta"><span>${en?reading.reasonSummaryEn:reading.reasonSummary}</span><span class="tide-insc-coord">${helpers.formatRaDec(con)}</span><span class="tide-insc-toggle">${en?'5 Factors':'解读五因子'}</span></div>
          </div>
        </section>
        <div class="tide-tour" data-touring="false">
          <button class="tide-tour-btn">‹</button>
          <div class="tide-tour-now"><span class="tide-tour-k">${en?'Star Tour':'巡游星海'}</span></div>
          <button class="tide-tour-btn">›</button>
        </div>
      </div>
      <div class="conv-scroll" data-conversation-scroll="">
        <div class="conv-composerHero _composerHero">
          <div class="conv-headline-wrap"><div class="conv-headline _headline"><span class="tide-hero"><button class="tide-pet tide-brand-whale"><span class="tide-whale-host">${helpers.whale(0,'idle',false,'scarf')}</span></button></span><span>${en?'Into the Unknown':'探索未至之境'}</span><span class="_previewBadge">${en?'Preview':'预览版'}</span></div></div>
          <div class="conv-seat" data-composer-seat="">
            <div class="conv-card" data-composer-card="">
              <div class="conv-overlayAnchor" data-composer-overlay=""><button class="tide-pet tide-small" data-mood="idle"><span class="tide-whale-host">${helpers.whale(0,'idle',false,'scarf')}</span></button></div>
              <div class="conv-card-scroll _scroll">
                <div class="conv-input _input" contenteditable="true"><span class="_placeholder">${en?'Describe what you want to build...':'描述你想要构建的内容，/ 调用指令，@ 文件或对话'}</span></div>
                <span class="tide-caret" data-show="" style="--cx:46px;--cy:13px;height:18px;"></span>
              </div>
              <div class="conv-row _row">
                <div class="conv-tools _tools"><button class="conv-add _add">${ic('plus')}</button><button>${en?'Full Access ▾':'完全权限 ▾'}</button></div>
                <div class="conv-trailing _trailing">
                  <div class="_root"><button class="_trigger" aria-haspopup="menu"><span class="_triggerLabel">DeepSeek-V4.1-Flash</span><span class="_triggerEffort">${en?'High':'高'}</span></button></div>
                  <button class="conv-primary _primary">${ic('arrow')}</button>
                </div>
              </div>
            </div>
          </div>
          <div class="conv-heroWorkspaceRow _heroWorkspaceRow"><button>${ic('folder')} DSH-Pixel ▾</button><button>${en?'Creator ▾':'创造模式 ▾'}</button></div>
        </div>
      </div>
    </div>
  </div>
</div>
<script>
${conSrc}
${spaceSrc}
const c=document.getElementById('sky');const host=c.parentElement;const r=host.getBoundingClientRect();
c.width=r.width*2;c.height=r.height*2;const ctx=c.getContext('2d');ctx.setTransform(2,0,0,2,0,0);
const scene=createSkyScene(r.width,r.height,${JSON.stringify(theme)},{
 hero:true,lang:${JSON.stringify(lang)},binaryMist:true,starLabels:true,ocean:true,
 constellations:true,bodies:true,density:55,dailyConstellation:${JSON.stringify(con)},dailyTier:${reading.tier}
});
scene.draw(ctx,3.2,0.016,[],[],0,false,'idle');
</script></body></html>`
}

function buildChatHtml(theme,lang='zh'){
 const dark=theme==='midnight',en=lang==='en'
 return `<!doctype html><html data-windows-titlebar=""><head><meta charset="utf-8"><style>${hostBaseCss}${css}
.chat-feed{width:min(770px,calc(100% - 32px));margin:18px auto;display:flex;flex-direction:column;gap:14px;font-size:14px;line-height:1.6;}
.msg-user{align-self:flex-end;background:var(--dsw-specific-bubble);padding:9px 14px;border-radius:12px;max-width:74%;}
.msg-ai{align-self:flex-start;max-width:92%;}
.msg-ai pre{padding:10px 12px;margin:8px 0;background:var(--tide-panel);font-size:12.5px;overflow:hidden;}
.msg-ai details{padding:8px 12px;margin:8px 0;}
.msg-ai blockquote{margin:8px 0;}
</style></head>
<body data-tides="${theme}" data-tides-lang="${lang}" data-tides-font="" data-tides-hero-bg="starwhale" data-tides-native-whale="" data-tides-chat-sky="" data-tides-working="" ${dark?'data-ds-dark-theme=""':''}>
<div class="mP3x-q_frame" data-content-phase="active">
  <div class="mP3x-q_sidebarCol">
    <aside class="wtg9ga_root wtg9ga_windowsTitlebar">
      <div class="wtg9ga_logoRow"><button class="wtg9ga_brand"><span class="wtg9ga_brandIdentity"><span class="wtg9ga_brandMark"><svg></svg></span><span class="wtg9ga_brandName">deepseek <span class="wtg9ga_buildVersion">HARNESS</span></span></span></button></div>
      <div class="wtg9ga_newSessionRow"><button class="wtg9ga_newSession"><span class="wtg9ga_newSessionContent">${ic('plus')}<span class="wtg9ga_newSessionLabel">${en?'New Session':'新会话'}</span></span></button></div>
      <div class="wtg9ga_scrollRegion">
        <div class="wtg9ga_panelList">
          <div class="wtg9ga_panelEntry"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('plugin')}</span><span>${en?'Plugins':'插件'}</span></button></div>
          <div class="wtg9ga_panelEntry"><button class="wtg9ga_panelRow"><span class="wtg9ga_panelGlyph">${ic('clock')}</span><span>${en?'Automations':'自动化任务'}</span></button></div>
        </div>
        <div class="wtg9ga_regionArea">
          <div class="GAkraW_sectionHeader"><span class="GAkraW_sectionLabel">${en?'Sessions':'会话'}</span><div class="GAkraW_headerActionList"><button class="GAkraW_iconButton">${ic('search')}</button><button class="GAkraW_iconButton">${ic('tune')}</button><button class="GAkraW_iconButton">${ic('addfolder')}</button></div></div>
          <div class="wnFoaW_sessionRow wnFoaW_selected" data-row-key="session:1"><span>DSH-Pixel Audit</span></div>
          <div class="wnFoaW_sessionRow" data-row-key="session:2"><span>${en?'Starfield Tuning':'星场性能调优'}</span></div>
        </div>
      </div>
      <div class="wtg9ga_footArea">${ic('gear')}<span>${en?'Settings':'设置'}</span></div>
    </aside>
  </div>
  <div class="mP3x-q_centerCol">
    <div class="conv-root" data-conversation-content="" data-phase="active" data-content-phase="active">
      <canvas id="sky" class="tide-space-canvas tide-space-quiet"></canvas>
      <div class="conv-scroll" data-conversation-scroll="">
        <div class="chat-feed">
          <div class="msg-user">${en?'Check active chat readability & whale mood badge spacing.':'检查对话页阅读清晰度、代码块与小鲸鱼状态徽章间距。'}</div>
          <div class="msg-ai">
            <p>${en?'Inline code like <code>generateDailyReading()</code> and restrained details blocks stay legible above the quiet starfield.':'行内代码 <code>generateDailyReading()</code> 与折叠思考块在对话页星海之上保持高对比可读。'}</p>
            <details open><summary>${en?'Thought process · 1.2s':'思考过程 · 1.2s'}</summary><p style="margin:6px 0 0;color:var(--tide-sub)">${en?'Verified token contrast, scroll fade mask, and active whale clearance.':'已核对文字对比度、顶部渐隐遮罩与鲸鱼游动留白。'}</p></details>
            <blockquote>${en?'Visual identity stays untouched while frame cost drops.':'保持视觉观感不变，同时降低每帧开销。'}</blockquote>
            <pre><code>const cached = readingCache.get(cacheKey);
if (cached) return cached;</code></pre>
          </div>
        </div>
        <div class="conv-seat" data-composer-seat="" style="padding-bottom:10px;">
          <div class="conv-card" data-composer-card="">
            <div class="conv-overlayAnchor" data-composer-overlay=""><button class="tide-pet tide-small" data-mood="thinking"><span class="tide-whale-host">${helpers.whale(0,'thinking',false,'scarf')}</span><span class="tide-mood-tag">${en?'Thinking':'思考中'}</span></button></div>
            <div class="conv-card-scroll _scroll">
              <div class="conv-input _input" contenteditable="true"><span class="_placeholder">${en?'Follow up...':'继续对话...'}</span></div>
            </div>
            <div class="conv-row _row">
              <div class="conv-tools _tools"><button class="conv-add _add">${ic('plus')}</button><button>${en?'Full Access ▾':'完全权限 ▾'}</button></div>
              <div class="conv-trailing _trailing">
                <div class="_root"><button class="_trigger" aria-haspopup="menu"><span class="_triggerLabel">DeepSeek-V4.1-Flash</span><span class="_triggerEffort">${en?'High':'高'}</span></button></div>
                <button class="conv-primary _primary">${ic('arrow')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<script>
${conSrc}
${spaceSrc}
const c=document.getElementById('sky');const host=c.parentElement;const r=host.getBoundingClientRect();
c.width=r.width*2;c.height=r.height*2;const ctx=c.getContext('2d');ctx.setTransform(2,0,0,2,0,0);
const scene=createSkyScene(r.width,r.height,${JSON.stringify(theme)},{
 hero:false,richChat:true,lang:${JSON.stringify(lang)},binaryMist:true,starLabels:true,ocean:true,
 constellations:true,bodies:true,density:55,chatLevel:72,dailyConstellation:${JSON.stringify(reading.constellation)},dailyTier:${reading.tier}
});
scene.draw(ctx,4.4,0.016,[],[],0,false,'thinking');
</script></body></html>`
}

function buildWidgetsHtml(theme,lang='zh'){
 const dark=theme==='midnight',en=lang==='en'
 const themeNames=en?{midnight:'Nocturne Tide',dawn:'Alabaster Dawn'}:{midnight:'玄夜星潮',dawn:'素昼晴汐'}
 const hatLabels=en?helpers.ACCESSORY_LABELS_EN:helpers.ACCESSORY_LABELS
 // Mirror real DSH 0.4 ModelSelect._menu (min-width: 240px) + nested data-slot/data-slot-item + native agent-team button
 const dshMenuCss=`
  ._9r0rkG_menu{box-sizing:border-box;width:fit-content;min-width:min(240px,100vw - 24px);max-width:min(420px,100vw - 24px);padding:4px;display:flex;flex-direction:column;position:relative;overflow:hidden}
  ._4xPJAW_material{position:absolute;inset:0;z-index:-1;backdrop-filter:blur(24px);pointer-events:none}
  ._9r0rkG_cell{height:34px;padding:0 8px;display:flex;align-items:center}
 `
 return `<!doctype html><html><head><meta charset="utf-8"><style>
html{margin:0;padding:0;min-height:100%;}
body{margin:0;padding:24px;background:var(--tide-bg);display:grid;grid-template-columns:228px minmax(0,1fr);gap:24px;align-items:start;box-sizing:border-box;min-height:100vh;}
${dshMenuCss}
${css}
.demo-wrap{border:1px solid var(--tide-line);border-radius:12px;padding:18px 20px;background:var(--tide-panel);}
</style></head>
<body data-tides="${theme}" data-tides-lang="${lang}" data-tides-font="" ${dark?'data-ds-dark-theme=""':''}>
  <div style="display:flex;flex-direction:column;gap:14px;">
    <div data-model-menu="" class="_9r0rkG_menu">
      <div class="_4xPJAW_material"></div>
      <button role="menuitem" class="_9r0rkG_cell">模型</button>
      <div data-slot="conversation.input.model.options" style="display:contents">
        <div data-slot-item="" style="display:contents">
          <div class="tide-model-panel">
            <div class="tide-model-head">
              <div class="tide-model-side tide-model-side-left">
                <button class="tide-team-bolt" data-team-on="true" title="${en?'Agent Team · On':'智能体团队协作 · 已开启'}"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" stroke="currentColor" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.3 1.4L3.5 9.1h4.2L6.4 14.6l6.1-7.8H8.3L9.3 1.4Z"/></svg></button>
              </div>
              <div class="tide-model-center">
                <span class="tide-level-current">${en?'High':'高'}</span>
                <button class="tide-model-name"><span>DeepSeek-V4.1-Flash</span></button>
              </div>
              <div class="tide-model-side tide-model-side-right">
                <button class="tide-effort-reset" data-dirty="false"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.2A5.2 5.2 0 1 1 3.8 10.6"/><path d="M2.8 3.6v2.9h2.9"/></svg></button>
              </div>
            </div>
            <div class="tide-model-track" style="--pos:0.5">
              <div class="tide-model-rail">
                <div class="tide-model-stops"><span class="tide-model-stop"></span><span class="tide-model-stop" data-default="" data-current=""></span><span class="tide-model-stop"></span></div>
                <div class="tide-model-fill"><span class="tide-model-stars tide-model-stars-a"></span><span class="tide-model-stars tide-model-stars-b"></span></div>
              </div>
              <div class="tide-model-knob-carrier"><div class="tide-model-knob"></div></div>
            </div>
          </div>
        </div>
        <div data-slot-item="" style="display:contents">
          <button type="button" role="menuitem" data-model-menu-pane="agent-team">智能体团队协作 关闭</button>
        </div>
      </div>
    </div>
    <div data-model-menu="" class="_9r0rkG_menu">
      <div class="_4xPJAW_material"></div>
      <div data-slot="conversation.input.model.options" style="display:contents">
        <div data-slot-item="" style="display:contents">
          <div class="tide-model-panel" data-peak="">
            <div class="tide-model-head">
              <div class="tide-model-side tide-model-side-left">
                <button class="tide-team-bolt" data-team-on="false" title="${en?'Agent Team · Off':'智能体团队协作 · 已关闭'}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.3 1.4L3.5 9.1h4.2L6.4 14.6l6.1-7.8H8.3L9.3 1.4Z"/></svg></button>
              </div>
              <div class="tide-model-center">
                <span class="tide-level-current">${en?'XHigh':'极高'}</span>
                <button class="tide-model-name"><span>DeepSeek-V4.1-Flash</span></button>
              </div>
              <div class="tide-model-side tide-model-side-right">
                <button class="tide-effort-reset" data-dirty="true"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.2A5.2 5.2 0 1 1 3.8 10.6"/><path d="M2.8 3.6v2.9h2.9"/></svg></button>
              </div>
            </div>
            <div class="tide-model-track" data-peak="" style="--pos:1">
              <div class="tide-model-rail">
                <div class="tide-model-stops"><span class="tide-model-stop"></span><span class="tide-model-stop" data-default=""></span><span class="tide-model-stop" data-current=""></span></div>
                <div class="tide-model-fill"><span class="tide-model-stars tide-model-stars-a"></span><span class="tide-model-stars tide-model-stars-b"></span></div>
              </div>
              <div class="tide-model-knob-carrier"><div class="tide-model-knob"></div></div>
            </div>
          </div>
        </div>
        <div data-slot-item="" style="display:contents">
          <button type="button" role="menuitem" data-model-menu-pane="agent-team">智能体团队协作 开启</button>
        </div>
      </div>
    </div>
    <div data-model-menu="" class="_9r0rkG_menu">
      <div class="_4xPJAW_material"></div>
      <div class="tide-model-panel" data-picking="">
        <div class="tide-model-head tide-model-head-picking"><button class="tide-model-name"><span>DeepSeek-V4.1-Flash</span></button></div>
        <div class="tide-model-picker">
          <div class="tide-picker-search"><input placeholder="${en?'Search models':'搜索模型'}" /></div>
          <div class="tide-picker-list">
            <div class="tide-picker-group">
              <div class="tide-picker-head">${en?'DeepSeek Account':'DeepSeek 账号'}</div>
              <div class="tide-picker-row"><button class="tide-picker-opt" data-selected=""><span class="tide-picker-label">DeepSeek-V4.1-Flash</span><span class="tide-picker-check">✓</span></button></div>
              <div class="tide-picker-row"><button class="tide-picker-opt"><span class="tide-picker-label">DeepSeek-V3.2</span><span class="tide-picker-hint">2</span></button></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="demo-wrap tide-config">
    <div class="tide-config-head">
      <h2>${en?'Pixel Tides':'像素皮肤'}</h2>
      <div class="tide-head-actions">
        <div class="tide-lang-seg"><button class="tide-lang-btn" aria-pressed="${!en}">中文</button><button class="tide-lang-btn" aria-pressed="${en}">EN</button></div>
        <button class="tide-reset-btn">${en?'Reset defaults':'恢复默认设置'}</button>
      </div>
    </div>
    <div class="tide-duo">
      <button class="tide-tile midnight" aria-pressed="${dark}"><span class="tide-mini">${helpers.miniScene('midnight')+helpers.whale(0,'idle',true,'scarf')}</span><span><span>${themeNames.midnight}</span>${dark?'<span class="tide-tile-check">✓</span>':''}</span></button>
      <button class="tide-tile dawn" aria-pressed="${!dark}"><span class="tide-mini">${helpers.miniScene('dawn')+helpers.whale(0,'idle',true,'scarf')}</span><span><span>${themeNames.dawn}</span>${!dark?'<span class="tide-tile-check">✓</span>':''}</span></button>
    </div>
    <h3>${en?'Pixel Whale':'像素鲸鱼'}<small>${en?'Click for 8 interactive pixel tricks':'点击可触发 8 种像素互动动作'}</small></h3>
    <div class="tide-hats">${helpers.ACCESSORIES.map(hat=>`<button class="tide-hat-btn" aria-pressed="${hat==='scarf'}"><span class="tide-hat-preview">${helpers.whale(0,'idle',true,hat)}</span><span>${hatLabels[hat]}</span></button>`).join('')}</div>
    <div class="tide-row">${en?'Animated whale':'动态鲸鱼'}<button role="switch" aria-checked="true"></button></div>
    <div class="tide-row">${en?'Free swim along composer':'输入框自由游动'}<button role="switch" aria-checked="true"></button></div>
  </div>
</body></html>`
}

const chrome=[
 'C:/Program Files/Google/Chrome/Application/chrome.exe',
 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 '/usr/bin/google-chrome',
 '/usr/bin/chromium'
].find(p=>fs.existsSync(p))

if(!chrome){
 console.error('No headless Chrome/Edge binary found.')
 process.exit(1)
}

const jobs=[
 ['hero-midnight-zh',buildHeroHtml('midnight','zh'),'1200,760'],
 ['hero-dawn-en',buildHeroHtml('dawn','en'),'1200,760'],
 ['chat-midnight-zh',buildChatHtml('midnight','zh'),'1200,760'],
 ['widgets-midnight-zh',buildWidgetsHtml('midnight','zh'),'980,620'],
 ['widgets-dawn-en',buildWidgetsHtml('dawn','en'),'980,620']
]
for(const [name,html,size] of jobs){
 const hp=path.join(outDir,name+'.html')
 const pp=path.join(outDir,name+'.png')
 fs.writeFileSync(hp,html)
 execFileSync(chrome,[
  '--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--virtual-time-budget=400',
  `--window-size=${size}`,'--force-device-scale-factor=2',
  `--user-data-dir=${profDir}`,`--screenshot=${pp}`,
  'file:///'+hp.replaceAll('\\','/')
 ],{stdio:'ignore'})
 console.log('Visual snapshot:',pp)
}
