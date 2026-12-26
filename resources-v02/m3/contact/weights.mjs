import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const baseline=JSON.parse(fs.readFileSync('../../m1/evidence/rigs.json'))
const evidence={}
const zone=n=>/Finger[0-4]2$|^(thumb|middle|ring|index|pinky)_03_/i.test(n)?'pad':/Finger\d|^(thumb|middle|ring|index|pinky)_0[12]_/i.test(n)?'joint':/hand/i.test(n)?'palm':/forearm|lowerarm/i.test(n)?'elbow':/foot|toe/i.test(n)?'foot':null
const palette={pad:'#fdad4e',joint:'#ed7970',palm:'#34ddd6',elbow:'#95c489',foot:'#87aaff'}
for(const [key,row] of Object.entries(baseline)){
 const buf=fs.readFileSync('../'+row.file),sha=createHash('sha256').update(buf).digest('hex')
 const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
 const meshes=[]
 scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
 for(const m of meshes)m.skeleton.pose()
 const animationFile={rocket:'rocketbox/rocketbox-anims-female.glb',kin:'kinemiq/GLB/Action_pick_up_from_a_table.glb'}[key]
 let motion=sha
 if(animationFile){
 const bin=fs.readFileSync('../../../foundation-v01/'+animationFile)
 motion=createHash('sha256').update(bin).digest('hex')
 const group=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length),'')
 animations.push(...group.animations)
 }
 const take=animations.find(a=>/drink|pick_up_from_a_table|pickupbox/i.test(a.name))
 assert(take);const prior=meshes.flatMap(m=>m.skeleton.bones.map(b=>b.quaternion.clone()));if(take){
 const mixer=new T.AnimationMixer(scene)
 mixer.clipAction(take).play();mixer.setTime(.45*take.duration)
 }
 scene.updateMatrixWorld(true)
 const moved=meshes.flatMap(m=>m.skeleton.bones).filter((b,i)=>b.quaternion.angleTo(prior[i])>.001).length;assert(moved>5);const scan=(bad=false)=>{
 const weighted=new Set(),zones=[],points=[]
 let invalid=0
 for(const [mi,m] of meshes.entries()){
 const {skinIndex:j,skinWeight:attr}=m.geometry.attributes,w=bad?attr.clone():attr
 const groups={}
 for(let i=0;i<w.count;i++){
 let sum=0,best=0,tag
 for(let k=0;k<4;k++){
 const bone=m.skeleton.bones[j.getComponent(i,k)]
 const z=zone(bone.name)
 if(bad&&(z==='pad'||z==='joint'))w.setComponent(i,k,0)
 const a=w.getComponent(i,k)
 if(!Number.isFinite(a)||a<0)invalid++
 if(a>0&&(z==='pad'||z==='joint'))weighted.add(bone.name)
 sum+=a
 if(a>best){best=a;tag=z}
 }
 if(Math.abs(sum-1)>.002)invalid++
 if(tag){
 ;(groups[tag]??=[]).push(i)
 if(!bad){
 const v=m.localToWorld(m.getVertexPosition(i,new T.Vector3()))
 assert(Number.isFinite(v.length()))
 points.push({v,tag})
 }
 }
 }
 zones.push({mi,name:m.name,groups})
 }
 return {weighted:weighted.size,invalid,eligible:weighted.size>=30&&!invalid,zones,points}
 }
 const {points,zones,...stats}=scan()
 const bad=scan(true)
 if(key==='accad')assert(!stats.eligible)
 else {assert(stats.eligible,key+JSON.stringify(stats));assert(!bad.eligible&&bad.invalid>0)}
 const bounds=new T.Box3().setFromPoints(points.map(p=>p.v))
 const center=bounds.getCenter(new T.Vector3()),scale=530/Math.max(...bounds.getSize(new T.Vector3()).toArray())
 const dots=points.sort((a,b)=>a.v.z-b.v.z).map(({v,tag})=>'<circle cx="'+(320+(v.x-center.x)*scale).toFixed(1)+'" cy="'+(300-(v.y-center.y)*scale).toFixed(1)+'" r="1.15" fill="'+palette[tag]+'"/>').join('')
 fs.writeFileSync('evidence/'+key+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 600"><rect width="640" height="600" fill="#101d26"/>'+dots+'</svg>')
 fs.writeFileSync('evidence/'+key+'-indices.json',JSON.stringify(zones))
 evidence[key]={sha,motion,moved,matchM1:sha===row.sha256,clip:take?.name??'bind',sample:take?.duration*.45||0,vertices:points.length,...stats,zeroedCopy:{weighted:bad.weighted,invalid:bad.invalid,eligible:bad.eligible}}
 console.log(key,evidence[key])
}
fs.writeFileSync('evidence/weights.json',JSON.stringify(evidence,null,2))

