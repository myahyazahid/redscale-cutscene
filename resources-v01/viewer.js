import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const el=id=>document.getElementById(id),world=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.01,100);
const render=new T.WebGLRenderer({antialias:true,canvas:el('view')});
render.setPixelRatio(Math.min(devicePixelRatio,1.75));world.background=new T.Color(0x172737);
const controls=new OrbitControls(camera,render.domElement);
const key=new T.DirectionalLight(0xfff8ed,2.7);key.position.set(3,5,3);
const rim=new T.DirectionalLight(0xbadfff,1.9);rim.position.set(-2,3,-3);
world.add(new T.HemisphereLight(0xe2f4ff,0xd7cfc6,1.8),key,rim,new T.GridHelper(24,96,0x558899,0x304253));
let asset,mixer,helper,duration=0,t=0,playing=true,loaded={},last=0,anchor,focus=new T.Vector3();
function frame(){
 const box=new T.Box3().setFromObject(asset.scene,true),h=Math.max(box.getSize(new T.Vector3()).y,.95);
 controls.target.copy(box.getCenter(new T.Vector3()));camera.position.copy(controls.target).add(new T.Vector3(.82,.27,1.7).multiplyScalar(h));controls.update();
}
function seek(){if(!duration)return;mixer.setTime(t);asset.scene.updateMatrixWorld(true);el('scrub').value=t;el('time').textContent=t.toFixed(2)+' / '+duration.toFixed(2)+' s';
 if(anchor){const cur=anchor.getWorldPosition(new T.Vector3());cur.y=0;let diff=cur.clone().sub(focus);camera.position.add(diff);controls.target.add(diff);focus.copy(cur)}}
function choose(){
 mixer.stopAllAction();t=0;const c=asset.animations[el('clip').selectedIndex];duration=c?.duration||0;
 if(c){mixer.clipAction(c).play();el('scrub').max=duration;seek()}else el('time').textContent='Static';
 for(const id of ['clip','scrub','play'])el(id).disabled=!c;
 frame()
}
async function load(){
 const n=el('model').value;
 el('status').textContent='Loading...';
 try{
 if(!loaded[n]){
 const a=Uint8Array.from(atob(window.models[n]),c=>c.charCodeAt(0));
 loaded[n]=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(a.buffer,'');
 }
 if(n!==el('model').value)return;
 if(asset){world.remove(asset.scene,helper);helper.dispose()}
 asset=loaded[n];mixer=new T.AnimationMixer(asset.scene);helper=new T.SkeletonHelper(asset.scene);helper.visible=el('bones').checked;helper.material.depthTest=false;helper.renderOrder=9;world.add(asset.scene,helper);
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});
 anchor=asset.scene.getObjectByName('Hips');focus.set(0,0,0);
 el('clip').replaceChildren(...asset.animations.map(c=>new Option(c.name,c.name)));
 if(asset.animations.length)el('clip').value='PickUpBox';
 el('status').textContent=['22 joints / 10 clips / CC BY 3.0','80 joints / 30 finger joints / MIT','Table 0.75 m / cylinder / box'][n];
 choose()
 }catch(e){el('status').textContent=String(e);console.error(e)}
}
el('model').onchange=load;el('clip').onchange=choose;el('bones').onchange=()=>helper.visible=el('bones').checked;el('reset').onclick=frame;
function toggle(v){playing=v;el('play').textContent=v?'Pause':'Play'}
el('play').onclick=()=>toggle(!playing);el('scrub').oninput=()=>{toggle(false);t=+el('scrub').value;seek()};
function resize(){let {clientWidth:w,clientHeight:h}=el('view');camera.aspect=w/h;camera.updateProjectionMatrix();render.setSize(w,h,false)}
window.addEventListener('resize',resize);resize();load()
render.setAnimationLoop(now=>{if(duration&&playing){t=(t+Math.min(.08,(now-last)/1000)*Number(el('speed').value))%duration;seek()}last=now;controls.update();render.render(world,camera)})