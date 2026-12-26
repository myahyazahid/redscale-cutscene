const path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(process.argv[2]||'node_modules')+'/playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:900,height:670}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
for(const [k,file] of ['review.html','../resources-v01/preview.html'].entries()){
 await page.goto(pathToFileURL(path.resolve(__dirname,file)).href)
 for(let i=0;i<3;i++){
 const n=(k?[10,0,0]:[25,35,10])[i]
 if(i)await page.selectOption(k?'#model':'#rig',{index:i})
 await page.waitForFunction(({n,i,k})=>document.querySelectorAll('#clip option').length===n && (n?document.querySelector('#time').textContent.includes('/'):(i===1?document.querySelector('#status').textContent.includes('80'):document.querySelector('#status').textContent.includes('Table'))),{n,i,k},{timeout:14000}).catch(e=>{throw Error(e.message+errors.join(' '))})
 console.log(file,i,n,await page.locator('#time').innerText())
 if(!k){
 await page.locator('#play').click()
 await page.locator('#at').evaluate(s=>{s.value=Number(s.max)*.48;s.dispatchEvent(new Event('input'))})
 await page.screenshot({path:'sample'+i+'.png'})
 await page.selectOption('#focus',{index:1});await page.selectOption('#angle',{index:1});await page.check('#bones')
 await page.screenshot({path:'hand'+i+'.png'})
 await page.uncheck('#bones');await page.selectOption('#focus',{index:0});await page.selectOption('#angle',{index:0});await page.locator('#play').click()
 }
 }
}
if(errors.length)throw Error(errors.join('\n'))
console.log('OK',browser.version())
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})