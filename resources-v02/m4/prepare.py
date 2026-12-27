from pathlib import Path as P
import json,random,hashlib,datetime
r=random.Random(412)
root=P('eval')
def pack(data):return json.dumps(data,separators=(',',':'))
def digest(data):return hashlib.sha256(data).hexdigest()
truth={}
for k,count,axis,start in [('control',141,2,90),('harbor',271,0,340),('ridge',219,1,680)]:
 rows=[]
 for i in range(count):
  xyz=[112,-47,96];xyz[axis]=i+11
  rows.append([start+i,'wide' if i<72 else 'listen',xyz,round(.004*(-1)**i,3),True if i<95 else False,0 if i<95 else i-94])
 target=[]
 if k!='control':
  n=r.randrange(82,count-10)
  rows[n][2][axis]+=r.choice([31,-24])
  target.append({'frame':start+n,'axis':axis,'value':n+11})
 data={'id':k,'fps':30,'units':'mm','columns':['frame','shot','propXYZ','intentionalTremor','footPlanted','footTravel'],'frames':rows}
 path=root/(k+'.json')
 path.write_text(pack(data))
 truth[k]={'sha':digest(path.read_bytes()),'defects':target}
(root/'key.json').write_text(pack(truth))
ids=['cobalt','dune','flint','moss','hazel','reef','cedar','topaz','pine','amber','lilac','birch']
r.shuffle(ids)
(root/'assign.json').write_text(pack(dict(zip(ids,'AAABBBCCCDDD'))))
print(ids,truth)
