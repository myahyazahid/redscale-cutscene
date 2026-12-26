import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const files={rocket:'../../resources-v01/models/rocketbox-female-adult-02.glb',kin:'../../foundation-v01/kinemiq/KinemIQ_Mannequin.glb',accad:'../../resources-v01/models/studio-accad.glb'}
const aliases={pelvis:'hips pelvis',head:'head',shoulder:'shoulder clavicle',upperArm:'arm upperarm',elbow:'forearm lowerarm',hand:'hand',hip:'upleg thigh',knee:'leg calf',foot:'foot',toe:'toebase toe0 ball',thumb:'thumb01 finger0'}
function role(name){
 let s=name.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(x=>x&&!/^bip\d+|^mixamorig$|^rig$/.test(x))
 let sides=s.filter(x=>['l','r','left','right'].includes(x)).map(x=>x[0])
 if(new Set(sides).size>1)return null
 let k=s.filter(x=>!['l','r','left','right'].includes(x)).join('')
 const match=Object.keys(aliases).find(a=>aliases[a].split(' ').includes(k))
 return match?(sides.length?sides[0]+'.':'')+match:null
}
for(const [n,v] of [['mixamorig:LeftForeArm','l.elbow'],['rig.hand.R','r.hand'],['LeftHand.R',null],['Bip01 L Calf','l.knee'],['hand_l','l.hand'],['foo',null]])assert.equal(role(n),v)
const all={}
const vec=(o)=>o.getWorldPosition(new T.Vector3()).toArray()
const round=n=>+n.toFixed(7)
for(const [name,file] of Object.entries(files)){
 const b=fs.readFileSync(file)
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const scene=gltf.scene,meshes=[]
 scene.traverse(n=>{if(n.isSkinnedMesh)meshes.push(n)})
 for(const m of meshes)m.skeleton.pose()
 scene.updateMatrixWorld(true)
 const bones=[...new Set(meshes.flatMap(m=>m.skeleton.bones))]
 const unique=new Set()
 const record=bones.map(o=>{
 const raw=gltf.parser.json.nodes[gltf.parser.associations.get(o).nodes].name
 const semantic=role(raw)
 if(semantic){assert(!unique.has(semantic));unique.add(semantic)}
 return {raw,loaded:o.name,parent:o.parent.name,role:semantic,local:o.position.toArray(),bindWorld:vec(o),direct:0,helper:/leaf|tospine/i.test(raw),twist:/twist|roll/i.test(raw)}
 })
 const skinned=(m,i)=>m.localToWorld(m.getVertexPosition(i,new T.Vector3()))
 let badWeights=0,vertexCount=0
 for(const m of meshes){
 const {skinWeight:w,skinIndex:j}=m.geometry.attributes
 vertexCount+=w.count
 for(let i=0;i<w.count;i++){
 let sum=0
 for(let k=0;k<4;k++){
 const a=w.getComponent(i,k),index=j.getComponent(i,k)
 sum+=a
 if(a<0||!Number.isFinite(a)||index>=m.skeleton.bones.length)badWeights++
 if(a>0) record[bones.indexOf(m.skeleton.bones[index])].direct++
 }
 if(Math.abs(sum-1)>.002)badWeights++
 }
 }
 const starts=meshes.map(m=>Array.from({length:m.geometry.attributes.position.count},(_,i)=>skinned(m,i)))
 const clouds=[]
 for(const [ix,o] of bones.entries()){
 const r=record[ix],q=o.quaternion.clone(),results=[]
 const chain=new Set();o.traverse(n=>chain.add(n))
 for(const axis of ['X','Y','Z']){
 o['rotate'+axis](Math.PI/18);o.updateWorldMatrix(true,true)
 const child=o.children.find(c=>c.isBone)
 const distal=child?vec(child).map(round):null
 let moved=0,outside=0,peak=0,points=[]
 for(const [mi,m] of meshes.entries()){
 const {skinIndex:j,skinWeight:w}=m.geometry.attributes
 for(let i=0;i<w.count;i++){
 const v=skinned(m,i),d=v.distanceTo(starts[mi][i])
 if(d>1e-6){
 moved++;peak=Math.max(peak,d)
 if(![0,1,2,3].some(k=>w.getComponent(i,k)>0&&chain.has(m.skeleton.bones[j.getComponent(i,k)])))outside++
 if(i%4===0)points.push(v.toArray().map(round))
 }
 }
 }
 results.push({axis,moved,outside,peak:round(peak),distal})
 if(['l.elbow','l.knee','l.thumb'].includes(r.role))clouds.push({role:r.role,axis,points,distal,rest:record[bones.indexOf(child)]?.bindWorld})
 o.quaternion.copy(q);o.updateWorldMatrix(true,true)
 }
 r.axes=results
 }
 const roles=Object.fromEntries(record.filter(x=>x.role).map(x=>[x.role,x]))
 const contains=(a,b)=>{let node=scene.getObjectByName(roles[b].loaded);while(node){if(node.name===roles[a].loaded)return true;node=node.parent}return false}
 for(const side of ['l.','r.'])for(const [a,b] of [['shoulder','elbow'],['elbow','hand'],['hip','knee'],['knee','foot']])assert(contains(side+a,side+b))
 for(const k of ['hand','foot','elbow','knee'])assert(roles['l.'+k].bindWorld[0]>roles['r.'+k].bindWorld[0])
 const allowed=k=>!!roles[k]?.direct&&!roles[k].helper&&!badWeights
 assert(!allowed('ghost'));if(name==='accad')assert(!allowed('l.thumb'))
 const face=Object.keys(meshes.find(m=>m.morphTargetDictionary)?.morphTargetDictionary||{}).length
 all[name]={file,sha256:createHash('sha256').update(b).digest('hex'),vertexCount,badWeights,face,record,twist:record.filter(r=>r.twist).length,helper:record.filter(r=>r.helper).length,
 eligibility:Object.fromEntries(['l.elbow','r.elbow','l.knee','l.thumb','r.thumb','unknown'].map(k=>[k,allowed(k)?'probe-only':'reject']))}
 fs.writeFileSync('evidence/'+name+'-points.json',JSON.stringify({base:starts.flat().filter((_,i)=>i%4===0).map(v=>v.toArray().map(round)),clouds}))
 console.log(name,record.length,vertexCount,badWeights,face,all[name].eligibility,record.flatMap(x=>x.axes).reduce((n,a)=>n+a.outside,0))
}
fs.writeFileSync('evidence/rigs.json',JSON.stringify(all,null,2))
