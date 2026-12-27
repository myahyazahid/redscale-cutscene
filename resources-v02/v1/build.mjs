import fs from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const sha=x=>createHash('sha256').update(x).digest('hex')
const html=(file,token,js)=>fs.readFileSync(file,'utf8').replace(token,()=>js.replaceAll('</script','<\\/script'))
const bundle=async(entryPoints,plugins=[])=> (await build({entryPoints,bundle:true,minify:true,write:false,plugins})).outputFiles[0].text
const js=await bundle(['../m3/integration/app.js'],[{name:'release',setup(b){
 b.onResolve({filter:/^\.\/core\.js$/},()=>({path:process.cwd().replaceAll('\\','/')+'/runtime/core.js'}))
 b.onResolve({filter:/direction\/scene\.js$/},args=>args.importer.endsWith('clips.js')?{path:process.cwd().replaceAll('\\','/')+'/../m3/acting/scene.js'}:undefined)
}}])
for(const h of ['a','b']){
 const base='../m3/integration/'+h+'/'
 const old=fs.readFileSync(base+'index.html','utf8')
 const page=old.slice(0,old.lastIndexOf('<script>')).replace('Redscale M3','Redscale 1.0.0').replace('RED / M3','RED / V1')+'<script>'+js.replaceAll('</script','<\\/script')+'</script></html>'
 fs.mkdirSync('runtime/'+h,{recursive:true})
 fs.writeFileSync('runtime/'+h+'/index.html',page)
 const m=JSON.parse(fs.readFileSync(base+'manifest.json'))
 Object.assign(m,{version:'1.0.0',core:sha(fs.readFileSync('runtime/core.js')),bundle:sha(js),html:sha(page),bytes:Buffer.byteLength(page)})
 fs.writeFileSync('runtime/'+h+'/manifest.json',JSON.stringify(m,null,2))
}
fs.writeFileSync('video/index.html',html('hybrid.html','/*JS*/',await bundle(['hybrid-app.js'])))
fs.copyFileSync('../m3/acting/media/gate.mp4','video/gate.mp4')
fs.copyFileSync('../licenses/three.txt','runtime/three.txt')
fs.copyFileSync('../licenses/three.txt','video/three.txt')

