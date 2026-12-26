import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto(pathToFileURL('inspect.html').href)
for(const [path,count,name] of [['../resources-v01/models/rocketbox-female-adult-02.glb',10,'face'],['animations/Elated_ID.bvh',1,'motion'],['characters/guard.glb',2,'guard']]){
await p.setInputFiles('input[type=file]',path)
await p.waitForFunction(n=>document.querySelector('select').length===n,count,{timeout:12000})
if(count===10)await p.selectOption('select','surprise')
await p.locator('canvas').screenshot({path:'evidence/'+name+'.jpg'})
console.log(path,count)
}
}finally{await b.close()}
