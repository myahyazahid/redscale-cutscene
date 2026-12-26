import * as T from 'three'
export function light(scene,id,b){
 const inside=['door','night','hall'].includes(id)
 const sky=inside?0x132337:b?0xe6b7a0:0x9bcdd7
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,12,38)
 const sun=new T.DirectionalLight(inside?0xffb976:0xffedcf,inside?2:2.45)
 sun.position.set(-4,8,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.1,far:36})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025
 scene.add(sun,new T.HemisphereLight(0xd3edff,0xe5b981,id==='night'?.12:inside?.65:1.5))
 if(inside){const rim=new T.PointLight(0xff9438,6,5);rim.position.set(0,.5,-1.75);scene.add(rim)}
}
