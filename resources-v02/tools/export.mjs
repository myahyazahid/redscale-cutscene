import fs from 'node:fs'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {actor} from '../characters/actor.js'
import {pose} from '../animations/pose.js'
import {sets,set} from '../environments/sets.js'
import {tree,chair} from '../props/kit.js'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
async function save(path,scene,animations=[]){
 const bin=await new GLTFExporter().parseAsync(scene,{binary:true,animations})
 const model=await new GLTFLoader().parseAsync(bin,'')
 if(model.animations.length!==animations.length)throw Error(path)
 const mixer=new T.AnimationMixer(model.scene)
 for(const clip of model.animations){
 mixer.clipAction(clip).play()
 for(const t of [0,.25,.5,.75,.999]){
 mixer.setTime(clip.duration*t);model.scene.updateMatrixWorld(true)
 model.scene.traverse(n=>{if(!n.matrixWorld.elements.every(Number.isFinite))throw Error(path)})
 }
 mixer.stopAllAction()
 }
 fs.writeFileSync(path,Buffer.from(bin))
}
for(const id of sets){const scene=new T.Scene();set(scene,id);await save('environments/'+id+'.glb',scene)}
for(const id of ['chair','pine']){const s=new T.Scene();if(id==='chair')chair(s,0,0);else tree(s,0,0,4);await save('props/'+id+'.glb',s)}
for(const alt of [false,true]){
 const s=new T.Scene(),p=actor(s,alt),clips=[]
 let j=0;p.traverse(n=>{if(n!==p&&!/^(hip|arm|spine|head|eye)/.test(n.name))n.name+=++j})
 for(const [name,b,d] of [['run_stop_turn',true,12],['listen_retreat',false,14]]){
 const times=Array.from({length:d*30+1},(_,i)=>i/30),tracks=[]
 p.traverse(n=>{
 if(!n.isGroup&&!n.name.startsWith('eye'))return
 for(const key of ['position','quaternion','scale']){
 const values=times.flatMap(t=>{pose(p,t,b,'clean');return n[key].toArray()})
 const size=n[key].toArray().length
 if(values.every((v,i)=>v===values[i%size]))continue
 const Track=key==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
 tracks.push(new Track(n.name+'.'+key,times,values))
 }
 })
 clips.push(new T.AnimationClip(name,d,tracks))
 }
 pose(p,0,false,'clean');await save('characters/'+p.name+'.glb',s,clips)
}
console.log('12 GLB round trips complete')
