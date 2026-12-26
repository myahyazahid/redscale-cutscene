import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {script,cuts} from './scene.js'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const draft=process.argv.includes('--draft')
const bundle=await build({stdin:{contents:`
import {make,script} from './scene.js'
import {WebGLRenderer} from 'three'
const r=new WebGLRenderer({antialias:true})
const c=document.createElement('canvas'),g=c.getContext('2d')
let scene,id,film
window.paint=([clip,t,w,sub])=>{
 if(id!==clip){id=clip;film=id==="fear"?"giant":id;scene=make(film,false,id==="fear"?"fear":"candidate")}
 if(c.width!==w){c.width=w;c.height=w*9/16;r.setSize(c.width,c.height)}
 scene.draw(t);r.render(scene.scene,scene.camera)
 g.drawImage(r.domElement,0,0)
 const cc=script(film).captions.find(row=>row.from<=t&&t<row.to)
 if(sub&&cc){
 g.save();g.scale(w/1280,w/1280);g.font='bold 32px Arial';g.textAlign='center'
 const a=g.measureText(cc.id).width+40;g.fillStyle='#0c1323d9';g.fillRect(640-a/2,621,a,55)
 g.fillStyle='#fff';g.fillText(cc.id,640,660);g.restore()
 }
 return c.toDataURL('image/jpeg',.95).split(',')[1]
}
`,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
 const p=await browser.newPage()
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 for(const id of ['giant','fear','gate']){
 const film=id==='fear'?'giant':id
 const {duration,audio}=script(film)
 const paint=async(t,w,cc=false)=>Buffer.from(await p.evaluate(x=>paint(x),[id,t,w,cc]),'base64')
 if(draft){
 const frames=id==='gate'?[2.55,3.05,3.54,5.91,6.39,6.97,7.5,8.27,8.8,9.2,10.44,11.4]:[3.24,3.5,3.74,4.14,4.39,4.43,4.72,5.02,5.62,6.54,7.4,8.9]
 const data=[]
 for(const t of frames)data.push(await paint(t,320))
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-i','-','-vf','tile=3x'+frames.length/3,'-frames:v','1','-q:v','2','evidence/'+id+'.jpg'],{input:Buffer.concat(data)})
 continue
 }
 fs.writeFileSync('evidence/'+id+'-final.jpg',await paint(id==='gate'?7.7:8.3,1920))
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i','../direction/media/'+film+'.mp4','-map','0:v','-map','1:a','-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-crf','16','-preset','veryfast','-c:a','copy','-movflags','+faststart','media/'+id+'.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(proc,'exit')
 for(let i=0;i<duration*30;i++)if(!proc.stdin.write(await paint(i/30,1280,true)))await once(proc.stdin,'drain')
 proc.stdin.end()
 if((await done)[0])throw Error(id)
 console.log(id,'ready')
 }
}finally{await browser.close()}

