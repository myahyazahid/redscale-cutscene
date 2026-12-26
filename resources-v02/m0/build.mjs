import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {compile} from './contract.js'
const read=f=>fs.readFileSync(f),json=f=>JSON.parse(read(f)),hash=b=>createHash('sha256').update(b).digest('hex')
const audio=json('../audio/index.json'),raw=json('../test-scenes/scenes.json')
const sounds={},durations={}
for(const [k,a] of Object.entries(audio)){
 const b=read('../'+a.file)
 if(hash(b)!==a.sha256)throw Error(k)
 sounds[k]=b.toString('base64');durations[k]=a.seconds
}
const src=['view.html','build.mjs','contract.js','player.js','../animations/pose.js','../cinematography/camera.js','../props/kit.js','../environments/sets.js','../lighting/presets.js','../vfx/dust.js','../characters/actor.js','../test-scenes/scenes.json','../error-dataset/cases.json','../package-lock.json','../audio/index.json']
const inputs=Object.fromEntries(src.map(f=>[f,hash(read(f))]))
const core=hash(JSON.stringify(inputs))
for(const h of ['a','b']){
 const host=h.toUpperCase(),entry=h+'/main.js',scenes={}
 for(const [id,s] of Object.entries(raw))scenes[id]=compile(id,s,host,durations)
 const pack={host,core,hash:hash(core+hash(read(entry))),scenes,durations}
 const result=await build({entryPoints:[entry],bundle:true,minify:true,write:false,plugins:[{name:'embed',setup(b){
 b.onResolve({filter:/bundle\.json$/},()=>({path:'pack',namespace:'embed'}))
 b.onLoad({filter:/.*/,namespace:'embed'},()=>({contents:JSON.stringify({...pack,sounds}),loader:'json'}))
 }}]})
 const html=read('view.html').toString().replace('/*bundle*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
 fs.writeFileSync(h+'/index.html',html)
 fs.writeFileSync(h+'/manifest.json',JSON.stringify({...pack,inputs:{...inputs,[entry]:hash(read(entry))},htmlHash:hash(html),bytes:Buffer.byteLength(html),audio},null,2))
}
