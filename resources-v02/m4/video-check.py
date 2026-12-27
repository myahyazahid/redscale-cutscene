from pathlib import Path as P
from tempfile import TemporaryDirectory
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
import json,subprocess as sp
pack=P('../../M4-RC1/redscale-video-0.4.0-rc.1.zip')
with ZipFile(pack,'w',ZIP_DEFLATED) as z:
 for p in sorted(P('video').iterdir()):z.write(p)
with ZipFile(pack) as z,TemporaryDirectory(prefix='video RC ') as temp:
 assert z.testzip() is None
 z.extractall(temp)
 root=P(temp)
 (root/'evidence').mkdir()
 assert sha256((root/'video/reel.mp4').read_bytes()).hexdigest()==json.loads(P('evidence/decode.json').read_text())['sha']
 sp.run(['node',P('hybrid-test.mjs').resolve()],cwd=temp,check=True)
 result=json.loads((root/'evidence/hybrid.json').read_text())
 assert len(result['runs'])==7 and not result['errors']
 result['archiveSha']=sha256(pack.read_bytes()).hexdigest()
 P('evidence/hybrid-final.json').write_text(json.dumps(result,indent=2))
