import {preview} from './revision.js'
import fs from 'node:fs'
import * as T from 'three'
import {OBB} from 'three/addons/math/OBB.js'
const report=[]
for(const host of ['a','b'])for(const s of Object.values(JSON.parse(fs.readFileSync('../m0/'+host+'/manifest.json')).scenes)){
 const {renderAt,boots}=preview(s)
 for(const version of ['original','candidate']){
 const collision=[],under=[]
 for(let f=0;f<=s.duration*30;f++){
 renderAt(f,version)
 const boxes=boots.map(o=>{
 o.updateWorldMatrix(true,false)
 const obb=new OBB(o.getWorldPosition(new T.Vector3()),o.getWorldScale(new T.Vector3()).multiplyScalar(.5),new T.Matrix3().setFromMatrix4(new T.Matrix4().extractRotation(o.matrixWorld)))
 if(new T.Box3().setFromObject(o).min.y<(s.id==='bridge'?.016:-.01)-.0001)under.push(f)
 return obb
 })
 if(boxes[0].intersectsOBB(boxes[1]))collision.push(f)
 }
 const result={host,id:s.id,version,collision,under:[...new Set(under)]}
 console.log(host,s.id,version,collision.join(','),result.under.length)
 report.push(result)
 }
}
fs.writeFileSync('evidence/feet.json',JSON.stringify(report))
if(report.some(r=>r.version==='candidate'&&(r.collision.length||r.under.length)))throw Error('Boot contact regression')
