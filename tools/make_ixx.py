"""Write a finer-grained trix .ixx for UCSC GenArk gene-name indexes.

UCSC's .ixx files for the durian hubs have very few entries (Musang King: 3),
but igv.js reads only 64 KB of the .ix after the matching entry, so most gene
IDs were never found. This writes one entry every 32 KB so every lookup lands.

Usage: python3 tools/make_ixx.py app/ixx
"""
import os
import sys
import urllib.request

BASE = "https://hgdownload.soe.ucsc.edu/hubs/"
IX = {
    "GCF_002303985.1": "GCF/002/303/985/GCF_002303985.1/ixIxx/GCF_002303985.1_Duzib1.0.ncbiRefSeq.ix",
    "GCF_047325235.1": "GCF/047/325/235/GCF_047325235.1/ixIxx/GCF_047325235.1_ASM4732523v1.ncbiRefSeq.ix",
}
STEP = 32768


def main(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for acc, path in IX.items():
        req = urllib.request.Request(BASE + path, headers={"User-Agent": "durian-dna-fetch/1.0"})
        data = urllib.request.urlopen(req, timeout=120).read()
        lines, pos, next_at = [], 0, 0
        for line in data.split(b"\n"):
            if line and pos >= next_at:
                word = line.split(b" ", 1)[0].decode()
                lines.append(f"{word}{pos:010X}")
                next_at = pos + STEP
            pos += len(line) + 1
        with open(os.path.join(out_dir, acc + ".ixx"), "w") as f:
            f.write("\n".join(lines) + "\n")
        print(acc, len(data), "bytes,", len(lines), "entries")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "app/ixx")
