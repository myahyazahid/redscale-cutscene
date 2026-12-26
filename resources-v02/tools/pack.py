from pathlib import Path
import json,zipfile,hashlib
items=json.loads(Path('manifest.json').read_text())
out=Path('../resources-v02.zip')
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for row in items:
        path=row['path']
        assert not path.endswith('.dat') and 'node_modules/' not in path
        assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==row['sha256']
        z.write(path,'resources-v02/'+path)
    z.write('manifest.json','resources-v02/manifest.json')
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(len(z.namelist()),out.stat().st_size)

