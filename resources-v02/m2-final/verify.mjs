import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
const report={errors:[],runs:[]}
const sha=x=>createHash('sha256').update(x).digest('hex')
try{
const p=await b.newPage({viewport:{width:1152,height:900}})
p.on('pageerror',e=>report.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
for(const [id,dir] of [['bridge','../m2-r2'],['door','../m2-door-r4']]){
 const {guard}=await import(dir+'/state.js')
 const url=pathToFileURL(dir+'/index.html').href
 await p.goto(url)
 for(const host of ['a','b']){
 const bank=JSON.parse(fs.readFileSync(dir+'/bake/'+host+'-'+id+'.json'))
 const t=bank.takes.candidate,negatives=[]
 assert.equal(guard(bank,t),'ok')
 for(const [reason,inject] of [
 ['jump',x=>x.frames[122].pose[0][1]+=.46],
 ['caption',x=>x.frames[100].cc='Spoiler'],
 ['reveal',x=>x.frames[58].props[0]=123],
 ['terminal',x=>x.frames.pop()],
 ['number',x=>x.frames[12].camera[3]=NaN],
 ['audio',x=>x.audio[0].at=-1]]){
 const bad=structuredClone(bank);inject(bad.takes.candidate)
 assert.equal(guard(bad,bad.takes.candidate),reason);negatives.push(reason)
 }
 const shots=t.frames.flatMap((s,i)=>i===0||t.frames[i-1].shot!==s.shot?[[i,s.shot]]:[])
 const conditions=[]
 for(const condition of ['full','mute','long']){
 await p.reload();await p.evaluate(()=>mvp.ready)
 await p.selectOption('#host',host);await p.selectOption('#condition',condition)
 const actual=await p.evaluate(()=>mvp.bank())
 assert.deepEqual(actual,bank)
 const result=await p.evaluate(async({condition,id})=>{
 const check=(v,k)=>{if(!v)throw Error(k+JSON.stringify(mvp.info()))}
 const captions=[],frames=mvp.bank().takes.candidate.frames
 for(let i=0;i<frames.length;i++){
 if(i&&frames[i].cc===frames[i-1].cc&&frames[i].shot===frames[i-1].shot)continue
 mvp.seek(i)
 const cc=document.querySelector('#cc')
 check(cc.textContent===(condition==='long'&&frames[i].cc?cc.textContent:frames[i].cc),'cc')
 if(frames[i].cc){
 check(cc.textContent.length>0&&cc.scrollWidth<=cc.clientWidth+1,'overflow')
 if(condition==='long')check(cc.textContent!==frames[i].cc,'extended')
 captions.push([i,cc.textContent])
 }
 }
 for(const f of (id==='door'?[0,125,300,350]:[0,92,450])){
 mvp.seek(f);await mvp.play()
 check(mvp.info().running&&((mvp.info().active===0)===(condition==='mute')),'sound')
 await mvp.play();check(!mvp.info().active&&!mvp.info().running,'pause')
 await mvp.play();mvp.seek(f)
 check(!mvp.info().active&&mvp.info().world.commits===0,'seek')
 }
 await mvp.play();mvp.skip()
 const final=mvp.info()
 check(final.world.control&&final.active===0&&final.world.commits===1,'finish')
 mvp.advance()
 const before=mvp.info()
 await mvp.play(true);mvp.skip()
 check(JSON.stringify(before.world)===JSON.stringify(mvp.info().world)&&before.world.reward===1,'archive')
 return {captions,final:final.world}
 },{condition,id})
 conditions.push({condition,hash:sha(JSON.stringify(actual.takes.candidate)),...result})
 }
 assert.equal(new Set(conditions.map(x=>x.hash)).size,1)
 report.runs.push({id,host,frames:t.frames.length,shots,negatives,conditions})
 console.log(id,host,'pass')
 }
}
assert.deepEqual(report.errors,[])
fs.writeFileSync('evidence/verify.json',JSON.stringify(report,null,2))
}finally{await b.close()}
