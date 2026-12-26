import * as T from 'three'
import {pose} from '../animations/pose.js'
import {frame} from '../cinematography/camera.js'
import {actor} from '../characters/actor.js'

const names={bridge:['approach','break','reaction','east'],door:['room','listen','slit','reply']}
export function compile(id,raw,host,durations){
 const alt=host==='B'
 const spec={version:1,id,host,units:'m',up:'+Y',seed:42,hz:30,duration:raw.duration,
  actor:{id:alt?'scout':'guard',scale:alt?.91:1,root:alt?'scout':'guard',type:'rigid hierarchy',joints:['spine','head','arm-1','arm1','hip-1','hip1'],supports:{skin:false,morph:false,fingers:false}},location:id,axes:{north:'-Z',east:'+X'},camera:'perspective',entry:raw.entry,exit:raw.exit,
  props:id==='door'?['door','shadow1']:['tower','plank3'],
  shots:raw.cuts.map((from,i)=>({id:names[id]?.[i],from,to:raw.cuts[i+1]??raw.duration})),
  audio:raw.audio.map(([asset,at,gain],i)=>({id:'sound'+i,asset,at,gain,length:durations[asset]})),
  captions:raw.captions.map(([from,to,idText,en],i)=>({id:'cc'+i,from,to,text:alt?en:idText}))}
 return validate(spec,durations)
}
export function validate(s,durations){
 const require=(ok,key)=>{if(!ok)throw Error('Kontrak tidak valid · '+key)}
 const valid=x=>typeof x==='string'&&x.trim().length>0
 require(Object.hasOwn(names,s.id)&&['A','B'].includes(s.host),'id')
 require(s.version===1&&s.hz===30&&s.units==='m'&&s.up==='+Y'&&s.seed===42,'satuan / jam')
 require(Number.isFinite(s.duration)&&s.duration>0&&valid(s.entry)&&valid(s.exit),'duration / state')
 require(s.actor?.root===s.actor?.id&&s.location===s.id&&s.camera==='perspective','root / camera')
 require(s.actor?.id===(s.host==='B'?'scout':'guard')&&Number.isFinite(s.actor.scale)&&s.actor.scale>0,'actor')
 const references=s.id==='door'?['door','shadow1']:['tower','plank3']
 require(Array.isArray(s.props)&&s.props.every(p=>references.includes(p)),'prop')
 const ids=new Set()
 for(const list of [s.shots,s.audio,s.captions]){
 require(Array.isArray(list),'tracks')
 for(const item of list){
 require(valid(item.id)&&!ids.has(item.id),'id track');ids.add(item.id)
 }}
 require(s.shots.length===names[s.id].length,'shots')
 for(const list of [s.shots,s.captions]){
 let end=0
 for(const item of list){
 const {from,to}=item
 require(Number.isFinite(from)&&Number.isFinite(to)&&from>=end&&to>from&&to<=s.duration,'interval')
 if(list===s.shots)require(from===end&&names[s.id].includes(item.id),'camera')
 else require(valid(item.text),'caption')
 end=to
 }
 if(list===s.shots)require(end===s.duration,'shot end')
 }
 for(const a of s.audio)require(Object.hasOwn(durations,a.asset)&&Number.isFinite(a.at)&&a.at>=0&&a.at<s.duration&&Number.isFinite(a.gain)&&a.gain>=0&&a.length===durations[a.asset]&&Number.isFinite(a.length)&&a.length>0,'audio')
 return s
}
export function cues(s,fault){
 return s.audio.map(a=>({...a,at:a.at+Number(fault==='late'&&['knock','crash'].includes(a.asset))}))
}
// Private sampling rig, separate from the visible scene and gameplay state.
export function evaluator(s){
 const rig=actor(new T.Group(),s.host==='B'),camera=new T.PerspectiveCamera(50,16/9,.05,80)
 rig.scale.setScalar(s.actor.scale)
 const nodes=[]
 rig.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o)})
 return (t,fault='clean',continuous=false)=>{
 if(!Number.isFinite(t)||t<0||t>s.duration)throw RangeError('Waktu di luar adegan')
 const bridge=s.id==='bridge',terminal=t===s.duration
 pose(rig,t,bridge,fault)
 const joints=nodes.map(o=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()])
 let index=terminal?s.shots.length-1:s.shots.findIndex(a=>a.from<=t&&t<a.to)
 if(fault==='cut'&&index===1)index=2
 const shot=s.shots[index],camId=shot.id
 const originalStart=(bridge?[0,3,5,8]:[0,3,7,10])[names[s.id].indexOf(camId)]
 frame(camera,s.id,originalStart+Math.max(0,Math.min(shot.to-shot.from-.000001,t-shot.from)),rig.position.z,fault)
 if(continuous){
 camera.position.set(bridge?1.6:2.7,bridge?3.6:1.8,bridge?rig.position.z+5:4)
 camera.lookAt(bridge?1.7:0,1,bridge?rig.position.z-3:-1);camera.fov=58
 }
 const cc=s.captions.find(a=>a.from<=t&&t<a.to)
 const caption=cc?(fault==='spoiler'&&cc.from===3?'Raka / Aku sendirian.':cc.text):''
 const audio=cues(s,fault).filter(a=>!terminal&&a.at<=t&&t<a.at+a.length).map(a=>a.id)
 const props=bridge?Array.from({length:10},(_,i)=>fault==='intact'?0:Math.min(2,Math.max(0,t-3-.035*i))):
 [t>=(fault==='early'?2:7),.58-Math.min(.57,Math.max(0,t-7)*.65)]
 return {t,frame:Math.floor(t*s.hz+1e-8),shot:continuous?'wide':camId,joints,
 camera:[...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov],props,
 caption,audio,terminal,world:terminal?s.exit:s.entry,fx:bridge&&fault!=='intact'?t:0,
 dark:fault==='dark'&&t>3&&t<9}
 }
}
export function eventsBetween(s,fault,last,now){
 if(now<=last)return []
 return [...cues(s,fault),{id:'finish',at:s.duration}].filter(x=>last<x.at&&x.at<=now).sort((a,b)=>a.at-b.at).map(x=>x.id)
}
