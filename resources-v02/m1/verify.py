from pathlib import Path
import json, subprocess as sp, hashlib, math, array
def run(*args):
    return sp.check_output(args)
def ff(*args):
    return run('ffmpeg','-v','error','-y',*args)
for name in ('bridge','door'):
    ff('-i','media/'+name+'.mp4','-an','-c:v','copy','media/'+name+'-mute.mp4')
ff('-i','media/contact.mp4','-vf','setpts=4*PTS,tpad=stop_mode=clone:stop_duration=1,fps=30','-frames:v','300','-pix_fmt','yuv420p','media/slow.mp4')
def sheet(names,out,cols,w=320):
    filters=''.join(f'[{i}]scale={w}:-1[p{i}];' for i in range(len(names)))
    filters+=''.join(f'[p{i}]' for i in range(len(names)))
    filters+=f'xstack=inputs={len(names)}:layout='+'|'.join(f'{i%cols*w}_{i//cols*round(w*9/16)}' for i in range(len(names)))+':fill=black'
    ff(*[s for n in names for s in ('-i','evidence/'+n+'.jpg')],'-filter_complex',filters,'evidence/'+out+'.jpg')
sheet(['bridge-0','bridge-1','bridge-2','bridge-3','bridge-4','bridge-5','bridge-6','door-1','door-2','door-5','door-6','door-long','chair-clean','chair-swap','bridge-2-overlay'],'check',3)
sheet(['door-1','door-3','chair-clean','bridge-pop-121','bridge-pop-122','bridge-pop-123'],'before',3)
sheet(['bridge-pop-'+str(i) for i in (121,122,123)],'jump',3)
report={}
for k,n in dict(bridge=360,door=420,chair=270,swap=270,long=420,masked=420,contact=75,slow=300,**{'door-mute':420,'bridge-mute':360}).items():
    file='media/'+k+'.mp4'
    streams=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',file))['streams']
    v=streams[0]
    assert int(v['nb_frames'])==n and v['r_frame_rate']=='30/1'
    assert len(streams)==(2 if k in ('bridge','door','masked') else 1)
    ff('-xerror','-i',file,'-f','null','-')
    h=hashlib.sha256(ff('-i',file,'-map','0:v','-c','copy','-f','h264','-')).hexdigest()
    report[k]=dict(frames=n,seconds=n/30,audio=len(streams)>1,videoSha256=h)
for k in ('bridge','door'):
    assert report[k]['videoSha256']==report[k+'-mute']['videoSha256']
def level(file,at):
    samples=array.array('f',ff('-ss',str(at),'-i',file,'-t','1','-ac','1','-ar','24000','-f','f32le','-'))
    return 10*math.log10(sum(x*x for x in samples)/len(samples))
for k in ('door','masked'):
    report[k]['mixDbFS1to2']=level('media/'+k+'.mp4',1)
print('verified',len(report),report['door'],report['masked'])
Path('evidence/decode.json').write_text(json.dumps(report,indent=2))

