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

Clone names are free text in NCBI ("Musang King", "Musang king(D197)", "Fruit of Musang King"…). `tools/build_data.py` groups them under Malaysian Department of Agriculture D-numbers and merges Thai spellings. The app's **Sources** tab explains the rules and caveats.

### App features
- **Clones**: search by name, D-number, alias, sample or run accession, and filter by kind or by the data available.
- **Clone page**: genome assemblies with download links, the SSR fingerprint, and every sample with its run links (ENA), plus a button that copies all run accessions for `prefetch` / `fasterq-dump`.
- **Fingerprint matcher**: enter allele sizes at the 7 DZ loci and see which clones are closest.
- **Chromosomes**: genomes drawn to scale. Kan Yao's 28 chromosomes, and the largest scaffold pieces of Musang King, Monthong and the other assemblies (labelled as pieces, not chromosomes). Each bar opens its sequence at NCBI.
- **Browse DNA**: a genome browser built into the app (igv.js) for Kan Yao, Musang King and Monthong. Kan Yao and Musang King are read straight from UCSC GenArk's files. Monthong has no UCSC files, so `tools/build_monthong.py` converts NCBI's FASTA into a 2bit file (its 56 scaffolds of 100 kb or more, 602 of 767 Mb), split into chunks under GitHub's file-size limit, with GC and repeat tracks; `app/sw.js`, a service worker, joins the chunks for the browser. Monthong has no gene annotation. Pick a chromosome or piece, search a gene (GLT1, LOC111300001) or a position, and zoom down to the DNA letters. Tracks: NCBI RefSeq genes, GC content, repeats. There is no gene-count limit: a whole chromosome shows all its genes. Chromosome bars and "Browse DNA here" buttons open it.
- **Installable app**: on Android (Chrome) an "Install as an app" button adds it to the home screen; on iPhone the button explains Share > Add to Home Screen. It opens full screen with its own durian icon, and starts without a connection. Icons are drawn by `tools/make_icons.js`; the manifest is `app/manifest.webmanifest`.
- **Phone caching**: `app/sw.js` saves the app, igv.js and every piece of genome data viewed on the device (up to 60 MB, kept 30 days), so repeat visits open in a second or two and work offline for anything seen before. App files are fetched fresh (past the browser's 10-minute cache) when the network answers within 3 s, and whenever the installed app comes back to the front it checks for a newer version and shows a bar with a **Refresh** button. Nothing needs bumping on a deploy: just push. A "Clear saved DNA" button sits under the browser.
- **Genome browser buttons** on every assembly: NCBI Genome Data Viewer for RefSeq genomes, NGDC's genome browser for Genome Warehouse ones.
- **Genomes** and **Projects** overviews.
- **Share** button in the header: opens a share box with a QR code of the app's address (drawn into the page by `tools/make_qr.py`, so it works offline), Share on WhatsApp with a link preview picture (`og.png`), Copy link, and More apps: Woo Brothers.
- Every choice is a row of buttons rather than a dropdown menu (sort order, clone profiles and allele sizes in the matcher, genome and chromosome in Browse DNA).

## Languages

The app is in English, Chinese (Simplified) and Malay. On the first visit it asks which one to use and remembers the choice on that device; the language button in the header shows the current language (中文 / EN / BM) and a tap moves to the next. The **Aa** button beside it switches between three text sizes, also remembered. All the text lives in `app/i18n.js`, one line per phrase with the three languages side by side (`key: [English, 中文, Malay]`). Clone names, paper titles and the values submitters typed into NCBI and NGDC records are shown as recorded.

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

```bash
python3 tools/make_ixx.py app/ixx
```

For Monthong, download NCBI's FASTA and rebuild its browser files:

```bash
curl -o /tmp/mt.fna.gz https://ftp.ncbi.nlm.nih.gov/genomes/all/GCA/027/921/585/GCA_027921585.1_ASM2792158v1/GCA_027921585.1_ASM2792158v1_genomic.fna.gz
```

```bash
python3 tools/build_monthong.py /tmp/mt.fna.gz app/genomes/GCA_027921585.1
```

`make_ixx.py` writes a finer gene-name index for the two UCSC gene lists; UCSC's own index is too coarse for most gene IDs to be found.
