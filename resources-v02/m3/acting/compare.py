from pathlib import Path as P
import subprocess as sp,json
def run(*args):
 return sp.run(['ffmpeg','-loglevel','error','-y',*args],check=True)
args=[]
layers=[]
concat=[]
for i,(film,new,tag) in enumerate([('giant','giant','TAKJUB'),('giant','fear','TAKUT'),('gate','gate','WASPADA')]):
 args.extend(['-i','../direction/media/'+film+'.mp4','-i','media/'+new+'.mp4'])
 for j,label in enumerate(['ACUAN T10','REVISI    /    '+tag]):
  layers.append(f"[{2*i+j}:v]scale=960:540,pad=960:604:0:64:color=0x101c22,drawtext=text='{label}':fontfile='C\\:/Windows/Fonts/arialbd.ttf':x=30:y=19:fontsize=24:fontcolor={'0xf9ebce' if j==0 else '0x86dfcb'},setsar=1[v{i}{j}]")
 layers.append(f'[v{i}0][v{i}1]hstack=inputs=2[v{i}]')
 layers.append(f'[{2*i+1}:a]atrim=duration={13 if i==2 else 11},asetpts=PTS-STARTPTS[a{i}]')
 concat.append(f'[v{i}][a{i}]')
layers.append(''.join(concat)+'concat=n=3:v=1:a=1[v][a]')
dest='media/perbandingan.mp4'
run(*args,'-filter_complex',';'.join(layers),'-map','[v]','-map','[a]','-c:a','aac','-b:a','160k','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',dest)
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',dest]))['streams']
assert int(info[0]['nb_frames'])==1050 and abs(float(info[1]['duration'])-35)<.05
print('35 s, 1050 frames')
