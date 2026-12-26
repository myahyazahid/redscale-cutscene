import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const V=T.Vector3
// World-space snapshot. Rebuild after deformation or transform change.
export function surface(mesh){
 mesh.updateWorldMatrix(true,false)
 const g=mesh.geometry
 const vertex=i=>mesh.localToWorld(mesh.getVertexPosition(g.index?g.index.getX(i):i,new V()))
 const triangles=[]
 for(let i=0;i<(g.index||g.attributes.position).count;i+=3){
  const tri=new T.Triangle(vertex(i),vertex(i+1),vertex(i+2))
  if(tri.getArea()>1e-12)triangles.push({tri,mid:tri.getMidpoint(new V()),id:i/3})
 }
 if(!triangles.length)throw Error('empty surface')
 function split(items){
  const box=new T.Box3()
  for(const {tri} of items)for(const v of [tri.a,tri.b,tri.c])box.expandByPoint(v)
  if(items.length<=8)return {box,items}
  const size=box.getSize(new V()),k=size.x>=Math.max(size.y,size.z)?'x':size.y>=size.z?'y':'z'
  items.sort((a,b)=>a.mid[k]-b.mid[k])
  const n=items.length>>1
  return {box,a:split(items.slice(0,n)),b:split(items.slice(n))}
 }
 const root=split(triangles.slice())
 return (p,brute=false)=>{
  const out={distance:Infinity,depth:null,face:null,checks:0},temp=new V()
  function scan(items){
   for(const {id,tri} of items){
    out.checks++
    const d=tri.closestPointToPoint(p,temp).distanceTo(p)
    if(d<out.distance){out.distance=d;out.face=id}
   }
  }
  function visit(node){
   if(node.box.distanceToPoint(p)>out.distance)return
   if(node.items)return scan(node.items)
   const {a,b}=node
   if(a.box.distanceToPoint(p)<b.box.distanceToPoint(p)){visit(a);visit(b)}else{visit(b);visit(a)}
  }
  if(brute)scan(triangles)
  else visit(root)
  return out
 }
}
const hoop=new T.TorusGeometry(.09,.016,16,64,Math.PI*1.6).toNonIndexed()
const stem=new T.CylinderGeometry(.022,.032,.28,24,1,true).translate(0,-.2,0).toNonIndexed()
const mesh=new T.Mesh(mergeGeometries([hoop,stem]))
mesh.rotation.set(.21,1.14,-.24);mesh.position.set(.16,.86,.46)
const query=surface(mesh)
const stats={samples:0,maxError:0,fast:0,dense:0,depth:null}
for(let i=0;i<512;i++){
 const p=mesh.localToWorld(new V(.12*Math.cos(i*.57),.15-.49*i/512,.05*Math.sin(i*.09)))
 const a=query(p),b=query(p,true)
 stats.samples++;stats.fast+=a.checks;stats.dense+=b.checks
 stats.maxError=Math.max(stats.maxError,Math.abs(a.distance-b.distance))
 assert.equal(a.depth,null)
}
assert(stats.maxError<1e-9&&stats.fast<stats.dense)
fs.writeFileSync('evidence/surface.json',JSON.stringify(stats,null,2))
console.log(stats)
