from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,json,re,posixpath
base=P('../..')
files={}
for archive in ['redscale-M2-R2.zip','redscale-M2-pintu-R4.zip']:
 with ZipFile(base/archive) as z:
  for name in z.namelist():
   assert name.startswith('resources-v02/') and '..' not in P(name).parts
   assert not name.endswith('.dat') and 'jawaban-' not in name and 'node_modules' not in name
   files[name]=base/name
files['resources-v02/licenses/three.txt']=P('../licenses/three.txt')
for pattern in ['*.py','*.mjs','*.html','README.md','media/*.mp4','evidence/*.jpg','evidence/*.json']:
 for f in P('.').glob(pattern):
  if f.name!='manifest.json':files['resources-v02/m2-final/'+f.as_posix()]=f
def sha(b):return hashlib.sha256(b).hexdigest()
for name in ['pace','repeat']:
 for scene,h in json.loads(P('evidence/'+name+'.json').read_text())['html'].items():
  path='../m2-r2/index.html' if scene=='bridge' else '../m2-door-r4/index.html'
  assert sha(P(path).read_bytes())==h
for m in json.loads(P('evidence/media.json').read_text()):
 assert sha(P(m['path']).read_bytes())==m['sha256']
for link in re.findall('(?:href|poster|src)="([^"]+)"',P('index.html').read_text(encoding='utf-8-sig')):
 assert posixpath.normpath('resources-v02/m2-final/'+link) in files,link
manifest={n:sha(f.read_bytes()) for n,f in sorted(files.items())}
P('evidence/manifest.json').write_text(json.dumps(manifest,indent=2))
dst=base/'redscale-M2-final.zip'
with ZipFile(dst,'w',ZIP_DEFLATED) as z:
 for n,f in files.items():z.write(f,n)
 z.write('evidence/manifest.json','resources-v02/m2-final/evidence/manifest.json')
 z.writestr('MULAI.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=resources-v02/m2-final/index.html"><a href="resources-v02/m2-final/index.html">Buka MVP</a>')
with ZipFile(dst) as z:
 assert z.testzip() is None
 assert all(sha(z.read(k))==v for k,v in manifest.items())
 print(len(z.namelist()),dst.stat().st_size)
