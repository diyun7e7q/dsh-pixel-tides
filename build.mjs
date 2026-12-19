import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=n=>fs.readFileSync(n,'utf8')
const font=fs.readFileSync('src/ArkPixel12.woff2').toString('base64')
const lunarRaw=read('src/vendor/lunar.js')
const lunarWrapped=`const LunarLib=(function(){const module={exports:{}};const exports=module.exports;const define=undefined;\n${lunarRaw}\nreturn module.exports;})();`
const waitIcon=new Function(read('src/art.js')+';return accessory("waiting",0)')()
const waiting='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 24"><g transform="translate(0 0)">'+waitIcon+'</g><g transform="translate(20 0)">'+read('whale.svg')+'</g></svg>'
const css=read('src/theme.css')
 .replace('%%wait%%',encodeURIComponent(waiting))
 .replace('%%font%%',font)
 .replaceAll('%%logo%%',encodeURIComponent(read('whale.svg')).replaceAll("'",'%27'))
const code=`window.__ModuleLoader__.load({id:"dsh-pixel-tides",factory:require=>{
"use strict";
const React=require("react");
const CSS_TEXT=${JSON.stringify(css)};
${lunarWrapped}
${['art','constellations88','fortune','space','state','client'].map(f=>read('src/'+f+'.js')).join('\n')}
return {inject:['slots','theme','uiSession','uiSession.sessionStatus'],apply};
}});`
new Function('window',code)
fs.writeFileSync('client.js',code)
if(process.argv.includes('--stage')){
 const profile='../work/sandbox/profiles/pixeltest'
 const p=JSON.parse(read(profile+'/package.json'))
 const meta=JSON.parse(read('package.json'))
 const dir=profile+'/node_modules/'+meta.name
 fs.mkdirSync(dir,{recursive:true})
 for(let f of ['package.json',...meta.files])if(fs.existsSync(f))fs.copyFileSync(f,dir+'/'+f)
 p.dependencies[meta.name]='file:'+process.cwd().replaceAll('\\','/')
 if(!p.dsh.profile.bundles.includes(meta.name))p.dsh.profile.bundles.push(meta.name)
 fs.writeFileSync(profile+'/package.json',JSON.stringify(p,null,2))
}
