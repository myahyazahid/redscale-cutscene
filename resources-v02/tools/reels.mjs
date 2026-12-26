import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const scenes=JSON.parse(fs.readFileSync('test-scenes/scenes.json'))
const b=await chromium.launch({channel:'msedge',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
await p.goto(pathToFileURL('hosts/a/index.html').href)
await p.evaluate(()=>lab.ready)
for(const [id,variants] of [['bridge',['clean','intact']],['door',['clean','early']]]){
 await p.selectOption('#set',id)
 const {duration,audio,captions}=scenes[id]
 const filename='test-scenes/'+id
 const fmt=t=>'00:00:'+String(t).padStart(2,'0')+',000'
 fs.writeFileSync(filename+'.srt',captions.map(([s,e,line],i)=>[i,fmt(s)+' --> '+(e===5.5?'00:00:05,500':e===2.9?'00:00:02,900':fmt(e)),line,''].join('\n')).join('\n'))
 for(const variant of variants){
 await p.selectOption('#fault',variant)
 const filters=audio.map(([k,t,v],i)=>'['+(i+1)+':a]adelay='+Math.round(1000*t)+':all=1,volume='+v+'[a'+i+']').join(';')+';'+audio.map((a,i)=>'[a'+i+']').join('')+'amix=inputs='+audio.length+':normalize=0,alimiter=limit=0.94:latency=1[out]'
 const file=filename+'-'+variant+'.mp4'
 const proc=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','12','-vcodec','mjpeg','-i','pipe:0',...audio.flatMap(([k])=>['-i','audio/'+k+'.wav']),'-filter_complex',filters,'-map','0:v','-map','[out]','-vf','subtitles='+filename+'.srt:force_style=FontSize=18','-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','-c:a','aac','-t',String(duration),file],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'close')
 for(let i=0;i<12*duration;i++){
 const jpeg=await p.evaluate(t=>{lab.seek(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]},i/12)
 if(!proc.stdin.write(Buffer.from(jpeg,'base64')))await once(proc.stdin,'drain')
 }
 proc.stdin.end()
 if((await done)[0])throw Error(file)
 console.log(file)
 }
}
}finally{await b.close()}
