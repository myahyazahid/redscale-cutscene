import {group,shape,tree,chair} from '../props/kit.js'
export const sets=['bridge','door','hall','forest','city','stairs','night','field']
export function set(parent,id,alt=false){
 const p=group(parent,id),box=(...a)=>shape(p,...a),stone=alt?0x725466:0x435c68,wood=alt?0xb76c49:0xb18152
 if(id==='bridge'){
 box('river',0x358b9c,0,-5,0,100,.1,100)
 box('bank',stone,0,-3,6,16,5.99,14)
 box('cliff',stone,0,-3,-18,19,6,14)
 box('path',0xddbc89,0,0,4,2.6,.02,10)
 box('east',0xddbc89,6,0,1,10,.03,2.2)
 for(let i=0;i<21;i++){
 let z=-1.25-i*.5
 const plank=box('plank'+i,wood,0,-.1,z,2.45,.2,.46)
 if(i>=3&&i<=12)plank.userData.drop=i
 }
 for(let x of [-1.2,1.2])for(let z of [-1,-11])box('post',stone,x,.48,z,.18,1,.18)
 box('outcrop',stone,11,-3,1,7,6,7)
 box('tower',0xe1c593,10,2,1,2.4,4,2.4,alt?'box':'round')
 box('gate',0x263846,8.77,1,1,.12,2,1)
 box('beacon',0xff5c23,10,4.55,1,3.5,1.7,3.5,'cone')
 for(let i=0;i<16;i++)tree(p,(i%2?1:-1)*(2+i%6),-12-Math.floor(i/2),3+i%4)
 for(let x of [-7,-6,7])tree(p,x,4,4)
 }else{
 box('ground',id==='field'||id==='forest'?0x708b52:stone,0,-.11,0,50,.2,50)
 if(['night','hall','door'].includes(id)){
 for(let x of [-6,6])box('wall',stone,x,2,-2.55,10,4,.35)
 box('lintel',stone,0,3.45,-2.55,2,1.1,.35)
 box('door',wood,0,1.5,-2.5,2,2.88,.14)
 for(let x of [-1,1])box('frame',0x292e38,x,1.5,-2.33,.14,3,.24)
 for(let y of [.46,2.55])box('band',0x4c352a,0,y,-2.39,2,.13,.06)
 box('knob',0xffbf47,.65,1.15,-2.3,.16,.16,.16,'ball')
 const light=box('slit',0xffc451,0,.007,-2,1.95,.014,.9);light.material.emissive.setHex(0xffa029)
 for(let i=0;i<2;i++)box('shadow'+i,0x181622,-.45+i*.82,.025,-2,.29,.018,.91)
 chair(p,-2,-1.6);chair(p,2,-1.6)
 if(id==='hall')for(let x of [-3,3])for(let i=0;i<6;i++)box('column',wood,x,2,i*2,.45,4,.45)
 }
 for(let i=0;i<24;i++){
 let x=(i%2?1:-1)*(3+(i*7%11)),z=6-i
 if(id==='forest'||id==='field'&&i>19)tree(p,x,z,3+i%5)
 if(id==='city')box('building',stone,x,0,z,3,5+i%9,2)
 if(id==='stairs')box('step',wood,0,i*.09,-i*.38,3,.18*(i+1),.38)
 }
 }
 return p
}
