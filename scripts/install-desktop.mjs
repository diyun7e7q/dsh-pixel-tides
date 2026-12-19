import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import os from 'node:os'
import assert from 'node:assert/strict'

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const home=fs.realpathSync(process.env.DSH_HOME||path.join(os.homedir(),'.dsh'))
const profile=path.join(home,'profiles','desktop')
const json=path.join(profile,'package.json')
const lock=path.join(profile,'pnpm-lock.yaml')
const name='dsh-pixel-tides'
const dest=path.join(profile,'node_modules',name)
const read=file=>fs.readFileSync(file,'utf8')
const meta=JSON.parse(read(path.join(project,'package.json')))
assert.equal(meta.name,name)

const original=read(json),oldLock=read(lock),manifest=JSON.parse(original)
assert.equal(manifest.name,'dsh-profile-desktop')
assert.ok(manifest.dsh.profile.bundles.includes('@deepseek-ai/dsh-desktop-host'))
assert.ok(oldLock.includes("lockfileVersion: '9.0'"))

const spec='link:'+project.replaceAll('\\','/')
const rel='link:'+path.relative(profile,project).replaceAll('\\','/')
const newline=oldLock.includes('\r\n')?'\r\n':'\n'
const entry=['      '+name+':','        specifier: '+spec,'        version: '+rel,''].join(newline)
const installed=Object.hasOwn(manifest.dependencies,name)
const remove=process.argv.includes('--unlink')

if(installed){
 assert.equal(manifest.dependencies[name],spec)
 assert.equal(fs.realpathSync(dest),fs.realpathSync(project))
 assert.ok(manifest.dsh.profile.bundles.includes(name))
 assert.ok(oldLock.includes(entry))
 if(!remove){console.log('Linked:',dest,'->',project);process.exit(0)}
}else{
 assert.ok(!remove)
 assert.ok(!fs.existsSync(dest))
 assert.ok(!manifest.dsh.profile.bundles.includes(name)&&!oldLock.includes(name))
}

let nextLock
if(remove){
 delete manifest.dependencies[name]
 manifest.dsh.profile.bundles=manifest.dsh.profile.bundles.filter(id=>id!==name)
 nextLock=oldLock.replace(entry,'')
}else{
 for(const f of ['index.js','client.js','whale.svg','cordis.patch.yml'])assert.ok(fs.statSync(path.join(project,f)).size>0)
 manifest.dependencies[name]=spec
 manifest.dsh.profile.bundles.push(name)
 const slot='  .:'+newline+'    dependencies:'+newline
 assert.equal(oldLock.split(slot).length,2)
 nextLock=oldLock.replace(slot,slot+entry)
}

const destBackup=path.join(path.dirname(home),'backups','pixel-tides-'+new Date().toISOString().replace(/[:.]/g,'-'))
const next=JSON.stringify(manifest,null,2)+'\n'
function atomic(filename,txt){
 const tmp=filename+'.pixel-tides-'+process.pid
 fs.writeFileSync(tmp,txt,{flag:'wx'})
 fs.renameSync(tmp,filename)
}

if(process.argv.includes('--check')){
 console.log('Checked:',json,rel)
 process.exit(0)
}

fs.mkdirSync(destBackup,{recursive:true})
for(const f of [json,lock])fs.copyFileSync(f,path.join(destBackup,path.basename(f)),fs.constants.COPYFILE_EXCL)
console.log('Backup:',destBackup)
assert.equal(read(json),original);assert.equal(read(lock),oldLock)

function detach(){
 assert.ok(fs.lstatSync(dest).isSymbolicLink())
 assert.equal(fs.realpathSync(dest),fs.realpathSync(project))
 fs.unlinkSync(dest)
}

let linked=false
try{
 if(!remove){fs.symlinkSync(project,dest,process.platform==='win32'?'junction':'dir');linked=true}
 atomic(lock,nextLock)
 atomic(json,next)
 assert.equal(read(json),next)
 assert.equal(read(lock),nextLock)
 if(remove)detach()
 else assert.equal(fs.realpathSync(dest),fs.realpathSync(project))
 console.log(remove?'Unlinked':'Installed',name,meta.version,dest)
}catch(error){
 if(read(json)===next)atomic(json,original)
 if(read(lock)===nextLock)atomic(lock,oldLock)
 if(linked)detach()
 throw error
}
