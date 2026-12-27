/** Host owns the snapshot and draw functions. Never reuse a video element across loads. */
export function hybrid(host){
 let run=null
 function finish(kind){
  if(!run)return false
  const {v,ticket,archive,abort,timer}=run
  run=null;clearTimeout(timer);abort.abort();v.pause();v.removeAttribute('src');v.load();v.remove()
  host.restore(ticket,!archive&&['end','skip'].includes(kind),kind)
  return true
 }
 function play(url,{archive=false,timeout=9000,muted=false}={}){
  if(run)return false
  const v=document.createElement('video'),abort=new AbortController()
  const r=run={v,ticket:host.capture(),archive,abort,phase:'loading',auto:false}
  const watch=(el,name,fn)=>el.addEventListener(name,()=>{if(run===r)fn()},{signal:abort.signal})
  const wait=()=>{
   r.phase='buffering';clearTimeout(r.timer)
   r.timer=setTimeout(()=>{if(run===r)finish('timeout')},timeout)
  }
  const go=()=>v.play().catch(()=>{if(run===r&&!r.auto)finish('blocked')})
  watch(v,'waiting',wait)
  watch(v,'playing',()=>{clearTimeout(r.timer);v.hidden=false;r.phase='playing'})
  watch(v,'ended',()=>finish('end'));watch(v,'error',()=>finish('error'))
  watch(document,'visibilitychange',()=>{
   if(document.hidden){r.auto=true;clearTimeout(r.timer);v.pause();r.phase='paused'}
   else if(r.auto){r.auto=false;wait();go()}
  })
  v.hidden=true;v.playsInline=true;v.muted=muted;v.src=url;host.stage.append(v)
  wait();go();return true
 }
 return {play,cancel:()=>finish('cancel'),skip:()=>finish('skip'),phase:()=>run?.phase||'game'}
}
