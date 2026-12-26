from pathlib import Path
import subprocess as sp,hashlib,json,zipfile
def sha(b):return hashlib.sha256(b).hexdigest()
def ff(*args):return sp.check_output(['ffmpeg','-v','error','-y',*args])
def stream(path,kind):
 return sha(ff('-i',str(path),'-map','0:'+kind,'-c','copy','-f','adts' if kind=='a' else 'h264','-'))
keys={}
info={}
with zipfile.ZipFile('../../M2-penonton.zip','w',zipfile.ZIP_STORED) as z:
 for scene in ['bridge','door']:
  for version in ['candidate','wide']:
   base=Path('media',scene+'-'+version+'.mp4')
   mute=base.with_name(base.stem+'-mute.mp4')
   ff('-i',str(base),'-an','-c:v','copy',str(mute))
   variant=Path('media',scene+('-wide' if version=='wide' else '')+'-long.mp4')
   assert stream(base,'v')==stream(mute,'v')
   assert stream(base,'a')==stream(variant,'a')
   assert stream(base,'a')==stream('media/'+scene+'-candidate.mp4','a')
   for condition,file in [('full',base),('mute',mute),('long',variant)]:
    digest=sha(file.read_bytes())
    code=digest[:14]
    keys[code]=dict(scene=scene,version=version,condition=condition,sha256=digest)
    z.write(file,'clips/'+code+'.mp4')
    info[code]=dict(responses=0,requiredFacts='belum diuji',spoilers='belum diuji',decision='tahan')
 assert len(keys)==12
 z.writestr('mulai.html',Path('survey.html').read_text(encoding='utf8').replace('/*cases*/',json.dumps(sorted(keys))))
for file in Path('media').glob('*.mp4'):
 d=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(file)]))['streams']
 assert int(d[0]['nb_frames'])==(360 if 'bridge' in file.name else 420)
 assert len(d)==(1 if any(x in file.name for x in ['side','mute']) else 2)
 ff('-xerror','-i',str(file),'-f','null','-')
Path('evidence/conditions.json').write_text(json.dumps(keys,indent=2))
Path('evidence/audience.json').write_text(json.dumps(info,indent=2))
print('Verified',len(keys),'conditions')


Path('review.html').write_text(Path('review-template.html').read_text(encoding='utf8').replace('/*keys*/',json.dumps(keys)),encoding='utf8')
