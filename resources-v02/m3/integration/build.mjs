import {build} from 'esbuild'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p),hash=x=>createHash('sha256').update(x).digest('hex')
const bundle=(await build({entryPoints:['app.js'],bundle:true,write:false,minify:true})).outputFiles[0].text
const audio={}
for(const key of ['outside','knock','guard','guardA','crash','music','step','wind']){
 audio[key]=read(key==='guardA'?'../../m2-door-r4/voice/guardA.wav':'../../audio/'+key+'.wav').toString('base64')
}
for(const id of ['a','b']){
 const alt=id==='b'
 const profile={alt,lang:alt?'en':'id',units:alt?100:1,prop:alt?'pad':'lantern',keys:alt?['ArrowLeft','ArrowRight']:['a','d'],rig:['root','chest','head','eye_L','eye_R','arm_L','elbow_L','arm_R','elbow_R','hip_L','knee_L','hip_R','knee_R','shoe_L','shoe_R'].map(n=>alt?'scout.'+n:n)}
 const take=JSON.parse(read('../../m2-door-r4/bake/'+id+'-door.json')).takes.candidate
 const words=alt?['en','B / Tidal rover','The signal','The deep','Behind the door','Skip','Cancel','Mute','Reduced motion','Reach three pads']:['id','A / Dermaga senja','Isyarat di gerbang','Dari kedalaman','Suara di balik pintu','Lewati','Batal','Bisu','Gerak minimal','Capai tiga lentera']
 let html=read('view.html').toString()
 ;['lang','name','gate','giant','door','skip','cancel','mute','reduce','hint'].forEach((key,i)=>html=html.replaceAll('@'+key,words[i]))
 html=html.replace('DATA_HERE',()=>JSON.stringify({profile,audio,take})).replace('CODE_HERE',()=>bundle.replaceAll('</script','<\\/script'))
 fs.writeFileSync(id+'/index.html',html)
 fs.writeFileSync(id+'/manifest.json',JSON.stringify({profile,version:'m3.1.0',core:hash(read('core.js')),bundle:hash(bundle),html:hash(html),bytes:Buffer.byteLength(html)},null,2))
}
