from pathlib import Path as P
import json,hashlib,zipfile,re,posixpath,tempfile
out=P('../../M4-RC1')
def read(path):return json.loads(P(path).read_text(encoding='utf-8-sig'))
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(p):return sha(p.read_bytes())
files=[p for p in P('.').iterdir() if p.is_file() and p.suffix in ['.md','.html','.py','.mjs','.js']]
for sub in ['evidence','eval']:
 files.extend(p for p in P(sub).rglob('*') if p.is_file() and p.suffix in ['.json','.txt','.png','.jpg'])
files.append(P('eval/tested-rc0.zip'))
assert read('evidence/portal.json')['chapters']==5
assert read('evidence/decode.json')['frames']==1800
assert all(read('evidence/post.json').values())
inputs={'redscale-video-0.4.0-rc.1.zip':read('evidence/hybrid-final.json')['archiveSha'],**read('evidence/install.json')['sha']}
assert all(digest(out/name)==v for name,v in inputs.items())
target=out/'redscale-evidence-0.4.0-rc.1.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(files):
  assert 'jawaban-' not in p.name and not p.name.startswith(('T10-','T09-'))
  if p.suffix in ['.json','.js','.txt','.py','.md','.mjs','.html']:
   text=p.read_text(encoding='utf-8-sig').lower()
   assert not re.search(r'[a-z]:[\\/](users|repository)[\\/]',text),p
  z.write(p,p.as_posix())
with tempfile.TemporaryDirectory() as temp:
 base=P(temp)
 for name in [*inputs,target.name]:
  with zipfile.ZipFile(out/name) as z:
   assert z.testzip() is None
   z.extractall(base)
 for f in base.rglob('*.md'):
  for url in re.findall(r'\]\(([^)]+)\)',f.read_text(encoding='utf-8-sig')):
   if not url.startswith(('https:', 'http:','#')):assert (f.parent/url).exists(),(f.name,url)
 for p in base.rglob('*'):
  if p.is_file():assert digest(p)==digest(P(p.relative_to(base))),p
 manifest={p.relative_to(base).as_posix():digest(p) for p in sorted(base.rglob('*')) if p.is_file()}
inputs[target.name]=digest(target)
(out/'SHA256SUMS.txt').write_text(''.join(v+'  '+k+'\n' for k,v in sorted(inputs.items())))
(out/'baseline.json').write_text(json.dumps(dict(release='0.4.0-rc.1',archives=inputs,files=manifest),indent=2))
(out/'MULAI.txt').write_text('Redscale Cutscene 0.4.0-rc.1\n\nEkstrak isi empat ZIP ke folder yang sama. Buka index.html. Untuk skill saja, gunakan redscale-cutscene. Untuk game saja, buka runtime/a/index.html atau runtime/b/index.html. Versi lokal untuk evaluasi desktop. Lihat README.md dan T13.md untuk batas hasil.\n',encoding='utf8')
print(len(manifest),'verified',[(k,(out/k).stat().st_size) for k in inputs])

