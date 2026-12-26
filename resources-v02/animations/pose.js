export const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
export function pose(o,t,bridge,fault){
 const at=n=>o.getObjectByName(n), run=bridge?1-ease(t,2.55,3.65):0,move=bridge?ease(t,6,8):ease(t,2,3.6),phase=t*8
 o.position.set(bridge?0:.55,.015+.063*run*Math.abs(Math.sin(phase)),bridge?1+1.85*Math.max(0,3.6-t)+(fault==='slide'?ease(t,4,6):0):.12+ease(t,7.3,9)*.62)
 o.rotation.y=bridge?Math.PI-move*1.57:1.05+move*1.84
 at('spine').rotation.x=run*.22+.018*Math.sin(3*t)-(bridge?.13*ease(t,3,3.5)*(1-ease(t,4,5)):.13*ease(t,7,8))
 at('head').rotation.y=fault==='freeze'?0:bridge?-.72*(ease(t,5,6)-move):.82*(ease(t,1,2)-move)
 at('head').rotation.x=bridge?.34*(ease(t,3,4)-ease(t,5,6)):.48*(ease(t,7,7.5)-ease(t,9,10))
 for(let i of [-1,1]){
 const swing=Math.sin(phase)*i*run,leg=at('hip'+i),arm=at('arm'+i)
 leg.rotation.x=.68*swing-.13*run;leg.children[1].rotation.x=Math.max(0,-Math.cos(phase)*i)*run*.98
 arm.rotation.x=-.72*swing;arm.children[1].rotation.x=-.22-.87*run
 at('eye'+i).scale.y=.045*(1-.94*Math.max(0,1-Math.abs(t-4.2)*10))
 }
}
