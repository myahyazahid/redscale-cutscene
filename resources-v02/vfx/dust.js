import {shape} from '../props/kit.js'
export function dust(parent){
 const bits=Array.from({length:24},(_,i)=>shape(parent,'debris',i%2?0xeece96:0x987054,0,0,0,.06,.1,.17))
 return t=>bits.forEach((m,i)=>{
 const a=t-3.08-i%6*.08;m.visible=a>=0&&a<1.6
 m.position.set(Math.sin(i*42)*(1+a),.12+a*(i%5)-4.9*a*a,-3-i%8*.5);m.rotation.x=a*i
 })
}
