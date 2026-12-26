import {ease} from '../animations/pose.js'
export function frame(c,id,t,z,fault){
 let a
 if(id==='bridge'){
 const u=ease(t,8,11)*1.57
 a=t<3?[.6,2.7,z+4,1.4,1,z-3,54]:t<5?[-4,3.4,2,0,0,-3,54]:t<8?[2.25,1.65,-1.55,0,1.32,1,33]:[-4*Math.sin(u),2.35,1+4*Math.cos(u),4*Math.sin(u),1.25,1-4*Math.cos(u),51]
 }else if(id==='door'){
 a=t<3?[2.7,1.8,4,0,1,-1,44]:t<7?[1.67,1.75,-1.78,.55,1.53,.15,27]:t<10?[.12,.44,-.48,0,.11,-2.3,43]:[2.9,2,4,.3,1,-1,46]
 }else a=[5,4,8,0,1,-2,51]
 if(fault==='occlude'&&t>3&&t<5)a[3]+=12
 c.position.set(...a.slice(0,3));c.lookAt(...a.slice(3,6));c.fov=a[6];c.updateProjectionMatrix()
}
