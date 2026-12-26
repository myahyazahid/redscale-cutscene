import fs from 'node:fs'
import {preview} from './revision.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import * as T from 'three'
import {OBB} from 'three/addons/math/OBB.js'
const report=[]
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
try{
const page=await browser.newPage()
await page.goto(pathToFileURL('index.html').href)
await page.reload()
await page.evaluate(()=>mvp.ready)
for(const host of ['a','b']){
 const spec=JSON.parse(fs.readFileSync('../m0/'+host+'/manifest.json')).scenes.bridge
 const {renderAt,boots}=preview(spec)
 await page.selectOption('#host',host)
 await page.selectOption('#scene','bridge')
 const bank=await page.evaluate(()=>mvp.bank())
 let drift=0,minY=Infinity,last=[],hits=0
 for(let f=0;f<=600;f++){
 const frame=renderAt(f,'candidate')
 assert.deepEqual(JSON.parse(JSON.stringify(frame,(_,n)=>typeof n==='number'?+n.toFixed(7):n)),bank.takes.candidate.frames[f])
 const boxes=boots.map((o,i)=>{
 o.updateWorldMatrix(true,false)
 const v=o.localToWorld(new T.Vector3(0,-.5,0))
 if(frame.stance[i]&&last[i])drift=Math.max(drift,v.distanceTo(last[i]))
 last[i]=frame.stance[i]?v:null
 minY=Math.min(minY,new T.Box3().setFromObject(o).min.y)
 return new OBB(o.getWorldPosition(new T.Vector3()),o.getWorldScale(new T.Vector3()).multiplyScalar(.5),new T.Matrix3().setFromMatrix4(new T.Matrix4().extractRotation(o.matrixWorld)))
 })
 if(boxes[0].intersectsOBB(boxes[1]))hits++
 }
 console.log({host,drift,hits,minY})
 assert.ok(hits===0&&drift<.0001&&minY>.0159)
 const result=await page.evaluate(async()=>{
 const check=(v)=>{if(!v)throw Error(JSON.stringify(mvp.info()))}
 for(const n of [30,320,500]){
 document.querySelector('#reset').click()
 mvp.seek(n);await mvp.play();mvp.skip()
 const s=mvp.info()
 check(s.fr===600&&s.world.control&&s.world.camera==='host'&&s.world.route==='east'&&s.active===0)
 mvp.skip();check(mvp.info().world.commits===1)
 }
 document.querySelector('#reset').click();mvp.seek(350);await mvp.play();mvp.finish(true)
 check(mvp.info().fr===0&&mvp.info().world.bridge==='intact'&&!mvp.info().active)
 document.querySelector('#scene').blur();document.querySelector('#host').blur()
 mvp.seek(597);await mvp.play();// Web Audio can resume after the wall-clock timer. Wait for the terminal tick.
 const until=performance.now()+3000
 while(mvp.info().running&&performance.now()<until)await new Promise(resolve=>setTimeout(resolve,25))
 const s=mvp.info()
 check(s.fr===600&&s.world.commits===1&&s.world.control&&!s.active)
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'w'}))
 check(mvp.info().position[0]>s.position[0])
 mvp.advance();const prev=mvp.info()
 await mvp.play(true);mvp.skip()
 check(JSON.stringify(prev.world)===JSON.stringify(mvp.info().world)&&mvp.info().offset===prev.offset)
 document.querySelector('#rollback').click()
 check(mvp.bank().seconds===12&&mvp.info().fr===0)
 return {end:s.position,firstInput:prev.position,skip:[30,320,500],rollback:12,cancel:true,archive:true}
 })
 assert.deepEqual(await page.evaluate(()=>mvp.bank().takes.candidate),JSON.parse(fs.readFileSync('../m2/bake/'+host+'-bridge.json')).takes.candidate)
 report.push({host,drift,hits,minY,frames:601,...result})
}
fs.writeFileSync('evidence/check.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
