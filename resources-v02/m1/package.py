from pathlib import Path
from hashlib import sha256
import zipfile,json,re,os
root=Path('../..').resolve()
m=Path.cwd()
assert m.name=='m1'
files=set()
for pattern in ['resources-v02/m1/**/*','resources-v02/package*.json','resources-v02/licenses/*','resources-v02/audio/index.json','resources-v02/m0/contract.js','resources-v02/m0/evidence/review.md','resources-v02/m0/?/manifest.json','resources-v02/m0/?/index.html','resources-v02/animations/pose.js','resources-v02/characters/actor.js','resources-v02/cinematography/camera.js','resources-v02/props/kit.js','resources-v02/environments/sets.js','resources-v02/lighting/presets.js','resources-v02/vfx/dust.js','resources-v01/credits.txt','resources-v01/licenses/*','foundation-v01/rocketbox/LICENSE*','foundation-v01/rocketbox/CREDITS.md','foundation-v01/kinemiq/LICENSE','foundation-v01/kinemiq/README.txt','foundation-v01/NOTICES.md']:
    for f in root.glob(pattern):
        if f.is_file():
            files.add(f)
def read(p):
    return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def include(p,digest):
    f=Path(p).resolve()
    assert f.is_relative_to(root) and sha256(f.read_bytes()).hexdigest()==digest
    files.add(f)
for item in read('evidence/rigs.json').values():
    include(item['file'],item['sha256'])
for name,item in read('evidence/motion.json').items():
    include(root/'resources-v01/mocap'/name,item['sha256'])
for item in read('../audio/index.json').values():
    include(Path('..')/item['file'],item['sha256'])
for doc in [m/'README.md',m/'diagnosis.md',m/'evidence/observasi.md']:
    for link in re.findall(r'\]\(([^)]+)\)',doc.read_text(encoding='utf8')):
        if '://' not in link:
            assert (doc.parent/link.split('#')[0]).resolve() in files,link
assert len(read('evidence/browser.json')['tests'])==50 and not read('evidence/browser.json')['errors']
assert len(read('evidence/decode.json'))==10
archive=root/'redscale-M1.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
    sums={}
    for f in sorted(files):
        assert f.suffix!='.dat' and 'node_modules' not in f.parts
        name=f.relative_to(root).as_posix()
        z.write(f,name)
        sums[name]=sha256(f.read_bytes()).hexdigest()
    z.writestr('SHA256.json',json.dumps(sums,indent=2))
    z.writestr('MULAI.txt','Buka resources-v02/m1/index.html untuk adegan atau resources-v02/m1/rig.html untuk rig. Lihat README.md dan diagnosis.md di direktori itu.')
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name,digest in sums.items():assert sha256(z.read(name)).hexdigest()==digest
    print(len(sums),archive.stat().st_size)

