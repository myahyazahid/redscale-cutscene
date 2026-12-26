import * as T from 'three'
import fs from 'node:fs'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const path='../../resources-v01/mocap/',results={}
for(const file of fs.readdirSync(path).filter(n=>/Female1_(B02|B15|C02)_/.test(n))){
 const raw=fs.readFileSync(path+file,'utf8'),b=new BVHLoader().parse(raw)
 const dt=+raw.match(/Frame Time:\s*([\d.]+)/)[1],count=+raw.match(/Frames:\s*(\d+)/)[1]
 const root=b.skeleton.bones[0],mixer=new T.AnimationMixer(root)
 const action=mixer.clipAction(b.clip).setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const joints=b.skeleton.bones.filter(n=>n.name!=='ENDSITE')
 const rows=[]
 for(let f=0;f<count;f++){
 mixer.setTime(Math.min(b.clip.duration-1e-6,dt*f));root.updateMatrixWorld(true)
 const get=n=>root.getObjectByName(n)
 const p=Object.fromEntries(joints.map(n=>[n.name,n.getWorldPosition(new T.Vector3()).multiplyScalar(.01).toArray()]))
 const dir=n=>new T.Vector3(0,0,1).applyQuaternion(get(n).getWorldQuaternion(new T.Quaternion())).toArray()
 const head=dir('Head'),body=dir('Hips')
 const angle=Math.acos(T.MathUtils.clamp(new T.Vector3(...head).dot(new T.Vector3(...body)),-1,1))*180/Math.PI
 rows.push({f,t:+(dt*f).toFixed(5),p,body,head,angle,support:[]})
 }
 const first=rows[0].p.Hips.slice()
 const rootOffsetY=+raw.match(/OFFSET\s+\S+\s+(\S+)/)[1]*.01
 for(const r of rows)for(const v of Object.values(r.p)){v[0]-=first[0];v[2]-=first[2];v[1]-=rootOffsetY}
 const windows=[]
 for(const side of ['Left','Right']){
 const key=side+'ToeBase',floor=rows.map(r=>r.p[key][1]).sort((a,b)=>a-b)[Math.floor(count*.05)]
 let start=-1
 for(let i=0;i<=count;i++){
 const lo=Math.max(0,i-1),hi=Math.min(count-1,i+1)
 const speed=i<count?new T.Vector3(...rows[hi].p[key]).distanceTo(new T.Vector3(...rows[lo].p[key]))/((hi-lo)*dt):Infinity
 const on=i<count&&rows[i].p[key][1]<=floor+.045&&speed<=.35
 if(on&&start<0)start=i
 if(!on&&start>=0){
 if(i-start>=3){windows.push({side,start,end:i-1});for(let j=start;j<i;j++)rows[j].support.push(side)}
 start=-1
 }
 }
 }
 const total=rows.slice(1).reduce((d,r,i)=>d+Math.hypot(r.p.Hips[0]-rows[i].p.Hips[0],r.p.Hips[2]-rows[i].p.Hips[2]),0)
 const peak=rows.reduce((a,b)=>a.angle>b.angle?a:b)
 assert(Number.isFinite(total)&&windows.length>0)
 results[file]={sha256:createHash('sha256').update(raw).digest('hex'),count,rootOffsetY,dt,total,peak:peak.f,windows,links:joints.slice(1).map(n=>[n.parent.name,n.name]),rows}
 console.log(file,count,total.toFixed(2),peak.f,peak.angle.toFixed(1),windows.length,rows[0].body,rows.at(-1).body)
}
assert.equal(Object.keys(results).length,4)
fs.writeFileSync('evidence/motion.json',JSON.stringify(results,(_,v)=>typeof v==='number'?+v.toFixed(6):v))
