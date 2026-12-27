import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const report={version:b.version(),runs:[],errors:[]}
try{
 const p=await b.newPage()
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.goto(pathToFileURL('video/index.html').href)
 const info=()=>p.evaluate(()=>probe.info())
 const wait=phase=>p.waitForFunction(phase=>probe.info().phase===phase,phase,{timeout:22000})
 const fields=({actor,camera,costume,awards,done,x})=>({actor,camera,costume,awards,done,x})
 for(const mode of ['buffer','cancel','missing','timeout','end','archive','skip']){
 if(mode==='skip'||mode==='end')await p.reload()
 await p.click('#left')
 const before=await info()
 await p.evaluate(m=>probe.begin(m==='archive',m==='missing'?'absent.mp4':'gate.mp4',m==='timeout'?800:9000),mode)
 if(mode==='buffer'||mode==='timeout')await wait('playing');if(mode==='buffer'||mode==='timeout')await p.evaluate(()=>{const v=document.querySelector('video');v.pause();v.dispatchEvent(new Event('waiting'))})
 if(mode==='buffer'){
 assert.equal((await info()).phase,'buffering')
 await p.evaluate(()=>{probe.skip();probe.skip()})
 }else if(['end','archive','cancel','skip'].includes(mode)){
 await wait('playing')
 await p.evaluate(()=>probe.move(1))
 if(mode==='cancel')await p.click('#cancel')
 if(mode==='skip')await p.click('#skip')
 if(mode==='archive')await p.evaluate(()=>document.querySelector('video').currentTime=12.6)
 }
 await wait('game')
 const after=await info()
 console.log(mode,after.reason,after.awards)
 assert(after.control&&after.returns===before.returns+1)
 assert.equal(after.awards,1)
 assert.equal(await p.locator('video').count(),0)
 if(['cancel','missing','timeout','archive'].includes(mode))assert.deepEqual(fields(before),fields(after))
 assert.equal(after.costume,before.costume)
 assert.equal(after.reason,({archive:'end',buffer:'skip',missing:'error'})[mode]||mode)
 if(['skip','end','buffer'].includes(mode)&&report.runs.length)assert.deepEqual(fields(report.runs[0].after),fields(after));report.runs.push({mode,before,after})
 }
 assert.deepEqual(report.errors,[])
}finally{await b.close();fs.writeFileSync('evidence/hybrid.json',JSON.stringify(report,null,2))}

