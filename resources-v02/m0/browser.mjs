import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const software=process.argv.includes('--software')
const b=await chromium.launch({channel:'msedge',args:software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu']})
const report={version:b.version(),software,runs:[],errors:[]}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'m0-'))
const sha=x=>createHash('sha256').update(x).digest('hex')
try{
for(const h of ['a','b','a']){
 const p=await b.newPage({viewport:{width:1200,height:960}})
 p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(15000)
 const m=JSON.parse(fs.readFileSync(h+'/manifest.json'))
 const file=path.join(tmp,h+report.runs.length+'.html')
 fs.copyFileSync(h+'/index.html',file)
 assert.equal(sha(fs.readFileSync(file)),m.htmlHash)
 await p.goto(pathToFileURL(file).href)
 await p.evaluate(()=>lab.ready)
 const env=await p.evaluate(()=>{
 const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {loadMs:performance.getEntriesByType('navigation')[0].loadEventEnd,readyMs:performance.now(),gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',dpr:devicePixelRatio}
 })
 console.log(h,env)
 const run={h,...env,bytes:m.bytes,build:m.hash,core:m.core,htmlHash:m.htmlHash,images:[]}
 if(!report.runs.length)await p.screenshot({path:'evidence/player.jpg'})
 await p.click('#game')
 await p.keyboard.press('w')
 run.frameMs=await p.evaluate(async()=>{
 const stamps=[]
 for(let i=0;i<72;i++){
 await new Promise(resolve=>requestAnimationFrame(resolve));stamps.push(performance.now())
 }
 if(!lab.state().game||lab.state().offset!==.2)throw Error('game')
 return stamps.slice(12).map((v,i)=>+(v-stamps[i+11]).toFixed(3))
 })
 const sorted=[...run.frameMs].sort((a,b)=>a-b)
 run.p50=sorted[29];run.p95=sorted[56]
 await p.click('#game')
 for(const id of ['bridge','door']){
 await p.selectOption('#set',id)
 const tests=await p.evaluate(async id=>{
 const times=id==='bridge'?[0,3,4,5,8,12]:[0,3,7,8,10,14]
 async function pixels(t){
 lab.seek(t)
 const gl=document.querySelector('canvas').getContext('webgl2')
 const rgba=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
 gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
 if(gl.getError()!==gl.NO_ERROR)throw Error('webgl')
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',rgba))].map(n=>n.toString(16).padStart(2,'0')).join('')
 }
 const base={}
 for(const order of [times,[...times].reverse(),[times[2],times[0],times[4],times[3],times[5],times[1]]]){
 for(const t of order){
 const digest=await pixels(t)
 if(base[t]&&base[t]!==digest)throw Error('pixel mismatch '+id+' '+t)
 base[t]=digest
 }
 }
 if(lab.state().sources||lab.state().events.length||lab.state().committed)throw Error('seek effects')
 return base
 },id)
 assert.equal(new Set(Object.values(tests)).size,6)
 run.images.push({id,tests})
 await p.fill('#seconds','4');await p.press('#seconds','Enter')
 await p.click('#next');assert.equal(await p.evaluate(()=>lab.state().sample.frame),121)
 await p.click('#back');assert.equal(await p.evaluate(()=>lab.state().sample.frame),120)
 await p.click('#orbit')
 const box=await p.locator('canvas').boundingBox()
 await p.mouse.move(box.x+420,box.y+250);await p.mouse.down();await p.mouse.move(box.x+520,box.y+280);await p.mouse.up()
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
 const raw=JSON.parse(fs.readFileSync(await d.path()))
 assert.equal(raw.view,'orbit');assert.equal(raw.build,m.hash);assert.notDeepEqual(raw.camera,raw.sample.camera)
 assert.ok(raw.png.startsWith('data:image/png;base64,'))
 if(!report.runs.length&&id==='bridge')fs.writeFileSync('evidence/frame.json',JSON.stringify(raw))
 await p.click('#reset')
 await p.setInputFiles('#restore',await d.path())
 await p.waitForFunction(()=>lab.state().sample.frame===120)
 assert.equal(await p.evaluate(()=>lab.capture().png),raw.png)
 await p.click('#orbit');await p.check('#wide')
 assert.equal(await p.evaluate(()=>lab.state().sample.shot),'wide')
 await p.uncheck('#wide');await p.click('#reset');await p.click('#go')
 await p.waitForFunction(()=>lab.state().playing&&lab.state().sample.t>.08)
 assert.ok(await p.evaluate(()=>lab.state().sources>0))
 await p.click('#go');assert.equal(await p.evaluate(()=>lab.state().sources),0)
 await p.evaluate(()=>lab.seek(2.9));await p.click('#go')
 await p.waitForFunction(()=>lab.state().sample.t>3.04)
 await p.click('#skip');await p.click('#skip')
 await p.keyboard.press('w')
 const state=await p.evaluate(()=>lab.state())
 assert.equal(state.events.filter(e=>e==='finish').length,1)
 assert.equal(state.sources,0);assert.equal(state.offset,.2);assert.ok(state.control)
 await p.evaluate(()=>lab.seek(1));assert.ok(await p.evaluate(()=>lab.state().committed))
 await p.evaluate(()=>lab.seek(+document.querySelector('#bar').max-.2))
 await p.click('#go');await p.waitForFunction(()=>lab.state().control)
 assert.equal(await p.evaluate(()=>lab.state().events.filter(x=>x==='finish').length),1)
 }
 report.runs.push(run);await p.close();fs.unlinkSync(file)
}
assert.deepEqual(report.errors,[])
assert.equal(new Set(report.runs.map(r=>r.core)).size,1)
assert.deepEqual(report.runs[0].images,report.runs[2].images)
fs.writeFileSync('evidence/'+(software?'software':'browser')+'.json',JSON.stringify(report,null,2))
console.log('PASS')
}finally{await b.close()}
