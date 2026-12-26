import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// All coordinates in metres. Existing door, threshold, chairs and lights stay in place.
export function interior(scene,alt){
 const shell=new T.Group()
 shell.name='room-R3'
 scene.add(shell)
 const timber=0x54392f, deep=0x302731,edge=0x946345, brass=0xe4ad62
 const plaster=alt?0xc4ad9b:0xc3b49a, paint=alt?0x534458:0x295057
 const panel=alt?0x765969:0x39686a
 const pieces=[]
 function box(color,x,y,z,w,h,d,angle=0){
 const g=new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z)
 const c=new T.Color(color),a=new Float32Array(3*g.attributes.position.count)
 for(let i=0;i<a.length;i+=3){
 const pos=g.attributes.position
 const px=pos.getX(i/3),py=pos.getY(i/3),pz=pos.getZ(i/3)
 const near=Math.min(px-L,R-px,pz-F,B-pz)
 const ao=1-.21*Math.exp(-Math.max(near,0)*3)-.12*Math.exp(-Math.max(0,py)*6)-.17*Math.exp(-Math.max(0,H-py)*5)
 c.clone().multiplyScalar(ao).toArray(a,i)
 }
 g.setAttribute('color',new T.BufferAttribute(a,3));pieces.push(g)
 }
 const L=-4.05,R=3.45,F=-2.36,B=5.38,H=3.26
 const W=R-L,D=B-F,X=(R+L)/2,Z=(F+B)/2
 // Local +z points into the room. Leave both faces of the existing door clear.
 function wall(cx,cz,angle,len,n,front=false){
 const strip=(c,u,y,v,w,h,d)=>box(c,cx+u*Math.cos(angle)+v*Math.sin(angle),y,cz-u*Math.sin(angle)+v*Math.cos(angle),w,h,d,angle)
 strip(plaster,0,H/2,-.065,len,H,.13)
 // Shallow plaster moulding, continuous at the same height on all four walls.
 for(let i=0;i<Math.ceil(n/2);i++){
 const count=Math.ceil(n/2),w=len/count,u=-len/2+(i+.5)*w
 for(const sign of [-1,1]){
 strip(0xaf9e84,u+sign*(w/2-.18),2.08,.01,.03,1.405,.027)
 strip(0xaf9e84,u,2.08+sign*.70,.01,w-.33,.03,.027)
 }
 }
 strip(paint,0,.56,.012,len,1.12,.03)
 for(let i=0;i<n;i++){
 const w=len/n,u=-len/2+(i+.5)*w
 strip(panel,u,.595,.03,w-.095,.775,.014)
 strip(paint,u,.595,.04,w-.16,.704,.014)
 }
 strip(deep,0,.075,.037,len,.15,.085)
 strip(timber,0,.166,.045,len,.045,.095)
 strip(timber,0,1.078,.042,len,.104,.095)
 strip(brass,0,1.107,.094,len,.015,.012)
 strip(edge,0,1.155,.052,len,.05,.125)
 strip(deep,0,H-.12,.04,len,.24,.12)
 strip(edge,0,H-.253,.055,len,.042,.143)
 if(!front)for(const u of [-len/2+.09,0,len/2-.09]){
 strip(timber,u,H/2,.071,.17,H,.16)
 strip(edge,u,1.99,.16,.095,1.55,.02)
 strip(deep,u,2.91,.099,.25,.17,.21)
 }
 }
 wall(X,B,Math.PI,W,10)
 wall(L,Z,Math.PI/2,D,10)
 wall(R,Z,-Math.PI/2,D,10)
 wall((L-1.08)/2,F,0,-1.08-L,4,true)
 wall((R+1.08)/2,F,0,R-1.08,3,true)
 box(timber,0,3.115,F+.03,2.48,.21,.19)
 box(edge,0,3.005,F+.035,2.58,.05,.215)
 for(const x of [-1.09,1.09])box(timber,x,1.5,F+.018,.07,3,.125)
 box(0x967861,X,H+.055,Z,W+.08,.11,D+.1)
 for(const z of [F+.13,-.5,1.48,3.38,B-.15]){
 box(timber,X,H-.096,z,W,.2,.21)
 box(edge,X,H-.197,z,W,.012,.147)
 }
 // Keep the walkable plane at y=-.01, matching the baked soles.
 box(deep,X,-.016,Z,W,.002,D)
 const colors=[0x86634e,0x926c54,0x86644f,0x916b51,0x896650]
 for(let i=0;i<22;i++){
 const w=W/22,x=L+(i+.5)*w
 const cut=F+2.02+(i*7%11)*.345
 for(const [a,b] of [[F,cut],[cut,B]]){
 const start=(a===F&&i>=8&&i<16)?-.72:a
 box(colors[(i*3+(a===F?0:1))%5],x,-.011,(start+b)/2,w-.004,.002,b-start-.005)
 }
 }
 box(alt?0x725466:0x435c68,0,-.011,F-1.3,2.4,.002,2.6)
 const stepW=W/22*8
 box(alt?0x725466:0x435c68,L+W/22*12,-.011,(F-.72)/2,stepW-.005,.002,-.72-F)
 for(const x of [L+.31,R-.31])box(timber,x,-.0099,Z,.115,.001,D)
 for(const z of [B-.32])box(timber,X,-.0098,z,W,.001,.095)
 const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.93}))
 for(const g of pieces)g.dispose()
 mesh.receiveShadow=true
 // Preserve the original key light and its shadow map inside the closed set.
 mesh.castShadow=false
 shell.add(mesh)
 return shell
}
