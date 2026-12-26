import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message.slice(0,200)))
 await page.goto(pathToFileURL('index.html').href)
 await page.evaluate(async()=>{await demo.ready})
 const still=process.argv.includes('--stills')
 const shots=[
  ['table','a','table','fixed','wide',72],
  ['close','a','table','fixed','close',72],
  ['zones','a','table','fixed','close',72,true],
  ['cup','a','cup','fixed','movie',245],
  ['grip','a','cup','fixed','close',147],
  ['tool-a','a','tool','fixed','movie',73],
  ['tool-b','b','tool','fixed','movie',93],
  ['take-51','b','tool','raw','pair',93],
  ['take-92','b','tool','slip','pair',93],
  ['take-26','b','tool','fixed','pair',93]]
 for(const [id,h,c,v,view,at,overlay=false] of shots){
  if(!still&&(id==='grip'||process.argv.length>2&&!process.argv.includes(id)))continue
  const n=await page.evaluate(async([h,c,v])=>{await demo.load(h,c,v);return demo.info().frames-1},[h,c,v])
  let ff,exit
  if(!still){
   ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','3','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','media/'+id+'.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
   exit=once(ff,'exit')
  }
  for(let i=still?at:0;i<n;i++){
   const data=await page.evaluate(([i,view,overlay])=>{
    const out=document.createElement('canvas'),src=document.querySelector('canvas')
    out.width=960;out.height=540
    const ctx=out.getContext('2d')
    if(view==='pair'){
     demo.draw(i,'close',false);ctx.drawImage(src,0,0,960,540)
     demo.draw(i,'feet',false);ctx.drawImage(src,0,336,360,204)
    }else{demo.draw(i,view,overlay);ctx.drawImage(src,0,0)}
    return out.toDataURL('image/jpeg',.95).split(',')[1]
   },[i,view,overlay])
   const bytes=Buffer.from(data,'base64')
   if(still){fs.writeFileSync('evidence/'+id+'.jpg',bytes);break}
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
  }
  if(ff){ff.stdin.end();assert.equal((await exit)[0],0)}
  console.log(id)
 }
}finally{await browser.close()}
