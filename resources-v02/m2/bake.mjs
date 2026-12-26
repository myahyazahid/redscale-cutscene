import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {preview,names,schedule} from './revision.js'
import * as T from 'three'
import assert from 'node:assert/strict'
const sha=v=>createHash('sha256').update(v).digest('hex')
const save=(p,data)=>fs.writeFileSync(p,JSON.stringify(data))
const report=[]
for(const host of ['a','b']){
 const old=JSON.parse(fs.readFileSync('../m0/'+host+'/manifest.json'))
 for(const spec of Object.values(old.scenes)){
 const {renderAt,root,boots}=preview(spec),id=spec.id
 const bank={host,id,rate:30,seconds:spec.duration,entry:spec.entry,exit:spec.exit,parent:old.hash,takes:{}}
 for(const version of names){
 const frames=[],cuts=[]
 let drift=0,float=0,maxJump=0,prev,prevRoot,stanceSamples=0,peakSwing=0
 const floor=id==='bridge'?.016:-.01
 for(let f=0;f<=spec.duration*30;f++){
 const s=renderAt(f,version);root.updateMatrixWorld(true)
 const soles=boots.map(boot=>boot.localToWorld(new T.Vector3(0,-.5,0)))
 assert(s.pose.flat().every(Number.isFinite))
 if(prevRoot)maxJump=Math.max(maxJump,root.position.distanceTo(prevRoot))
 prevRoot=root.position.clone()
 for(const i of [0,1]){
 const sole=soles[i]
 if(s.stance[i]){
 stanceSamples++
 float=Math.max(float,Math.abs(sole.y-floor))
 if(prev&&frames.at(-1).stance[i])drift=Math.max(drift,prev[i].distanceTo(sole))
 }else peakSwing=Math.max(peakSwing,sole.y-floor)
 }
 prev=soles
 if(s.shot!==frames.at(-1)?.shot)cuts.push([f,s.shot])
 frames.push(s)
 }
 const audio=schedule(spec,['candidate','wide','sound'].includes(version))
 const doc=JSON.stringify({frames,audio},(_,v)=>typeof v==='number'?+v.toFixed(7):v)
 const hash=sha(doc)
 bank.takes[version]=JSON.parse(doc)
 const corrected=['candidate','movement','wide'].includes(version)
 const metrics={host,id,version,hash,drift,float,peakSwing,stanceSamples,maxJump,cuts}
 if(corrected){
 assert(drift<1e-5&&float<1e-5&&maxJump<.14,JSON.stringify(metrics))
 }
 report.push(metrics)
 }
 const t=bank.takes
 assert.deepEqual(t.wide.frames.map(v=>v.pose),t.candidate.frames.map(v=>v.pose))
 assert.deepEqual(t.wide.audio,t.candidate.audio)
 assert.deepEqual(t.original.frames.map(v=>v.pose),t.camera.frames.map(v=>v.pose))
 assert.deepEqual(t.original.frames,t.sound.frames)
 assert.deepEqual(t.original.frames.map(v=>v.camera),t.movement.frames.map(v=>v.camera))
 assert.deepEqual(t.movement.frames.map(v=>v.pose),t.candidate.frames.map(v=>v.pose))
 assert.deepEqual(t.camera.frames.map(v=>v.camera),t.candidate.frames.map(v=>v.camera))
 for(let f=0;f<=spec.duration*30;f++){
 assert.deepEqual(t.original.frames[f].props,t.candidate.frames[f].props)
 assert.equal(t.original.frames[f].cc,t.candidate.frames[f].cc)
 }
 save('bake/'+host+'-'+id+'.json',bank)
 console.log(id,host,report.slice(-6).filter(x=>['original','candidate'].includes(x.version)).map(x=>[x.drift,x.float,x.maxJump,x.cuts]))
 }
}
fs.writeFileSync('evidence/metrics.json',JSON.stringify(report,null,2))
