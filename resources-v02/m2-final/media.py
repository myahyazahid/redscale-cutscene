from pathlib import Path as P
import json,hashlib,subprocess as sp
def ff(*args):
 return sp.check_output(['ffmpeg','-v','error','-xerror',*map(str,args)])
def digest(b):return hashlib.sha256(b).hexdigest()
def stream(f,kind):return digest(ff('-i',f,'-map','0:'+kind,'-c','copy','-f','adts' if kind=='a' else 'h264','-'))
report=[]
for id,folder,sec in [('bridge','m2-r2',20),('door','m2-door-r4',14)]:
 base=P('..')/folder/'media'
 full=base/(id+'-candidate.mp4')
 mute=P('media')/(id+'-mute.mp4')
 long=(base if id=='bridge' else P('media'))/(id+'-long.mp4')
 ff('-y','-i',full,'-an','-c:v','copy',mute)
 assert stream(full,'v')==stream(mute,'v')
 assert stream(full,'a')==stream(long,'a')
 for mode,f in [('full',full),('mute',mute),('long',long)]:
  probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))['streams']
  assert len(probe)==(1 if mode=='mute' else 2)
  assert all(abs(float(s['duration'])-sec)<.025 for s in probe)
  assert probe[0]['r_frame_rate']=='30/1' and int(probe[0]['nb_frames'])==sec*30
  ff('-i',f,'-f','null','-')
  report.append(dict(scene=id,mode=mode,path=f.as_posix(),seconds=sec,frames=sec*30,sha256=digest(f.read_bytes()),audio=mode!='mute'))
P('evidence/media.json').write_text(json.dumps(report,indent=2))
print('decoded',len(report))
