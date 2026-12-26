import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {make,cuts,script} from './scene.js'
import * as T from 'three'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const report={sha256:filename=>createHash('sha256').update(fs.readFileSync(filename)).digest('hex'),takes:[]}
const probe=f=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',f])).streams
const pos=x=>x.getWorldPosition(new T.Vector3())
const face=a=>a.head.localToWorld(new T.Vector3(0,.18,.18))
const side=(p,q)=>p.clone().project(q)
const visible=(s,object,point)=>{
 const ndc=side(point,s.camera)
 assert(Math.max(...ndc.toArray().map(Math.abs))<=1,'offscreen '+ndc.toArray())
 const ray=new T.Raycaster()
 ray.setFromCamera(ndc,s.camera)
 const hit=ray.intersectObjects(s.scene.children,true)[0]
 let n=hit?.object
 while(n&&n!==object)n=n.parent
 return n===object
}
for(const key of ['gate','giant','fear']){
 const id=key==='fear'?'giant':key
 const clip='media/'+key+'.mp4',info=script(id)
 const [v,a]=probe(clip)
 const track=f=>execFileSync('ffmpeg',['-v','error','-i',f,'-vn','-c:a','copy','-f','adts','-'])
 assert(track(clip).equals(track('../direction/media/'+id+'.mp4')))
 assert.equal(v.width,1280);assert.equal(v.height,720);assert.equal(v.r_frame_rate,'30/1')
 const pcm=execFileSync('ffmpeg',['-loglevel','error','-i',clip,'-map','0:a','-f','f32le','-ac','1','-'],{maxBuffer:16e6})
 const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
 const peak=Math.max(...Array.from({length:Math.ceil(samples.length/8192)},(_,i)=>Math.max(...samples.subarray(i*8192,(i+1)*8192).map(Math.abs))))
 assert(peak>.01&&peak<1)
 assert.equal(+v.nb_frames,info.duration*30);assert.equal(a.codec_name,'aac')
 for(const cue of info.audio){
  const [stream]=probe('../../audio/'+cue.asset+'.wav')
  assert(cue.offset+cue.length<=+stream.duration+.001&&cue.at+cue.length<=info.duration+.001)
 }
 for(const cue of info.captions)assert(cue.id&&cue.en&&cue.from<cue.to&&cue.to<=info.duration)
 for(const reduced of [false,true]){
 const base=make(id,false,"original"),s=make(id,false,key==="fear"?"fear":"candidate"),r=s.rig,gate=id==='gate'
 const row={id:key,reduced,sha:report.sha256(clip),peakDb:20*Math.log10(peak),frames:+v.nb_frames,cues:info.audio.length,edges:[],hidden:[],footSlip:0}
 const last=new Map()
 let prev,hold
 const frames=Array.from({length:v.nb_frames*1},(_,i)=>i)
 for(const i of frames){
  const t=i/30,view=s.draw(t,reduced)
  s.scene.updateMatrixWorld(true)
  base.draw(t,reduced)
  assert.deepEqual(s.camera.matrixWorld.elements,base.camera.matrixWorld.elements)
  assert.equal(s.camera.fov,base.camera.fov)
  for(const part of gate?['latch','gem']:['titan']){
   const matrices=o=>{const list=[];o.updateWorldMatrix(true,true);o.traverse(n=>list.push(...n.matrixWorld.elements));return list}
   assert.deepEqual(matrices(r[part]),matrices(base.rig[part]))
  }
  const shot=parseInt(view.shot)
  const camera=s.camera,pose=[...camera.matrixWorld.elements,camera.fov]
  assert(pose.every(Number.isFinite)&&camera.position.z>0)
  if(shot!==prev){hold=pose;row.edges.push([i,view.shot,pose])}
  if(reduced)assert.deepEqual(hold,pose)
  if(i===frames.length-1||cuts[id][shot]<=(i+1)/30)row.edges.push([i,view.shot,pose])
  prev=shot
  for(const actor of gate?[r.nara,r.jati]:[r.scout]){
    for(const l of actor.legs){
     const p=pos(l.ankle)
     assert(l.shade.material.uniforms.a.value>.1)
     if(l.shade.material.uniforms.a.value>=.609999){
      if(last.has(l))row.footSlip=Math.max(row.footSlip,p.distanceTo(last.get(l)))
      else last.set(l,p)
     }else last.delete(l)
    }
  }
  if(gate){
   const n=face(r.nara),j=face(r.jati)
   assert.deepEqual(pos(r.gem).toArray(),[0,1.68,-1.51])
   assert(Math.abs(r.latch.position.x)+Math.abs(r.latch.position.z)===0)
   if([1,6].includes(shot))assert(side(n,camera).x<side(j,camera).x)
   if([1,2,6].includes(shot)&&!visible(s,r.nara.head,n))row.hidden.push([i,'nara'])
   if([1,4,5,6].includes(shot)&&!visible(s,r.jati.head,j))row.hidden.push([i,'jati'])
   if(shot===3&&!visible(s,r.gem,pos(r.gem)))row.hidden.push([i,'lamp'])
   if(i===157||i===95){
    for(const [x,y] of [[r.nara,j],[r.jati,n]]){
     const aim=(i===157?pos(r.gem):y).clone().sub(face(x)).normalize()
     const dot=x.head.getWorldDirection(new T.Vector3()).dot(aim)
     assert(dot>.95,'gaze '+dot)
    }
   }
  }else if(shot===4&&!visible(s,r.titan,pos(r.titan)))row.hidden.push([i,'titan'])
 }
 assert(row.footSlip<.001,'slip '+row.footSlip)
 console.log(key,reduced,row.hidden.length,row.hidden.slice(0,3),row.footSlip,row.peakDb)
 
 row.cuts=[]
 const anchors=gate?[r.nara.head,r.jati.head,r.latch,r.gem]:[r.scout.head,r.titan]
 const sample=t=>{s.draw(t,reduced);return anchors.map(obj=>pos(obj))}
 for(const cut of cuts[id].slice(1,-1)){
  const before=sample(cut-1e-5),after=sample(cut+1e-5)
  const jumps=before.map((x,i)=>x.distanceTo(after[i]))
  assert(jumps.every(distance=>distance<.0002))
  row.cuts.push({cut,jumps})
 }
 if(gate){
  s.draw(6.84,reduced)
  const arm=r.jati.torso.children.find(o=>o.position.x>.29&&o.position.y===.46)
  const start=arm.rotation.x
  s.draw(7.66,reduced);const a=arm.rotation.x
  s.draw(7.70,reduced);const b=arm.rotation.x
  assert(start>a&&a>b)
  s.draw(9.66,reduced);const y=r.latch.position.y
  s.draw(9.74,reduced);assert(r.latch.position.y<y)
 }
 assert.equal(row.hidden.length,0)
 const snap=t=>{s.draw(t,reduced);s.scene.updateMatrixWorld(true);let data=[];s.scene.traverse(n=>data.push(...n.matrixWorld.elements));assert(data.every(Number.isFinite));return data}
 const end=snap(4.713)
 snap(.26);snap(9.5);assert.deepEqual(snap(4.713),end)
 report.takes.push(row)
 for(const motion of ['hold','dolly','track','orbit']){
  const target=s.draw(.3,false,{motion,focus:.1,fov:2})
  assert(target.shot.includes(motion)&&Number.isFinite(s.camera.focus))
 }
 }
}

report.dense=[]
for(const take of ['candidate','fear']){
 const s=make('giant',false,take),a=s.actors[0],shoe=l=>pos(l.ankle)
 let previous,low=10,high=0,maxPlanted=0,maxDelta=0,maxAngle=0
 const plant=new Map(),peak={}
 for(let i=0;i<=1320;i++){
  const t=i/120;s.draw(t);s.scene.updateMatrixWorld(true)
  for(const l of a.legs){
   const p=shoe(l);low=Math.min(low,p.y);high=Math.max(high,p.y)
   if(l.sign===1||t<=4.39||t>=5.02){
    if(!plant.has(l))plant.set(l,p)
    maxPlanted=Math.max(maxPlanted,p.distanceTo(plant.get(l)))
   }else plant.delete(l)
  }
  const now=pos(a.head)
  if(previous)maxDelta=Math.max(maxDelta,now.distanceTo(previous))
  previous=now
  if(t>3.3&&t<5.1)for(const [k,v] of Object.entries({blink:1-a.eyes[0].scale.y,shoulder:a.arms[0].arm.position.y,compression:.855-a.torso.position.y,elbow:-a.arms[0].elbow.rotation.x})){
   if(!peak[k]||v>peak[k].v)peak[k]={v,t}
  }
  if(t>=5.7){
   const aim=s.rig.titan.localToWorld(new T.Vector3(0,.34,2.67)).sub(now)
   maxAngle=Math.max(maxAngle,a.head.getWorldDirection(new T.Vector3()).angleTo(aim)*180/Math.PI)
  }
 }
 const m={take,low,high,maxPlanted,maxDelta,maxAngle,peak}
 console.log(m)
 assert(low>.06499&&high>.139&&maxPlanted<1e-6&&maxDelta<.03&&maxAngle<1)
 assert(peak.blink.t>3.52&&peak.blink.t<peak.shoulder.t&&peak.shoulder.t<peak.compression.t&&peak.compression.t<peak.elbow.t)
 report.dense.push(m)
}
fs.writeFileSync('evidence/check.json',JSON.stringify(report,null,2))

