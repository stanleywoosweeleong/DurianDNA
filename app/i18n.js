/* Interface text in English, Simplified Chinese and Malay.
   Each entry is [English, 中文, Malay]. {name} is filled in by the app;
   in English, "one||many" picks a plural form by {n}. Keys ending in .h hold HTML.
   The chosen language is saved on the device until it is changed. */
window.DURIAN_I18N = (() => {
const S = {
  'title': ['Durian clone DNA', '榴莲品系 DNA', 'DNA Klon Durian'],
  'lang.btn': ['Language: English. Tap to change.', '语言：中文。点按切换。', 'Bahasa: Malay. Ketik untuk menukar.'],
  'fs.label': ['Text size', '字体大小', 'Saiz teks'],

  /* share box */
  'back.btn': ['Back to previous', '返回上一页', 'Kembali ke sebelumnya'],
  'top.btn': ['Back to top', '回到顶部', 'Kembali ke atas'],
  'upd.msg': ['A new version is ready', '新版本已就绪', 'Versi baharu sudah sedia'],
  'upd.go': ['Refresh', '刷新', 'Muat semula'],
  'share.btn': ['Share this app', '分享这个软件', 'Kongsi aplikasi ini'],
  'share.close': ['Close', '关闭', 'Tutup'],
  'share.h': ['Share this app', '分享这个软件', 'Kongsi aplikasi ini'],
  'share.hint': ['Scan the code with a phone camera to open the app, or send the link on WhatsApp.', '用手机相机扫描二维码即可打开软件，或用 WhatsApp 发送链接。', 'Imbas kod dengan kamera telefon untuk membuka aplikasi, atau hantar pautan melalui WhatsApp.'],
  'share.wa': ['Share on WhatsApp', '分享到 WhatsApp', 'Kongsi di WhatsApp'],
  'share.copy': ['Copy link', '复制链接', 'Salin pautan'],
  'share.copied': ['Link copied.', '链接已复制。', 'Pautan telah disalin.'],
  'share.copyFail': ['Could not copy. Press and hold the link above to copy it.', '无法复制。请长按上面的链接来复制。', 'Tidak dapat menyalin. Tekan lama pautan di atas untuk menyalinnya.'],
  'share.more': ['More apps:', '更多软件：', 'Aplikasi lain:'],
  'share.msg': ['Durian clone DNA: every durian clone with public DNA data (Musang King, Monthong, D24 and more), with a fingerprint matcher and a genome browser. Free.',
    '榴莲品系 DNA：所有公开 DNA 数据的榴莲品系（猫山王、金枕头、D24 苏丹王等），附指纹比对和基因组浏览器。免费使用。',
    'DNA Klon Durian: setiap klon durian yang mempunyai data DNA terbuka (Musang King, Monthong, D24 dan banyak lagi), dengan padanan cap jari dan pelayar genom. Percuma.'],

  /* header */
  /* .nw groups never split across lines, so a word such as 榴莲 is not broken in two */
  'hero.h1.h': ['Every durian clone with public DNA', '<span class="nw">所有公开 DNA</span> <span class="nw">的榴莲品系</span>', 'Setiap klon durian dengan DNA terbuka'],
  'hero.lede': ['Genomes, sequencing data and SSR fingerprints from NCBI, China\'s NGDC and published studies, grouped by clone.',
    '来自 NCBI、中国 NGDC 和已发表研究的基因组、测序数据与 SSR 指纹，按品系整理。',
    'Genom, data penjujukan dan cap jari SSR daripada NCBI, NGDC China dan kajian terbitan, mengikut klon.'],
  'hero.art': ['Drawing of an opened durian showing its yellow flesh', '剖开的榴莲插图，露出金黄果肉', 'Lukisan durian terbuka yang menunjukkan isinya yang kuning'],
  'fig.named': ['named clones and cultivars', '个品系和品种', 'klon dan kultivar bernama'],
  'fig.asm': ['genome assemblies', '个基因组组装', 'himpunan genom'],
  'fig.fp': ['SSR fingerprints', '个 SSR 指纹', 'cap jari SSR'],
  'fig.samples': ['DNA samples', '个 DNA 样本', 'sampel DNA'],
  'fig.runs': ['sequencing runs', '次测序运行', 'larian penjujukan'],
  'fig.bases': ['raw sequence in NCBI', 'NCBI 原始序列', 'jujukan mentah NCBI'],
  'install.btn': ['Install as an app', '安装此软件', 'Pasang sebagai aplikasi'],
  'install.hint.h': ['On iPhone or iPad: tap the Share button <span aria-hidden="true">(the square with an arrow)</span>, then <b>Add to Home Screen</b>.',
    '在 iPhone 或 iPad 上：点按“共享”按钮<span aria-hidden="true">（带向上箭头的方框）</span>，然后选择<b>“添加到主屏幕”</b>。',
    'Pada iPhone atau iPad: ketik butang Kongsi <span aria-hidden="true">(segi empat dengan anak panah)</span>, kemudian <b>Tambah ke Skrin Utama</b>.'],
  'install.done': ['I\'ve installed it', '我已安装', 'Saya sudah memasangnya'],

  /* tabs */
  'nav': ['Sections', '栏目', 'Bahagian'],
  'tab.clones': ['Clones', '品系', 'Klon'],
  'tab.match': ['Fingerprints', '指纹比对', 'Cap jari'],
  'tab.genomes': ['Genomes', '基因组', 'Genom'],
  'tab.chromosomes': ['Chromosomes', '染色体', 'Kromosom'],
  'tab.browser': ['Browse DNA', '浏览 DNA', 'Layari DNA'],
  'tab.projects': ['Projects', '项目', 'Projek'],
  'tab.sources': ['Sources', '数据来源', 'Sumber'],

  /* clone list */
  'clones.search': ['Search clones', '搜索品系', 'Cari klon'],
  'clones.ph': ['Search name, D-number, alias, sample, run or NGDC accession', '搜索名称、D 编号、别名、样本、测序运行或 NGDC 登录号', 'Cari nama, nombor D, nama lain, sampel, larian atau nombor aksesi NGDC'],
  'clones.sort': ['Sort', '排序', 'Susun'],
  'sort.data': ['Most data', '数据最多', 'Data terbanyak'],
  'sort.name': ['A–Z', 'A–Z', 'A–Z'],
  'sort.dnum': ['D-number', 'D 编号', 'Nombor D'],
  'filter.kind': ['Filter by kind', '按类别筛选', 'Tapis mengikut jenis'],
  'filter.avail': ['Filter by data available', '按现有数据筛选', 'Tapis mengikut data yang ada'],
  'kind.all': ['All', '全部', 'Semua'],
  'kind.registered': ['Registered clones', '注册品系', 'Klon berdaftar'],
  'kind.cultivar': ['Other named cultivars', '其他命名品种', 'Kultivar bernama lain'],
  'kind.accession': ['Germplasm codes', '种质编号', 'Kod germplasma'],
  'kind.species': ['Wild Durio species', '野生榴莲属物种', 'Spesies Durio liar'],
  'kind.unspecified': ['Clone not stated', '未注明品系', 'Klon tidak dinyatakan'],
  'one.registered': ['Registered clone', '注册品系', 'Klon berdaftar'],
  'one.cultivar': ['Named cultivar', '命名品种', 'Kultivar bernama'],
  'one.accession': ['Germplasm accession', '种质资源', 'Aksesi germplasma'],
  'one.species': ['Wild species', '野生种', 'Spesies liar'],
  'one.unspecified': ['Clone not stated', '未注明品系', 'Klon tidak dinyatakan'],
  'avail.genome': ['Has a genome', '有基因组', 'Ada genom'],
  'avail.fp': ['Has SSR fingerprint', '有 SSR 指纹', 'Ada cap jari SSR'],
  'avail.WGS': ['Whole-genome reads', '全基因组测序读段', 'Bacaan seluruh genom'],
  'avail.RNA-Seq': ['RNA-Seq', 'RNA-Seq', 'RNA-Seq'],
  'avail.reads': ['Any reads', '任何测序读段', 'Sebarang bacaan'],
  'avail.ngdc': ['In NGDC (China)', '收录于 NGDC（中国）', 'Dalam NGDC (China)'],
  'card.genomes': ['{n} genomes', '{n} 个基因组', '{n} genom'],
  'card.genome': ['Genome', '基因组', 'Genom'],
  'tag.fp': ['SSR fingerprint', 'SSR 指纹', 'Cap jari SSR'],
  'n.samples': ['{n} sample||{n} samples', '{n} 个样本', '{n} sampel'],
  'n.runs': ['{n} run||{n} runs', '{n} 次测序运行', '{n} larian'],
  'card.fpOnly': ['Published fingerprint only', '仅有已发表的指纹', 'Cap jari terbitan sahaja'],
  'card.also': ['Also: {x}', '又名：{x}', 'Juga: {x}'],
  'card.meter': ['Raw sequence, log scale', '原始序列量（对数刻度）', 'Jujukan mentah, skala log'],
  'clones.count': ['{n} of {total} clone groups', '显示 {n} 个，共 {total} 个品系组', '{n} daripada {total} kumpulan klon'],
  'clones.none': ['No clone matches. Try a shorter search or clear a filter.', '没有匹配的品系。请缩短搜索词或清除筛选条件。', 'Tiada klon yang sepadan. Cuba carian yang lebih pendek atau kosongkan penapis.'],

  /* clone page */
  'more': ['+{n} more', '另 {n} 个', '+{n} lagi'],
  'd.back': ['← All clones', '← 全部品系', '← Semua klon'],
  'd.kind': ['Kind', '类别', 'Jenis'],
  'd.aka': ['Also called', '别名', 'Juga dikenali sebagai'],
  'd.origin': ['Origin', '原产地', 'Asal'],
  'd.raw': ['Names as submitted', '提交时的名称', 'Nama seperti dihantar'],
  'd.countries': ['Sampled in', '采样地', 'Disampel di'],
  'd.tissues': ['Tissues', '组织', 'Tisu'],
  'st.asm': ['genome assemblies', '基因组组装', 'himpunan genom'],
  'st.samples': ['samples', '样本', 'sampel'],
  'st.runs': ['sequencing runs', '测序运行', 'larian penjujukan'],
  'st.bases': ['raw sequence', '原始序列', 'jujukan mentah'],
  'd.unspec': ['These samples were deposited without a clone or cultivar name, so they cannot be attributed to a clone.', '这些样本提交时没有品系或品种名称，因此无法归属到任何品系。', 'Sampel ini didepositkan tanpa nama klon atau kultivar, jadi ia tidak boleh dikaitkan dengan mana-mana klon.'],
  'h.asm': ['Genome assemblies', '基因组组装', 'Himpunan genom'],
  'th.assembly': ['Assembly', '组装', 'Himpunan'],
  'th.level': ['Level', '级别', 'Peringkat'],
  'th.length': ['Length', '长度', 'Panjang'],
  'th.n50': ['Scaffold N50', 'Scaffold N50', 'N50 scaffold'],
  'th.submitter': ['Submitter', '提交者', 'Penghantar'],
  'th.released': ['Released', '发布日期', 'Dikeluarkan'],
  'th.download': ['Download', '下载', 'Muat turun'],
  'dl.genomeFasta': ['Genome FASTA', '基因组 FASTA', 'FASTA genom'],
  'dl.fastaAnn': ['FASTA and annotation', 'FASTA 和注释', 'FASTA dan anotasi'],
  'h.chroms': ['Chromosomes', '染色体', 'Kromosom'],
  'h.pieces': ['Largest genome pieces', '最大的基因组片段', 'Kepingan genom terbesar'],
  'd.chromNote': ['The {n} chromosomes of {acc}, to scale. Tap one to open its sequence.', '{acc} 的 {n} 条染色体，按比例绘制。点按任一条可打开其序列。', '{n} kromosom bagi {acc}, mengikut skala. Ketik satu untuk membuka jujukannya.'],
  'd.piecesNote': ['This genome is in {n} pieces, not whole chromosomes. These are its 28 largest, to the same scale as Kan Yao\'s chromosomes.', '该基因组由 {n} 个片段组成，并非完整染色体。这里显示最大的 28 个，与长柄（Kan Yao）的染色体同一比例。', 'Genom ini terdiri daripada {n} kepingan, bukan kromosom lengkap. Ini ialah 28 yang terbesar, pada skala yang sama dengan kromosom Kan Yao.'],
  'd.compareGenomes': ['Compare with other durian genomes', '与其他榴莲基因组比较', 'Bandingkan dengan genom durian lain'],
  'h.ssr': ['SSR DNA fingerprint', 'SSR DNA 指纹', 'Cap jari DNA SSR'],
  'd.ssrNote': ['Allele sizes (bp) at seven loci, from Siew et al. 2018.', '七个位点的等位基因大小（bp），来自 Siew 等 2018。', 'Saiz alel (bp) pada tujuh lokus, daripada Siew et al. 2018.'],
  'd.sameProfile.h': ['Same profile as {list}: these markers cannot tell them apart.', '与 {list} 图谱相同：这些标记无法区分它们。', 'Profil sama dengan {list}: penanda ini tidak dapat membezakannya.'],
  'd.clonalDiff': ['Trees sold as {name} at different nurseries differed at {loci}, so not every tree under this name is the same clone.', '不同苗圃以 {name} 名义出售的树在 {loci} 上有差异，因此并非所有以此名称出售的树都是同一品系。', 'Pokok yang dijual sebagai {name} di tapak semaian yang berlainan berbeza pada {loci}, jadi bukan setiap pokok di bawah nama ini ialah klon yang sama.'],
  'd.clonalSame': ['Trees sold as {name} at several nurseries had identical profiles.', '多个苗圃以 {name} 名义出售的树图谱完全相同。', 'Pokok yang dijual sebagai {name} di beberapa tapak semaian mempunyai profil yang sama.'],
  'd.compareFp': ['Compare this fingerprint against all clones', '将此指纹与所有品系比较', 'Bandingkan cap jari ini dengan semua klon'],
  'h.samples': ['Samples and sequencing runs', '样本与测序运行', 'Sampel dan larian penjujukan'],
  'd.forResearch': ['For researchers: download the raw sequencing reads', '给研究人员：下载原始测序数据', 'Untuk penyelidik: muat turun bacaan penjujukan mentah'],
  'd.resWhy': ['With these raw reads, researchers can compare clones on their own computers: check that a tree is true to its name, find DNA differences between clones that may be linked to traits, or design simpler DNA tests such as the SSR fingerprints in this app. This needs a computer with bioinformatics tools; none of it runs in the app.', '研究人员可用这些原始测序数据在自己的电脑上比较品系：核对一棵树是否名副其实，找出品系之间可能与性状有关的 DNA 差异，或设计更简便的 DNA 检测（例如本软件中的 SSR 指纹）。这需要装有生物信息学工具的电脑，本软件不会运行这些分析。', 'Dengan bacaan mentah ini, penyelidik boleh membandingkan klon di komputer sendiri: menyemak sama ada pokok benar-benar klon yang dinamakan, mencari perbezaan DNA antara klon yang mungkin berkaitan dengan sifat, atau mereka ujian DNA yang lebih mudah seperti cap jari SSR dalam aplikasi ini. Ini memerlukan komputer dengan alat bioinformatik; tiada analisis ini dijalankan dalam aplikasi.'],
  'd.copyRuns': ['Copy {n} NCBI/ENA run accession||Copy {n} NCBI/ENA run accessions', '复制 {n} 个 NCBI/ENA 测序运行登录号', 'Salin {n} nombor aksesi larian NCBI/ENA'],
  'd.copyRunsHint.h': ['For download with SRA Toolkit: <code>prefetch</code> then <code>fasterq-dump</code>.', '使用 SRA Toolkit 下载：先 <code>prefetch</code>，再 <code>fasterq-dump</code>。', 'Untuk muat turun dengan SRA Toolkit: <code>prefetch</code> kemudian <code>fasterq-dump</code>.'],
  'd.copyExps': ['Copy {n} NGDC experiment accession||Copy {n} NGDC experiment accessions', '复制 {n} 个 NGDC 实验登录号', 'Salin {n} nombor aksesi eksperimen NGDC'],
  'd.copyExpsHint': ['Download from NGDC\'s GSA (ngdc.cncb.ac.cn/gsa), which lists the reads under each experiment.', '请从 NGDC 的 GSA（ngdc.cncb.ac.cn/gsa）下载，每个实验下列有其测序读段。', 'Muat turun daripada GSA NGDC (ngdc.cncb.ac.cn/gsa), yang menyenaraikan bacaan di bawah setiap eksperimen.'],
  'd.copied': ['Copied. Paste into a text file, one accession per line.', '已复制。可粘贴到文本文件中，每行一个登录号。', 'Telah disalin. Tampal ke dalam fail teks, satu nombor aksesi setiap baris.'],
  'd.copyBelow': ['Copy from the box below.', '请从下方的框中复制。', 'Salin daripada kotak di bawah.'],
  'th.sample': ['Sample', '样本', 'Sampel'],
  'th.nameGiven': ['Name given', '提交名称', 'Nama diberi'],
  'th.tissue': ['Tissue', '组织', 'Tisu'],
  'th.location': ['Location', '地点', 'Lokasi'],
  'th.data': ['Data', '数据', 'Data'],
  'th.runs': ['Runs', '测序运行', 'Larian'],
  'th.sequence': ['Sequence', '序列量', 'Jujukan'],
  'd.alsoIn': ['also', '亦见', 'juga'],
  'd.notListed': ['not listed', '未列出', 'tidak disenaraikan'],
  'd.projects': ['Projects:', '项目：', 'Projek:'],

  /* fingerprint matcher */
  'match.h': ['Match an SSR fingerprint', 'SSR 指纹比对', 'Padankan cap jari SSR'],
  'match.note': ['Enter the two allele sizes (bp) your sample shows at each of the seven DZ loci used by Siew et al. (2018). Clones are ranked by how many alleles they share with yours. Leave a locus blank if you didn\'t score it. Five of the seven loci carry most of the signal: DZ05 and DZ07 are the same in every clone.',
    '输入您的样本在 Siew 等（2018）所用七个 DZ 位点上各自的两个等位基因大小（bp）。品系按与您的样本共有的等位基因数量排序。未检测的位点请留空。七个位点中有五个携带主要信息：DZ05 和 DZ07 在所有品系中都相同。',
    'Masukkan dua saiz alel (bp) yang ditunjukkan oleh sampel anda pada setiap tujuh lokus DZ yang digunakan oleh Siew et al. (2018). Klon disusun mengikut bilangan alel yang dikongsi dengan sampel anda. Biarkan lokus kosong jika anda tidak menilainya. Lima daripada tujuh lokus membawa kebanyakan maklumat: DZ05 dan DZ07 sama dalam setiap klon.'],
  'match.load': ['Load a clone\'s profile', '载入某品系的图谱', 'Muatkan profil klon'],
  'match.clear': ['Clear', '清除', 'Kosongkan'],
  'match.all': ['All 27 fingerprints', '全部 27 个指纹', 'Kesemua 27 cap jari'],
  'match.allNote': ['Allele sizes in base pairs. Cells that differ from the commonest genotype at that locus are highlighted. Rows with the same symbol cannot be told apart with these markers.',
    '等位基因大小，单位为碱基对。与该位点最常见基因型不同的单元格已突出显示。标有相同符号的行无法用这些标记区分。',
    'Saiz alel dalam pasangan bes. Sel yang berbeza daripada genotip paling biasa pada lokus itu diserlahkan. Baris dengan simbol yang sama tidak dapat dibezakan dengan penanda ini.'],
  'match.primers': ['Primers', '引物', 'Primer'],
  'match.allele': ['{l} allele {n}', '{l} 等位基因 {n}', '{l} alel {n}'],
  'match.a': ['Allele {n}', '等位基因 {n}', 'Alel {n}'],
  'match.none': ['Not scored', '未测', 'Tidak diskor'],
  'match.noneLoaded': ['none', '未选', 'tiada'],
  'choose': ['Choose…', '请选择…', 'Pilih…'],
  'match.pick': ['Pick allele sizes above, or load a clone, to see matches.', '请在上方选择等位基因大小，或载入一个品系，以查看匹配结果。', 'Pilih saiz alel di atas, atau muatkan klon, untuk melihat padanan.'],
  'match.entered': ['{n} alleles entered.', '已输入 {n} 个等位基因。', '{n} alel dimasukkan.'],
  'match.tied': ['{n} clones match every allele, so these markers cannot separate them.', '有 {n} 个品系与所有等位基因都匹配，因此这些标记无法区分它们。', '{n} klon sepadan dengan setiap alel, jadi penanda ini tidak dapat membezakannya.'],
  'match.one': ['One clone matches every allele.', '有一个品系与所有等位基因匹配。', 'Satu klon sepadan dengan setiap alel.'],
  'match.closest': ['No clone matches every allele; the closest shares {best} of {total}.', '没有品系与所有等位基因匹配；最接近的品系共有 {total} 个中的 {best} 个。', 'Tiada klon yang sepadan dengan setiap alel; yang paling hampir berkongsi {best} daripada {total}.'],
  'th.clone': ['Clone', '品系', 'Klon'],
  'th.locus': ['Locus', '位点', 'Lokus'],
  'th.fwd': ['Forward 5′→3′', '正向 5′→3′', 'Hadapan 5′→3′'],
  'th.rev': ['Reverse 5′→3′', '反向 5′→3′', 'Songsang 5′→3′'],
  'th.source': ['Source', '来源', 'Sumber'],

  /* genomes */
  'genomes.h': ['{n} genome assemblies, {m} of them since 2024', '{n} 个基因组组装，其中 {m} 个发布于 2024 年或之后', '{n} himpunan genom, {m} daripadanya sejak 2024'],
  'genomes.note': ['Assembly length and scaffold N50 (the scaffold size at which half the genome is in longer pieces; bigger means more contiguous). Every chromosome-level durian genome so far is of Kan Yao, from two institutes.',
    '组装长度和 scaffold N50（基因组的一半位于不短于此长度的 scaffold 中；数值越大，组装越连续）。迄今所有染色体级别的榴莲基因组都是长柄（Kan Yao），来自两个机构。',
    'Panjang himpunan dan N50 scaffold (saiz scaffold yang mana separuh genom berada dalam kepingan yang lebih panjang; lebih besar bermakna lebih bersambung). Setakat ini, setiap genom durian peringkat kromosom ialah Kan Yao, daripada dua institusi.'],
  'lg.length': ['Assembly length', '组装长度', 'Panjang himpunan'],
  'lg.n50': ['Scaffold N50', 'Scaffold N50', 'N50 scaffold'],
  'g.n50none': ['N50 not listed by NGDC', 'NGDC 未列出 N50', 'N50 tidak disenaraikan oleh NGDC'],
  'th.contigN50': ['Contig N50', 'Contig N50', 'N50 contig'],
  'th.archive': ['Archive', '数据库', 'Arkib'],
  'th.viewDl': ['View and download', '查看与下载', 'Lihat dan muat turun'],
  'g.files': ['Files', '文件', 'Fail'],
  'level.Chromosome': ['Chromosome', '染色体', 'Kromosom'],
  'level.Scaffold': ['Scaffold', 'Scaffold', 'Scaffold'],
  'btn.browseHere': ['Browse DNA here', '在此浏览 DNA', 'Layari DNA di sini'],
  'btn.viewer': ['View in genome browser', '在基因组浏览器中查看', 'Lihat dalam pelayar genom'],
  'btn.asmPage': ['Assembly page', '组装页面', 'Halaman himpunan'],

  /* chromosomes */
  'chrom.h': ['Kan Yao is the only durian assembled into whole chromosomes', '长柄（Kan Yao）是唯一组装成完整染色体的榴莲', 'Kan Yao ialah satu-satunya durian yang dihimpunkan menjadi kromosom lengkap'],
  'chrom.note': ['Each bar is one DNA molecule, drawn to the same scale. Kan Yao\'s genome is assembled end to end into its 28 chromosomes. The other genomes are still in pieces (scaffolds), so their rows show their 28 largest pieces, sorted by size: they are not chromosomes, and a chromosome may be split over several pieces. Tap a bar to read its DNA: Kan Yao, Musang King and Monthong open in the built-in browser, the others at NCBI.',
    '每根条代表一条 DNA 分子，按相同比例绘制。长柄的基因组已首尾完整地组装成 28 条染色体。其他基因组仍是片段（scaffold），因此只显示最大的 28 个片段，按大小排列：它们不是染色体，一条染色体可能分散在多个片段中。点按条形即可阅读其 DNA：长柄、猫山王和金枕头在内置浏览器中打开，其他在 NCBI 打开。',
    'Setiap bar ialah satu molekul DNA, dilukis pada skala yang sama. Genom Kan Yao dihimpunkan dari hujung ke hujung menjadi 28 kromosomnya. Genom lain masih berkeping-keping (scaffold), jadi barisnya menunjukkan 28 kepingan terbesar, disusun mengikut saiz: ia bukan kromosom, dan satu kromosom mungkin terpecah kepada beberapa kepingan. Ketik bar untuk membaca DNAnya: Kan Yao, Musang King dan Monthong dibuka dalam pelayar terbina dalam, yang lain di NCBI.'],
  'chrom.show': ['Genomes to show', '要显示的基因组', 'Genom untuk dipaparkan'],
  'chrom.n': ['Chromosome {n}', '{n} 号染色体', 'Kromosom {n}'],
  'piece.n': ['Piece {n} (scaffold)', '片段 {n}（scaffold）', 'Kepingan {n} (scaffold)'],
  'piece.short': ['Piece {n}', '片段 {n}', 'Kepingan {n}'],
  'k.capChrom': ['{n} chromosomes hold {pct}% of the assembled DNA; {rest} small unplaced pieces hold the rest.', '{n} 条染色体包含 {pct}% 的已组装 DNA；其余位于 {rest} 个未定位的小片段中。', '{n} kromosom memegang {pct}% daripada DNA yang dihimpunkan; {rest} kepingan kecil yang tidak ditempatkan memegang selebihnya.'],
  'k.capPieces': ['Largest {n} of {total} pieces, holding {pct}% of the assembled DNA. The other {rest} pieces are too small to draw.', '{total} 个片段中最大的 {n} 个，包含 {pct}% 的已组装 DNA。其余 {rest} 个片段太小，无法绘出。', '{n} terbesar daripada {total} kepingan, memegang {pct}% daripada DNA yang dihimpunkan. {rest} kepingan lain terlalu kecil untuk dilukis.'],
  'k.swipe': ['Swipe sideways to see all {n}.', '左右滑动可查看全部 {n} 条。', 'Leret ke sisi untuk melihat kesemua {n}.'],
  'k.organelle': ['{org} genome {bp} bp', '{org}基因组 {bp} bp', 'genom {org} {bp} bp'],
  'org.Chloroplast': ['chloroplast', '叶绿体', 'kloroplas'],
  'org.Mitochondrion': ['mitochondrion', '线粒体', 'mitokondria'],
  'k.also': ['Also: {x}.', '另有：{x}。', 'Juga: {x}.'],
  'k.cov': ['Share of the genome in the bars shown', '所示条形包含的基因组比例', 'Bahagian genom dalam bar yang ditunjukkan'],
  'k.chromLevel': ['chromosome-level', '染色体级别', 'peringkat kromosom'],
  'k.pieces': ['scaffold pieces, not chromosomes', 'scaffold 片段，并非染色体', 'kepingan scaffold, bukan kromosom'],
  'k.pick': ['Pick a genome above.', '请在上方选择一个基因组。', 'Pilih genom di atas.'],

  /* genome browser */
  'b.h': ['Read the durian genome, down to the DNA letters', '阅读榴莲基因组，细至每个 DNA 字母', 'Baca genom durian, hingga ke huruf DNA'],
  'b.note': ['A genome browser for Kan Yao, Musang King and Monthong. Kan Yao and Musang King come from the UCSC Genome Browser\'s files. Monthong has none there, so its DNA is served from this site, built from NCBI\'s file. Pick a chromosome or piece, or search a gene: Kan Yao genes have names such as GLT1 or TAF2, Musang King genes have IDs such as LOC111300001. Monthong has no gene annotation yet, so it shows DNA, GC content and repeats only. Drag the view sideways to move along the DNA, and zoom in until the letters A, C, G and T appear. Unlike NCBI\'s viewer it has no gene limit: a whole chromosome shows every gene as a tick, and zooming in opens them into exons and names.',
    '长柄、猫山王和金枕头的基因组浏览器。长柄和猫山王的数据来自 UCSC 基因组浏览器的文件。金枕头在那里没有文件，因此其 DNA 由本站提供，根据 NCBI 的文件制作。选择一条染色体或片段，或搜索基因：长柄的基因有 GLT1、TAF2 等名称，猫山王的基因有 LOC111300001 等编号。金枕头尚无基因注释，因此只显示 DNA、GC 含量和重复序列。左右拖动视图可沿 DNA 移动，放大直至出现 A、C、G、T 字母。与 NCBI 的查看器不同，这里没有基因数量限制：整条染色体会把每个基因显示为一条刻线，放大后可看到外显子和基因名称。',
    'Pelayar genom untuk Kan Yao, Musang King dan Monthong. Kan Yao dan Musang King diambil daripada fail UCSC Genome Browser. Monthong tiada fail di sana, jadi DNAnya disediakan oleh laman ini, dibina daripada fail NCBI. Pilih kromosom atau kepingan, atau cari gen: gen Kan Yao bernama seperti GLT1 atau TAF2, gen Musang King mempunyai ID seperti LOC111300001. Monthong belum mempunyai anotasi gen, jadi ia hanya menunjukkan DNA, kandungan GC dan jujukan berulang. Seret paparan ke sisi untuk bergerak di sepanjang DNA, dan zum masuk sehingga huruf A, C, G dan T muncul. Tidak seperti pemapar NCBI, tiada had bilangan gen: seluruh kromosom menunjukkan setiap gen sebagai satu garisan, dan zum masuk membukanya kepada ekson dan nama.'],
  'b.genome': ['Genome', '基因组', 'Genom'],
  'b.goto': ['Go to', '跳至', 'Pergi ke'],
  'b.searchLabel': ['Gene or position', '基因或位置', 'Gen atau kedudukan'],
  'b.go': ['Go', '前往', 'Pergi'],
  'b.loadingLib': ['Loading the genome browser…', '正在载入基因组浏览器…', 'Memuatkan pelayar genom…'],
  'b.loading': ['Loading {name}…', '正在载入 {name}…', 'Memuatkan {name}…'],
  'b.tracks.h': ['Tracks: <b>Genes</b> from NCBI\'s annotation (Kan Yao and Musang King only; thick blocks are exons, thin lines introns, arrows give the strand; click a gene for details), <b>GC content</b>, and <b>repeats</b>, which make up much of a plant genome. Sequence letters show when zoomed in below about 200 bases.',
    '轨道：来自 NCBI 注释的<b>基因</b>（仅限长柄和猫山王；粗块为外显子，细线为内含子，箭头表示链的方向；点按基因可查看详情）、<b>GC 含量</b>，以及占植物基因组很大比例的<b>重复序列</b>。放大至约 200 个碱基以内时会显示序列字母。',
    'Trek: <b>Gen</b> daripada anotasi NCBI (Kan Yao dan Musang King sahaja; blok tebal ialah ekson, garis nipis ialah intron, anak panah menunjukkan arah bebenang; klik gen untuk butiran), <b>kandungan GC</b>, dan <b>jujukan berulang</b>, yang membentuk sebahagian besar genom tumbuhan. Huruf jujukan muncul apabila dizum masuk kepada kurang daripada kira-kira 200 bes.'],
  'b.clearSaved': ['Clear saved DNA', '清除已保存的 DNA', 'Padam DNA yang disimpan'],
  'b.ph.gene': ['Gene or position, e.g. {x}', '基因或位置，例如 {x}', 'Gen atau kedudukan, cth. {x}'],
  'b.ph.pos': ['Position, e.g. {x}', '位置，例如 {x}', 'Kedudukan, cth. {x}'],
  'b.track.genes': ['Genes', '基因', 'Gen'],
  'f.does': ['What it does', '功能', 'Fungsi'],
  'f.noDesc': ['No description in the annotation', '注释中没有说明', 'Tiada keterangan dalam anotasi'],
  'f.type': ['Type', '类型', 'Jenis'],
  'f.where': ['Position', '位置', 'Kedudukan'],
  'f.size': ['Length', '长度', 'Panjang'],
  'f.tx': ['Transcript', '转录本', 'Transkrip'],
  'f.name': ['Name', '名称', 'Nama'],
  'f.gcHere': ['GC in this stretch', '这一段的 GC 含量', 'GC dalam bahagian ini'],
  'f.ncbi': ['See this gene at NCBI', '在 NCBI 查看此基因', 'Lihat gen ini di NCBI'],
  'f.more': ['{n} more genes overlap here. Zoom in to tap one.', '这里还有 {n} 个基因重叠，放大后再点选。', '{n} lagi gen bertindih di sini. Zum masuk untuk pilih.'],
  'f.at': ['{c}: {r}', '{c}：{r}', '{c}: {r}'],
  'f.plus': [' (forward strand)', '（正链）', ' (bebenang hadapan)'],
  'f.minus': [' (reverse strand)', '（反链）', ' (bebenang songsang)'],
  'f.txCount': ['This gene has {n} transcripts (versions of its message):', '此基因有 {n} 个转录本（不同版本的转录信息）：', 'Gen ini ada {n} transkrip (versi mesejnya):'],
  'fd.name': ['Transcript ID', '转录本编号', 'ID transkrip'],
  'fd.name2': ['Gene', '基因', 'Gen'],
  'fd.cdsStart': ['Coding start', '编码区起点', 'Permulaan kod'],
  'fd.cdsEnd': ['Coding end', '编码区终点', 'Penghujung kod'],
  'fd.frames': ['Exon reading frames', '外显子阅读框', 'Bingkai bacaan ekson'],
  'fd.geneId': ['NCBI Gene ID', 'NCBI 基因编号', 'ID Gen NCBI'],
  'fd.txType': ['Transcript type', '转录本类型', 'Jenis transkrip'],
  'fd.exon': ['Exon number', '外显子编号', 'Nombor ekson'],
  'fd.score': ['Score', '得分', 'Skor'],
  'fd.strand': ['Strand', '链', 'Bebenang'],
  'fd.value': ['Value', '数值', 'Nilai'],
  'n.head': ['From NCBI Gene', '来自 NCBI 基因库', 'Daripada NCBI Gene'],
  'n.loading': ["Reading this gene's NCBI record…", '正在读取此基因的 NCBI 记录…', 'Sedang membaca rekod NCBI gen ini…'],
  'n.fail': ['Could not reach NCBI just now. Check the internet connection and tap the gene again.', '暂时连不上 NCBI。请检查网络，再点一次基因。', 'Tidak dapat menghubungi NCBI sekarang. Semak sambungan internet dan ketik gen sekali lagi.'],
  'n.none': ['NCBI has no record for this gene ID.', 'NCBI 没有这个基因编号的记录。', 'NCBI tiada rekod untuk ID gen ini.'],
  'n.symbol': ['Gene symbol', '基因符号', 'Simbol gen'],
  'n.full': ['Full name', '全称', 'Nama penuh'],
  'n.aka': ['Also known as', '别名', 'Juga dikenali sebagai'],
  'n.other': ['Other names', '其他名称', 'Nama lain'],
  'n.exons': ['Exons', '外显子数', 'Bilangan ekson'],
  'n.organism': ['Species', '物种', 'Spesies'],
  'n.summary': ['Summary', '简介', 'Ringkasan'],
  'n.noSummary': ['NCBI has not written a summary for this gene.', 'NCBI 尚未为此基因撰写简介。', 'NCBI belum menulis ringkasan untuk gen ini.'],
  'n.replaced': ['NCBI replaced this record with gene ID', 'NCBI 已用此基因编号取代本记录', 'NCBI menggantikan rekod ini dengan ID gen'],
  'n.enOnly': ['', 'NCBI 的资料只有英文。', 'Maklumat NCBI hanya dalam bahasa Inggeris.'],
  'fd.cmpl': ['complete', '完整', 'lengkap'],
  'fd.incmpl': ['incomplete', '不完整', 'tidak lengkap'],
  'fd.unk': ['unknown', '未知', 'tidak diketahui'],
  'fd.none': ['none', '无', 'tiada'],
  'gt.protein_coding': ['Protein-coding gene', '蛋白质编码基因', 'Gen pengekod protein'],
  'gt.lncRNA': ['Long non-coding RNA', '长链非编码 RNA', 'RNA bukan pengekod panjang'],
  'gt.pseudogene': ['Pseudogene (inactive copy)', '假基因（失活的拷贝）', 'Pseudogen (salinan tidak aktif)'],
  'gt.transcribed_pseudogene': ['Pseudogene (inactive copy)', '假基因（失活的拷贝）', 'Pseudogen (salinan tidak aktif)'],
  'gt.tRNA': ['Transfer RNA (tRNA)', '转运 RNA（tRNA）', 'RNA pemindah (tRNA)'],
  'gt.rRNA': ['Ribosomal RNA (rRNA)', '核糖体 RNA（rRNA）', 'RNA ribosom (rRNA)'],
  'gt.snoRNA': ['Small nucleolar RNA', '小核仁 RNA', 'RNA nukleolus kecil'],
  'gt.snRNA': ['Small nuclear RNA', '小核 RNA', 'RNA nukleus kecil'],
  'b.zoomIn': ['Zoom in to see', '放大后可见', 'Zum masuk untuk lihat'],
  'b.track.gc': ['GC content', 'GC 含量', 'Kandungan GC'],
  'b.track.gc1k': ['GC content', 'GC 含量', 'Kandungan GC'],
  'b.track.rmsk': ['Repeats', '重复序列', 'Jujukan berulang'],
  'b.track.windowMasker': ['Repeats', '重复序列', 'Jujukan berulang'],
  'b.track.soft': ['Repeats', '重复序列', 'Jujukan berulang'],
  'b.status.local': ['{name} genome ({acc}): its {n} scaffold pieces of 100 kb or more, {len} of {total}. No genes have been annotated for this assembly. Data: NCBI, served from this site.',
    '{name}基因组（{acc}）：其 {n} 个 100 kb 以上的 scaffold 片段，共 {len}（全基因组 {total}）。该组装尚无基因注释。数据：NCBI，由本站提供。',
    'Genom {name} ({acc}): {n} kepingan scaffold bersaiz 100 kb atau lebih, {len} daripada {total}. Tiada gen yang telah dianotasi untuk himpunan ini. Data: NCBI, disediakan oleh laman ini.'],
  'b.status.chrom': ['{name} genome ({acc}), {n} chromosomes. Data: UCSC Genome Browser.', '{name} 基因组（{acc}），{n} 条染色体。数据：UCSC 基因组浏览器。', 'Genom {name} ({acc}), {n} kromosom. Data: UCSC Genome Browser.'],
  'b.status.pieces': ['{name} genome ({acc}), {n} scaffold pieces. Data: UCSC Genome Browser.', '{name} 基因组（{acc}），{n} 个 scaffold 片段。数据：UCSC 基因组浏览器。', 'Genom {name} ({acc}), {n} kepingan scaffold. Data: UCSC Genome Browser.'],
  'b.fail.h': ['The genome browser couldn\'t load here. This page may block data from other websites (the claude.ai copy does); it works on the <a href="{url}" target="_blank" rel="noopener">live site</a>.',
    '基因组浏览器无法在此载入。此页面可能阻止来自其他网站的数据（claude.ai 上的副本就是如此）；它在<a href="{url}" target="_blank" rel="noopener">正式网站</a>上可以正常使用。',
    'Pelayar genom tidak dapat dimuatkan di sini. Halaman ini mungkin menyekat data daripada laman web lain (salinan claude.ai berbuat demikian); ia berfungsi di <a href="{url}" target="_blank" rel="noopener">laman sebenar</a>.'],
  'b.failUcsc.h': ['The same genome also opens in the <a href="{url}" target="_blank" rel="noopener">UCSC Genome Browser</a>.', '同一基因组也可在 <a href="{url}" target="_blank" rel="noopener">UCSC 基因组浏览器</a>中打开。', 'Genom yang sama juga boleh dibuka dalam <a href="{url}" target="_blank" rel="noopener">UCSC Genome Browser</a>.'],
  'b.stillLoading': ['The genome is still loading, try again in a moment.', '基因组仍在载入，请稍后再试。', 'Genom masih dimuatkan, cuba lagi sebentar lagi.'],
  'b.looking': ['Looking for {q}…', '正在查找 {q}…', 'Mencari {q}…'],
  'b.showing': ['Showing {q} in {name}. Zoom out with the minus button to see its neighbours.', '正在显示 {name} 中的 {q}。点按减号按钮缩小，可查看附近区域。', 'Memaparkan {q} dalam {name}. Zum keluar dengan butang tolak untuk melihat kawasan sekitarnya.'],
  'b.notFoundLocal': ['Nothing found for "{q}". {name} has no gene annotation, so only positions work, like {pos}.', '找不到“{q}”。{name} 没有基因注释，只能按位置查找，例如 {pos}。', 'Tiada hasil untuk "{q}". {name} tiada anotasi gen, jadi hanya kedudukan boleh digunakan, seperti {pos}.'],
  'b.notFound': ['Nothing found for "{q}". Try a gene like {gene}, or a position like {pos}.', '找不到“{q}”。请试试基因名称如 {gene}，或位置如 {pos}。', 'Tiada hasil untuk "{q}". Cuba gen seperti {gene}, atau kedudukan seperti {pos}.'],
  'b.slow': ['The connection seems slow; this can take up to half a minute.', '网络似乎较慢，可能需要半分钟左右。', 'Sambungan kelihatan perlahan; ini boleh mengambil masa sehingga setengah minit.'],
  'b.saved': ['{mb} MB of genome data you viewed is saved on this device, so it opens faster next time (up to 60 MB, kept 30 days).', '您浏览过的 {mb} MB 基因组数据已保存在此设备上，下次打开会更快（最多 60 MB，保留 30 天）。', '{mb} MB data genom yang anda lihat disimpan pada peranti ini, jadi ia dibuka lebih pantas lain kali (sehingga 60 MB, disimpan selama 30 hari).'],
  'b.saved0': ['Genome data you view is saved on this device, so it opens faster next time (up to 60 MB, kept 30 days).', '您浏览的基因组数据会保存在此设备上，下次打开会更快（最多 60 MB，保留 30 天）。', 'Data genom yang anda lihat disimpan pada peranti ini, jadi ia dibuka lebih pantas lain kali (sehingga 60 MB, disimpan selama 30 hari).'],
  'b.cleared': ['Saved genome data cleared.', '已清除保存的基因组数据。', 'Data genom yang disimpan telah dipadam.'],

  /* projects */
  'p.h': ['Projects that deposited durian DNA', '提交榴莲 DNA 的项目', 'Projek yang mendepositkan DNA durian'],
  'p.search': ['Search projects', '搜索项目', 'Cari projek'],
  'p.ph': ['Search project titles', '搜索项目标题', 'Cari tajuk projek'],
  'th.project': ['Project', '项目', 'Projek'],
  'th.title': ['Title', '标题', 'Tajuk'],
  'th.samples': ['Samples', '样本数', 'Sampel'],
  'th.clones': ['Clones', '品系', 'Klon'],
  'p.ngdcMirror': ['NGDC, mirrored in NCBI as {x}', 'NGDC，在 NCBI 的镜像为 {x}', 'NGDC, dicerminkan dalam NCBI sebagai {x}'],
  'p.ncbiMirror': ['NCBI mirror of NGDC {x}', 'NGDC {x} 的 NCBI 镜像', 'Cerminan NCBI bagi NGDC {x}'],

  /* sources */
  's.h': ['Where the data comes from', '数据从何而来', 'Dari mana data diperoleh'],
  's.p1.h': ['Every BioSample, sequencing run, BioProject and genome assembly that NCBI holds for the genus <i>Durio</i> was downloaded through the E-utilities API. ENA and DDBJ mirror the same records, so the run accessions here also open at the European Nucleotide Archive.',
    'NCBI 收录的<i>Durio</i>（榴莲属）所有 BioSample、测序运行、BioProject 和基因组组装，均通过 E-utilities API 下载。ENA 和 DDBJ 镜像相同的记录，因此这里的测序运行登录号也可在欧洲核苷酸档案库（ENA）打开。',
    'Setiap BioSample, larian penjujukan, BioProject dan himpunan genom yang disimpan oleh NCBI bagi genus <i>Durio</i> telah dimuat turun melalui API E-utilities. ENA dan DDBJ mencerminkan rekod yang sama, jadi nombor aksesi larian di sini juga boleh dibuka di European Nucleotide Archive.'],
  's.p2': ['China\'s National Genomics Data Center (NGDC, part of CNCB) was searched through its public search API for durian BioProjects, BioSamples, raw-read archives (GSA) and Genome Warehouse assemblies. Two NGDC projects are mirrored into NCBI: the germplasm resequencing PRJCA041512 (as PRJDB37101, 114 samples) and the Kan Yao genome PRJCA023599 (as PRJDB30549). Mirrored samples carry their NGDC accession, so they are listed once and cross-linked. What only NGDC holds is added on top: the 98-tree germplasm resequencing PRJCA027184, twelve Kan Yao tissue samples (PRJCA026560), and three Kan Yao genome assemblies in the Genome Warehouse.',
    '通过中国国家基因组科学数据中心（NGDC，隶属 CNCB）的公开搜索 API，检索了榴莲的 BioProject、BioSample、原始数据归档（GSA）以及 Genome Warehouse 中的基因组组装。有两个 NGDC 项目镜像到 NCBI：种质重测序项目 PRJCA041512（即 PRJDB37101，114 个样本）和长柄基因组项目 PRJCA023599（即 PRJDB30549）。镜像样本带有其 NGDC 登录号，因此只列出一次并相互链接。仅 NGDC 收录的数据也一并加入：98 棵树的种质重测序 PRJCA027184、12 个长柄组织样本（PRJCA026560），以及 Genome Warehouse 中的 3 个长柄基因组组装。',
    'National Genomics Data Center China (NGDC, sebahagian daripada CNCB) telah dicari melalui API carian awamnya untuk BioProject, BioSample, arkib bacaan mentah (GSA) dan himpunan Genome Warehouse bagi durian. Dua projek NGDC dicerminkan ke NCBI: penjujukan semula germplasma PRJCA041512 (sebagai PRJDB37101, 114 sampel) dan genom Kan Yao PRJCA023599 (sebagai PRJDB30549). Sampel yang dicerminkan membawa nombor aksesi NGDC, jadi ia disenaraikan sekali dan dipaut silang. Data yang hanya ada di NGDC turut ditambah: penjujukan semula germplasma 98 pokok PRJCA027184, dua belas sampel tisu Kan Yao (PRJCA026560), dan tiga himpunan genom Kan Yao dalam Genome Warehouse.'],
  's.h2': ['How clone names were matched', '品系名称如何匹配', 'Cara nama klon dipadankan'],
  's.p3': ['Submitters type cultivar names freely: "Musang King", "Musang king(D197)", "D197" and "Fruit of Musang King" are one clone. Names were matched to Malaysian Department of Agriculture registration numbers (D-numbers) where the name or number is unambiguous, using the common names listed by Siew et al. (2018), and Thai spellings were merged (Mon Thong, Mhon Thong, Monthong). Germplasm codes such as LNY12 or SYZ01MSW are kept as their own entries because their clone is not stated. Samples with no cultivar recorded are listed under "Clone not stated"; no clone was guessed from cryptic sample labels.',
    '提交者随意填写品种名称：“Musang King”“Musang king(D197)”“D197”和“Fruit of Musang King”其实是同一个品系。在名称或编号明确的情况下，参照 Siew 等（2018）列出的常用名，将名称对应到马来西亚农业部的注册编号（D 编号），并合并泰国名称的不同拼法（Mon Thong、Mhon Thong、Monthong）。LNY12、SYZ01MSW 等种质编号因未注明品系而单独列出。未记录品种的样本列于“未注明品系”下；不会根据含义不明的样本标签猜测品系。',
    'Penghantar menaip nama kultivar secara bebas: "Musang King", "Musang king(D197)", "D197" dan "Fruit of Musang King" ialah satu klon. Nama dipadankan dengan nombor pendaftaran Jabatan Pertanian Malaysia (nombor D) apabila nama atau nombornya jelas, menggunakan nama biasa yang disenaraikan oleh Siew et al. (2018), dan ejaan Thai digabungkan (Mon Thong, Mhon Thong, Monthong). Kod germplasma seperti LNY12 atau SYZ01MSW dikekalkan sebagai entri tersendiri kerana klonnya tidak dinyatakan. Sampel tanpa kultivar yang direkodkan disenaraikan di bawah "Klon tidak dinyatakan"; tiada klon yang diteka daripada label sampel yang kabur.'],
  's.h3': ['Caveats', '注意事项', 'Peringatan'],
  's.c1': ['A clone label in a database is the submitter\'s claim. Siew et al. found that trees sold under the same D-number at different nurseries sometimes had different DNA (D7, D99, D159, D188 and D197 among them), and a 2025 preprint reports that the reference Musang King genome differs from other Musang King samples.',
    '数据库中的品系标签只是提交者的说法。Siew 等发现，不同苗圃以同一 D 编号出售的树有时 DNA 并不相同（包括 D7、D99、D159、D188 和 D197）；一篇 2025 年的预印本也报告，参考猫山王基因组与其他猫山王样本不同。',
    'Label klon dalam pangkalan data ialah dakwaan penghantar. Siew et al. mendapati pokok yang dijual di bawah nombor D yang sama di tapak semaian yang berlainan kadangkala mempunyai DNA yang berbeza (antaranya D7, D99, D159, D188 dan D197), dan satu pracetak 2025 melaporkan bahawa genom rujukan Musang King berbeza daripada sampel Musang King yang lain.'],
  's.c2': ['With these seven SSR markers, D197 (Musang King) and D168 share one profile, as do D2 and D10, and D7 and D188. A match here narrows the field; it does not prove identity.',
    '用这七个 SSR 标记，D197（猫山王）和 D168 的图谱相同，D2 与 D10、D7 与 D188 也是如此。这里的匹配只能缩小范围，并不能证明身份。',
    'Dengan tujuh penanda SSR ini, D197 (Musang King) dan D168 berkongsi satu profil, begitu juga D2 dan D10, serta D7 dan D188. Padanan di sini mengecilkan pilihan; ia tidak membuktikan identiti.'],
  's.c3': ['NGDC\'s search API gives no read counts or file sizes, so sequence totals cover NCBI only. NGDC experiments are counted and linked, and their size shows as "not listed".',
    'NGDC 的搜索 API 不提供读段数或文件大小，因此序列总量只计算 NCBI 的数据。NGDC 的实验会计数并附上链接，其大小显示为“未列出”。',
    'API carian NGDC tidak memberikan bilangan bacaan atau saiz fail, jadi jumlah jujukan hanya meliputi NCBI. Eksperimen NGDC dikira dan dipautkan, dan saiznya dipaparkan sebagai "tidak disenaraikan".'],
  's.c4': ['Germplasm codes such as SND05E appear in both PRJCA027184 (NGDC) and PRJDB37101 (NCBI), from different institutes. They are grouped under one code, but they may be separate trees or separate sequencing of the same tree.',
    'SND05E 等种质编号同时出现在来自不同机构的 PRJCA027184（NGDC）和 PRJDB37101（NCBI）中。它们归在同一编号下，但可能是不同的树，也可能是对同一棵树的不同测序。',
    'Kod germplasma seperti SND05E muncul dalam PRJCA027184 (NGDC) dan PRJDB37101 (NCBI), daripada institusi yang berbeza. Ia dikumpulkan di bawah satu kod, tetapi mungkin pokok yang berasingan atau penjujukan berasingan bagi pokok yang sama.'],
  's.c5': ['Kan Yao genomes from the same institute appear in both archives with different sizes (NCBI 813–818 Mb; NGDC haplotypes 737 and 764 Mb, matching the Scientific Data paper), so they are listed separately.',
    '同一机构的长柄基因组在两个数据库中大小不同（NCBI 为 813–818 Mb；NGDC 的单倍型为 737 和 764 Mb，与 Scientific Data 论文一致），因此分别列出。',
    'Genom Kan Yao daripada institusi yang sama muncul dalam kedua-dua arkib dengan saiz yang berbeza (NCBI 813–818 Mb; haplotip NGDC 737 dan 764 Mb, sepadan dengan kertas Scientific Data), jadi ia disenaraikan secara berasingan.'],
  's.c6': ['One NGDC project returned by a "durian" search (PRJCA047534) is Salmonella from a durian cake and was left out.',
    '搜索“durian”时返回的一个 NGDC 项目（PRJCA047534）是榴莲蛋糕中的沙门氏菌，已排除在外。',
    'Satu projek NGDC yang muncul dalam carian "durian" (PRJCA047534) ialah Salmonella daripada kek durian dan tidak dimasukkan.'],
  's.h4': ['Sources', '参考来源', 'Sumber'],
  'ref.entrez': ['NCBI Entrez: Durio BioSamples, SRA, BioProjects and Assemblies', 'NCBI Entrez：榴莲属（Durio）的 BioSample、SRA、BioProject 和基因组组装', 'NCBI Entrez: BioSample, SRA, BioProject dan himpunan genom Durio'],
  'ref.datasets': ['NCBI Datasets API: sequence lengths of every durian assembly (used for the chromosome pictures)', 'NCBI Datasets API：每个榴莲基因组组装的序列长度（用于染色体图）', 'API NCBI Datasets: panjang jujukan setiap himpunan durian (digunakan untuk gambar kromosom)'],
  'ref.ucsc': ['UCSC Genome Browser GenArk hubs: genome sequence, NCBI RefSeq genes, GC content and repeats for Musang King and Kan Yao (used by Browse DNA)', 'UCSC 基因组浏览器 GenArk hub：猫山王和长柄的基因组序列、NCBI RefSeq 基因、GC 含量和重复序列（用于“浏览 DNA”）', 'Hab GenArk UCSC Genome Browser: jujukan genom, gen NCBI RefSeq, kandungan GC dan jujukan berulang untuk Musang King dan Kan Yao (digunakan oleh Layari DNA)'],
  'ref.monthong': ['NCBI GenBank GCA_027921585.1: Monthong genome FASTA, converted for Browse DNA by tools/build_monthong.py', 'NCBI GenBank GCA_027921585.1：金枕头基因组 FASTA，由 tools/build_monthong.py 转换后用于“浏览 DNA”', 'NCBI GenBank GCA_027921585.1: FASTA genom Monthong, ditukar untuk Layari DNA oleh tools/build_monthong.py'],
  'ref.igv': ['igv.js genome browser (Robinson et al. 2023, Bioinformatics 39:btac830)', 'igv.js 基因组浏览器（Robinson 等 2023，Bioinformatics 39:btac830）', 'Pelayar genom igv.js (Robinson et al. 2023, Bioinformatics 39:btac830)'],
  'ref.ngdc': ['NGDC / CNCB (China): BioProject, BioSample, GSA and Genome Warehouse records for durian', 'NGDC / CNCB（中国）：榴莲的 BioProject、BioSample、GSA 和 Genome Warehouse 记录', 'NGDC / CNCB (China): rekod BioProject, BioSample, GSA dan Genome Warehouse untuk durian'],
  's.gen': ['Database snapshot taken {d}. Re-run tools/fetch_ncbi.py, tools/fetch_ngdc.py, tools/fetch_chromosomes.py, tools/build_data.py, tools/make_ixx.py and tools/build_monthong.py to refresh.',
    '数据库快照日期：{d}。重新运行 tools/fetch_ncbi.py、tools/fetch_ngdc.py、tools/fetch_chromosomes.py、tools/build_data.py、tools/make_ixx.py 和 tools/build_monthong.py 即可更新。',
    'Petikan pangkalan data diambil pada {d}. Jalankan semula tools/fetch_ncbi.py, tools/fetch_ngdc.py, tools/fetch_chromosomes.py, tools/build_data.py, tools/make_ixx.py dan tools/build_monthong.py untuk mengemas kini.'],
  'foot.h': ['Data: NCBI, China\'s NGDC and Siew et al. 2018 (CC BY 4.0). Details under <a href="#sources">Sources</a>.',
    '数据：NCBI、中国 NGDC 及 Siew 等 2018（CC BY 4.0）。详见<a href="#sources">数据来源</a>。',
    'Data: NCBI, NGDC China dan Siew et al. 2018 (CC BY 4.0). Butiran di <a href="#sources">Sumber</a>.']
};

const LANGS = {en: 'en', zh: 'zh-Hans', ms: 'ms'};
const COL = {en: 0, zh: 1, ms: 2};
const KEY = 'durian-lang';
const store = {
  mem: null,
  get() { try { return localStorage.getItem(KEY); } catch { return this.mem; } },
  set(v) { this.mem = v; try { localStorage.setItem(KEY, v); } catch {} }
};
const escH = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let lang = store.get();
const firstLaunch = !LANGS[lang];
if (firstLaunch) lang = 'en';                   // what shows behind the picker
const listeners = [];

function pick(key) {
  const row = S[key];
  if (!row) { console.warn('i18n: missing key', key); return key; }
  return row[COL[lang]] ?? row[0];
}
function fill(s, v, enc) {
  if (s.includes('||')) { const [one, many] = s.split('||'); s = +v.n === 1 ? one : many; }
  return s.replace(/\{(\w+)\}/g, (_, k) => {
    const x = v[k];
    if (x === undefined) return '';
    return enc && !(x && x.html) ? escH(x) : (x && x.html !== undefined ? x.html : String(x));
  });
}
/* t: plain text. th: HTML from the dictionary; values are escaped unless passed as {html: '...'} */
const t = (key, v = {}) => fill(pick(key), v, false);
const th = (key, v = {}) => fill(pick(key), v, true);

function applyStatic(root = document) {
  for (const el of root.querySelectorAll('[data-i]')) el.textContent = t(el.dataset.i);
  for (const el of root.querySelectorAll('[data-ih]')) el.innerHTML = th(el.dataset.ih);
  for (const el of root.querySelectorAll('[data-ia]'))
    for (const pair of el.dataset.ia.split(';')) { const [attr, k] = pair.split(':'); el.setAttribute(attr, t(k)); }
  for (const b of root.querySelectorAll('.langs [data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  document.documentElement.lang = LANGS[lang];
  document.title = t('title');
}

/* Saves even when the choice equals the current language, so the picker never comes back. */
function setLang(l) {
  if (!LANGS[l]) return false;
  const changed = l !== lang;
  lang = l;
  store.set(l);
  applyStatic();
  if (changed) listeners.forEach(f => f(l));
  return true;
}

return {
  t, th, setLang, applyStatic, firstLaunch, LANGS,
  get lang() { return lang; },
  onChange(f) { listeners.push(f); },
  keys: S
};
})();
