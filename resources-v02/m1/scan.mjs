import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fixture,detect,direction,variations,soundtrack} from './scene.js'
import {cues} from '../m0/contract.js'
const rows=[]
const coords=(v,c)=>v.clone().project(c)
const json=p=>JSON.parse(fs.readFileSync(p))
for(const host of ['a','b']){
 const specs=json('../m0/'+host+'/manifest.json').scenes
 for(const id of ['bridge','door','chair']){
 const spec=specs[id==='chair'?'door':id],lab=fixture(spec,id,host==='b')
 const len=id==='chair'?270:30*spec.duration
 const refs=Array.from({length:len},(_,i)=>{lab.apply(i/30,'clean');return lab.points()})
 for(const mode of variations[id].filter(k=>k!=='lock')){
 const frames=[],limits=[],flags={},shots=[]
 const mark=(k,f,ok)=>{if(ok){if(!flags[k])flags[k]=[f,f,0];flags[k][1]=f;flags[k][2]++}}
 let minMargin=Infinity,maxEye=0,previous=null
 const worldAt=[]
 for(let f=0;f<len;f++){
 const t=f/30,s=lab.apply(t,mode),p=lab.points(),c=lab.cam
 if(shots.at(-1)?.shot!==s.shot)shots.push({f,shot:s.shot})
 frames.push({frame:f,y:p.base.y})
 const close=lab.inspect(5,t,refs[f])
 const hand=lab.rig.getObjectByName('arm1').getObjectByName('hand')
 const bounds=new T.Box3().setFromObject(hand)
 let margin=Infinity
 for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
 const ndc=coords(new T.Vector3(x,y,z),close)
 margin=Math.min(margin,1-Math.max(Math.abs(ndc.x),Math.abs(ndc.y)))
 }
 minMargin=Math.min(minMargin,margin)
 mark('handOutside',f,margin<=0)
 const face=p.nose.clone().sub(p.head).normalize()
 const delta=face.angleTo(refs[f].nose.clone().sub(refs[f].head))*180/Math.PI
 maxEye=Math.max(maxEye,delta)
 mark('faceDelta5deg',f,delta>5)
 mark('rootDelta5cm',f,p.base.distanceTo(refs[f].base)>.05)
 mark('spoiler',f,s.caption.includes('Raka'))
 mark('exposureDrop',f,s.dark)
 mark('caption3lines',f,s.caption.split('\n').length>=3)
 if(id==='bridge'){
 mark('movingPlanks',f,s.props.some(d=>d>0))
 const lamp=lab.scene.getObjectByName('flare'),v=coords(lamp.position,c)
 mark('lampInFrustum',f,lamp.visible&&Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1)
 const tower=coords(new T.Vector3(10,2,1),c)
 mark('towerInFrustum',f,Math.max(Math.abs(tower.x),Math.abs(tower.y),Math.abs(tower.z))<1)
 mark('east',f,c.getWorldDirection(new T.Vector3()).x>.95)
 }else if(id==='door'){
 mark('secondShadow',f,s.props[0]);mark('retreat',f,p.base.z>.121)
 mark('turn',f,Math.abs(lab.rig.getObjectByName('head').rotation.y)>.001)
 }
 if(previous&&f>0)mark('feetShift',f,p.foot1.distanceTo(previous.foot1)>.005&&p['foot-1'].distanceTo(previous['foot-1'])>.005)
 previous=p
 if([0,30,60,75,90,110,122,150,180,210,225,240,270,300,330,len-1].includes(f)){
 worldAt.push({f,root:p.base.toArray(),left:p['foot-1'].toArray(),right:p.foot1.toArray(),head:p.head.toArray(),nose:p.nose.toArray()})
 }
 }
 const hits=detect(frames)
 assert.deepEqual(hits.map(h=>h.frame),mode==='pop'?[122]:[])
 assert(minMargin>0,mode+' '+minMargin)
 const signals=Object.keys(flags)
 rows.push({id,host,mode,len,minMargin,maxEye,flags,hits,shots,worldAt,audio:soundtrack(spec,id,mode,cues(spec,mode))})
 }
 }
}
const camera=new T.PerspectiveCamera(50,16/9,.05,100);camera.position.set(1,1,5);camera.lookAt(0,1,0)
const tests=[]
for(const z of [1,-1,0]){
 const start=new T.Vector3(0,1,0),end=start.clone().add(camera.getWorldDirection(new T.Vector3()).multiplyScalar(z))
 if(!z)end.add(new T.Vector3(5,0,-1).normalize())
 const result=direction(start,end,camera)
 assert.equal(result.label,z>0?'menjauh':z<0?'mendekat':'lateral')
 tests.push({start:start.toArray(),end:end.toArray(),...result})
}
fs.writeFileSync('evidence/scan.json',JSON.stringify({tests,rows},(_,v)=>typeof v==='number'?+v.toFixed(6):v,2))
for(const r of rows.filter(r=>r.host==='a'))console.log(r.id,r.mode,r.minMargin.toFixed(2),JSON.stringify(r.flags))
console.log(rows.length,rows.reduce((a,b)=>a+b.len,0))
