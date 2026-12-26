import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {set} from '../environments/sets.js'
import {actor} from '../characters/actor.js'
import {light} from '../lighting/presets.js'
import {dust} from '../vfx/dust.js'
import {evaluator,validate,cues,eventsBetween} from './contract.js'
import cases from '../error-dataset/cases.json'
import pack from './bundle.json'

const $=id=>document.getElementById(id), canvas=$('screen')
export function start(renderer,camera,loop){
 const alt=pack.host==='B', view=camera.clone(), orbit=new OrbitControls(view,canvas)
 orbit.enabled=false
 const ctx=new AudioContext(),buffers={},sources=new Set()
 renderer.setSize(960,540,false);renderer.shadowMap.enabled=true
 const ready=Promise.all(Object.entries(pack.sounds).map(async([k,v])=>{
 buffers[k]=await ctx.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer)
 }))
 let spec,scene,rig,nodes,fx,sample,current,playing=false,anchor=0,pending=0,offset=0,control=false,
 committed=false,history=[],period=[],previous=0,game=false,gameTime=0,gameStart=0
 const fault=()=>$('fault').value,wide=()=>$('wide').checked
 const evaluate=t=>sample(t,fault(),wide())
 function stop(){
 pending++;playing=false
 for(const src of sources)src.stop()
 sources.clear();previous=0
 }
 function schedule(){
 if(!playing||$('mute').checked)return
 for(const a of cues(spec,fault())){
 const when=anchor+a.at,elapsed=Math.max(0,ctx.currentTime-when)
 if(elapsed>=a.length)continue
 const src=ctx.createBufferSource(),vol=ctx.createGain()
 src.buffer=buffers[a.asset];vol.gain.value=a.gain
 src.connect(vol).connect(ctx.destination);src.onended=()=>sources.delete(src)
 src.start(Math.max(ctx.currentTime,when),elapsed);sources.add(src)
 }
 }
 function render(s){
 current=s
 s.joints.forEach((a,i)=>{
 const n=nodes[i];n.position.fromArray(a);n.quaternion.fromArray(a,3);n.scale.fromArray(a,7)
 })
 const bridge=spec.id==='bridge'
 if(bridge){
 fx(s.fx);s.props.forEach((d,i)=>{
 const plank=scene.getObjectByName('plank'+(i+3));plank.position.y=-.1-4.9*d*d;plank.rotation.x=d*2
 })
 }else{
 const shadow=scene.getObjectByName('shadow1');shadow.visible=s.props[0];shadow.position.x=s.props[1]
 }
 camera.position.fromArray(s.camera);camera.quaternion.fromArray(s.camera,3);camera.fov=s.camera[7];camera.updateProjectionMatrix()
 if(control||game){
 const axis=bridge?'x':'z'
 const travel=game?(bridge?2.2:.5)*(1-Math.cos(gameTime*1.2)):0
 rig.position[axis]+=offset+travel;camera.position[axis]+=offset+travel
 if(game){
 const speed=Math.sin(gameTime*1.2)
 rig.rotation.y=(bridge?Math.PI/2:0)+(speed<0?Math.PI:0)
 for(const i of [-1,1]){
 const step=i*Math.sin(gameTime*9)*Math.abs(speed)
 rig.getObjectByName('hip'+i).rotation.x=step*.52
 rig.getObjectByName('arm'+i).rotation.x=-step*.45
 }
 rig.position.y+=.038*Math.abs(Math.sin(gameTime*9)*speed)
 }
 }
 $('caption').textContent=$('cc').checked&&!game?s.caption:''
 canvas.style.filter=s.dark?'brightness(12%)':'none'
 $('bar').value=s.t
 if(document.activeElement!==$('seconds'))$('seconds').value=+s.t.toFixed(5)
 $('clock').textContent=s.t.toFixed(2)+' / '+spec.duration+' s  ·  f'+s.frame
 $('status').textContent=game?'Gameplay · W/S':control?'Kontrol aktif · W/S':playing?'Berjalan':orbit.enabled?'Orbit':'Inspeksi'
 $('shot').textContent=s.shot
 $('go').textContent=playing?'Jeda':s.terminal?'Ulang':'Putar'
 $('orbit').textContent=orbit.enabled?'Kamera asli':'Orbit'
 $('game').textContent=game?'Kembali':'Gameplay'
 renderer.render(scene,orbit.enabled?view:camera)
 }
 function seek(t){
 if(!Number.isFinite(t))throw RangeError('Waktu tidak valid')
 stop();game=false;control=false;offset=0
 render(evaluate(T.MathUtils.clamp(t,0,spec.duration)))
 }
 function finish(){
 stop();game=false;control=fault()!=='lock';offset=0;orbit.enabled=false
 if(!committed){committed=true;history.push('finish')}
 render(evaluate(spec.duration))
 }
 function init(){
 stop()
 scene?.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.shadow?.dispose()})
 spec=validate(pack.scenes[$('set').value],pack.durations)
 scene=new T.Scene();set(scene,spec.id,alt);light(scene,spec.id,alt)
 for(const id of spec.props)if(!scene.getObjectByName(id))throw Error('Prop hilang '+id)
 rig=actor(scene,alt);nodes=[]
 rig.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o)})
 fx=spec.id==='bridge'?dust(scene):null;sample=evaluator(spec)
 $('fault').replaceChildren()
 for(const [k,[label,scope]] of Object.entries(cases))if(scope==='both'||scope===spec.id)$('fault').add(new Option(label,k))
 $('bar').max=$('seconds').max=spec.duration
 orbit.enabled=false;committed=false;history=[];seek(0)
 }
 async function play(){
 if(playing){stop();render(current);return}
 if(current.terminal||game)seek(0)
 const token=++pending
 await Promise.all([ready,ctx.resume()])
 if(token!==pending)return
 playing=true;anchor=ctx.currentTime-current.t;period=[];previous=0
 if(current.t===0)history.push(...eventsBetween(spec,fault(),-1,0))
 schedule();render(current)
 }
 function step(n){seek((Math.floor(current.t*spec.hz+1e-7)+n)/spec.hz)}
 function tick(ms){
 if(!playing&&!game)return
 if(previous){
 period.push(ms-previous);if(period.length>60)period.shift()
 $('fps').textContent=(1000*period.length/period.reduce((a,b)=>a+b,0)).toFixed(1)+' FPS'
 }
 previous=ms
 if(game){gameTime=(ms-gameStart)/1000;render(evaluate(spec.duration));return}
 const t=Math.max(current.t,ctx.currentTime-anchor)
 history.push(...eventsBetween(spec,fault(),current.t,t).filter(id=>id!=='finish'))
 if(t>=spec.duration)finish();else render(evaluate(t))
 }
 function state(){return {sample:current,host:pack.host,playing,control,offset,game,committed,events:[...history],sources:sources.size,gameTime}}
 function capture(){
 stop();game=false;render(current)
 const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height
 const g=c.getContext('2d');g.filter=canvas.style.filter;g.drawImage(canvas,0,0);g.filter='none'
 const cc=$('caption').textContent
 if(cc){g.font='22px system-ui';g.textAlign='center';g.fillStyle='#070d17df';const w=g.measureText(cc).width+32;g.fillRect((960-w)/2,465,w,40);g.fillStyle='white';g.fillText(cc,480,492)}
 const cam=orbit.enabled?view:camera
 return {...state(),displayOffset:rig.position[spec.id==='bridge'?'x':'z']-evaluate(current.t).joints[0][spec.id==='bridge'?0:2],view:orbit.enabled?'orbit':'original',camera:[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov],build:pack.hash,scene:spec,variant:fault(),wide:wide(),captionVisible:$('cc').checked,resolution:[960,540],png:c.toDataURL()}
 }
 $('host').textContent='M0  /  HOST '+pack.host+'  /  '+(alt?'EN':'ID')
 $('go').onclick=play;$('skip').onclick=finish;$('reset').onclick=()=>{orbit.enabled=false;seek(0)}
 $('back').onclick=()=>step(-1);$('next').onclick=()=>step(1)
 $('set').value=alt?'door':'bridge';$('set').onchange=init
 $('fault').onchange=()=>{committed=false;history=[];seek(0)}
 $('bar').oninput=e=>seek(+e.target.value)
 $('seconds').onchange=e=>{seek(+e.target.value);e.target.value=current.t}
 $('mute').onchange=()=>{for(const src of sources)src.stop();sources.clear();schedule()}
 $('cc').onchange=()=>render(current);$('wide').onchange=()=>render(evaluate(current.t))
 $('game').onclick=()=>{if(game){seek(0);return}stop();gameTime=0;gameStart=performance.now();game=true;orbit.enabled=false;control=false;offset=0;period=[];render(evaluate(spec.duration))}
 $('orbit').onclick=()=>{
 stop();game=false;orbit.enabled=!orbit.enabled
 if(orbit.enabled){view.copy(camera);orbit.target.copy(rig.position);orbit.target.y+=1;orbit.update()}
 render(current)
 }
 orbit.addEventListener('change',()=>{if(orbit.enabled)renderer.render(scene,view)})
 $('restore').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file)return
 const snap=JSON.parse(await file.text())
 if(snap.build!==pack.hash||snap.host!==pack.host||!Object.hasOwn(pack.scenes,snap.scene.id))throw Error('Build atau host berbeda')
 if(!Object.hasOwn(cases,snap.variant)||!Number.isFinite(snap.sample.t)||snap.sample.t<0||snap.sample.t>pack.scenes[snap.scene.id].duration||!Array.isArray(snap.camera)||snap.camera.length!==8||!snap.camera.every(Number.isFinite))throw Error('Data tidak valid')
 $('set').value=snap.scene.id;init()
 $('fault').value=snap.variant;if(!fault()){init();throw Error('Variasi tidak cocok')}
 $('wide').checked=snap.wide;$('cc').checked=snap.captionVisible
 seek(snap.sample.t)
 if(snap.view==='orbit'){
 orbit.enabled=true
 view.position.fromArray(snap.camera);view.quaternion.fromArray(snap.camera,3);view.fov=snap.camera[7];view.updateProjectionMatrix()
 orbit.target.copy(view.position).add(view.getWorldDirection(new T.Vector3()).multiplyScalar(3))
 }
 if(Number.isFinite(snap.displayOffset)){
 const axis=spec.id==='bridge'?'x':'z'
 current.joints[0][axis==='x'?0:2]+=snap.displayOffset
 current.camera[axis==='x'?0:2]+=snap.displayOffset
 }
 render(current)
 }catch(err){$('status').textContent=err.message}
 finally{e.target.value=''}
 }
 $('save').onclick=()=>{
 const a=document.createElement('a'),report=capture()
 a.download=spec.id+'-'+fault()+'-f'+current.frame+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName))return
 if((control||game)&&['w','s'].includes(e.key)){
 offset=T.MathUtils.clamp(offset+(e.key==='w'?1:-1)*.2,-.6,spec.id==='bridge'?6:1);render(current);return
 }
 if(e.code==='Space'){e.preventDefault();play()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 })
 init();loop(tick)
 window.lab={ready,state,evaluate,seek,finish,play,capture,render,stop}
 ready.catch(err=>{$('status').textContent=err.message})
}
export function standalone(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 start(renderer,new T.PerspectiveCamera(50,16/9,.05,80),fn=>renderer.setAnimationLoop(fn))
}
