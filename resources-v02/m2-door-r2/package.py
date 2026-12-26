from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess as sp,json,hashlib
old=P('../m2/media/door-candidate.mp4')
new=P('media/door-candidate.mp4')
acting=P('media/door-acting.mp4')
def audio(f):
 return hashlib.sha256(sp.check_output(['ffmpeg','-v','error','-i',str(f),'-map','0:a','-c','copy','-f','adts','-'])).hexdigest()
keys={}
for path in (old,new,acting):
 sp.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
 assert audio(path)==audio(old)
 digest=hashlib.sha256(path.read_bytes()).hexdigest()
 keys[digest[:14]]=dict(file=str(path.as_posix()),sha256=digest,audio=audio(path),pilot=path!=acting)
assert len(keys)==3
P('evidence/conditions.json').write_text(json.dumps(keys,indent=2))
cases=sorted(k for k,r in keys.items() if r['pilot'])
h=P('../m2/survey.html').read_text(encoding='utf8').replace('/*cases*/',json.dumps(cases)).replace('Sebagian tayangan sengaja tanpa suara.','').replace('Apa yang berubah bagi tokohnya?', 'Menurutmu, apa yang dirasakan atau dipikirkan tokoh di dalam ruangan?').replace('Apa yang membuatmu berpikir begitu?', 'Bagian mana yang membuatmu berpikir begitu?').replace('Apa yang masih belum jelas?', 'Apa yang kamu ketahui dengan pasti, dan apa yang masih berupa dugaan?').replace('code,hidden,duration','code,hidden,questionnaire:"B1",duration')
assert '/*cases*/' not in h and h.count('<textarea')==5
pilot=P('../../T07-pintu-R2.zip')
tech=P('../../redscale-M2-pintu-R2.zip')
with ZipFile(pilot,'w',ZIP_DEFLATED) as z:
 z.writestr('mulai.html',h)
 for k in cases:z.write(keys[k]['file'],'clips/'+k+'.mp4')
with ZipFile(tech,'w',ZIP_DEFLATED) as z:
 for pattern in ['*.js','*.mjs','*.html','README.md','evaluasi-T07.md','package.py','media/*.mp4','bake/*.json','evidence/*.jpg','evidence/*.json']:
  for f in P('.').glob(pattern):z.write(f,'resources-v02/m2-door-r2/'+f.as_posix())
 for f in ['m2/evaluasi-T07-pintu.md','m2/evidence/door-candidate-226.jpg','m2/media/door-candidate.mp4','m2/survey.html','m2/bake/a-door.json','m2/bake/b-door.json','characters/actor.js','props/kit.js','animations/pose.js','environments/sets.js','vfx/dust.js','lighting/presets.js','package.json','package-lock.json','audio/index.json','audio/music.wav','audio/guard.wav','audio/outside.wav','audio/knock.wav']:
  z.write('../'+f,'resources-v02/'+f)
for f in (pilot,tech):
 with ZipFile(f) as z:assert z.testzip() is None
 print(f,len(z.namelist()),f.stat().st_size)
