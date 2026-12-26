import * as T from 'three'
import {set} from '../../environments/sets.js'
import {actor} from '../../characters/actor.js'
import {light} from '../../lighting/presets.js'
import {interior} from '../../m2-door-r4/interior.js'
import {threshold} from '../../m2-door-r4/threshold.js'
import {make,script} from '../direction/scene.js'

export function dispose(scene){
 const seen=new Set()
 scene.traverse(o=>{
 for(const it of [o.geometry,o.shadow,...[o.material].flat()]){
 if(!it||seen.has(it))continue
 seen.add(it)
 if(it.isMaterial)for(const key of Object.keys(it))if(it[key]?.isTexture)it[key].dispose()
 it.dispose?.()
 }
 })
 scene.clear()
}
export function door(profile,take){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,16/9,.05,80)
 set(scene,'door',profile.alt);interior(scene,profile.alt)
 scene.getObjectByName('ground').visible=false
 const mask=threshold(scene);light(scene,'door',profile.alt)
 const root=actor(scene,profile.alt),boots=[],parts=[]
 root.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))parts.push(o);if(o.name==='boot')boots.push(o)})
 parts.push(...boots)
 const names=profile.rig
 if(new Set(names).size!==parts.length||names.length!==parts.length){dispose(scene);throw Error('mapping')}
 parts.forEach((o,i)=>o.name=names[i])
 const bound=names.map(n=>root.getObjectByName(n))
 const draw=t=>{
 const f=take.frames[Math.min(420,Math.round(t*30))]
 for(const [i,node] of bound.entries()){
 const a=f.pose[i];node.position.fromArray(a);node.quaternion.fromArray(a,3);node.scale.fromArray(a,7)
 }
 mask('acting',f.props)
 camera.position.fromArray(f.camera);camera.quaternion.fromArray(f.camera,3)
 camera.fov=f.camera[7];camera.updateProjectionMatrix()
 return {cc:f.cc,shot:f.shot}
 }
 return {scene,camera,duration:14,audio:take.audio,draw}
}
export function story(id,profile){
 const s=make(id,profile.alt),a=script(id)
 return {...s,duration:a.duration,audio:a.audio,draw(t){
 const v=s.draw(t,profile.reduced)
 const row=a.captions.find(x=>t>=x.from&&t<x.to)
 return {cc:row?.[profile.lang]||'',shot:v?.shot??'scene'}
 }}
}
