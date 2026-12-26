import {mount,version} from './core.js'
import {door,story,dispose} from './clips.js'
import {game} from './game.js'
const $=key=>document.getElementById(key)
const {profile,audio,take}=JSON.parse($('data').textContent)
const en=profile.alt,tx=(id,english)=>en?english:id
const ctx=new AudioContext(),buffers={},gameplay=game(profile,$('view'))
const {renderer:r,state,paint,move}=gameplay
const ready=Promise.all(Object.entries(audio).map(async([name,b64])=>{
 buffers[name]=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)
})).then(()=>true,()=>false)
let exitMs=0,silent=false,fakeHidden=false,returns=0,last='',now=0,lastShot='',lastFrame='',mixer=false
const clock=()=>performance.now()/1000
const host={
 context:ctx,hidden:()=>document.hidden||fakeHidden,now:clock,paint,
 capture(id){state.control=false;state.camera='film';return id},
 restore(id,commit){
  const exit=performance.now();if(commit&&!state.commits.includes(id))state.commits.push(id)
  state.camera='host';state.control=true;returns++;$('cc').textContent='';lastShot='';paint();exitMs=performance.now()-exit
 },
 canHear:()=>!silent&&!mixer&&ctx.state==='running',
 async unlock({fault}){
  silent=true
  if(fault==='blocked'||fault==='lateAudio')return
  try{await Promise.race([ctx.resume(),new Promise(ok=>setTimeout(ok,450))]);silent=ctx.state!=='running'}catch{}
 },
 async prepare({id,fault,delay=0}){
  if(delay)await new Promise(ok=>setTimeout(ok,delay))
  if(!(await ready))throw Error('decode')
  const config={...profile,reduced:$('reduce').checked}
  if(fault==='ambiguous')config.rig=profile.rig.map(()=>profile.rig[0])
  const obj=id==='door'?door(config,take):story(id,config)
  const draw=t=>{
   const v=obj.draw(t)
   if($('cc').textContent!==v.cc)$('cc').textContent=v.cc
   lastShot=v.shot
   r.render(obj.scene,obj.camera)
   lastFrame=obj.camera.matrixWorld.elements.map(x=>x.toFixed(5)).join(',')
  }
  return {duration:obj.duration,rate:30,audio:obj.audio,buffers:fault==='missing'?{}:buffers,
   prime(){obj.draw(0);r.compile(obj.scene,obj.camera)},
   draw,dispose(){dispose(obj.scene);r.renderLists.dispose()}}
 }
}
const ctl=mount(host)
function sync(){
 const x=ctl.info(),inGame=x.phase==='game',busy=x.phase==='loading'
 const status=[x.phase,x.frame,x.reason,state.x,state.score,state.commits.length,mixer].join('|')
 if(status===last)return
 last=status
 $('clip').disabled=$('reduce').disabled=!inGame
 $('start').disabled=busy
 $('skip').disabled=inGame||busy
 $('cancel').disabled=inGame
 $('range').disabled=inGame||busy
 $('range').max=Math.round(x.duration*30)||1
 $('range').value=x.frame<0?0:x.frame
 $('start').textContent=inGame?tx('Putar','Play'):busy?tx('Memuat','Loading'):x.phase==='paused'?tx('Lanjut','Resume'):tx('Jeda','Pause')
 $('pos').textContent=inGame?tx('Kontrol aktif','In control')+' · '+(en?'← →':'A / D')+' · '+state.score+'/3':(x.frame/30).toFixed(2)+' s · '+lastShot
 $('status').textContent=inGame?(x.reason||tx('Siap','Ready'))+' · '+state.commits.length+' '+tx('selesai','cleared'):x.phase+(host.canHear()?'':' · CC')
}
const play=async(opts={})=>{const res=ctl.play({id:$('clip').value,...opts});sync();await res;sync()}
$('start').onclick=()=>{const s=ctl.info().phase;if(s==='game')play();else if(s==='paused')ctl.resume();else ctl.pause();sync()}
$('cancel').onclick=()=>{ctl.cancel();sync()}
$('skip').onclick=()=>{ctl.skip();sync()}
$('range').oninput=e=>{ctl.seek(+e.target.value/30);sync()}
$('mute').onchange=e=>{mixer=e.target.checked;ctl.resync();sync()}
function quality(){
 const width=+$('size').value
 r.setSize(width,width*9/16,false);ctl.repaint()
}
$('size').onchange=quality
window.addEventListener('resize',()=>ctl.repaint())
document.addEventListener('visibilitychange',()=>{ctl.visibility(host.hidden());sync()})
window.addEventListener('keydown',e=>{
 if(e.target.matches('select,input'))return
 if(e.key===profile.keys[0])move(-1)
 if(e.key===profile.keys[1])move(1)
 if(e.key==='Escape')ctl.cancel()
 sync()
})
for(const d of [-1,1])$(d<0?'prev':'next').onclick=()=>{move(d);sync()}
function loop(){
 now=clock()
 if(ctl.info().phase==='playing'){ctl.tick(now);sync()}
}
if(en){
 const gameLoop=()=>{loop();requestAnimationFrame(gameLoop)}
 requestAnimationFrame(gameLoop)
}else r.setAnimationLoop(loop)
paint();sync()
window.lab={play,ready,version,profile,pause:ctl.pause,resume:ctl.resume,skip:ctl.skip,seek:ctl.seek,cancel:ctl.cancel,
 hidden:v=>{fakeHidden=v;ctl.visibility(host.hidden())},
 quality:n=>{$('size').value=n;quality()},
 info:()=>({...ctl.info(),state:structuredClone(state),lastFrame,lastShot,returns,exitMs,cc:$('cc').textContent,
 calls:r.info.render.calls,triangles:r.info.render.triangles,...r.info.memory,programs:r.info.programs.length})}

