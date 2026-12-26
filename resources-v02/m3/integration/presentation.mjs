import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const data=[]
try{
for(const h of ['b','a']){
 const p=await b.newPage({viewport:{width:1340,height:980}})
 await p.goto(pathToFileURL(h+'/index.html').href)
 const c=await p.context().newCDPSession(p)
 for(const id of (process.argv.includes('--repeat')?['door']:['door','gate'])){
 const times=[]
 const complete=new Promise(ok=>c.once('Tracing.tracingComplete',ok))
 const collect=({value})=>{for(const e of value)if(e.name==='SwapEndToPresentationCompositorFrame'&&e.ph==='e')times.push(e.ts)}
 c.on('Tracing.dataCollected',collect)
 await p.evaluate(async id=>{await lab.play({id});lab.pause();lab.seek(0)},id)
 await p.waitForTimeout(150)
 await c.send('Tracing.start',{categories:'benchmark,viz',options:'record-continuously'})
 const peak=await p.evaluate(async()=>{
 let peak={score:-1}
 lab.resume()
 while(lab.info().phase!=='game'){
 await new Promise(requestAnimationFrame)
 const s=lab.info(),score=s.triangles
 if(s.phase==='playing'&&score>peak.score)peak={score,frame:s.frame,calls:s.calls}
 }
 return peak
 })
 await p.waitForTimeout(70)
 await c.send('Tracing.end');await complete;c.off('Tracing.dataCollected',collect)
 const t=[...new Set(times)].sort((a,b)=>a-b).map(n=>n/1000)
 const dt=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b),q=v=>dt[Math.ceil(v*dt.length)-1]
 const stats={count:t.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),stalls:dt.filter(n=>n>=100).length}
 console.log(h,id,stats)
 data.push({h,id,version:b.version(),build:JSON.parse(fs.readFileSync(h+'/manifest.json')).bundle,stats,peak,t:t.map(x=>x-t[0])})
 fs.writeFileSync(process.argv.includes('--repeat')?'evidence/isolated.json':'evidence/presentation.json',JSON.stringify(data,null,2))
 await p.evaluate(async({id,frame})=>{await lab.play({id});lab.pause();lab.seek(frame/30);lab.quality(1280)},{id,frame:peak.frame})
 if(!process.argv.includes('--repeat'))await p.locator('canvas').screenshot({path:'evidence/'+h+'-'+id+'-peak.jpg'})
 await p.evaluate(()=>lab.cancel())
 }
 await p.close()
}
}finally{await b.close()}

