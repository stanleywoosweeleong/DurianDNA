/* Service worker for the durian app.
   1. Phone caching and offline start for the installed app:
      - core app files are saved when the worker installs;
      - the app's own files (page, scripts, styles, data) open from the saved copy at once, all from one
        version, so a slow connection can never mix an old file with a new one;
      - when the page asks ("check"), on opening and whenever the installed app comes back to the front,
        every app file is fetched again past the browser cache. Only when all of them arrive are they saved,
        together. If any changed, the time is noted and the page is told ("updated"), so it offers Refresh;
        a page that missed the message sees the noted time on its next check;
      - other files from this site: network first, saved copy as fallback;
      - igv.js (pinned version) and Google font files: saved once, reused;
      - genome data (byte ranges from UCSC or from this site): every piece
        viewed is saved, reused for 30 days, oldest dropped past 60 MB.
   2. Serves genomes/<acc>/genome.2bit as one file, stitched from the chunks
      genome.2bit.0, .1, ... (GitHub limits single files to 100 MB). */
const SHELL = 'durian-shell-v1', STATIC = 'durian-static-v1', DNA = 'durian-dna-v1';
const DNA_MAX_BYTES = 60e6, DNA_MAX_AGE = 30 * 864e5, DNA_MAX_PIECE = 4e6;
const GENOME_HOSTS = ['hgdownload.soe.ucsc.edu'];

/* Saved at install, so the installed app opens even with no connection. */
const CORE = ['./', 'index.html', 'i18n.js', 'app.js', 'app.css', 'data.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.svg',
  'ixx/GCF_002303985.1.ixx', 'ixx/GCF_047325235.1.ixx'];
/* The app's own files: always served from one saved set, replaced only as a whole set by the check below. */
const APP_FILES = ['./', 'index.html', 'app.js', 'app.css', 'i18n.js', 'data.js', 'manifest.webmanifest'];
const appUrls = () => APP_FILES.map(f => new URL(f, self.registration.scope).href);
const STAMP = () => new URL('__update-stamp', self.registration.scope).href;
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(async f => {
    const url = new URL(f, self.registration.scope).href;
    if (await c.match(url)) return;                  // keep the saved set; the page's check replaces it as a whole
    try { const res = await fetch(url, {cache: 'no-cache'}); if (res.ok && res.status === 200) await c.put(url, res); } catch {}
  }))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  /* Other apps on stanleywoosweeleong.github.io share this cache storage, so only this app's own old caches are removed. */
  const OWN_OLD = [];
  for (const k of await caches.keys()) if (OWN_OLD.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url), range = req.headers.get('range');
  if (u.origin === self.location.origin && u.pathname.endsWith('/genome.2bit')) {
    e.respondWith(joined(u.href.slice(0, -'genome.2bit'.length), range));
  } else if (range && (u.origin === self.location.origin || GENOME_HOSTS.includes(u.hostname))) {
    e.respondWith(rangeResponse(req.url, range));
  } else if (GENOME_HOSTS.includes(u.hostname)) {
    e.respondWith(savedFirst(DNA, req, true));
  } else if (u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(savedFirst(STATIC, req, false));
  } else if (u.origin === self.location.origin && (req.mode === 'navigate' || appUrls().includes(u.origin + u.pathname))) {
    e.respondWith(appFile(req, u));
  } else if (u.origin === self.location.origin) {
    e.respondWith(networkFirst(req));
  }
});

/* ---------- the app's own files: saved copy first ---------- */
async function appFile(req, u) {
  const cache = await caches.open(SHELL);
  const key = req.mode === 'navigate' ? new URL('./', self.registration.scope).href : u.origin + u.pathname;
  const saved = await cache.match(key);
  if (saved) return saved;
  const res = await fetch(req.mode === 'navigate' ? key : req, {cache: 'no-cache'});
  if (res.ok && res.status === 200) await cache.put(key, res.clone());
  return res;
}

/* ---------- other files from this site: network first, saved copy as fallback ---------- */
async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  const net = (req.mode === 'navigate' ? fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}) : fetch(req, {cache: 'no-cache'})).then(res => {
    if (res.ok && res.status === 200) cache.put(req, res.clone());
    return res;
  });
  const saved = await cache.match(req, {ignoreSearch: req.mode === 'navigate'});
  if (!saved) return net;
  const timeout = new Promise(ok => setTimeout(() => ok(null), 3000));
  try {
    return (await Promise.race([net, timeout])) || saved;
  } catch {
    return saved;
  }
}

/* ---------- static or whole genome files: saved copy first ---------- */
async function savedFirst(name, req, expire) {
  const cache = await caches.open(name);
  const saved = await cache.match(req);
  if (saved && (!expire || fresh(saved))) return saved;
  try {
    const res = await fetch(req);
    if (res.ok && res.status === 200) cache.put(req, stamp(res.clone()));
    return res;
  } catch (err) {
    if (saved) return saved;
    throw err;
  }
}

/* ---------- genome byte ranges ----------
   The Cache API cannot store partial (206) responses, so each piece is saved
   as a whole response under a key that names the range. */
const rangeKey = (url, a, b) => `${url}${url.includes('?') ? '&' : '?'}durian-range=${a}-${b}`;
const fresh = res => Date.now() - (+res.headers.get('x-saved') || 0) < DNA_MAX_AGE;
function stamp(res) {
  const h = new Headers(res.headers);
  h.set('x-saved', String(Date.now()));
  return new Response(res.body, {status: res.status, statusText: res.statusText, headers: h});
}

/* Fetch bytes a..b of url (b inclusive), from the phone's cache when possible.
   Returns {buf, total, status}. */
async function cachedRange(url, a, b) {
  const cache = await caches.open(DNA);
  const key = b === undefined ? null : rangeKey(url, a, b);
  if (key) {
    const saved = await cache.match(key);
    if (saved && fresh(saved)) return {buf: await saved.arrayBuffer(), total: saved.headers.get('x-total'), status: 206};
  }
  const res = await fetch(url, {headers: {Range: `bytes=${a}-${b === undefined ? '' : b}`}});
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const total = (res.headers.get('content-range') || '').split('/')[1] || '';
  if (key && res.status === 206 && buf.byteLength <= DNA_MAX_PIECE) {
    await cache.put(key, new Response(buf, {headers: {'x-saved': String(Date.now()), 'x-total': total, 'Content-Length': String(buf.byteLength)}}));
    trim();
  }
  return {buf, total, status: res.status};
}

async function rangeResponse(url, range) {
  const r = /^bytes=(\d+)-(\d*)$/.exec(range.trim());
  if (!r) return fetch(url, {headers: {Range: range}});
  const a = +r[1], b = r[2] === '' ? undefined : +r[2];
  try {
    const {buf, total, status} = await cachedRange(url, a, b);
    if (status !== 206) return new Response(buf, {status});
    const end = a + buf.byteLength - 1;
    return new Response(buf, {status: 206, headers: {
      'Content-Range': `bytes ${a}-${end}/${total || '*'}`, 'Content-Length': String(buf.byteLength),
      'Content-Type': 'application/octet-stream', 'Accept-Ranges': 'bytes'}});
  } catch {
    return fetch(url, {headers: {Range: range}});
  }
}

/* Keep saved genome data under DNA_MAX_BYTES, dropping the oldest pieces first. */
let trimming = false, putsSinceTrim = 0;
async function trim() {
  if (trimming || ++putsSinceTrim < 20) return;
  trimming = true; putsSinceTrim = 0;
  try {
    const cache = await caches.open(DNA);
    const keys = await cache.keys();
    const items = [];
    let total = 0;
    for (const k of keys) {
      const res = await cache.match(k);
      if (!res) continue;
      const size = +res.headers.get('Content-Length') || 0, t = +res.headers.get('x-saved') || 0;
      if (Date.now() - t > DNA_MAX_AGE) { await cache.delete(k); continue; }
      items.push({k, size, t}); total += size;
    }
    items.sort((x, y) => x.t - y.t);
    for (const it of items) {
      if (total <= DNA_MAX_BYTES) break;
      await cache.delete(it.k); total -= it.size;
    }
  } finally {
    trimming = false;
  }
}

self.addEventListener('message', e => {
  if (e.data === 'clear-dna') e.waitUntil(caches.delete(DNA).then(() => e.source?.postMessage('dna-cleared')));
});

/* ---------- Monthong: one virtual 2bit file from several chunks ---------- */
const manifests = {};
async function joined(base, range) {
  const m = await (manifests[base] ||= fetch(base + 'genome.json').then(r => {
    if (!r.ok) throw new Error('manifest ' + r.status);
    return r.json();
  }).catch(err => { delete manifests[base]; throw err; }));
  const r = /bytes=(\d+)-(\d*)/.exec(range || '');
  const start = r ? +r[1] : 0;
  const end = r && r[2] ? Math.min(+r[2], m.size - 1) : m.size - 1;
  if (start > end) return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${m.size}`}});
  const parts = [];
  for (let i = Math.floor(start / m.chunk); i * m.chunk <= end; i++) {
    const a = Math.max(start, i * m.chunk) - i * m.chunk, b = Math.min(end, (i + 1) * m.chunk - 1) - i * m.chunk;
    parts.push(cachedRange(`${base}genome.2bit.${i}`, a, b).then(({buf, status}) =>
      status === 206 ? buf : buf.slice(a, b + 1))); // server ignored Range
  }
  const body = new Blob(await Promise.all(parts));
  const headers = {'Content-Type': 'application/octet-stream', 'Content-Length': String(body.size), 'Accept-Ranges': 'bytes'};
  if (!r) return new Response(body, {status: 200, headers});
  headers['Content-Range'] = `bytes ${start}-${end}/${m.size}`;
  return new Response(body, {status: 206, headers});
}

/* ---------- update check, asked for by the page ----------
   Every app file is fetched past the browser cache (GitHub Pages lets browsers reuse a file for 10 minutes).
   Only if all arrive are they compared and saved, as one set. If any changed, the time is noted and every
   open window is told; the asking window is also told the last noted time, so a missed message is caught. */
function sameBytes(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}
let checking = null;
async function check() {
  const cache = await caches.open(SHELL), urls = appUrls();
  let fresh;
  try {
    fresh = await Promise.all(urls.map(async url => {
      const res = await fetch(url, {cache: 'no-cache'});
      if (!res.ok || res.status !== 200) throw new Error(url + ' ' + res.status);   // an error page never replaces the app
      return {url, res, buf: await res.clone().arrayBuffer()};
    }));
  } catch { fresh = null; }                         // offline or a file missing: keep the saved set as it is
  if (fresh) {
    let changed = false;
    for (const f of fresh) {
      const old = await cache.match(f.url);
      if (!old || !sameBytes(await old.arrayBuffer(), f.buf)) changed = true;
    }
    if (changed) {
      await Promise.all(fresh.map(f => cache.put(f.url, f.res)));
      await cache.put(STAMP(), new Response(String(Date.now())));
    }
  }
  const s = await cache.match(STAMP());
  return s ? +(await s.text()) || 0 : 0;
}
self.addEventListener('message', e => {
  if (e.data !== 'check') return;
  e.waitUntil((async () => {
    const at = await (checking ||= check().finally(() => { checking = null; }));
    if (!at) return;
    const wins = await self.clients.matchAll({type: 'window'});
    if (e.source && !wins.some(w => w.id === e.source.id)) wins.push(e.source);
    for (const c of wins) c.postMessage({type: 'updated', at});
  })());
});
