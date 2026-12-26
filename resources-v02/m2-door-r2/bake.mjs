import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {actor} from '../characters/actor.js'
import * as T from 'three'
import {ease as e} from '../animations/pose.js'
for(const host of ['a','b']){
 const raw=fs.readFileSync('../m2/bake/'+host+'-door.json')
 const bank=JSON.parse(raw),original=bank.takes.candidate,acting=structuredClone(original)
 const root=actor(new T.Group(),host==='b'),nodes=[]
 root.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o.name)})
 acting.frames.forEach(({pose},f)=>{
 const t=f/30
 if(t<6.12)return
 const turn=(name,x,y,z)=>{
 const a=pose[nodes.indexOf(name)]
 const q=new T.Quaternion().fromArray(a,3)
 q.multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,z))).toArray(a,3)
 }
 // Follow the light, recheck the speaker, then hold a blocking gesture.
 const down=e(t,6.12,6.94)-e(t,8.34,8.88)
 const up=e(t,8.34,8.88)-e(t,9.36,10.4)
 const brace=e(t,8.14,8.68)-e(t,9.1,9.8)
 const hold=e(t,9.02,9.71)-e(t,11.7,13.48)
 turn('head',.285*down-.25*up+.032*hold,.175*down-.045*hold,-.065*hold)
 turn('spine',-.048*brace-.048*hold,.065*hold,0)
 turn('arm1',-.33*brace-.94*hold,0,.10*hold)
 const elbow=nodes.indexOf('arm1')+1
 const a=pose[elbow]
 if(nodes[elbow]!=='elbow')throw Error('rig')
 new T.Quaternion().fromArray(a,3).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.26*brace-.60*hold)).toArray(a,3)
 turn('arm-1',.14*brace+.095*hold,0,-.055*hold)
 })
 bank.takes={original,candidate:original,acting}
 bank.parent=createHash('sha256').update(raw).digest('hex')
 fs.writeFileSync('bake/'+host+'-door.json',JSON.stringify(bank))
}
