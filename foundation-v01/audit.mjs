import fs from 'node:fs'
import {pathToFileURL,fileURLToPath} from 'node:url'
import path from 'node:path'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const kit=path.resolve(process.argv[3]||'../resources-v01')
const base=pathToFileURL(path.resolve(process.argv[2]||'node_modules/three')+path.sep).href
const T=await import(base+'build/three.module.js')
const {GLTFLoader}=await import(base+'examples/jsm/loaders/GLTFLoader.js')
const {MeshoptDecoder}=await import(base+'examples/jsm/libs/meshopt_decoder.module.js')
const {BVHLoader}=await import(base+'examples/jsm/loaders/BVHLoader.js')
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const report={revision:T.REVISION,checksumCount:0,bvh:0,rigs:{},clips:[]}
for(let line of fs.readFileSync(path.join(kit,'SHA256SUMS'),'utf8').trim().split(/\r?\n/)){
 const [hash,name]=line.split('  '),file=path.join(kit,name)
 if(sha(file)!==hash)throw Error(name)
 report.checksumCount++
 if(name.endsWith('.bvh')){
 const c=new BVHLoader().parse(fs.readFileSync(file,'utf8').replace(/\r/g,'')).clip
 if(!(c.duration>0&&c.tracks.every(t=>t.values.every(Number.isFinite))))throw Error(name)
 report.bvh++
 }
}
const load=async file=>{let b=fs.readFileSync(file);return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')}
const finger=/Finger\d|(?:index|thumb|middle|ring|pinky)_0[123]_/i
const models={rocketbox:path.join(kit,'models/rocketbox-female-adult-02.glb'),kinemiq:'kinemiq/KinemIQ_Mannequin.glb',accad:path.join(kit,'models/studio-accad.glb')}
for(const [rig,file] of Object.entries(models)){
 const model=await load(file),root=model.scene,bones=new Set(),weighted=new Set()
 root.traverse(o=>{if(o.isSkinnedMesh){
 let j=o.geometry.attributes.skinIndex,w=o.geometry.attributes.skinWeight
 o.skeleton.bones.forEach(b=>bones.add(b.name))
 for(let i=0;i<j.count;i++)for(let k=0;k<4;k++)if(w.getComponent(i,k)>0)weighted.add(o.skeleton.bones[j.getComponent(i,k)].name)
 }})
 report.rigs[rig]={joints:bones.size,weightedFingers:[...weighted].filter(n=>finger.test(n)).sort(),sha256:sha(file)}
 const sources=rig==='rocketbox'?['rocketbox/rocketbox-anims-female.glb']:rig==='kinemiq'?fs.readdirSync('kinemiq/GLB').filter(x=>x.endsWith('.glb')).sort().map(n=>'kinemiq/GLB/'+n):[file]
 for(const source of sources)for(const c of (await load(source)).animations){
 const moving=new Set(),missing=new Set()
 for(const tr of c.tracks){
 const name=tr.name.split('.')[0]
 if(!root.getObjectByName(name))missing.add(name)
 if(!tr.values.every(Number.isFinite))throw Error(tr.name)
 if(!weighted.has(name)||!finger.test(name)||!tr.name.endsWith('.quaternion'))continue
 let q=new T.Quaternion().fromArray(tr.values).normalize()
 for(let i=4;i<tr.values.length;i+=4)if(q.angleTo(new T.Quaternion().fromArray(tr.values,i).normalize())>Math.PI/180){moving.add(name);break}
 }
 let mixer=new T.AnimationMixer(root)
 mixer.clipAction(c).play()
 for(let t of [0,.25,.5,.75,.999]){
 mixer.setTime(c.duration*t); root.updateMatrixWorld(true)
 root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(c.name)})
 }
 mixer.stopAllAction();mixer.uncacheRoot(root)
 report.clips.push({rig,source:source===file?'resources-v01/models/studio-accad.glb':source,name:c.name,seconds:+c.duration.toFixed(3),movingFingers:[...moving].sort(),missing:[...missing]})
 }
 console.log(rig,bones.size,report.rigs[rig].weightedFingers.length,report.clips.filter(c=>c.rig===rig&&c.movingFingers.length).map(c=>[c.name,c.movingFingers.length]))
}
console.log('unresolved targets', [...new Set(report.clips.flatMap(c=>c.missing))])
console.log(report.checksumCount,report.bvh,report.clips.length)
fs.writeFileSync('audit.json',JSON.stringify(report,null,2)+'\n')
if(report.checksumCount!==98||report.bvh!==82||report.clips.length!==70||report.clips.some(c=>c.missing.length))process.exitCode=1