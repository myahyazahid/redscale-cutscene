import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage()
await p.goto(pathToFileURL(path.resolve(process.argv[2],'mulai.html')).href)
assert.equal(await p.locator('form').isVisible(),false)
await p.click('#start')
await p.waitForSelector('form',{state:'visible',timeout:20000})
await p.fill('[name=event]','TEST-ONLY')
const [d]=await Promise.all([p.waitForEvent('download'),p.click('form button')])
const answer=JSON.parse((await import('node:fs')).readFileSync(await d.path()))
assert.equal(answer.answers.event,'TEST-ONLY')
assert.ok(answer.duration>=12)
await d.delete()
console.log('Survey UI pass · synthetic answer discarded')
}finally{await browser.close()}
