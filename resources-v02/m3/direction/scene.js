import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3,pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=T.MathUtils.lerp
const cue=(asset,at,gain=1,offset=0,length=3)=>({asset,at,offset,length,gain})
const cc=(from,to,id,en)=>({from,to,id,en})
export function script(id='gate'){
 if(id==='gate')return {duration:13,
 audio:[cue('wind',0,1.1,0,12),cue('wind',12,1.1,2,1),...[.26,.72,1.18,1.64,2.1].map((at,i)=>cue('step',at,.39,[.02,.38,.78,1.18][i%4],.33)),cue('outside',1.29,2.7),cue('knock',4.18,.6,0,1),cue('guard',6.48,1),cue('crash',10.51,.46,0,2.45)],
 captions:[cc(.08,1.99,'[Langkah di atas kayu]','[Footsteps on wood]'),cc(2.48,4.13,'Nara · Aku sendirian.','Nara · I’m alone.'),cc(4.4,5.83,'[Dua ketukan]','[Two knocks]'),cc(7.96,9.53,'Jati · Tunggu di situ.','Jati · Wait there.'),cc(10.76,12.4,'[Benturan keras]','[A heavy impact]')]}
 if(id==='giant')return {duration:11,audio:[cue('wind',0,2.5,0,11),cue('crash',3.29,.55,0,3),cue('wind',5.3,2.2,2,5.7)],captions:[cc(.35,1.97,'[Angin berembus]','[Wind blows]'),cc(3.51,5.07,'[Gemuruh]','[Rumbling]')]}
 throw Error('Unknown scene')
}
export const cuts={gate:[0,2.4,4.2,5.8,7.67,9.7,13],giant:[0,2.3,4.4,7.52,11]}
const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
const dark=0x202637,bronze=0xbe783c,gold=0xffbe53,ivory=0xffe1a0,blue=0x174253,jade=0x318e87,red=0xc65327,skin=0xc2744f
function paint(c,lit=false){return lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.86,flatShading:true})}
function obj(p,type,c,x,y,z,w,h,d,lit=false){
 const geo=type==='orb'?new T.SphereGeometry(.5,12,9):type==='gem'?new T.OctahedronGeometry(.5,0):type==='cone'?new T.ConeGeometry(.5,1,7):type==='bar'?new T.CylinderGeometry(.5,.5,1,10):new T.BoxGeometry()
 const o=new T.Mesh(geo,paint(c,lit));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o
}
const box=(p,...a)=>obj(p,'box',...a),orb=(p,...a)=>obj(p,'orb',...a),rod=(p,...a)=>obj(p,'bar',...a)
function segment(p,c,a,b,r,q=r){
 const v=new V(...a),w=new V(...b),u=w.clone().sub(v)
 const o=new T.Mesh(new T.CylinderGeometry(q,r,u.length(),8),paint(c));o.position.copy(v).lerp(w,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize());p.add(o);return o
}
function batch(p){
 const g=[]
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{if(o.isMesh){
 const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 a.applyMatrix4(inv.clone().multiply(o.matrixWorld));a.deleteAttribute('uv')
 const colors=new Float32Array(a.attributes.position.count*3)
 for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
 a.setAttribute('color',new T.BufferAttribute(colors,3));g.push(a)
 o.geometry.dispose();o.material.dispose()
 }})
 p.clear()
 const merged=mergeGeometries(g)
 p.add(new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9})))
 g.forEach(a=>a.dispose())
}
function contact(p,x,y,z,w,d,alpha=.56){
 const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:alpha}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform float a;void main(){gl_FragColor=vec4(.025,.036,.09,a*(1.-smoothstep(.08,.50,distance(v,vec2(.5)))));}' }))
 o.rotation.x=-pi/2;o.position.set(x,y,z);o.scale.set(w,d,1);p.add(o);return o
}
function valley(scene,alt){
 const staticSet=group(scene),sky=new T.Mesh(new T.SphereGeometry(110,36,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;void main(){vec3 u=normalize(d);float h=smoothstep(-.05,.54,u.y);float s=distance(u,normalize(vec3(.45,.21,-1.)));vec3 c=mix(vec3(1.,.78,.53),vec3(.08,.28,.43),h);c+=vec3(.46,.26,.11)*exp(-5.*s);c=mix(c,vec3(1.,.98,.77),1.-smoothstep(.071,.073,s));gl_FragColor=vec4(c,1.);}`}))
 sky.renderOrder=-3;scene.add(sky)
 scene.fog=new T.FogExp2(0xe5aaa1,.031)
 scene.add(new T.HemisphereLight(0xffebd0,0xa4bbca,1.58))
 for(const [c,i,v] of [[0xffddad,2.12,[4,6,3]],[0xff8751,2.9,[-6,5,-8]],[0x87d4ff,1.1,[-6,4,2]]]){
 const l=new T.DirectionalLight(c,i);l.position.set(...v);scene.add(l)
 }
 for(let j=0;j<3;j++)for(let i=-7;i<=7;i++){
 const x=i*5+Math.sin(j+i),h=3+5*j+4*Math.sin(i*3.5+j)+3*Math.cos(i*.87)
 const z=-17-j*12+Math.cos(i)*2
 obj(staticSet,'cone',j===0?0x236073:0x374561,x,-12,z,10+j*2,20+2*h,12).rotation.z=.11*Math.cos(i)
 }
 box(staticSet,0x235865,0,-4.11,0,130,.2,110)
 for(let i=-12;i<=12;i++){
 box(staticSet,alt?0x815440:i%3===0?0x9c6340:0x8d5538,i*.42,-.08,0,.412,.16,3.9)
 for(const sign of [-1,1])rod(staticSet,bronze,i*.42,.002,sign*1.52,.044,.01,.044)
 }
 for(const sign of [-1,1]){
 box(staticSet,dark,0,-.24,sign*1.48,11,.33,.33)
 box(staticSet,bronze,0,.038,sign*1.85,10.6,.075,.15)
 }
 for(let i=-2;i<=2;i++){
 const x=i*2.4
 if(i===0)continue
 box(staticSet,blue,x,.4,-1.86,.18,1,.18)
 box(staticSet,gold,x,.89,-1.86,.21,.09,.21)
 }
 box(staticSet,blue,0,.69,-1.88,11,.105,.095)
 box(staticSet,bronze,0,.76,-1.88,11,.04,.135)
 batch(staticSet)
 return sky
}
function human(p,isGuard,x,z,k,alt){
 const root=group(p,x,0,z);root.rotation.y=isGuard?-pi/2:pi/2;root.scale.setScalar(k)
 const torso=group(root,0,.855,0),head=group(torso,0,.67,0)
 const coat=isGuard?(alt?0x4c6093:jade):red,trim=isGuard?dark:0x743946
 const body=group(torso),face=group(head)
 rod(body,coat,0,.274,0,.458,.556,.33)
 rod(body,trim,0,.082,0,.476,.094,.353)
 box(body,bronze,0,.082,.174,.108,.062,.022)
 rod(body,dark,0,.565,0,.22,.15,.22)
 orb(body,trim,0,.508,0,.635,.22,.395)
 rod(body,isGuard?blue:gold,0,.585,.015,.47,.118,.425)
 orb(body,gold,0,.47,.2,.096,.096,.05)
 for(let i=0;i<3;i++)orb(body,ivory,0,.376-.073*i,.17,.024,.024,.02)
 if(!isGuard){
 box(body,trim,0,.293,-.239,.396,.42,.157)
 rod(body,bronze,0,.542,-.237,.137,.5,.137).rotation.z=pi/2
 }
 orb(face,isGuard?0xbe7755:0xefaa76,0,.154,.036,.42,.45,.408)
 orb(face,trim,0,.226,-.044,.478,.48,.447)
 orb(face,isGuard?0xa86548:0xde8e5b,0,.128,.236,.064,.079,.061)
 if(isGuard){
 orb(face,blue,0,.311,-.012,.539,.366,.532)
 rod(face,bronze,0,.294,0,.545,.048,.545)
 rod(face,blue,0,.27,0,.578,.025,.578)
 obj(face,'gem',gold,0,.327,.258,.113,.145,.049)
 orb(face,dark,0,-.005,.134,.25,.119,.15)
 }else{
 orb(face,red,0,.315,-.032,.556,.376,.525)
 rod(face,gold,0,.311,0,.55,.072,.536)
 orb(face,red,0,.403,-.11,.427,.276,.376)
 orb(face,trim,0,.206,-.27,.179,.244,.23)
 }
 const legs=[],arms=[],eyes=[],brows=[]
 for(const sign of [-1,1]){
 orb(face,skin,.199*sign,.149,.01,.079,.12,.087)
 orb(face,gold,.214*sign,.085,.03,.039,.072,.038)
 const eye=group(head,.091*sign,.192,.216)
 orb(eye,ivory,0,0,0,.076,.047,.028)
 orb(eye,dark,0,.001,.012,.037,.043,.025)
 orb(eye,0xffffff,-.006,.009,.024,.011,.011,.005,true)
 eyes.push(eye)
 brows.push(box(head,dark,sign*.092,.244,.211,.096,.019,.025))
 const arm=group(torso,sign*.293,.46,0),elbow=group(arm,0,-.329,0)
 rod(arm,coat,0,-.146,0,.166,.36,.164)
 orb(arm,trim,0,.003,0,.193,.178,.196)
 rod(elbow,trim,0,-.142,0,.149,.31,.15)
 rod(elbow,gold,0,-.251,0,.155,.04,.152)
 orb(elbow,skin,0,-.338,.021,.147,.177,.153)
 arms.push({arm,elbow,sign})
 const hip=group(root,.134*sign,.86,0),knee=group(hip,0,-.4,0),ankle=group(knee,0,-.395,0)
 rod(hip,trim,0,-.181,0,.185,.434,.194)
 rod(knee,dark,0,-.183,0,.156,.41,.157)
 rod(knee,bronze,0,-.135,0,.17,.045,.17)
 box(ankle,dark,0,0,.046,.188,.13,.307)
 const shade=contact(root,.134*sign,.006,0,.33,.54)
 legs.push({hip,knee,ankle,shade,sign})
 }
 const mouth=orb(head,0x54242a,0,.062,.21,.093,.016,.017)
 batch(face);batch(body)
 const shadow=contact(root,0,.003,0,.93,1.18,.44)
 function act(t,walk,turn,pitch,say,stop,startle=0){
 const u=(t+.125)/.46
 // 5 planted steps, half-stride at start and end. Foot channels in actor space.
 const stride=.394,dist=q=>stride*Math.max(0,Math.min(4,q-.5))
 const q=Math.min(5,Math.max(0,u)),travel=walk?dist(q):0
 const moving=walk?ease(q,0,.45)-ease(q,4.25,5):0
 if(walk)root.position.x=x+travel
 const bob=-.032*moving*(.5+.5*Math.cos(2*pi*q))
 torso.position.y=.855+bob-.034*startle
 torso.rotation.set(.025*Math.sin(t*2.1)+.105*moving-.104*startle,.22*turn+.055*moving*Math.cos(pi*q),.017*Math.sin(t*1.8))
 head.rotation.set(pitch,turn*.78,-.065*startle)
 for(let i=0;i<2;i++){
 const blink=Math.max(...[1.08,3.91,4.54,6.94,10.85].map(a=>1-cl(Math.abs(t-a)/.09)))
 eyes[i].scale.y=1-.94*blink
 brows[i].rotation.z=(i?1:-1)*(.034+.26*stop-.16*startle)
 brows[i].position.y=.244+.026*startle-.014*stop
 }
 mouth.scale.y=.014+say*(.033+.021*Math.sin(t*33))+.024*startle
 for(const {arm,elbow,sign} of arms){
 const lead=sign>0?stop:0
 arm.rotation.set(.39*sign*Math.cos(pi*q)*moving-.97*lead-.28*startle,0,sign*(.096+.107*lead+.18*startle))
 elbow.rotation.x=-.2-.52*lead-.49*startle-.27*moving
 }
 for(const {hip,knee,ankle,shade,sign} of legs){
 let foot=0,lift=0
 if(walk)for(let i=sign===1?0:1;i<5;i+=2){
 const f=ease(q,i,i+1)
 foot=mix(foot,dist(i+1.5),f)
 lift+=.104*Math.sin(pi*f)
 }
 const dz=(foot-travel)/k,dy=.776+bob-lift-.01*startle
 hip.position.y=.841+bob-.01*startle
 const reach=Math.min(.79499,Math.hypot(dz,dy))
 const a=Math.atan2(-dz,dy)-Math.acos((.4**2+reach**2-.395**2)/(.8*reach))
 const b=pi-Math.acos((.4**2+.395**2-reach**2)/(2*.4*.395))
 hip.rotation.x=a;knee.rotation.x=b;ankle.rotation.x=-a-b
 shade.position.z=dz+.04;shade.material.uniforms.a.value=.61-3.8*lift
 }
 }
 return {root,torso,head,act,legs,shadow}
}
function gateSet(scene,alt){
 const post=group(scene),latch=group(scene,0,3.1,0)
 const gem=group(scene,0,1.68,-1.51)
 for(const z of [-1.66,1.66]){
 box(post,blue,0,1.84,z,.24,3.68,.23)
 for(const h of [.22,.68,2.94,3.49])box(post,bronze,0,h,z,.293,.112,.3)
 box(post,blue,0,.266,z,.387,.53,.37)
 contact(scene,0,.006,z,.87,.73)
 }
 box(post,blue,0,3.52,0,.39,.41,3.95)
 box(post,bronze,0,3.72,0,.45,.07,4.13)
 box(post,gold,0,3.25,0,.3,.063,3.49)
 for(let i=-3;i<=3;i++){
 const z=i*.4
 box(latch,dark,0,1.55,z,.096,2.96,.078)
 obj(latch,'gem',bronze,0,.152,z,.14,.296,.145)
 }
 for(const y of [.32,1.12,2.54,2.92])box(latch,blue,0,y,0,.146,.129,3.13)
 for(const y of [.383,2.61])box(latch,bronze,0,y,0,.166,.044,3.13)
 for(const i of [-1,1]){
 box(post,bronze,.252*i,1.68,-1.507,.047,.7,.12)
 obj(post,'cone',bronze,0,1.68+i*.451,-1.507,.81,.33,.62).rotation.z=i===1?0:pi
 }
 batch(post);batch(latch)
 const glass=rod(gem,0x7cfff4,0,0,0,.437,.622,.363,true)
 const flame=obj(gem,'gem',ivory,0,0,.188,.184,.375,.131,true)
 const lamp=new T.PointLight(0x13f7eb,2.3,3.4);lamp.position.set(0,1.7,-1.047);scene.add(lamp)
 const nara=human(scene,false,-2.96,.035,.95,alt),jati=human(scene,true,1.43,.04,1,alt)
 function pose(t){
 const alert=ease(t,4.41,4.57),drop=ease(t,9.5,10.8)
 const startle=ease(t,4.49,4.78)-ease(t,5.05,5.75),raise=ease(t,6.83,7.77)-ease(t,10.76,11.65)
 latch.position.y=3.04*(1-drop)+.041*Math.sin(pi*ease(t,10.8,11.07))
 glass.material.color.setHex(0x7cfff4).lerp(new T.Color(0xff321f),alert)
 flame.material.color.setHex(0xd1fff0).lerp(new T.Color(0xffce4b),alert)
 flame.scale.y=.35+.045*Math.sin(t*7+alert*5)
 lamp.color.setHex(0x13f7eb).lerp(new T.Color(0xff3a0d),alert);lamp.intensity=1.55+alert*(5+1.4*Math.sin(t*11))
 const glance=ease(t,4.49,5.16)-ease(t,5.78,6.48)
 nara.act(t,true,.72*(ease(t,4.65,5.3)-ease(t,6.9,7.53)),.04-.064*ease(t,2,2.5)+.14*ease(t,10.77,11.94),ease(t,2.48,2.56)-ease(t,3.45,3.54),0,startle*.63)
 jati.act(t,false,-.84*glance,.046-.092*glance+.08*raise,ease(t,8.06,8.21)-ease(t,8.71,8.86),raise,startle)
 }
 return {pose,nara,jati,latch,gem}
}
function leviathan(scene,alt){
 const titan=group(scene,0,-9,-10),mask=group(titan),color=alt?0x375372:0x174453
 orb(mask,color,0,-2,0,7,10,5)
 orb(mask,blue,0,.3,.6,6,4.6,4.4)
 for(const i of [-1,1]){
  for(let j=0;j<4;j++){
   const spike=obj(mask,'cone',j===0?ivory:bronze,i*(2.1+j*.47),1.78-j*.63,.8,1.15,3.6-j*.36,1.32)
   spike.rotation.z=-i*(.58+j*.4)
  }
  for(let j=0;j<5;j++)orb(mask,0x327279,i*(2.15+.23*Math.sin(j)),.38-j*.83,1.41,1.6,1.7,1.27)
  orb(mask,dark,i*1.15,.39,2.45,1.39,.84,.47).rotation.z=.29*i
  orb(mask,0x96ffe8,i*1.15,.34,2.67,.76,.49,.195,true)
  orb(mask,blue,i*1.15,.34,2.762,.103,.43,.05)
  orb(mask,bronze,i*1.19,.97,2.34,2.07,.37,.48).rotation.z=i*.27
  for(let j=0;j<3;j++)obj(mask,'gem',gold,i*(1.48+.29*j),-.31-.19*j,2.21,.2,.31,.24,true)
 }
 obj(mask,'gem',gold,0,1.56,2.36,.77,1.69,.6,true)
 orb(mask,0x30666a,0,-.53,2.39,2.56,1.15,1.57)
 for(const i of [-1,1])orb(mask,dark,i*.49,-.48,3.115,.29,.15,.13)
 for(let j=0;j<7;j++)obj(mask,'cone',ivory,(j-3)*.29,-1.28+.03*(j-3)**2,2.64,.25,.85,.28).rotation.z=pi
 const scout=human(scene,false,-.74,0,1,alt);scout.root.rotation.y=pi
 const waves=[]
 for(let i=0;i<4;i++){
 const ring=new T.Mesh(new T.RingGeometry(.95,1,60),new T.MeshBasicMaterial({color:0xafffef,transparent:true,side:T.DoubleSide}))
 ring.rotation.x=-pi/2;ring.position.set(0,-3.99,-10);scene.add(ring);waves.push(ring)
 }
 return {titan,scout,pose(t){
 const a=ease(t,2.8,7.65)
 titan.position.y=-9+13.1*a+.18*Math.sin(2*t)*a
 titan.rotation.set(.14*Math.sin(t)*a,-.43*(1-a)+.09*Math.sin(t*1.4),.055*Math.sin(t)*a)
 waves.forEach((w,i)=>{const u=(Math.max(0,t-3.26)+i*.7)%2.8;w.scale.setScalar(2+u*2.4);w.material.opacity=(1-u/2.8)*.56*ease(t,3.26,3.8)})
 scout.act(t,false,.08*a,-.56*a,0,.38*a,ease(t,3.54,4)-ease(t,4.3,5.35))
 }}
}
export function make(id='gate',alt=false){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,16/9,.04,150)
 valley(scene,alt)
 const gate=id==='gate',rig=gate?gateSet(scene,alt):leviathan(scene,alt)
 const timeline=cuts[id],duration=timeline.at(-1)
 const specs=gate?[
 ['track',[-.6,1.74,5.5],[-1,1.42,4.9],[-.61,1.44,0],42,40],
 ['hold',[-.38,1.62,1.99],[-.38,1.62,1.99],[-1.34,1.49,0],31,31],
 ['dolly',[.45,1.87,.18],[.28,1.82,.035],[0,1.68,-1.51],38,34],
 ['orbit',[-.26,1.75,.39],[.14,1.65,1.15],[1.36,1.58,0],33,32],
 ['hold',[.29,1.62,2.85],[.29,1.62,2.85],[1.08,1.29,0],39,39],
 ['dolly',[1.28,1.48,4.42],[1.58,1.75,5.72],[0,1.61,0],43,42]
 ]:[
 ['dolly',[-2.7,1.4,3.8],[-2.28,1.36,3.14],[-.4,1,-2],44,42],
 ['track',[.3,1.55,1.63],[.85,1.69,1.54],[-.54,1.45,-1],36,38],
 ['orbit',[-2.7,1.1,2.22],[-1.74,.92,2.73],[0,1.1,-9],48,56],
 ['dolly',[1.3,1.32,3.35],[1.53,1.59,4.9],[0,3.2,-8],55,49]]
 function draw(t,reduced=false,opts={}){
 const i=Math.max(0,timeline.slice(0,-1).findLastIndex(x=>x<=t)),s=specs[i],u=reduced?.5:ease(t,timeline[i],timeline[i+1])
 rig.pose(t)
 const target=new V(...s[3])
 if(!gate&&i===2)target.y+=u*2.18
 const from=new V(...s[1]),to=new V(...s[2]),type=opts.motion||s[0]
 camera.position.copy(from).lerp(to,type==='hold'?0:u)
 if(type==='orbit'){
 const radius=mix(from.distanceTo(target),to.distanceTo(target),u)
 camera.position.sub(target).setLength(radius).add(target)
 }
 if(type==='dolly'&&opts.motion)camera.position.lerp(target,.14*u)
 if(type==='track'&&opts.motion)camera.position.x+=.6*u
 if(type==='orbit'&&opts.motion)camera.position.sub(target).applyAxisAngle(new V(0,1,0),.25*u).add(target)
 if(opts.focus)target.y+=opts.focus
 camera.lookAt(target)
 camera.fov=mix(s[4],s[5],u)+(opts.fov||0)
 camera.focus=camera.position.distanceTo(target)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 return {shot:(i+1)+' · '+type,focus:target.toArray()}
 }
 return {scene,camera,draw,duration,rig}
}
