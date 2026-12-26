import fs from 'node:fs'
import {make,script} from './scene.js'
import * as T from 'three'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const wave=asset=>{
 const b=execFileSync('ffmpeg',['-loglevel','error','-i','../../audio/'+asset+'.wav','-ac','1','-ar','48000','-f','f32le','-'])
 return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)
}
const crash=wave('crash'),at=script('giant').audio.find(x=>x.asset==='crash').at
const onset=at+crash.findIndex(x=>Math.abs(x)>.04)/48000
const report={onset,threshold:.04,dialogue:[],reaction:[]}
const sum=x=>x.reduce((a,b)=>a+b,0)
const corr=(a,b)=>{
 const center=x=>x.map(v=>v-sum(x)/x.length),dot=(x,y)=>sum(x.map((v,i)=>v*y[i]))
 const x=center(a),y=center(b)
 return dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y))
}
for(const take of ['original','candidate','fear']){
 const s=make('giant',false,take),a=s.rig.scout,poses=[]
 for(let f=0;f<=330;f++){
  const t=f/30;s.draw(t);s.scene.updateMatrixWorld(true)
  const hand=i=>a.torso.children[i+2].children[0]
  const ankle=a.legs[0].ankle.getWorldPosition(new T.Vector3())
  poses.push({t,shoulder:a.torso.children[2].position.y,compression:.855-a.torso.position.y,elbow:-hand(0).rotation.x,asymmetry:Math.abs(hand(0).rotation.x-hand(1).rotation.x),step:ankle.z})
 }
 const window=poses.filter(p=>p.t>=3.3&&p.t<=5.1)
 const peak=key=>window.reduce((a,p)=>p[key]>a[key]?p:a)
 const row={take,step:poses.at(-1).step,dip:peak('compression').compression,elbowDifferenceDeg:peak('asymmetry').asymmetry*180/Math.PI,firstDip:window.find(p=>p.compression>.001).t,peakDip:peak('compression').t,peakFlex:peak('elbow').t}
 report.reaction.push(row)
 if(take!=='original')assert(row.firstDip>onset)
 if(take==='fear')continue
 const g=make('gate',false,take)
 for(const [actor,asset] of [['jati','guard'],['nara','outside']]){
  const clip=script('gate').audio.find(x=>x.asset===asset),samples=wave(asset),jaw=[],rms=[]
  for(let f=0;f<90;f++){
   g.draw(clip.at+f/30)
   jaw.push(g.rig[actor].head.children.at(-1).scale.y)
   const a=samples.subarray(f*1600,(f+1)*1600)
   rms.push(Math.sqrt(sum(a.map(x=>x*x))/a.length))
  }
  report.dialogue.push({actor,take,r:corr(jaw,rms)})
 }
}
console.log(report)
fs.writeFileSync('evidence/motion.json',JSON.stringify(report,null,2))
