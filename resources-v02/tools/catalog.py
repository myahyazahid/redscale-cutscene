from pathlib import Path
import json,hashlib,math,re,wave
def write(file,data):
    Path(file).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()
motions=[]
for p in sorted(Path('animations').glob('*.bvh')):
    header,body=p.read_text().split('MOTION')
    count,period,*lines=body.strip().splitlines()
    n=int(count.split()[-1]);dt=float(period.split()[-1])
    channels=sum(map(int,re.findall(r'CHANNELS\s+(\d+)',header)))
    rows=[line.split() for line in lines if line.strip()]
    assert n==len(rows) and all(len(row)==channels and all(map(math.isfinite,map(float,row))) for row in rows)
    motions.append(dict(path=p.as_posix(),frames=n,channels=channels,dt=dt,duration=round((n-1)*dt,3),sha256=sha(p)))
assert len(motions)==16
write('animations/styles.json',motions)
print(len(motions),sum(m['frames'] for m in motions),'frames')
bank=json.loads(Path('../foundation-v01/audit.json').read_text(encoding='utf-8-sig'))
library=[]
for c in bank['clips']:
    p=Path('..',c['source']) if c['source'].startswith('resources-v01') else Path('../foundation-v01',c['source'])
    assert p.is_file(),p
    library.append(dict(path=p.as_posix(),clip=c['name'],rig=c['rig'],seconds=c['seconds'],sha256=sha(p)))
write('animations/v01.json',library)
audio={}
for name in 'outside guard knock wind crash step music'.split():
    p=Path('audio',name+'.wav')
    with wave.open(str(p),'rb') as f:
        audio[name]=dict(file=p.as_posix(),rate=f.getframerate(),channels=f.getnchannels(),seconds=f.getnframes()/f.getframerate(),sha256=sha(p))
write('audio/index.json',audio)
for host in ['a','b']:
    directory=Path('hosts',host)
    write(directory/'manifest.json',dict(id=host,renderer='three r180',units='m',up='+Y',north='-Z',east='+X',origin='bridge approach',actor='guard' if host=='a' else 'scout',scale=1 if host=='a' else .91,locale='id' if host=='a' else 'en',speech='id',start='bridge' if host=='a' else 'door',camera='perspective',clock='AudioContext',timeline='test-scenes/scenes.json',sha256=sha(directory/'index.html')))
files=[]
for p in sorted(Path('.').rglob('*')):
    if not p.is_file() or 'node_modules' in p.parts or p.name=='manifest.json' and p.parent==Path('.') or p.suffix=='.dat' or p.name.startswith('music-'):continue
    files.append(dict(path=p.as_posix(),bytes=p.stat().st_size,sha256=sha(p)))
write('manifest.json',files)
print(len(files),sum(f['bytes'] for f in files),'bytes')

