from pathlib import Path as P
import json, hashlib, zipfile, re, posixpath
def read(file):return json.loads(P(file).read_text(encoding='utf-8-sig'))
def sha(b):return hashlib.sha256(b).hexdigest()
files={}
for pat in ['*.py','*.js','*.mjs','*.html','*.md','media/*.mp4','evidence/*.json','evidence/*.jpg']:
 for f in P('.').glob(pat): files['resources-v02/m3/acting/'+f.as_posix()]=f
for path in ['package.json','package-lock.json','licenses/three.txt','m3/direction/scene.js','m3/direction/media/gate.mp4','m3/direction/media/giant.mp4','audio/index.json']+['audio/'+a+'.wav' for a in ['crash','guard','knock','outside','step','wind']]:
 files['resources-v02/'+path]=P('../..')/path
for name,file in files.items():
 assert file.exists()
 if file.suffix=='.md':
  for link in re.findall(r'\]\(([^)]+)\)',file.read_text(encoding='utf-8-sig')):
   if not link.startswith('https:'):assert posixpath.normpath(posixpath.join(posixpath.dirname(name),link)) in files,link
for r in read('evidence/check.json')['takes']:
 assert r['sha']==sha(P('media/'+r['id']+'.mp4').read_bytes())
assert not read('evidence/studio.json')['errors']
manifest={name:sha(f.read_bytes()) for name,f in files.items()}
out=P('../../../redscale-studi-akting-01.zip')
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for k,v in files.items():z.write(v,k)
 z.writestr('manifest.json',json.dumps(manifest,indent=2))
 for route,file in [('MULAI','index'),('STUDIO','index')]:
  url='resources-v02/m3/acting/'+file+'.html'
  z.writestr(route+'.html',f'<meta charset="utf-8"><meta http-equiv="refresh" content="0;url={url}"><a href="{url}">Buka {route}</a>')
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None and all(sha(z.read(n))==h for n,h in manifest.items())
 print(len(z.namelist()),out.stat().st_size)
