import subprocess, json,sys,tempfile
from pathlib import Path as P
from copy import deepcopy
def get(n):return json.loads(P('../m4/eval/'+n+'.json').read_text(encoding='utf-8-sig'))
script=P(sys.argv[1] if len(sys.argv)>1 else 'redscale-cutscene/scripts/inspect.py')
cases={}
with tempfile.TemporaryDirectory() as folder:
 p=P(folder)/'motion.json';patch=P(folder)/'proposal.json'
 def run(data,*opts,fail=False):
  p.write_text(json.dumps(data))
  r=subprocess.run([sys.executable,'-I',script,p,*map(str,opts)],capture_output=True,text=True)
  if fail:assert r.returncode;return
  assert not r.returncode,r.stderr
  return json.loads(r.stdout)
 for name,truth in get('key').items():
  data=get(name);patch.write_text(json.dumps(truth['defects']))
  out=run(data,'--shot','listen','--patch',patch)
  assert len(out['before']['spikes'])==len(truth['defects']) and not out['after']['spikes']
  if name!='control':run(data,'--shot','wide','--patch',patch,fail=True)
  cases[name]=True
 d=get('control')
 for i in range(12,44):d['frames'][i][5]=7
 unknown=run(d)['before']
 cases['noImplicitTolerance']=unknown.get('stance') is None and unknown.get('peakTravelMm')==7
 cases['explicitThreshold']=len(run(d,'--foot-mm',4)['before']['stance'])==32
 cases['projectThreshold']=not run(d,'--foot-mm',9)['before']['stance']
 d=get('control')
 for r in d['frames']:r[2]=[x/1000 for x in r[2]]
 d['units']='m';d['frames'][71][2][2]+=.08;d['frames'][33][2][1]-=.040
 a=run(d)['before']
 cases['metresAndCut']=[x['frame'] for x in a['spikes']]==[123]
 d['frames'].pop(32)
 a=run(d)['before'];cases['missingFrame']=bool(a['gaps']) and not a['spikes']
 d['frames'][0][2][1]=float('nan');run(d,fail=True);cases['invalid']=True
 print(cases)
 P('evidence/'+('post' if all(cases.values()) else 'pre')+'.json').write_text(json.dumps(cases,indent=2))

