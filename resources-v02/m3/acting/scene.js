import {Vector3} from 'three'
import {make as original,script,cuts} from '../direction/scene.js'
import speech from './speech.js'
export {script,cuts}
const clamp=x=>Math.max(0,Math.min(1,x))
const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*x*(10+x*(-15+6*x))}
const pulse=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d)
const blink=(t,times)=>Math.max(...times.map(x=>pulse(t,x-.055,x,x+.017,x+.113)))
// Bind only to the validated T10 hierarchy. All channels use absolute clip time.
function bind(a){
 const [face,e0,b0,e1,b1,mouth]=a.head.children
 const arms=a.torso.children.slice(2).map(arm=>({arm,elbow:arm.children[0]}))
 if(!face.isGroup||!mouth.isMesh||!e0.isGroup||e1.children.length!==3||arms.length!==2||!arms.every(x=>x.elbow.isGroup))throw Error('Unsupported T10 skeleton')
 return {...a,arms,eyes:[e0,e1],brows:[b0,b1],mouth}
}
function face(a,{look=0,up=0,shut=0,wide=0,brow=0,slant=0,asym=0,jaw=0}){
 for(let i=0;i<2;i++){
  const s=i?1:-1,e=a.eyes[i],b=a.brows[i]
  e.scale.y=(1-.94*shut)*(1+.32*wide)
  e.children[1].position.set(.015*look,.001+.007*up,.012)
  e.children[2].position.set(-.006+.015*look,.009+.007*up,.024)
  b.position.y=.244+.022*brow+s*asym*.005
  b.rotation.z=s*(.034+.25*slant)
 }
 a.mouth.scale.set(.092-.023*jaw,.014+.046*jaw,.017)
 a.mouth.position.set(0,.062-.007*jaw,.219)
}
// In actor coordinates feet point +Z. Rotate both leg links about Z before sagittal flexion.
function balance(a,x,z,sink,step=0,lift=0){
 a.torso.position.set(x,.855-sink,z)
 a.shadow.position.set(x,.003,z)
 for(const {hip,knee,ankle,shade,sign} of a.legs){
  const moving=sign===-1,dy=.776-sink-(moving?lift:0)
  const dz=(moving?-step:0)-z,dx=-x
  const reach=Math.hypot(dy,dz,dx)
  if(reach>=.795)throw Error('Foot target beyond leg reach '+reach)
  const angle=Math.atan2(-dz,Math.hypot(dy,dx))-Math.acos((.4**2+reach**2-.395**2)/(.8*reach))
  const flex=Math.PI-Math.acos((.4**2+.395**2-reach**2)/(2*.4*.395))
  hip.position.set(sign*.134+x,.841-sink,z)
  hip.rotation.set(angle,0,Math.atan2(dx,dy),'ZXY')
  knee.rotation.set(flex,0,0)
  ankle.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert()
  shade.position.z=.04-(moving?step:0)
  shade.material.uniforms.a.value=.61-(moving?4*lift:0)
 }
}
function reveal(a,t,fear,titan){
 // The source begins with ~230 ms of near silence. Offset the defensive response only.
 const delay=.24
 const reflex=(...v)=>pulse(t-delay,...v)
 const P=(...v)=>pulse(t,...v),R=(...v)=>ramp(t,...v)
 const flinch=reflex(3.37,3.54,3.57,3.97),brace=reflex(3.41,3.67,3.73,4.29)
 const guard=reflex(3.48,3.83,4.22,5.16),scan=reflex(3.64,4.13,4.33,5.54)
 const notice=R(4.23,5.14),follow=R(5.04,7.64),recover=R(7.95,10.42)
 const protect=fear?R(4.24,5.18)*(1-.32*recover):0
 const open=fear?0:R(4.55,6.48)*(1-.53*recover)
 const breathe=.006*Math.sin(t*1.81)*(1-.95*P(3.31,3.47,4.7,6.18))
 const shift=P(4.01,4.38,4.53,5.21),stride=R(4.39,5.02)
 const step=(fear?.253:.161)*stride,lift=.075*Math.sin(Math.PI*stride)
 const settle=P(4.84,5.07,5.12,5.68)
 const x=.008*Math.sin(1.34*t)+.082*shift-.052*stride+.023*recover
 const z=-.031*brace-.016*shift-step*.57+.037*open
 balance(a,x,z,.092*brace+.029*guard+.051*settle+.039*protect+.018*stride-.01*recover,step,lift)
 a.torso.rotation.set(.038+breathe+.145*flinch-.22*guard-.135*protect-.103*open-.037*follow,-.13-.24*scan-.13*guard+.13*notice-.125*protect,.036*shift-.035*settle+.036*protect)
 a.head.rotation.set(.11+.22*flinch+.185*scan-.23*notice-.224*follow+.065*recover-.024*protect,-.12-.27*scan+.06*notice-.026*follow+.109*protect,.05*scan-.071*open+.056*protect)
 // Align head +Z to the midpoint of the eyes in the torso frame, not to the root.
 const target=a.torso.worldToLocal(titan.localToWorld(new Vector3(0,.34,2.67))).sub(a.head.position)
 const lock=R(4.42,5.38)
 const pitch=Math.atan2(-target.y,target.z),yaw=Math.asin(target.x/target.length())
 a.head.rotation.x+=lock*(Math.min(.56,pitch)-a.head.rotation.x)
 a.head.rotation.y+=lock*(yaw-a.head.rotation.y)
 for(const [i,{arm,elbow}] of a.arms.entries()){
  const s=i?1:-1,d=i?.073:0
  const jerk=pulse(t-d-delay,3.405,3.59,3.64,4.14),block=pulse(t-d-delay,3.52,3.91,4.24,5.51)
  const counter=pulse(t-d,4.23,4.79,4.84,5.61)
  arm.position.y=.46+.054*jerk+.021*protect-.008*open
  arm.rotation.set(.036+s*.052+.13*jerk-(i?.24:.52)*block+s*.22*counter-(i?.15:.49)*protect+.09*open,s*(.13*block+.11*protect),s*(.10+.22*jerk+(i?.21:.49)*block+.18*open+.36*protect))
  elbow.rotation.x=-.19-(i?.38:.79)*pulse(t-d-delay,3.56,3.98,4.38,5.73)-.22*counter-(i?.42:.85)*protect-.06*open
 }
 face(a,{look:-.76*scan+.45*notice,up:.42*P(5.57,6.12,6.64,7.48)-.65*scan,shut:blink(t,[1.38,3.41+delay,4.97,9.8]),wide:guard+.6*notice,brow:.9*guard+.7*open+.42*protect,slant:-.8*protect,jaw:.43*guard+.62*open+.22*protect})
}
function energy(asset,time){
 const track=speech[asset],f=time*60+1
 const v=i=>track[i]||0,s=i=>(v(i-2)+2*v(i-1)+3*v(i)+2*v(i+1)+v(i+2))/9
 const n=Math.floor(f);return s(n)+(s(n+1)-s(n))*(f-n)
}
function dialogue(a,t,j){
 const P=(...v)=>pulse(t,...v),R=(...v)=>ramp(t,...v)
 const check=j?P(4.52,5.08,5.88,6.49):P(4.79,5.36,6.81,7.48)
 const eyes=j?P(4.42,4.58,5.74,5.94):P(4.65,4.82,6.69,6.88)
 const body=j?P(4.64,5.27,6.01,6.66):P(4.95,5.47,6.98,7.61)
 const arrest=j?P(6.72,7.58,10.94,11.92):0
 const wait=j?P(6.23,7.35,10.95,12.22):P(7.35,8.06,11.43,12.74)
 const impact=P(10.78,10.95,10.99,11.51)
 const phrase=j?P(8,8.3,8.34,8.71)+.58*P(8.72,8.86,8.92,9.33):P(2.42,2.79,2.93,3.41)
 const concern=P(4.39,4.79,5.24,6.82)
 const listen=j?P(2.63,3.31,3.54,4.14):P(8.07,8.57,8.68,9.18)
 const breath=.009*Math.sin(1.86*t+(j?1.2:0))*(1-.85*concern)
 const jaw=energy(j?'guard':'outside',t-(j?6.48:1.29))
 const ready=j?1:R(2.18,2.48)
 const direction=j?-1:1
 if(j)balance(a,.034*body-.041*wait,.027*listen+.041*wait-.016*impact,.013*body+.016*wait+.016*impact)
 // Keep the baked approach of Nara through the last foot plant.
 a.torso.rotation.x=a.torso.rotation.x*(1-ready)+ready*(breath+.045*listen+.044*phrase-.035*concern+(j?.059:-.078)*wait+.061*impact)
 a.torso.rotation.y=a.torso.rotation.y*(1-ready)+ready*(direction*.21*body-.11*arrest)
 a.torso.rotation.z=.012*Math.sin(1.75*t)+direction*.038*listen-.028*arrest
 a.head.rotation.set(.022+.07*phrase-.054*check+.063*listen+.084*impact+(j?.036:.124)*R(10.13,11.07),direction*.624*check+.111*arrest,-.06*listen+.04*concern-.024*phrase)
 for(const [i,{arm,elbow}] of a.arms.entries()){
  const s=i?1:-1
  const extend=j&&i?P(6.91,7.71,10.74,11.47):0
  const tension=P(4.49+.08*i,4.68+.08*i,4.75,5.35)
  arm.position.y=.46+.023*tension+.014*impact+.019*extend
  arm.rotation.x=arm.rotation.x*(1-ready)+ready*(-1.11*extend+.033*s+.064*listen-.1*impact-.082*phrase)
  arm.rotation.z=s*(.1+.155*extend+.054*tension+.043*wait)
  elbow.rotation.x=elbow.rotation.x*(1-ready)+ready*(-.21-.37*extend-(j&&i?.61*P(6.68,7.11,7.19,7.73):0)-.17*tension-.11*wait-.09*phrase)
 }
 face(a,{look:direction*.94*(eyes-check),up:-.44*impact,shut:blink(t,j?[1.45,3.89,5.85,7.9,10.87]:[.97,2.22,4.58,6.86,9.68,10.93]),wide:.65*concern+(j?-.33:.16)*wait,brow:.57*concern+.39*phrase-.28*arrest+.22*listen,asym:listen+.65*concern,slant:.92*arrest-.49*listen-(j?0:.61*wait),jaw:jaw+.12*concern})
}
export function make(id='giant',alt=false,take='candidate'){
 if(!['candidate','fear','original'].includes(take)||take==='fear'&&id!=='giant')throw Error('Unknown performance')
 const s=original(id,alt)
 if(take==='original')return s
 const actors=id==='giant'?[bind(s.rig.scout)]:[bind(s.rig.nara),bind(s.rig.jati)]
 return {...s,actors,draw(t,...args){
  const shot=s.draw(t,...args)
  if(id==='giant')reveal(actors[0],t,take==='fear',s.rig.titan)
  else actors.forEach((a,i)=>dialogue(a,t,i===1))
  return shot
 }}
}


