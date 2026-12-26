import fs from 'node:fs'
import {build} from 'esbuild'
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p))
const data={A:json('../m0/a/manifest.json').scenes,B:json('../m0/b/manifest.json').scenes,sounds:{}}
for(const [k,a] of Object.entries(json('../audio/index.json')))data.sounds[k]=fs.readFileSync('../'+a.file,'base64')
const result=await build({entryPoints:['lab.js'],bundle:true,minify:true,write:false,plugins:[{name:'media',setup(b){
 b.onResolve({filter:/pack\.json$/},()=>({path:'pack',namespace:'media'}))
 b.onLoad({filter:/.*/,namespace:'media'},()=>({contents:JSON.stringify(data),loader:'json'}))
}}]})
fs.writeFileSync('index.html',read('view.html').replace('/*bundle*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')))
if(fs.existsSync('rig-view.html')){
 const rig={motion:json('evidence/motion.json'),rigs:json('evidence/rigs.json')}
 for(const name in rig.rigs)rig.rigs[name].cloud=json('evidence/'+name+'-points.json')
 fs.writeFileSync('rig.html',read('rig-view.html').replace('/*data*/',()=>JSON.stringify(rig)))
}
