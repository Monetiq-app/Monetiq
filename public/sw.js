// No Cache Storage, API interception, background sync or financial data.
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(fetch(request, { cache: 'no-store' }).catch(() => new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Monetiq offline</title>
    <style>
      body{display:grid;place-content:center;min-height:95vh;padding:0 1.5rem;background:#f8f7f2;color:#203027;font:1rem/1.6 system-ui}
      a{display:inline-block;background:#285943;color:white;border-radius:.75rem;padding:.75rem 1.25rem}
      @media(prefers-color-scheme:dark){body{background:#111713;color:#f1f3ed}}
    </style></head><body><main><h1>Monetiq is offline</h1>
    <p>Reconnect to open your account. Financial data is unavailable offline.</p>
    <a href="/">Try again</a></main></body></html>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  )));
});
