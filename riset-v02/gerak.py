"""Ukur distribusi waktu perpindahan panggul horizontal pada BVH ACCAD."""
from pathlib import Path
import math
import csv
import sys

root = Path(__file__).resolve().parents[1] / "resources-v01" / "mocap"
out = csv.writer(sys.stdout, lineterminator="\n")
out.writerow(["clip","frames","duration_s","t10_s","t50_s","t90_s","t90_pct","path_pct_at_half","net_over_path"])
for file in sorted(root.glob("Female1_[BC]*.bvh")):
    hierarchy, motion = file.read_text().split("MOTION")
    assert "CHANNELS 6 Xposition Yposition Zposition" in hierarchy
    count, interval, *rows = motion.strip().splitlines()
    dt = float(interval.split()[-1])
    points = [(float(r[0]),float(r[2])) for r in map(str.split,rows) if r]
    n = len(points)
    assert n == int(count.split()[-1]) and dt > 0
    path = [0.]
    for a,b in zip(points,points[1:]):
        path.append(path[-1]+math.dist(a,b))
    assert path[-1] > 0 and math.isfinite(path[-1])
    marks = [next(i for i,x in enumerate(path) if x >= p*path[-1]) for p in (.1,.5,.9)]
    values = [(n-1)*dt, *(i*dt for i in marks),100*marks[-1]/(n-1),
              100*path[(n-1)//2]/path[-1], math.dist(points[0],points[-1])/path[-1]]
    out.writerow([file.stem,n,*[round(x,3) for x in values]])
