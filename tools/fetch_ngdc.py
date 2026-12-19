"""Download durian records from the China National Center for Bioinformation (NGDC/CNCB).

Uses NGDC's public search API (https://ngdc.cncb.ac.cn/search/), which serves BioProject,
BioSample, GSA (raw reads) and Genome Warehouse (GWH) records as JSON.

Usage: python3 tools/fetch_ngdc.py OUT_DIR      -> writes OUT_DIR/ngdc.json
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

API = "https://ngdc.cncb.ac.cn/search/api/specific"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)


def search(db, q, length=500):
    url = API + "?" + urllib.parse.urlencode({"db": db, "q": q, "length": length, "start": 0})
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "durian-dna-fetch/1.0", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=90) as r:
                d = json.load(r)
            time.sleep(1)
            return (d.get("result") or {}).get("data", {}).get("data") or []
        except Exception as e:  # network hiccup: back off and retry
            err = e
            time.sleep(3 * (i + 1))
    raise err


def is_durio(rec):
    sp = [s for s in rec.get("species") or [] if s] + [rec.get("attrs", {}).get("Taxon") or ""]
    return any(s.startswith("Durio") for s in sp)


# 1. Discover NGDC-native projects (PRJCA...) holding Durio samples or reads
samples = {}
for q in ("durian", "Durio zibethinus", "Durio"):
    for r in search("biosample", q):
        if r["id"].startswith("SAMC") and is_durio(r):
            samples[r["id"]] = r
projects = sorted({r["attrs"].get("BioProject") for r in samples.values()} - {None})
gsa = {r["id"]: r for r in search("gsa", "durian") if r["id"].startswith("CRA")}
projects = sorted(set(projects) | {r["attrs"].get("BioProject") for r in gsa.values()} - {None})

# 2. Per project: all of its samples and its project record
proj = {}
for p in projects:
    for r in search("bioproject", p, 20):
        if r["id"] == p:
            proj[p] = r
    for r in search("biosample", p):
        if r["id"].startswith("SAMC") and r["attrs"].get("BioProject") == p and is_durio(r):
            samples[r["id"]] = r

# 3. Per GSA archive: its experiments (one per sequencing library)
experiments = {}
for cra, rec in list(gsa.items()):
    if rec["attrs"].get("BioProject") not in proj:
        del gsa[cra]
        continue
    for r in search("gsa", cra):
        if r.get("type") == "Experiment" and cra in r.get("url", ""):
            r["cra"] = cra
            experiments[r["id"]] = r

# 4. Genome Warehouse assemblies submitted directly to NGDC (NCBI copies are skipped)
gwh = [r for r in search("gwh", "durian", 100)
       if r["id"].startswith("GWH") and "Durio" in r["attrs"].get("lineage", "")]

data = {"projects": proj, "samples": samples, "gsa": gsa, "experiments": experiments, "gwh": gwh}
with open(os.path.join(out, "ngdc.json"), "w") as f:
    json.dump(data, f, ensure_ascii=False)
print({k: len(v) for k, v in data.items()})
