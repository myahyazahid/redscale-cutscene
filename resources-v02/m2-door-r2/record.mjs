import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const p=await b.newPage({viewport:{width:1160,height:900}})
p.on('pageerror',e=>console.error(e.message))
try{
 await p.goto(pathToFileURL('index.html').href)
 await p.evaluate(()=>mvp.ready)
 const render=f=>p.evaluate(i=>{
 mvp.draw(i)
 const canvas=document.querySelector('canvas'),c=document.createElement('canvas')
 c.width=960;c.height=540
 const g=c.getContext('2d');g.drawImage(canvas,0,0)
 const text=document.getElementById('cc').textContent
 if(text){g.font='22px system-ui';g.textAlign='center';g.fillStyle='#090d16ed';const width=g.measureText(text).width+28
 g.fillRect(480-width/2,463,width,38);g.fillStyle='white';g.fillText(text,480,490)}
 return c.toDataURL('image/jpeg',.95).split(',')[1]
 },f)
 for(const id of ['door']){
 await p.selectOption('#scene',id)
 const frames=id==='bridge'?[10,64,96,120,149,186,239,279,335]:[100,202,210,226,239,249,269,286,309,349,412]
 for(const mode of ['original','candidate','acting']){
 await p.selectOption('#version',mode)
 for(const f of frames)fs.writeFileSync('evidence/'+id+'-'+mode+'-'+f+'.jpg',Buffer.from(await render(f),'base64'))
 }
 if(id==='bridge')await p.screenshot({path:'evidence/player.jpg'})
 if(process.argv.includes('--stills'))continue
 for(const mode of ['candidate','acting']){
 await p.selectOption('#version',mode)
 const duration=14
 const args=['-i','../m2/media/door-candidate.mp4','-map','0:v','-map','1:a','-c:a','copy']
 const file='media/door-'+mode+'.mp4'
 const child=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0',...args,'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','-t',String(duration),file],{stdio:['pipe','inherit','inherit']})
 const done=once(child,'close')
 for(let i=0;i<duration*30;i++)if(!child.stdin.write(Buffer.from(await render(i),'base64')))await once(child.stdin,'drain')
 child.stdin.end();assert.equal((await done)[0],0);console.log(file)
 }
 await p.uncheck('#side');await p.selectOption('#condition','full')
 }
}finally{await b.close()}
