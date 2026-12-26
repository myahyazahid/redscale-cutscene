import fs from 'node:fs'
import {build} from 'esbuild'
const sounds={}
for(const name of ['crash','step','wind','knock','music','guard','outside'])sounds[name]=fs.readFileSync('audio/'+name+'.wav','base64')
const html=fs.readFileSync('test-scenes/view.html','utf8')
for(const id of ['a','b']){
const dir='hosts/'+id
const result=await build({entryPoints:[dir+'/main.js'],bundle:true,minify:true,write:false,plugins:[{name:'embed',setup(b){
 b.onResolve({filter:/sounds\.json$/},()=>({path:'sounds',namespace:'sound'}))
 b.onLoad({filter:/.*/,namespace:'sound'},()=>({contents:JSON.stringify(sounds),loader:'json'}))
}}]})
fs.writeFileSync(dir+'/index.html',html.replace('/*bundle*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')))
}
