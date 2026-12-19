"""Download per-sequence lengths for every NCBI durian assembly (NCBI Datasets v2 API).

Usage: python3 tools/fetch_chromosomes.py RAW_DIR   (needs RAW_DIR/assembly.json from fetch_ncbi.py)
Writes RAW_DIR/sequences.json: {accession: {"total": n, "top": [...largest 40...], "organelles": [...]}}
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

RAW = sys.argv[1]
API = "https://api.ncbi.nlm.nih.gov/datasets/v2/genome/accession/{}/sequence_reports"
KEEP = 40  # largest sequences kept per assembly


def get(url):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "durian-dna-fetch/1.0"})
    for i in range(5):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except Exception as e:
            err = e
            time.sleep(3 * (i + 1))
    raise err


with open(os.path.join(RAW, "assembly.json")) as f:
    accs = [v["assemblyaccession"] for v in json.load(f).values()]

out = {}
lengths = {v["assemblyaccession"]: v for v in json.load(open(os.path.join(RAW, "assembly.json"))).values()}
for acc in accs:
    reports, token, total = [], None, None
    while True:
        q = {"page_size": 1000}
        if token:
            q["page_token"] = token
        d = get(API.format(acc) + "?" + urllib.parse.urlencode(q))
        page = d.get("reports", [])
        total = total or d.get("total_count", len(page))
        reports += page
        token = d.get("next_page_token")
        time.sleep(0.35)
        if not token:
            break
        # Sequences are numbered largest-first in most submissions. If this page is sorted
        # descending and already holds the chromosomes, its first KEEP entries are the largest
        # pieces, so there is no need to page through tens of thousands of tiny fragments.
        lens = [int(r["length"]) for r in reports if r.get("role") != "assembled-molecule"]
        if len(lens) >= KEEP and all(a >= b for a, b in zip(lens, lens[1:])):
            break
    nuclear = [r for r in reports if r.get("assigned_molecule_location_type", "Chromosome") == "Chromosome"
               or r.get("role") != "assembled-molecule"]
    organelles = [r for r in reports if r not in nuclear]
    nuclear.sort(key=lambda r: -int(r["length"]))
    slim = lambda r: {"name": r.get("chr_name") if r.get("role") == "assembled-molecule" else "",
                      "acc": r.get("refseq_accession") or r.get("genbank_accession", ""),
                      "gb": r.get("genbank_accession", ""), "len": int(r["length"]),
                      "gc": r.get("gc_percent"), "chrom": r.get("role") == "assembled-molecule"}
    org_len = sum(int(r["length"]) for r in organelles)
    m = re.search(r'category="total_length" sequence_tag="all">(\d+)', lengths[acc]["meta"])
    out[acc] = {"total": total, "nuclearLength": int(m.group(1)) - org_len,
                "top": [slim(r) for r in nuclear[:KEEP]],
                "organelles": [dict(slim(r), type=r.get("assigned_molecule_location_type")) for r in organelles]}
    print(acc, total, "sequences,", len(reports), "read", flush=True)

with open(os.path.join(RAW, "sequences.json"), "w") as f:
    json.dump(out, f)
