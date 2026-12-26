import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const base=pathToFileURL(process.argv[2]+'/').href
const T=await import(base+'build/three.module.js')
const {GLTFLoader}=await import(base+'examples/jsm/loaders/GLTFLoader.js')
const {MeshoptDecoder}=await import(base+'examples/jsm/libs/meshopt_decoder.module.js')
const {BVHLoader}=await import(base+'examples/jsm/loaders/BVHLoader.js')
let report={}
for(let file of fs.readdirSync('models')){
 let data=fs.readFileSync('models/'+file)
 let g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 let mesh=[],bones=new Set(),digits=new Set(),morphs=new Set()
 g.scene.traverse(o=>{if(o.isSkinnedMesh){
 mesh.push(o)
 for(let b of o.skeleton.bones)bones.add(b.name)
 const index=o.geometry.attributes.skinIndex,w=o.geometry.attributes.skinWeight
 for(let i=0;i<index.count;i++)for(let k=0;k<4;k++)if(w.getComponent(i,k)>0){
 const b=o.skeleton.bones[index.getComponent(i,k)]
 if(/finger/i.test(b.name))digits.add(b.name)}
 for(let key of Object.keys(o.morphTargetDictionary||{}))morphs.add(key)
 }})
 const clips={}
 for(let c of g.animations){
 const mixer=new T.AnimationMixer(g.scene);mixer.clipAction(c).play()
 let a=[]
 for(let t of [0,.25,.5,.75,.99]){
 mixer.setTime(t*c.duration);g.scene.updateMatrixWorld(true);let box=new T.Box3().setFromObject(g.scene,true)
 if(!box.min.toArray().every(Number.isFinite))throw Error('NaN')
 a.push(box.min.y.toFixed(3))
 }
 clips[c.name]={duration:c.duration,minY:a}
 mixer.stopAllAction()
 }
 console.log(file,bones.size,digits.size,morphs.size,clips)
 report[file]={bones:[...bones],weightedFingers:[...digits],morphs:[...morphs],clips}
}
let raw=[]
for(let n of fs.readdirSync('mocap')){
 let b=new BVHLoader().parse(fs.readFileSync('mocap/'+n,'utf8').replace(/\r+/g,''))
 let valid=b.clip.duration>0 && b.clip.tracks.every(t=>t.values.every(Number.isFinite))
 if(!valid)throw Error(n)
 raw.push({file:n,seconds:b.clip.duration})
}
console.log(raw.length)
fs.writeFileSync('inspection.json',JSON.stringify({three:T.REVISION,report,raw},null,2))
