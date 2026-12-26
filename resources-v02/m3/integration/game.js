import * as T from 'three'
import {shape} from '../../props/kit.js'
import {actor} from '../../characters/actor.js'
// A traverses a line of boardwalk lanterns. B steers a rover across marker pads.
export function game(profile,canvas){
 const alt=profile.alt,u=profile.units
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})
 renderer.setSize(1280,720,false);renderer.shadowMap.enabled=true
 const scene=new T.Scene(),camera=alt?new T.OrthographicCamera(-6.4,6.4,3.6,-3.6,.01,80):new T.PerspectiveCamera(43,16/9,.05,80)
 scene.background=new T.Color(alt?0x122639:0x467481)
 scene.fog=new T.Fog(scene.background,10,28)
 const sun=new T.DirectionalLight(0xffe3c0,2.1)
 sun.position.set(-4,8,5);scene.add(sun,new T.HemisphereLight(0xc7eaff,0xb9847e,1.2))
 const map=new T.Group();scene.add(map);map.scale.setScalar(1/u)
 const box=(n,c,x,y,z,w,h,d,type)=>shape(map,n,c,x*u,y*u,z*u,w*u,h*u,d*u,type)
 let pawn
 const beacons=[]
 if(!alt){
 camera.position.set(4,3.8,6.8);camera.lookAt(0,.66,-.8)
 box('water',0x326676,0,-.7,0,45,.1,40)
 for(let i=-9;i<10;i++)box('deck',i%2?0x99644f:0xb47e55,i*.56,-.1,0,.55,.2,2.7)
 for(const x of [-4,-2,0,2,4])box('pillar',0x423343,x,-.04,-1.21,.14,1.65,.14)
 box('rail',0x714b40,0,.73,-1.21,8.4,.1,.12)
 for(let i=0;i<18;i++)box('peak',i%2?0x254960:0x356170,i-11,0,-4.5-Math.sin(i)*2,2.7,3+Math.sin(i*7)*2,3,'cone')
 pawn=actor(map,false)
 }else{
 camera.position.set(4.6,6.7,8);camera.lookAt(0,0,0)
 for(let x=-5;x<=5;x++)for(let z=-2;z<=2;z++)box('tile',(x+z)%2?0x384d64:0x405870,x,-.15,z,.97,.3,.97)
 pawn=new T.Group();map.add(pawn)
 const part=(n,c,x,y,z,w,h,d)=>shape(pawn,n,c,x*u,y*u,z*u,w*u,h*u,d*u)
 part('hull',0x55c6ce,0,.32,0,.9,.39,.6)
 part('cockpit',0x173047,0,.57,0,.55,.19,.51)
 part('light',0xffdb73,0,.71,0,.25,.11,.25)
 for(const x of [-.26,.26])for(const z of [-.32,.32])part('wheel',0x131c2c,x,.19,z,.28,.37,.16)
 }
 for(const x of [-3,0,3]){
 const y=alt?.29:1.08,z=alt?-1:-1.2
 const o=box(profile.prop,0xffbd53,x,y,z,.32,.45,.32,alt?'round':'box')
 o.material.emissive.setHex(0xb95c20);beacons.push(o)
 }
 const state={x:-1.5,score:0,commits:[],camera:'host',control:true}
 function paint(){
 pawn.position.x=state.x*u
 beacons.forEach((v,i)=>{v.material.emissive.setHex(state.score>i?0x21c7ba:0xb95c20)})
 renderer.render(scene,camera)
 }
 function move(sign){
 if(!state.control)return
 state.x=T.MathUtils.clamp(state.x+sign*.25,-4,4)
 if(!alt)pawn.rotation.y=sign*Math.PI/2
 if(state.score<3&&Math.abs(state.x-[-3,0,3][state.score])<.12)state.score++
 paint()
 }
 return {renderer,paint,state,move}
}
