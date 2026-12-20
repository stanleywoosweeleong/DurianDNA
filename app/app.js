{
const D = window.DURIAN_DATA;
const $ = id => document.getElementById(id);
const I18N = window.DURIAN_I18N, t = I18N.t, th = I18N.th;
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
/* ---------- in-app detail cards ----------
   Sample, run, assembly and project numbers open a card with what this app already holds about them
   (from the database snapshot), so most taps stay in the app. Each card keeps one small link to the
   archive's own page for anyone who needs more; big downloads stay in the researchers' section. */
const sampleByNgdc = Object.fromEntries(D.samples.filter(s => s.ngdc).map(s => [s.ngdc, s]));
const runOwner = {};
D.samples.forEach(s => { s.runs.forEach(r => { runOwner[r] = s; }); s.exps.forEach(x => { runOwner[x[0]] = s; }); });
const projBy = Object.fromEntries(D.projects.map(p => [p.acc, p]));
const findSample = a => sampleBy[a] || sampleByNgdc[a];
/* A number that opens its card; the outside address stays as href, used only if the card can't be built. */
const cardLink = (kind, id, href) => `<a href="${esc(href)}" target="_blank" rel="noopener" data-card="${kind}:${esc(id)}">${esc(id)}</a>`;
const cloneA = id => { const c = cloneById[id]; return c && c.kind !== 'unspecified' ? `<a href="#${slug(c.id)}">${esc(c.name)}</a>` : ''; };
const cRow = (k, html) => html ? `<dt>${esc(t(k))}</dt><dd>${html}</dd>` : '';
/* Archives fill empty fields with phrases like "missing: ..." or "not collected"; those say nothing, so they are left out. */
const realVal = v => v && !/^\s*(missing|not (collected|provided|applicable|available)|unknown|n\/?a|none)\b/i.test(v) ? v : '';
const cTxt = (k, v) => cRow(k, realVal(v) ? esc(v) : '');
const cardFoot = (href, db) => `<p class="note small">${esc(t('c.snapshot', {d: D.generated}))}</p>` +
  (href ? `<p class="note small">${link(href, t('c.open', {db}))}</p>` : '');
function sampleCard(s, mark) {
  const list = (ids, url) => ids.map(x => x === mark ? `<b>${esc(x)}</b>` : esc(x)).join(', ');
  const runs = s.runs.length ? list(s.runs) : s.exps.length ? list(s.exps.map(x => x[0])) : '';
  return `<h2>${esc(t('c.sample'))} ${esc(s.acc)}</h2><dl class="kv">` +
    cRow('th.clone', cloneA(s.clone)) + cTxt('th.nameGiven', s.raw) + cTxt('c.title', s.title !== s.raw ? s.title : '') +
    cTxt('th.tissue', s.tissue) + cTxt('th.location', s.geo) + cTxt('n.organism', s.organism) +
    cTxt('th.data', s.strategy.join(', ')) + cTxt('c.platform', (s.platform || []).join(', ')) +
    cRow('th.runs', runs) + cTxt('th.sequence', s.bases ? gb(s.bases) : '') +
    cTxt('th.submitter', s.owner) + cTxt('th.released', s.date) +
    cRow('c.projects', s.projects.map(p => projBy[p] ? cardLink('p', p, anyProjUrl(p)) : esc(p)).join(', ')) +
    cRow('c.sameIn', s.src === 'NCBI' && s.ngdc ? esc(s.ngdc) + ' (NGDC)' : '') +
    `</dl>` + cardFoot(sampleLink(s), s.src === 'NGDC' ? 'NGDC' : s.acc.startsWith('SAMN') ? 'NCBI' : 'EBI');
}
function asmCard(a) {
  const q = a.seqs;
  return `<h2>${esc(t('c.assembly'))} ${esc(a.acc)}</h2><dl class="kv">` +
    cRow('th.clone', cloneA(a.clone) || esc(a.organism)) + cTxt('f.name', a.name) + cTxt('th.level', level(a.level)) +
    cTxt('th.length', a.length ? mb(a.length) : '') + cTxt('th.n50', a.scaffoldN50 ? mb(a.scaffoldN50) : '') +
    cTxt('th.contigN50', a.contigN50 ? (a.contigN50 >= 1e6 ? mb(a.contigN50) : fmt(a.contigN50) + ' bp') : '') +
    cTxt('c.pieces', q ? (isChromLevel(a) ? t('c.chromN', {n: q.chromosomes}) : fmt(q.total)) : '') +
    cTxt('c.tech', a.tech) + cTxt('th.submitter', a.submitter) + cTxt('th.released', a.date) +
    cRow('c.sample', a.biosample ? (findSample(a.biosample) ? cardLink('s', a.biosample, sampleLink(findSample(a.biosample))) : esc(a.biosample)) : '') +
    cRow('th.project', a.project ? (projBy[a.project] ? cardLink('p', a.project, anyProjUrl(a.project)) : esc(a.project)) : '') +
    cTxt('c.refseq', a.refseq ? t('c.yes') : '') + `</dl>` +
    (browsable(a) ? `<p><a class="btnlink" href="#browser" data-browse="${esc(a.acc)}">${esc(t('btn.browseHere'))}</a></p>` : '') +
    cardFoot(asmLink(a), a.src);
}
function projCard(p) {
  const s = projSamples[p.acc] || projSamples[p.mirror] || [];
  const cl = [...new Set(s.map(x => x.clone))].map(cloneA).filter(Boolean);
  return `<h2>${esc(t('th.project'))} ${esc(p.acc)}</h2><dl class="kv">` +
    cTxt('th.title', p.title) + cTxt('c.desc', p.desc && p.desc !== p.title ? p.desc : '') + cTxt('th.submitter', /^Durio\b/.test(p.org || '') ? '' : p.org) +
    cTxt('th.released', p.date) + cTxt('th.archive', p.src) +
    cRow('c.sameIn', p.mirror ? esc(p.mirror) : p.mirrorOf ? esc(p.mirrorOf) : '') +
    cTxt('th.samples', s.length ? String(s.length) : '') + cRow('th.clones', cl.slice(0, 20).join(', ') + (cl.length > 20 ? ' ' + esc(t('more', {n: cl.length - 20})) : '')) +
    cTxt('c.gsa', (p.cras || []).join(', ')) + `</dl>` + cardFoot(anyProjUrl(p.acc), p.src);
}
function cardFor(kind, id) {
  if (kind === 's') { const s = findSample(id); return s && sampleCard(s); }
  if (kind === 'r') { const s = runOwner[id]; return s && sampleCard(s, id); }
  if (kind === 'a') { const a = asmBy[id]; return a && asmCard(a); }
  if (kind === 'p') { const p = projBy[id]; return p && projCard(p); }
  return '';
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-card]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const [kind, ...rest] = a.dataset.card.split(':'), h = cardFor(kind, rest.join(':'));
  if (!h) return;                                    // nothing held for it: the link opens the archive as before
  e.preventDefault();
  showFeat(h);
});
const cloneBySlug = Object.fromEntries(D.clones.map(c => [slug(c.id), c]));
const cloneById = Object.fromEntries(D.clones.map(c => [c.id, c]));
const maxBases = Math.max(...D.clones.filter(c => c.kind !== 'unspecified').map(c => c.bases));
const KINDS = ['all', 'registered', 'cultivar', 'accession', 'species', 'unspecified'];
const kindOne = k => t('one.' + k);
const AVAILS = ['genome', 'fp', 'WGS', 'RNA-Seq', 'reads', 'ngdc'];
const level = l => I18N.keys['level.' + l] ? t('level.' + l) : l;
const state = {q: '', kind: 'all', avail: [], sort: 'data', fp: null, preset: 'D197'};

/* ---------- headline figures ---------- */
const totalRuns = D.samples.reduce((t, s) => t + (s.runs.length || s.exps.length), 0);
const totalBases = D.samples.reduce((t, s) => t + s.bases, 0);
const named = D.clones.filter(c => c.kind === 'registered' || c.kind === 'cultivar').length;
function renderFigs() {
  $('figs').innerHTML = [
    [named, 'fig.named'],
    [D.assemblies.length, 'fig.asm'],
    [D.ssr.profiles.length, 'fig.fp'],
    [fmt(D.samples.length), 'fig.samples'],
    [fmt(totalRuns), 'fig.runs'],
    [gb(totalBases), 'fig.bases']
  ].map(([v, k]) => `<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`).join('');
}

/* ---------- clone list ---------- */
const hasAvail = (c, a) => a === 'genome' ? c.assemblies.length > 0 : a === 'fp' ? !!c.fingerprint : a === 'reads' ? c.runs > 0 : a === 'ngdc' ? c.sources.includes('NGDC') : c.strategies.some(x => x.toLowerCase().endsWith(a.toLowerCase()));
function renderFilters() {
  $('kinds').innerHTML = KINDS.map(k => {
    const n = k === 'all' ? D.clones.length : D.clones.filter(c => c.kind === k).length;
    return `<button type="button" data-k="${k}">${esc(t('kind.' + k))} <span class="sub">${n}</span></button>`;
  }).join('');
  $('avail').innerHTML = AVAILS.map(k => `<button type="button" data-a="${k}">${esc(t('avail.' + k))}</button>`).join('');
}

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
  /* Samples with no clone named are not a clone: always listed last. */
  return [...out.filter(c => c.kind !== 'unspecified'), ...out.filter(c => c.kind === 'unspecified')];
}
function card(c) {
  const sub = [c.dnum && c.dnum !== c.name ? c.dnum : '', kindOne(c.kind), c.origin].filter(Boolean).join(' · ');
  const tags = [
    c.assemblies.length ? `<span class="tag g">${esc(c.assemblies.length > 1 ? t('card.genomes', {n: c.assemblies.length}) : t('card.genome'))}</span>` : '',
    c.fingerprint ? `<span class="tag f">${esc(t('tag.fp'))}</span>` : '',
    ...c.strategies.filter(s => s !== 'Genome assembly' && s !== 'SSR fingerprint').map(s => `<span class="tag">${esc(s)}</span>`),
    c.sources.includes('NGDC') ? '<span class="tag">NGDC</span>' : ''
  ].join('');
  const w = c.bases ? Math.max(2, 100 * Math.log10(1 + c.bases / 1e8) / Math.log10(1 + maxBases / 1e8)) : 0;
  const counts = [c.samples.length && t('n.samples', {n: c.samples.length}), c.runs && t('n.runs', {n: c.runs}), c.bases && gb(c.bases)].filter(Boolean).join(' · ') || t('card.fpOnly');
  return `<a class="card" href="#${slug(c.id)}">
    <b>${esc(c.name)}</b>
    <span class="sub">${esc(sub)}</span>
    ${c.aliases.length ? `<span class="sub">${esc(t('card.also', {x: c.aliases.join(', ')}))}</span>` : ''}
    <span class="sub">${esc(counts)}</span>
    <span class="meter" title="${esc(t('card.meter'))}"><i style="width:${w.toFixed(1)}%"></i></span>
    <span class="tags">${tags}</span></a>`;
}
function renderList() {
  const list = filtered();
  $('count').textContent = t('clones.count', {n: list.length, total: D.clones.length});
  $('list').innerHTML = list.map(card).join('') || `<p class="note">${esc(t('clones.none'))}</p>`;
  for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.k === state.kind);
  for (const b of $('avail').children) b.setAttribute('aria-pressed', state.avail.includes(b.dataset.a));
  for (const b of $('sort').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.s === state.sort);
}
$('q').addEventListener('input', e => { state.q = e.target.value; renderList(); });
$('sort').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) { state.sort = b.dataset.s; renderList(); } });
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
  const shown = exps.slice(0, 3).map(([x, cra]) => cardLink('r', x, expUrl(x, cra))).join('');
  return `<span class="runs">${shown}${exps.length > 3 ? `<span class="sub">${esc(t('more', {n: exps.length - 3}))}</span>` : ''}</span>`;
}
function runLinks(runs) {
  const shown = runs.slice(0, 4).map(r => cardLink('r', r, runUrl(r))).join('');
  return `<span class="runs">${shown}${runs.length > 4 ? `<span class="sub">${esc(t('more', {n: runs.length - 4}))}</span>` : ''}</span>`;
}
function renderClone(c) {
  const v = $('v-clone');
  const samples = c.samples.map(a => sampleBy[a]);
  const runs = samples.flatMap(s => s.runs);
  const exps = samples.filter(s => !s.runs.length).flatMap(s => s.exps.map(e => e[0]));
  const p = c.fingerprint && fpBy[c.fingerprint];
  const asms = c.assemblies.map(a => asmBy[a]);
  const tissues = [...new Set(samples.map(s => s.tissue).filter(t => t && !/^(missing|not )/i.test(t)))];
  let h = `<a class="back" href="#clones">${esc(t('d.back'))}</a>
  <div class="dhead"><h2>${esc(c.name)}</h2>${c.dnum && c.dnum !== c.name ? `<span class="dnum">${esc(c.dnum)}</span>` : ''}</div>
  <dl class="kv">
    <dt>${esc(t('d.kind'))}</dt><dd>${esc(kindOne(c.kind))}</dd>
    ${c.aliases.length ? `<dt>${esc(t('d.aka'))}</dt><dd>${esc(c.aliases.join(', '))}</dd>` : ''}
    ${c.origin ? `<dt>${esc(t('d.origin'))}</dt><dd>${esc(c.origin)}</dd>` : ''}
    ${c.raw.length ? `<dt>${esc(t('d.raw'))}</dt><dd>${esc(c.raw.join(' · '))}</dd>` : ''}
    ${c.countries.length ? `<dt>${esc(t('d.countries'))}</dt><dd>${esc(c.countries.join(', '))}</dd>` : ''}
    ${tissues.length ? `<dt>${esc(t('d.tissues'))}</dt><dd>${esc(tissues.slice(0, 12).join(', '))}${tissues.length > 12 ? '…' : ''}</dd>` : ''}
  </dl>
  <dl class="stats">
    <div><dt>${esc(t('st.asm'))}</dt><dd>${asms.length}</dd></div>
    <div><dt>${esc(t('st.samples'))}</dt><dd>${samples.length}</dd></div>
    <div><dt>${esc(t('st.runs'))}</dt><dd>${runs.length + exps.length}</dd></div>
    <div><dt>${esc(t('st.bases'))}</dt><dd>${esc(gb(c.bases))}</dd></div>
  </dl>`;
  if (c.kind === 'unspecified') h += `<p class="warn">${esc(t('d.unspec'))}</p>`;
  if (asms.length) {
    h += `<h3>${esc(t('h.asm'))}</h3><div class="scroll"><table class="stack"><thead><tr><th>${esc(t('th.assembly'))}</th><th>${esc(t('th.level'))}</th><th class="n">${esc(t('th.length'))}</th><th class="n">${esc(t('th.n50'))}</th><th>${esc(t('th.submitter'))}</th><th>${esc(t('th.released'))}</th><th>${esc(t('th.download'))}</th></tr></thead><tbody>${
      asms.map(a => `<tr><td>${cardLink('a', a.acc, asmLink(a))}<br><span class="sub">${esc(a.name)} · ${esc(a.src)}</span></td><td>${esc(level(a.level))}</td><td class="n">${a.length ? mb(a.length) : ''}</td><td class="n">${a.scaffoldN50 ? mb(a.scaffoldN50) : '—'}</td><td>${esc(a.submitter)}</td><td>${esc(a.date)}</td><td>${viewBtn(a)}<br>${a.ftp ? (a.src === 'NGDC' ? link(a.ftp, t('dl.genomeFasta')) : link(a.ftp + '/', t('dl.fastaAnn'))) : ''}</td></tr>`).join('')
    }</tbody></table></div>`;
    const ka = asms.filter(a => a.seqs).sort((x, y) => isChromLevel(y) - isChromLevel(x) || y.refseq - x.refseq)[0];
    if (ka) h += `<h3>${esc(t(isChromLevel(ka) ? 'h.chroms' : 'h.pieces'))}</h3><p class="note small">${esc(isChromLevel(ka)
      ? t('d.chromNote', {n: ka.seqs.chromosomes, acc: ka.acc})
      : t('d.piecesNote', {n: fmt(ka.seqs.total)}))}</p>${karyo(ka, 150)}<p><a href="#chromosomes">${esc(t('d.compareGenomes'))}</a></p>`;
  }
  if (p) {
    h += `<h3>${esc(t('h.ssr'))}</h3><p class="note small">${esc(t('d.ssrNote'))}</p>${alleleGrid(p)}`;
    if (p.sharedWith.length) h += `<p class="warn">${th('d.sameProfile.h', {list: {html: p.sharedWith.map(id => `<a href="#${slug(id)}">${esc(fpBy[id].name)} (${esc(id)})</a>`).join(', ')}})}</p>`;
    if (p.clonalCheck) h += p.clonalCheck.length
      ? `<p class="warn">${esc(t('d.clonalDiff', {name: c.dnum || c.name, loci: p.clonalCheck.join(', ')}))}</p>`
      : `<p class="note small">${esc(t('d.clonalSame', {name: c.dnum || c.name}))}</p>`;
    h += `<p><a href="#match" data-load="${esc(p.id)}">${esc(t('d.compareFp'))}</a></p>`;
  }
  if (samples.length) {
    h += `<h3>${esc(t('h.samples'))}</h3>`;
    /* Copying run numbers for download tools is for researchers; farmers don't need it, so it stays folded. */
    if (runs.length || exps.length) h += `<details class="res"><summary>${esc(t('d.forResearch'))}</summary><p class="note small">${esc(t('d.resWhy'))}</p>`;
    if (runs.length) h += `<div class="copyrow"><button type="button" data-copy="runtext">${esc(t('d.copyRuns', {n: runs.length}))}</button><span class="sub">${th('d.copyRunsHint.h')}</span></div><textarea id="runtext" class="sr" readonly>${esc(runs.join('\n'))}</textarea>`;
    if (exps.length) h += `<div class="copyrow"><button type="button" data-copy="exptext">${esc(t('d.copyExps', {n: exps.length}))}</button><span class="sub">${esc(t('d.copyExpsHint'))}</span></div><textarea id="exptext" class="sr" readonly>${esc(exps.join('\n'))}</textarea>`;
    if (runs.length || exps.length) h += `</details>`;
    h += `<div class="scroll"><table class="stack"><thead><tr><th>${esc(t('th.sample'))}</th><th>${esc(t('th.nameGiven'))}</th><th>${esc(t('th.tissue'))}</th><th>${esc(t('th.location'))}</th><th>${esc(t('th.data'))}</th><th>${esc(t('th.runs'))}</th><th class="n">${esc(t('th.sequence'))}</th><th>${esc(t('th.submitter'))}</th></tr></thead><tbody>${
      samples.map(s => `<tr><td>${cardLink('s', s.acc, sampleLink(s))}<br><span class="sub">${esc(s.src)}${s.src === 'NCBI' && s.ngdc ? ` · ${esc(t('d.alsoIn'))} ` + esc(s.ngdc) : ''}</span></td><td>${esc(s.raw)}${s.note ? `<br><span class="sub">${esc(s.note)}</span>` : ''}</td><td>${esc(realVal(s.tissue) || '—')}</td><td>${esc(realVal(s.geo) || '—')}</td><td>${esc(s.strategy.join(', ') || '—')}</td><td>${s.runs.length ? runLinks(s.runs) : s.exps.length ? expLinks(s.exps) : '—'}</td><td class="n">${s.bases ? esc(gb(s.bases)) : s.exps.length ? `<span class="sub">${esc(t('d.notListed'))}</span>` : '—'}</td><td>${esc(s.owner)}</td></tr>`).join('')
    }</tbody></table></div>`;
    const projs = [...new Set(samples.flatMap(s => s.projects))];
    if (projs.length) h += `<p class="small">${esc(t('d.projects'))} ${projs.map(pr => projBy[pr] ? cardLink('p', pr, anyProjUrl(pr)) : link(anyProjUrl(pr), pr)).join(', ')}</p>`;
  }
  v.innerHTML = h;
  for (const btn of v.querySelectorAll('[data-copy]')) btn.addEventListener('click', async () => {
    const box = $(btn.dataset.copy), msg = btn.nextElementSibling;   // not named t: t() is the translator
    try { await navigator.clipboard.writeText(box.value); msg.textContent = t('d.copied'); }
    catch { box.className = 'copybox'; box.rows = 6; box.select(); msg.textContent = t('d.copyBelow'); }
  });
  const ld = v.querySelector('[data-load]');
  if (ld) ld.addEventListener('click', () => { state.preset = ld.dataset.load; loadPreset(); });
}

/* ---------- fingerprint matcher ---------- */
const L = D.ssr.loci;
const opts = L.map((_, i) => [...new Set(D.ssr.profiles.flatMap(p => p.alleles[i]))].sort((a, b) => a - b));
/* Each locus: two rows of buttons (allele 1, allele 2); "–" means not scored. */
const fpSel = L.map(() => ['', '']);
$('fp').innerHTML = L.map((l, i) => `<fieldset><legend>${l}</legend>${[0, 1].map(j =>
  `<div class="al" role="group" data-allele="${esc(l)}|${j + 1}" style="--n:${Math.max(4, opts[i].length + 1)}"><span data-n="${j + 1}"></span><button type="button" data-i2="${i}" data-j="${j}" data-v="">–</button>${opts[i].map(o => `<button type="button" data-i2="${i}" data-j="${j}" data-v="${o}">${o}</button>`).join('')}</div>`).join('')}</fieldset>`).join('');
function showFp() {
  for (const b of $('fp').querySelectorAll('button')) b.setAttribute('aria-pressed', String(fpSel[b.dataset.i2][b.dataset.j]) === b.dataset.v);
}
const presetLabel = p => p.name === p.id ? p.id : p.name + ' (' + p.id + ')';
function showPreset() {
  for (const b of $('preset').children) b.setAttribute('aria-pressed', b.dataset.p === state.preset);
  const p = fpBy[state.preset];
  $('pcur').textContent = p ? presetLabel(p) : '';
}
function renderMatcherText() {
  for (const g of $('fp').querySelectorAll('[data-allele]')) {
    const [l, n] = g.dataset.allele.split('|');
    g.setAttribute('aria-label', t('match.allele', {l, n}));
    g.querySelector('span').textContent = t('match.a', {n});
    g.querySelector('button[data-v=""]').setAttribute('aria-label', t('match.none'));
  }
  $('preset').innerHTML = D.ssr.profiles.map(p => `<button type="button" data-p="${esc(p.id)}">${esc(p.name === p.id ? p.id : p.name)}${p.name === p.id ? '' : `<small>${esc(p.id)}</small>`}</button>`).join('');
  showPreset();
  $('fptab').querySelector('thead th').textContent = t('th.clone');
  $('primers').innerHTML = `<thead><tr><th>${esc(t('th.locus'))}</th><th>${esc(t('th.fwd'))}</th><th>${esc(t('th.rev'))}</th><th>${esc(t('th.source'))}</th></tr></thead><tbody>${L.map(l => {
    const [f, r, g] = D.ssr.primers[l];
    return `<tr><td>${l}</td><td><code>${f}</code></td><td><code>${r}</code></td><td>${link(`${NCBI}/nuccore/${g}`, g)}</td></tr>`;
  }).join('')}</tbody>`;
}
const readFp = () => fpSel.map(a => a.filter(v => v !== '').map(Number));
function writeFp(al) { L.forEach((_, i) => [0, 1].forEach(j => { const v = al?.[i]?.[j]; fpSel[i][j] = v === undefined || v === null || v === '' ? '' : String(v); })); showFp(); }
function loadPreset() {
  const p = fpBy[state.preset];
  if (!p) state.preset = '';
  showPreset();
  writeFp(p ? p.alleles : null);
  runMatch();
}
function shared(a, b) { const r = [...b]; let n = 0; for (const x of a) { const k = r.indexOf(x); if (k >= 0) { n++; r.splice(k, 1); } } return n; }
function runMatch() {
  const mine = readFp();
  state.fp = mine;
  const total = mine.reduce((t, a) => t + a.length, 0);
  if (!total) { $('ranks').innerHTML = ''; $('fpnote').textContent = t('match.pick'); return; }
  const res = D.ssr.profiles.map(p => ({p, s: mine.reduce((t, a, i) => t + shared(a, p.alleles[i]), 0)})).sort((a, b) => b.s - a.s || a.p.id.localeCompare(b.p.id, 'en', {numeric: true}));
  const best = res[0].s;
  const tied = res.filter(r => r.s === best).length;
  $('fpnote').textContent = t('match.entered', {n: total}) + ' ' + (best === total
    ? (tied > 1 ? t('match.tied', {n: tied}) : t('match.one'))
    : t('match.closest', {best, total}));
  $('ranks').innerHTML = res.slice(0, 10).map(({p, s}) => {
    const c = cloneById[p.id];
    return `<li class="${s === best ? 'best' : ''}"><a href="#${slug(c.id)}">${esc(p.name === p.id ? p.id : p.name + ' · ' + p.id)}</a><span class="bar"><i style="width:${(100 * s / total).toFixed(1)}%"></i></span><span class="n">${s}/${total}</span></li>`;
  }).join('');
}
$('fp').addEventListener('click', e => {
  const b = e.target.closest('button[data-i2]'); if (!b) return;
  fpSel[b.dataset.i2][b.dataset.j] = b.dataset.v;
  state.preset = ''; showPreset(); showFp(); runMatch();
});
function setPresetOpen(open) {
  $('preset').hidden = !open;
  $('ptoggle').setAttribute('aria-expanded', open ? 'true' : 'false');
}
$('ptoggle').addEventListener('click', () => setPresetOpen($('preset').hidden));
$('preset').addEventListener('click', e => {
  const b = e.target.closest('button[data-p]'); if (!b) return;
  state.preset = b.dataset.p; loadPreset();
  setPresetOpen(false);   // fold the list away once a clone is picked; the chosen name shows on its heading
});
$('clear').addEventListener('click', () => { state.preset = ''; loadPreset(); });

const mode = L.map((_, i) => { const m = {}; D.ssr.profiles.forEach(p => { const k = p.alleles[i].join('/'); m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; });
const groupMark = {}; let gm = 0; const marks = ['●', '▲', '■'];
D.ssr.profiles.forEach(p => { if (p.sharedWith.length && !groupMark[p.id]) { const m = marks[gm++]; [p.id, ...p.sharedWith].forEach(x => groupMark[x] = m); } });
$('fptab').innerHTML = `<thead><tr><th>Clone</th>${L.map(l => `<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>${D.ssr.profiles.map(p =>
  `<tr><td><a href="#${slug(p.id)}">${esc(p.id)}</a> <span class="sub">${p.name !== p.id ? esc(p.name) : ''}</span></td>${p.alleles.map((a, i) => { const k = a.join('/'); return `<td class="${k !== mode[i] ? 'd' : ''}">${k}</td>`; }).join('')}<td>${groupMark[p.id] || ''}</td></tr>`).join('')}</tbody>`;

/* ---------- genomes ---------- */
const maxLen = Math.max(...D.assemblies.map(a => a.length || 0));
const maxN50 = Math.max(...D.assemblies.map(a => a.scaffoldN50 || 0));
const asmLabel = a => a.organism === 'Durio zibethinus' ? (cloneById[a.clone]?.name || a.cultivar) : a.organism;
function renderGenomes() {
$('ghead').textContent = t('genomes.h', {n: D.assemblies.length, m: D.assemblies.filter(a => a.date >= '2024').length});
$('gbars').innerHTML = `<div class="legend"><span><i></i>${esc(t('lg.length'))}</span><span><i class="s"></i>${esc(t('lg.n50'))}</span></div>` + D.assemblies.map(a =>
  `<div class="row"><div><b><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></b><small>${esc(a.acc)} · ${esc(a.src)} · ${esc(level(a.level))} · ${esc(a.date.slice(0, 4))}</small></div>
   <div class="bars"><div><i style="width:calc(${(75 * a.length / maxLen).toFixed(1)}% )"></i>${esc(mb(a.length))}</div><div class="s">${a.scaffoldN50 ? `<i style="width:${Math.max(0.5, 75 * a.scaffoldN50 / maxN50).toFixed(1)}%"></i>${esc(mb(a.scaffoldN50))}` : `<span class="sub">${esc(t('g.n50none'))}</span>`}</div></div></div>`).join('');
$('gtab').innerHTML = `<thead><tr><th>${esc(t('th.clone'))}</th><th>${esc(t('th.assembly'))}</th><th>${esc(t('th.level'))}</th><th>${esc(t('th.submitter'))}</th><th class="n">${esc(t('th.contigN50'))}</th><th>${esc(t('th.archive'))}</th><th>${esc(t('th.viewDl'))}</th></tr></thead><tbody>${D.assemblies.map(a =>
  `<tr><td><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></td><td>${cardLink('a', a.acc, asmLink(a))}${a.refseq ? ' <span class="tag g">RefSeq</span>' : ''}</td><td>${esc(level(a.level))}</td><td>${esc(a.submitter)}</td><td class="n">${a.contigN50 ? esc(a.contigN50 >= 1e6 ? mb(a.contigN50) : fmt(a.contigN50) + ' bp') : '—'}</td><td>${esc(a.src)}</td><td>${viewBtn(a)} ${a.ftp ? link(a.src === 'NGDC' ? a.ftp : a.ftp + '/', t('g.files')) : ''}</td></tr>`).join('')}</tbody>`;
}

/* ---------- chromosomes ---------- */
const seqAsms = D.assemblies.filter(a => a.seqs);
const scaleMax = Math.max(...seqAsms.map(a => a.seqs.top[0]?.[2] || 0));
const isChromLevel = a => a.seqs.chromosomes >= 10;
const asmName = a => {
  const n = asmLabel(a);
  return seqAsms.filter(b => asmLabel(b) === n).length > 1 ? `${n} (${a.acc})` : n;
};
function viewBtn(a) {   // details open in the app; NCBI's viewer only where this app can't show the DNA itself
  return (browsable(a) ? `<a class="btnlink" href="#browser" data-browse="${esc(a.acc)}">${esc(t('btn.browseHere'))}</a>`
    : a.viewer ? `<a class="btnlink" href="${esc(a.viewer)}" target="_blank" rel="noopener">${esc(t('btn.viewer'))}</a>` : '') +
    `<a class="btnlink" href="${esc(asmLink(a))}" target="_blank" rel="noopener" data-card="a:${esc(a.acc)}">${esc(t('btn.asmDetails'))}</a>`;
}
function karyo(a, H = 220, n = 28) {
  const q = a.seqs, chrom = isChromLevel(a);
  const items = chrom
    ? q.top.filter(x => x[0]).sort((x, y) => (+x[0] || 99) - (+y[0] || 99))
    : q.top.slice(0, n);
  const shown = items.reduce((sum, x) => sum + x[2], 0);
  const share = shown / q.nuclearLength;
  const rest = q.total - items.length - q.organelles.length;
  const tick = (H * 10e6 / scaleMax).toFixed(2);
  const ticks = [0, 10, 20, 30, 40].filter(m => m * 1e6 <= scaleMax)
    .map(m => `<span style="bottom:${(100 * m * 1e6 / scaleMax).toFixed(2)}%">${m} Mb</span>`).join('');
  const bars = items.map((x, i) => {
    const label = chrom ? t('chrom.n', {n: x[0]}) : t('piece.n', {n: i + 1});
    const inApp = (a.ucsc || (a.local && x[2] >= a.local.minLen)) && x[4];
    return `<a class="chr${chrom ? '' : ' pc'}" style="height:${(100 * x[2] / scaleMax).toFixed(2)}%" ${inApp ? `href="#browser" data-browse="${esc(a.acc)}" data-locus="${esc(x[4])}"` : `href="${NCBI}/nuccore/${esc(x[1])}" target="_blank" rel="noopener"`} title="${esc(label)}: ${esc(mb(x[2]))}, GC ${esc(x[3])}% · ${esc(x[1])}" aria-label="${esc(label)}, ${esc(mb(x[2]))}"></a>`;
  }).join('');
  const labels = items.map((x, i) => `<span>${esc(chrom ? x[0] : i + 1)}</span>`).join('');
  const what = chrom
    ? t('k.capChrom', {n: items.length, pct: (100 * share).toFixed(1), rest: fmt(rest)})
    : t('k.capPieces', {n: items.length, total: fmt(q.total), pct: (100 * share).toFixed(0), rest: fmt(rest)});
  const org = q.organelles.map(o => t('k.organelle', {org: I18N.keys['org.' + o[0]] ? t('org.' + o[0]) : o[0].toLowerCase(), bp: fmt(o[2])})).join(', ');
  return `<div class="kwrap"><div class="karyo" style="--kh:${H}px;--tick:${tick}px"><div class="ax">${ticks}</div>${bars}</div><div class="klabels">${labels}</div></div>
    <p class="khint">${esc(t('k.swipe', {n: items.length}))}</p>
    <div class="kcov${chrom ? '' : ' pc'}" title="${esc(t('k.cov'))}"><i style="width:${(100 * share).toFixed(1)}%"></i></div>
    <p class="kcap">${esc(what)}${org ? ' ' + esc(t('k.also', {x: org})) : ''}</p>`;
}
const DEFAULT_G = ['GCF_047325235.1', 'GCF_002303985.1', 'GCA_027921585.1'];
state.gshow = DEFAULT_G.filter(x => seqAsms.some(a => a.acc === x));
$('gchips').innerHTML = seqAsms.map(a => `<button type="button" data-g="${esc(a.acc)}">${esc(asmName(a))}</button>`).join('');
function renderKaryos() {
  for (const b of $('gchips').children) b.setAttribute('aria-pressed', state.gshow.includes(b.dataset.g));
  const list = seqAsms.filter(a => state.gshow.includes(a.acc))
    .sort((x, y) => isChromLevel(y) - isChromLevel(x) || state.gshow.indexOf(x.acc) - state.gshow.indexOf(y.acc));
  $('karyos').innerHTML = list.map(a => `<div class="kblock"><div class="khead"><b><a href="#${slug(a.clone)}">${esc(asmLabel(a))}</a></b>
    <span>${esc(a.acc)} · ${esc(t(isChromLevel(a) ? 'k.chromLevel' : 'k.pieces'))} · ${esc(mb(a.length))} · ${esc(a.date.slice(0, 4))}</span></div>
    ${karyo(a)}<p>${viewBtn(a)}</p></div>`).join('') || `<p class="note">${esc(t('k.pick'))}</p>`;
  updateFades();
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
$('bq').placeholder = bPlaceholder(null);
$('bg').innerHTML = bAsms.map(a => `<button type="button" data-g="${esc(a.acc)}" title="${esc(a.acc)}">${esc(asmLabel(a))}</button>`).join('');
const showBg = () => { for (const b of $('bg').children) b.setAttribute('aria-pressed', b.dataset.g === state.bg); };
/* Buttons for each chromosome (Kan Yao) or each of the largest pieces (other genomes). */
function seqOptions(a) {
  const chrom = isChromLevel(a);
  const items = chrom ? a.seqs.top.filter(x => x[0]).sort((x, y) => (+x[0] || 99) - (+y[0] || 99)) : a.seqs.top.slice(0, 28);
  return items.filter(x => x[4]).map((x, i) => {
    const full = chrom ? t('chrom.n', {n: x[0]}) : t('piece.short', {n: i + 1});
    return `<button type="button" data-locus="${esc(x[4])}" aria-label="${esc(full)}, ${esc(mb(x[2]))}" title="${esc(full)}"><b>${esc(chrom ? x[0] : i + 1)}</b><small>${esc(mb(x[2]))}</small></button>`;
  }).join('');
}
function showSeqs(a) { $('bseq').innerHTML = a ? seqOptions(a) : ''; $('bseqbox').hidden = !a || !$('bseq').children.length; }
function genomeConfig(a) {
  if (a.local) {
    const l = a.local, base = l.dir + '/';
    return {
      genome: {id: a.acc, name: `${asmLabel(a)} (${a.acc})`, twoBitURL: base + 'genome.2bit', chromSizesURL: base + 'chrom.sizes'},
      locus: l.start,
      tracks: [
        {name: t('b.track.gc1k'), type: 'wig', format: 'bigwig', url: base + 'gc.bw', color: '#c2410c', height: 40},
        {name: t('b.track.soft'), type: 'annotation', format: 'bigbed', url: base + 'repeats.bb', displayMode: 'COLLAPSED', color: '#8a7a3a'}
      ]
    };
  }
  const u = a.ucsc, base = UCSC + u.dir + '/';
  return {
    genome: {id: a.acc, name: `${asmLabel(a)} (${a.acc})`, twoBitURL: base + a.acc + '.2bit',
      chromSizesURL: base + a.acc + '.chrom.sizes.txt', chromAliasBbURL: base + a.acc + '.chromAlias.bb'},
    locus: u.start,
    tracks: [
      {name: t('b.track.genes'), type: 'annotation', format: 'bigbed', url: `${base}bbi/${u.name}.ncbiRefSeq.bb`,
        searchTrix: `${base}ixIxx/${u.name}.ncbiRefSeq.ix`, displayMode: 'EXPANDED', color: '#4a5716', height: 160},
      {name: t('b.track.gc'), type: 'wig', format: 'bigwig', url: `${base}bbi/${u.name}.${u.gc}.bw`, color: '#c2410c', height: 40},
      {name: t('b.track.' + u.rep), type: 'annotation', format: 'bigbed', url: `${base}bbi/${u.name}.${u.rep}.bb`, displayMode: 'COLLAPSED', color: '#8a7a3a'}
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
/* Phone caching (sw.js): app files, igv.js and every genome piece viewed are saved on the device.
   On opening, and whenever the installed app comes back to the front, the page asks sw.js to look for a
   newer version; if there is one, a bar offers Refresh (installed apps can stay open for days). */
$('toastgo').addEventListener('click', () => location.reload());
$('toastx').addEventListener('click', () => { $('toast').hidden = true; });
if ('serviceWorker' in navigator) {
  const askForUpdate = () => {
    if (navigator.onLine === false) return;
    navigator.serviceWorker.ready.then(reg => reg.active?.postMessage('check')).catch(() => {});
  };
  /* The worker says when it last saved a new version; this page is older than that only if it opened before it. */
  const OPENED = Date.now();
  navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data;
    if (d === 'updated' || (d && d.type === 'updated' && d.at > OPENED)) $('toast').hidden = false;
  });
  navigator.serviceWorker.register('sw.js').then(askForUpdate).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') askForUpdate(); });
}
async function showSaved() {
  if (!window.caches || !navigator.serviceWorker) return;
  try {
    if (!(await caches.has('durian-dna-v1'))) { $('bcache').hidden = true; return; }
    const c = await caches.open('durian-dna-v1');
    let bytes = 0;
    for (const k of await c.keys()) bytes += +((await c.match(k))?.headers.get('Content-Length')) || 0;
    $('bsaved').textContent = bytes ? t('b.saved', {mb: (bytes / 1e6).toFixed(1)}) : t('b.saved0');
    $('bcache').hidden = false;
  } catch { $('bcache').hidden = true; }
}
$('bclear').addEventListener('click', async () => {
  await caches.delete('durian-dna-v1').catch(() => {});
  $('bsaved').textContent = t('b.cleared');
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
    const sc = document.createElement('script'); sc.src = IGV_SRC; sc.onload = ok;
    /* On failure forget this attempt, so choosing a genome again (say, once back online) tries again. */
    sc.onerror = () => { sc.remove(); igvLoading = null; fail(new Error('script')); };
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
    if (tok === busyToken) $('bstatus').querySelector('.bslow').textContent = ' ' + t('b.slow');
  }, 6000);
  return tok;
}
/* msg is a function returning the text (or HTML when html is true), so the status can be redrawn in another language. */
let bStatus = null;
function done(tok, msg, html) {
  if (tok !== busyToken) return;
  setTimeout(showSaved, 2500);
  clearTimeout(busyTimer);
  $('gview').parentElement.classList.remove('busy');
  $('gview').removeAttribute('aria-busy');
  bStatus = [msg, html];
  showStatus();
}
function showStatus() {
  if (!bStatus || $('gview').parentElement.classList.contains('busy')) return;
  const [msg, html] = bStatus;
  if (html) $('bstatus').innerHTML = msg(); else $('bstatus').textContent = msg();
}
function bPlaceholder(a) {
  return a ? (a.local ? t('b.ph.pos', {x: a.local.start.split(':')[0]}) : t('b.ph.gene', {x: geneExample(a)})) : t('b.ph.gene', {x: 'GLT1'});
}
/* Phones: igv.js's own toolbar, gear menus and drag handles do not fit, so they are trimmed;
   our buttons above the viewer pick the genome and chromosome instead of igv's dropdown. */
const phone = () => matchMedia('(max-width: 600px)').matches;
const IGV_PHONE_CSS = `
.igv-chromosome-select-widget-container{display:none!important}
.igv-ui-popover,.igv-track-label-popover{max-width:calc(100vw - 24px)!important;min-width:0!important}
.igv-ui-popover>div:last-child>div,.igv-track-label-popover__row{min-width:0!important;white-space:normal!important}
.igv-ui-generic-dialog-container,.igv-ui-alert-dialog-container{left:12px!important;right:12px!important;width:auto!important;max-width:calc(100vw - 24px);transform:none!important}
.igv-zoom-in-notice-container{left:auto!important;right:6px!important;transform:none!important}
.igv-zoom-in-notice-container>div{font-size:13px!important}
@media (max-width:600px){
  .igv-logo,.igv-current-genome,.igv-search-container,.igv-navbar-toggle-button-container{display:none!important}
  .igv-gear-menu-column{display:none!important}
  .igv-navbar{padding-left:6px;padding-right:6px}
  .igv-navbar .igv-navbar-right-container .igv-zoom-widget input{width:90px}
  .igv-track-label{pointer-events:none;max-width:45%;font-size:13px}
}`;
let noticeWatch = null;
function tuneIgv() {
  const root = $('gview').shadowRoot;
  if (!root) return;
  if (!root.getElementById('dna-igv-css')) {
    const st = document.createElement('style'); st.id = 'dna-igv-css'; st.textContent = IGV_PHONE_CSS; root.appendChild(st);
  }
  /* igv.js writes "Zoom in to see features" in English; show it in the app's language. */
  const fix = () => { for (const d of root.querySelectorAll('.igv-zoom-in-notice-container > div')) if (d.textContent !== t('b.zoomIn')) d.textContent = t('b.zoomIn'); };
  fix();
  if (!noticeWatch) { noticeWatch = new MutationObserver(fix); noticeWatch.observe(root, {childList: true, subtree: true}); }
}
/* Touch: igv.js cancels every finger move over the tracks, so the page could not be scrolled there.
   A move that starts mostly up or down is kept from igv.js and scrolls the page;
   a sideways move goes to igv.js as before and pans along the DNA. */
{
  let x0 = 0, y0 = 0, mode = '';
  const gv = $('gview');
  gv.addEventListener('touchstart', e => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; mode = ''; }, {capture: true, passive: true});
  gv.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;                     // two fingers: leave pinch to the browser and igv.js
    if (!mode) { const p = e.touches[0]; mode = Math.abs(p.clientY - y0) > Math.abs(p.clientX - x0) ? 'v' : 'h'; }
    if (mode === 'v') e.stopPropagation();
  }, {capture: true, passive: true});
  /* igv.js's track menu (English, desktop tools like 'Set track color') also opens on a long press; not on phones. */
  gv.addEventListener('contextmenu', e => { if (phone()) { e.stopPropagation(); e.preventDefault(); } }, {capture: true});
}
/* Tapping a gene, a repeat or the GC graph: igv.js's own popup is wider than a phone and lists raw database fields in
   English, so the app shows its own card instead, with the few facts that matter, in the app's language. */
function seqLabel(chr) {
  const a = bAsms.find(x => x.acc === bGenome), top = a?.seqs?.top || [];
  if (a && isChromLevel(a)) { const x = top.find(x => (x[4] === chr || x[1] === chr) && x[0]); return x ? t('chrom.n', {n: x[0]}) : chr; }
  const i = top.slice(0, 28).findIndex(x => x[4] === chr || x[1] === chr);
  return i >= 0 ? t('piece.short', {n: i + 1}) : chr;
}
const bpLen = n => n < 1000 ? fmt(n) + ' bp' : (n / 1000).toFixed(n < 1e5 ? 1 : 0) + ' kb';
const where = (chr, s, e, strand) => (chr ? t('f.at', {c: seqLabel(chr), r: `${fmt(s + 1)}–${fmt(e)}`}) : `${fmt(s + 1)}–${fmt(e)}`) + (strand === '+' ? t('f.plus') : strand === '-' ? t('f.minus') : '');
const kvRow = (k, v) => v ? `<dt>${esc(t(k))}</dt><dd>${esc(v)}</dd>` : '';
/* igv.js's popup fields, in the order igv.js gives them, with labels in the app's language;
   a field the app has no label for keeps igv.js's own name, so nothing is lost. */
const FIELDS = {name: 'fd.name', name2: 'fd.name2', cdsstartstat: 'fd.cdsStart', cdsendstat: 'fd.cdsEnd', exonframes: 'fd.frames',
  type: 'f.type', genename: 'fd.geneId', genename2: 'f.tx', genetype: 'fd.txType', description: 'f.does', location: 'f.where',
  position: 'f.where', 'exon number': 'fd.exon', score: 'fd.score', strand: 'fd.strand', value: 'fd.value'};
const STATS = {cmpl: 'fd.cmpl', incmpl: 'fd.incmpl', unk: 'fd.unk', none: 'fd.none'};
const fkey = n => String(n).toLowerCase().replace(/^_+/, '').replace(/:$/, '').trim();
const plain = h => { const d = document.createElement('div'); d.innerHTML = String(h ?? ''); return d.textContent.replace(/\u00a0/g, ' ').trim(); };
function fieldRow(key, raw) {
  const k = fkey(key);
  let v = plain(raw);
  if (!v) return '';
  if (k === 'location') {
    const m = /^([^:\s]+):([\d,]+)-([\d,]+)\s*(?:\(([+-])\))?/.exec(v);
    if (m) v = t('f.at', {c: seqLabel(m[1]), r: `${m[2]}–${m[3]}`}) + (m[4] === '+' ? t('f.plus') : m[4] === '-' ? t('f.minus') : '');
  } else if (k === 'cdsstartstat' || k === 'cdsendstat') v = STATS[v] ? t(STATS[v]) : v;
  else if (k === 'type' && I18N.keys['gt.' + v]) v = t('gt.' + v);
  else if (k === 'exonframes') v = v.replace(/,$/, '').replace(/,/g, ', ');
  const label = FIELDS[k] ? esc(t(FIELDS[k])) : esc(key.replace(/^_+/, '').replace(/:$/, ''));
  const val = esc(v);   // the gene ID stays plain text; NCBI's record is read into the card below
  return `<dt>${label}</dt><dd>${val}</dd>`;
}
/* igv.js's list: {name, value} rows; '<hr/><hr/>' between features, a single '<hr/>' before the tapped exon's number.
   Transcripts of one gene are shown under that gene: what they share once, then each transcript's own details. */
function popupCard(track, data) {
  const groups = [[]];
  for (const d of data || []) {
    if (typeof d === 'string') { if ((d.match(/<hr/gi) || []).length > 1 && groups.at(-1).length) groups.push([]); } // '<hr/><hr/>' separates features
    else if (d && d.name) groups.at(-1).push(d);
  }
  const blocks = groups.filter(g => g.length);
  if (!blocks.length) return '';
  const val = (g, k) => plain(g.find(d => fkey(d.name) === k)?.value);
  const byGene = new Map();
  for (const g of blocks) {
    const title = val(g, 'name2') || val(g, 'name') || track.name;
    if (!byGene.has(title)) byGene.set(title, []);
    byGene.get(title).push(g);
  }
  const SHARED = ['type', 'genename', 'description', 'score'];
  const rows = (g, skip) => g.filter(d => !skip.includes(fkey(d.name))).map(d => fieldRow(d.name, d.value)).join('');
  const genes = [...byGene];
  return genes.slice(0, 4).map(([title, gs]) => {
    const tKey = gs[0].some(d => fkey(d.name) === 'name2' && plain(d.value)) ? 'name2' : 'name';
    const slot = ncbiSlot(val(gs[0], 'genename'), val(gs[0], 'description'), title);
    if (gs.length === 1) return `<h2>${esc(title)}</h2><dl class="kv">${rows(gs[0], title === track.name ? [] : [tKey])}</dl>` + slot;
    const shared = SHARED.filter(k => gs.every(g => val(g, k) === val(gs[0], k)) && val(gs[0], k));
    const head = gs[0].filter(d => shared.includes(fkey(d.name))).sort((a, b) => SHARED.indexOf(fkey(a.name)) - SHARED.indexOf(fkey(b.name)));
    return `<h2>${esc(title)}</h2><dl class="kv">${head.map(d => fieldRow(d.name, d.value)).join('')}</dl>` + slot +
      `<p class="note small">${esc(t('f.txCount', {n: gs.length}))}</p>` +
      gs.map(g => `<h3>${esc(val(g, 'name') || title)}</h3><dl class="kv">${rows(g, ['name', 'name2', ...shared, ...(val(g, 'genename2') === val(g, 'name') ? ['genename2'] : [])])}</dl>`).join('');
  }).join('<hr>') + (genes.length > 4 ? `<p class="note small">${esc(t('f.more', {n: genes.length - 4}))}</p>` : '');
}
/* The gene's NCBI page, brought into the card: NCBI's public gene summary (E-utilities esummary), read when the card
   opens, so the farmer sees NCBI's names, summary and exon count without leaving the app. One request per card,
   remembered for the session; a failure says so plainly and keeps the NCBI link as the way to the full page. */
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=gene&retmode=json&id=';
const ncbiCache = new Map();
function ncbiGenes(ids) {
  const need = ids.filter(id => !ncbiCache.has(id));
  if (need.length) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), 15000);
    const all = fetch(EUTILS + need.join(','), ctl ? {signal: ctl.signal} : {})
      .then(r => { if (!r.ok) throw new Error('NCBI ' + r.status); return r.json(); })
      .then(j => { if (!j || !j.result) throw new Error('NCBI: no result'); return j.result; })
      .finally(() => timer && clearTimeout(timer));
    for (const id of need) {
      const one = all.then(r => r[id] && !r[id].error ? r[id] : null);
      ncbiCache.set(id, one);
      one.catch(() => ncbiCache.delete(id));   // a failed read is tried again on the next tap
    }
  }
  return ids.map(id => ncbiCache.get(id));
}
const ncbiSlot = (id, desc, title) => /^\d+$/.test(id || '') ?
  `<div class="ncbi" data-gid="${esc(id)}" data-desc="${esc(desc || '')}" data-title="${esc(title || '')}"><h4>${esc(t('n.head'))}</h4><p class="note small">${esc(t('n.loading'))}</p></div>` : '';
function ncbiBlock(g, id, desc, title) {
  const rows = [];
  const add = (k, v) => { v = String(v ?? '').replace(/\s+/g, ' ').trim(); if (v) rows.push(`<dt>${esc(t(k))}</dt><dd>${esc(v)}</dd>`); };
  if (g.currentid && String(g.currentid) !== '0' && String(g.currentid) !== id) add('n.replaced', g.currentid);
  if (g.name && g.name !== title) add('n.symbol', g.name);
  if (g.description && g.description.toLowerCase() !== desc.toLowerCase()) add('n.full', g.description);
  add('n.aka', String(g.otheraliases || '').split(/\s*,\s*/).filter(Boolean).join(', '));
  add('n.other', [...new Set(String(g.otherdesignations || '').split('|').map(x => x.trim()).filter(x => x && x.toLowerCase() !== (g.description || '').toLowerCase()))].join('; '));
  const gi = Array.isArray(g.genomicinfo) ? g.genomicinfo[0] : null;
  if (gi && gi.exoncount) add('n.exons', gi.exoncount);
  if (gi && gi.chrstart != null && gi.chrstop != null && isFinite(gi.chrstart) && isFinite(gi.chrstop)) add('f.size', bpLen(Math.abs(gi.chrstop - gi.chrstart) + 1));
  const o = g.organism || {};
  add('n.organism', o.scientificname ? o.scientificname + (o.commonname ? ` (${o.commonname})` : '') : '');
  const sum = String(g.summary || '').trim();
  return `<h4>${esc(t('n.head'))}</h4>` + (rows.length ? `<dl class="kv">${rows.join('')}</dl>` : '') +
    `<p class="small"><b>${esc(t('n.summary'))}</b>${esc(I18N.lang === 'zh' ? '：' : ': ')}${esc(sum || t('n.noSummary'))}</p>` +
    (I18N.lang !== 'en' ? `<p class="note small">${esc(t('n.enOnly'))}</p>` : '') +
    `<p class="note small">${link(`${NCBI}/gene/${id}`, t('f.ncbi'))}</p>`;
}
function fillNcbi() {
  const slots = [...$('featbody').querySelectorAll('.ncbi[data-gid]')];
  if (!slots.length) return;
  const ids = [...new Set(slots.map(s => s.dataset.gid))];
  ncbiGenes(ids).forEach((p, i) => p.then(g => {
    for (const s of slots.filter(s => s.dataset.gid === ids[i] && s.isConnected))
      s.innerHTML = g ? ncbiBlock(g, ids[i], s.dataset.desc, s.dataset.title) :
        `<h4>${esc(t('n.head'))}</h4><p class="note small">${esc(t('n.none'))}</p>`;
  }, () => {
    for (const s of slots.filter(s => s.dataset.gid === ids[i] && s.isConnected))
      s.innerHTML = `<h4>${esc(t('n.head'))}</h4><p class="note small warn">${esc(t('n.fail'))} ${link(`${NCBI}/gene/${ids[i]}`, t('f.ncbi'))}</p>`;
  }));
}
function onTrackClick(track, data, loc, features) {
  let h = '';
  if (track.type === 'wig') {
    const rows = (data || []).filter(d => d && typeof d === 'object');
    const pairs = [];
    rows.forEach((d, i) => { if (/^position/i.test(d.name)) pairs.push([String(d.value), rows[i + 1]?.value]); });
    const num = x => +String(x).replace(/,/g, '');
    const pick = pairs.find(([p]) => { const [s, e] = p.split('-').map(num); return loc >= s - 1 && loc <= (e || s); }) || pairs[0];
    if (!pick || pick[1] == null) return false;
    const [s, e] = pick[0].split('-').map(num), chr = igvBrowser?.referenceFrameList?.[0]?.chr || '';
    h = `<h2>${esc(track.name)}</h2><dl class="kv">${kvRow('f.gcHere', num(pick[1]).toFixed(1) + '%')}${kvRow('f.where', where(chr, s - 1, e || s))}</dl>`;
  } else h = popupCard(track, data);
  if (!h) return false;
  showFeat(h);
  fillNcbi();
  return false;
}
function showFeat(h) {
  const on = !!h;
  if (on) { $('featbody').innerHTML = h; const h2 = $('featbody').querySelector('h2'); if (h2) h2.id = 'feath'; }
  $('feat').hidden = !on;
  document.body.classList.toggle('card-open', on);   // the page stays usable: tap another gene and the card follows
  if (on) { $('feat').querySelector('.feat-in').scrollTop = 0; $('featclose').focus({preventScroll: true}); }
}
$('featclose').addEventListener('click', () => showFeat(''));
$('feat').addEventListener('click', e => { if (e.target === $('feat')) showFeat(''); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('feat').hidden) showFeat(''); });
/* One viewer at a time: requests wait their turn, so quick taps never stack a second viewer under the first. */
let bQueue = Promise.resolve();
function openBrowser(acc, locus) {
  bQueue = bQueue.then(() => openBrowserNow(acc, locus), () => openBrowserNow(acc, locus));
  return bQueue;
}
async function openBrowserNow(acc, locus) {
  const a = bAsms.find(x => x.acc === acc) || bAsms[0];
  if (!a) return;
  state.bg = a.acc; showBg();
  const tok = busy(window.igv ? t('b.loading', {name: asmLabel(a)}) : t('b.loadingLib'));
  try {
    await loadIgvLib();
    if (!igvBrowser || bGenome !== a.acc) {
      if (busyToken === tok) $('bstatus').querySelector('.bmsg').textContent = t('b.loading', {name: asmLabel(a)});
      if (a.local) await swReady();
      showSeqs(a);
      const cfg = genomeConfig(a);
      if (locus) cfg.locus = locus;
      if (igvBrowser) { igv.removeBrowser(igvBrowser); igvBrowser = null; }
      $('gview').shadowRoot?.querySelectorAll('.igv-container').forEach(n => n.remove());
      Object.assign(cfg, {showChromosomeWidget: false, showSVGButton: false, showCircularViewButton: false},
        phone() ? {showGearColumn: false, showTrackDragHandles: false, showCenterGuideButton: false, showCursorTrackingGuideButton: false, showTrackLabelButton: false} : {});
      igvBrowser = await igv.createBrowser($('gview'), cfg);
      igvBrowser.on('trackclick', onTrackClick);
      tuneIgv();
      bGenome = a.acc;
      $('bq').placeholder = bPlaceholder(a);
    } else if (locus) await igvBrowser.search(locus);
    done(tok, () => a.local
      ? t('b.status.local', {name: asmLabel(a), acc: a.acc, n: a.local.seqCount, len: mb(a.local.seqLen), total: mb(a.seqs.nuclearLength)})
      : isChromLevel(a) ? t('b.status.chrom', {name: asmLabel(a), acc: a.acc, n: a.seqs.chromosomes})
      : t('b.status.pieces', {name: asmLabel(a), acc: a.acc, n: fmt(a.seqs.total)}));
  } catch (e) {
    console.error('genome browser:', e);
    done(tok, () => th('b.fail.h', {url: 'https://stanleywoosweeleong.github.io/DurianDNA/#browser'}) + (a.ucsc ? ' ' + th('b.failUcsc.h', {url: `https://genome.ucsc.edu/h/${a.acc}`}) : ''), true);
  }
}
$('bg').addEventListener('click', e => { const b = e.target.closest('button[data-g]'); if (b) openBrowser(b.dataset.g); });
/* After a chromosome tap, bring the viewer into sight: on a phone the button grid fills the screen above it. */
const showViewer = () => $('bstatus').scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
$('bseq').addEventListener('click', e => { const b = e.target.closest('button[data-locus]'); if (b) { openBrowser(state.bg, b.dataset.locus); showViewer(); } });
$('bform').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('bq').value.trim(), st = $('bstatus'), btn = $('bform').querySelector('button');
  if (!q) return;
  if (!igvBrowser) { st.textContent = t('b.stillLoading'); return; }
  btn.disabled = true; const tok = busy(t('b.looking', {q}));
  const a = bAsms.find(x => x.acc === state.bg);
  const tx = q.includes(':') || !a.ucsc ? null : await geneToTranscript(a, q).catch(() => null);
  const found = await igvBrowser.search(tx || q).catch(() => false);
  btn.disabled = false;
  done(tok, () => found ? t('b.showing', {q, name: asmLabel(a)})
    : a.local ? t('b.notFoundLocal', {q, name: asmLabel(a), pos: bStart(a)})
    : t('b.notFound', {q, gene: geneExample(a), pos: bStart(a)}));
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
  $('ptab').innerHTML = `<thead><tr><th>${esc(t('th.project'))}</th><th>${esc(t('th.title'))}</th><th>${esc(t('th.archive'))}</th><th class="n">${esc(t('th.samples'))}</th><th>${esc(t('th.clones'))}</th></tr></thead><tbody>${rows.map(({p, s}) => {
    const cl = [...new Set(s.map(x => x.clone))].map(id => cloneById[id]).filter(c => c && c.kind !== 'unspecified');
    const arch = p.src === 'NGDC' ? (p.mirror ? t('p.ngdcMirror', {x: p.mirror}) : 'NGDC') : p.mirrorOf ? t('p.ncbiMirror', {x: p.mirrorOf}) : 'NCBI';
    return `<tr><td>${cardLink('p', p.acc, anyProjUrl(p.acc))}</td><td>${esc(p.title)}${p.cras?.length ? `<br><span class="sub">GSA: ${esc(p.cras.join(', '))}</span>` : ''}</td><td>${esc(arch)}</td><td class="n">${s.length || ''}</td><td>${cl.slice(0, 8).map(c => `<a href="#${slug(c.id)}">${esc(c.name)}</a>`).join(', ')}${cl.length > 8 ? ` +${cl.length - 8}` : ''}</td></tr>`;
  }).join('')}</tbody>`;
}
$('pq').addEventListener('input', renderProjects);

/* ---------- sources ---------- */
function renderSources() {
$('refs').innerHTML = [
  [t('ref.entrez'), `${NCBI}/biosample/?term=Durio%5Borgn%5D`],
  ['Siew et al. 2018. Genetic variation and DNA fingerprinting of durian types in Malaysia using SSR markers. PeerJ 6:e4266', 'https://peerj.com/articles/4266/'],
  ['Teh et al. 2017. The draft genome of tropical fruit durian (Durio zibethinus). Nature Genetics 49:1633', 'https://www.nature.com/articles/ng.3972'],
  ['Chromosome-scale haploid genome assembly of Durio zibethinus KanYao. Scientific Data 2025', 'https://www.nature.com/articles/s41597-025-04656-y'],
  ['Crowning the King of Fruits: population structure and relatedness in Malaysian durians. bioRxiv 2025 (preprint)', 'https://www.biorxiv.org/content/10.1101/2025.10.29.685476v1'],
  [t('ref.datasets'), 'https://www.ncbi.nlm.nih.gov/datasets/docs/v2/'],
  [t('ref.ucsc'), 'https://hgdownload.soe.ucsc.edu/hubs/'],
  [t('ref.monthong'), 'https://www.ncbi.nlm.nih.gov/datasets/genome/GCA_027921585.1/'],
  [t('ref.igv'), 'https://github.com/igvteam/igv.js'],
  [t('ref.ngdc'), `${NGDC}/bioproject/browse/PRJCA027184`],
  ['Genomic resequencing reveals genetic diversity, population structure, and core collection of durian germplasm. Communications Biology 2025 (data: PRJCA041512)', 'https://doi.org/10.1038/s42003-025-08715-3'],
  ['The development of a core SSR marker set for DNA fingerprinting in durian. Horticulturae 2026', 'https://www.mdpi.com/2311-7524/12/9/1145']
].map(([t, u]) => `<li>${link(u, t)}</li>`).join('');
$('gen').textContent = t('s.gen', {d: D.generated});
}

/* ---------- routing ---------- */
const VIEWS = ['clones', 'clone', 'match', 'genomes', 'chromosomes', 'browser', 'projects', 'sources'];
/* Each section remembers how far down it was read: going back from a clone's page (the back link or the
   phone's Back button) returns to the same place in the list, and so does switching tabs. A clone's page opens at its top. */
const scrollMem = {};
let curView = null;
function route() {
  const h = location.hash.slice(1);
  let v = VIEWS.includes(h) ? h : 'clones';
  const c = h.startsWith('clone-') && cloneBySlug[h];
  if (curView && curView !== 'clone') scrollMem[curView] = scrollY;
  if (!$('feat').hidden) showFeat('');
  if (c) { v = 'clone'; renderClone(c); }
  VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
  const back = v !== 'clone' && v !== curView && scrollMem[v] != null ? scrollMem[v] : null;
  curView = v;
  if (back !== null) requestAnimationFrame(() => scrollTo(0, back));
  const tab = '#' + (v === 'clone' ? 'clones' : v);
  for (const a of $('tabs').children) a.getAttribute('href') === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (c) $('v-clone').scrollIntoView({block: 'start'});
  const cur = $('tabs').querySelector('[aria-current]'), tb = $('tabs');
  if (cur && (cur.offsetLeft < tb.scrollLeft || cur.offsetLeft + cur.offsetWidth > tb.scrollLeft + tb.clientWidth))
    tb.scrollTo({left: cur.offsetLeft - (tb.clientWidth - cur.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  updateFades();
  if (v === 'browser') { const p = state.bpend; state.bpend = null; openBrowser(p?.g || state.bg, p?.locus); }
}
addEventListener('hashchange', route);
/* Back button: in an installed app there's no browser back button, so show one once there is a previous place
   inside the app to go to. Each in-app step is numbered in history.state; step 0 is where the app was opened. */
{
  const b = $('goback');
  const depth = () => (history.state && history.state.d) || 0;
  const mark = () => {
    if (!history.state || typeof history.state.d !== 'number') {
      const prev = +sessionStorage.getItem('durian-depth') || 0;
      history.replaceState({d: mark.ran ? prev + 1 : 0}, '');
    }
    sessionStorage.setItem('durian-depth', depth());
    b.hidden = depth() < 1;
  };
  mark(); mark.ran = true;
  addEventListener('hashchange', mark);
  b.addEventListener('click', () => { if (depth() > 0) history.back(); });
}
/* Back to top: a round arrow button that shows once the page has been scrolled down a screen or so. */
{
  const b = $('totop'), gv = $('gview').parentElement;
  /* The round buttons stay off the DNA viewer: while it reaches into the bottom of the screen they step aside. */
  const show = () => {
    b.hidden = scrollY < innerHeight * 0.8;
    const r = gv.getBoundingClientRect();
    document.body.classList.toggle('float-off', r.height > 0 && r.top < innerHeight - 8 && r.bottom > innerHeight - 90);
  };
  addEventListener('scroll', show, {passive: true});
  addEventListener('resize', show);
  addEventListener('hashchange', () => requestAnimationFrame(show));
  if (window.ResizeObserver) new ResizeObserver(show).observe(gv);
  b.addEventListener('click', () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));
  show();
}
/* Fade the edge of a sideways-scrolling strip (tabs, chromosome pictures, wide tables) while there is more to see that way. */
function fadeEdge(el) {
  const more = el.scrollWidth - el.clientWidth;
  const f = more < 2 ? '' : (el.scrollLeft > 2 ? 'l' : '') + (el.scrollLeft < more - 2 ? 'r' : '');
  if (f) el.dataset.fade = f; else delete el.dataset.fade;
}
function updateFades() { for (const el of document.querySelectorAll('.scroll, .kwrap')) fadeEdge(el); }
document.addEventListener('scroll', e => { if (e.target.matches?.('.scroll, .kwrap')) fadeEdge(e.target); }, {capture: true, passive: true});
addEventListener('resize', updateFades, {passive: true});

addEventListener('claude:export', e => e.detail.setRows('#list', filtered().map(c => ({
  Clone: c.name, 'D-number': c.dnum || '', Kind: kindOne(c.kind), 'Also called': c.aliases.join(', '),
  Samples: c.samples.length, Runs: c.runs, Sequence: gb(c.bases), Genomes: c.assemblies.join(', '),
  'SSR fingerprint': c.fingerprint ? 'yes' : '', Archives: c.sources.join(', '), Link: location.href.split('#')[0] + '#' + slug(c.id)
}))));

/* Everything drawn from script, in the current language. Called at start and when the language changes. */
function renderText() {
  I18N.applyStatic();
  showLangBtn(); renderShare();
  renderFigs(); renderFilters(); renderMatcherText(); renderGenomes(); renderSources();
  renderList(); renderProjects(); renderKaryos();
  updateFades();
}
I18N.onChange(() => {
  renderText();
  runMatch();
  if (location.hash.startsWith('#clone-') && cloneBySlug[location.hash.slice(1)]) renderClone(cloneBySlug[location.hash.slice(1)]);
  $('bq').placeholder = bPlaceholder(bAsms.find(x => x.acc === bGenome));
  if (bGenome) showSeqs(bAsms.find(x => x.acc === bGenome));
  showStatus(); showSaved();
});
/* Header: the language button shows the current language (中文 / EN / BM); a tap moves to the next. */
const LSHORT = {zh: '中文', en: 'EN', ms: 'BM'}, LORDER = ['zh', 'en', 'ms'];
function showLangBtn() {
  const b = $('langbtn');
  b.textContent = LSHORT[I18N.lang];
  b.lang = I18N.LANGS[I18N.lang];
  b.setAttribute('aria-label', t('lang.btn'));
  b.title = t('lang.btn');
}
$('langbtn').addEventListener('click', () => I18N.setLang(LORDER[(LORDER.indexOf(I18N.lang) + 1) % LORDER.length]));
/* Aa: three text sizes, remembered on this device (applied before first paint by the script in <head>). */
{
  const KEY = 'durian-fs';
  const get = () => { let f = 0; try { f = +localStorage.getItem(KEY); } catch {} return f === 1 || f === 2 ? f : 0; };
  const apply = f => { document.documentElement.classList.remove('fs1', 'fs2'); if (f) document.documentElement.classList.add('fs' + f); };
  apply(get());
  $('fsbtn').addEventListener('click', () => {
    const f = (get() + 1) % 3;
    try { localStorage.setItem(KEY, String(f)); } catch {}
    apply(f);
    updateFades();
  });
}
/* Share sheet, opened from the header button: QR code (drawn into the page by tools/make_qr.py), WhatsApp and copy link. */
function showShare(on) {
  $('share').hidden = !on;
  document.body.classList.toggle('sheet-open', on);
  if (on) { $('shareStatus').textContent = ''; $('shareclose').focus(); } else $('sharebtn').focus();
}
$('sharebtn').addEventListener('click', () => showShare(true));
$('shareclose').addEventListener('click', () => showShare(false));
$('share').addEventListener('click', e => { if (e.target === $('share')) showShare(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('share').hidden) showShare(false); });
const APPURL = 'https://stanleywoosweeleong.github.io/DurianDNA/';
function renderShare() {
  $('shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(t('share.msg') + '\n' + APPURL);
  $('shareStatus').textContent = '';
}
$('shareCopy').addEventListener('click', async () => {
  const say = (m, err) => { $('shareStatus').textContent = m; $('shareStatus').classList.toggle('err', !!err); };
  try { await navigator.clipboard.writeText(APPURL); say(t('share.copied')); }
  catch {
    const r = document.createRange(); r.selectNodeContents($('shareUrl'));
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    say(ok ? t('share.copied') : t('share.copyFail'), !ok);
  }
});

/* Language: the button in the header, and a full-screen picker on first launch (nothing valid saved). */
function showLangPick(on) {
  $('langpick').hidden = !on;
  document.body.classList.toggle('picking', on);
  for (const n of document.querySelectorAll('body > header, body > nav, body > main, body > footer')) n.inert = on;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#langpick [data-lang]'); if (!b) return;
  if (I18N.setLang(b.dataset.lang) && b.closest('#langpick')) { showLangPick(false); scrollTo(0, 0); }
});
if (I18N.firstLaunch) { showLangPick(true); $('langpick').focus(); }

function start(saved) {
  Object.assign(state, saved || {});
  if (!['data', 'name', 'dnum'].includes(state.sort)) state.sort = 'data';
  $('q').value = state.q;
  showBg();
  renderText();
  if (Array.isArray(saved?.fp) && !state.preset) { writeFp(saved.fp); runMatch(); } else loadPreset();
  route();
}
window.claude?.hot?.snapshot?.(() => state);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
