import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const report=[]
try{
for(const h of ['a','b']){
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(h+'/index.html').href)
 await p.evaluate(()=>lab.ready)
 const manifest=JSON.parse(fs.readFileSync(h+'/manifest.json'))
 for(const [id,s] of Object.entries(manifest.scenes)){
 await p.selectOption('#set',id)
 await p.click('#go')
 const result=await p.evaluate(async()=>{
 const start=performance.now(),cuts=[],cc=[],audio=[]
 let n=0,prior=null
 while(performance.now()-start<19000){
 await new Promise(resolve=>requestAnimationFrame(resolve))
 const v=lab.state(),s=v.sample;n++
 if(prior?.shot!==s.shot)cuts.push([s.shot,s.t])
 if(prior?.caption!==s.caption&&s.caption)cc.push([s.caption,s.t])
 if(String(prior?.audio)!==String(s.audio))audio.push([s.audio,s.t])
 prior=s
 if(v.control)return {n,cuts,cc,audio,state:v,elapsed:performance.now()-start}
 }
 throw Error('timeout')
 })
 assert.deepEqual(result.cuts.map(v=>v[0]),s.shots.map(v=>v.id))
 assert.deepEqual(result.cc.map(v=>v[0]),s.captions.map(v=>v.text))
 assert.deepEqual(result.state.events,[...s.audio.map(v=>v.id),'finish'])
 assert.equal(result.state.sources,0);assert.equal(result.state.sample.world,s.exit)
 assert.deepEqual(errors,[])
 report.push({host:h,build:manifest.hash,id,...result})
 console.log(h,id,result.elapsed)
 }
 await p.close()
}
fs.writeFileSync('evidence/live.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
