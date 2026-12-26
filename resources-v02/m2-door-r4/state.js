export function createSession(id){
 const bridge=id==='bridge',initial={route:bridge?'north':'room',bridge:'intact',door:'closed',reward:0,commits:0,camera:'host',control:true}
 let world={...initial},snapshot,archive=false,phase='ready',offset=0
 const state=()=>({world:{...world},phase,archive,offset})
 function begin(isArchive=false){
 if(phase==='running')return
 snapshot={...world};archive=isArchive
 world.control=false;world.camera='film';phase='running'
 }
 function end(cancel=false){
 if(phase!=='running')return state()
 world={...snapshot}
 if(!cancel&&!archive&&world.commits===0){
 if(bridge){world.bridge='broken';world.route='east'}
 else world.door='locked'
 world.commits=1
 }
 phase=cancel?'cancelled':archive?'archive-end':'complete'
 return state()
 }
 function input(key){
 if(!world.commits||!world.control||!['w','s'].includes(key))return false
 offset=Math.max(-.5,Math.min(bridge?5:.75,offset+(key==='w'?1:-1)*.2));return true
 }
 function advance(){if(phase!=='running'&&world.commits){world.reward=1;world.route='next'}}
 return {begin,end,state,input,advance}
}
export function guard(bank,take){
 const {frames,audio}=take
 if(frames.length!==bank.rate*bank.seconds+1||!frames.at(-1).end)return 'terminal'
 for(let i=0;i<frames.length;i++){
 const s=frames[i],ref=bank.takes.original.frames[i]
 if(!s.pose.flat().every(Number.isFinite)||!s.camera.every(Number.isFinite))return 'number'
 if(i&&Math.abs(frames[i-1].pose[0][1]-s.pose[0][1])>.14)return 'jump'
 if(JSON.stringify(s.props)!==JSON.stringify(ref.props))return 'reveal'
 let expected=ref.cc
 if(i>=270&&take!==bank.takes.original){
 expected=''
 if(take===bank.takes.control&&i>=bank.start&&i<bank.controlStop)expected=bank.takes.original.frames[315].cc
 if(take===bank.takes.candidate&&i>=bank.start&&i<bank.stop)expected=bank.label+bank.lines[bank.lang][+(i>=bank.split)]
 }
 if(s.cc!==expected)return 'caption'
 }
 if(audio.some(a=>a.at<0||a.at>=bank.seconds||a.gain<0))return 'audio'
 return 'ok'
}
