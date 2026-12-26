import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Compact workshop. The entire static set has one material, one draw call.
export function workshop(stage, host) {
 const cold=host==='b',wall=cold?0x445765:0x496262,ink=0x172833,rail=0x644235,
   top=0x96634a,paper=0xead4ad,brass=0xd99954,leaf=0x448773,sky=cold?0xf3c6a6:0x9acdd4
 const vertices=[]
 function form(g,c,x,y,z,w,h,d,rot=0){
  const geo=g.toNonIndexed(),colors=new Float32Array(geo.attributes.position.count*3)
  const color=new T.Color(c)
  for(let i=0;i<colors.length;i+=3)color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.scale(w,h,d).rotateZ(rot).translate(x,y,z)
  vertices.push(geo);g.dispose()
 }
 const box=(...a)=>form(new T.BoxGeometry(),...a)
 const pot=(...a)=>form(new T.CylinderGeometry(.52,.43,1,10),...a)
 const orb=(...a)=>form(new T.SphereGeometry(.5,8,5),...a)
 // Floorboards, baseboard, tall panels and a glazed transom
 box(0x322523,0,-.054,0,12,.09,12)
 for(let i=-12;i<=12;i++)box([0x725447,0x846051,0x805846][(i+12)%3],i*.365,-.007,0,.361,.014,9)
 box(wall,0,1.84,-2.5,10,3.68,.16)
 for(const x of [-3.92,3.92]){
  box(wall,x,1.84,0,.16,3.68,6)
  box(ink,x*.98,.58,0,.08,1.16,6)
  box(top,x*.96,1.18,0,.16,.066,6)
 }
 box(ink,0,.56,-2.38,8,1.12,.1)
 for(let i=-6;i<=6;i++)box(0x284049,i*.6,.56,-2.32,.56,.91,.04)
 box(top,0,1.14,-2.31,8,.06,.18)
 box(rail,0,.083,-2.3,8,.16,.12)
 for(let i=-2;i<=2;i++)box(0x2a4148,i*1.6+.11,1.9,-2.35,.098,3.8,.12)
 // daylit frosted panes behind workbench
 const x=-1.8
 box(ink,x,2.11,-2.25,1.79,2.1,.14)
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)
  box([cold?0xe7a183:0x6898a7,sky,cold?0xffebbe:0xc4e4e3][j],x+i*.54,1.5+j*.61,-2.175,.49,.56,.02)
 box(top,x,1.145,-2.09,1.95,.105,.46)
 // Plant silhouette
 pot(0xc27a50,-2.23,1.33,-2.02,.27,.29,.27)
 for(let i=-3;i<=3;i++)orb(i%2?leaf:0x285949,-2.23+i*.067,1.59+.09*Math.cos(i*.67),-2.01+Math.sin(i)*.07,.135,.49,.12,-i*.44)
 // Books & earthenware on the shelves
 for(let i=0;i<3;i++){
  const y=.96+i*.53
  box(rail,1.46,y,-2.11,1.85,.075,.46)
  box(top,1.46,y+.01,-1.865,1.87,.045,.04)
  for(let j=0;j<5;j++){
   const h=.22+.028*((j*3+2*i)%6)
   const bx=(i%2?1.68:.75)+.09*j
   box([paper,0x966249,0x766447,0x364551,0x924c38][(j+i)%5],bx,y+.04+h/2,-2.09,.082,h,.26)
   box(brass,bx,y+.099,-1.95,.082,.014,.012)
  }
  const px=i%2?1.01:1.89
  pot(i%2?0x928972:0x395567,px,y+.18,-2.08,.27,.29,.27)
  pot(brass,px,y+.336,-2.08,.29,.026,.29)
 }
 for(const x of [.62,2.29])box(0x493932,x,1.48,-2.25,.07,2.46,.08)
 // muted oval woven rug on the back half of floor, outside stance
 for(let i=0;i<3;i++)pot([0x613e38,0xbb9762,0x71413a][i],0,.0006+i*.0004,-1.64,2.8-.13*i,.0004,1.08-.07*i)
 const staticSet=new T.Mesh(mergeGeometries(vertices),new T.MeshStandardMaterial({vertexColors:true,roughness:.9}))
 vertices.forEach(g=>g.dispose());staticSet.receiveShadow=true;stage.add(staticSet)
 stage.background=new T.Color(0x293c45)
 stage.fog=new T.FogExp2(cold?0x25364a:0x1f3034,.095)
 stage.add(new T.HemisphereLight(0xffefd9,0xd5ab9b,.94))
 const key=new T.DirectionalLight(0xffdeb0,2.12)
 key.position.set(-2.4,4.1,2.9);key.target.position.set(0,.86,.39)
 key.castShadow=true;key.shadow.mapSize.set(1536,1536)
 Object.assign(key.shadow.camera,{left:-1.35,right:1.35,top:1.45,bottom:-1.4,near:.4,far:9})
 key.shadow.normalBias=.00065;key.shadow.bias=-.00017;key.shadow.radius=1.3
 stage.add(key,key.target)
 const rim=new T.SpotLight(cold?0xffb987:0x99deff,9,5,.82,.73)
 rim.position.set(-1.64,2.52,-1.75);rim.target.position.set(0,1,.33);stage.add(rim,rim.target)
 const bounce=new T.DirectionalLight(0xa3d3ff,.55)
 bounce.position.set(3,1,1);stage.add(bounce)
}

export function compose(cam,clip,host,f,view){
 const tool=clip==='tool',cup=clip==='cup'
 const [x,y,z]=f.prop??[.19,.87,.46]
 const py=clip==='table'?.873:y
 const subject=[tool?0:.19,py,clip==='table'?.46:z]
 const wide=host==='b'?1.07:1
 let position=[1.84*wide,1.47,2.81*wide],aim=[0,.95,.13],lens=36
 if(view==='movie'){
  // All cuts stay on the same side of the action. Track the lift, not the free wrist.
  const t=f.t
  if((cup&&t>2.1&&t<6.1)||(tool&&t>1&&t<3.2)||(!cup&&!tool&&t>1.25&&t<4.9))view='close'
  else if(cup&&t>=6.1&&t<10.3){
   position=[1.32,1.58,1.65];aim=[.055,1.32,.2];lens=31
  }else if((cup&&t>=10.3&&t<13.65)||(tool&&t>=3.2&&t<5.85)){
   position=[.73,1.76,1.65];aim=[x,py+.04,z];lens=tool?36:27
  }else{
   position=[1.45+t*.012,1.55,2.37];aim=[0,1.15,.23];lens=34
  }
 }
 if(view==='close'){
  aim=subject.slice();aim[0]=tool?0:cup?x:.19
  if(clip==='table'){position=[.84,1.09,.98];aim[1]+=.047;lens=22}
  else if(cup){position=[x+.39,y+.22,z+.48];lens=30}
  else {position=[.24,py+.35,z+1.16];lens=28}
 }else if(view==='side'){position=[3.4,1.12,.34];aim=[0,.96,.3];lens=36}
 else if(view==='top'){position=[0,3.47,.41];aim=[0,.89,.38];lens=36}
 else if(view==='feet'){position=[2.05,.36,.12];aim=[0,.3,.12];lens=24}
 cam.position.set(...position);cam.lookAt(...aim)
 cam.fov=lens;cam.updateProjectionMatrix()
}
