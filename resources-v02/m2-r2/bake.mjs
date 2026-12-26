import fs from 'node:fs'
import {preview,schedule} from './revision.js'
import {guard} from './state.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
for(const host of ['a','b']){
 const src=fs.readFileSync('../m2/bake/'+host+'-bridge.json'),prev=JSON.parse(src)
 const spec=JSON.parse(fs.readFileSync('../m0/'+host+'/manifest.json')).scenes.bridge
 const {renderAt}=preview(spec)
 for(const current of [false,true]){
 const seconds=current?20:12
 const events=Array.from({length:seconds*30+1},(_,i)=>{
 const {props,cc}=prev.takes.candidate.frames[Math.min(i,360)]
 return {props,cc:current&&i>=444&&i<564?(host==='b'?'[Footsteps]':'[Langkah kaki]'):cc}
 })
 const candidate=current?{frames:events.map((_,i)=>renderAt(i,'candidate')),audio:schedule(spec,true)}:prev.takes.candidate
 const bank={...prev,seconds,events,takes:{candidate}}
 if(current)bank.parent=createHash('sha256').update(src).digest('hex')
 const raw=JSON.stringify(bank,(_,v)=>current&&typeof v==='number'?+v.toFixed(7):v)
 const saved=JSON.parse(raw)
 assert.equal(guard(saved,saved.takes.candidate),'ok')
 fs.writeFileSync('bake/'+host+(current?'-bridge':'-previous')+'.json',raw)
 }
}
