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
for(const id of ['gate','giant']){
 const clip='media/'+id+'.mp4',info=script(id)
 const [v,a]=probe(clip)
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
 const s=make(id),r=s.rig,gate=id==='gate'
 const row={id,reduced,sha:report.sha256(clip),peakDb:20*Math.log10(peak),frames:+v.nb_frames,cues:info.audio.length,edges:[],hidden:[],footSlip:0}
 const last=new Map()
 let prev,hold
 const frames=Array.from({length:v.nb_frames*1},(_,i)=>i)
 for(const i of frames){
  const t=i/30,view=s.draw(t,reduced)
  s.scene.updateMatrixWorld(true)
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
 console.log(id,reduced,row.hidden.length,row.hidden.slice(0,3),row.footSlip,row.peakDb)
 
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
 report.takes.push(row)
 for(const motion of ['hold','dolly','track','orbit']){
  const target=s.draw(.3,false,{motion,focus:.1,fov:2})
  assert(target.shot.includes(motion)&&Number.isFinite(s.camera.focus))
 }
 }
}
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
 const p=await browser.newPage()
 await p.goto(pathToFileURL('test.html').href)
 for(let i=0;i<2;i++){
  await p.evaluate(async()=>{const v=document.querySelector('video');v.playbackRate=8;await v.play()})
  await p.waitForSelector('form',{state:'visible'})
  for(const el of await p.locator('textarea').all())await el.fill('QA')
  await p.selectOption('select',{index:1})
  await p.click('button')
 }
 const res=await p.evaluate(async()=>await (await fetch(document.querySelector('a').href)).json())
 assert.deepEqual(res.answers.map(x=>x.id).sort(),['gate','giant'])
 report.browser=browser.version()
 for(const id of ['gate','giant']){
  await p.goto(pathToFileURL('../integration/a/index.html').href)
  const silent=await p.evaluate(async(id)=>{
    await lab.play({id,fault:'blocked'});lab.pause();lab.seek(id==='gate'?3:1)
    return [lab.info().active,lab.info().cc]
  },id)
  assert(!silent[0]&&silent[1])
 }
 report.form='simulated playback and JSON only, no participant'
 report.blocked='host A silent + CC'
}finally{await browser.close()}
fs.writeFileSync('evidence/check.json',JSON.stringify(report,null,2))
assert(report.takes.every(x=>!x.hidden.length))

