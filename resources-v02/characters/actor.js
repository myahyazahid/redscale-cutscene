import {shape,group} from '../props/kit.js'
export function actor(scene,b){
 const root=group(scene,b?'scout':'guard'),suit=b?0x3f9aa6:0xcf4828,dark=0x202e41
 const torso=group(root,'spine',0,.88,0)
 shape(torso,'coat',suit,0,.3,0,.51,.63,.32,'round')
 shape(torso,'scarf',0xffb841,0,.59,0,.48,.12,.43,'round')
 const head=group(torso,'head',0,.65,0)
 shape(head,'face',0xd89969,0,.16,0,.36,.4,.36,'ball')
 shape(head,'cap',dark,0,.29,-.028,.41,.24,.41,'ball')
 shape(head,'nose',0xca845a,0,.15,.18,.06,.07,.06)
 for(let i of [-1,1]){
 shape(head,'eye'+i,dark,.075*i,.2,.162,.038,.045,.03,'ball')
 const leg=group(root,'hip'+i,.13*i,.91,0)
 shape(leg,'thigh',dark,0,-.21,0,.19,.43,.2,'round')
 const knee=group(leg,'knee',0,-.42,0)
 shape(knee,'calf',dark,0,-.2,0,.16,.41,.17,'round')
 shape(knee,'boot',0x172131,0,-.43,.045,.19,.12,.29)
 const arm=group(torso,'arm'+i,.315*i,.51,0)
 shape(arm,'sleeve',suit,0,-.18,0,.15,.38,.17,'round')
 const elbow=group(arm,'elbow',0,-.36,0)
 shape(elbow,'forearm',dark,0,-.15,0,.14,.32,.15,'round')
 shape(elbow,'hand',0xd89969,0,-.33,0,.15,.18,.16,'ball')
 }
 if(b){root.scale.setScalar(.91);shape(torso,'pack',0x493f36,0,.3,-.21,.42,.46,.24)}
 return root
}
