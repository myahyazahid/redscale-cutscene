import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
 const page=await b.newPage({viewport:{width:1340,height:990}})
 await page.goto(pathToFileURL('b/index.html').href)
 const c=await page.context().newCDPSession(page)
 const events=[],end=new Promise(resolve=>c.once('Tracing.tracingComplete',resolve))
 c.on('Tracing.dataCollected',({value})=>events.push(...value))
 await page.evaluate(async()=>{await lab.play({id:'door'});lab.pause();lab.seek(3.4)})
 await c.send('Tracing.start',{categories:'benchmark,viz,blink.user_timing,cc',options:'record-until-full'})
 const data=await page.evaluate(async()=>{
 const spans=[],stalls=[]
 const o=new PerformanceObserver(l=>stalls.push(...l.getEntries().map(x=>[x.startTime,x.duration])))
 o.observe({type:'longtask'})
 lab.resume()
 let prev=-1
 while(lab.info().phase==='playing'){
 await new Promise(requestAnimationFrame)
 const v=lab.info()
 if(prev!==v.frame){
 performance.mark('door-'+v.frame)
 spans.push({frame:v.frame,t:performance.now(),draws:v.calls,tris:v.triangles,shot:v.lastShot})
 prev=v.frame
 }
 if(prev>=165)break
 }
 lab.pause();o.disconnect()
 return {spans,stalls}
 })
 await c.send('Tracing.end');await end
 const tally={}
 for(const e of events)if(/present|drawframe|swapbuffer|submitcompositor|reporter/i.test(e.name))tally[e.name]=(tally[e.name]||0)+1
 console.log(Object.entries(tally).slice(0,30))
 const marks=events.filter(e=>/^door-\d+$/.test(e.name)).sort((a,b)=>a.ts-b.ts)
 const filtered=events.filter(e=>/waitforpresentation|swapendtopresentationcompositorframe|presentationfeedback|framepresented|display::drawandswap|^DrawFrame$|^PipelineReporter$/.test(e.name.toLowerCase())||e.name==='DrawFrame')
 console.log(filtered.filter(e=>e.name==="WaitForPresentation").slice(0,2),marks.length)
 const anchor=marks[0].ts
 const trace=filtered.map(e=>[e.name,e.ph,(e.ts-anchor)/1000,e.dur/1000])
 const result={version:b.version(),build:JSON.parse(fs.readFileSync('b/manifest.json')).bundle,...data,tally,marks:marks.map(e=>[e.name,(e.ts-anchor)/1000]),trace}
 fs.writeFileSync('evidence/trace.json',JSON.stringify(result,null,2))
 await page.evaluate(()=>{lab.seek(4.3);lab.quality(1280)})
 await page.locator('canvas').screenshot({path:'evidence/door-b-129.jpg'})
 assert(data.spans.some(s=>s.frame===129))
}finally{await b.close()}

