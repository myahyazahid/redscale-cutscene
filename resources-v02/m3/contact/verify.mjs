import assert from 'node:assert/strict'
import {createHash,randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {REVISION} from 'three'
import {V,Q,config,cylinder,boxSDF,twoBone,rad} from './geometry.js'
import {solve} from './solve.js'
import {measure} from './rig.js'
import {sequence,detect,optimize,limits,inspect} from './review.js'
const hash=s=>createHash('sha256').update(s).digest('hex'),id=o=>hash(JSON.stringify(o))
const save=(name,obj)=>writeFileSync('evidence/'+name+'.json',JSON.stringify(obj,null,2))
const v=a=>V().fromArray(a),q=a=>Q().fromArray(a,3).normalize()
const start=Date.now(),report={run:randomUUID(),seed:903,three:REVISION,node:process.version,clockHz:60,unit:'m',limits,
 files:Object.fromEntries(['geometry.js','solve.js','review.js','rig.js','verify.mjs'].map(file=>[file,hash(readFileSync(file))])),exact:[],clips:[],holdout:[],variations:[]}
const eps=1e-9
function check(kind,xyz,want){
 const p=V(...xyz),got=kind==='table'?boxSDF(p,V(.74,.045,.36)):cylinder(p,.038,.088)
 assert.ok(Math.abs(got-want)<eps)
 report.exact.push({kind,xyz,want,got})
}
for(const k of [1,.957])for(let distance of [-.007,0,.009,.04]){
 const d=k*distance
 check('table',[.23,.045+d,.31],d)
 check('table',[0,-.045-d,0],d)
 check('table',[.74+d,0,.26],d)
 check('cup',[.038+d,.04,0],d)
 check('cup',[0,-.088-d,0],d)
}
check('table',[.77,.085,.25],.05);check('cup',[.068,.128,0],.05)
const reject=[]
function blocked(name,call,reason){
 try{const r=call();if(r.reject)throw Error(r.reject);assert.fail('accepted '+name)}catch(e){assert.match(e.message,reason);reject.push([name,e.message])}
}
const tool=config({clip:'tool'})
blocked('no fingers',()=>optimize({...tool,fingers:0}),/UNWEIGHTED/)
blocked('no weights',()=>optimize(tool,{weights:false}),/UNWEIGHTED/)
blocked('impossible grip',()=>optimize(tool,{span:.52}),/CONFLICTING/)
blocked('no seeds survive',()=>optimize({...tool,actorX:2}),/NO_FEASIBLE/)
blocked('all imperfect',()=>optimize(tool,{choices:[.019]}),/REGRESSION/)
blocked('reach',()=>solve({...tool,actorX:1.3},2),/UNREACHABLE/)
blocked('pole',()=>twoBone(V(),V(1),V(1),.65,.65),/POLE_UNDEFINED/)
report.rejected=reject
// Switching from world to the active hand and back should reproduce the same trajectory.
function reparent(c,ref){
 const delta={translation:0,rotationRad:0}, anchors=[]
 for(const [i,f] of ref.entries()){
  if(!f.lock)continue
  for(const [j,a] of f.arms.entries()){
   if(!a.active)continue
   if(!anchors[j]){
    const inv=q(a.hand).invert()
    anchors[j]={p:v(f.prop).sub(v(a.hand)).applyQuaternion(inv),r:inv.multiply(q(f.prop))}
   }
   const t=anchors[j].p.clone().applyQuaternion(q(a.hand)).add(v(a.hand))
   const r=q(a.hand).multiply(anchors[j].r)
   delta.translation=Math.max(delta.translation,t.distanceTo(v(f.prop)))
   delta.rotationRad=Math.max(delta.rotationRad,r.angleTo(q(f.prop)))
  }
 }
 assert.ok(delta.translation<1e-8&&delta.rotationRad<1e-6)
 return delta
}
function dense(c){
 const max={digitDelta:0,tableIntrusion:0,propIntrusion:0,elbowStep:0,handStep:0,shoulderStep:0,propStep:0,lipError:0,upperError:0,lowerError:0,spin:0}
 const track=(key,d)=>max[key]=Math.max(max[key],d)
 let prev=null
 for(let i=0;i<=c.duration*120;i++){
  const f=solve(c,i/120)
  const quick=measure(f,c),slow=measure(f,c,32)
  quick.digits.forEach((x,j)=>track('digitDelta',Math.abs(x-slow.digits[j])))
  if(prev){
   track('propStep',v(prev.prop).distanceTo(v(f.prop)))
   track('spin',q(prev.prop).angleTo(q(f.prop))*120/rad)
  }
  if(c.cup&&f.sip===1)track('lipError',V(0,.088,-c.r).applyQuaternion(q(f.prop)).add(v(f.prop)).distanceTo(v(f.lip)))
  for(let [j,a] of f.arms.entries()){
   if(prev){
    const b=prev.arms[j]
    track('elbowStep',v(a.lower).distanceTo(v(b.lower)))
    track('handStep',v(a.hand).distanceTo(v(b.hand)))
    track('shoulderStep',q(a.upper).angleTo(q(b.upper))/rad)
   }
   track('upperError',Math.abs(v(a.lower).distanceTo(v(a.upper))-.344*c.k))
   track('lowerError',Math.abs(v(a.lower).distanceTo(v(f.wrists[j]))-.344*c.k))
   for(let [d,dig] of a.digits.entries())for(let link of dig)for(let u of [0,.25,.5,.75,1]){
    const p=v(link).lerp(V().fromArray(link,3),u)
    p.x*=j?-1:1
    p.applyQuaternion(q(a.hand)).add(v(a.hand))
    const r=(d===4?.0105:.0092)*c.k
    track('tableIntrusion',r-boxSDF(p.clone().sub(V(0,c.tableY-.045,.6)),V(.74,.045,.36)))
    p.sub(v(f.prop)).applyQuaternion(q(f.prop).invert())
    if(c.tool)[p.x,p.y]=[p.y,p.x]
    if(c.r)track('propIntrusion',r-cylinder(p,c.r,c.half))
   }
  }
  prev=f
 }
 for(const key of ['upperError','lowerError','lipError','tableIntrusion','propIntrusion'])assert.ok(max[key]<eps,key+' '+max[key])
 assert.ok(max.digitDelta<.002&&max.elbowStep<.03&&max.handStep<.04&&max.propStep<.025&&max.shoulderStep<12,JSON.stringify(max))
 return max
}
for(let host of ['a','b'])for(let clip of ['table','cup','tool']){
 const c=config({host,clip}),base=sequence(c,'raw'),parent=id(base),ref=sequence(c)
 const result=optimize(c)
 assert.deepEqual(optimize(c),result)
 assert.ok(!result.reject,result.reject)
 const patch={parent,host,clip,params:result.best,range:result.range,seed:result.seed,bounds:{offset:[-.008,.008],drift:[0,.016],curl:[.64,1],fingers:[.92,1]},passes:result.passes,maxPasses:3}
 const fixed=sequence(c,'raw',patch.params)
 assert.equal(id(fixed),id(ref));assert.equal(id(sequence(c,'raw')),parent)
 for(let [i,f] of fixed.entries()){
  assert.deepEqual(f.prop,base[i].prop)
  if(f.t<patch.range[0]||f.t>patch.range[1])assert.deepEqual(f,base[i])
 }
 const before=detect(c,base),after=detect(c,fixed),candidate=sequence(c,'slip'),slip=detect(c,candidate)
 assert.ok(before.incidents.length&&after.incidents.length===0)
 assert.deepEqual(slip.incidents.map(x=>x.type),['slip'])
 const selected=slip.incidents.length?base:candidate
 assert.equal(id(selected),parent)
 const transitions=c.contact.flatMap(t=>[-1,1].map(d=>Math.round(t*60)+d))
 for(const i of transitions)assert.deepEqual(fixed[i],ref[i])
 const name=host+'-'+clip
 const sample={name,c,parent,patch:id(patch),output:id(fixed),before,after,slip,rollback:id(selected),handoff:reparent(c,fixed),dense:dense(c),evidence:'../demos/index.html'}
 let n=0
 for(let [label,qa] of Object.entries({before,slip}))for(let x of qa.incidents){
  Object.assign(x,{id:name+'-'+(++n),version:label==='before'?'raw':'slip',hypothesis:label==='before'?'hand offset / curl / drift':'support displaced',test:'compare fixed, same host and camera',remaining:'proxy geometry',retest:after.peak[x.type]})
 }
 save(name+'-patch',patch)
 report.clips.push(sample)
 console.log(name,sample.dense.digitDelta)
 for(let [actorX,tableY] of [[-.03,.84],[.03,.89]]){
  let variant=config({host,clip,actorX,tableY})
  const obs=detect(variant,sequence(variant))
  assert.equal(obs.incidents.length,0)
  report.variations.push({name,actorX,tableY,peak:obs.peak})
 }
 for(const version of ['early','pop',...(c.tool?['detach']:[])]){
  const control=detect(c,sequence(c,version))
  assert.ok(control.incidents.some(x=>x.type===({pop:'root',early:'early',detach:'span'})[version]))
 }
}

// Synthetic B challenge. Inject after solving. The detector receives only frames and config.
function grade(labels,found){
 const available=new Set(found)
 const scores=labels.map(l=>{
  let best=null,iou=0
  for(let d of available){
   if(d.type!==l.type||d.actor!==l.actor||d.prop!==l.prop)continue
   const score=l.first===l.last?(Math.abs(d.first-l.first)<=1?1:0):
    Math.max(0,Math.min(l.last,d.last)-Math.max(l.first,d.first)+1)/(Math.max(l.last,d.last)-Math.min(l.first,d.first)+1)
   if(score>iou){iou=score;best=d}
  }
  if(iou>=.5)available.delete(best)
  return {...l,iou,hit:iou>=.5}
 })
 return {scores,unmatched:[...available]}
}
const wilson=(x,n)=>{
 const z=1.96,p=x/n,a=1+z*z/n,b=p+z*z/(2*n),r=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)
 return {x,n,rate:p,ci95:[Math.max(0,(b-r)/a),Math.min(1,(b+r)/a)]}
}
for(const clip of ['cup','table','tool']){
 const c=config({host:'b',clip,actorX:.013,tableY:.872})
 const frames=sequence(c),labels=[]
 const inject=(type,first,last,fn)=>{
  labels.push({type,actor:'b',prop:clip,first,last})
  for(let i=first;i<=last;i++)fn(frames[i])
 }
 const s=Math.round(c.contact[1]*60)
 inject('early',s-70,s-62,f=>f.prop[1]+=.023)
 inject('slip',s+3,s+9,f=>f.legs[0].ankle[2]+=.014)
 inject('root',s+16,s+16,f=>f.hips[1]+=.055)
 inject('flexion',s+23,s+31,f=>f.arms[0].angle=2.84)
 inject('pole',s+38,s+38,f=>f.arms[1].pole=f.arms[1].pole.map(x=>-x))
 for(const [type,start,sign] of [['penetration',s+44,-1],['gap',s+63,1]]){
  inject(type,start,start+15,f=>{
   for(const link of f.arms[0].digits[0])for(const i of [0,3]){
    if(c.r){
     const scale=1+sign*.008/(c.r+.0092*c.k)
     link[i]*=scale;link[i+2]*=scale
    }else link[i]+=sign*.008
   }
  })
 }
 // Move the hand frame while maintaining all contact proxies in place along the handle axis.
 inject('drift',s+85,s+94,f=>{
  const d=V(c.tool?.011:c.cup?0:.011,c.cup?.011:0,0).applyQuaternion(q(f.prop))
  for(let a of f.arms)if(a.active)a.hand.splice(0,3,...v(a.hand).add(d).toArray())
 })
 const found=detect(c,frames).incidents
 const result=grade(labels,found)
 let controls=0,flagged=0
 for(let i=0;i+59<frames.length;i+=60){
  const overlaps=x=>x.first<=i+59&&x.last>=i
  if(labels.some(overlaps))continue
  controls++;if(found.some(overlaps))flagged++
 }
 report.holdout.push({clip,...result,found,controls,flagged})
}
const rows=report.holdout,labels=rows.flatMap(x=>x.scores),sum=key=>rows.reduce((n,x)=>n+x[key],0)
report.metrics={recall:wilson(labels.filter(x=>x.hit).length,labels.length),fpr:wilson(sum('flagged'),sum('controls')),unmatched:rows.flatMap(x=>x.unmatched).length}
report.durationMs=Date.now()-start
save('audit',report)
console.log(report.metrics)
assert.equal(report.metrics.recall.rate,1);assert.equal(report.metrics.fpr.rate,0);assert.equal(report.metrics.unmatched,0)
