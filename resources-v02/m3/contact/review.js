import {V,Q,boxSDF,cylinder,rad} from './geometry.js'
import {solve} from './solve.js'
import {measure} from './rig.js'

const v=a=>V().fromArray(a),q=a=>Q().fromArray(a,3).normalize()
export const limits={gap:.002,penetration:.002,drift:.003,slip:.004,root:.028,pole:80,flexion:154,early:.002,span:.004,angle:6,torso:.025}
export const units={pole:'deg',flexion:'deg',angle:'deg',torso:'m'}
const max=(a,b)=>Math.max(a??0,b)
export function inspect(c,f,previous,steps=4){
 const {gap,penetration,drift,slip,digits,palms}=measure(f,c,steps)
 const a=f.arms, direction=p=>p.applyQuaternion(q(f.prop))
 const values={gap,penetration,drift,slip,
  root:previous?v(previous.hips).distanceTo(v(f.hips)):0,
  pole:previous?Math.max(...a.map((arm,i)=>v(previous.arms[i].pole).angleTo(v(arm.pole))/rad)):0,
  flexion:Math.max(...a.map(arm=>arm.angle/rad)),
  early:f.t<c.contact[2]?Math.abs(f.prop[1]-c.tableY-(c.tool?.16:c.cup?.088:0)):0,
  span:0,angle:0,torso:0}
 if(f.lock&&c.tool){
  values.span=Math.abs(v(a[0].hand).distanceTo(v(a[1].hand))-2*c.anchor)
  values.angle=Math.max(...a.map((arm,i)=>q(arm.hand).angleTo(q(f.prop).multiply(Q(0,0,(i?-1:1)*Math.PI/2)))/rad))
  // Approximate sternum and abdomen by a capsule chain. 'torso' is intrusion into a 25 mm buffer.
  let closest=Infinity
  for(let j=0;j<=8;j++)for(let k=-8;k<=8;k++){
   const body=V(0,j*.064*c.k,0).applyQuaternion(q(f.hips)).add(v(f.hips))
   closest=Math.min(closest,direction(V(c.half*k/8)).add(v(f.prop)).distanceTo(body)-.155*c.k-c.r)
  }
  values.torso=Math.max(0,.025-closest)
 }
 return {values,digits,palms}
}
export function detect(c,frames){
 const incidents=[],open=new Map(),peak={},digits=[],palms=[]
 frames.forEach((f,i)=>{
  const m=inspect(c,f,frames[i-1])
  if(f.lock)for(const [key,arr] of [['digits',digits],['palms',palms]])m[key].forEach((x,j)=>arr[j]=max(arr[j],Math.abs(x)))
  for(const [type,value] of Object.entries(m.values)){
   const unit=units[type]||'m',threshold=limits[type]*(unit==='m'?c.k:1)
   if(!Number.isFinite(value))throw Error('Nonfinite '+type)
   peak[type]=max(peak[type],value)
   if(value<=threshold){open.delete(type);continue}
   if(!open.has(type)){
    const x={type,actor:c.host,prop:c.clip,first:i,last:i,peak:value,unit,threshold,severity:['penetration','root','flexion'].includes(type)?'critical':'major'}
    open.set(type,x);incidents.push(x)
   }
   const x=open.get(type);x.last=i;x.peak=max(x.peak,value)
  }
 })
 return {peak,digits,palms,incidents}
}
export function sequence(c,version='fixed',patch={},fps=60){
 return Array.from({length:c.duration*fps+1},(_,i)=>solve(c,i/fps,version,patch))
}
export function checkBindings(c,{weights=true,span=c.anchor*2,anchor=c.anchor}={}){
 if(!weights||c.fingers!==4)return 'UNWEIGHTED_FINGERS'
 if(c.tool&&(Math.abs(span-2*anchor)>.003*c.k||anchor+.055*c.k>c.half))return 'CONFLICTING_ANCHORS'
 return null
}
export function optimize(c,{weights=true,span,choices=[-.008,0,.008],seed=903}={}){
 const reject=checkBindings(c,{weights,span})
 if(reject)return {reject}
 const [touch,grip,,hold,down,,release,end]=c.contact
 const times=[grip,(grip+release)/2,hold,(hold+down)/2,release]
 const score=p=>{
  let cost=0
  for(const t of times){
   let f
   try{f=solve(c,t,'raw',p)}catch{return Infinity}
   const m=measure(f,c,8)
   cost+=m.drift*3+2*m.penetration+m.gap
   for(const x of m.digits)cost+=Math.abs(x)
  }
  return cost
 }
 const passes=[]
 let best=null,loss=Infinity
 function consider(p){
  let value=score(p)
  if(value+1e-10<loss){best=p;loss=value}
 }
 for(const offset of choices)for(const curl of c.r?[.64,.82,1]:[1])for(const drift of [0,.008,.016]){
  consider({offset,curl,drift,fingers:[1,1,1,1,1]})
 }
 if(!best)return {reject:'NO_FEASIBLE_SEED',hint:'Move actor closer or lower work surface'}
 for(let i=0;i<3;i++){
  const before=loss
  if(c.r)for(let j=0;j<5;j++)for(const scale of [.92,.96,1]){
   const next=structuredClone(best);next.fingers[j]=scale;consider(next)
  }
  passes.push({before,after:loss})
  if(before-loss<1e-9)break
 }
 const range=[touch-.4,end+.4]
 const revision=sequence(c,'raw',best),qa=detect(c,revision)
 if(qa.incidents.length)return {reject:'REGRESSION',qa}
 return {seed,range,best,passes,loss,qa}
}
