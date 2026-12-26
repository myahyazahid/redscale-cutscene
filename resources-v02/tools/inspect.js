import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import poses from '../facial/poses.json'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.001,10000),r=new T.WebGLRenderer({antialias:true,canvas:$('canvas')})
const orbit=new OrbitControls(cam,r.domElement),menu=$('select'),bar=$('#bar'),info=$('output')
r.setSize(800,560,false);cam.aspect=800/560;cam.updateProjectionMatrix()
scene.background=new T.Color(0x263746)
const key=new T.DirectionalLight(0xffedde,2.5);key.position.set(2,4,5)
scene.add(key,new T.HemisphereLight(0xf2f6ff,0xffcca4,1.6))
let root,mix,clips=[],playing=false,last=0,time=0,focus,helper,face
function select(){
 const clip=clips[menu.selectedIndex];mix.stopAllAction();time=0
 if(clip){mix.clipAction(clip).reset().play();bar.max=clip.duration;playing=true}
 else{bar.max=1;time=1;playing=false}
 bar.value=time;render()
}
function render(){
 if(!root)return
 if(clips.length){
 mix.setTime(time)
 if(focus){const v=focus.getWorldPosition(new T.Vector3());cam.position.add(v.clone().sub(orbit.target));orbit.target.copy(v)}
 }else root.traverse(o=>{if(o.morphTargetInfluences){
 o.morphTargetInfluences.fill(0)
 for(const [k,v] of Object.entries(poses[menu.value]||{})){
 const i=o.morphTargetDictionary[k];if(i!==undefined)o.morphTargetInfluences[i]=v*time
 }
 }})
 orbit.update();r.render(scene,cam)
 info.textContent=clips.length?time.toFixed(2)+' / '+bar.max+' s':face?'Intensitas '+Math.round(time*100)+'%':'Statis'
 $('#play').textContent=playing?'Jeda':'Putar';$('#play').disabled=!clips.length
}
$('input').onchange=async e=>{
 try{
 const f=e.target.files[0];if(!f)return
 const bvh=f.name.toLowerCase().endsWith('.bvh')
 let obj=bvh?new BVHLoader().parse(await f.text()):await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await f.arrayBuffer(),'')
 if(root){scene.remove(root);root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}
 if(helper){scene.remove(helper);helper.dispose();helper=null}
 focus=bvh?obj.skeleton.bones[0]:null;root=focus||obj.scene
 scene.add(root);mix=new T.AnimationMixer(root);clips=bvh?[obj.clip]:obj.animations
 if(bvh){helper=new T.SkeletonHelper(root);scene.add(helper)}
 if(!bvh&&clips.length){focus=root.getObjectByName('spine');mix.clipAction(clips[0]).play();mix.setTime(0)}
 root.updateMatrixWorld(true)
 let bounds=new T.Box3().setFromObject(root),morphs=new Set()
 root.traverse(o=>{if(o.morphTargetDictionary)Object.keys(o.morphTargetDictionary).forEach(k=>morphs.add(k))})
 face=morphs.has('AK_09_EyeBlinkLeft')
 if(face)for(const pose of Object.values(poses))for(const k in pose)if(!morphs.has(k))throw Error('Target hilang '+k)
 if(bvh){mix.clipAction(clips[0]).play();mix.setTime(0);root.updateMatrixWorld(true);obj.skeleton.bones.forEach(b=>bounds.expandByPoint(b.getWorldPosition(new T.Vector3())))}
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()).length()
 if(face)root.getObjectByName('Bip01_Head').getWorldPosition(center).add(new T.Vector3(0,.095,.03))
 if(focus)focus.getWorldPosition(center)
 orbit.target.copy(center);cam.position.copy(center).add(new T.Vector3(0,0,face?.65:size*1.55))
 menu.replaceChildren(...(clips.length?clips.map(c=>c.name):face?['neutral',...Object.keys(poses)]:['static']).map(n=>new Option(n,n)))
 select()
 }catch(err){info.textContent=err.message;console.error(err)}
}
menu.onchange=select;bar.oninput=()=>{playing=false;time=+bar.value;render()}
$('#play').onclick=()=>{playing=!playing;render()}
orbit.addEventListener('change',()=>r.render(scene,cam))
r.setAnimationLoop(ms=>{if(playing){time=(time+(ms-last)/1000)%Number(bar.max);bar.value=time;render()}last=ms})
