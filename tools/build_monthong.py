"""Build the Monthong (D159, GCA_027921585.1) files for the in-app genome browser.

UCSC hosts no browser files for this assembly, and NCBI's FASTA is plain gzip,
which a browser cannot read in pieces. This writes, from NCBI's FASTA:

  genome.2bit.0, .1, ...  the DNA as one 2bit file, split into chunks under
                          50 MB (GitHub's per-file limit is 100 MB); app/sw.js
                          joins them again for igv.js
  genome.json             chunk size, count and total size, for sw.js
  chrom.sizes             sequence names and lengths
  gc.bw                   GC percent in 1 kb windows
  repeats.bb              soft-masked (lowercase) stretches of the NCBI FASTA

Only scaffolds of at least 100 kb are kept (56 scaffolds, 602 of 767 Mb);
the other 92,381 pieces are small fragments.

Usage:
  curl -o mt.fna.gz https://ftp.ncbi.nlm.nih.gov/genomes/all/GCA/027/921/585/GCA_027921585.1_ASM2792158v1/GCA_027921585.1_ASM2792158v1_genomic.fna.gz
  python3 tools/build_monthong.py mt.fna.gz app/genomes/GCA_027921585.1
Needs numpy and pybigtools.
"""
import gzip
import json
import os
import re
import struct
import sys

import numpy as np
import pybigtools

MIN_LEN = 100_000
CHUNK = 45 * 1024 * 1024
GC_WIN = 1000

# 2bit codes: T=0 C=1 A=2 G=3 (N stored as T, listed in N blocks)
CODE = bytes.maketrans(b"TCAGtcagNnRYKMSWBDHVrykmswbdhv", b"\0\1\2\3\0\1\2\3" + b"\0" * 22)


def read_fasta(path):
    name, parts = None, []
    with gzip.open(path, "rb") as f:
        for line in f:
            if line.startswith(b">"):
                if name:
                    yield name, b"".join(parts)
                name, parts = line[1:].split()[0].decode(), []
            else:
                parts.append(line.rstrip())
    if name:
        yield name, b"".join(parts)


def pack(seq):
    v = np.frombuffer(seq.translate(CODE), dtype=np.uint8)
    pad = (-len(v)) % 4
    if pad:
        v = np.concatenate([v, np.zeros(pad, np.uint8)])
    v = v.reshape(-1, 4)
    return ((v[:, 0] << 6) | (v[:, 1] << 4) | (v[:, 2] << 2) | v[:, 3]).astype(np.uint8).tobytes()


def gc_windows(seq):
    u = np.frombuffer(seq.upper(), dtype=np.uint8)
    gc = (u == ord("G")) | (u == ord("C"))
    acgt = gc | (u == ord("A")) | (u == ord("T"))
    n = len(u)
    starts = np.arange(0, n, GC_WIN)
    g = np.add.reduceat(gc.astype(np.int32), starts)
    a = np.add.reduceat(acgt.astype(np.int32), starts)
    for s, gg, aa in zip(starts, g, a):
        if aa >= GC_WIN // 2:
            yield int(s), int(min(s + GC_WIN, n)), round(100.0 * gg / aa, 1)


def main(fna, out):
    os.makedirs(out, exist_ok=True)
    records, gc_rows, rep_rows = [], [], []
    for name, seq in read_fasta(fna):
        if len(seq) < MIN_LEN:
            continue
        nb = [(m.start(), m.end() - m.start()) for m in re.finditer(rb"[Nn]+", seq)]
        records.append((name, len(seq), nb, pack(seq)))
        gc_rows += [(name, s, e, v) for s, e, v in gc_windows(seq)]
        rep_rows += [(name, m.start(), m.end()) for m in re.finditer(rb"[acgt]+", seq)]
        print(name, len(seq), file=sys.stderr)
    records.sort(key=lambda r: -r[1])
    order = {r[0]: i for i, r in enumerate(records)}

    # 2bit: header, index, then records
    head = struct.pack("<IIII", 0x1A412743, 0, len(records), 0)
    index_len = sum(1 + len(r[0]) + 4 for r in records)
    offset = len(head) + index_len
    index, bodies = b"", []
    for name, size, nb, dna in records:
        index += struct.pack("<B", len(name)) + name.encode() + struct.pack("<I", offset)
        body = struct.pack("<II", size, len(nb))
        body += b"".join(struct.pack("<I", s) for s, _ in nb) + b"".join(struct.pack("<I", l) for _, l in nb)
        body += struct.pack("<II", 0, 0) + dna
        bodies.append(body)
        offset += len(body)
    blob = head + index + b"".join(bodies)
    for f in os.listdir(out):
        if f.startswith("genome.2bit."):
            os.remove(os.path.join(out, f))
    n = 0
    for i in range(0, len(blob), CHUNK):
        with open(os.path.join(out, f"genome.2bit.{n}"), "wb") as f:
            f.write(blob[i:i + CHUNK])
        n += 1
    with open(os.path.join(out, "genome.json"), "w") as f:
        json.dump({"size": len(blob), "chunk": CHUNK, "count": n}, f)
    with open(os.path.join(out, "chrom.sizes"), "w") as f:
        f.writelines(f"{r[0]}\t{r[1]}\n" for r in records)

    chroms = {r[0]: r[1] for r in records}
    key = lambda row: (order[row[0]], row[1])
    gc_rows.sort(key=key)
    rep_rows.sort(key=key)
    sorted_chroms = dict(sorted(chroms.items(), key=lambda kv: order[kv[0]]))
    bw = pybigtools.open(os.path.join(out, "gc.bw"), "w")
    bw.write(sorted_chroms, iter(gc_rows))
    bb = pybigtools.open(os.path.join(out, "repeats.bb"), "w")
    bb.write(sorted_chroms, ((c, s, e, "") for c, s, e in rep_rows))
    print(f"{len(records)} sequences, {sum(chroms.values())} bp, 2bit {len(blob)} bytes in {n} chunks, "
          f"{len(gc_rows)} GC windows, {len(rep_rows)} repeat stretches", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
