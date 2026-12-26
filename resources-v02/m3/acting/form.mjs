import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:375,height:810}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
for(const mode of ['silent','normal']){
 await p.goto(pathToFileURL('test.html').href)
 await p.selectOption('#prior','Sudah');await p.selectOption('#mode',mode);await p.click('#start')
 for(let i=0;i<5;i++){
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#watch')
  await p.evaluate(()=>{const v=document.querySelector('video');v.currentTime=v.duration-.16})
  await p.waitForSelector('#item:not([hidden])')
  await p.fill('[name=event]','test');await p.fill('[name=emotion]','test')
  await p.selectOption('[name=rating]',{index:6});await p.selectOption('[name=sound]',{index:3})
  await p.click('#item button')
  if(await p.isVisible('#pick')){
   await p.selectOption('[name=choice]','Seri');await p.fill('[name=why]','test');await p.click('#pick button')
  }
 }
 const data=await p.evaluate(async()=>await(await fetch(document.querySelector('a').href)).json())
 assert.equal(data.mode,mode);assert.equal(new Set(data.answers.map(x=>x.clip)).size,5);assert.equal(data.preferences.length,2)
}
assert.deepEqual(errors,[])
fs.writeFileSync('evidence/form.json',JSON.stringify({browser:b.version(),modes:['silent','normal'],test:'simulated form only, responses discarded'},null,2))
}finally{await b.close()}
