import assert from 'node:assert/strict'
import {mount,version} from './core.js'
import {migrate} from './manifest.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const bundles=new Set()
for(const id of ['a','b']){
 const m=JSON.parse(fs.readFileSync(id+'/manifest.json'))
 assert.equal(m.core,sha('core.js'));assert.equal(m.html,sha(id+'/index.html'));assert.equal(m.version,version)
 bundles.add(m.bundle)
}
assert.equal(bundles.size,1)
const before={schema:1,id:'sample',frames:1800,fps:30,meta:{tag:1}}
const clone=structuredClone(before),m=migrate(before)
assert.equal(m.seconds,60);assert.deepEqual(m,migrate(m))
m.meta.tag++;assert.deepEqual(before,clone)
for(const bad of [{schema:99},{fps:0},{frames:-1},{seconds:3},{rate:25}])assert.throws(()=>migrate({...before,...bad}))
let time=0,disposed=0,returned=[],draws=[],input=true
const host={capture:id=>{input=false;return id},restore:(id,commit)=>{input=true;returned.push([id,commit])},paint(){},unlock(){},canHear:()=>false,hidden:()=>false,now:()=>time,
 prepare:({bad})=>({duration:m.seconds,rate:m.rate,audio:[],prime(){},draw(t){if(bad&&t>=1)throw Error('render');draws.push(t)},dispose(){disposed++}})}
const c=mount(host)
assert(await c.play({id:m.id}));assert(!input)
for(let i=1;i<=3600;i++){time=i/60;c.tick(time)}
assert.equal(draws.length,1800);assert(draws.every((v,i)=>v===i/30))
assert.deepEqual(returned,[[m.id,true]])
for(const [action,archive,bad,commit] of [['cancel',false,false,false],['skip',true,false,false],['skip',false,false,true],['tick',false,true,false]]){
 await c.play({id:m.id,archive,bad})
 c.visibility(true);assert.equal(c.info().phase,'paused');c.visibility(false)
 c[action](time+1);c.skip()
 assert(input&&returned.at(-1)[1]===commit)
}
assert.equal(disposed,5);assert.equal(returned.length,5)
console.log(JSON.stringify({version,frames:1800,returns:returned.length,disposed,hosts:2,schema:2}))
