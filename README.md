# DurianDNA

A browser for every durian clone that has public DNA data on the web.

**Live app: https://stanleywoosweeleong.github.io/DurianDNA/**

Or open `app/index.html` in any browser. It needs no server or build step, and it works offline once the Google Fonts are cached.

## What's inside

| Source | What it gives | Count |
|---|---|---|
| NCBI Assembly | Genome assemblies (Musang King, Kan Yao ×2, Monthong, Puang Manee, Kradoom Thong, Ri6, *D. singaporensis*) | 8 |
| NCBI BioSample + SRA | Samples with cultivar names, linked to their raw sequencing runs (WGS, RNA-Seq, RAD-Seq…) | 356 samples, 524 runs, about 4.9 Tb |
| NCBI BioProject | Projects that deposited durian DNA | 39 |
| NGDC / CNCB (China) Genome Warehouse | Kan Yao assemblies held only in China's archive (2 haplotypes + 1 genome) | 3 |
| NGDC / CNCB BioSample + GSA | Germplasm resequencing PRJCA027184 (98 trees, with origin country), Kan Yao tissues PRJCA026560, plus cross-links for the 115 samples NCBI mirrors from NGDC | 110 new samples, 242 experiments |
| Siew et al. 2018, *PeerJ* 6:e4266 | SSR DNA fingerprints (7 loci) of 27 Malaysian clones (D2 … D197), plus primers | 27 |

NGDC's own projects PRJCA041512 and PRJCA023599 are mirrored into NCBI (PRJDB37101, PRJDB30549), so their samples are listed once and linked to both archives.

Clone names are free text in NCBI ("Musang King", "Musang king(D197)", "Fruit of Musang King"…). `tools/build_data.py` groups them under Malaysian Department of Agriculture D-numbers and merges Thai spellings. The app's **Sources and method** tab explains the rules and caveats.

### App features
- **Clones**: search by name, D-number, alias, sample or run accession, and filter by kind or by the data available.
- **Clone page**: genome assemblies with download links, the SSR fingerprint, and every sample with its run links (ENA), plus a button that copies all run accessions for `prefetch` / `fasterq-dump`.
- **Fingerprint matcher**: enter allele sizes at the 7 DZ loci and see which clones are closest.
- **Chromosomes**: genomes drawn to scale. Kan Yao's 28 chromosomes, and the largest scaffold pieces of Musang King, Monthong and the other assemblies (labelled as pieces, not chromosomes). Each bar opens its sequence at NCBI.
- **Genome browser buttons** on every assembly: NCBI Genome Data Viewer for RefSeq genomes, NGDC's genome browser for Genome Warehouse ones.
- **Genomes** and **Projects** overviews.

## Refreshing the data

```bash
python3 tools/fetch_ncbi.py /tmp/durian_raw
```

```bash
python3 tools/fetch_ngdc.py /tmp/durian_raw
```

```bash
python3 tools/fetch_chromosomes.py /tmp/durian_raw
```

```bash
python3 tools/build_data.py /tmp/durian_raw app/data.js
```
