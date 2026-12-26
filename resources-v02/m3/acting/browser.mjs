import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const report={browser:b.version(),views:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1140,height:860}})
p.on('pageerror',e=>report.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
await p.goto(pathToFileURL('index.html').href)
await p.locator('#play').click()
await p.waitForFunction(()=>document.querySelector('video').currentTime>.26)
await p.locator('#play').click()
for(const id of ['giant','fear','gate']){
 await p.selectOption('#take',id)
 await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
 await p.locator('#marks button').nth(id==='gate'?5:3).click()
 await p.locator('#prev').click();await p.locator('#next').click()
 for(const c of ['main','side','front']){
 await p.selectOption('#cam',c)
 report.views.push([id,c,await p.locator('#clock').textContent()])
 await p.locator('canvas').screenshot({path:'evidence/'+id+'-'+c+'.jpg'})
 }
}
await p.setViewportSize({width:375,height:820})
await p.check('#reduce');await p.check('#mute');await p.selectOption('#speed','.25')
assert(await p.evaluate(()=>document.querySelector('video').muted&&document.querySelector('video').playbackRate===.25&&document.documentElement.scrollWidth<=innerWidth))
assert.deepEqual(report.errors,[])
fs.writeFileSync('evidence/studio.json',JSON.stringify(report,null,2))
}finally{await b.close()}
