import {chromium} from 'playwright-core'
import {pathToFileURL,fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('index.html').href)
 const links=await p.locator('a').evaluateAll(nodes=>nodes.map(a=>a.href))
 for(const url of links)assert(fs.existsSync(fileURLToPath(url)),url)
 await p.waitForFunction(()=>document.querySelector('video').duration===60)
 for(const t of [1,14,25,36,47]){
  await p.locator('[data-t="'+t+'"]').click()
  await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.seeking&&v.currentTime>=t&&v.currentTime<t+1&&v.readyState>=2},t)
  await p.evaluate(()=>document.querySelector('video').pause())
 }
 for(const width of [375,1280]){
  await p.setViewportSize({width,height:820})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert(!errors.length)
 fs.writeFileSync('evidence/portal.json',JSON.stringify({browser:b.version(),links:links.length,chapters:5,widths:[375,1280],errors},null,2))
}finally{await b.close()}
