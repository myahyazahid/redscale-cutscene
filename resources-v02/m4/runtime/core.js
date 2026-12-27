/** Portable cutscene lifecycle. Units are seconds, renderer and frame loop belong to the host. */
export const version='0.4.0-rc.1'
export function mount(host){
 let phase='game', token=0, clip=null, ticket=null, time=0, start=0, frame=-1, auto=false, archive=false
 let reason='',cueCount=0,loads=0,releases=0,shown=0
 const sources=new Set(), scheduled=new Set()
 function silence(){
  for(const s of sources){s.onended=null;s.stop();s.disconnect()}
  sources.clear(); scheduled.clear()
 }
 function schedule(){
  if(!host.canHear())return
  const offset=host.context.currentTime
  for(const c of clip.audio){
   const elapsed=Math.max(0,time-c.at),len=c.length-elapsed
   if(len<=0||scheduled.has(c))continue
   const s=host.context.createBufferSource(),gain=host.context.createGain()
   s.buffer=clip.buffers[c.asset];gain.gain.value=c.gain
   s.connect(gain).connect(host.context.destination)
   s.onended=()=>{s.disconnect();gain.disconnect();sources.delete(s)}
   s.start(offset+Math.max(0,c.at-time),(c.offset||0)+elapsed,len)
   sources.add(s);scheduled.add(c);cueCount++
  }
 }
 function finish(how){
  if(phase==='game')return false
  ++token;silence()
  const prev=ticket,active=clip
  phase='game';ticket=null;clip=null;auto=false;reason=how
  if(active){active.dispose();releases++}
  host.restore(prev,!archive&&(how==='end'||how==='skip'))
  return true
 }
 function draw(n){
  if(n===frame)return
  clip.draw(n/clip.rate);frame=n;shown++
 }
 async function play(opts={}){
  if(phase!=='game')return false
  phase='loading';reason='';archive=!!opts.archive;cueCount=0;shown=0;time=0;frame=-1
  const k=++token
  ticket=host.capture(opts.id)
  try{
   const ready=host.unlock(opts)
   const obj=await host.prepare(opts)
   if(k!==token){obj.dispose();return false}
   clip=obj;loads++
   await ready
   if(k!==token)return false
   if(!clip.duration||clip.audio.some(c=>!clip.buffers[c.asset]))throw Error('asset')
   clip.prime()
   if(k!==token)return false
   draw(0);phase='playing';start=host.now()
   if(host.hidden())visibility(true)
   else schedule()
   return true
  }catch(e){if(k===token)finish('error/'+e.message);return false}
 }
 function tick(now){
  if(phase!=='playing')return
  try{
   time=Math.max(time,now-start)
   if(time>=clip.duration){finish('end');return}
   draw(Math.floor(time*clip.rate+1e-6))
  }catch(e){finish('error/'+e.message)}
 }
 function pause(hidden=false){
  if(phase!=='playing')return
  phase='paused';auto=hidden;silence()
 }
 function resume(){
  if(phase!=='paused'||host.hidden())return
  phase='playing';auto=false;start=host.now()-time;schedule()
 }
 function visibility(hidden){
  if(hidden)pause(true)
  else if(auto)resume()
 }
 function seek(t){
  if(!clip||phase==='loading'||!Number.isFinite(t))return
  silence();time=Math.max(0,Math.min(clip.duration-1/clip.rate,t))
  draw(Math.floor(time*clip.rate+1e-6))
  start=host.now()-time
  if(phase==='playing')schedule()
 }
 function resync(){silence();if(phase==='playing')schedule()}
 function repaint(){if(clip&&frame>=0)clip.draw(frame/clip.rate);else host.paint()}
 function info(){return {phase,frame,time,reason,loads,releases,archive,active:sources.size,shown,cueCount,duration:clip?.duration||0}}
 return {info,tick,play,pause,resume,visibility,seek,resync,repaint,cancel:()=>finish('cancel'),skip:()=>finish('skip')}
}

