import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const base=pathToFileURL(process.argv[2]+'/').href
const T=await import(base+'build/three.module.js')
const {BVHLoader}=await import(base+'examples/jsm/loaders/BVHLoader.js')
const {GLTFExporter}=await import(base+'examples/jsm/exporters/GLTFExporter.js')
globalThis.FileReader=class{readAsArrayBuffer(b){b.arrayBuffer().then(x=>{this.result=x;this.onloadend()})}}
const V=(...a)=>new T.Vector3(...a),dir='mocap/'
const clips=[], files=fs.readdirSync(dir).filter(n=>/^Female1_(A01_|A04_|A05_|A06_LiftBox\.|A07_|B01_|B02_WalkToStand\.|B03_|B09_|C03_)/.test(n))
let bones,root
for(const file of files){
 const {skeleton,clip}=new BVHLoader().parse(fs.readFileSync(dir+file,'utf8').replace(/\r+/g,''))
 const b=skeleton.bones.filter(x=>x.name!='ENDSITE')
 if(!bones){bones=b;root=b[0];root.position.set(0,1,0); for(const j of skeleton.bones.slice(1))j.position.multiplyScalar(.01);root.updateMatrixWorld(true)}
 const off=skeleton.bones[0].position.clone()
 const txt=fs.readFileSync(dir+file,'utf8').match(/OFFSET\s+([-.\d]+)\s+([-.\d]+)\s+([-.\d]+)/)
 clip.tracks=clip.tracks.filter(t=>t.name.endsWith('quaternion')||t.name=='Hips.position')
 const tr=clip.tracks.find(t=>t.name=='Hips.position'), x=tr.values[0],z=tr.values[2]
 for(let i=0;i<tr.values.length;i+=3){tr.values[i]=(tr.values[i]-x)*.01;tr.values[i+1]=(tr.values[i+1]-Number(txt[2]))*.01;tr.values[i+2]=(tr.values[i+2]-z)*.01}
 clip.name=file.slice(12,-4)
 if(clip.tracks.some(t=>!t.values.every(Number.isFinite)))throw Error(file)
 clips.push(clip)
}
const P=[],N=[],C=[],I=[],W=[]
function ell(j,p,scale,color,q=new T.Quaternion()){
 const geo=new T.SphereGeometry(1,16,12).toNonIndexed()
 geo.scale(...scale);geo.applyQuaternion(q);geo.translate(...p.toArray())
 P.push(...geo.attributes.position.array);N.push(...geo.attributes.normal.array)
 const c=new T.Color(color)
 for(let i=0;i<geo.attributes.position.count;i++){C.push(...c.toArray());I.push(bones.indexOf(j),0,0,0);W.push(1,0,0,0)}
}
for(const j of bones){
 const p=j.getWorldPosition(V()),name=j.name,teal=0x1BABA6,navy=0x24394B,ivory=0xece6db,gold=0xf29945
 if(name=='Hips')ell(j,p.clone().add(V(0,-.03,-.032)),[.145,.105,.108],navy)
 if(name=='Spine')ell(j,p.clone().add(V(0,.02,0)),[.119,.14,.093],navy)
 if(name=='Spine1')ell(j,p.clone().add(V(0,.098,.01)),[.187,.174,.116],teal)
 if(name=='Head'){ell(j,p.clone().add(V(0,.047,.008)),[.093,.127,.103],ivory);ell(j,p.clone().add(V(0,.06,.079)),[.079,.037,.034],navy)}
 if(name.includes('ToeBase'))continue
 if(/Arm|Leg|Shoulder|Foot|Neck|Hand/.test(name)){
 const target=j.children[0].getWorldPosition(V()),a=target.clone().sub(p),l=a.length()
 const r=/UpLeg/.test(name)?.081:/Leg/.test(name)?.06:/Foot/.test(name)?.057:/Shoulder/.test(name)?.054:/Hand/.test(name)?.039:.045
 ell(j,p,[r*.85,r*.85,r*.85],navy)
 ell(j,p.clone().lerp(target,.51),[r,l*.57,r*.94],/Hand/.test(name)?gold:/Foot|UpLeg/.test(name)?navy:/ForeArm|Shoulder/.test(name)?teal:ivory,new T.Quaternion().setFromUnitVectors(V(0,1,0),a.normalize()))
 }
}
const geo=new T.BufferGeometry()
for(const [name,d,k] of [['position',P,3],['normal',N,3],['color',C,3],['skinWeight',W,4]])geo.setAttribute(name,new T.Float32BufferAttribute(d,k))
geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4))
const m=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
m.name='StudioMannequin';m.add(root);m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones))
const save=async(obj,file,animations=[])=>fs.writeFileSync('models/'+file+'.glb',Buffer.from(await new GLTFExporter().parseAsync(obj,{binary:true,animations})))
await save(m,'studio-accad',clips)
const props=new T.Group()
function add(name,g,x,y,z,color){let o=new T.Mesh(g,new T.MeshStandardMaterial({color}));o.position.set(x,y,z);o.name=name;props.add(o)}
add('TableTop',new T.BoxGeometry(1.2,.05,.65),0,.725,0,0xb47552)
for(let i of [-1,1])for(let j of [-1,1])add('Leg'+i+j,new T.BoxGeometry(.06,.7,.06),i*.52,.35,j*.25,0x364554)
add('GripCylinder',new T.CylinderGeometry(.022,.022,.24,32),.3,.87,0,0x15a190)
add('Box',new T.BoxGeometry(.32,.22,.23),-.25,.86,0,0xe9a144)
await save(props,'contact-lab')
console.log(bones.length,clips.map(c=>[c.name,c.duration]))
