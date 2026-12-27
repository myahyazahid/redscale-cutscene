from pathlib import Path as P
import zipfile,hashlib,json,tempfile,subprocess as sp,sys,shutil,os
root=P.cwd()
dest=P('../../M4-RC1')
dest.mkdir(exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def pack(name,folder,files):
 target=dest/(name+'.zip')
 with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
  for p in files:
   path=p.as_posix()
   assert not any(k in path for k in ['node_modules','__pycache__','.dat','jawaban-','.env'])
   if p.suffix in ['.md','.js','.mjs','.html','.py','.json','.yaml']:
    payload=p.read_bytes().lower()
    assert b'c:/repository' not in payload and b'c:\\users' not in payload and b'file:///' not in payload,path
   z.write(p,folder+'/'+p.relative_to(folder).as_posix())
 with zipfile.ZipFile(target) as z:assert z.testzip() is None
 return target
def tree(d):return sorted(p for p in P(d).rglob('*') if p.is_file() and '__pycache__' not in p.parts)
def run(*args,cwd=None):
 proc=sp.run(list(map(str,args)),cwd=cwd,capture_output=True,text=True,encoding='utf-8',errors='replace')
 if proc.returncode:print(proc.stderr[-1200:]);proc.check_returncode()
 return proc.stdout.strip()
skill=pack('redscale-cutscene-0.4.0-rc.1','redscale-cutscene',tree('redscale-cutscene'))
runtime=pack('redscale-runtime-0.4.0-rc.1','runtime',tree('runtime'))
report={'sha':{f.name:sha(f.read_bytes()) for f in [skill,runtime]}}
with tempfile.TemporaryDirectory(prefix='RS clean ') as work:
 w=P(work)
 for z,p in [('eval/tested-rc0.zip','previous'),(skill,'candidate'),(runtime,'candidate')]:
  with zipfile.ZipFile(z) as a:a.extractall(w/p)
 cp=w/'candidate';stage=cp/'runtime'
 report['fixture']=json.loads(run('node','verify.mjs',cwd=stage))
 report['switch']=[]
 for version in ['previous','candidate','previous','candidate']:
  pointer=w/'active.txt';pointer.write_text(version)
  directory=w/pointer.read_text()/'redscale-cutscene'
  validator=P.home()/'.codex/skills/.system/skill-creator/scripts/quick_validate.py'
  assert 'valid' in run(sys.executable,validator,directory,cwd=w)
  trace=w/'sample.json';shutil.copyfile('eval/harbor.json',trace)
  result=json.loads(run(sys.executable,'-I',directory/'scripts/inspect.py',trace,cwd=w))
  assert result['before']['spikes'][0]['frame']==495
  report['switch'].append({'version':version,'hash':sha((directory/'scripts/inspect.py').read_bytes()),'neutral':result['before']['stance'] is None})
 assert [x['neutral'] for x in report['switch']]==[False,True,False,True]
 run(sys.executable,'regression.py',cp/'redscale-cutscene/scripts/inspect.py')
 P('evidence/install.json').write_text(json.dumps(report,indent=2))
 # Playwright stays in the external test runner. Fixtures run only from extracted files.
 for eng in ['msedge','chrome','firefox']:
  print(eng,run('node',root/'runtime/browser.mjs',eng,cwd=stage),flush=True)
  shutil.copytree(stage/'evidence','evidence/hosts',dirs_exist_ok=True)
 if '--perf' in sys.argv:
  print(run('node',root/'runtime/browser.mjs','msedge','--perf',cwd=stage),flush=True)
  shutil.copytree(stage/'evidence','evidence/hosts',dirs_exist_ok=True)
