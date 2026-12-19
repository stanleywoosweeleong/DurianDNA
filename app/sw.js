/* Serves genomes/<acc>/genome.2bit as one file, stitched from the chunks
   genome.2bit.0, .1, ... (GitHub limits single files to 100 MB).
   Only that URL is handled; every other request goes straight to the network. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const manifests = {};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin || !u.pathname.endsWith('/genome.2bit')) return;
  e.respondWith(joined(u.href.slice(0, -'genome.2bit'.length), e.request.headers.get('range')));
});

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
    parts.push(fetch(`${base}genome.2bit.${i}`, {headers: {Range: `bytes=${a}-${b}`}}).then(async res => {
      if (!res.ok) throw new Error(`chunk ${i}: ${res.status}`);
      const buf = await res.arrayBuffer();
      return res.status === 206 ? buf : buf.slice(a, b + 1); // server ignored Range
    }));
  }
  const body = new Blob(await Promise.all(parts));
  const headers = {'Content-Type': 'application/octet-stream', 'Content-Length': String(body.size), 'Accept-Ranges': 'bytes'};
  if (!r) return new Response(body, {status: 200, headers});
  headers['Content-Range'] = `bytes ${start}-${end}/${m.size}`;
  return new Response(body, {status: 206, headers});
}
