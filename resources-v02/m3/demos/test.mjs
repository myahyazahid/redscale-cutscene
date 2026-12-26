import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const errors=[]
try{
 const page=await b.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('index.html').href)
 await page.evaluate(async()=>{await demo.ready})
 const evidence={version:b.version(),sha256:createHash('sha256').update(fs.readFileSync('index.html')).digest('hex'),runs:[],errors}
 const status=()=>page.evaluate(()=>demo.info())
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
 for(const row of JSON.parse(fs.readFileSync('evidence/bake.json'))){
  const result=await page.evaluate(async id=>{
   await demo.load(...id.split('-'))
   const stats={gap:0,penetration:0,drift:0,slip:0}
   const count=demo.info().frames
   for(let i=0;i<count;i++){
    const actual=demo.draw(i)
    for(const k of Object.keys(stats))stats[k]=Math.max(stats[k],actual[k])
   }
   return {peak:stats,...demo.info()}
  },row.id)
  assert.equal(result.frames,row.last+1)
  for(const k in row.peakAfter)assert(Math.abs(row.peakAfter[k]-result.peak[k])<1e-7,k)
  if(row.id.endsWith('fixed'))for(const k in row.peakAfter)assert(result.peak[k]<.002)
  if(row.id.endsWith('slip'))assert(result.peak.slip>.04)
  if(row.id.endsWith('raw'))assert(result.peak.gap>.01||result.peak.penetration>.01)
  await page.evaluate(()=>demo.seek(10))
  await click('play')
  await page.waitForFunction(()=>demo.info().index>10)
  await click('play')
  const paused=await status()
  await page.waitForTimeout(100)
  assert.equal(paused.index,(await status()).index)
  await page.evaluate(()=>demo.seek(40));assert.equal((await status()).index,40)
  await click('cancel');assert.equal((await status()).commits,0)
  await page.keyboard.press('w');assert((await status()).zoom>1)
  await click('replay');await click('skip');assert.equal((await status()).commits,0)
  await click('reset');await page.waitForFunction(()=>demo.info().state==='paused')
  await click('play');await click('skip');await click('skip')
  assert.equal((await status()).commits,1)
  await click('replay');await click('cancel');assert.equal((await status()).commits,1)
  console.log(row.id,result.geometries)
  evidence.runs.push(result)
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('evidence/browser.json',JSON.stringify(evidence,null,2))
 if(process.argv.includes('--perf')){
  const records=[]
  for(const id of ['a-table-fixed','a-cup-fixed','a-tool-fixed','b-tool-fixed']){
   const data=await page.evaluate(async id=>{
    const start=performance.now()
    await demo.load(...id.split('-'))
    const entry=performance.now()-start
    const stamps=[],indices=[]
    demo.play()
    await new Promise(resolve=>{
     function sample(now){
      const {index,state}=demo.info()
      if(indices.at(-1)!==index){indices.push(index);stamps.push(now)}
      if(state==='world')resolve()
      else requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
    })
    const gaps=stamps.slice(1).map((v,i)=>v-stamps[i]).sort((a,b)=>a-b)
    const p=q=>gaps[Math.ceil(q*gaps.length)-1]
    return {id,entry,indices,stamps,info:demo.info(),p50:p(.5),p95:p(.95),p99:p(.99),max:p(1),stall:gaps.filter(x=>x>=100).length,fps:gaps.length/(stamps.at(-1)-stamps[0])*1000}
   },id)
   assert.equal(data.info.commits,1)
   records.push(data)
   console.log(id,data.fps,data.p95,data.p99,data.stall)
   fs.writeFileSync('evidence/perf.json',JSON.stringify(records,null,2))
  }
 }
}finally{await b.close()}
