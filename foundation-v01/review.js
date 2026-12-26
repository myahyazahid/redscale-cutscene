import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const $=s=>document.getElementById(s),idx=s=>$(s).selectedIndex,scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.005,150)
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true}),orbit=new OrbitControls(cam,renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
scene.background=new T.Color(0x253745)
const sun=new T.DirectionalLight(0xfff1d9,2.1),rim=new T.DirectionalLight(0xb3dfff,1.9)
sun.position.set(2,4,4);rim.position.set(-3,2,-3)
scene.add(sun,rim,new T.HemisphereLight(0xffffff,0xe4d8cf,1.8),new T.GridHelper(30,60,0x567e91,0x354d5c))
let model,mix,bones,list,target,offset,time=0,playing=true,dur=0,now=0,id=0,scale=1
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const read=s=>loader.parseAsync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,'')
function resize(){const {clientWidth:w,clientHeight:h}=$('view');cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false)}
resize();window.onresize=resize
function pose(){
 const action=mix.clipAction(list[idx("clip")]);action.paused=false;action.enabled=true;mix.setTime(time);model.updateMatrixWorld(true)
 const cur=target.getWorldPosition(new T.Vector3()).add(offset)
 cam.position.add(cur.clone().sub(orbit.target));orbit.target.copy(cur);orbit.update()
 $('at').value=time;$('time').textContent=time.toFixed(2)+' / '+dur.toFixed(2)+' s'
}
function frame(){
 if(!model)return
 let hand=idx('focus'),r=idx('rig')
 const names=[['Bip01_Pelvis','Bip01_R_Hand','Bip01_L_Hand'],['pelvis','hand_r','hand_l'],['Hips','RightHand','LeftHand']]
 target=model.getObjectByName(names[r][hand])
 offset=new T.Vector3()
 const d=new T.Vector3(...[[0,0,1],[hand===1?-1:1,0,0],[0,1,.0001],[0,0,-1]][idx('angle')])
 cam.position.copy(orbit.target).add(d.multiplyScalar((hand ? .74 : 3.65)*Math.max(1,.72/cam.aspect)))
 pose()
}
function select(){
 mix.stopAllAction();const c=list[idx('clip')];time=0;dur=c.duration;$('at').max=dur
 const action=mix.clipAction(c);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.reset().play();frame()
}
function pause(p){playing=!p;$('play').textContent=p?'Putar':'Jeda'}
async function load(){
 const run=++id,r=idx('rig');$('clip').disabled=true;$('at').disabled=true
 try{
 const [g,...extra]=await Promise.all(window.packs[r].map(read))
 if(run!==id)return
 if(model){scene.remove(model,bones);bones.dispose();model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}
 model=g.scene;model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
 list=extra.length?extra.flatMap(o=>o.animations):g.animations
 mix=new T.AnimationMixer(model);bones=new T.SkeletonHelper(model);bones.material.depthTest=false;bones.renderOrder=10;bones.visible=$('bones').checked;scene.add(model,bones)
 $('clip').replaceChildren(...list.map(c=>new Option(c.name,c.name)))
 $('clip').value=['drink','Action_pick_up_from_a_table','PickUpBox'][r]
 $('clip').disabled=false;$('at').disabled=false;select()
 }catch(e){$('time').textContent=e.message;console.error(e)}
}
$('clip').onchange=select;$('rig').onchange=load;$('angle').onchange=frame;$('focus').onchange=frame
$('play').onclick=()=>pause(playing);$('bones').onchange=()=>{if(bones)bones.visible=$('bones').checked}
$('at').oninput=()=>{pause(true);time=+$('at').value;mix.stopAllAction();const a=mix.clipAction(list[idx('clip')]);a.reset().play();pose()}
renderer.setAnimationLoop(n=>{if(model&&playing&&dur){time=(time+Math.min(.07,(n-now)/1000)*Number($('rate').value))%dur;pose()}now=n;renderer.render(scene,cam)})
load()