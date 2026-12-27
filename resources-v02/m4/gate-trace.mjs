import {make} from '../m3/acting/scene.js'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const w=fs.mkdtempSync(join(tmpdir(),'RC shot '))
const s=make('gate'),frames=[]
for(let i=0;i<390;i++){
 const {shot}=s.draw(i/30)
 frames.push([i,shot,s.rig.latch.position.toArray(),0,false,0])
}
const file=join(w,'gate.json'),patch=join(w,'patch.json')
const data={id:'gate',fps:30,units:'m',columns:['frame','shot','propXYZ','intentionalTremor','footPlanted','footTravel'],frames}
const execute=(...args)=>JSON.parse(execFileSync('python',['-I','redscale-cutscene/scripts/inspect.py',file,...args]))
try{
 fs.writeFileSync(file,JSON.stringify(data))
 const clean=execute()
 assert(!clean.before.spikes.length)
 frames[311][2][0]+=.033
 fs.writeFileSync(file,JSON.stringify(data))
 const first=execute()
 assert.equal(first.before.spikes.length,1)
 const {frame,axis,value,shot}=first.before.spikes[0]
 assert.equal(frame,311);assert.equal(axis,0);assert.equal(value,0)
 fs.writeFileSync(patch,JSON.stringify([{frame,axis,value}]))
 const repaired=execute('--patch',patch,'--shot',shot)
 assert(!repaired.after.spikes.length)
 assert.equal(fs.readFileSync(file,'utf8'),JSON.stringify(data))
 fs.writeFileSync('evidence/gate-trace.json',JSON.stringify({clean,repaired},null,2))
 console.log('gate test OK')
}finally{for(const path of [file,patch])fs.rmSync(path,{force:true});fs.rmdirSync(w)}
