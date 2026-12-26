import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const p=await b.newPage({viewport:{width:1120,height:850}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
const setup=(...args)=>p.evaluate(a=>m1.configure(...a),args)
const jpeg=async f=>Buffer.from(await p.evaluate(f=>{m1.draw(f);return document.querySelector('#image').toDataURL('image/jpeg',.94).split(',')[1]},f),'base64')
const save=async(name,f)=>fs.writeFileSync('evidence/'+name+'.jpg',await jpeg(f))
async function movie(id,mode,v,overlay,start,end,name,audio=false){
 await setup(id,mode,v,overlay)
 const args=[],tracks=await p.evaluate(()=>m1.tracks())
 if(audio){
 for(const a of tracks)args.push('-i','../audio/'+a.asset+'.wav')
 args.push('-filter_complex',tracks.map(({at,gain},i)=>'['+(i+1)+':a]adelay='+Math.round(at*1000)+':all=1,volume='+gain+'[a'+i+']').join(';')+';'+tracks.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+tracks.length+':normalize=0,alimiter=limit=0.94:latency=1[out]','-map','0:v','-map','[out]','-c:a','aac')
 }
 const child=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0',...args,'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','-t',String((end-start)/30),'media/'+name+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(child,'close')
 for(let f=start;f<end;f++)if(!child.stdin.write(await jpeg(f)))await once(child.stdin,'drain')
 child.stdin.end();assert.equal((await done)[0],0);console.log(name)
}
try{
 await p.goto(pathToFileURL('index.html').href)
 await p.evaluate(()=>m1.ready)
 if(!process.argv.includes('--only-video')){
 for(const id of ['bridge','door']){
 const f=id==='bridge'?122:233
 for(let v=0;v<7;v++){
 await setup(id,'clean',v,false);await save(id+'-'+v,f)
 await p.check('#overlay');await save(id+'-'+v+'-overlay',f)
 }
 await setup(id,'pop',2,true)
 assert.deepEqual(await p.evaluate(()=>m1.info().hits.map(h=>h.frame)),[122])
 for(let i=117;i<=127;i++)await save(id+'-pop-'+i,i)
 await setup(id,'clean',0,false)
 const center=id==='bridge'?91:210
 for(let i=center-4;i<=center+4;i++)await save(id+'-cue-'+i,i)
 await setup(id,'clean',2,true)
 if(id==='bridge')for(let i=103;i<=113;i++)await save('stop-'+i,i)
 assert.equal(await p.evaluate(()=>m1.info().hits.length),0)
 }
 for(const [id,m,f] of [['bridge','lamp',269],['bridge','reverse',349],['bridge','intact',122],['bridge','wide',122],['bridge','cut',122],['door','early',75],['door','spoiler',120],['door','long',233],['door','dark',233],['door','freeze',50],['chair','clean',120],['chair','swap',120]]){
 await setup(id,m);await save(id+'-'+m,f)
 }
 await setup('bridge','pop',2,true);await jpeg(122);await p.screenshot({path:'evidence/lab.jpg'})
 }
 if(!process.argv.includes('--stills')){
 await movie('bridge','clean',0,false,0,360,'bridge',true)
 await movie('door','clean',0,false,0,420,'door',true)
 await movie('door','long',0,false,0,420,'long')
 await movie('door','masked',0,false,0,420,'masked',true)
 await movie('chair','clean',0,false,0,270,'chair')
 await movie('chair','swap',0,false,0,270,'swap')
 await movie('bridge','pop',2,true,75,150,'contact')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
