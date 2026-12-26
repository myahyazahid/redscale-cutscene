import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const seen=[]
try{
 const p=await b.newPage({viewport:{width:1200,height:920}})
 await p.goto(pathToFileURL('index.html').href)
 for(const mode of ['full','mute','long']){
 await p.click('[data-mode="'+mode+'"]')
 const rows=await p.evaluate(async()=>{const results=[];for(const v of document.querySelectorAll('video')){
 v.muted=true
 await v.play()
 v.pause()
 results.push([v.dataset.id,v.duration,v.videoWidth,v.videoHeight,v.error?.code||0])
 }return results})
 assert.deepEqual(rows,[['bridge',20,960,540,0],['door',14,960,540,0]])
 seen.push({mode,rows})
 }
 await p.click('[data-mode="full"]')
 await p.screenshot({path:'evidence/index.jpg',fullPage:true})
 await p.setViewportSize({width:375,height:740})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),375)
}finally{await b.close()}
fs.writeFileSync('evidence/index.json',JSON.stringify(seen,null,2))
