import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {evaluator,validate,eventsBetween} from './contract.js'
const hash=x=>createHash('sha256').update(x).digest('hex')
const report={matrix:[],negative:0}
const tests=[s=>delete s.id,s=>s.id='unknown',s=>delete s.actor.id,s=>s.actor.scale=-1,s=>s.actor.scale=NaN,s=>s.duration=Infinity,s=>s.duration=0,s=>s.shots[0].from=-1,s=>s.shots[1].from+=.01,s=>s.shots[1].from-=.01,s=>s.shots[2].to=1,s=>s.shots[1].id=s.shots[0].id,s=>s.shots[3].id='missing',s=>s.shots.pop(),s=>s.audio[0].at=-1,s=>s.audio[0].asset='missing',s=>s.audio[0].gain=NaN,s=>s.captions[0].to=-1,s=>s.captions[0].text='',s=>s.props=['ghost'],s=>s.location='',s=>s.camera='',s=>s.actor.root='']
for(const h of ['a','b']){
 const m=JSON.parse(fs.readFileSync(h+'/manifest.json'))
 assert.equal(m.htmlHash,hash(fs.readFileSync(h+'/index.html')))
 for(const [p,k] of Object.entries(m.inputs))assert.equal(k,hash(fs.readFileSync(p)))
 for(const s of Object.values(m.scenes)){
 for(const mutate of tests){
 const c=structuredClone(s);mutate(c);assert.throws(()=>validate(c,m.durations));report.negative++
 }
 for(const f of ['clean',s.id==='bridge'?'intact':'early','late','cut']){
 const ev=evaluator(s)
 for(const x of [-1,s.duration+.1,NaN])assert.throws(()=>ev(x,f))
 const n=s.duration*60
 const baseline=Array.from({length:n+1},(_,i)=>JSON.stringify(ev(i/60,f)))
 const expected=eventsBetween(s,f,-1,s.duration)
 for(const [rate,steps] of [['30',[2]],['60',[1]],['variable',[1,5,3,8,2,1,4,7]]]){
 const digests=[]
 for(let run=0;run<3;run++){
 const result=createHash('sha256'),events=[]
 let last=-1,j=0
 for(let i=0;;i=Math.min(n,i+steps[j++%steps.length])){
 const t=i/60,v=JSON.stringify(ev(t,f))
 assert.equal(v,baseline[i]);result.update(v)
 events.push(...eventsBetween(s,f,last,t));last=t
 if(i===n)break
 }
 assert.deepEqual(events,expected)
 digests.push(result.digest('hex'))
 }
 assert.equal(new Set(digests).size,1)
 report.matrix.push({host:h,scene:s.id,variant:f,rate,digests,events:expected})
 }
 let seed=s.seed
 for(let i=n;i>=0;i--){
 assert.equal(JSON.stringify(ev(i/60,f)),baseline[i])
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 const k=seed%(n+1);assert.equal(JSON.stringify(ev(k/60,f)),baseline[k])
 }
 }
 }
}
fs.writeFileSync('evidence/replay.json',JSON.stringify(report,null,2))
console.log(report.matrix.length,'conditions x 3 passes;',report.negative,'invalid inputs rejected')
