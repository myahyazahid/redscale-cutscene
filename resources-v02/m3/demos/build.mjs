import fs from 'node:fs'
import * as T from 'three'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {createRig} from '../contact/rig.js'

const hash=data=>createHash('sha256').update(data).digest('hex')
const stats=[],tracks={},metrics=['gap','penetration','drift','slip']
const zero=()=>Object.fromEntries(metrics.map(k=>[k,0]))
const stable=(x,q=6)=>JSON.stringify(x,(key,value)=>{
 if(typeof value==='number'){assert(Number.isFinite(value));return +value.toFixed(q)}
 return value
})
for(const host of ['a','b'])for(const clip of ['table','cup','tool']){
 const rig=createRig(new T.Scene(),{host,clip,tableY:.86})
 for(const version of ['raw','fixed','slip']){
  const id=[host,clip,version].join('-')
  const frames=[],before=[],fps=30,last=Math.round(rig.duration*fps)
  const inspect=frame=>{
   rig.apply(frame,false)
   const m=rig.measure(),r={}
   for(const k of metrics){
    assert.ok(Number.isFinite(m[k]),'Missing metric '+k+' on '+id)
    r[k]=m[k]
   }
   return r
  }
  for(let i=0;i<=last;i++){
   const frame=structuredClone(rig.sample(i/fps,version))
   frames.push(frame);before.push(inspect(frame))
  }
  const raw=JSON.stringify(frames),encoded=stable(frames)
  const packed=gzipSync(encoded,{level:9})
  const decoded=gunzipSync(packed).toString()
  assert.equal(encoded,decoded)
  const peakBefore=zero(),peakAfter=zero(),maxDelta=zero()
  JSON.parse(decoded).forEach((frame,i)=>{
   const m=inspect(frame)
   for(const k of metrics){
    peakBefore[k]=Math.max(peakBefore[k],before[i][k]);peakAfter[k]=Math.max(peakAfter[k],m[k])
    maxDelta[k]=Math.max(maxDelta[k],Math.abs(m[k]-before[i][k]))
   }
  })
  const row={id,fps,last,sha256:hash(decoded),bytes:Buffer.byteLength(raw),roundedBytes:Buffer.byteLength(encoded),gzipBytes:packed.length,peakBefore,peakAfter,maxDelta}
  console.log(id,stable(peakAfter),stable(maxDelta))
  stats.push(row)
  tracks[id]={sha256:row.sha256,packed:packed.toString('base64')}
 }
}
fs.writeFileSync('evidence/bake.json',JSON.stringify(stats,null,2))
const bundle=await build({entryPoints:['player.js'],bundle:true,minify:true,write:false})
const html=fs.readFileSync('view.html','utf8').replace('/*TRACKS*/',()=>JSON.stringify(tracks))
 .replace('/*PLAYER*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('index.html',html)
console.log('packed',html.length,hash(html))
