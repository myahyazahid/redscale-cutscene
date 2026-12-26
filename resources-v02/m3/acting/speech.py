import wave,math,json,array
tracks={}
for k in ['guard','outside']:
 with wave.open('../../audio/'+k+'.wav') as w:
  rms=[]
  for n in range(180):
   a=array.array('h',w.readframes(800))
   rms.append(math.sqrt(sum(x*x for x in a)/len(a)))
 peak=max(rms)
 tracks[k]=[round(min(1,max(0,(v/peak-.028)*1.6)**.55),4) for v in rms]
 print(k, ''.join(' .-=#'[round(v*4)] for v in tracks[k]))
open('speech.js','w').write('export default '+json.dumps(tracks))
