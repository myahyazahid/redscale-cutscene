import * as T from 'three'
import {sets,set} from '../environments/sets.js'
import {actor} from '../characters/actor.js'
import {pose} from '../animations/pose.js'
import {light} from '../lighting/presets.js'
import {dust} from '../vfx/dust.js'
import {frame} from '../cinematography/camera.js'
import scenes from './scenes.json'
import cases from '../error-dataset/cases.json'
import audio from './sounds.json'
export function lab(host){
 const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),caption=document.querySelector('figcaption')
 const r=host.renderer||new T.WebGLRenderer({canvas,antialias:true}),camera=host.camera||new T.PerspectiveCamera(50,16/9,.05,80)
 r.setSize(960,540,false);r.shadowMap.enabled=true
 const ctx=new AudioContext(),buffers={},active=[]
 const ready=Promise.all(Object.entries(audio).map(async([k,v])=>buffers[k]=await ctx.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer)))
 let scene,person,fx,id,data,t=0,playing=false,anchor=0,done=false,control=false,progress=0,offset=0
 const fault=()=>$('fault').value
 $('host').textContent='T01 / HOST '+host.id+' / '+host.locale.toUpperCase()
 sets.forEach((id,i)=>$('set').add(new Option(['Jalur putus','Suara di balik pintu','Koridor','Hutan','Kota','Tangga','Ruang gelap','Padang'][i],id)))
 $('set').value=host.initial
 function silence(){active.splice(0).forEach(s=>s.stop())}
 function schedule(){
 silence();if(!playing||$('mute').checked)return
 for(let [key,start,gain] of data.audio){
 if(fault()==='late'&&['knock','crash'].includes(key))start++
 const src=ctx.createBufferSource(),amp=ctx.createGain();src.buffer=buffers[key]
 if(t>=start+src.buffer.duration)continue
 amp.gain.value=gain;src.connect(amp).connect(ctx.destination)
 src.start(ctx.currentTime+Math.max(0,start-t),Math.max(0,t-start));active.push(src)
 }
 }
 function draw(){
 const f=fault(),bridge=id==='bridge'
 pose(person,t,bridge,f)
 if(bridge){
 fx(f==='intact'?0:t)
 scene.traverse(m=>{if(m.userData.drop){
 const d=f==='intact'?0:Math.min(2,Math.max(0,t-3-.035*(m.userData.drop-3)))
 m.position.y=-.1-4.9*d*d;m.rotation.x=d*2
 }})
 }else if(id==='door'){
 const shadow=scene.getObjectByName('shadow1')
 shadow.visible=t>=(f==='early'?2:7)
 shadow.position.x=.58-Math.min(.57,Math.max(0,t-7)*.65)
 }
 frame(camera,id,f==='cut'&&t>=3&&t<data.cuts[2]?data.cuts[2]:t,person.position.z,f)
 if(control){if(bridge){person.position.x+=offset;camera.position.x+=offset}else{person.position.z+=offset;camera.position.z+=offset}}
 const row=data.captions.find(([a,b])=>a<=t&&b>t)
 caption.textContent=row&&$('cc').checked?(f==='spoiler'&&row[0]===3?'Raka / Aku sendirian.':row[host.alt?3:2]):''
 canvas.style.filter=f==='dark'&&t>3&&t<9?'brightness(12%)':''
 $('bar').value=t;$('clock').textContent=t.toFixed(2)+' / '+data.duration+' s'
 $('status').textContent=control?'Kontrol aktif · W/S maju dan mundur':done?'Kontrol terkunci':playing?'Berjalan':'Inspeksi'
 $('go').textContent=playing?'Jeda':t===data.duration?'Ulang':'Putar'
 r.render(scene,camera)
 }
 function pause(){playing=false;silence()}
 function seek(v){pause();t=Math.min(data.duration,Math.max(0,v));control=false;done=false;offset=0;draw()}
 function finish(){pause();t=data.duration;done=true;control=fault()!=='lock';progress=1;offset=0;draw()}
 function init(){
 pause()
 if(scene)scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.shadow?.dispose()})
 id=$('set').value;data=scenes[id]||{duration:8,cuts:[0],captions:[],audio:[]}
 $('bar').max=data.duration;$('fault').replaceChildren()
 for(const [k,[name,scope]] of Object.entries(cases))if(k==='clean'||scenes[id]&&(scope==='both'||scope===id))$('fault').add(new Option(name,k))
 scene=new T.Scene();set(scene,id,host.alt);light(scene,id,host.alt)
 person=actor(scene,host.alt);fx=id==='bridge'?dust(scene):null;progress=0;seek(0)
 }
 function tick(){
 if(!playing)return
 t=ctx.currentTime-anchor
 if(t>=data.duration)finish();else draw()
 }
 async function play(){
 if(playing){pause();draw();return}
 await ctx.resume();await ready
 if(t>=data.duration)seek(0)
 playing=true;anchor=ctx.currentTime-t;schedule();draw()
 }
 $('set').onchange=init;$('fault').onchange=()=>seek(0);$('cc').onchange=draw;$('mute').onchange=schedule
 $('bar').oninput=e=>seek(+e.target.value);$('go').onclick=play;$('skip').onclick=finish;$('reset').onclick=()=>seek(0)
 $('next').onclick=()=>seek(t+1/30);$('back').onclick=()=>seek(t-1/30)
 window.addEventListener('keydown',e=>{
 if(control&&['w','s'].includes(e.key)){offset=T.MathUtils.clamp(offset+(e.key==='w'?1:-1)*.2,-.6,id==='bridge'?6:1);draw();return}
 if(['SELECT','INPUT'].includes(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(t+(e.key==='ArrowLeft'?-1:1)/30)
 })
 init();if(host.loop)host.loop(tick);else r.setAnimationLoop(tick)
 window.lab={ready,seek,finish,play,draw,state:()=>({id,t,playing,control,progress,offset,shot:camera.position.toArray(),pose:person.position.toArray(),sounds:active.length,caption:caption.textContent})}
}
