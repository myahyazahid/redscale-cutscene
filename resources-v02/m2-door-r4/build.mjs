import fs from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p),sha=b=>createHash('sha256').update(b).digest('hex')
const pack={audio:{},banks:{}}
for(const f of fs.readdirSync('bake').filter(f=>f.endsWith('.json')))pack.banks[f.slice(0,-5)]=JSON.parse(read('bake/'+f))
for(const [key,item] of Object.entries(JSON.parse(read('../audio/index.json')))){
 if(!['music','outside','guard','knock'].includes(key))continue
 const buf=read('../'+item.file);if(sha(buf)!==item.sha256)throw Error(key)
 pack.audio[key]=buf.toString('base64')
}
for(const key of ['guardA','guardControl']){
 const buf=read('voice/'+key+'.wav')
 if(sha(buf)!==JSON.parse(read('voice/index.json'))[key].sha256)throw Error(key)
 pack.audio[key]=buf.toString('base64')
}
const out=await build({entryPoints:['player.js'],bundle:true,minify:true,write:false,plugins:[{name:'media',setup(b){
 b.onResolve({filter:/pack\.json$/},()=>({path:'pack',namespace:'data'}))
 b.onLoad({namespace:'data',filter:/.*/},()=>({contents:JSON.stringify(pack),loader:'json'}))
}}]})
const html=read('view.html').toString().replace('/*bundle*/',()=>out.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('index.html',html)
console.log(sha(html))
