from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
import json
cases={'K4P':'../m2/media/bridge-long.mp4','V8D':'media/bridge-long.mp4'}
html=P('../m2/survey.html').read_text(encoding='utf-8-sig').replace('/*cases*/',json.dumps(list(cases))).replace('Sebagian tayangan sengaja tanpa suara.','')
P('evidence/conditions.json').write_text(json.dumps(cases,indent=2))
with ZipFile('../../T07-jalur-putus-R2.zip','w',ZIP_DEFLATED) as z:
 z.writestr('mulai.html',html)
 for key,path in cases.items():z.write(path,'clips/'+key+'.mp4')
with ZipFile('../../redscale-M2-R2.zip','w',ZIP_DEFLATED) as z:
 for path in P('.').rglob('*'):
  if path.is_file():z.write(path,'resources-v02/m2-r2/'+path.as_posix())
 for name in ['package.json','package-lock.json','m2/survey.html','m0/contract.js','m0/a/manifest.json','m0/b/manifest.json','m2/bake/a-bridge.json','m2/bake/b-bridge.json','m2/media/bridge-long.mp4','m2/media/bridge-candidate.mp4','animations/pose.js','characters/actor.js','environments/sets.js','lighting/presets.js','cinematography/camera.js','props/kit.js','vfx/dust.js','audio/index.json','audio/wind.wav','audio/step.wav','audio/crash.wav']:
  z.write('../'+name,'resources-v02/'+name)
for name in ['../../T07-jalur-putus-R2.zip','../../redscale-M2-R2.zip']:
 with ZipFile(name) as z:assert z.testzip() is None
