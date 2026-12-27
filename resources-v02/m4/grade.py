import json,sys,statistics,hashlib,subprocess
from pathlib import Path as P
def get(name):return json.loads(P('eval',name+'.json').read_text(encoding='utf-8-sig'))
def digest(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
groups=get('assign');answers=get('key');judge=get('judge')
durations=dict(lilac=21.5,flint=37,cedar=22,birch=18,reef=23,cobalt=16.3,pine=22,topaz=20,amber=21,moss=18,hazel=17,dune=22)
stats=[]
for name,k in answers.items():assert digest('eval/'+name+'.json')==k['sha']
for id,c in groups.items():
 a=get(id)
 grade=judge[id]
 exact=a['defects']=={n:o['defects'] for n,o in answers.items()}
 route=a['route']==[True,False,True,False,True]
 patch=a['patch']==answers['harbor']['defects']
 stats.append(dict(id=id,condition=c,seconds=durations[id],exact=exact,route=route,patch=patch,review=grade,failures=a['failures'],tokens=None,cost=None,thresholdMention='4 mm' in str(a)))
for c in 'ABCD':
 g=[r for r in stats if r['condition']==c]
 print(c,statistics.median(r['seconds'] for r in g),sum(r['thresholdMention'] for r in g),all(r['exact'] and r['patch'] and r['route'] for r in g))
P('evidence/agent.json').write_text(json.dumps(dict(runs=stats,brief=digest('eval/brief.txt'),model='GPT-6, inherited',seed=412),indent=2))
