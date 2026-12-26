"""Run from resources-v02/m3 after completing the evidence matrix."""
from pathlib import Path as P
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json, re, posixpath, subprocess
def load(p): return json.loads(P(p).read_text(encoding="utf-8-sig"))
def sha(data): return hashlib.sha256(data).hexdigest()
def digest(p): return sha(P(p).read_bytes())
for host in "ab":
    m=load(f"integration/{host}/manifest.json")
    assert digest(f"integration/{host}/index.html")==m["html"]
    assert digest("integration/core.js")==m["core"]
for filename, expected in load("contact/evidence/audit.json")["files"].items():
    assert digest("contact/"+filename)==expected, filename
assert digest("demos/index.html")==load("demos/evidence/browser.json")["sha256"]
assert len(load("demos/evidence/browser.json")["runs"])==18
for v in load("demos/evidence/media.json")["reports"]:
    assert digest("demos/"+v["file"])==v["sha256"]
for t in load("direction/evidence/check.json")["takes"]:
    assert digest("direction/media/"+t["id"]+".mp4")==t["sha"]
subprocess.run(["node","summarize.mjs"],cwd="integration",check=True)
files={}
for sub in ("contact","direction","demos","integration"):
    for p in P(sub).rglob("*"):
        if p.is_file() and p.suffix in (".mjs",".js",".html",".md",".svg",".mp4",".jpg",".json"):
            assert not re.match(r"(?i)(T09-|T10-|jawaban-)",p.name)
            files["resources-v02/m3/"+p.as_posix()]=p
for sub in ("index.html","README.md","package.py","smoke.mjs","smoke.json"):
    files["resources-v02/m3/"+sub]=P(sub)
for rel in ["package.json","package-lock.json","audio/index.json","props/kit.js","characters/actor.js","environments/sets.js","lighting/presets.js","m2-door-r4/threshold.js","m2-door-r4/interior.js","m2-door-r4/voice/guardA.wav","m2-door-r4/bake/a-door.json","m2-door-r4/bake/b-door.json","licenses/three.txt","licenses/rocketbox.md","licenses/credits.md","licenses/meshoptimizer.txt","m1/evidence/rigs.json"]+["audio/"+name+".wav" for name in "guard outside knock step wind music crash".split()]:
    files["resources-v02/"+rel]=P("..")/rel
for key,f in files.items():
    assert f.exists() and ".dat" not in key and "node_modules" not in key
    if key.startswith("resources-v02/m3/") and f.suffix==".md":
        for link in re.findall(r"\]\(([^)]+)\)",f.read_text(encoding="utf-8-sig")):
            if link.startswith(("https:", "http:", "#")): continue
            assert posixpath.normpath(posixpath.join(posixpath.dirname(key),link.split("#")[0])) in files or link=="manifest.json",(key,link)
manifest={k:digest(f) for k,f in sorted(files.items())}
P("manifest.json").write_text(json.dumps(manifest,indent=2))
dest=P("../../redscale-M3.zip")
with ZipFile(dest,"w",ZIP_DEFLATED) as z:
    for name,f in sorted(files.items()):z.write(f,name)
    z.write("manifest.json","resources-v02/m3/manifest.json")
    z.writestr("MULAI.html",'<meta charset="utf-8"><meta http-equiv="refresh" content="0; url=resources-v02/m3/index.html"><a href="resources-v02/m3/index.html">Buka ruang tinjau</a>')
with ZipFile(dest) as z:
    assert z.testzip() is None
    assert all(sha(z.read(n))==h for n,h in manifest.items())
    print(len(z.namelist()),dest.stat().st_size,digest(dest))


