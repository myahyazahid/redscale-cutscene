import * as T from 'three'
import {ease as e} from '../animations/pose.js'
import {actor} from '../characters/actor.js'
import {evaluator} from '../m0/contract.js'
const V=T.Vector3,Q=T.Quaternion,PI=Math.PI,Y=new V(0,1,0),down=new V(0,-1,0)
const yaw=a=>new Q().setFromAxisAngle(Y,a)
const curve=(t,a,b)=>Math.sin(PI*e(t,a,b))
export const names=['original','movement','camera','sound','wide','candidate']
export function schedule(spec,fix){
 if(!fix)return spec.audio
 if(spec.id==='door')return spec.audio
 const steps=[.06,.42,.82,1.22,1.63,2.05,2.44,2.85,3.26,3.68,4.1,11.47,11.94,12.41,12.88,...Array.from({length:7},(_,i)=>14.2+(i+1)*.64)]
 const sounds=spec.audio.filter(x=>x.asset!=='step').map(x=>x.asset==='crash'?{...x,at:2.77}:x)
 sounds.push({id:'wind2',asset:'wind',at:12,length:8,offset:2,gain:.55})
 return sounds.concat(steps.map((at,i)=>({asset:'step',id:'foot'+i,at:+(at-.04).toFixed(3),offset:[.02,.38,.78,1.18][i%4],length:.32,gain:i<8?.47:.28}))).sort((a,b)=>a.at-b.at)
}
function base(bridge,t){
 if(bridge){
 const d=Math.max(0,Math.min(1,t-3.1))
 const walk=T.MathUtils.clamp((t-14.2)/.64,0,7)
 const x=.52*(walk<1?walk*walk/2:walk<6?walk-.5:6-(7-walk)**2/2)
 return {x,z:7.66-1.85*(Math.min(t,3.1)+d-d*d/2),a:PI-PI/2*e(t,11.08,12.8)}
 }
 return {x:.55,z:.12+.62*e(t,7.92,9.68),a:1.05+2.29*e(t,1.68,3.16)}
}
function steps(bridge,side,k){
 const marks=bridge?[.06,.42,.82,1.22,1.63,2.05,2.44,2.85,3.26,3.68,4.10]:[]
 const anchors=[]
 function put(start,end,center,lift){
 const b=base(bridge,center)
 anchors.push({start,end,lift,a:b.a,p:new V(.181*k*side,0,0).applyQuaternion(yaw(b.a)).add(new V(b.x,(bridge?.016:-.01)+.06*k,b.z))})
 }
 if(bridge){
 for(let i=-1;i<marks.length;i++){
 if((i%2===0?1:-1)!==side)continue
 const end=marks[i]??-.34,begin=marks[i-1]??end-.4
 put(begin,end,i>=9?4.1:end+.20,i>=9?.085:.147)
 }
 }else put(-2,-1,0,0)
 // The outside foot begins the pivot. Each plant holds until the next swing.
 const a=bridge?11:1.6,dt=bridge?.47:.29
 for(let i=0;i<(bridge?4:6);i++)if((i%2===0?1:-1)===(bridge?side:-side))put(a+i*dt,a+(i+1)*dt,a+(i+1.5)*dt,.067)
 if(bridge)for(let i=0;i<7;i++)if((i%2===0?1:-1)===side){
 const start=14.2+i*.64
 put(start,start+.64,start+.96,.105)
 }
 if(!bridge)for(let i=0;i<3;i++)if((i%2===0?1:-1)===side)put(7.93+i*.61,7.93+(i+1)*.61,i===0?8.84:9.75,.105)
 return t=>{
 let prev=anchors[0]
 for(const next of anchors.slice(1)){
 if(t<next.start)break
 if(t<next.end){
 const u=e(t,next.start,next.end),p=prev.p.clone().lerp(next.p,u)
 p.y+=next.lift*Math.sin(PI*u)
 return {p,a:T.MathUtils.lerp(prev.a,next.a,u),stance:u===0}
 }
 prev=next
 }
 return {p:prev.p.clone(),a:prev.a,stance:true}
 }
}
function solve(root,leg,target,k){
 const knee=leg.getObjectByName('knee'),boot=knee.getObjectByName('boot')
 const hip=leg.getWorldPosition(new V()),axis=target.p.clone().sub(hip),d=axis.length()
 const a=.42*k,b=.43*k
 if(d>a+b+1e-6||d<Math.abs(a-b))throw Error('Unreachable ankle '+d)
 axis.normalize()
 const front=new V(0,0,1).applyQuaternion(root.quaternion)
 const pole=front.addScaledVector(axis,-front.dot(axis)).normalize()
 const proj=(d*d+a*a-b*b)/(2*d)
 const upper=axis.clone().multiplyScalar(proj).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-proj*proj)))
 const lower=target.p.clone().sub(hip).sub(upper)
 const local=root.quaternion.clone().invert()
 const thighQ=new Q().setFromUnitVectors(down,upper.normalize().applyQuaternion(local))
 const calfQ=new Q().setFromUnitVectors(down,lower.normalize().applyQuaternion(local))
 leg.quaternion.copy(thighQ)
 knee.quaternion.copy(thighQ).invert().multiply(calfQ)
 boot.quaternion.copy(calfQ).invert().multiply(local).multiply(yaw(target.a))
 boot.position.set(0,0,.045).applyQuaternion(boot.quaternion).add(new V(0,-.43,0))
}
export function preview(spec){
 const bridge=spec.id==='bridge',k=spec.actor.scale,source=evaluator(spec)
 const cam=new T.PerspectiveCamera(45,16/9,.05,80)
 const root=actor(new T.Group(),spec.host==='B')
 const nodes=[],boots=[],sides=[-1,1]
 root.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o);if(o.name==='boot')boots.push(o)})
 const plans=sides.map(i=>steps(bridge,i,k))
 function renderAt(f,version){
 const t=f/30,s=source(Math.min(t,12)),motion=['movement','candidate','wide'].includes(version),edit=version==='camera'||version==='candidate'
 nodes.forEach((o,i)=>{const j=s.joints[i];o.position.fromArray(j);o.quaternion.fromArray(j,3);o.scale.fromArray(j,7)})
 boots.forEach(b=>{b.position.set(0,-.43,.045);b.quaternion.identity()})
 s.terminal=f===600
 const targets=plans.map(fn=>fn(t)),b=base(bridge,t)
 if(motion){
 const running=bridge?1-e(t,3.1,4.1):0
 const w=bridge?curve(t,3.1,4.6):curve(t,7.7,9.8)
 const sway=bridge?.029*running*Math.sin(7.85*t):.045*(curve(t,7.75,8.39)-curve(t,8.39,9.04)+curve(t,9.04,9.8))
 root.position.set(b.x+sway,0,b.z);root.rotation.set(0,b.a,0)
 const u=(t-14.2)/.64,walking=e(t,14.2,14.7)-e(t,18.18,18.68)
 root.position.z+=.037*walking*Math.sin(PI*u)
 const floor=bridge?.016:-.01
 let height=floor+k*(.878-.062*w-.034*running-.025*walking*Math.cos(PI*u)**2-.025*curve(t,5,7))
 for(const [i,side] of sides.entries()){
 const hp=new V(.13*side*k,0,0).applyQuaternion(root.quaternion).add(root.position)
 const p=targets[i].p
 const reach=Math.sqrt((.845*k)**2-(hp.x-p.x)**2-(hp.z-p.z)**2)
 if(!Number.isFinite(reach))throw Error('Invalid reach at '+f)
 height=Math.min(height,p.y+reach)
 }
 root.position.y=height-.91*k
 for(const [i,side] of sides.entries())solve(root,root.getObjectByName('hip'+side),targets[i],k)
 const head=root.getObjectByName('head'),spine=root.getObjectByName('spine')
 const breathe=.018*Math.sin(t*3)
 spine.rotation.set(breathe+(bridge?.18*running-.17*w:.16*curve(t,5.9,7.8)-.1*w),bridge?-.27*curve(t,5.45,7.65):.42*curve(t,1.52,3.08),0)
 const watch=bridge?e(t,3.19,3.63)-e(t,5.22,5.88):e(t,6.63,7.35)-e(t,9.36,10.4)
 head.rotation.set(.36*watch+(bridge?0:.065*curve(t,10.9,11.7)),bridge?-.71*curve(t,5.29,7.28):.89*curve(t,1.34,2.83)-.08*watch,bridge?0:.12*curve(t,4.4,7.3))
 if(t>4.6){
 const lean=curve(t,4.6,7.35),left=curve(t,6.2,8.35),right=e(t,7.8,9.36)-e(t,11.2,12.72)
 spine.rotation.set(breathe+.145*lean+.105*walking,.14*left-.31*right,.025*walking*Math.sin(PI*u))
 head.rotation.set(.36*(1-e(t,5.7,6.62))-.09*right+.16*curve(t,13.15,14.14),.68*left-.94*right,-.09*left)
 const blink=Math.max(0,1-Math.abs(t-6.18)/.095,1-Math.abs(t-10.91)/.09,1-Math.abs(t-15.1)/.08)
 for(const i of sides)root.getObjectByName('eye'+i).scale.y=.045*(1-.93*blink)
 }
 for(const i of sides){
 const arm=root.getObjectByName('arm'+i)
 const angle=-.39*i*walking*Math.cos(PI*u)+.64*i*running*Math.sin((t-.055)*PI/.401)
 arm.rotation.set(angle-.27*w-.23*curve(t,4.6,6.8),0,i*(.06+.19*w))
 arm.getObjectByName('elbow').rotation.x=-.24-.86*running-.37*w-(bridge?0:.31*watch)
 }
 }
 if(version==='wide'){
 cam.position.set(bridge?1.6:2.7,bridge?3.6:1.8,bridge?b.z+5:4)
 cam.lookAt(bridge?1.7:0,1,bridge?b.z-3:-1)
 s.camera=[...cam.position.toArray(),...cam.quaternion.toArray(),58]
 s.shot='wide'
 }
 if(edit){
 const turn=e(t,7.45,10.58)*PI/2
 let a
 if(bridge){
 a=t<3?[-4.4,3.45,b.z+4.7,1.4,1.15,b.z-3,57]:
 t<4.6?[-4.4,3.1,2.55,0,.1,-2.37,55]:
 t<7.8?[1.32,1.64,-1.08+.32*e(t,4.6,7.8),0,1.41*k,1,32]:
 t<11?[ -2.1,2.32,3.5,-.4+6.6*e(t,7.8,10.3),1.2,-3.5+3.5*e(t,7.8,10.3),49]:
 t<14.2?[-3.8,6.7,8.2,3.7,0,-3.4,55]:
 [b.x-3.72,2.22,2.24-.92*e(t,14.2,18.7),b.x+4,1.32,1,52]
 s.shot=t<3?'approach':t<4.6?'break':t<7.8?'reaction':t<11?'search':t<14.2?'detour':'walk'
 }else{
 a=t<3?[2.5,1.75,3.87,0,1.13,-.97,44]:
 t<7?[1.32,1.76,-1.92,.55,1.5*k,.12,29]:
 t<7.97?[.1,.43,-.46,0,.12,-2.25,43]:
 t<10.5?[-3.45,1.5,.6,.5,1,-.74,38]:
 [2.7,1.95,4.5,.18,1,-.96,46]
 s.shot=t<3?'room':t<7?'listen':t<7.97?'slit':t<10.5?'retreat':'reply'
 }
 cam.position.set(...a.slice(0,3));cam.lookAt(...a.slice(3,6));s.camera=[...cam.position.toArray(),...cam.quaternion.toArray(),a[6]]
 }
 const pose=[...nodes,...boots].map(o=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()])
 return {pose,camera:s.camera,shot:s.shot,props:s.props,fx:s.fx,cc:t>=14.8&&t<18.8?(spec.host==="B"?"[Footsteps]":"[Langkah kaki]"):s.caption,stance:targets.map(v=>v.stance),end:s.terminal}
 }
 return {renderAt,root,boots}
}


