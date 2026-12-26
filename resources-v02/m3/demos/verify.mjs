import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const reports=[]
for(const [id,n] of Object.entries({table:180,close:180,zones:180,cup:480,'tool-a':210,'tool-b':210,'take-51':210,'take-26':210,'take-92':210})){
 const file='media/'+id+'.mp4'
 const {streams:[video,...other]}=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-show_entries','stream=codec_name,duration,width,height,r_frame_rate,nb_frames','-of','json',file]))
 assert.equal(video.nb_frames,+n+'')
 assert.equal(video.width,960)
 assert.equal(video.height,540)
 assert.equal(video.r_frame_rate,'30/1')
 assert.equal(other.length,0)
 execFileSync('ffmpeg',['-loglevel','error','-xerror','-i',file,'-f','null','-'])
 reports.push({file,...video,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')})
}
const browser=await chromium.launch({channel:'msedge'})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('review.html').href)
 for(let i=0;i<3;i++){
  await p.selectOption('#choice',{label:'Tidak dapat dinilai'})
  await p.fill('#stamp','2.5')
  await p.fill('#why','UI TEST ONLY')
  await p.click('#next')
  assert.match(await p.textContent('#note'),/Selesaikan/)
  await p.click('#both')
  await p.evaluate(()=>document.querySelectorAll('video').forEach(v=>v.playbackRate=8))
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.ended))
  if(i<2)await p.click('#next')
  else{
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#next')])
   const {answers}=JSON.parse(fs.readFileSync(await download.path()))
   assert.equal(answers.length,3)
   assert.equal(new Set(answers.map(a=>a.takes.sort().join(','))).size,3)
   await download.delete()
  }
 }
 assert.equal(errors.length,0)
 fs.writeFileSync('evidence/media.json',JSON.stringify({reports,uiSmokeTest:'passed, automated answers discarded'},null,2))
 console.log('Media and UI smoke passed')
}finally{await browser.close()}
