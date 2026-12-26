import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {variations} from './scene.js'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const p=await b.newPage({viewport:{width:1120,height:900}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
const report={browser:b.version(),errors,tests:[],replays:[]}
try{
 await p.goto(pathToFileURL('rig.html').href)
 for(const key of await p.locator('#source option').evaluateAll(o=>o.map(a=>a.value))){
 await p.selectOption('#source',key)
 assert.ok((await p.locator('output').innerText()).length>0)
 await p.locator('canvas').screenshot({path:'evidence/'+key.split('.')[0]+'.jpg'})
 if(!key.endsWith('.bvh'))for(const axis of ['Y','Z','X']){
 await p.selectOption('#axis',axis);await p.locator('canvas').screenshot({path:'evidence/'+key+'-'+axis+'.jpg'})
 }
 }
 await p.goto(pathToFileURL('index.html').href)
 await p.evaluate(()=>m1.ready)
 for(const host of ['A','B'])for(const [id,variants] of Object.entries(variations)){
 for(const v of variants){
 const res=await p.evaluate(([id,v,h])=>{
 m1.configure(id,v,0,false,h)
 m1.draw(122)
 const result=m1.info()
 const canvas=document.querySelector('#image'),ctx=canvas.getContext('2d')
 const sum=()=>ctx.getImageData(0,0,960,540).data.reduce((n,a)=>n+a,0)
 const check=sum();m1.draw(15);m1.draw(122)
 if(sum()!==check)throw Error('non-deterministic')
 return result
 },[id,v,host])
 assert.equal(res.hits.length,+(v==='pop'))
 report.tests.push({id,v,host,...res})
 }
 }
 await p.evaluate(()=>m1.configure('bridge','pop',2,true))
 await p.click('#findings button:nth-child(5)')
 assert.equal(await p.evaluate(()=>m1.info().fr),122)
 await p.click('#prev');assert.equal(await p.evaluate(()=>m1.info().fr),121)
 await p.click('#next')
 await p.selectOption('#rate','.25');await p.click('#play')
 await p.waitForFunction(()=>m1.info().fr>122&&m1.info().sources>0)
 await p.check('#mute');await p.waitForFunction(()=>m1.info().playing&&!m1.info().sources)
 await p.click('#play')
 report.pixels=await p.evaluate(()=>{
 function compare(mode,f,cc=true){
 document.querySelector('#cc').checked=cc
 m1.configure('door',mode)
 m1.draw(f)
 return document.querySelector('#image').getContext('2d').getImageData(0,0,960,540).data
 }
 function diff(a,b){
 let n=0
 for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>20)n++
 return n
 }
 const base=compare('clean',233)
 const mean=a=>a.reduce((n,v,i)=>n+(i%4===3?0:v),0)/(960*540*3)
 const sh=m1.getLab().scene.getObjectByName('shadow1')
 const settings=[['clean',59],['early',59],['clean',60],['early',60]]
 const imgs=settings.map(([v,f])=>compare(v,f))
 const reference=compare('clean',210,false),lab=m1.getLab()
 const hide=lab.scene.getObjectByName('shadow1')
 hide.material.visible=false;m1.draw(210)
 const without=document.querySelector('#image').getContext('2d').getImageData(0,0,960,540).data
 const text=compare('long',210)
 let covered=0
 for(let i=0;i<reference.length;i+=4)if(Math.abs(reference[i]-without[i])>20&&Math.abs(reference[i]-text[i])>10)covered++
 return {early59:diff(imgs[0],imgs[1]),early60:diff(imgs[2],imgs[3]),shadowPixels:diff(reference,without),covered,
 meanClean:mean(base),meanDark:mean(compare('dark',233)),longCaptionPixels:diff(base,compare('long',233))}
 })
 assert.equal(report.pixels.early59,0);assert.ok(report.pixels.early60>0&&report.pixels.shadowPixels>0)
 for(const h of ['a','b']){
 await p.goto(pathToFileURL('../m0/'+h+'/index.html').href)
 await p.evaluate(()=>lab.ready)
 for(const id of ['bridge','door']){
 await p.selectOption('#set',id)
 const result=await p.evaluate(()=>{
 lab.finish()
 const before=lab.state()
 for(const t of [1,4,2])lab.seek(t)
 const inspect=lab.state();lab.finish();lab.finish()
 const after=lab.state()
 return {before:before.events,inspect:inspect.events,after:after.events,committed:after.committed,sources:after.sources}
 })
 assert.deepEqual(result.before,['finish']);assert.deepEqual(result.inspect,result.after);assert.deepEqual(result.before,result.after)
 assert.equal(result.sources,0);assert.ok(result.committed)
 report.replays.push({h,id,result})
 }
 }
 assert.deepEqual(errors,[])
 console.log(report.tests.length,report.pixels)
 fs.writeFileSync('evidence/browser.json',JSON.stringify(report,null,2))
}finally{await b.close()}
