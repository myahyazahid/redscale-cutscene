import * as T from 'three'
import {fixture,variations,labels,views,detect,soundtrack,direction} from './scene.js'
import {cues} from '../m0/contract.js'
import data from './pack.json'
const $=s=>document.getElementById(s),g=$('image').getContext('2d')
const r=new T.WebGLRenderer({antialias:true});r.setSize(960,540);r.shadowMap.enabled=true
const audio=new AudioContext(),buffers={},sources=[]
const ready=Promise.all(Object.entries(data.sounds).map(async([k,v])=>buffers[k]=await audio.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer)))
const vec=new T.Vector3()
let id,spec,lab,duration,mode,fr=0,anchor=0,playing=false,ticket=0,trail=[],hits=[],reference=[]
const speed=()=>+$('rate').value
views.forEach((v,i)=>$('angle').add(new Option(v,i)))
const links=[['chest','head'],['head','nose'],...[-1,1].flatMap(i=>[['head','arm'+i],['arm'+i,'elbow'+i],['elbow'+i,'hand'+i],['chest','hip'+i],['hip'+i,'knee'+i],['knee'+i,'foot'+i]])]
function draw(n){
 fr=Math.min(duration*30-1,Math.max(0,Math.round(n)))
 const t=fr/30,v=+$('angle').value,s=lab.apply(t,mode),cam=lab.inspect(v,t,reference[fr])
 r.render(v?lab.preview():lab.scene,cam)
 g.filter=s.dark?'brightness(12%)':'none';g.drawImage(r.domElement,0,0);g.filter='none'
 function xy(p){const a=p.clone().project(cam);return [(a.x+1)*480,(1-a.y)*270,a.z]}
 function line(a,b,color,w=2){
 const [x,y,z]=xy(a),[X,Y,Z]=xy(b)
 if(Math.max(z,Z)>1||Math.min(z,Z)<-1)return
 g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function skeleton(points,ghost){
 for(const [a,b] of links)line(points[a],points[b],ghost?'#ebecff69':b.endsWith('-1')?'#ffad66':b.endsWith('1')?'#57e8ff':'#fffae2',ghost?2:3)
 if(ghost)return
 for(const [k,p] of Object.entries(points)){
 const [x,y,z]=xy(p);if(z>1||z< -1)continue
 g.fillStyle='#f7ede3';g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill()
 }
 }
 if($('overlay').checked){
 const p=trail[fr]
 for(let i=Math.max(1,fr-45);i<=fr;i++)line(trail[i-1].hand1,trail[i].hand1,'#ed91ff')
 skeleton(trail[Math.max(0,fr-6)],true);skeleton(p,false)
 line(p.nose,p.nose.clone().add(p.nose.clone().sub(p.head).normalize().multiplyScalar(.8)),'#fff244',3)
 const head=lab.rig.getObjectByName('head'),q=head.getWorldQuaternion(new T.Quaternion())
 for(const [a,c] of [[[1,0,0],'#ff5b62'],[[0,1,0],'#86ff98'],[[0,0,1],'#609aff']])line(p.head,p.head.clone().add(vec.fromArray(a).applyQuaternion(q).multiplyScalar(.23)),c,3)
 const d=p.chest.clone().sub(trail[Math.max(0,fr-3)].chest)
 line(p.chest,p.chest.clone().add(d.multiplyScalar(2)),'#4df492',4)
 g.fillStyle='#0b1525df';g.fillRect(0,0,960,50);g.font='14px monospace'
 g.fillStyle='#e9f3fc';const motion=direction(trail[Math.max(0,fr-3)].chest,p.chest,cam);g.fillText('f'+fr+' / '+t.toFixed(3)+' s   '+s.shot+'  •  '+views[v]+'   |   XYZ merah / hijau / biru   •   ghost −6f',14,19)
 g.fillStyle='#8bffc4';g.fillText(Math.abs(d.length())<.002?'diam':motion.label,795,40)
 for(const [x,c,k] of [[14,'#ffad66','ID −1'],[100,'#57e8ff','ID +1'],[190,'#fff244','arah wajah'],[310,'#ed91ff','jejak tangan'],[460,'#4df492','gerak dada ×2']]){
 g.fillStyle=c;g.fillText(k,x,40)
 }
 }
 const caption=$('cc').checked?s.caption:''
 if(caption){
 const lines=caption.split('\n');g.font='22px system-ui';g.textAlign='center'
 lines.forEach((l,i)=>{const y=493-(lines.length-1-i)*34,w=g.measureText(l).width+28
 g.fillStyle='#070d17ed';g.fillRect(480-w/2,y-25,w,34);g.fillStyle='white';g.fillText(l,480,y)})
 g.textAlign='left'
 }
 $('time').textContent='f'+fr+' · '+t.toFixed(3)+' / '+duration+' s'
 $('bar').value=fr
 $('note').textContent=s.shot+'  /  30 Hz  /  '+(hits.length?'Lonjakan f'+hits[0].frame:'Tanpa lonjakan vertikal satu frame')
 return s
}
function stop(){ticket++;playing=false;$('play').textContent='Putar';for(const src of sources.splice(0))src.stop()}
function init(reset){
 stop();id=$('scene').value
 if(reset){$('variant').replaceChildren(...variations[id].map(v=>new Option(labels[v],v)));fr=0}
 mode=$('variant').value
 const host=$('host').value
 spec=data[host][id==='chair'?'door':id];duration=id==='chair'?9:spec.duration
 lab?.grid.geometry.dispose();lab?.grid.material.dispose();lab?.scene.traverse(n=>{n.geometry?.dispose();n.material?.dispose();n.shadow?.dispose()})
 lab=fixture(spec,id,host==='B');$('bar').max=duration*30-1
 reference=Array.from({length:duration*30},(_,f)=>{lab.apply(f/30,"clean");return lab.points()})
 trail=Array.from({length:duration*30},(_,f)=>{lab.apply(f/30,mode);return lab.points()})
 hits=detect(trail.map((p,frame)=>({frame,y:p.base.y})))
 $('findings').replaceChildren()
 const findings=[]
 function flag(label,test){
 const f=trail.findIndex(test)
 if(f>=0)findings.push([label,f])
 }
 flag('Akar >5 cm',(p,i)=>p.base.distanceTo(reference[i].base)>.05)
 flag('Arah wajah >5°',(p,i)=>p.nose.clone().sub(p.head).angleTo(reference[i].nose.clone().sub(reference[i].head))>5*Math.PI/180)
 flag('Dua kaki bergeser',(p,i)=>i>=9&&['foot1','foot-1'].every(k=>{
 const a=p[k],b=trail[i-9][k]
 return Math.abs(a.y-b.y)<.002&&a.distanceTo(b)>.06&&Math.abs(p.base.y-trail[i-9].base.y)<.001
 }))
 if(id!=='chair'){
 const tracksNow=tracks()
 for(const cue of spec.audio){
 const observed=tracksNow.find(a=>a.id===cue.id)
 if(observed.at!==cue.at||observed.gain!==cue.gain)findings.push([cue.asset+' berubah',Math.round(observed.at*30)])
 }
 const attrs=new Map()
 for(let i=0;i<trail.length;i++){
 const a=lab.apply(i/30,'clean'),b=lab.apply(i/30,mode)
 for(const [k,name] of [['camera','Kamera'],['props','Objek'],['caption','Teks'],['dark','Cahaya'],['shot','Shot']]){
 if(!attrs.has(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k])){attrs.set(k,i);findings.push([name+' berbeda',i])}
 }
 }
 }
 for(const [label,frame] of [...(id==='chair'?[['Pembuka',0],['Respons',90],['Penutup',180]]:spec.shots.map(s=>[s.id,s.from*30])),...hits.map(h=>['Periksa',h.frame]),...findings]){
 const b=document.createElement('button');b.textContent=label+'  ·  f'+frame;b.onclick=()=>{stop();draw(frame)};$('findings').append(b)
 }
 draw(fr)
}
function tracks(){return soundtrack(spec,id,mode,cues(spec,mode))}
async function play(){
 if(playing){stop();return}
 const k=++ticket;await Promise.all([audio.resume(),ready]);if(k!==ticket)return
 if(fr>=duration*30-1)draw(0)
 playing=true;$('play').textContent='Jeda';anchor=audio.currentTime-fr/30/speed()
 if(!$('mute').checked)for(const a of tracks()){
 const elapsed=Math.max(0,fr/30-a.at);if(elapsed>=a.length)continue
 const src=audio.createBufferSource(),gain=audio.createGain();src.buffer=buffers[a.asset];src.playbackRate.value=speed();gain.gain.value=a.gain;src.connect(gain).connect(audio.destination)
 src.start(Math.max(audio.currentTime,anchor+a.at/speed()),elapsed);sources.push(src)
 }
}
function tick(){
 if(playing){
 const n=Math.floor((audio.currentTime-anchor)*speed()*30)
 if(n!==fr)draw(n)
 if(n>=duration*30)stop()
 }
 requestAnimationFrame(tick)
}
function configure(scene,variant='clean',angle=0,overlay=false,host='A'){
 $('scene').value=scene;$('host').value=host;$('angle').value=angle;$('overlay').checked=overlay;init(true)
 if(variant!=='clean'){$('variant').value=variant;init(false)}
}
$('scene').onchange=()=>init(true);$('host').onchange=$('variant').onchange=()=>init(false)
for(const k of ['cc','angle','overlay'])$(k).onchange=()=>draw(fr)
$('bar').oninput=()=>{stop();draw(+$('bar').value)}
$('play').onclick=play;$('rate').onchange=$('mute').onchange=()=>{if(playing){stop();play()}}
for(const [k,d] of [['prev',-1],['next',1]])$(k).onclick=()=>{stop();draw(fr+d)}
$('save').onclick=()=>{const a=document.createElement('a');a.href=$('image').toDataURL();a.download=[id,mode,fr,$('angle').value,$('overlay').checked?'overlay':'clean'].join('-')+'.png';a.click()}
const query=new URLSearchParams(location.hash.slice(1)),key=Object.hasOwn(variations,query.get('id'))?query.get('id'):'bridge'
configure(key,variations[key].includes(query.get('mode'))?query.get('mode'):'clean',views[+query.get('view')]?+query.get('view'):0,query.has('overlay'))
draw(+query.get('f')||0);window.m1={configure,ready,draw,tracks,info:()=>({fr,hits,playing,sources:sources.length}),getLab:()=>lab};tick()
