from pathlib import Path
import zipfile,json,hashlib
root=Path('../..').resolve()
def sha(data):return hashlib.sha256(data).hexdigest()
def load(f):return json.loads(Path(f).read_text(encoding='utf8'))
for report in ['test','pace']:
    assert load('evidence/'+report+'.json')['html']==sha(Path('index.html').read_bytes())
assert not load('evidence/test.json')['errors']
assert sum(t['samples'] for t in load('evidence/test.json')['results'])==9384
files=set()
for group in ('*.js','*.mjs','*.md','*.py','*.html','evidence/*.jpg','evidence/*.json','media/*.mp4','bake/*.json','../licenses/*','../animations/pose.js','../characters/actor.js','../cinematography/camera.js','../environments/sets.js','../lighting/presets.js','../m0/contract.js','../m0/?/manifest.json','../props/kit.js','../vfx/dust.js','../package*.json','../audio/index.json'):
    files.update(p.resolve() for p in Path('.').glob(group) if p.is_file())
for item in load('../audio/index.json').values():
    p=Path('..',item['file']).resolve()
    assert sha(p.read_bytes())==item['sha256']
    files.add(p)
pilot=root/'M2-penonton.zip'
files.add(pilot)
with zipfile.ZipFile(pilot) as z:
    assert z.testzip() is None
    for code,r in load('evidence/conditions.json').items():
        assert sha(z.read('clips/'+code+'.mp4'))==r['sha256']
out=root/'redscale-M2.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    sums={}
    for p in sorted(files):
        rel=p.relative_to(root).as_posix()
        assert p.suffix!='.dat' and 'jawaban-' not in rel
        z.write(p,rel);sums[rel]=sha(p.read_bytes())
    z.writestr('SHA256.json',json.dumps(sums,indent=2))
    z.writestr('MULAI.txt','Ekstrak semua. Buka resources-v02/m2/index.html untuk produksi. Untuk peserta baru hanya gunakan M2-penonton.zip. Lihat resources-v02/m2/README.md dan audience.md.')
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    for k,h in sums.items():assert sha(z.read(k))==h
print(len(sums),out.stat().st_size)
