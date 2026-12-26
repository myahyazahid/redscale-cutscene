import * as T from 'three'
export const group=(parent,name,x=0,y=0,z=0)=>{
 const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
}
export function shape(parent,name,c,x,y,z,w,h,d,type='box'){
 const geo=type==='box'?new T.BoxGeometry():type==='cone'?new T.ConeGeometry(.5,1,8):type==='ball'?new T.SphereGeometry(.5,16,12):new T.CylinderGeometry(.5,.5,1,12)
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.78,flatShading:true}))
 o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
export function tree(p,x,z,h){
 shape(p,'bark',0x604940,x,h*.28,z,.26,h*.56,.26)
 for(let i=0;i<3;i++)shape(p,'pine',[0x144649,0x20615e,0x37816c][i],x,h*(.49+i*.16),z,h*(.57-.1*i),h*.53,h*(.57-.1*i),'cone')
}
export function chair(p,x,z){
 const o=group(p,'chair',x,0,z)
 shape(o,'seat',0xa86239,0,.48,0,.75,.09,.72)
 shape(o,'back',0x854226,0,.86,-.32,.74,.78,.09)
 for(let i of [-1,1])for(let j of [-1,1])shape(o,'leg',0x413633,i*.3,.23,j*.28,.07,.46,.07)
 return o
}
