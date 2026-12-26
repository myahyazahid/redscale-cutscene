import * as T from 'three'
import {createRig} from '../contact/rig.js'
import {workshop,compose} from './studio.js'

const $=id=>document.getElementById(id)
const tracks=JSON.parse($('tracks').textContent)
const r=new T.WebGLRenderer({canvas:$('frame'),antialias:true})
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
const camera=new T.PerspectiveCamera(36,16/9,.01,30)
const phases={approach:'Mendekat',touch:'Sentuh',grasp:'Genggam',lift:'Angkat',hold:'Tahan',place:'Letakkan',settle:'Topang',release:'Lepas',free:'Bebas'}
let scene,rig,frames,token=0,track,index=0,start=0,state='loading',commits=0,zoom=1,archive=false
const info=()=>({track,index,state,commits,zoom,archive,frames:frames?.length,...r.info.memory,calls:r.info.render.calls,triangles:r.info.render.triangles})
function sync(){
 $('world').textContent=(state==='world'?'Kontrol aktif':archive?'Arsip':'Inspeksi')+' · Misi '+commits+'/1'
 $('play').textContent=state==='playing'?'Jeda':state==='world'?'Ulang':'Putar'
 $('skip').disabled=$('cancel').disabled=state==='world'||state==='loading'
 $('play').disabled=$('seek').disabled=$('replay').disabled=state==='loading'
}
function draw(i=index,view=$('view').value,overlay=$('overlay').checked){
 if(!frames)return
 index=Math.min(frames.length-1,Math.max(0,Math.round(i)))
 const f=frames[index]
 rig.apply(f,overlay)
 const m=rig.measure()
 compose(camera,$('clip').value,$('host').value,f,view)
 camera.zoom=zoom;camera.updateProjectionMatrix()
 r.render(scene,camera)
 $('seek').value=index
 $('phase').textContent=phases[f.phase]
 $('index').textContent=index+' / '+(frames.length-1)
 $('legend').hidden=!overlay
 $('time').textContent=(index/30).toFixed(2)+' s'
 const values=[m.gap,m.penetration,m.drift,m.slip]
 $('values').textContent=['Celah','Tembus','Drift','Slip'].map((label,j)=>label+' '+(values[j]*1000).toFixed(2)).join(' · ')+' mm'
 $('values').classList.toggle('warn',Math.max(...values)>.002)
 $('mission').textContent=f.lock?'Kontak wajib':'Gerak bebas'
 return Object.fromEntries(['gap','penetration','drift','slip'].map(k=>[k,m[k]]))
}
function dispose(){
 const resources=new Set()
 scene?.traverse(o=>{if(o.geometry)resources.add(o.geometry)
 for(const m of [o.material].flat())if(m)resources.add(m)
 if(o.shadow)resources.add(o.shadow)})
 resources.forEach(v=>v.dispose())
 r.renderLists.dispose()
}
async function load(host,clip,version){
 const ticket=++token
 state='loading';frames=null;sync()
 $('phase').textContent='Memuat…'
 const key=[host,clip,version].join('-')
 try{
  const {packed,sha256}=tracks[key]
  const bytes=Uint8Array.from(atob(packed),s=>s.charCodeAt(0))
  const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('')
  if(ticket!==token)return
  if(hash!==sha256)throw Error('Hash animasi tidak cocok')
  $('host').value=host;$('clip').value=clip;$('version').value=version
  frames=JSON.parse(new TextDecoder().decode(raw))
  dispose();scene=new T.Scene();workshop(scene,host);rig=createRig(scene,{host,clip,tableY:.86})
  $('seek').max=frames.length-1
  state='paused';track=key;commits=0;archive=false;zoom=1;draw(0);sync()
 }catch(e){if(ticket===token)$('phase').textContent='Gagal memuat · '+e.message;throw e}
}
function end(commit){
 if(!frames||state==='world')return
 state='world';zoom=1
 if(commit&&!archive)commits=1
 draw(commit?frames.length-1:0)
 archive=false;sync()
}
function pause(){if(state==='playing'){state='paused';sync()}}
function seek(n){
 if(!frames)return
 if(state==='world')archive=true
 state='paused';zoom=1;draw(n);sync()
}
function play(){
 if(!frames)return
 if(state==='playing')return pause()
 if(state==='world'||index===frames.length-1)seek(0)
 start=performance.now()-index/30*1000/+$('rate').value
 state='playing';sync()
}
function loop(now){
 if(state==='playing'){
  const n=Math.max(0,Math.floor((now-start)*.03*+$('rate').value))
  if(n>=frames.length-1)end(true)
  else if(n>index)draw(n)
 }
 requestAnimationFrame(loop)
}
const reset=()=>load($('host').value,$('clip').value,$('version').value)
for(const name of ['clip','host','version','reset'])$(name)[name==='reset'?'onclick':'onchange']=reset
for(const name of ['view','overlay'])$(name).onchange=()=>draw()
$('rate').onchange=()=>{if(state==='playing'){pause();play()}}
$('play').onclick=play;$('seek').oninput=()=>seek(+$('seek').value)
$('skip').onclick=()=>end(true);$('cancel').onclick=()=>end(false)
$('replay').onclick=()=>{archive=true;seek(0);play()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
document.onkeydown=e=>{
 if(e.target.matches('select,input')||!frames)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(index+(e.key==='ArrowLeft'?-1:1))}
 if(state==='world'&&['KeyW','KeyS'].includes(e.code)){
  zoom=T.MathUtils.clamp(zoom+(e.code==='KeyW'?.05:-.05),.75,1.45);draw()
 }
}
window.demo={load,draw,info,seek,pause,play,ready:reset()}
requestAnimationFrame(loop)
