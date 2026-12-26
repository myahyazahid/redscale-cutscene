import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {preview,names,schedule} from './revision.js'
import {guard} from './state.js'
const hash=b=>createHash('sha256').update(b).digest('hex')
const report={html:hash(fs.readFileSync('index.html')),errors:[],results:[]}
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
for(const host of ['a','b']){
 const page=await browser.newPage({viewport:{width:1152,height:900}})
 page.on('pageerror',e=>report.errors.push(e.message))
 const spec=JSON.parse(fs.readFileSync('../m0/'+host+'/manifest.json')).scenes
 for(const id of ['bridge','door']){
 await page.goto(pathToFileURL('index.html').href)
 await page.reload()
 await page.evaluate(()=>mvp.ready)
 await page.selectOption('#host',host);await page.selectOption('#scene',id)
 const bank=await page.evaluate(()=>mvp.bank())
 assert.equal(bank.id,id);assert.equal(bank.host,host)
 assert.deepEqual(bank,JSON.parse(fs.readFileSync('bake/'+host+'-'+id+'.json')))
 const {renderAt}=preview(spec[id])
 let samples=0
 for(const v of names){
 const t=bank.takes[v]
 assert.equal(guard(bank,t),'ok')
 assert.deepEqual(t.audio,schedule(spec[id],['sound','candidate','wide'].includes(v)))
 for(let i=0;i<t.frames.length;i++){
 const x=JSON.parse(JSON.stringify(renderAt(i,v),(_,n)=>typeof n==='number'?+n.toFixed(7):n))
 assert.deepEqual(t.frames[i],x);samples++
 }
 }
 const negatives=[]
 for(const [reason,change] of [
 ['jump',a=>a.frames[122].pose[0][1]+=.46],
 ['caption',a=>a.frames[100].cc='Spoiler'],
 ['reveal',a=>a.frames[58].props[0]=123],
 ['terminal',a=>a.frames.pop()],
 ['number',a=>a.frames[12].camera[3]=NaN],
 ['audio',a=>a.audio[0].at=-1]]){
 const damaged=structuredClone(bank.takes.candidate);change(damaged)
 assert.equal(guard(bank,damaged),reason);negatives.push(reason)
 }
 const result={id,host,samples,negatives,cases:[]}
 const pixel=async v=>page.evaluate(async v=>{
 mvp.select(v);mvp.seek(260)
 const gl=document.querySelector('canvas').getContext('webgl2'),data=new Uint8Array(960*540*4)
 gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,data)
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].join('-')
 },v)
 const parent=await pixel('original')
 assert.notEqual(parent,await pixel('candidate'))
 await page.click('#rollback')
 assert.equal((await page.evaluate(()=>mvp.info())).mode,'original')
 assert.equal(parent,await pixel('original'));result.rollback=true
 await page.selectOption('#version','candidate')
 for(const frame of id==='bridge'?[60,120]:[100,250]){
 for(const op of ['skip','cancel']){
 await page.click('#reset')
 const state=await page.evaluate(async([f,op])=>{
 mvp.seek(f);await mvp.play()
 const running=mvp.info()
 if(op==='skip'){mvp.skip();mvp.skip()}else mvp.finish(true)
 return [running,mvp.info()]
 },[frame,op])
 const [running,end]=state
 assert.equal(running.world.control,false);assert.ok(running.active>0)
 assert.equal(end.world.camera,'host');assert.ok(end.world.control)
 assert.equal(end.active,0);assert.equal(end.world.commits,op==='skip'?1:0)
 assert.equal(end.fr,op==='skip'?spec[id].duration*30:0)
 assert.equal(end.world.bridge,id==='bridge'&&op==='skip'?'broken':'intact')
 assert.equal(end.world.door,id==='door'&&op==='skip'?'locked':'closed')
 if(op==='skip'){
 await page.keyboard.press('w')
 const input=await page.evaluate(()=>mvp.info())
 assert.equal(input.offset,.2)
 assert.ok(id==='bridge'?input.position[0]>end.position[0]:input.position[2]<end.position[2])
 const archive=await page.evaluate(async()=>{
 mvp.advance();const before=mvp.info();await mvp.play(true);mvp.skip();return [before,mvp.info()]})
 assert.deepEqual(archive[0].world,archive[1].world);assert.equal(archive[1].active,0)
 assert.equal(archive[1].world.reward,1)
 }
 result.cases.push({op,frame,ending:end.world,archiveTest:op==='skip'})
 }
 }
 for(const condition of ['mute','long']){
 await page.click('#reset');await page.selectOption('#condition',condition)
 const res=await page.evaluate(async()=>{mvp.seek(120);await mvp.play();const {active}=mvp.info();mvp.finish(true);return active})
 assert.equal(res===0,condition==='mute')
 }
 await page.selectOption('#condition','full')
 await page.click('#reset')
 const finish=await page.evaluate(async()=>{
 mvp.seek(mvp.bank().seconds*30-8);await mvp.play()
 while(mvp.info().running)await new Promise(requestAnimationFrame)
 return mvp.info()
 })
 assert.equal(finish.phase,'complete');assert.equal(finish.world.commits,1);assert.equal(finish.active,0)
 result.naturalEnd=finish.world
 console.log(host,id,samples,'PASS')
 report.results.push(result)
 }
 await page.close()
}
assert.deepEqual(report.errors,[])
fs.writeFileSync('evidence/test.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
