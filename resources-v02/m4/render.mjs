import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import {make,script} from '../m3/acting/scene.js'
import * as T from 'three'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1920,1080);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping
const c=document.createElement('canvas'),g=c.getContext('2d')
c.width=1920;c.height=1080
const cache={},cam=new T.PerspectiveCamera(38,16/9,.03,150)
const chapters=[[0,'gate','REDSCALE   /   STUDI AKTING'],[30,'gate','01    GERBANG'],[420,'giant','02    TAKJUB'],[750,'fear','03    TAKUT'],[1080,'giant','04    TUMPUAN'],[1410,'gate','05    PENDENGAR']]
window.paint=(n,mode=0)=>{
 const [start,key,title]=chapters.findLast(x=>n>=x[0])||chapters[0]
 const id=key==='gate'?'gate':'giant',t=start?(n-start)/30:0
 const s=cache[key]??=make(id,false,key==='fear'?'fear':'candidate')
 const shot=s.draw(t).shot
 let camera=s.camera
 if(start>=1080){
 const a=start===1080?s.rig.scout:t<4.2?s.rig.jati:s.rig.nara
 const at=a.root.localToWorld(new T.Vector3(0,start===1080?.94:1.54,0))
 cam.position.copy(a.root.localToWorld(start===1080?new T.Vector3(-3.4,1.15,.46):new T.Vector3(0,1.65,1.76)))
 if(start===1410)cam.position.z=1.15
 cam.lookAt(at);camera=cam
 }
 r.render(s.scene,camera)
 g.drawImage(r.domElement,0,0)
 const cc=script(id).captions.find(x=>t>=x.from&&t<x.to)?.id
 g.font='600 26px Arial';g.fillStyle='#0c1c2ddd';g.fillRect(48,40,g.measureText(title).width+44,58)
 g.fillStyle='#fde5af';g.fillText(title,70,78)
 if(cc&&start){
 g.font='bold 46px Arial';g.textAlign='center';const w=g.measureText(cc).width+72
 g.fillStyle='#091524e6';g.fillRect(960-w/2,938,w,84);g.fillStyle='white';g.fillText(cc,960,994);g.textAlign='left'
 }
 return {n,t,shot,key,start,cc,aa:r.getContext().getContextAttributes().antialias,data:mode===2?'':c.toDataURL(mode?'image/png':'image/jpeg',.97).split(',')[1]}
}
`},bundle:true,write:false})
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
 const p=await b.newPage()
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 const paint=(n,m)=>p.evaluate(x=>paint(...x),[n,m])
 for(let i=-6;i<0;i++)await paint(i,2)
 const samples=[0,29,30,104,155,156,232,419,420,538,561,749,750,895,1079,1080,1222,1409,1410,1535,1536,1703,1799]
 const hash=data=>createHash('sha256').update(data).digest('hex')
 const sample=async delay=>{
 const out=[],start=Date.now()
 for(const n of samples){
 if(delay)await new Promise(ok=>setTimeout(ok,delay))
 const {data,...meta}=await paint(n)
 out.push({...meta,hash:hash(data)})
 }
 return {elapsed:Date.now()-start,out}}
 const fast=await sample(0),slow=await sample(95)
 assert.deepEqual(fast.out,slow.out)
 fs.writeFileSync('evidence/clock.json',JSON.stringify({fast,slow},null,2))
 const files=['gate','giant','fear','giant','gate'].map(k=>'../m3/acting/media/'+k+'.mp4')
 const audio='anullsrc=r=48000:cl=stereo:d=1[lead];'+[13,11,11,11,13].map((d,i)=>'['+(i+1)+':a]atrim=duration='+d+',asetpts=PTS-STARTPTS[a'+i+'];').join('')+'[lead][a0][a1][a2][a3][a4]concat=n=6:v=0:a=1[mix]'
 const enc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',...files.flatMap(f=>['-i',f]),'-filter_complex',audio,'-map','0:v','-map','[mix]','-t','60','-c:v','libx264','-threads','4','-preset','veryfast','-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart','video/reel.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(enc,'exit'),frames=[]
 for(let i=0;i<1800;i++){
 if([104,156,232,538,561,895,1222,1536,1703].includes(i))fs.writeFileSync('evidence/ref-'+i+'.png',Buffer.from((await paint(i,1)).data,'base64'))
 const {data,...meta}=await paint(i)
 if(samples.includes(i))assert.equal(hash(data),fast.out.find(x=>x.n===i).hash)
 frames.push(meta)
 if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
 if(i%300===0)console.log(i)
 }
 enc.stdin.end();assert.equal((await done)[0],0)
 fs.writeFileSync('evidence/frames.json',JSON.stringify(frames))
}finally{await b.close()}
