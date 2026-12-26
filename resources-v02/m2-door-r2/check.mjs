import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const errors=[],report=[]
try{
 const p=await b.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL('index.html').href)
 await p.reload()
 await p.evaluate(()=>mvp.ready)
 for(const host of ['a','b']){
 await p.selectOption('#host',host)
 const old=JSON.parse(fs.readFileSync('../m2/bake/'+host+'-door.json')).takes.candidate
 const bank=await p.evaluate(()=>mvp.bank())
 for(const mode of ['candidate','acting']){
 const take=bank.takes[mode]
 assert.deepEqual(take.audio,old.audio)
 assert.equal(take.frames.length,421)
 let changes=0
 for(const [i,s] of take.frames.entries()){
 const {pose,...rest}=s,{pose:ref,...prior}=old.frames[i]
 assert.deepEqual(rest,prior)
 for(const [j,a] of pose.entries()){
 if(a.some((v,k)=>v!==ref[j][k])){
 assert.ok(mode==='acting'&&i>=184&&[1,2,5,7,8].includes(j),'joint '+j)
 assert.ok(Math.abs(Math.hypot(...a.slice(3,7))-1)<.00001)
 changes++
 }
 }
 }
 assert.equal(changes>0,mode==='acting')
 await p.selectOption('#version',mode)
 const result=await p.evaluate(async()=>{
 const check=v=>{if(!v)throw Error(JSON.stringify(mvp.info()))}
 const reset=()=>document.querySelector('#reset').click()
 for(const f of [45,275]){
 reset();mvp.seek(f);await mvp.play();mvp.skip()
 const s=mvp.info()
 check(s.soft&&s.world.door==='locked'&&s.world.control&&s.world.camera==='host'&&s.fr===420&&!s.active)
 mvp.skip();check(mvp.info().world.commits===1)
 }
 reset();mvp.seek(249);await mvp.play();mvp.finish(true)
 check(mvp.info().fr===0&&mvp.info().world.door==='closed'&&!mvp.info().active)
 mvp.seek(417);await mvp.play()
 for(let i=0;i<40&&mvp.info().running;i++)await new Promise(resolve=>setTimeout(resolve,50))
 const s=mvp.info()
 check(s.fr===420&&s.world.commits===1&&s.world.control&&!s.active)
 document.activeElement.blur()
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'w'}))
 check(mvp.info().position[2]<s.position[2])
 mvp.advance();const prior=mvp.info()
 await mvp.play(true);mvp.skip()
 check(JSON.stringify(prior.world)===JSON.stringify(mvp.info().world)&&mvp.info().offset===prior.offset)
 document.querySelector('#rollback').click()
 check(!mvp.info().soft&&mvp.info().mode==='original')
 return {skip:[45,275],cancel:true,archive:true,firstInput:true,rollback:true}
 })
 assert.deepEqual(bank.takes.original,old)
 report.push({host,mode,changes,frames:421,...result})
 }
 }
 assert.deepEqual(errors,[])
 console.log(report)
 fs.writeFileSync('evidence/check.json',JSON.stringify(report,null,2))
}finally{await b.close()}

