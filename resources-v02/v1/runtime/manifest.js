export function migrate(input){
 const out=structuredClone(input)
 if(out.schema===1){
  if('rate' in out||'seconds' in out)throw Error('ambiguous migration')
  out.rate=out.fps;out.seconds=out.frames/out.rate
  delete out.fps;delete out.frames;out.schema=2
 }
 if(out.schema!==2||typeof out.id!=='string'||!out.id.trim()||
    !Number.isSafeInteger(out.rate)||out.rate<=0||!Number.isFinite(out.seconds)||out.seconds<=0||
    Math.abs(out.rate*out.seconds-Math.round(out.rate*out.seconds))>1e-6)throw Error('invalid manifest')
 return out
}
