import json
from pathlib import Path as P
def read(name):return json.loads(P(name).read_text(encoding='utf-8-sig'))
bundle=read('runtime/a/manifest.json')['bundle']
lines=['# RC1 · Verifikasi dari ZIP runtime','']
for eng in ['msedge','chrome','firefox']:
 d=read('evidence/hosts/'+eng+'.json')
 assert d['build']==bundle and not d['errors'] and len(d['runs'])==3
 assert all(len(r['samples'])==15 and len(r['memory'])==10 and len(set(map(tuple,r['memory'][1:])))==1 for r in d['runs'])
 lines.append(f"- [{eng} {d['version']}](evidence/hosts/{eng}.json) · A → B → A, 45 titik skip, simulasi aset, audio, jeda, resize, pembatalan dan tiga seri pelepasan resource lulus.")
perf=read('evidence/hosts/msedge-pace.json')
assert len(perf['runs'])==16 and perf['build']==bundle and not perf['errors']
lines+=['','## Edge · 1280 × 720 · sasaran 30 fps','',perf['runs'][0]['gpu'],'','Satu reload per klip dan host, disusul tiga pemutaran hangat. Nomor 0 berarti reload. Cache driver tidak dikosongkan. Waktu dalam ms. Masuk sampai panggilan render pertama, keluar adalah pemulihan di CPU. Pengukuran interval memakai pergantian indeks yang diamati requestAnimationFrame. FPS dihitung dari pose unik per durasi film. Ini tidak mengukur presentasi panel atau waktu GPU.','', '| Host | Klip | Putar | FPS | p50 | p95 | p99 | Maks | ≥100 | Hilang | Masuk | Keluar |','|---|---|---|---|---|---|---|---|---|---|---|---|']
for r in perf['runs']:
 assert r['resolution']==[1280,720] and r['end']['state']['control'] and r['end']['reason']=='end'
 s=r['stats']
 lines.append('| '+' | '.join(map(str,[r['h'],r['id'],r['i'],round(r['fps'],2),s['p50'],s['p95'],s['p99'],s['max'],s['stall'],r['missed'],round(r['first'],1),round(r['end']['exitMs'],1)]))+' |')
miss=sum(r['missed'] for r in perf['runs'])
stalls=sum(r['stats']['stall'] for r in perf['runs'])
worst=max(r['stats']['p95'] for r in perf['runs'])
lines+=['',f'Sebanyak {miss} pose terlewat pada pengamatan callback, {stalls} interval ≥100 ms. p95 tertinggi {worst} ms. [Jejak setiap pemutaran](evidence/hosts/msedge-pace.json).','']
for r in perf['runs']:
 if r['missed']:
  n=390 if r['id']=='gate' else 420
  lines.append(f"- {r['h']} {r['id']} putaran {r['i']} kehilangan pengamatan frame {sorted(set(range(n))-set(r['indices']))}.")
P('metrics.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
print(lines[-4:])
