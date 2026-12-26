import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const repeat=process.argv.includes('--repeat'), fileOut=repeat?'evidence/repeat.json':'evidence/pace.json'
const report={browser:b.version(),html:{},runs:[]}
try{
 for(const host of (repeat?['b']:['a','b'])){
 const p=await b.newPage({viewport:{width:1152,height:900}})

 for(const id of (repeat?['door','door']:['bridge','door'])){
 const file=id==='bridge'?'../m2-r2/index.html':'../m2-door-r4/index.html'
 report.html[id]=createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 await p.goto(pathToFileURL(file).href+'#720p')
 await p.reload()
 await p.evaluate(()=>mvp.ready)
 await p.selectOption('#host',host)
 const run=await p.evaluate(async()=>{
 const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
 const begin=performance.now()
 await mvp.play()
 let prior=-1,calls=0,triangles=0
 const frames=[],times=[],shots=[],callbacks=[]
 let previousShot=''
 while(performance.now()-begin<26000){
 await new Promise(requestAnimationFrame)
 const now=performance.now(),v=mvp.info()
 callbacks.push(now-begin)
 if(v.fr!==prior){
 frames.push(v.fr);times.push(now-begin);prior=v.fr
 const s=mvp.snapshot().s
 if(s.shot!==previousShot){shots.push([v.fr,s.shot]);previousShot=s.shot}
 calls=Math.max(calls,v.calls);triangles=Math.max(triangles,v.triangles)
 }
 if(!v.running)break
 }
 function stats(ts){
 const d=ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b),q=p=>+d[Math.ceil(p*d.length)-1].toFixed(2)
 return {p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over100:d.filter(n=>n>=100).length}
 }
 const missed=Array.from({length:mvp.bank().seconds*30},(_,i)=>i).filter(i=>!frames.includes(i))
 return {gpu,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,dpr:devicePixelRatio,calls,triangles,firstMs:times[0],elapsed:times.at(-1),shots,missed,callbacks:stats(callbacks),changedFrame:stats(times),times:times.map(v=>+v.toFixed(2)),frames,final:mvp.info()}
 })
 console.log(host,id,run.gpu,run.changedFrame,run.missed.length)
 assert.equal(run.final.phase,'complete');assert.equal(run.final.active,0)
 assert.equal(run.shots.length,id==='door'?5:6)
 assert.ok(run.final.world.control&&run.final.world.commits===1&&run.final.world.camera==='host')
 assert.equal(id==='door'?run.final.world.door:run.final.world.route,id==='door'?'locked':'east')
 report.runs.push({host,id,...run})
 fs.writeFileSync(fileOut,JSON.stringify(report))
 }
 await p.close()
 }
 fs.writeFileSync(fileOut,JSON.stringify(report,null,2))
}finally{await b.close()}
