import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL,fileURLToPath} from 'node:url'
const browser=await chromium.launch({channel:'msedge'})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>{if(!r.url().endsWith('mp4'))errors.push(r.url())})
 await page.goto(pathToFileURL('index.html').href)
 const report={browser:browser.version(),links:[],viewports:[],videos:[]}
 for(const link of await page.locator('a').evaluateAll(nodes=>nodes.map(n=>n.href))){
  assert(fs.existsSync(fileURLToPath(link))); report.links.push(link.split('/m3/').at(-1))
 }
 assert(!await page.locator('video').isVisible())
 await page.locator('summary').click()
 for(const width of [375,1366]){
  await page.setViewportSize({width,height:800})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  report.viewports.push(width)
 }
 for(const button of await page.locator('nav button').all()){
  await button.click()
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1,null,{timeout:5000})
  const [video,poster,duration]=await page.evaluate(()=>{const v=document.querySelector('video');return [v.src,v.poster,v.duration]})
  for(const file of [video,poster])assert(fs.existsSync(fileURLToPath(file)))
  report.videos.push([video.split('/m3/').at(-1),duration])
 }
 assert.equal(report.videos.length,8);assert.deepEqual(errors,[])
 fs.writeFileSync('smoke.json',JSON.stringify(report,null,2))
 console.log(report)
}finally{await browser.close()}
