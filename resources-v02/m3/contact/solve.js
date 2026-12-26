import {V,Q,X,Z,yAxis,e,transform,phaseAt,chain,rad,twoBone,poleFrame,clamp} from './geometry.js'
const rot=(p,q)=>p.clone().applyQuaternion(q)
const world=(p,q,v)=>rot(v,q).add(p)
const blend=(v,w,a)=>v.clone().lerp(w,a)
export function footPlan(c,t,i){
 if(!c.cup)return {z:i?.035:-.04,lift:0,plant:true}
 const z=i?.035:-.04
 const ticks=i?[[.48,.96,.51],[1.44,1.92,.24],[14.56,15.04,-.5],[15.52,16,-.25]]:[[0,.48,.25],[.96,1.44,.5],[14.08,14.56,-.24],[15.04,15.52,-.51]]
 let out=z-.75,lift=0
 for(const [a,b,d] of ticks){out+=d*e(t,a,b);if(t>a&&t<b)lift=.065*Math.sin(Math.PI*(t-a)/(b-a))**2}
 return {z:out,lift,plant:lift===0}
}
export function solve(c,t,version='fixed',patch={}){
 const {tableY:Y,cup,tool,k,anchor,r,actorX}=c
 const [touch,grip,raise,hold,down,place,release,end]=c.contact
 const table=!cup&&!tool
 const phase=phaseAt(c,t)
 const step=cup?e(t,0,1.92)-e(t,14.08,16):1
 const move=cup?Math.sin(Math.PI*e(t,0,1.92))+Math.sin(Math.PI*e(t,14.08,16)):0
 const near=e(t,cup?1.7:0,touch)-e(t,end,cup?14.65:c.duration)
 const approach=e(t,cup?1.74:0,touch-.25)-e(t,end+.25,cup?14.55:c.duration)
 const attach=e(t,touch-.40,touch)-e(t,end,end+.4)
 const lock=t>=grip&&t<=release
 const lift=table?0:e(t,raise,hold)-e(t,down,place)
 const sip=cup?e(t,6.5,7.95)-e(t,9.12,10.55):0
 const bank=tool?(.19*Math.sin(5*t)+.11)*lift:0
 const turn=tool?.51*Math.sin(5.1*t)*lift:0
 const lean=(cup?.23:tool?.18:.28)*near*(1-.65*lift)+.048*sip+.008*Math.sin(t*3)
 const hips=V(actorX+.012*move*Math.sin(t*6.54),k*(.875-.021*near-.018*move*Math.cos(13.09*t)),.75*(step-1))
 const spine=Q(lean,.08*near*(tool?0:1),.018*near*(tool?0:-1))
 const look=e(t,cup?1.28:0,touch-.21)-e(t,end,cup?14.7:c.duration)
 const headPos=world(hips,spine,V(0,.65*k,0))
 const head=Q((.54-.23*lift)*look-.47*sip,.23*look*(tool?0:1)*(1-sip),.018*Math.sin(t*2))
 const lip=world(headPos,head,V(0,.035*k,.118*k))
 const resting=V(tool?0:.19,Y+(cup?.088:tool?.16:0),.46)
 const propQ=tool?Q(.28*lift,turn,bank):Q(-.5*sip,.02*lift,0)
 const high=V(tool?0:.126,Y+(cup?.428:.39),tool?.40:.322)
 const propPos=blend(blend(resting,high,lift),world(lip,propQ,V(0,-.088,r)),sip)
 if(version==='early')propPos.y+=.03*Math.sin(Math.PI*e(t,grip-.32,grip))
 const rootPop=version==='pop'&&Math.abs(t-(grip+.25))<.01
 if(rootPop)hips.y+=.072
 const frame={t,phase,prop:transform(propPos,propQ),hips:transform(hips,spine),head:transform(headPos,head),lip:lip.toArray(),lock,sip,
   blink:1-.94*Math.max(...[1.55,4.81,7.23,10.19,13.5].map(tm=>Math.exp(-((t-tm)**2)/.002))),
   gaze:look*(1-.8*lift),wrists:[],arms:[],legs:[]}
 for(let i=0;i<2;i++){
 const s=i?-1:1
 const foot=footPlan(c,t,i)
 const badSlip=version==='slip'&&i===0?.045*(e(t,touch,touch+.35)-e(t,end-.35,end)):0
 const ankle=V(actorX+s*.124*k,.083*k+foot.lift,foot.z+badSlip)
 const hip=hips.clone().add(V(.105*s*k,0,0))
 const knee=twoBone(hip,ankle,V(.08*s,0,1),.432*k,.433*k)
 frame.legs.push({ankle:ankle.toArray(),hip:hip.toArray(),knee:knee.joint.toArray(),plant:foot.plant})
 const active=!i||tool
 const shoulder=world(hips,spine,V(s*.191*k,.504*k,0))
 const swing=move*s*.09*Math.sin(6.54*t)
 const rest=hips.clone().add(V(.31*s*k,-.035*k,.064+swing))
 const openQ=Q(1.31*s*0+1.31,.11*s,.04*s)
 let origin=rest,handQ=openQ,curl=0
 let anchorLocal=V()
 if(active){
 const orient=table||tool?Q(0,0,s*Math.PI/2):Q()
 const aligned=propQ.clone().multiply(orient)
 anchorLocal=tool?V(s*anchor,0,0):V()
 const target=world(propPos,propQ,anchorLocal)
 const clearance=table?.095:.123
 target.add(rot(V(s*clearance*(1-attach),0,0),aligned))



 const bad=version==='raw'||version==='pop'||version==='early'||version==='detach'
 const delta=patch.offset??(bad?(table?-.024:.018):0)
 const drift=patch.drift??(bad?.032:0)
 target.add(rot(V(delta*attach,0,drift*lift),aligned))
 if(version==='detach'&&i&&tool)target.addScaledVector(rot(X,propQ),-.070*lift)
 const blendQ=e(t,cup?1.68:0,touch-.35)-e(t,end+.32,cup?14.72:c.duration)
 handQ=openQ.clone().slerp(aligned,blendQ)
 // Lift clear of near table edge before reaching forward. Reverse on withdrawal.
 origin=blend(rest,target,approach)
 origin.y+=(tool?.125:.19)*Math.sin(Math.PI*approach)
 origin.z=rest.z+(target.z-rest.z)*e(approach,.18,1)
 if(!table)curl=(e(t,touch,grip)-e(t,release,end))*(patch.curl??(bad?.64:1))
 }
 const wrist=world(origin,handQ,V(s*(r+.018*k),0,-.075*k))
 let arm
 try{arm=twoBone(shoulder,wrist,V(.74*s,-1,-.63),.344*k,.344*k)}
 catch(err){throw Error(c.clip+' '+c.host+' '+t+' '+i+' '+err.message)}
 const shoulderTwist=active?(tool||table?.69*s:0)*approach:0
 const upper=poleFrame(shoulder,arm.joint,arm.n,shoulderTwist*.35)
 const lower=poleFrame(arm.joint,wrist,arm.n,shoulderTwist*.65)
 frame.wrists.push(wrist.toArray())
 const digits=[]
 for(let j=0;j<5;j++){
 const q=curl*(patch.fingers?.[j]??1)
 const links=chain(c,j,q)
 digits.push(links.map(([a,b])=>[...a.toArray(),...b.toArray()]))
 }
 frame.arms.push({upper:transform(shoulder,upper),lower:transform(arm.joint,lower),hand:transform(origin,handQ),pole:arm.n.toArray(),angle:arm.angle,curl,active,digits})
 }
 return frame
}



