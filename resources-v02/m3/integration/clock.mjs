import {mount} from './core.js'
import {door,story,dispose} from './clips.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const report=[]
for(const h of ['a','b']){
 const {profile}=JSON.parse(fs.readFileSync(h+'/manifest.json'))
 const take=JSON.parse(fs.readFileSync('../../m2-door-r4/bake/'+h+'-door.json')).takes.candidate
 for(const id of ['door','gate','giant']){
  const out=[]
  for(const hz of [60,144]){
   let clock=0,exits=0,releases=0,entered=0
   const values=[],draws=[]
   const ctl=mount({
    capture(){entered++;return id},unlock(){},hidden:()=>false,now:()=>clock,canHear:()=>false,
    restore(key,commit){assert(key===id&&commit);exits++},
    prepare(){
     const s=id==='door'?door(profile,take):story(id,profile)
     return {duration:s.duration,rate:30,buffers:{},audio:[],prime(){},dispose(){dispose(s.scene);releases++},
     draw(t){
      const row=s.draw(t)
      s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld()
      const state=[]
      s.scene.traverse(o=>state.push(o.visible,...o.matrixWorld.elements))
      values.push(createHash('sha256').update(JSON.stringify([row,state,s.camera.matrixWorld.elements,s.camera.fov])).digest('hex'))
      draws.push([t,clock])
     }}
    }
   })
   assert(await ctl.play({id}))
   const n=ctl.info().duration*hz
   for(let j=1;j<=n;j++){clock=j/hz;ctl.tick(clock)}
   assert.equal(entered,1);assert.equal(exits,1);assert.equal(releases,1)
   assert.equal(values.length,n*30/hz)
   draws.forEach(([t,c],i)=>{assert.equal(t,i/30);assert(c-t<1/hz+1e-8)})
   out.push({hz,count:values.length,hash:createHash('sha256').update(values.join('')).digest('hex'),maxLag:Math.max(...draws.map(([t,c])=>c-t))})
  }
  assert.equal(out[0].hash,out[1].hash)
  report.push({h,id,out})
 }
}
fs.writeFileSync('evidence/clock.json',JSON.stringify(report,null,2))
console.log('Simulated clocks, identical frames',report.length)
