"""Ambil hanya klip terpilih dari arsip resmi 100STYLE, CC BY 4.0."""
from pathlib import Path
import urllib.request as net, zipfile, io, concurrent.futures
URL='https://zenodo.org/api/records/8127870/files/100STYLE.zip/content'
SIZE=1468515354
class Remote(io.RawIOBase):
    def __init__(self): self.pos=0
    def seekable(self): return True
    def seek(self,n,whence=0):
        self.pos=[0,self.pos,SIZE][whence]+n
        return self.pos
    def tell(self):return self.pos
    def read(self,n=-1):
        a=self.pos
        b=min(SIZE,a+n) if n>=0 else SIZE
        if a>=b:return b''
        for x,y,data in cache:
            if x<=a and b<=y:
                self.pos=b
                return data[a-x:b-x]
        b2=min(SIZE,max(b,a+8192))
        data=chunk(a,b2)
        cache.append((a,b2,data));self.pos=b
        return data[:b-a]
def chunk(a,b):
    with net.urlopen(net.Request(URL,headers={'Range':f'bytes={a}-{b-1}'}),timeout=60) as r:
        if r.headers.get('Content-Range')!=f'bytes {a}-{b-1}/{SIZE}':raise ValueError(r.headers.get('Content-Range'))
        return r.read()
cache=[(SIZE-800000,SIZE,chunk(SIZE-800000,SIZE))]
z=zipfile.ZipFile(Remote())
styles='Angry Depressed Neutral Proud Old Elated Strutting Crouched'.split()
items=[e for e in z.infolist() if Path(e.filename).name in [f'{s}_{m}.bvh' for s in styles for m in ['ID','FW']]]
print(len(items),flush=True)
def fetch(e):
    a=e.header_offset;b=min(SIZE,a+e.compress_size+4096)
    cache.append((a,b,chunk(a,b)))
with concurrent.futures.ThreadPoolExecutor(3) as pool:
    jobs={e:pool.submit(fetch,e) for e in items}
    for e,f in jobs.items():
        try:
            f.result()
            raw=z.read(e)
            assert b'HIERARCHY' in raw[:100] and b'MOTION' in raw
            (Path('animations')/Path(e.filename).name).write_bytes(raw)
            print(e.filename,len(raw),flush=True)
        except Exception as exc: print(e.filename,repr(exc))

