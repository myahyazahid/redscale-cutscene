"""Read-only, conservative spike and stance checks on a uniform trace."""
import argparse, json, math, hashlib
from pathlib import Path
def require(ok,why):
    if not ok:raise ValueError(why)
def number(x):return type(x) in (int,float) and math.isfinite(x)
def inspect(data,limit=20,foot=None):
    rows=data['frames']
    require(data['columns']==['frame','shot','propXYZ','intentionalTremor','footPlanted','footTravel'],'columns')
    k={'m':1000,'cm':10,'mm':1}[data['units']]
    require(number(data['fps']) and data['fps']>0 and len(rows)>0 and number(limit) and limit>0 and (foot is None or (number(foot) and foot>0)),'invalid clock or threshold')
    spikes=[]; stance=[]; anchor=None; gaps=[]; eligible=0; peak=0
    for i,(n,shot,p,tremor,down,y) in enumerate(rows):
        require(type(n)==int and isinstance(shot,str) and len(p)==3 and all(map(number,[*p,tremor,y])) and type(down)==bool,'bad row')
        if i:
            prev=rows[i-1]
            require(n>prev[0],'frame order')
            if n!=prev[0]+1:gaps.append([prev[0],n])
            if n!=prev[0]+1 or prev[1]!=shot:anchor=None
        if not down:anchor=None
        elif anchor is None:anchor=y
        else:
            peak=max(peak,abs(anchor-y)*k)
            if foot is not None and abs(anchor-y)*k>=foot:stance.append({'frame':n,'mm':abs(anchor-y)*k})
        if not i or i==len(rows)-1:continue
        after=rows[i+1]
        if not (prev[1]==shot==after[1] and n==prev[0]+1==after[0]-1):continue
        eligible+=1
        for axis,(x,v,z) in enumerate(zip(prev[2],p,after[2])):
            error=(v-(x+z)/2)*k
            if abs(error)>=limit and abs(z-x)*k<limit and (v-x)*(v-z)>0:
                spikes.append(dict(frame=n,shot=shot,axis=axis,value=(x+z)/2,errorMm=error))
    return dict(samples=len(rows),eligible=eligible,gaps=gaps,spikes=spikes,peakTravelMm=peak,footLimitMm=foot,stance=stance if foot is not None else None)
def apply(data,patch,shot):
    seen=set()
    rows={r[0]:r for r in data['frames']}
    for edit in patch:
        n,k,v=edit['frame'],edit['axis'],edit['value']
        require(type(n)==int and n in rows and rows[n][1]==shot and type(k)==int and k in range(3) and number(v) and (n,k) not in seen,'patch scope')
        seen.add((n,k));rows[n][2][k]=v
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('trace',type=Path);p.add_argument('--shot');p.add_argument('--patch',type=Path)
    p.add_argument('--limit-mm',type=float,default=20);p.add_argument('--foot-mm',type=float,default=None)
    a=p.parse_args(); raw=a.trace.read_bytes();data=json.loads(raw.decode('utf-8-sig'))
    scan=lambda: inspect(data,a.limit_mm,a.foot_mm)
    out={'id':data['id'],'sha256':hashlib.sha256(raw).hexdigest(),'before':scan()}
    if a.patch:
        require(a.shot,'--shot required')
        apply(data,json.loads(a.patch.read_text(encoding='utf-8-sig')),a.shot)
        out['after']=scan()
    print(json.dumps(out,allow_nan=False))
