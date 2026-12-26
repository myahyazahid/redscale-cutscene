import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const results=[],errors=[]
try{
for(const host of ['a','b','a']){
const page=await browser.newPage({viewport:{width:1100,height:850}})
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const file='hosts/'+host+'/index.html',bytes=fs.readFileSync(file)
const run={host,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),tests:0}
await page.goto(pathToFileURL(file).href)
await page.evaluate(()=>lab.ready)
run.environment=await page.evaluate(()=>({loadMs:performance.getEntriesByType('navigation')[0].loadEventEnd,dpr:devicePixelRatio}))
for(const id of ['bridge','door','hall','forest','city','stairs','night','field']){
 await page.selectOption('#set',id)
 const times=id==='bridge'?[1,4,6,11]:id==='door'?[1,4,8,11]:[0]
 for(const t of times){
 const a=await page.evaluate(t=>{lab.seek(t);return lab.state()},t)
 const b=await page.evaluate(t=>{lab.seek(.1);lab.seek(t);return lab.state()},t)
 assert.deepEqual(a,b);assert.equal(a.progress,0);run.tests++
 if(results.length===0)await page.locator('canvas').screenshot({path:'evidence/'+id+t+'.jpg',quality:85})
 }
 if(times.length===1)continue
 for(const opt of await page.locator('#fault option').evaluateAll(opts=>opts.map(o=>o.value))){
 await page.selectOption('#fault',opt)
 const state=await page.evaluate(()=>{lab.seek(4);lab.finish();lab.finish();return lab.state()})
 assert.equal(state.control,opt!=='lock');assert.equal(state.progress,1);run.tests++
 }
 await page.selectOption('#fault','clean')
 await page.click('#go')
 await page.waitForFunction(()=>lab.state().t>.1)
 assert.ok(await page.evaluate(()=>lab.state().sounds>0))
 await page.click('#skip');await page.keyboard.press('w')
 const final=await page.evaluate(()=>lab.state())
 assert.equal(final.sounds,0);assert.equal(final.offset,.2)
 run.tests++
}
await page.selectOption('#set','bridge')
await page.evaluate(()=>lab.finish())
run.handoffMs=await page.evaluate(async()=>{
 const stamps=[]
 for(let i=0;i<21;i++){await new Promise(resolve=>requestAnimationFrame(resolve));lab.draw();stamps.push(performance.now())}
 return stamps.slice(1).map((t,i)=>+(t-stamps[i]).toFixed(2))
})
results.push(run);console.log(run)
await page.close()
}
assert.deepEqual(errors,[])
fs.writeFileSync('evidence/browser.json',JSON.stringify({browser:browser.version(),backend:'SwiftShader',results,errors},null,2))
}finally{console.log(errors);await browser.close()}
