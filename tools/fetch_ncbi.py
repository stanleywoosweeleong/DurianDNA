"""Download NCBI E-utilities summaries for every Durio record.

Usage: python3 tools/fetch_ncbi.py OUT_DIR
"""
import json, time, urllib.request, urllib.parse, sys, os
E="https://eutils.ncbi.nlm.nih.gov/entrez/eutils"
out=sys.argv[1]; os.makedirs(out, exist_ok=True)
def get(path, **p):
    u=f"{E}/{path}?"+urllib.parse.urlencode(p)
    for i in range(4):
        try:
            return urllib.request.urlopen(u, timeout=60).read()
        except Exception as e:
            time.sleep(2*(i+1)); err=e
    raise err
def ids(db):
    d=json.loads(get("esearch.fcgi",db=db,term="Durio[orgn]",retmax=2000,retmode="json"))
    return d["esearchresult"]["idlist"]
for db in ["assembly","bioproject","biosample","sra"]:
    il=ids(db); time.sleep(0.4)
    res={}
    for i in range(0,len(il),150):
        d=json.loads(get("esummary.fcgi",db=db,id=",".join(il[i:i+150]),retmode="json"))
        r=d["result"]; r.pop("uids",None); res.update(r); time.sleep(0.4)
    json.dump(res,open(os.path.join(out,f"{db}.json"),"w"))
    print(db,len(res))
