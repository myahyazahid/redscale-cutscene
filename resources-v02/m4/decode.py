import numpy as np,json,subprocess as sp,hashlib
from pathlib import Path as P
def ff(*a):return sp.check_output(['ffmpeg','-v','error',*a])
f='video/reel.mp4'
def load(p):return json.loads(P(p).read_text(encoding='utf-8-sig'))
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))
v,a=meta['streams']
assert (v['width'],v['height'],v['r_frame_rate'],a['codec_name'])==(1920,1080,'30/1','aac')
assert all(abs(float(x['duration'])-60)<1/30 for x in [v,a])
pts=sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',f])
pts=[float(r['best_effort_timestamp_time']) for r in json.loads(pts)['frames']]
assert len(pts)==1800 and max(abs(t-i/30) for i,t in enumerate(pts))<.00001
frames=load('evidence/frames.json')
assert len(frames)==1800 and all(j==r['n'] and (r['start']==0 or r['t']==(j-r['start'])/30) for j,r in enumerate(frames))
def sound(path):return np.frombuffer(ff('-i',path,'-ac','1','-ar','12000','-f','f32le','-'),dtype='float32')
audio=sound(f)
lags=[]
for key,start,t in [('gate',1,1.2),('giant',14,3.3),('fear',25,3.3),('giant',36,3.3),('gate',47,10.5)]:
 ref=sound('../m3/acting/media/'+key+'.mp4')[int(t*12000):int(t*12000)+9600]
 i=round((start+t)*12000)
 window=audio[i-1200:i+10800]
 corr=np.correlate(window,ref,'valid')
 idx=int(corr.argmax());score=float(corr[idx]/(np.linalg.norm(ref)*np.linalg.norm(window[idx:idx+len(ref)])))
 assert abs(idx-1200)<=400 and score>.93,(start,score,idx)
 lags.append(dict(at=start+t,lagMs=(idx-1200)/12,similarity=score))
psnr={}
for p in P('evidence').glob('ref-*.png'):
 n=int(p.stem[4:])
 def raw(*args):return np.frombuffer(ff(*args,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'),dtype='uint8').astype('float32')
 delta=raw('-i',str(p))-raw('-ss',str(n/30),'-i',f)
 psnr[n]=float(10*np.log10(255**2/np.mean(delta**2)))
 assert psnr[n]>28
ff('-y','-i',f,'-vf',"select='eq(n,104)+eq(n,156)+eq(n,232)+eq(n,538)+eq(n,561)+eq(n,895)+eq(n,1222)+eq(n,1536)+eq(n,1703)',scale=352:198,tile=3x3",'-frames:v','1','evidence/reel.jpg')
out=dict(sha=hashlib.sha256(P(f).read_bytes()).hexdigest(),bytes=P(f).stat().st_size,frames=len(pts),duration=v['duration'],sound=a['duration'],aa=frames[0]['aa'],lags=lags,psnr=psnr)
P('evidence/decode.json').write_text(json.dumps(out,indent=2));print(out)
