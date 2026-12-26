import {make,script} from './scene.js'
import {WebGLRenderer,PerspectiveCamera,Vector3} from 'three'
const el=id=>document.getElementById(id),canvas=document.querySelector('canvas'),v=el('track')
const r=new WebGLRenderer({canvas,antialias:true}),cam=new PerspectiveCamera(38,16/9,.03,160)
const scenes=new Map()
let film,variant,frames,f=-1,vertical,marks
const teluk=[[0,'Menunggu','Perhatikan ruang antara tangan dan badan.'],[3.6,'Refleks','Beralih ke wajah depan untuk memeriksa kedip dan bahu.'],[4.03,'Menahan','Lutut menekuk dan lengan menahan tubuh dengan jeda berbeda.'],[4.73,'Langkah mundur','Bandingkan kaki yang terangkat dan kaki tumpu dari samping.'],[5.8,'Mengikuti sosok','Kepala mengikuti mata sosok yang naik dari bawah jembatan.'],[8.2,'Menetap','Bandingkan dua versi Teluk. Amati bukaan dada, siku dan jarak mundur.']]
const gerbang=[[0,'Mendekat','Langkah Nara dipertahankan dari acuan.'],[2.85,'Bicara','Amati mulut Nara dan perubahan kecil pada posisi kepala.'],[4.58,'Menoleh','Gunakan wajah depan untuk melihat reaksi yang tersembunyi di balik shot lampu.'],[6.03,'Menilai','Jati kembali memandang Nara.'],[7.23,'Menahan','Lengan bawah bersiap sebelum isyarat berhenti mencapai puncaknya.'],[8.46,'Memperingatkan','Perhatikan alis, kepala dan mulut Jati.'],[10.96,'Benturan','Kedua tokoh merespons dampak gerbang dengan kadar berbeda.']]
function scene(take){
 const key=film+take
 if(!scenes.has(key))scenes.set(key,make(film,false,take))
 return scenes.get(key)
}
function draw(n,force=false){
 const i=Math.max(0,Math.min(frames-1,n))
 if(i===f&&!force)return
 f=i;const t=i/30
 const w=vertical?960:800,h=w*9/16
 for(const [j,take] of ['original',variant].entries()){
  const s=scene(take)
  s.draw(t,el('reduce').checked)
  let view=s.camera
  if(el('cam').value!=='main'){
   const who=film==='giant'?s.rig.scout:t<4.2?s.rig.nara:s.rig.jati
   const face=el('cam').value==='front',target=who.root.localToWorld(new Vector3(0,face?1.64:.94,0))
   cam.position.copy(who.root.localToWorld(face?new Vector3(-.24,1.65,1.43):new Vector3(-3.4,1.15,.46)))
   if(film==='gate'&&!face)cam.position.z=3.5
   cam.lookAt(target);view=cam
  }
  r.setViewport(vertical?0:j*w,vertical?(1-j)*h:0,w,h)
  r.setScissor(vertical?0:j*w,vertical?(1-j)*h:0,w,h)
  r.setScissorTest(true);r.render(s.scene,view)
 }
 el('clock').textContent=(i/30).toFixed(2)+' s · f'+i
 el('seek').value=i
 el('cc').textContent=script(film).captions.find(c=>c.from<=t&&c.to>t)?.id||''
 const row=marks.findLast(m=>t>=m[0]-.001)
 el('phase').textContent=row[1];el('notes').textContent=row[2]
}
function resize(){
 vertical=innerWidth<=780
 r.setSize(vertical?960:1600,vertical?1080:450,false)
 draw(Math.max(0,f),true)
}
function seek(n){
 v.pause();draw(n,true);v.currentTime=f/30
}
function load(){
 v.pause();const key=el('take').value
 film=key==='gate'?'gate':'giant';variant=key==='fear'?'fear':'candidate'
 frames=script(film).duration*30;el('seek').max=frames-1
 marks=film==='gate'?gerbang:teluk
 el('marks').replaceChildren(...marks.map(([s,label])=>{
  const b=document.createElement('button');b.textContent=s.toFixed(2)+'  '+label;b.onclick=()=>seek(Math.round(s*30));return b
 }))
 v.src='media/'+key+'.mp4';v.playbackRate=+el('speed').value
 f=0;resize()
}
function tick(){
 if(v.paused)return
 draw(Math.floor(v.currentTime*30+.0001));requestAnimationFrame(tick)
}
v.onplay=()=>{el('play').textContent='Jeda';tick()}
v.onpause=()=>el('play').textContent='Putar'
v.onended=()=>draw(frames-1)
v.onerror=()=>el('error').textContent='Pastikan folder media tersedia di samping halaman ini.'
el('play').onclick=()=>{if(!v.paused)return v.pause();if(f===frames-1)v.currentTime=0;v.play().catch(e=>el('error').textContent=e.message)}
el('prev').onclick=()=>seek(f-1);el('next').onclick=()=>seek(f+1)
el('seek').oninput=e=>seek(+e.target.value)
el('mute').onchange=e=>v.muted=e.target.checked
el('speed').onchange=e=>v.playbackRate=+e.target.value
el('take').onchange=load
el('cam').onchange=el('reduce').onchange=()=>draw(f,true)
document.onvisibilitychange=()=>{if(document.hidden)v.pause()}
window.onresize=resize
load()
