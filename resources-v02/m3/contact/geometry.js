import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
export const yAxis=V(0,1),X=V(1),Z=V(0,0,1)
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a))
export function e(t,a,b){if(a===b)return +(t>=a);const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export const rad=Math.PI/180
export const transform=(p,q=Q())=>[...p.toArray(),...q.toArray()]
export function boxSDF(p,h){
 const x=Math.abs(p.x)-h.x,y=Math.abs(p.y)-h.y,z=Math.abs(p.z)-h.z
 return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(0,Math.max(x,y,z))
}
export function cylinder(p,r,h){
 const a=Math.hypot(p.x,p.z)-r,b=Math.abs(p.y)-h
 return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))
}
export function twoBone(a,b,pole,L,M){
 const line=b.clone().sub(a),d=line.length()
 if(d>L+M+1e-8||d<Math.abs(L-M)+1e-8)throw Error('UNREACHABLE_TARGET '+d+' outside '+[Math.abs(L-M),L+M]+'; move stance toward target')
 line.normalize()
 const n=pole.clone().addScaledVector(line,-pole.dot(line))
 if(n.lengthSq()<1e-8)throw Error('POLE_UNDEFINED')
 n.normalize()
 const c=(L*L-M*M+d*d)/(2*d)
 const joint=a.clone().addScaledVector(line,c).addScaledVector(n,Math.sqrt(Math.max(0,L*L-c*c)))
 return {joint,n,angle:Math.acos(clamp((d*d-L*L-M*M)/(2*L*M),-1,1))}
}
export function poleFrame(a,b,n,twist=0){
 const y=b.clone().sub(a).normalize(),x=n.clone().cross(y).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y))).multiply(Q(0,twist))
}
export function config({clip='cup',host='a',tableY=.86,actorX=0}={}){
 const k=host==='b'?.957:1,tool=clip==='tool',cup=clip==='cup'
 const r=cup?.038:tool?(host==='b'?.032:.028):0
 return {host,clip,k,r,cup,tool,actorX,tableY,duration:cup?16:tool?7:6,
   half:cup?.088:tool?(host==='b'?.36:.43):0,anchor:tool?(host==='b'?.157:.18):.19,
   fingers:4,contact:cup?[3.2,4.3,5,7,10,12,12.6,13.3]:tool?[1,1.5,1.8,3,4,5,5.5,6]:[1.8,1.8,1.8,1.8,4.3,4.3,4.3,4.3]}
}
export const phaseNames=['approach','touch','grasp','lift','hold','place','settle','release','free']
export function phaseAt(c,t){
 const i=c.contact.filter(v=>v<=t).length
 return c.clip==='table'&&i===4?'touch':phaseNames[i]
}
// Tangent links. Each phalanx touches the circle at the link centre when closed.
export function chain(c,index,curl){
 const {r,k}=c
 const thumb=index===4,skin=(thumb?.0105:.0092)*k
 const apo=r+skin,L=[.034,.036,.033,.029,.026][index]*k
 const theta=2*Math.atan(L/2/apo),h=thumb?.046*k:(1.5-index)*.020*k
 const start=thumb?V(.04+r*.15,h,-apo-.011):V(apo,h,L/2)
 let p=start
 const links=[]
 for(let j=0;j<3;j++){
 let end
 if(thumb){
 // Thumb base opens away from the far side, flexion is opposite to the four fingers.
 const a=j===0?0:(j-1)*theta*curl
 const first=V(L*.5,h,-apo)
 if(j===0)end=first
 else end=p.clone().add(V(-Math.cos(a)*L,0,Math.sin(a)*L))
 if(j===2&&r===0)end=p.clone().add(V(0,0,L))
 }else{
 const a=(j+1)*theta*curl
 end=p.clone().add(V(-Math.sin(a)*L,0,Math.cos(a)*L))
 }
 if(thumb&&r===0){
 if(j===0)p=V(skin,h,-.046*k)
 end=p.clone().add(V(0,.005*k,.024*k))
 }
 links.push([p,end,skin]);p=end
 }
 return links
}

