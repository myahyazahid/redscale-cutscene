import * as T from 'three'
import {V,Q,yAxis,boxSDF,cylinder,config} from './geometry.js'
import {solve,footPlan} from './solve.js'
const pos=a=>V().fromArray(a),quat=a=>Q().fromArray(a,3).normalize()
const world=(a,p)=>p.applyQuaternion(quat(a)).add(pos(a))
export function measure(f,c,steps=4){
 const {k,r,half,tool,cup}=c,table=!tool&&!cup
 const inv=quat(f.prop).invert(),local=p=>p.sub(pos(f.prop)).applyQuaternion(inv)
 const sdf=p=>table?boxSDF(p.sub(V(0,c.tableY-.045,.6)),V(.74,.045,.36)):cylinder(tool?V(p.y,p.x,p.z):p,r,half)
 let drift=0,slip=0
 const digits=[],palms=[]
 for(const [i,a] of f.arms.entries()){
  const leg=f.legs[i],s=i?-1:1
  if(leg.plant)slip=Math.max(slip,pos(leg.ankle).distanceTo(V(c.actorX+s*.124*k,.083*k,footPlan(c,f.t,i).z)))
  if(!a.active)continue
  if(f.lock)drift=Math.max(drift,local(pos(a.hand)).distanceTo(V(tool?s*c.anchor:0)))
  function signed(p){
   p.x*=s
   const w=world(a.hand,p)
   return sdf(table?w:local(w))
  }
  palms.push(signed(V(r+.018*k,0,-.03*k))-.018*k)
  a.digits.forEach((links,j)=>{
   let min=Infinity
   for(const l of links)for(let n=0;n<=steps;n++)min=Math.min(min,signed(pos(l).lerp(V().fromArray(l,3),n/steps)))
   digits.push(min-(j===4?.0105:.0092)*k)
  })
 }
 const d=table?[...digits,...palms]:digits
 return {gap:f.lock?Math.max(0,...d):0,penetration:f.lock?Math.max(0,...d.map(v=>-v)):0,drift,slip,digits,palms}
}
export function createRig(scene,opts={}){
 const c=config(opts),{k,tableY:Y,r,half,tool,cup}=c
 const wood=0x955236,skin=0xcf8054,ink=0x222333,shirt=c.host==='a'?0x16666a:0x883749,gold=0xf0ad44
 const zones={},materials=new Map(),geos=[new T.SphereGeometry(1,18,12),new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,40)]
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function mat(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.68}))
  return materials.get(color)
 }
 function mesh(parent,type,color,x,y,z,w,h,d,zone,highlight){
  const m=new T.Mesh(geos[type],mat(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;parent.add(m)
  if(zone){
   const key=zone+'-'+Object.keys(zones).length
   m.name=key;zones[key]={mesh:m,base:m.material,lit:mat(highlight),first:0,count:m.geometry.attributes.position.count}
  }
  return m
 }
 const ball=(p,...a)=>mesh(p,0,...a),box=(p,...a)=>mesh(p,1,...a),tube=(p,...a)=>mesh(p,2,...a)
 function bone(p,color,R,...zone){
  const link=tube(p,color,0,0,0,R,1,R,...zone),tip=ball(p,color,0,0,0,R,R,R,...zone)
  return (a,b)=>{
   const v=b.clone().sub(a)
   link.position.copy(a).lerp(b,.5);link.scale.y=v.length();link.quaternion.setFromUnitVectors(yAxis,v.normalize());tip.position.copy(b)
  }
 }
 const set=(g,a)=>{g.position.copy(pos(a));g.quaternion.copy(quat(a))}
 box(scene,wood,0,Y-.045,.60,1.48,.09,.72)
 box(scene,0x482828,0,Y-.096,.6,1.45,.016,.69)
 for(const x of [-.65,.65])for(const z of [.32,.88])box(scene,wood,x,(Y-.09)/2,z,.085,Y-.09,.085)
 const item=group(scene)
 if(cup){
  tube(item,0x23888b,0,0,0,r,.176,r)
  for(const y of [-.078,.082])tube(item,gold,0,y,0,r+.0003,.008,r+.0003)
  tube(item,0x482022,0,.088,0,r-.003,.0006,r-.003)
 }else if(tool){
  const shaft=group(item);shaft.rotation.z=Math.PI/2
  tube(shaft,wood,0,0,0,r,2*half,r)
  for(const s of [-1,1]){
   tube(shaft,gold,0,s*(half-.077),0,r+.003,.015,r+.003)
   tube(shaft,ink,0,s*(half-.035),0,.091,.07,.091)
   tube(shaft,gold,0,s*half,0,.055,.004,.055)
   box(scene,ink,s*(half-.035),Y+.0345,.46,.09,.069,.21)
  }
 }
 const body=group(scene),head=group(scene)
 body.scale.setScalar(k);head.scale.setScalar(k)
 ball(body,shirt,0,.268,0,.205,.337,.128)
 box(body,ink,0,.05,0,.334,.079,.208)
 box(body,gold,0,.05,.11,.082,.055,.012)
 tube(body,skin,0,.604,0,.068,.16,.068)
 tube(body,gold,0,.562,0,.104,.059,.104)
 ball(head,skin,0,.086,0,.127,.156,.134)
 ball(head,ink,0,.143,-.04,.142,.143,.133)
 ball(head,shirt,0,.214,-.014,.153,.103,.157)
 tube(head,gold,0,.21,-.014,.151,.019,.151)
 ball(head,skin,0,.066,.132,.02,.022,.02)
 ball(head,0x652f2c,0,.035,.119,.026,.005,.006)
 const updates=[-1,1].map((s,i)=>{
  s=-s
  ball(head,skin,.124*s,.085,0,.023,.039,.022)
  ball(head,ink,.05*s,.14,.119,.035,.008,.008).rotation.z=.12*s
  const eye=group(head,.049*s,.105,.121)
  ball(eye,0xffecd4,0,0,0,.024,.015,.009)
  const pupil=ball(eye,ink,0,0,.008,.011,.013,.005)
  const foot=group(scene);foot.scale.setScalar(k)
  ball(foot,ink,0,-.028,.037,.069,.055,.126,'shoe',0x68b7ff)
  const thigh=bone(scene,ink,.086*k),shin=bone(scene,0x374051,.067*k)
  const upper=bone(scene,shirt,.071*k,'elbow',0x89ea92),lower=bone(scene,skin,(cup||tool?.032:.017)*k)
  const sleeve=bone(scene,shirt,.054*k);const cap=ball(scene,shirt,0,0,0,.079*k,.083*k,.08*k)
  const palm=group(scene);palm.scale.x=s
  ball(palm,skin,r+.018*k,0,-.03*k,.018*k,.051*k,.06*k,'palm',0x55e1ed)
  const fingers=Array.from({length:5},(_,j)=>{
   const radius=k*(j===4?.0105:.0092)
   const line=Array.from({length:4},(_,n)=>bone(palm,skin,radius,n===3?'pad':'joint',j===4?0xcf9fff:0xffad60))
   return links=>{
    line[0](V(r+.018*k,(j===4?.036:(1.5-j)*.02)*k,-.03*k),pos(links[0]))
    links.forEach((l,n)=>line[n+1](pos(l),V().fromArray(l,3)))
   }
  })
  return f=>{
   eye.scale.y=f.blink;pupil.position.y=-.005*f.gaze
   const leg=f.legs[i],a=f.arms[i]
   foot.position.copy(pos(leg.ankle));thigh(pos(leg.hip),pos(leg.knee));shin(pos(leg.knee),foot.position)
   cap.position.copy(pos(a.upper));upper(cap.position,pos(a.lower));lower(pos(a.lower),pos(f.wrists[i]))
   sleeve(pos(a.lower),pos(a.lower).lerp(pos(f.wrists[i]),.48));set(palm,a.hand);a.digits.forEach((l,j)=>fingers[j](l))
  }
 })
 let current
 function apply(f,overlay=false){
  current=f;set(body,f.hips);set(head,f.head);set(item,f.prop)
  updates.forEach(fn=>fn(f))
  for(const z of Object.values(zones))z.mesh.material=overlay?z.lit:z.base
 }
 return {duration:c.duration,config:c,zones,apply,measure:()=>measure(current,c),sample:(t,v,p)=>solve(c,t,v,p)}
}

