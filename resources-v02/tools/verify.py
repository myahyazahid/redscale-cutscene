from pathlib import Path
import subprocess,json,hashlib,zipfile
def run(*args):
    return subprocess.check_output(args)
def digest(p,t=None):
    args=['-ss',str(t)] if t!=None else []
    args+=['-i',str(p)]
    args+=['-frames:v','1','-vf','scale=240:-1','-pix_fmt','gray','-f','rawvideo'] if t!=None else ['-map','0:a','-c','copy','-f','adts']
    return hashlib.sha256(run('ffmpeg','-v','error',*args,'-')).hexdigest()
report={}
for id,variant,duration,check in [('bridge','intact',12,4),('door','early',14,2.5)]:
    paths=[Path('test-scenes',id+'-'+v+'.mp4') for v in ('clean',variant)]
    for p in paths:
        streams=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',str(p)))['streams']
        v,a=streams
        assert v['codec_name']=='h264' and int(v['nb_frames'])==duration*12 and a['codec_name']=='aac'
        assert all(abs(float(s['duration'])-duration)<.05 for s in streams)
        run('ffmpeg','-v','error','-xerror','-i',str(p),'-f','null','-')
        report[p.name]=dict(frames=v['nb_frames'],seconds=duration,audio=digest(p))
    assert digest(paths[0])==digest(paths[1])
    assert digest(paths[0],check)!=digest(paths[1],check)
    report[id]=dict(differentDecodedPixelsAt=check,identicalAudio=True)
Path('evidence/decode.json').write_text(json.dumps(report,indent=2)+'\n')
print('Decode and paired audio OK')

