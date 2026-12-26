import * as T from 'three'
import {actor} from '../characters/actor.js'
import {set} from '../environments/sets.js'
import {light} from '../lighting/presets.js'
import {dust} from '../vfx/dust.js'
import {chair,shape} from '../props/kit.js'
import {evaluator} from '../m0/contract.js'
import {ease} from '../animations/pose.js'
export const variations={
 bridge:['clean','pop','slide','freeze','intact','cut','occlude','late','dark','wide','lamp','reverse'],
 door:['clean','pop','early','freeze','spoiler','cut','late','dark','wide','long','masked'],
 chair:['clean','swap']}
export const labels={clean:'Acuan',pop:'Lonjakan',slide:'Geser',freeze:'Reaksi',intact:'Jembatan',cut:'Potongan',occlude:'Framing',late:'Suara',dark:'Cahaya',wide:'Tanpa cut',lamp:'Distraksi',reverse:'Arah balik',lock:'Kontrol',early:'Bayangan',spoiler:'Identitas',long:'Teks panjang',masked:'Kebisingan',swap:'Urutan'}
export const views=['Kamera asli','Depan','Samping','Atas','Belakang','Tangan','Kaki']
export function soundtrack(spec,id,mode,list){
 if(id==='chair')return []
 if(mode==='masked'){list.find(a=>a.asset==='knock').gain=.006;list.push({id:'mask',asset:'wind',at:0,length:12,gain:1})}
 return list
}
export function fixture(spec,id,alt){
 const scene=new T.Scene(),bridge=id==='bridge',empty=id==='chair'
 let lamp
 if(empty){
 shape(scene,'floor',0x354654,0,-.11,0,20,.2,20)
 chair(scene,0,-1.3);chair(scene,0,1.3).rotation.y=Math.PI
 shape(scene,'table',0xa66339,0,.79,0,1.9,.09,1.45)
 for(const i of [-1,1]){
 shape(scene,'leg',0x644432,.72*i,.38,0,.11,.76,.55)
 shape(scene,'plate',0xcdd5d2,0,.85,i*.46,.42,.025,.42,'round')
 }
 }else set(scene,id,alt)
 light(scene,empty?'night':id,alt)
 if(empty){
 const key=new T.DirectionalLight(0xffd7ac,2.7);key.position.set(1,3,-3);scene.add(key)
 }
 const rig=actor(scene,alt),nodes=[],bits=bridge?dust(scene):null
 if(bridge){lamp=shape(scene,'flare',0xffd060,0,2,0,.55,.55,.55,'ball');lamp.material.emissive.setHex(0xffa221)}
 rig.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o)})
 const source=evaluator(spec),cam=new T.PerspectiveCamera(45,16/9,.04,90)
 function apply(t,variant){
 const s=source(t,variant,variant==='wide')
 if(variant==='pop'&&s.frame===122)s.joints[0][1]+=.46
 s.joints.forEach((a,i)=>{const n=nodes[i];n.position.fromArray(a);n.quaternion.fromArray(a,3);n.scale.fromArray(a,7)})
 cam.position.fromArray(s.camera);cam.quaternion.fromArray(s.camera,3);cam.fov=s.camera[7]
 if(bridge){
 bits(s.fx);s.props.forEach((d,i)=>{const plank=scene.getObjectByName('plank'+(i+3));plank.position.y=-.1-4.9*d*d;plank.rotation.x=2*d})
 lamp.visible=variant==='lamp'&&t>=8&&t<11
 lamp.position.set(3.7,2,1+2*Math.sin(t*4))
 if(variant==='reverse'&&t>=11)cam.rotateY(Math.PI)
 }else if(empty){
 rig.position.set(0,-.46,1.3);rig.rotation.set(0,Math.PI,0)
 for(const i of [-1,1]){
 rig.getObjectByName('hip'+i).rotation.x=-Math.PI/2
 rig.getObjectByName('hip'+i).getObjectByName('knee').rotation.x=Math.PI/2
 }
 rig.getObjectByName('head').rotation.set(.35*ease(t,4,6),0,0)
 rig.getObjectByName('spine').rotation.x=.18*ease(t,4,6)
 const shot=t<3?'room':(t<6)!==(variant==='swap')?'face':'seat'
 const a=shot==='room'?[3.8,2,2,0,.8,0,47]:shot==='seat'?[.38,1.44,.48,0,.79,-1.3,45]:[.43,1.33,.15,0,1.18,1.3,36]
 cam.position.set(...a.slice(0,3));cam.lookAt(...a.slice(3,6));cam.fov=a[6]
 Object.assign(s,{shot,caption:'',audio:[],props:[],terminal:t>=9})
 }else{
 const sh=scene.getObjectByName('shadow1');sh.visible=s.props[0];sh.position.x=s.props[1]
 if(variant==='long'&&t>=7&&t<10)s.caption='Suara di luar pintu • Aku datang seorang diri.\nTidak ada siapa pun yang berjalan bersamaku di lorong.\nBisakah kau membukakan pintu sekarang?'
 }
 rig.updateMatrixWorld(true);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 return s
 }
 const find=k=>rig.getObjectByName(k)
 const pt=o=>o.getWorldPosition(new T.Vector3())
 const points=()=>Object.fromEntries([['base',rig],['chest',find('spine')],['head',find('head')],['nose',find('nose')],...[-1,1].flatMap(i=>{
 const a=find('arm'+i),l=find('hip'+i)
 return [['arm'+i,a],['elbow'+i,a.getObjectByName('elbow')],['hand'+i,a.getObjectByName('hand')],['hip'+i,l],['knee'+i,l.getObjectByName('knee')],['foot'+i,l.getObjectByName('boot')]]
 })].map(([k,o])=>[k,pt(o)]))
 function inspect(v,t,reference){
 if(!v)return cam
 const c=cam.clone(),p=reference||points(),center=p.chest.clone()
 if(v===5||v===6)center.copy(p[v===5?'hand1':'foot1'])
 else center.y+=.16
 const direction=[[0,0,1],[0,0,1],[1,0,0],[0,1,.0001],[0,0,-1],[1,.25,1],[1,.22,.7]][v]
 const q=rig.quaternion.clone()
 if(v===1||v===2||v===4||v===5||v===6){
 q.setFromAxisAngle(new T.Vector3(0,1),empty?Math.PI:bridge?Math.PI-ease(t,6,8)*1.57:1.05+ease(t,2,3.6)*1.84)
 }
 c.position.copy(center).add(new T.Vector3(...direction).normalize().applyQuaternion(q).multiplyScalar(v>=5?1.12:4.52))
 c.lookAt(center);c.fov=v===5?68:42;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 return c
 }
 const grid=new T.GridHelper(30,60,0x51849a,0x344655)
 const studio=new T.Scene()
 studio.background=new T.Color(0x233649)
 const key=new T.DirectionalLight(0xffeedd,2);key.position.set(2,4,3)
 studio.add(grid,key,new T.HemisphereLight(0xffffff,0xceb48c,1.4))
 const model=rig.clone()
 studio.add(model)
 const live=[],copy=[]
 rig.traverse(o=>live.push(o));model.traverse(o=>copy.push(o))
 function preview(){
 live.forEach((o,i)=>{copy[i].position.copy(o.position);copy[i].quaternion.copy(o.quaternion);copy[i].scale.copy(o.scale)})
 return studio
 }
 return {scene,rig,apply,points,inspect,cam,preview,grid}
}
export function detect(frames){
 const hits=[]
 for(let i=1;i<frames.length-1;i++){
 const [a,b,c]=frames.slice(i-1,i+2)
 const delta=b.y-(a.y+c.y)/2
 if(Math.abs(delta)>.12&&Math.abs(a.y-c.y)<.05)hits.push({frame:b.frame,delta})
 }
 return hits
}
export function direction(a,b,camera){
 const d=b.clone().sub(a).dot(camera.getWorldDirection(new T.Vector3()))
 return {delta:d,label:Math.abs(d)<.001?'lateral':d<0?'mendekat':'menjauh'}
}



