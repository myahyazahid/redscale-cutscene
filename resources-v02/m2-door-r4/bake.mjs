import fs from 'node:fs'
import {createHash} from 'node:crypto'
for(const host of ['a','b']){
 const raw=fs.readFileSync('../m2-door-r3/bake/'+host+'-door.json')
 const bank=JSON.parse(raw),original=bank.takes.candidate
 const control=structuredClone(original)
 control.audio=control.audio.filter(a=>a.asset!=='guard')
 const candidate=structuredClone(control)
 const lines={id:['Tetap di luar.','Aku mau memastikan dulu.'],en:['Stay outside.','I need to make sure first.']}
 const lang=host==='a'?'id':'en',label=host==='a'?'Penjaga   /   ':'Guard   /   '
 const start=288,split=329,stop=402,controlStop=353
 Object.assign(bank,{lang,lines,label,start,split,stop,controlStop})
 for(const take of [control,candidate]){
 const asset=take===candidate?'guardA':'guardControl'
 take.audio.push({id:'sound3',asset,at:9.46,length:JSON.parse(fs.readFileSync('voice/index.json'))[asset].seconds,gain:.98})
 take.frames.forEach((s,i)=>{
 if(i<270)return
 if(i<start||i>=(take===candidate?stop:controlStop)){s.cc='';return}
 s.cc=take===candidate?label+lines[lang][+(i>=split)]:original.frames[315].cc
 })
 }
 bank.takes={original,control,candidate}
 bank.parent=createHash('sha256').update(raw).digest('hex')
 fs.writeFileSync('bake/'+host+'-door.json',JSON.stringify(bank))
}
