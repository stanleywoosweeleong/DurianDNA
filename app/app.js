{
const D = window.DURIAN_DATA;
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => n.toLocaleString('en');
const gb = b => b >= 1e12 ? (b / 1e12).toFixed(1) + ' Tb' : b >= 1e9 ? (b / 1e9).toFixed(1) + ' Gb' : b > 0 ? (b / 1e6).toFixed(0) + ' Mb' : '—';
const mb = b => b < 1e6 ? Math.round(b / 1e3) + ' kb' : (b / 1e6).toFixed(b >= 1e8 ? 0 : 1) + ' Mb';
const slug = id => 'clone-' + id.replace(/[^A-Za-z0-9]+/g, '-').replace(/-+$/, '');
const NCBI = 'https://www.ncbi.nlm.nih.gov';
const link = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const sampleUrl = a => a.startsWith('SAMEA') || a.startsWith('SAMD') ? `https://www.ebi.ac.uk/biosamples/samples/${a}` : `${NCBI}/biosample/${a}`;
const runUrl = r => `https://www.ebi.ac.uk/ena/browser/view/${r}`;
const projUrl = p => `${NCBI}/bioproject/${p}`;
const asmUrl = a => `${NCBI}/datasets/genome/${a}/`;
const NGDC = 'https://ngdc.cncb.ac.cn';
const ngdcSample = a => `${NGDC}/biosample/browse/${a}`;
const expUrl = (x, cra) => `${NGDC}/gsa/browse/${cra}/${x}`;
const anyProjUrl = p => p.startsWith('PRJCA') ? `${NGDC}/bioproject/browse/${p}` : projUrl(p);
const asmLink = a => a.src === 'NGDC' ? a.url : asmUrl(a.acc);
const sampleLink = s => s.src === 'NGDC' ? ngdcSample(s.acc) : sampleUrl(s.acc);

const sampleBy = Object.fromEntries(D.samples.map(s => [s.acc, s]));
const asmBy = Object.fromEntries(D.assemblies.map(a => [a.acc, a]));
const fpBy = Object.fromEntries(D.ssr.profiles.map(p => [p.id, p]));
const cloneBySlug = Object.fromEntries(D.clones.map(c => [slug(c.id), c]));
const cloneById = Object.fromEntries(D.clones.map(c => [c.id, c]));
const maxBases = Math.max(...D.clones.filter(c => c.kind !== 'unspecified').map(c => c.bases));
const KIND = {
  all: 'All', registered: 'Registered clones', cultivar: 'Other named cultivars',
  accession: 'Germplasm codes', species: 'Wild Durio species', unspecified: 'Clone not stated'
};
const KIND_ONE = {registered: 'Registered clone', cultivar: 'Named cultivar', accession: 'Germplasm accession', species: 'Wild species', unspecified: 'Clone not stated'};
const AVAIL = {genome: 'Has a genome', fp: 'Has SSR fingerprint', WGS: 'Whole-genome reads', 'RNA-Seq': 'RNA-Seq', reads: 'Any reads', ngdc: 'In NGDC (China)'};
const state = {q: '', kind: 'all', avail: [], sort: 'data', fp: null, preset: 'D197'};

/* ---------- headline figures ---------- */
const totalRuns = D.samples.reduce((t, s) => t + (s.runs.length || s.exps.length), 0);
const totalBases = D.samples.reduce((t, s) => t + s.bases, 0);
const named = D.clones.filter(c => c.kind === 'registered' || c.kind === 'cultivar').length;
$('figs').innerHTML = [
  [named, 'named clones and cultivars'],
  [D.assemblies.length, 'genome assemblies'],
  [D.ssr.profiles.length, 'SSR fingerprints'],
  [fmt(D.samples.length), 'DNA samples'],
  [fmt(totalRuns), 'sequencing runs'],
  [gb(totalBases), 'of raw sequence in NCBI']
].map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');

/* ---------- clone list ---------- */
const hasAvail = (c, a) => a === 'genome' ? c.assemblies.length > 0 : a === 'fp' ? !!c.fingerprint : a === 'reads' ? c.runs > 0 : a === 'ngdc' ? c.sources.includes('NGDC') : c.strategies.some(x => x.toLowerCase().endsWith(a.toLowerCase()));
$('kinds').innerHTML = Object.entries(KIND).map(([k, l]) => {
  const n = k === 'all' ? D.clones.length : D.clones.filter(c => c.kind === k).length;
  return `<button type="button" data-k="${k}">${esc(l)} <span class="sub">${n}</span></button>`;
}).join('');
$('avail').innerHTML = Object.entries(AVAIL).map(([k, l]) => `<button type="button" data-a="${k}">${esc(l)}</button>`).join('');

function matches(c, q) {
  if (!q) return true;
  const hay = [c.name, c.dnum, c.id, c.origin, ...c.aliases, ...c.raw, ...c.assemblies, ...c.samples].join(' ').toLowerCase();
  if (hay.includes(q)) return true;
  return c.samples.some(a => { const s = sampleBy[a]; return s.ngdc.toLowerCase() === q || s.runs.some(r => r.toLowerCase() === q) || s.exps.some(e => e[0].toLowerCase() === q || e[1].toLowerCase() === q); });
}
function filtered() {
  const q = state.q.trim().toLowerCase();
  const out = D.clones.filter(c => (state.kind === 'all' || c.kind === state.kind) && state.avail.every(a => hasAvail(c, a)) && matches(c, q));
  const dn = c => c.dnum ? +c.dnum.slice(1) : 1e9;
  if (state.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  if (state.sort === 'dnum') out.sort((a, b) => dn(a) - dn(b) || a.name.localeCompare(b.name));
  return out;
}
function card(c) {
  const sub = [c.dnum && c.dnum !== c.name ? c.dnum : '', KIND_ONE[c.kind], c.origin].filter(Boolean).join(' · ');
  const tags = [
    c.assemblies.length ? `<span class="tag g">${c.assemblies.length > 1 ? c.assemblies.length + ' genomes' : 'Genome'}</span>` : '',
    c.fingerprint ? '<span class="tag f">SSR fingerprint</span>' : '',
    ...c.strategies.filter(s => s !== 'Genome assembly' && s !== 'SSR fingerprint').map(s => `<span class="tag">${esc(s)}</span>`),
    c.sources.includes('NGDC') ? '<span class="tag">NGDC</span>' : ''
  ].join('');
  const w = c.bases ? Math.max(2, 100 * Math.log10(1 + c.bases / 1e8) / Math.log10(1 + maxBases / 1e8)) : 0;
  const counts = [c.samples.length && `${c.samples.length} sample${c.samples.length > 1 ? 's' : ''}`, c.runs && `${c.runs} run${c.runs > 1 ? 's' : ''}`, c.bases && gb(c.bases)].filter(Boolean).join(' · ') || 'Published fingerprint only';
  return `<a class="card" href="#${slug(c.id)}">
    <b>${esc(c.name)}</b>
    <span class="sub">${esc(sub)}</span>
    ${c.aliases.length ? `<span class="sub">Also: ${esc(c.aliases.join(', '))}</span>` : ''}
    <span class="sub">${esc(counts)}</span>
    <span class="meter" title="Raw sequence, log scale"><i style="width:${w.toFixed(1)}%"></i></span>
    <span class="tags">${tags}</span></a>`;
}
function renderList() {
  const list = filtered();
  $('count').textContent = `${list.length} of ${D.clones.length} clone groups`;
  $('list').innerHTML = list.map(card).join('') || '<p class="note">No clone matches. Try a shorter search or clear a filter.</p>';
  for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.k === state.kind);
  for (const b of $('avail').children) b.setAttribute('aria-pressed', state.avail.includes(b.dataset.a));
}
$('q').addEventListener('input', e => { state.q = e.target.value; renderList(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; renderList(); });
$('kinds').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.kind = b.dataset.k; renderList(); } });
$('avail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  state.avail = state.avail.includes(a) ? state.avail.filter(x => x !== a) : [...state.avail, a];
  renderList();
});

/* ---------- clone detail ---------- */
function alleleGrid(p) {
  return `<div class="alle">${D.ssr.loci.map((l, i) => `<div><span>${l}</span><b>${p.alleles[i][0]}/${p.alleles[i][1]}</b></div>`).join('')}</div>`;
}
function expLinks(exps) {
  const shown = exps.slice(0, 3).map(([x, cra]) => link(expUrl(x, cra), x)).join('');
  return `<span class="runs">${shown}${exps.length > 3 ? `<span class="sub">+${exps.length - 3} more</span>` : ''}</span>`;
}
function runLinks(runs) {
  const shown = runs.slice(0, 4).map(r => link(runUrl(r), r)).join('');
  return `<span class="runs">${shown}${runs.length > 4 ? `<span class="sub">+${runs.length - 4} more</span>` : ''}</span>`;
}
function renderClone(c) {
  const v = $('v-clone');
  const samples = c.samples.map(a => sampleBy[a]);
  const runs = samples.flatMap(s => s.runs);
  const exps = samples.filter(s => !s.runs.length).flatMap(s => s.exps.map(e => e[0]));
  const p = c.fingerprint && fpBy[c.fingerprint];
  const asms = c.assemblies.map(a => asmBy[a]);
  const tissues = [...new Set(samples.map(s => s.tissue).filter(t => t && !/^(missing|not )/i.test(t)))];
  let h = `<a class="back" href="#clones">← All clones</a>
  <div class="dhead"><h2>${esc(c.name)}</h2>${c.dnum && c.dnum !== c.name ? `<span class="dnum">${esc(c.dnum)}</span>` : ''}</div>
  <dl class="kv">
    <dt>Kind</dt><dd>${esc(KIND_ONE[c.kind])}</dd>
    ${c.aliases.length ? `<dt>Also called</dt><dd>${esc(c.aliases.join(', '))}</dd>` : ''}
    ${c.origin ? `<dt>Origin</dt><dd>${esc(c.origin)}</dd>` : ''}
    ${c.raw.length ? `<dt>Names as submitted</dt><dd>${esc(c.raw.join(' · '))}</dd>` : ''}
    ${c.countries.length ? `<dt>Sampled in</dt><dd>${esc(c.countries.join(', '))}</dd>` : ''}
    ${tissues.length ? `<dt>Tissues</dt><dd>${esc(tissues.slice(0, 12).join(', '))}${tissues.length > 12 ? '…' : ''}</dd>` : ''}
  </dl>
  <dl class="stats">
    <div><dt>genome assemblies</dt><dd>${asms.length}</dd></div>
    <div><dt>samples</dt><dd>${samples.length}</dd></div>
    <div><dt>sequencing runs</dt><dd>${runs.length + exps.length}</dd></div>
    <div><dt>raw sequence</dt><dd>${esc(gb(c.bases))}</dd></div>
  </dl>`;
  if (c.kind === 'unspecified') h += `<p class="warn">These samples were deposited without a clone or cultivar name, so they cannot be attributed to a clone.</p>`;
  if (asms.length) {
    h += `<h3>Genome assemblies</h3><div class="scroll"><table class="stack"><thead><tr><th>Assembly</th><th>Level</th><th class="n">Length</th><th class="n">Scaffold N50</th><th>Submitter</th><th>Released</th><th>Download</th></tr></thead><tbody>${
      asms.map(a => `<tr><td>${link(asmLink(a), a.acc)}<br><span class="sub">${esc(a.name)} · ${esc(a.src)}</span></td><td>${esc(a.level)}</td><td class="n">${a.length ? mb(a.length) : ''}</td><td class="n">${a.scaffoldN50 ? mb(a.scaffoldN50) : '—'}</td><td>${esc(a.submitter)}</td><td>${esc(a.date)}</td><td>${viewBtn(a)}<br>${a.ftp ? (a.src === 'NGDC' ? link(a.ftp, 'Genome FASTA') : link(a.ftp + '/', 'FASTA and annotation')) : ''}</td></tr>`).join('')
    }</tbody></table></div>`;
    const ka = asms.filter(a => a.seqs).sort((x, y) => isChromLevel(y) - isChromLevel(x) || y.refseq - x.refseq)[0];
    if (ka) h += `<h3>${isChromLevel(ka) ? 'Chromosomes' : 'Largest genome pieces'}</h3><p class="note small">${isChromLevel(ka)
      ? `The ${ka.seqs.chromosomes} chromosomes of ${esc(ka.acc)}, to scale. Tap one to open its sequence.`
      : `This genome is in ${fmt(ka.seqs.total)} pieces, not whole chromosomes. These are its 28 largest, to the same scale as Kan Yao's chromosomes.`}</p>${karyo(ka, 150)}<p><a href="#chromosomes">Compare with other durian genomes</a></p>`;
  }
  if (p) {
    h += `<h3>SSR DNA fingerprint</h3><p class="note small">Allele sizes (bp) at seven loci, from Siew et al. 2018.</p>${alleleGrid(p)}`;
    if (p.sharedWith.length) h += `<p class="warn">Same profile as ${p.sharedWith.map(id => `<a href="#${slug(id)}">${esc(fpBy[id].name)} (${esc(id)})</a>`).join(', ')}: these markers cannot tell them apart.</p>`;
    if (p.clonalCheck) h += p.clonalCheck.length
      ? `<p class="warn">Trees sold as ${esc(c.dnum || c.name)} at different nurseries differed at ${esc(p.clonalCheck.join(', '))}, so not every tree under this name is the same clone.</p>`
      : `<p class="note small">Trees sold as ${esc(c.dnum || c.name)} at several nurseries had identical profiles.</p>`;
    h += `<p><a href="#match" data-load="${esc(p.id)}">Compare this fingerprint against all clones</a></p>`;
  }
  if (samples.length) {
    h += `<h3>Samples and sequencing runs</h3>`;
    if (runs.length) h += `<div class="copyrow"><button type="button" data-copy="runtext">Copy ${runs.length} NCBI/ENA run accession${runs.length > 1 ? 's' : ''}</button><span class="sub">For download with SRA Toolkit: <code>prefetch</code> then <code>fasterq-dump</code>.</span></div><textarea id="runtext" class="sr" readonly>${esc(runs.join('\n'))}</textarea>`;
    if (exps.length) h += `<div class="copyrow"><button type="button" data-copy="exptext">Copy ${exps.length} NGDC experiment accession${exps.length > 1 ? 's' : ''}</button><span class="sub">Download from NGDC's GSA (ngdc.cncb.ac.cn/gsa), which lists the reads under each experiment.</span></div><textarea id="exptext" class="sr" readonly>${esc(exps.join('\n'))}</textarea>`;
    h += `<div class="scroll"><table class="stack"><thead><tr><th>Sample</th><th>Name given</th><th>Tissue</th><th>Location</th><th>Data</th><th>Runs</th><th class="n">Sequence</th><th>Submitter</th></tr></thead><tbody>${
      samples.map(s => `<tr><td>${link(sampleLink(s), s.acc)}<br><span class="sub">${esc(s.src)}${s.src === 'NCBI' && s.ngdc ? ' · also ' + link(ngdcSample(s.ngdc), s.ngdc) : ''}</span></td><td>${esc(s.raw)}${s.note ? `<br><span class="sub">${esc(s.note)}</span>` : ''}</td><td>${esc(s.tissue)}</td><td>${esc(s.geo)}</td><td>${esc(s.strategy.join(', ') || '—')}</td><td>${s.runs.length ? runLinks(s.runs) : s.exps.length ? expLinks(s.exps) : '—'}</td><td class="n">${s.bases ? esc(gb(s.bases)) : s.exps.length ? '<span class="sub">not listed</span>' : '—'}</td><td>${esc(s.owner)}</td></tr>`).join('')
    }</tbody></table></div>`;
    const projs = [...new Set(samples.flatMap(s => s.projects))];
    if (projs.length) h += `<p class="small">Projects: ${projs.map(pr => link(anyProjUrl(pr), pr)).join(', ')}</p>`;
  }
  v.innerHTML = h;
  for (const btn of v.querySelectorAll('[data-copy]')) btn.addEventListener('click', async () => {
    const t = $(btn.dataset.copy), msg = btn.nextElementSibling;
    try { await navigator.clipboard.writeText(t.value); msg.textContent = 'Copied. Paste into a text file, one accession per line.'; }
    catch { t.className = ''; t.style.width = '100%'; t.rows = 6; t.select(); msg.textContent = 'Copy from the box below.'; }
  });
  const ld = v.querySelector('[data-load]');
  if (ld) ld.addEventListener('click', () => { state.preset = ld.dataset.load; loadPreset(); });
}

/* ---------- fingerprint matcher ---------- */
const L = D.ssr.loci;
const opts = L.map((_, i) => [...new Set(D.ssr.profiles.flatMap(p => p.alleles[i]))].sort((a, b) => a - b));
$('fp').innerHTML = L.map((l, i) => `<fieldset><legend>${l}</legend>${[0, 1].map(j =>
  `<label><span class="sr">${l} allele ${j + 1}</span><select id="fp-${i}-${j}"><option value="">–</option>${opts[i].map(o => `<option>${o}</option>`).join('')}</select></label>`).join('')}</fieldset>`).join('');
$('preset').innerHTML = '<option value="">Choose…</option>' + D.ssr.profiles.map(p => `<option value="${esc(p.id)}">${esc(p.name === p.id ? p.id : p.name + ' (' + p.id + ')')}</option>`).join('');
const readFp = () => L.map((_, i) => [0, 1].map(j => $(`fp-${i}-${j}`).value).filter(Boolean).map(Number));
function writeFp(al) { L.forEach((_, i) => [0, 1].forEach(j => { $(`fp-${i}-${j}`).value = al?.[i]?.[j] ?? ''; })); }
function loadPreset() {
  const p = fpBy[state.preset];
  $('preset').value = p ? p.id : '';
  writeFp(p ? p.alleles : null);
  runMatch();
}
function shared(a, b) { const r = [...b]; let n = 0; for (const x of a) { const k = r.indexOf(x); if (k >= 0) { n++; r.splice(k, 1); } } return n; }
function runMatch() {
  const mine = readFp();
  state.fp = mine;
  const total = mine.reduce((t, a) => t + a.length, 0);
  if (!total) { $('ranks').innerHTML = ''; $('fpnote').textContent = 'Pick allele sizes above, or load a clone, to see matches.'; return; }
  const res = D.ssr.profiles.map(p => ({p, s: mine.reduce((t, a, i) => t + shared(a, p.alleles[i]), 0)})).sort((a, b) => b.s - a.s || a.p.id.localeCompare(b.p.id, 'en', {numeric: true}));
  const best = res[0].s;
  const tied = res.filter(r => r.s === best).length;
  $('fpnote').textContent = `${total} alleles entered. ` + (best === total
    ? (tied > 1 ? `${tied} clones match every allele, so these markers cannot separate them.` : 'One clone matches every allele.')
    : `No clone matches every allele; the closest shares ${best} of ${total}.`);
  $('ranks').innerHTML = res.slice(0, 10).map(({p, s}) => {
    const c = cloneById[p.id];
    return `<li class="${s === best ? 'top' : ''}"><a href="#${slug(c.id)}">${esc(p.name === p.id ? p.id : p.name + ' · ' + p.id)}</a><span class="bar"><i style="width:${(100 * s / total).toFixed(1)}%"></i></span><span class="n">${s}/${total}</span></li>`;
  }).join('');
}
$('fp').addEventListener('change', () => { $('preset').value = ''; state.preset = ''; runMatch(); });
$('preset').addEventListener('change', e => { state.preset = e.target.value; loadPreset(); });
$('clear').addEventListener('click', () => { state.preset = ''; loadPreset(); });

const mode = L.map((_, i) => { const m = {}; D.ssr.profiles.forEach(p => { const k = p.alleles[i].join('/'); m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; });
const groupMark = {}; let gm = 0; const marks = ['●', '▲', '■'];
D.ssr.profiles.forEach(p => { if (p.sharedWith.length && !groupMark[p.id]) { const m = marks[gm++]; [p.id, ...p.sharedWith].forEach(x => groupMark[x] = m); } });
$('fptab').innerHTML = `<thead><tr><th>Clone</th>${L.map(l => `<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>${D.ssr.profiles.map(p =>
  `<tr><td><a href="#${slug(p.id)}">${esc(p.id)}</a> <span class="sub">${p.name !== p.id ? esc(p.name) : ''}</span></td>${p.alleles.map((a, i) => { const k = a.join('/'); return `<td class="${k !== mode[i] ? 'd' : ''}">${k}</td>`; }).join('')}<td>${groupMark[p.id] || ''}</td></tr>`).join('')}</tbody>`;
$('primers').innerHTML = `<thead><tr><th>Locus</th><th>Forward 5′→3′</th><th>Reverse 5′→3′</th><th>Source</th></tr></thead><tbody>${L.map(l => {
  const [f, r, g] = D.ssr.primers[l];
  return `<tr><td>${l}</td><td><code>${f}</code></td><td><code>${r}</code></td><td>${link(`${NCBI}/nuccore/${g}`, g)}</td></tr>`;
}).join('')}</tbody>`;

/* ---------- genomes ---------- */
const maxLen = Math.max(...D.assemblies.map(a => a.length || 0));
const maxN50 = Math.max(...D.assemblies.map(a => a.scaffoldN50 || 0));
$('ghead').textContent = `${D.assemblies.length} genome assemblies, ${D.assemblies.filter(a => a.date >= '2024').length} of them since 2024`;
const asmLabel = a => a.organism === 'Durio zibethinus' ? (cloneById[a.clone]?.name || a.cultivar) : a.organism;
$('gbars').innerHTML = `<div class="legend"><span><i></i>Assembly length</span><span><i class="s"></i>Scaffold N50</span></div>` + D.assemblies.map(a =>
  `<div class="row"><div><b><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></b><small>${esc(a.acc)} · ${esc(a.src)} · ${esc(a.level)} · ${esc(a.date.slice(0, 4))}</small></div>
   <div class="bars"><div><i style="width:calc(${(75 * a.length / maxLen).toFixed(1)}% )"></i>${esc(mb(a.length))}</div><div class="s">${a.scaffoldN50 ? `<i style="width:${Math.max(0.5, 75 * a.scaffoldN50 / maxN50).toFixed(1)}%"></i>${esc(mb(a.scaffoldN50))}` : '<span class="sub">N50 not listed by NGDC</span>'}</div></div></div>`).join('');
$('gtab').innerHTML = `<thead><tr><th>Clone</th><th>Assembly</th><th>Level</th><th>Submitter</th><th class="n">Contig N50</th><th>Archive</th><th>View and download</th></tr></thead><tbody>${D.assemblies.map(a =>
  `<tr><td><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></td><td>${link(asmLink(a), a.acc)}${a.refseq ? ' <span class="tag g">RefSeq</span>' : ''}</td><td>${esc(a.level)}</td><td>${esc(a.submitter)}</td><td class="n">${a.contigN50 ? esc(a.contigN50 >= 1e6 ? mb(a.contigN50) : fmt(a.contigN50) + ' bp') : '—'}</td><td>${esc(a.src)}</td><td>${viewBtn(a)} ${a.ftp ? link(a.src === 'NGDC' ? a.ftp : a.ftp + '/', 'Files') : ''}</td></tr>`).join('')}</tbody>`;

/* ---------- chromosomes ---------- */
const seqAsms = D.assemblies.filter(a => a.seqs);
const scaleMax = Math.max(...seqAsms.map(a => a.seqs.top[0]?.[2] || 0));
const isChromLevel = a => a.seqs.chromosomes >= 10;
const asmName = a => {
  const n = asmLabel(a);
  return seqAsms.filter(b => asmLabel(b) === n).length > 1 ? `${n} (${a.acc})` : n;
};
function viewBtn(a) {
  return (browsable(a) ? `<a class="btnlink" href="#browser" data-browse="${esc(a.acc)}">Browse DNA here</a>` : '') + (a.viewer
    ? `<a class="btnlink" href="${esc(a.viewer)}" target="_blank" rel="noopener">View in genome browser</a>`
    : `<a class="btnlink" href="${esc(asmLink(a))}" target="_blank" rel="noopener">Assembly page</a>`);
}
function karyo(a, H = 220, n = 28) {
  const q = a.seqs, chrom = isChromLevel(a);
  const items = chrom
    ? q.top.filter(t => t[0]).sort((x, y) => (+x[0] || 99) - (+y[0] || 99))
    : q.top.slice(0, n);
  const shown = items.reduce((t, x) => t + x[2], 0);
  const share = shown / q.nuclearLength;
  const rest = q.total - items.length - q.organelles.length;
  const tick = (H * 10e6 / scaleMax).toFixed(2);
  const ticks = [0, 10, 20, 30, 40].filter(m => m * 1e6 <= scaleMax)
    .map(m => `<span style="bottom:${(100 * m * 1e6 / scaleMax).toFixed(2)}%">${m} Mb</span>`).join('');
  const bars = items.map((t, i) => {
    const label = chrom ? `Chromosome ${t[0]}` : `Piece ${i + 1} (scaffold)`;
    const inApp = (a.ucsc || (a.local && t[2] >= a.local.minLen)) && t[4];
    return `<a class="chr${chrom ? '' : ' pc'}" style="height:${(100 * t[2] / scaleMax).toFixed(2)}%" ${inApp ? `href="#browser" data-browse="${esc(a.acc)}" data-locus="${esc(t[4])}"` : `href="${NCBI}/nuccore/${esc(t[1])}" target="_blank" rel="noopener"`} title="${esc(label)}: ${esc(mb(t[2]))}, GC ${esc(t[3])}% · ${esc(t[1])}" aria-label="${esc(label)}, ${esc(mb(t[2]))}"></a>`;
  }).join('');
  const labels = items.map((t, i) => `<span>${esc(chrom ? t[0] : i + 1)}</span>`).join('');
  const what = chrom
    ? `${items.length} chromosomes hold ${(100 * share).toFixed(1)}% of the assembled DNA; ${fmt(rest)} small unplaced pieces hold the rest.`
    : `Largest ${items.length} of ${fmt(q.total)} pieces, holding ${(100 * share).toFixed(0)}% of the assembled DNA. The other ${fmt(rest)} pieces are too small to draw.`;
  const org = q.organelles.map(o => `${o[0].toLowerCase()} genome ${fmt(o[2])} bp`).join(', ');
  return `<div class="kwrap"><div class="karyo" style="--kh:${H}px;--tick:${tick}px"><div class="ax">${ticks}</div>${bars}</div><div class="klabels">${labels}</div></div>
    <div class="kcov${chrom ? '' : ' pc'}" title="Share of the genome in the bars shown"><i style="width:${(100 * share).toFixed(1)}%"></i></div>
    <p class="kcap">${esc(what)}${org ? ' Also: ' + esc(org) + '.' : ''}</p>`;
}
const DEFAULT_G = ['GCF_047325235.1', 'GCF_002303985.1', 'GCA_027921585.1'];
state.gshow = DEFAULT_G.filter(x => seqAsms.some(a => a.acc === x));
$('gchips').innerHTML = seqAsms.map(a => `<button type="button" data-g="${esc(a.acc)}">${esc(asmName(a))}</button>`).join('');
function renderKaryos() {
  for (const b of $('gchips').children) b.setAttribute('aria-pressed', state.gshow.includes(b.dataset.g));
  const list = seqAsms.filter(a => state.gshow.includes(a.acc))
    .sort((x, y) => isChromLevel(y) - isChromLevel(x) || state.gshow.indexOf(x.acc) - state.gshow.indexOf(y.acc));
  $('karyos').innerHTML = list.map(a => `<div class="kblock"><div class="khead"><b><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></b>
    <span>${esc(a.acc)} · ${isChromLevel(a) ? 'chromosome-level' : 'scaffold pieces, not chromosomes'} · ${esc(mb(a.length))} · ${esc(a.date.slice(0, 4))}</span></div>
    ${karyo(a)}<p>${viewBtn(a)}</p></div>`).join('') || '<p class="note">Pick a genome above.</p>';
}
$('gchips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const g = b.dataset.g;
  state.gshow = state.gshow.includes(g) ? state.gshow.filter(x => x !== g) : [...state.gshow, g];
  renderKaryos();
});

/* ---------- built-in genome browser (igv.js; UCSC GenArk files, or files on this site for Monthong) ---------- */
const IGV_SRC = 'https://cdn.jsdelivr.net/npm/igv@3.8.10/dist/igv.min.js';
const UCSC = 'https://hgdownload.soe.ucsc.edu/hubs/';
function browsable(a) { return !!(a.ucsc || a.local); }
const bAsms = D.assemblies.filter(browsable);
const bStart = a => (a.ucsc || a.local).start;
let igvBrowser = null, igvLoading = null, bGenome = null;
state.bg = state.bg || bAsms[0]?.acc;
$('bg').innerHTML = bAsms.map(a => `<option value="${esc(a.acc)}">${esc(asmLabel(a))} (${esc(a.acc)})</option>`).join('');
function seqOptions(a) {
  const chrom = isChromLevel(a);
  const items = chrom ? a.seqs.top.filter(t => t[0]).sort((x, y) => (+x[0] || 99) - (+y[0] || 99)) : a.seqs.top.slice(0, 28);
  return '<option value="">Choose…</option>' + items.map((t, i) =>
    `<option value="${esc(t[4])}">${chrom ? 'Chromosome ' + esc(t[0]) : 'Piece ' + (i + 1)} · ${esc(mb(t[2]))}</option>`).join('');
}
function genomeConfig(a) {
  if (a.local) {
    const l = a.local, base = l.dir + '/';
    return {
      genome: {id: a.acc, name: `${asmLabel(a)} (${a.acc})`, twoBitURL: base + 'genome.2bit', chromSizesURL: base + 'chrom.sizes'},
      locus: l.start,
      tracks: [
        {name: 'GC content (1 kb windows)', type: 'wig', format: 'bigwig', url: base + 'gc.bw', color: '#c2410c', height: 40},
        {name: 'Repeats (soft-masked in NCBI)', type: 'annotation', format: 'bigbed', url: base + 'repeats.bb', displayMode: 'COLLAPSED', color: '#8a7a3a'}
      ]
    };
  }
  const u = a.ucsc, base = UCSC + u.dir + '/';
  return {
    genome: {id: a.acc, name: `${asmLabel(a)} (${a.acc})`, twoBitURL: base + a.acc + '.2bit',
      chromSizesURL: base + a.acc + '.chrom.sizes.txt', chromAliasBbURL: base + a.acc + '.chromAlias.bb'},
    locus: u.start,
    tracks: [
      {name: 'Genes (NCBI RefSeq)', type: 'annotation', format: 'bigbed', url: `${base}bbi/${u.name}.ncbiRefSeq.bb`,
        searchTrix: `${base}ixIxx/${u.name}.ncbiRefSeq.ix`, displayMode: 'EXPANDED', color: '#4a5716', height: 160},
      {name: 'GC content', type: 'wig', format: 'bigwig', url: `${base}bbi/${u.name}.${u.gc}.bw`, color: '#c2410c', height: 40},
      {name: u.repLabel, type: 'annotation', format: 'bigbed', url: `${base}bbi/${u.name}.${u.rep}.bb`, displayMode: 'COLLAPSED', color: '#8a7a3a'}
    ]
  };
}
/* Gene name -> transcript ID, via UCSC's sorted .ix and our finer .ixx (tools/make_ixx.py):
   UCSC's own .ixx is too coarse for igv.js to find most gene IDs. */
const ixxCache = {};
async function geneToTranscript(a, q) {
  const w = q.toLowerCase();
  if (!/^[a-z0-9_.\-]+$/.test(w)) return null;
  const idx = await (ixxCache[a.acc] ||= fetch(`ixx/${a.acc}.ixx`).then(r => r.text())
    .then(t => t.trim().split('\n').map(l => [l.slice(0, -10), parseInt(l.slice(-10), 16)])));
  let start = 0;
  for (const [k, v] of idx) { if (k < w) start = v; else break; }
  const r = await fetch(`${UCSC}${a.ucsc.dir}/ixIxx/${a.ucsc.name}.ncbiRefSeq.ix`, {headers: {Range: `bytes=${start}-${start + 65535}`}});
  for (const line of (await r.text()).split('\n')) {
    const [k, first] = line.split(' ');
    if (k === w && first) return first.split(',')[0];
    if (k > w) break;
  }
  return null;
}
const geneExample = a => a.acc === 'GCF_047325235.1' ? 'GLT1' : 'LOC111300001';
/* Install as an app: Android/desktop Chrome offer a prompt; iPhone needs Share > Add to Home Screen.
   The button hides once the app is installed: remembered on this device when installing or when the
   app is opened from its icon, and asked of Chrome (getInstalledRelatedApps). Safari can't tell, so
   on iPhone an "I've installed it" link hides it for good. */
{
  const KEY = 'durian-installed';
  const inApp = () => ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay']
    .some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const remembered = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const markInstalled = () => { try { localStorage.setItem(KEY, '1'); } catch {} $('install').hidden = true; };
  const offer = () => { if (!inApp() && !remembered()) $('install').hidden = false; };
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;
  if (inApp()) markInstalled();
  else if (ios) { offer(); $('idone').hidden = false; }
  navigator.getInstalledRelatedApps?.().then(apps => { if (apps.length) markInstalled(); }).catch(() => {});
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    try { localStorage.removeItem(KEY); } catch {}   // Chrome only offers this when the app is not installed
    offer();
  });
  addEventListener('appinstalled', () => { deferred = null; markInstalled(); });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', e => { if (e.matches) markInstalled(); });
  $('ibtn').addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      const {outcome} = await deferred.userChoice.catch(() => ({}));
      if (outcome === 'accepted') markInstalled();
      deferred = null;
    } else $('ihint').hidden = false;
  });
  $('idone').addEventListener('click', markInstalled);
}
/* Phone caching (sw.js): app files, igv.js and every genome piece viewed are saved on the device. */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
async function showSaved() {
  if (!window.caches || !navigator.serviceWorker) return;
  try {
    if (!(await caches.has('durian-dna-v1'))) { $('bcache').hidden = true; return; }
    const c = await caches.open('durian-dna-v1');
    let bytes = 0;
    for (const k of await c.keys()) bytes += +((await c.match(k))?.headers.get('Content-Length')) || 0;
    $('bsaved').textContent = bytes
      ? `${(bytes / 1e6).toFixed(1)} MB of genome data you viewed is saved on this device, so it opens faster next time (up to 60 MB, kept 30 days).`
      : 'Genome data you view is saved on this device, so it opens faster next time (up to 60 MB, kept 30 days).';
    $('bcache').hidden = false;
  } catch { $('bcache').hidden = true; }
}
$('bclear').addEventListener('click', async () => {
  await caches.delete('durian-dna-v1').catch(() => {});
  $('bsaved').textContent = 'Saved genome data cleared.';
});
/* The Monthong 2bit is stored in chunks; sw.js joins them, so it must control the page first. */
async function swReady() {
  const sw = navigator.serviceWorker;
  if (!sw) throw new Error('no service worker support');
  if (sw.controller) return;
  await sw.register('sw.js');
  await Promise.race([
    new Promise(ok => { if (sw.controller) ok(); else sw.addEventListener('controllerchange', ok, {once: true}); }),
    new Promise((_, fail) => setTimeout(() => fail(new Error('service worker timeout')), 15000))
  ]);
}
function loadIgvLib() {
  if (window.igv) return Promise.resolve();
  return igvLoading ||= new Promise((ok, fail) => {
    const sc = document.createElement('script'); sc.src = IGV_SRC; sc.onload = ok; sc.onerror = () => fail(new Error('script'));
    document.head.appendChild(sc);
  });
}
/* Spinner on the status line and over the browser while data loads; after 6 s, say the connection is slow. */
let busyToken = 0, busyTimer = 0;
function busy(msg) {
  const tok = ++busyToken;
  clearTimeout(busyTimer);
  $('bstatus').innerHTML = `<span class="spin" aria-hidden="true"></span><span class="bmsg">${esc(msg)}</span><span class="bslow"></span>`;
  $('gview').parentElement.classList.add('busy');
  $('gview').setAttribute('aria-busy', 'true');
  busyTimer = setTimeout(() => {
    if (tok === busyToken) $('bstatus').querySelector('.bslow').textContent = ' The connection seems slow; this can take up to half a minute.';
  }, 6000);
  return tok;
}
function done(tok, msg, html) {
  if (tok !== busyToken) return;
  setTimeout(showSaved, 2500);
  clearTimeout(busyTimer);
  $('gview').parentElement.classList.remove('busy');
  $('gview').removeAttribute('aria-busy');
  if (html) $('bstatus').innerHTML = html; else $('bstatus').textContent = msg;
}
async function openBrowser(acc, locus) {
  const a = bAsms.find(x => x.acc === acc) || bAsms[0];
  if (!a) return;
  state.bg = a.acc; $('bg').value = a.acc;
  const tok = busy(window.igv ? `Loading ${asmLabel(a)}…` : 'Loading the genome browser…');
  try {
    await loadIgvLib();
    if (!igvBrowser || bGenome !== a.acc) {
      if (busyToken === tok) $('bstatus').querySelector('.bmsg').textContent = `Loading ${asmLabel(a)}…`;
      if (a.local) await swReady();
      $('bseq').innerHTML = seqOptions(a);
      const cfg = genomeConfig(a);
      if (locus) cfg.locus = locus;
      if (igvBrowser) { igv.removeBrowser(igvBrowser); igvBrowser = null; }
      igvBrowser = await igv.createBrowser($('gview'), cfg);
      bGenome = a.acc;
      $('bq').placeholder = a.local ? 'Position, e.g. ' + a.local.start.split(':')[0] : 'Gene or position, e.g. ' + geneExample(a);
    } else if (locus) await igvBrowser.search(locus);
    done(tok, a.local
      ? `${asmLabel(a)} genome (${a.acc}): its ${a.local.seqCount} scaffold pieces of 100 kb or more, ${mb(a.local.seqLen)} of ${mb(a.seqs.nuclearLength)}. No genes have been annotated for this assembly. Data: NCBI, served from this site.`
      : `${asmLabel(a)} genome (${a.acc}), ${isChromLevel(a) ? a.seqs.chromosomes + ' chromosomes' : fmt(a.seqs.total) + ' scaffold pieces'}. Data: UCSC Genome Browser.`);
  } catch (e) {
    console.error('genome browser:', e);
    done(tok, '', `The genome browser couldn't load here. This page may block data from other websites (the claude.ai copy does); it works on the <a href="https://stanleywoosweeleong.github.io/DurianDNA/#browser" target="_blank" rel="noopener">live site</a>${a.ucsc ? `, and the same genome opens in the <a href="https://genome.ucsc.edu/h/${esc(a.acc)}" target="_blank" rel="noopener">UCSC Genome Browser</a>` : ''}.`);
  }
}
$('bg').addEventListener('change', e => openBrowser(e.target.value));
$('bseq').addEventListener('change', e => { if (e.target.value) openBrowser(state.bg, e.target.value); });
$('bform').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('bq').value.trim(), st = $('bstatus'), btn = $('bform').querySelector('button');
  if (!q) return;
  if (!igvBrowser) { st.textContent = 'The genome is still loading, try again in a moment.'; return; }
  btn.disabled = true; const tok = busy(`Looking for ${q}…`);
  const a = bAsms.find(x => x.acc === state.bg);
  const tx = q.includes(':') || !a.ucsc ? null : await geneToTranscript(a, q).catch(() => null);
  const found = await igvBrowser.search(tx || q).catch(() => false);
  btn.disabled = false;
  done(tok, found ? `Showing ${q} in ${asmLabel(a)}. Zoom out with the minus button to see its neighbours.`
    : a.local ? `Nothing found for "${q}". ${asmLabel(a)} has no gene annotation, so only positions work, like ${bStart(a)}.`
    : `Nothing found for "${q}". Try a gene like ${geneExample(a)}, or a position like ${bStart(a)}.`);
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-browse]'); if (!t) return;
  state.bpend = {g: t.dataset.browse, locus: t.dataset.locus || ''};
});

/* ---------- projects ---------- */
const projSamples = {};
D.samples.forEach(s => s.projects.forEach(p => { (projSamples[p] ||= []).push(s); }));
function renderProjects() {
  const q = $('pq').value.trim().toLowerCase();
  const rows = D.projects.filter(p => !q || (p.acc + ' ' + p.title + ' ' + p.desc).toLowerCase().includes(q))
    .map(p => ({p, s: projSamples[p.acc] || projSamples[p.mirror] || []})).sort((a, b) => b.s.length - a.s.length);
  $('ptab').innerHTML = `<thead><tr><th>Project</th><th>Title</th><th>Archive</th><th class="n">Samples</th><th>Clones</th></tr></thead><tbody>${rows.map(({p, s}) => {
    const cl = [...new Set(s.map(x => x.clone))].map(id => cloneById[id]).filter(c => c && c.kind !== 'unspecified');
    const arch = p.src === 'NGDC' ? 'NGDC' + (p.mirror ? `, mirrored in NCBI as ${p.mirror}` : '') : p.mirrorOf ? `NCBI mirror of NGDC ${p.mirrorOf}` : 'NCBI';
    return `<tr><td>${link(anyProjUrl(p.acc), p.acc)}</td><td>${esc(p.title)}${p.cras?.length ? `<br><span class="sub">GSA: ${p.cras.map(c => link(`${NGDC}/gsa/browse/${c}`, c)).join(', ')}</span>` : ''}</td><td>${esc(arch)}</td><td class="n">${s.length || ''}</td><td>${cl.slice(0, 8).map(c => `<a href="#${slug(c.id)}">${esc(c.name)}</a>`).join(', ')}${cl.length > 8 ? ` +${cl.length - 8}` : ''}</td></tr>`;
  }).join('')}</tbody>`;
}
$('pq').addEventListener('input', renderProjects);

/* ---------- sources ---------- */
$('refs').innerHTML = [
  ['NCBI Entrez: Durio BioSamples, SRA, BioProjects and Assemblies', `${NCBI}/biosample/?term=Durio%5Borgn%5D`],
  ['Siew et al. 2018. Genetic variation and DNA fingerprinting of durian types in Malaysia using SSR markers. PeerJ 6:e4266', 'https://peerj.com/articles/4266/'],
  ['Teh et al. 2017. The draft genome of tropical fruit durian (Durio zibethinus). Nature Genetics 49:1633', 'https://www.nature.com/articles/ng.3972'],
  ['Chromosome-scale haploid genome assembly of Durio zibethinus KanYao. Scientific Data 2025', 'https://www.nature.com/articles/s41597-025-04656-y'],
  ['Crowning the King of Fruits: population structure and relatedness in Malaysian durians. bioRxiv 2025 (preprint)', 'https://www.biorxiv.org/content/10.1101/2025.10.29.685476v1'],
  ['NCBI Datasets API: sequence lengths of every durian assembly (used for the chromosome pictures)', 'https://www.ncbi.nlm.nih.gov/datasets/docs/v2/'],
  ['UCSC Genome Browser GenArk hubs: genome sequence, NCBI RefSeq genes, GC content and repeats for Musang King and Kan Yao (used by Browse DNA)', 'https://hgdownload.soe.ucsc.edu/hubs/'],
  ['NCBI GenBank GCA_027921585.1: Monthong genome FASTA, converted for Browse DNA by tools/build_monthong.py', 'https://www.ncbi.nlm.nih.gov/datasets/genome/GCA_027921585.1/'],
  ['igv.js genome browser (Robinson et al. 2023, Bioinformatics 39:btac830)', 'https://github.com/igvteam/igv.js'],
  ['NGDC / CNCB (China): BioProject, BioSample, GSA and Genome Warehouse records for durian', `${NGDC}/bioproject/browse/PRJCA027184`],
  ['Genomic resequencing reveals genetic diversity, population structure, and core collection of durian germplasm. Communications Biology 2025 (data: PRJCA041512)', 'https://doi.org/10.1038/s42003-025-08715-3'],
  ['The development of a core SSR marker set for DNA fingerprinting in durian. Horticulturae 2026', 'https://www.mdpi.com/2311-7524/12/9/1145']
].map(([t, u]) => `<li>${link(u, t)}</li>`).join('');
$('gen').textContent = `Database snapshot taken ${D.generated}. Re-run tools/fetch_ncbi.py, tools/fetch_ngdc.py, tools/fetch_chromosomes.py, tools/build_data.py, tools/make_ixx.py and tools/build_monthong.py to refresh.`;

/* ---------- routing ---------- */
const VIEWS = ['clones', 'clone', 'match', 'genomes', 'chromosomes', 'browser', 'projects', 'sources'];
function route() {
  const h = location.hash.slice(1);
  let v = VIEWS.includes(h) ? h : 'clones';
  const c = h.startsWith('clone-') && cloneBySlug[h];
  if (c) { v = 'clone'; renderClone(c); }
  VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
  const tab = '#' + (v === 'clone' ? 'clones' : v);
  for (const a of $('tabs').children) a.getAttribute('href') === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (c) $('v-clone').scrollIntoView({block: 'start'});
  if (v === 'browser') { const p = state.bpend; state.bpend = null; openBrowser(p?.g || state.bg, p?.locus); }
}
addEventListener('hashchange', route);

addEventListener('claude:export', e => e.detail.setRows('#list', filtered().map(c => ({
  Clone: c.name, 'D-number': c.dnum || '', Kind: KIND_ONE[c.kind], 'Also called': c.aliases.join(', '),
  Samples: c.samples.length, Runs: c.runs, Sequence: gb(c.bases), Genomes: c.assemblies.join(', '),
  'SSR fingerprint': c.fingerprint ? 'yes' : '', Archives: c.sources.join(', '), Link: location.href.split('#')[0] + '#' + slug(c.id)
}))));

function start(saved) {
  Object.assign(state, saved || {});
  $('q').value = state.q; $('sort').value = state.sort;
  renderList(); renderProjects(); renderKaryos();
  if (Array.isArray(saved?.fp) && !state.preset) { writeFp(saved.fp); runMatch(); } else loadPreset();
  route();
}
window.claude?.hot?.snapshot?.(() => state);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
