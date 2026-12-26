import {shape} from '../props/kit.js'
export function route(scene){
 const world=scene.getObjectByName('bridge')
 // Open the sightline, link the road to the far shore via the tower.
 for(const child of world.children){
 if(child.name==='pine'||child.name==='bark'){
 if(child.position.x===7&&child.position.z===4)child.position.x=12
 }
 if(child.name==='outcrop')child.scale.x=8
 if(child.name==='east'){child.position.x=4.85;child.scale.x=7.95}
 }
 const box=(...args)=>shape(world,...args)
 box('bend',0xddbc89,7.96,.005,-1,1.56,.014,2.37)
 box('spur',0xddbc89,9.87,.004,-1.51,2.4,.014,2.03)
 box('landing',0x435c68,10,-3,-14,6,6,6)
 for(let i=0;i<19;i++){
 const z=-2.72-i*.46
 box('deck',0xc59258,10,-.088,z,2.14,.18,.44)
 }
 for(const x of [8.95,11.05]){
 for(let i=0;i<6;i++)box('rail-post',0x624735,x,.39,-2.6-i*1.7,.13,.78,.13)
 box('rail',0xf4be67,x,.8,-6.85,.13,.12,8.65)
 }
 box('far-path',0xddbc89,10,.006,-14,2.14,.012,5.8)
 box('far-turn',0xddbc89,7,.005,-15.83,4,.012,2.14)
 for(const x of [3,5,7]){
 for(const sign of [-1,1]){
 const chevron=box('waymark',0xfff2bc,x,.0155,1+.17*sign,.52,.001,.107)
 chevron.rotation.y=.72*sign
 }
 }
 for(const x of [8.5,11.5]){
 box('arch',0x624735,x,1.45,-12,.25,2.9,.25)
 }
 box('lintel',0xef813d,10,2.86,-12,3.6,.24,.36)
 const lamp=box('gate-light',0xffc76d,8.64,2.35,1,.23,.23,.23,'ball')
 lamp.material.emissive.setHex(0xffaa32)
}
 

