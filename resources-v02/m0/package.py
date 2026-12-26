from pathlib import Path
import json, hashlib, zipfile
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
root=Path('..').resolve()
paths=set()
for folder in ('m0','licenses'):
    paths.update(f for f in (root/folder).rglob('*') if f.is_file())
for f in ('package.json','package-lock.json','storytelling/T01.md','error-dataset/runs.csv','audio/index.json'):
    paths.add(root/f)
paths.update((root/'test-scenes').glob('*.mp4'))
paths.update((root/'test-scenes').glob('*.srt'))
paths.add(root/'animations/pose.js')
for h in ('a','b'):
    spec=json.loads(Path(h,'manifest.json').read_text())
    assert digest(Path(h,'index.html'))==spec['htmlHash']
    for f,sha in spec['inputs'].items():
        p=Path(f).resolve()
        assert p.is_relative_to(root) and digest(p)==sha
        paths.add(p)
    for v in spec['audio'].values():
        p=root/v['file']
        assert digest(p)==v['sha256']
        paths.add(p)
    assert all(r['build']==spec['hash'] for r in json.loads(Path('evidence/browser.json').read_text())['runs'] if r['h']==h)
    live=[r for r in json.loads(Path('evidence/live.json').read_text()) if r['host']==h]
    assert len(live)==2 and all(r['build']==spec['hash'] for r in live)
out=root.parent/'redscale-M0.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    sums={}
    for p in sorted(paths):
        name=p.relative_to(root).as_posix()
        assert p.suffix!='.dat' and 'node_modules' not in name
        z.write(p,'resources-v02/'+name)
        sums[name]=digest(p)
    for extra in ('riset-v02/uji.md','foundation-v01/NOTICES.md'):
        z.write(root.parent/extra,extra)
    z.writestr('resources-v02/SHA256.json',json.dumps(sums,indent=2))
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(len(sums),out.stat().st_size,digest(out))
