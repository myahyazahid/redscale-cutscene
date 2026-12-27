import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const base=fs.mkdtempSync(join(tmpdir(),'RS upgrade '))
const sha=b=>createHash('sha256').update(b).digest('hex')
const log=[]
try{
 for(const [name,file] of [['parent','../m3/integration/core.js'],['candidate','runtime/core.js']]){
  fs.copyFileSync(file,join(base,name+'.mjs'))
 }
 for(const revision of ['parent','candidate','parent','candidate']){
  const file=join(base,revision+'.mjs')
  const {mount,version}=await import(pathToFileURL(file).href+'?pass='+log.length)
  let unlocked=true,returns=0,commits=0,releases=0,fail=false,late,now=0
  const poses=[]
  const clip=()=>({duration:2,rate:30,buffers:{},audio:[],prime(){},draw:t=>poses.push(t),dispose(){releases++}})
  const api=mount({now:()=>now,capture:()=>{unlocked=false;return 'token'},restore:(key,commit)=>{assert.equal(key,'token');returns++;unlocked=true;if(commit)commits++},hidden:()=>false,canHear:()=>false,unlock(){},prepare:async({id})=>id==='late'?new Promise(resolve=>{late=resolve}):clip()})
  const stale=api.play({id:'late'})
  api.cancel()
  await api.play({id:'new'})
  late(clip());assert.equal(await stale,false)
  assert(!unlocked)
  for(let i=1;i<=120;i++){now=i/60;api.tick(now)}
  assert(unlocked&&commits===1&&returns===2&&releases===2)
  assert.equal(poses.length,60)
  await api.play({id:'new',archive:true});api.skip();api.skip()
  assert(unlocked&&commits===1&&returns===3&&releases===3)
  log.push({revision,version,sha:sha(fs.readFileSync(file)),commits,returns,releases,poseHash:sha(JSON.stringify(poses))})
 }
 assert.equal(new Set(log.map(x=>x.poseHash)).size,1)
 fs.writeFileSync('evidence/upgrade.json',JSON.stringify(log,null,2))
}finally{
 for(const f of ['parent','candidate'])fs.rmSync(join(base,f+'.mjs'),{force:true})
 fs.rmdirSync(base)
}
