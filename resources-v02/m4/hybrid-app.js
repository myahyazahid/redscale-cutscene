import {WebGLRenderer} from 'three'
import {make} from '../m3/acting/scene.js'
import {hybrid} from './runtime/hybrid.js'
const $=s=>document.querySelector(s),r=new WebGLRenderer({canvas:$('canvas'),antialias:true})
r.setSize(1280,720,false)
const s=make('gate'),actor=s.rig.nara.root,stage=$('figure')
let x=0,done=false,returns=0,awards=0,control=true,reason=''
function render(end,shift){
 s.draw(end?389/30:0)
 actor.position.x+=shift
 r.render(s.scene,s.camera)
}
function status(){
 $('output').textContent=control?'Kontrol aktif · '+(done?'Gerbang tertutup':'Gerbang terbuka')+' · '+awards+' / 1 · '+reason:ctl.phase()
 for(const id of ['start','archive','left','right'])$('#'+id).disabled=!control
 for(const id of ['skip','cancel'])$('#'+id).disabled=control
}
const ctl=hybrid({stage,capture(){
 const snapshot={x,done};control=false;render(false,0);return snapshot
},restore(old,commit,how){
 reason=how;returns++
 if(commit&&!done)awards++
 done=old.done||commit;x=commit?0:old.x
 render(done,x);control=true;status()
}})
function move(k){if(control){x=Math.max(-.45,Math.min(.45,x+k*.09));render(done,x)}}
function begin(archive=false,url='gate.mp4',timeout=9000){ctl.play(url,{archive,timeout,muted:$('#mute').checked});status()}
$('#start').onclick=()=>begin(done)
$('#archive').onclick=()=>begin(true)
$('#skip').onclick=ctl.skip;$('#cancel').onclick=ctl.cancel
$('#left').onclick=()=>move(-1);$('#right').onclick=()=>move(1)
document.onkeydown=e=>{if(e.key==='Escape')ctl.cancel();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
setInterval(()=>{if(!control)status()},200)
render(false,0);status()
window.probe={begin,move,skip:ctl.skip,cancel:ctl.cancel,info:()=>({phase:ctl.phase(),done,control,returns,awards,reason,x,actor:actor.position.toArray(),camera:s.camera.matrixWorld.toArray(),costume:actor.children[0].children[1].children[0].geometry.attributes.color.array.slice(0,12).join(',')})}
