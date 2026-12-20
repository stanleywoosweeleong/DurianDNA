"""Build app/data.js from NCBI E-utilities summaries plus published SSR fingerprints.

Usage:
    python3 tools/fetch_ncbi.py  RAW_DIR          # download summaries (assembly, bioproject, biosample, sra)
    python3 tools/fetch_ngdc.py  RAW_DIR          # optional: NGDC/CNCB records -> RAW_DIR/ngdc.json
    python3 tools/fetch_chromosomes.py RAW_DIR    # optional: sequence lengths -> RAW_DIR/sequences.json
    python3 tools/build_data.py  RAW_DIR app/data.js

Clone names in NCBI are free text ("Musang king(D197)", "D24 -8133", "Mhon Thong" ...).
They are normalised here into clone groups using the Malaysian Department of Agriculture
registration numbers (D-numbers) where the name is unambiguous.
"""
import collections
import datetime
import html
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

RAW, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    with open(os.path.join(RAW, name + ".json")) as f:
        return json.load(f)


# --- Clone registry -----------------------------------------------------------
# id -> (display name, aliases, D-number or None, origin country)
# Common names for D-numbers follow the Malaysian Department of Agriculture records
# as reported in Siew et al. 2018 (PeerJ 6:e4266), Table 1, plus names NCBI submitters
# themselves paired with a D-number (D123 Chanee, D190 MDUR 88, D200 Black Thorn).
REGISTRY = {
    "D2": ("Dato' Nina", ["Dato Nina"], "Malaysia"),
    "D7": ("D7", [], "Malaysia"),
    "D8": ("D8", [], "Malaysia"),
    "D10": ("Durian Hijau", [], "Malaysia"),
    "D16": ("D16", [], "Malaysia"),
    "D24": ("D24", ["Sultan"], "Malaysia"),
    "D84": ("D84", [], "Malaysia"),
    "D88": ("Bangkok 8", [], "Malaysia"),
    "D96": ("Bangkok A", [], "Malaysia"),
    "D99": ("Kop Kecil", [], "Thailand"),
    "D123": ("Chanee", ["Chani", "Chanee (D123)"], "Thailand"),
    "D125": ("Kop Jantung", [], "Malaysia"),
    "D145": ("Tuan Mek Hijau", ["Beserah"], "Malaysia"),
    "D148": ("Paduka", [], "Malaysia"),
    "D158": ("Kan Yao", ["Kanyao", "Kan Yau", "Kam Yau", "Tangkai Panjang"], "Thailand"),
    "D159": ("Monthong", ["Mon Thong", "Mhon Thong", "Bantal Mas"], "Thailand"),
    "D160": ("Buluh Bawah", [], "Malaysia"),
    "D162": ("Tawa", [], "Malaysia"),
    "D168": ("Durian Mas Hjh. Hasmah", ["IOI"], "Malaysia"),
    "D169": ("Tok Litok", [], "Malaysia"),
    "D172": ("Durian Botak", [], "Malaysia"),
    "D175": ("Udang Merah", ["Red Prawn"], "Malaysia"),
    "D188": ("MDUR 78", [], "Malaysia"),
    "D189": ("MDUR 79", [], "Malaysia"),
    "D190": ("MDUR 88", ["MDUR88"], "Malaysia"),
    "D197": ("Musang King", ["Raja Kunyit", "Mao Shan Wang"], "Malaysia"),
    "D200": ("Black Thorn", ["Duri Hitam", "Ochee"], "Malaysia"),
}
# Name keys (lower-case, alphanumerics only) that identify a registered clone.
NAME_TO_ID = {}
for cid, (name, aliases, _) in REGISTRY.items():
    for n in [name] + aliases:
        if not re.fullmatch(r"D\d+", n):
            NAME_TO_ID[re.sub(r"[^a-z0-9]", "", n.lower())] = cid
# Thai cultivars without a Malaysian D-number
THAI = {
    "puangmanee": "Puang Manee", "pangmanee": "Puang Manee",
    "kradoomthong": "Kradoom Thong", "kratomthong": "Kradoom Thong",
    "longlublae": "Long Lub Lae", "salika": "Salika",
}
NONE_VALUES = {"", "?", "missing", "notapplicable", "notcollected", "missingsamplegroup", "na", "none"}


def key(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def classify(raw, organism):
    """Return (clone_id, display_name) for a free-text cultivar string."""
    if organism != "Durio zibethinus":
        return "sp:" + organism, organism + " (wild species)"
    if raw is None or key(raw) in NONE_VALUES:
        return "unspecified", "Unspecified D. zibethinus"
    r = re.sub(r"^fruit of\s+", "", raw.strip(), flags=re.I)
    r = re.sub(r"\s*-\s*\d{4}$", "", r)  # germplasm numbers such as "D24 -8133"
    m = re.search(r"\bD\s?(\d{1,3})\b", r)
    if m:
        cid = "D" + m.group(1)
        return cid, REGISTRY.get(cid, (cid,))[0]
    k = key(r)
    if k in NAME_TO_ID:
        cid = NAME_TO_ID[k]
        return cid, REGISTRY[cid][0]
    if k in THAI:
        return "th:" + key(THAI[k]), THAI[k]
    if k.startswith("blackthorn"):
        return "D200", "Black Thorn"
    if k == "ri6":
        return "x:ri6", "Ri6"
    if k == "kampung":
        return "kampung", "Durian Kampung (seedling)"
    # Keep everything else as its own clone/accession, with a tidy display name
    return "x:" + k, r.strip()


# --- Fingerprints (Siew et al. 2018, PeerJ 6:e4266, Tables 3 and 5) ------------
LOCI = ["DZ01", "DZ02", "DZ03", "DZ04", "DZ05", "DZ07", "DZ08"]
PRIMERS = {
    "DZ01": ("AATTCCACATGACAGACAGG", "TCATGGATGTTGTATGGCAG", "AB292171"),
    "DZ02": ("ACCTTCTCCCCATTTCACC", "TGTTGAAGTCATACGTTTAGCC", "AB292166"),
    "DZ03": ("CTCTAAAAAGAATGGGGATATTG", "ATTCTGGAACAAAAGTTACAAAC", "AB292168"),
    "DZ04": ("TGCATGTTTTGAAAAGTACC", "ATGGGGAAAAGAAAGTGAAG", "AB292170"),
    "DZ05": ("ACACATACACAACTCACCTC", "ATGCCCGATGAAATTGTAAC", "AB292169"),
    "DZ07": ("ACACACCATCTTCCCTTTG", "TGCACATGTTGTTTGTATATATG", "AB292167"),
    "DZ08": ("ACATATATACAAACAACATGTGC", "GTCCAATGATGGAAAAACTC", "AB292167"),
}
PROFILES = """D2 260260350350140140200210200200440440140140
D7 210260350350150150200226200200440440140140
D8 226226350350150150200226200200440440140140
D10 260260350350140140200210200200440440140140
D16 260260350350140140200200200200440440140140
D24 250260320360140140210226200200440440140140
D84 260260350376150150226226200200440440160160
D88 226260350350126126200226200200440440140140
D96 260260350350150150200210200200440440140140
D99 260260350350140140226226200200440440140140
D125 226260350350140140200226200200440440140140
D145 226260350376126126200200200200440440140140
D148 226250350360140150200200200200440440140140
D158 260260340360126140200226200200440440140140
D159 260260376376140140210226200200440440140140
D160 250260350376140140200226200200440440140140
D162 250250350350140140200200200200440440140140
D168 226260350350140140210226200200440440140140
D169 226226360360140140200226200200440440140140
D172 226250340340126140210226200200440440160160
D175 250250340340126140226226200200440440140140
D188 210260350350150150200226200200440440140140
D189 210260350360150150226226200200440440140140
D190 210260350350140140226226200200440440140140
D197 226260350350140140210226200200440440140140
DG 260260350350126150210226200200440440140140
DS 226260350350126140200226200200440440140140"""
FP_NAMES = {"DG": "Durian Gergasi", "DS": "Durian Siam"}
# Clonal-status check across nurseries (Table 6): loci that differed between samples
CLONAL = {
    "D2": ["DZ02"], "D7": ["DZ01", "DZ03"], "D8": [], "D24": [], "D99": ["DZ01", "DZ02", "DZ04"],
    "D159": ["DZ01", "DZ03", "DZ04", "DZ08"], "D168": [], "D188": ["DZ01", "DZ02", "DZ03", "DZ04", "DZ08"],
    "D197": ["DZ04"],
}

fingerprints = []
for line in PROFILES.splitlines():
    t, s = line.split()
    alleles = [[int(s[i:i + 3]), int(s[i + 3:i + 6])] for i in range(0, 42, 6)]
    fingerprints.append({
        "id": t, "name": FP_NAMES.get(t) or REGISTRY.get(t, (t,))[0], "alleles": alleles,
        "clonalCheck": CLONAL.get(t),
    })
for f in fingerprints:
    twins = [g["id"] for g in fingerprints if g is not f and g["alleles"] == f["alleles"]]
    f["sharedWith"] = twins

# --- NCBI ---------------------------------------------------------------------
A, B, S, R = load("assembly"), load("bioproject"), load("biosample"), load("sra")

samples = {}
for v in S.values():
    try:
        x = ET.fromstring(v["sampledata"])
    except ET.ParseError:
        continue
    attrs = {}
    for a in x.iter("Attribute"):
        attrs[a.get("harmonized_name") or a.get("attribute_name")] = (a.text or "").strip()
    raw = attrs.get("cultivar")
    if raw is None or key(raw) in NONE_VALUES:
        iso = attrs.get("isolate", "")
        if iso.lower().startswith("fruit of"):
            raw = iso
    cid, cname = classify(raw, v["organism"])
    owner = x.find(".//Owner/Name")
    samples[v["accession"]] = {
        "acc": v["accession"], "clone": cid, "raw": raw or "", "title": v["title"],
        "tissue": attrs.get("tissue", ""), "geo": attrs.get("geo_loc_name", ""),
        "owner": owner.text if owner is not None and owner.text else v.get("organization", ""),
        "date": v["date"][:10], "projects": [], "runs": [], "bases": 0,
        "strategy": [], "platform": [], "organism": v["organism"],
        "src": "NCBI", "ngdc": attrs.get("ngdc_sample_id", ""), "exps": [],
        "_clone_name": cname,
    }

orphan_runs = 0
for v in R.values():
    ex = v.get("expxml", "")

    def g(p):
        m = re.search(p, ex)
        return html.unescape(m.group(1)) if m else None
    bs = g(r"<Biosample>([^<]+)")
    s = samples.get(bs)
    if not s:
        orphan_runs += 1
        continue
    s["runs"] += re.findall(r'acc="([SED]RR\d+)"', v.get("runs", ""))
    s["bases"] += int(g(r'total_bases="(\d+)"') or 0)
    for fld, val in (("strategy", g(r"<LIBRARY_STRATEGY>([^<]+)")), ("platform", g(r'instrument_model="([^"]*)"')),
                     ("projects", g(r"<Bioproject>([^<]+)"))):
        if val and val not in s[fld]:
            s[fld].append(val)

assemblies = []
for v in A.values():
    inf = {i["sub_type"]: i["sub_value"] for i in v.get("biosource", {}).get("infraspecieslist", [])}
    cult = inf.get("cultivar")
    cid, cname = classify(cult, v["speciesname"])
    tl = re.search(r'category="total_length" sequence_tag="all">(\d+)', v["meta"])
    ft = v.get("ftppath_refseq") or v.get("ftppath_genbank") or ""
    assemblies.append({
        "acc": v["assemblyaccession"], "name": v["assemblyname"], "organism": v["speciesname"],
        "cultivar": cult or inf.get("ecotype", ""), "clone": cid, "level": v["assemblystatus"],
        "submitter": v["submitterorganization"], "date": v["submissiondate"][:10],
        "contigN50": v.get("contign50"), "scaffoldN50": v.get("scaffoldn50"),
        "length": int(tl.group(1)) if tl else None, "biosample": v.get("biosampleaccn"),
        "ftp": ft.replace("ftp://", "https://"), "refseq": v["assemblyaccession"].startswith("GCF_"),
        "_clone_name": cname,
    })

projects = []
for v in B.values():
    m = re.search(r"\((PRJCA\d+)\)", v["project_title"])
    projects.append({"acc": v["project_acc"], "title": v["project_title"], "src": "NCBI",
                     "mirrorOf": m.group(1) if m else "",
                     "org": v.get("organism_name", ""), "date": (v.get("registration_date") or "")[:10],
                     "desc": (v.get("project_description") or "")[:600]})

# --- NGDC / CNCB (China) ---------------------------------------------------------
NGDC_PATH = os.path.join(RAW, "ngdc.json")
ngdc_new = 0
if os.path.exists(NGDC_PATH):
    N = load("ngdc")
    linked = {s["ngdc"]: s for s in samples.values() if s["ngdc"]}
    mirrors = {p["mirrorOf"]: p["acc"] for p in projects if p["mirrorOf"]}
    exps_by_sample = collections.defaultdict(list)
    for e in N["experiments"].values():
        a = e["attrs"]
        exps_by_sample[a["BioSample"]].append([e["id"], e["cra"], a.get("StrategyName", ""), a.get("PlatformName", "")])
    for acc, r in N["samples"].items():
        a = r["attrs"]
        exps = sorted(exps_by_sample.get(acc, []))
        if acc in linked:  # NCBI already mirrors this sample: just cross-link
            linked[acc]["exps"] = exps
            continue
        desc = r.get("description") or ""
        name = a.get("SampleName") or r["title"]
        m = re.search(r"cv\.\s*([^)]+)|cultivar\s+(\S+)$", name + " " + desc)
        raw = (m.group(1) or m.group(2)).strip() if m else r["title"]
        geo = re.search(r"Collected from ([A-Za-z ]+)", desc)
        tissue = re.match(r"(.+?) collected from", desc)
        cid, cname = classify(raw, "Durio zibethinus")
        samples[acc] = {
            "acc": acc, "clone": cid, "raw": raw, "title": r["title"],
            "tissue": tissue.group(1) if tissue else "", "geo": geo.group(1).strip() if geo else "",
            "note": desc if not tissue else "", "owner": a.get("Organization", ""),
            "date": a.get("Release date", ""), "projects": [a["BioProject"]], "runs": [], "bases": 0,
            "strategy": sorted({x[2] for x in exps if x[2]}), "platform": sorted({x[3] for x in exps if x[3]}),
            "organism": "Durio zibethinus", "src": "NGDC", "ngdc": acc, "exps": exps, "_clone_name": cname,
        }
        ngdc_new += 1
    for g in N["gwh"]:
        a = g["attrs"]
        cult = a.get("biosample_cultivar_breed")
        cid, cname = classify(cult, "Durio zibethinus")
        dl = re.search(r"href='([^']+genome\.fasta\.gz)'", a.get("download", ""))
        bs = re.search(r">(SAMC\d+)<", a.get("biosample", ""))
        bp = re.search(r">(PRJCA\d+)<", a.get("bioproject", ""))
        assemblies.append({
            "acc": g["id"], "name": g["title"], "organism": "Durio zibethinus", "cultivar": cult or "",
            "clone": cid, "level": "Chromosome" if "chromosome" in a.get("assembly_level", "").lower() else "Scaffold",
            "submitter": a.get("submitter_organization", "").split(", ", 1)[-1] if "Pomology" in a.get("submitter_organization", "") else a.get("submitter_organization", ""),
            "date": a.get("release_date", "").replace("-", "/"), "contigN50": None, "scaffoldN50": None,
            "length": a.get("genome_size"), "biosample": bs.group(1) if bs else "", "project": bp.group(1) if bp else "",
            "ftp": dl.group(1) if dl else "", "refseq": False, "src": "NGDC",
            "url": re.search(r"href='([^']+)'", a.get("accession", "")).group(1),
            "tech": re.sub(r"<br>", "; ", a.get("technology_and_coverage", "")), "annotated": a.get("has_annotation") == "Yes",
            # NGDC's search says JBrowse is available for these assemblies, but its JBrowse pages answer
            # 404 Not Found (checked 2026-12-20), so no viewer link: the assembly page link is shown instead.
            "viewer": "",
            "_clone_name": cname,
        })
    for acc, r in N["projects"].items():
        projects.append({"acc": acc, "title": r["title"].strip(), "src": "NGDC", "mirrorOf": "",
                         "mirror": mirrors.get(acc, ""), "org": r["attrs"].get("Organization", ""),
                         "date": "", "desc": (r.get("description") or "")[:600],
                         "cras": sorted(c for c, x in N["gsa"].items() if x["attrs"].get("BioProject") == acc)})
for a in assemblies:
    a.setdefault("src", "NCBI")
    if a["src"] == "NCBI":
        # NCBI's Genome Data Viewer covers RefSeq-annotated genomes; others open the assembly page
        a["viewer"] = f"https://www.ncbi.nlm.nih.gov/gdv/browser/genome/?id={a['acc']}" if a["refseq"] else ""

# Genomes hosted by UCSC GenArk can be read straight from the app with igv.js (CORS-enabled files)
UCSC_HUBS = {
    "GCF_002303985.1": {"dir": "GCF/002/303/985/GCF_002303985.1", "name": "GCF_002303985.1_Duzib1.0",
                        "gc": "gc5Base", "rep": "windowMasker", "repLabel": "Repeats (WindowMasker)",
                        "start": "NW_019167860.1:21222000-21240000"},
    "GCF_047325235.1": {"dir": "GCF/047/325/235/GCF_047325235.1", "name": "GCF_047325235.1_ASM4732523v1",
                        "gc": "gcOnFly", "rep": "rmsk", "repLabel": "Repeats (RepeatMasker)",
                        "start": "NC_143172.1:8060000-8085000"},
}
# Genomes with no UCSC hub, served from this repo (built by tools/build_monthong.py)
LOCAL_GENOMES = {
    "GCA_027921585.1": {"dir": "genomes/GCA_027921585.1", "minLen": 100000, "seqCount": 56,
                        "seqLen": 601791512, "start": "JACKZG010000001.1:1000000-1040000"},
}
for a in assemblies:
    if a["acc"] in UCSC_HUBS:
        a["ucsc"] = UCSC_HUBS[a["acc"]]
    if a["acc"] in LOCAL_GENOMES:
        a["local"] = LOCAL_GENOMES[a["acc"]]

SEQ_PATH = os.path.join(RAW, "sequences.json")
if os.path.exists(SEQ_PATH):
    SEQ = load("sequences")
    for a in assemblies:
        q = SEQ.get(a["acc"])
        if q:
            a["seqs"] = {"total": q["total"], "nuclearLength": q["nuclearLength"],
                         "top": [[t["name"], t["gb"], t["len"], t["gc"], t["acc"]] for t in q["top"]],
                         "chromosomes": sum(t["chrom"] for t in q["top"]),
                         "organelles": [[o["type"], o["gb"], o["len"]] for o in q["organelles"]]}

# --- Clone groups ---------------------------------------------------------------
clones = {}


def kind_of(cid, name):
    if cid.startswith("sp:"):
        return "species"
    if cid == "unspecified":
        return "unspecified"
    if re.fullmatch(r"D\d+", cid) or cid.startswith("th:") or cid == "x:ri6":
        return "registered"
    # Germplasm codes look like "LNY12", "SYZ01MSW", "WX006-1"; cultivar names have words
    return "cultivar" if re.search(r"[a-z]{2}", name) else "accession"


def clone(cid, name):
    if cid not in clones:
        reg = REGISTRY.get(cid)
        clones[cid] = {"id": cid, "name": name, "dnum": cid if re.fullmatch(r"D\d+", cid) else None,
                       "aliases": reg[1] if reg else [], "origin": reg[2] if reg else "",
                       "kind": kind_of(cid, name),
                       "samples": [], "raw": set(), "countries": set(), "assemblies": [], "runs": 0,
                       "bases": 0, "strategies": set(), "fingerprint": None}
    return clones[cid]


for s in sorted(samples.values(), key=lambda s: s["src"] != "NCBI"):
    c = clone(s["clone"], s.pop("_clone_name"))
    c["samples"].append(s["acc"])
    if s["raw"]:
        c["raw"].add(s["raw"])
    if s["geo"] and not s["geo"].lower().startswith(("missing", "not ")):
        c["countries"].add(s["geo"].split(":")[0].strip())
    c.setdefault("sources", set()).add(s["src"])
    c["runs"] += len(s["runs"]) or len(s["exps"])
    c["bases"] += s["bases"]
    c["strategies"].update(s["strategy"])
for a in assemblies:
    c = clone(a["clone"], a.pop("_clone_name"))
    c["assemblies"].append(a["acc"])
    c.setdefault("sources", set()).add(a["src"])
    c["strategies"].add("Genome assembly")
for f in fingerprints:
    c = clone(f["id"], f["name"])
    c["fingerprint"] = f["id"]
    if f["id"] in ("DG", "DS"):
        c["kind"] = "cultivar"
    c["strategies"].add("SSR fingerprint")

ORIGIN = {"x:ri6": "Vietnam", "th:puangmanee": "Thailand", "th:kradoomthong": "Thailand",
          "th:longlublae": "Thailand", "th:salika": "Thailand"}
for c in clones.values():
    c["origin"] = c["origin"] or ORIGIN.get(c["id"], "")
    c["raw"] = sorted(c["raw"])
    c["countries"] = sorted(c["countries"])
    c["strategies"] = sorted(c["strategies"])
    c["sources"] = sorted(c.get("sources", set()))

data = {
    "generated": datetime.date.today().isoformat(),
    "orphanRuns": orphan_runs,
    "clones": sorted(clones.values(), key=lambda c: (-len(c["samples"]) - 5 * len(c["assemblies"]), c["name"])),
    "samples": sorted(samples.values(), key=lambda s: s["acc"]),
    "assemblies": sorted(assemblies, key=lambda a: a["date"], reverse=True),
    "projects": sorted(projects, key=lambda p: p["acc"]),
    "ssr": {"loci": LOCI, "primers": PRIMERS, "profiles": fingerprints},
}
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
with open(OUT, "w") as f:
    f.write("// Generated by tools/build_data.py - do not edit by hand.\n")
    f.write("window.DURIAN_DATA = ")
    json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
    f.write(";\n")
kinds = collections.Counter(c["kind"] for c in clones.values())
print(f"{len(clones)} clone groups {dict(kinds)}, {len(samples)} samples, {len(assemblies)} assemblies, "
      f"{len(projects)} projects, {sum(len(s['runs']) for s in samples.values())} runs, orphan runs {orphan_runs}, "
      f"NGDC-only samples {ngdc_new}, NGDC experiments {sum(len(s['exps']) for s in samples.values())}")
