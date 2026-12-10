const MAX_DELAY_MS = 15000;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate') {
    return;
  }
  if (!url.pathname.endsWith('/slow.html')) {
    return;
  }

  const rawDelay = Number.parseInt(url.searchParams.get('delay') || '0', 10);
  if (!Number.isFinite(rawDelay) || rawDelay <= 0) {
    return;
  }

  const delayMs = Math.min(rawDelay, MAX_DELAY_MS);
  const targetUrl = new URL('./slow.html', self.location.href).href;

  event.respondWith(
    (async () => {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return fetch(targetUrl, {cache: 'no-store'});
    })()
  );
});
