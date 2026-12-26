import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage()
 await p.goto(pathToFileURL('review.html').href)
 assert.equal(await p.locator('tbody tr').count(),12)
 const payload={name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
 code:Object.keys(JSON.parse(fs.readFileSync('evidence/conditions.json')))[0],run:'synthetic',hidden:false,answers:{event:'TEST',change:'',evidence:'',next:'',unclear:''}}))}
 await p.setInputFiles('#files',[payload,payload])
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('1 respons · 1'))
 const ratings=p.locator('article select')
 for(const i of [0,1,2])await ratings.nth(i).selectOption(i===2?'tidak':'benar')
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
 const report=JSON.parse(fs.readFileSync(await d.path()))
 assert.equal(report.records.length,1);assert.equal(report.summary[0][4],1)
 await d.delete();console.log('Rekap dan deduplikasi OK. Respons sintetis dibuang.')
}finally{await b.close()}
