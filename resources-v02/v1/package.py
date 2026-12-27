from pathlib import Path as P
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json, tempfile, subprocess as sp,sys
out=P('../../Release-v1.0.0')
def sha(b):return hashlib.sha256(b).hexdigest()
def pack(name,d):
 target=out/(name+'-1.0.0.zip')
 files=[p for p in sorted(P(d).rglob('*')) if p.is_file() and not {'__pycache__','evidence','node_modules'}.intersection(p.parts)]
 with ZipFile(target,'w',ZIP_DEFLATED) as z:
  for p in files:
   assert p.suffix not in ['.dat','.pyc','.env']
   z.write(p)
 with ZipFile(target) as z:
  assert z.testzip() is None
  assert all(sha(z.read(p.as_posix()))==sha(p.read_bytes()) for p in files)
 return target
skill=pack('redscale-cutscene','redscale-cutscene')
runtime=pack('redscale-runtime','runtime')
video=pack('redscale-video','video')
with tempfile.TemporaryDirectory() as temp:
 root=P(temp)
 for path in [skill,runtime,video]:
  with ZipFile(path) as z:z.extractall(root)
 sp.run(['node','verify.mjs'],cwd=root/'runtime',check=True)
 sp.run([sys.executable,P.home()/'.codex/skills/.system/skill-creator/scripts/quick_validate.py',root/'redscale-cutscene'],check=True)
 sp.run([sys.executable,'regression.py',root/'redscale-cutscene/scripts/inspect.py'],check=True)
 assert all(json.loads(P('evidence/post.json').read_text()).values())
 assert sha((root/'video/reel.mp4').read_bytes())==json.loads(P('../m4/evidence/decode.json').read_text())['sha']
 assert (root/'video/gate.mp4').read_bytes()==P('../m3/acting/media/gate.mp4').read_bytes()
(out/'SHA256SUMS.txt').write_text(''.join(sha(p.read_bytes())+'  '+p.name+'\n' for p in [skill,runtime,video]))
