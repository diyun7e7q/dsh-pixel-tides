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
assert.equal(meta.name,name,'package.json name must match dsh-pixel-tides')

const args=new Set(process.argv.slice(2))
const remove=args.has('--unlink')
const reinstall=args.has('--reinstall')
const checkOnly=args.has('--check')

function atomic(filename,txt){
 const tmp=filename+'.pixel-tides-'+process.pid+'-'+Date.now()
 fs.writeFileSync(tmp,txt,{flag:'wx'})
 fs.renameSync(tmp,filename)
}

function detach(){
 if(!fs.existsSync(dest))return
 const stat=fs.lstatSync(dest)
 assert.ok(stat.isSymbolicLink(),`Expected symlink/junction at ${dest}, refusing to remove non-link directory`)
 assert.equal(fs.realpathSync(dest),fs.realpathSync(project),`Symlink target mismatch at ${dest}`)
 fs.unlinkSync(dest)
}

function runAction(mode){
 const original=read(json),oldLock=read(lock),manifest=JSON.parse(original)
 assert.equal(manifest.name,'dsh-profile-desktop',`Unexpected desktop profile manifest at ${json}`)
 assert.ok(Array.isArray(manifest.dsh?.profile?.bundles)&&manifest.dsh.profile.bundles.includes('@deepseek-ai/dsh-desktop-host'),'Desktop host bundle missing')
 assert.ok(/lockfileVersion:\s*['"]?9\.0['"]?/.test(oldLock),`Unsupported pnpm-lock.yaml version at ${lock}`)

 const spec='link:'+project.replaceAll('\\','/')
 const rel='link:'+path.relative(profile,project).replaceAll('\\','/')
 const newline=oldLock.includes('\r\n')?'\r\n':'\n'
 const entry=['      '+name+':','        specifier: '+spec,'        version: '+rel,''].join(newline)
 const installed=Object.hasOwn(manifest.dependencies||{},name)

 if(installed){
  assert.equal(manifest.dependencies[name],spec,`Dependency specifier mismatch for ${name}`)
  assert.equal(fs.realpathSync(dest),fs.realpathSync(project),`Link target mismatch at ${dest}`)
  assert.ok(manifest.dsh.profile.bundles.includes(name),`${name} missing from dsh.profile.bundles`)
  assert.ok(oldLock.includes(entry),`${name} entry missing from pnpm-lock.yaml`)
  if(mode==='link'||mode==='check'){
   console.log('Linked:',dest,'->',project)
   return
  }
 }else{
  assert.ok(!fs.existsSync(dest),`Orphaned link/directory exists at ${dest}`)
  assert.ok(!manifest.dsh.profile.bundles.includes(name),`Orphaned bundle entry ${name} in package.json`)
  assert.ok(!oldLock.includes('      '+name+':'),`Orphaned lockfile entry ${name} in pnpm-lock.yaml`)
  if(mode==='unlink'){
   console.log('Already unlinked:',dest)
   return
  }
  if(mode==='check'){
   console.log('Checked (not installed):',json,rel)
   return
  }
 }

 let nextLock
 if(mode==='unlink'){
  delete manifest.dependencies[name]
  manifest.dsh.profile.bundles=manifest.dsh.profile.bundles.filter(id=>id!==name)
  nextLock=oldLock.replace(entry,'')
 }else{
  for(const f of ['index.js','client.js','whale.svg','cordis.patch.yml']){
   assert.ok(fs.statSync(path.join(project,f)).size>0,`Missing or empty runtime artifact: ${f}`)
  }
  manifest.dependencies=manifest.dependencies||{}
  manifest.dependencies[name]=spec
  if(!manifest.dsh.profile.bundles.includes(name))manifest.dsh.profile.bundles.push(name)
  const slot='  .:'+newline+'    dependencies:'+newline
  assert.equal(oldLock.split(slot).length,2,`Could not locate root importer dependencies block in ${lock}`)
  nextLock=oldLock.replace(slot,slot+entry)
 }

 const destBackup=path.join(path.dirname(home),'backups','pixel-tides-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+mode)
 const next=JSON.stringify(manifest,null,2)+'\n'

 fs.mkdirSync(destBackup,{recursive:true})
 for(const f of [json,lock])fs.copyFileSync(f,path.join(destBackup,path.basename(f)),fs.constants.COPYFILE_EXCL)
 console.log('Backup:',destBackup)
 assert.equal(read(json),original);assert.equal(read(lock),oldLock)

 let linked=false
 try{
  if(mode==='link'){fs.symlinkSync(project,dest,process.platform==='win32'?'junction':'dir');linked=true}
  atomic(lock,nextLock)
  atomic(json,next)
  assert.equal(read(json),next)
  assert.equal(read(lock),nextLock)
  if(mode==='unlink')detach()
  else assert.equal(fs.realpathSync(dest),fs.realpathSync(project))
  console.log(mode==='unlink'?'Unlinked':'Installed',name,meta.version,dest)
 }catch(error){
  if(read(json)===next)atomic(json,original)
  if(read(lock)===nextLock)atomic(lock,oldLock)
  if(linked)detach()
  throw error
 }
}

if(checkOnly){
 runAction('check')
}else if(reinstall){
 runAction('unlink')
 runAction('link')
}else if(remove){
 runAction('unlink')
}else{
 runAction('link')
}
