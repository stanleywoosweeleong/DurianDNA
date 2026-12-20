/* Service worker for the durian app.
   1. Phone caching and offline start for the installed app:
      - core app files are saved when the worker installs;
      - the app's own files (page, scripts, styles, data) open from the saved copy at once. Each version of
        them lives in its own cache (durian-app-<time>), written in full and marked complete before it is used,
        and an open page keeps reading the version it started with (saved, so a restarted worker remembers),
        so an old file never meets a new one. A version is deleted only once no open page uses it;
      - when the page asks ("check"), on opening and whenever the installed app comes back to the front,
        every app file is fetched again past the browser cache. Only when all of them arrive, and one differs,
        is a new version written. The time is noted and the page is told ("updated"), so it offers Refresh;
        a page that missed the message sees the noted time on its next check;
      - other files from this site: network first, saved copy as fallback;
      - igv.js (pinned version) and Google font files: saved once, reused;
      - genome data (byte ranges from UCSC or from this site): every piece
        viewed is saved, reused for 30 days, oldest dropped past 60 MB.
   2. Serves genomes/<acc>/genome.2bit as one file, stitched from the chunks
      genome.2bit.0, .1, ... (GitHub limits single files to 100 MB). The list of chunks (genome.json)
      is saved too, so saved DNA still opens offline after the phone has stopped this worker. */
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
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await Promise.all(CORE.filter(f => !APP_FILES.includes(f)).map(async f => {
      const url = new URL(f, self.registration.scope).href;
      if (await c.match(url)) return;
      try { const res = await fetch(url, {cache: 'no-cache'}); if (res.ok && res.status === 200) await c.put(url, res); } catch {}
    }));
    if (!(await appVersions()).done.length) await runCheck().catch(() => {});   // first complete version of the app files
  })());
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
    e.respondWith(appFile(e, u));
  } else if (u.origin === self.location.origin) {
    e.respondWith(networkFirst(req));
  }
});

/* ---------- the app's own files: saved copy first, one complete version per page ---------- */
const APP_PREFIX = 'durian-app-';
const DONE = () => new URL('__complete', self.registration.scope).href;
const appTime = name => +name.slice(APP_PREFIX.length) || 0;
/* All app-file caches, newest first, and those marked complete. */
async function appVersions() {
  const names = (await caches.keys()).filter(k => k.startsWith(APP_PREFIX)).sort((x, y) => appTime(y) - appTime(x));
  const done = [];
  for (const n of names) if (await (await caches.open(n)).match(DONE())) done.push(n);
  return {names, done};
}
/* The version new pages open with. SHELL holds the files of installs from before versions existed,
   and of a first visit while the first version is still being written. */
let active = null;
async function activeApp() {
  if (active && (active === SHELL || await caches.has(active))) return active;
  return (active = (await appVersions()).done[0] || SHELL);
}
/* Which version each open page started with, so its later files come from the same one.
   Kept in memory and saved in SHELL (as {clientId: {v: version, t: time}}), because the browser can stop
   this worker between a page's first file and its last; a restarted worker reads it back. */
const PINS = () => new URL('__pins', self.registration.scope).href;
let pinsLoad = null, pinsWrite = Promise.resolve();
function pins() {
  return pinsLoad ||= (async () => {
    try {
      const r = await (await caches.open(SHELL)).match(PINS());
      return new Map(r ? Object.entries(await r.json()) : []);
    } catch { return new Map(); }
  })();
}
async function savePins() {
  const json = JSON.stringify(Object.fromEntries(await pins()));
  return pinsWrite = pinsWrite.then(async () => (await caches.open(SHELL)).put(PINS(), new Response(json))).catch(() => {});
}
/* Forget pages that have closed or moved on. A page whose first file was just served may not be listed
   as a client yet, so pins younger than a minute are kept. Returns the versions open pages still use. */
async function livePins() {
  const m = await pins();
  const open = new Set((await self.clients.matchAll({includeUncontrolled: true, type: 'all'})).map(c => c.id));
  let dropped = false;
  for (const [id, p] of m) if (!open.has(id) && Date.now() - p.t > 6e4) { m.delete(id); dropped = true; }
  if (dropped) await savePins();
  return new Set([...m.values()].map(p => p.v));
}
async function appFile(e, u) {
  const req = e.request, nav = req.mode === 'navigate';
  let name = nav ? null : (await pins()).get(e.clientId)?.v;
  if (!name || (name !== SHELL && !(await caches.has(name)))) name = await activeApp();
  if (nav && e.resultingClientId) {
    (await pins()).set(e.resultingClientId, {v: name, t: Date.now()});
    e.waitUntil(savePins());                       // the worker stays alive until the pin is saved
  }
  const key = nav ? new URL('./', self.registration.scope).href : u.origin + u.pathname;
  const saved = await (await caches.open(name)).match(key);
  if (saved) return saved;
  const res = await fetch(nav ? key : req, {cache: 'no-cache'});
  if (name === SHELL && res.ok && res.status === 200) await (await caches.open(SHELL)).put(key, res.clone());   // a complete version is never changed
  return res;
}
/* Write a full set of app files into a new cache, mark it complete, then make it the one new pages use.
   If any write fails the half-written cache is dropped and the previous version stays in use. */
async function stageVersion(files) {
  const name = APP_PREFIX + Date.now();
  try {
    const c = await caches.open(name);
    for (const f of files) await c.put(f.url, f.res);
    await c.put(DONE(), new Response('1'));
  } catch (err) {
    await caches.delete(name).catch(() => {});
    throw err;
  }
  active = name;
  await cleanVersions();
  return name;
}
/* Keep the newest complete version and every version an open page still reads; drop the others, and
   half-written ones left by an interrupted update more than ten minutes ago. Runs after each check,
   so a version is removed soon after the last page using it closes. */
async function cleanVersions() {
  const {names, done} = await appVersions();
  const used = await livePins();
  for (const n of names) {
    if (n === done[0] || used.has(n)) continue;
    if (!done.includes(n) && Date.now() - appTime(n) < 6e5) continue;
    await caches.delete(n);
  }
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
/* The chunk list is kept in memory, and saved in SHELL: this worker's own fetches do not pass through
   its fetch handler, so without the saved copy a worker restarted offline could not read saved DNA. */
const manifests = {};
async function manifest(base) {
  const url = base + 'genome.json', cache = await caches.open(SHELL);
  const fromNet = async () => {
    const r = await fetch(url, {cache: 'no-cache'});
    if (!r.ok) throw new Error('manifest ' + r.status);
    const m = await r.clone().json();
    if (!(m.size > 0 && m.chunk > 0)) throw new Error('manifest');
    await cache.put(url, r);
    return m;
  };
  const saved = await cache.match(url);
  if (!saved) return fromNet();
  fromNet().catch(() => {});                         // refresh quietly for next time
  return saved.json();
}
async function joined(base, range) {
  const m = await (manifests[base] ||= manifest(base).catch(err => { delete manifests[base]; throw err; }));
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
const runCheck = () => checking ||= check().finally(() => { checking = null; });
async function check() {
  const cache = await caches.open(SHELL), urls = appUrls();
  const current = await activeApp(), saved = await caches.open(current);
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
      const old = await saved.match(f.url);
      if (old ? !sameBytes(await old.arrayBuffer(), f.buf) : current !== SHELL) changed = true;   // a first visit is not an update
    }
    /* Also write a first version for installs that still read the older single cache. */
    if (changed || current === SHELL) {
      try { await stageVersion(fresh); } catch { changed = false; }   // a failed write keeps the version in use
      if (changed) await cache.put(STAMP(), new Response(String(Date.now()))).catch(() => {});
    }
  }
  await cleanVersions().catch(() => {});
  const s = await cache.match(STAMP());
  return s ? +(await s.text()) || 0 : 0;
}
self.addEventListener('message', e => {
  if (e.data !== 'check') return;
  e.waitUntil((async () => {
    const at = await runCheck();
    if (!at) return;
    const wins = await self.clients.matchAll({type: 'window'});
    if (e.source && !wins.some(w => w.id === e.source.id)) wins.push(e.source);
    for (const c of wins) c.postMessage({type: 'updated', at});
  })());
});
