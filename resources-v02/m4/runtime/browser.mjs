import {chromium,firefox} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
fs.mkdirSync('evidence',{recursive:true});const engine=process.argv[2]||'msedge',perf=process.argv.includes('--perf')
const browser=engine==='firefox'?await firefox.launch():await chromium.launch({channel:engine,args:['--enable-gpu']})
const report={engine,version:browser.version(),build:JSON.parse(fs.readFileSync("a/manifest.json")).bundle,runs:[],errors:[]}
const sha=x=>createHash('sha256').update(fs.readFileSync(x)).digest('hex')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'RS-M3-'))
const file=h=>h==='b'?path.join(dir,'relocated.html'):h+'/index.html'
fs.copyFileSync('b/index.html',file('b'))
const manifests=['a','b'].map(h=>JSON.parse(fs.readFileSync(h+'/manifest.json')))
assert.equal(manifests[0].bundle,manifests[1].bundle)
try{
for(const h of perf?['a','b']:['a','b','a']){
 const p=await browser.newPage({viewport:{width:1320,height:980}})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
 p.on('request',q=>{if(/^https?:/.test(q.url()))report.errors.push(q.url())})
 assert.equal(sha(file(h)),manifests[+(h==='b')].html)
 await p.goto(pathToFileURL(file(h)).href)
 assert.ok(await p.evaluate(()=>lab.ready))
 if(!perf){
 const row=await p.evaluate(async h=>{
 const get=()=>lab.info(),check=(v,k)=>{if(!v)throw Error(k+' '+JSON.stringify(get()))}
 check(lab.profile.alt===(h==='b'),'profile')
 const result={h,samples:[],faults:[],memory:[],shapes:[]}
 for(const fault of ['missing','ambiguous','lateAudio','blocked']){
 await lab.play({id:'door',fault})
 const v=get();result.faults.push([fault,v.phase,v.reason,v.active])
 check(!v.active,'silent')
 if(['missing','ambiguous'].includes(fault))check(v.phase==='game'&&v.reason.startsWith('error/'),'reject')
 else check(v.phase==='playing','caption fallback')
 lab.cancel();check(get().state.control,'control')
 }
 const delayed=lab.play({id:'door',delay:100});lab.cancel();await delayed
 check(get().state.control&&!get().state.commits.length,'late')
 for(const id of ['gate','giant','door']){
 const stops=id==='gate'?[.1,2.41,4.21,5.81,7.7,9.75]:id==='giant'?[.1,2.31,4.41,7.55]:[.1,3.1,7.01,8.01,10.55]
 for(const t of stops){
 await lab.play({id});lab.seek(t);lab.pause()
 const s=get()
 check(!s.state.control&&!s.active,'pause')
 result.samples.push([id,s.frame,s.lastShot,s.lastFrame,s.cc])
 lab.quality(960);dispatchEvent(new Event('resize'));lab.quality(1280)
 lab.resume();lab.hidden(true)
 check(get().phase==='paused'&&!get().active,'hidden')
 lab.hidden(false);check(get().phase==='playing','resume')
 const n=get().returns;lab.skip();lab.skip()
 check(get().returns===n+1&&get().state.control&&!get().active&&get().state.camera==='host','skip')
 }
 await lab.play({id,archive:true});lab.cancel()
 check(get().state.commits.filter(x=>x===id).length===1,'commit')
 }
 for(let i=0;i<10;i++){
 await lab.play({id:'gate'});lab.seek(4.9);lab.skip()
 const s=get();result.memory.push([s.geometries,s.textures,s.programs,s.active])
 }
 check(new Set(result.memory.slice(1).map(JSON.stringify)).size===1,'memory')
 return result
 },h)
 const prev=await p.evaluate(()=>lab.info().state.x)
 await p.keyboard.press(h==='a'?'d':'ArrowRight')
 assert.ok(await p.evaluate(()=>lab.info().state.x)>prev)
 if(report.runs.length===2)assert.deepEqual(row.samples,report.runs[0].samples)
 console.log(h,row.memory.at(-1),row.samples.length)
 await p.evaluate(async()=>{await lab.play({id:'gate',archive:true});lab.pause();lab.seek(8.36)});await p.locator('canvas').screenshot({path:'evidence/'+engine+'-'+h+'.jpg'});report.runs.push(row)
 }else{
 for(const id of ['gate','door'])for(let i=0;i<4;i++){
 if(!i)await p.reload()
 const row=await p.evaluate(async id=>{
 const gl=document.querySelector('canvas').getContext('webgl2'),ex=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'n/a'
 const start=performance.now()
 await lab.play({id})
 const first=performance.now()-start
 const ts=[performance.now()],fs=[0],callbacks=[]
 let last=0,calls=0,tris=0
 while(performance.now()-start<30000){
 const stamp=await new Promise(requestAnimationFrame),s=lab.info()
 if(s.phase==='game')break
 callbacks.push(stamp);if(stamp<ts[0])continue
 if(s.frame!==last){last=s.frame;ts.push(stamp);fs.push(last)}
 calls=Math.max(calls,s.calls);tris=Math.max(tris,s.triangles)
 }
 const stats=a=>{
 const d=a.slice(1).map((v,i)=>v-a[i]).sort((a,b)=>a-b),q=p=>+d[Math.ceil(p*d.length)-1].toFixed(2)
 return {p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),stall:d.filter(x=>x>=100).length}
 }
 const length=id==='gate'?13:14
 return {resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],gpu,first,id,calls,tris,frames:fs.length,missed:30*length-fs.length,fps:fs.length/length,stats:stats(ts),callback:stats(callbacks),stamps:ts,indices:fs,end:lab.info()}
 },id)
 assert.ok(row.end.state.control&&row.end.reason==='end'&&!row.end.active)
 console.log(h,id,i,row.stats,row.missed)
 report.runs.push({h,i,...row})
 fs.writeFileSync('evidence/'+engine+'-pace.json',JSON.stringify(report))
 }
 }
 await p.close()
}
assert.deepEqual(report.errors,[])
assert.equal(sha('core.js'),manifests[0].core)
}finally{
 fs.writeFileSync('evidence/'+engine+(perf?'-pace':'')+'.json',JSON.stringify(report,null,2))
 await browser.close()
 fs.unlinkSync(file('b'));fs.rmdirSync(dir)
}


