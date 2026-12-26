import {interior} from './interior.js'
let room
import {threshold} from './threshold.js'
let updateLight
import * as T from 'three'
import {set} from '../environments/sets.js'
import {light} from '../lighting/presets.js'
import {actor} from '../characters/actor.js'
import {dust} from '../vfx/dust.js'
import {guard,createSession} from './state.js'
import pack from './pack.json'
const $=id=>document.getElementById(id)
const r=new T.WebGLRenderer({antialias:true,canvas:$('screen')})
const hd=location.hash==='#720p'
r.setSize(hd?1280:960,hd?720:540,false);r.shadowMap.enabled=true
const camera=new T.PerspectiveCamera(50,16/9,.05,80),ctx=new AudioContext(),buffers={},active=new Set()
let scene,rig,bank,session,nodes,fx,take,fr=0,running=false,anchor=0,token=0,alt=false,mode='candidate',id='bridge'
const ready=Promise.all(Object.entries(pack.audio).map(async([k,v])=>{
 buffers[k]=await ctx.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer)
}))
const long={bridge:['[Terdengar langkah kaki berlari di atas papan kayu]','[Papan kayu patah dan jembatan runtuh di depan pelari]'],door:['[Terdengar dua ketukan dari balik pintu yang tertutup]','Suara dari luar pintu  /  Aku datang sendirian.','Penjaga di dalam ruangan  /  Tunggu di situ.']}
function draw(n){
 fr=Math.max(0,Math.min(Math.round(n),take.frames.length-1))
 const s=take.frames[fr],t=fr/30
 nodes.forEach((o,i)=>{const a=s.pose[i];o.position.fromArray(a);o.quaternion.fromArray(a,3);o.scale.fromArray(a,7)})
 if(id==='bridge'){
 fx(s.fx);s.props.forEach((d,i)=>{const o=scene.getObjectByName('plank'+(i+3));o.position.y=-.1-4.9*d*d;o.rotation.x=2*d})
 }else{
 const o=scene.getObjectByName('shadow1');o.visible=s.props[0];o.position.x=s.props[1];updateLight('acting',s.props);room.visible=true;scene.getObjectByName('ground').visible=!room.visible
 }
 camera.position.fromArray(s.camera);camera.quaternion.fromArray(s.camera,3);camera.fov=s.camera[7]
 const state=session.state()
 if(s.end&&state.world.control&&state.world.commits){
 const axis=id==='bridge'?'x':'z'
 const view=bank.takes.candidate.frames.at(-1).camera
 camera.position.fromArray(view);camera.quaternion.fromArray(view,3);camera.fov=view[7]
 const delta=state.offset*(id==='bridge'?1:-1);rig.position[axis]+=delta;camera.position[axis]+=delta
 }
 if($('side').checked){
 const c=id==='bridge'?new T.Vector3(0,1,rig.position.z):new T.Vector3(.55,1,.4)
 camera.position.copy(c).add(new T.Vector3(-3.2,.55,1.25));camera.lookAt(c);camera.fov=43
 }
 camera.updateProjectionMatrix()
 const extended=$('condition').value==='long'
 $('cc').textContent=s.cc&&extended?(mode==='candidate'&&t>=9.3?'Penjaga di dalam ruangan  /  '+bank.lines.id[+(fr>=bank.split)]:long.door[t<3?0:t<9.3?1:2]):s.cc
 $('timeline').value=fr;$('time').textContent=t.toFixed(2)+' / '+bank.seconds+' s'
 $('frame').textContent='f'+fr+' · '+s.shot
 $('play').textContent=running?'Jeda':s.end?'Ulang':'Putar'
 $('state').textContent=({ready:'Siap',running:running?'Berjalan':'Jeda',complete:'Kontrol kembali · W/S',cancelled:'Dibatalkan · status awal dipulihkan','archive-end':'Arsip selesai · progres tetap'})[state.phase]
 $('mission').textContent=(id==='bridge'?state.world.bridge+' / '+state.world.route:state.world.door)+' · '+state.world.commits+' komit'
 r.render(scene,camera)
}
function stop(){token++;running=false;for(const a of active)a.stop();active.clear()}
function schedule(){
 if($('condition').value==='mute')return
 for(const a of take.audio){
 const offset=Math.max(0,ctx.currentTime-anchor-a.at)
 if(offset>=a.length)continue
 const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffers[a.asset];gain.gain.value=a.gain
 src.connect(gain).connect(ctx.destination);src.onended=()=>active.delete(src)
 src.start(Math.max(ctx.currentTime,anchor+a.at),(a.offset||0)+offset,a.length-offset);active.add(src)
 }
}
function select(version){
 const next=bank.takes[version]
 if(!next||guard(bank,next)!=='ok')throw Error('Versi ditolak')
 stop();session.end(true);mode=version;take=next;$('version').value=mode
 draw(fr)
}
function init(){
 stop()
 scene?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()})
 id=$('scene').value;alt=$('host').value==='b';bank=pack.banks[$('host').value+'-'+id]
 session=createSession(id);fr=0
 scene=new T.Scene();set(scene,id,alt);room=interior(scene,alt);updateLight=threshold(scene);light(scene,id,alt);rig=actor(scene,alt)
 const boots=[];nodes=[]
 rig.traverse(o=>{if(o.isGroup||o.name.startsWith('eye'))nodes.push(o);if(o.name==='boot')boots.push(o)})
 nodes.push(...boots)
 fx=id==='bridge'?dust(scene):null
 $('timeline').max=bank.rate*bank.seconds
 select(mode)
}
function finish(cancel=false){
 stop()
 const prior=session.state()
 if(prior.phase!=='running')return
 session.end(cancel)
 const restore=cancel||prior.archive
 draw(restore?(prior.world.commits?bank.seconds*30:0):bank.seconds*30)
}
async function play(archive=false){
 if(running&&!archive){stop();draw(fr);return}
 if(archive){stop();session.end(true);fr=0}
 if(fr===bank.seconds*30)fr=0
 const k=++token
 session.begin(archive)
 await Promise.all([ctx.resume(),ready])
 if(token!==k)return
 anchor=ctx.currentTime-fr/30;running=true;schedule();draw(fr)
}
function seek(n){stop();session.end(true);draw(n)}
function skip(){
 if(session.state().phase!=='running')session.begin(false)
 finish()
}
function tick(){
 if(!running)return
 const n=Math.floor((ctx.currentTime-anchor)*30)
 if(n>=bank.seconds*30)finish()
 else if(n!==fr)draw(n)
}
$('play').onclick=()=>play();$('skip').onclick=skip;$('cancel').onclick=()=>finish(true)
$('archive').onclick=()=>play(true);$('reset').onclick=init
$('rollback').onclick=()=>select('original')
$('version').onchange=e=>select(e.target.value)
$('scene').onchange=$('host').onchange=init
$('condition').onchange=()=>{const was=running;stop();draw(fr);if(was)play()}
$('timeline').oninput=e=>seek(+e.target.value)
$('side').onchange=()=>draw(fr)
window.onkeydown=e=>{
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(fr+(e.key==='ArrowLeft'?-1:1))
 if(session.input(e.key))draw(fr)
}
init();r.setAnimationLoop(tick)
window.mvp={ready,draw,play,skip,finish,select,seek,advance:()=>session.advance(),info:()=>({...session.state(),mode,fr,active:active.size,running,position:rig.position.toArray(),camera:camera.position.toArray(),interior:room.visible,soft:scene.getObjectByName("pool").visible,calls:r.info.render.calls,triangles:r.info.render.triangles}),snapshot:()=>({s:take.frames[fr],audio:take.audio}),bank:()=>bank}

