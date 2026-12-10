(() => {
  const loadTime = new Date();
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  const formatTime = (d) =>
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.` +
    `${pad(d.getMilliseconds(), 3)}`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  };

  setText('load-time', formatTime(loadTime));

  const updateScroll = () => {
    setText('scroll-y', `${Math.round(window.scrollY)} px`);
    const doc = document.documentElement;
    setText(
      'viewport-heights',
      `${doc.scrollHeight} / ${doc.clientHeight} px`
    );
  };
  updateScroll();
  window.addEventListener('scroll', updateScroll, {passive: true});
  window.addEventListener('resize', updateScroll, {passive: true});

  window.addEventListener('pageshow', (event) => {
    setText('bfcache-status', event.persisted ? 'YES (restored)' : 'No (fresh)');
  });

  const navEntry = performance.getEntriesByType('navigation')[0];
  if (navEntry) {
    const startRef = navEntry.fetchStart || navEntry.startTime || 0;
    const delayMs = Math.max(0, Math.round(navEntry.responseStart - startRef));
    setText('ttfb-ms', `${delayMs} ms`);

    const activationStart = navEntry.activationStart || 0;
    setText(
      'prerender-status',
      activationStart > 0
        ? `YES (${Math.round(activationStart)} ms)`
        : 'No (normal)'
    );
  }

  const updateSwStatus = () => {
    if (!('serviceWorker' in navigator)) {
      setText('sw-status', 'Unsupported');
      return;
    }
    if (navigator.serviceWorker.controller) {
      setText('sw-status', 'Active (ready)');
    } else {
      setText('sw-status', 'Registering...');
    }
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', updateSwStatus);
    navigator.serviceWorker
      .register('./sw.js', {scope: './'})
      .then(() => navigator.serviceWorker.ready)
      .then(updateSwStatus)
      .catch((err) => {
        setText('sw-status', `Error: ${err.message}`);
      });
  }
  updateSwStatus();

  // Wire up common JS action buttons if present on the current page.
  const bindClick = (id, handler) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', handler);
    }
  };

  bindClick('btn-js-same-origin', () => {
    window.location.href = 'page2.html';
  });

  bindClick('btn-js-reload', () => {
    window.location.reload();
  });

  bindClick('btn-js-cross-origin', () => {
    window.location.href = 'https://example.com/';
  });

  let spaStep = 0;
  bindClick('btn-spa-pushstate', () => {
    spaStep += 1;
    window.history.pushState({spaStep}, '', `?spa=${spaStep}`);
    setText('spa-status', `pushState URL: ?spa=${spaStep}`);
  });

  bindClick('btn-history-back', () => {
    window.history.back();
  });

  const sandboxFrame = document.getElementById('sandbox-frame');
  if (sandboxFrame) {
    const page2Url = new URL('page2.html', window.location.href).href;
    sandboxFrame.srcdoc =
      '<!DOCTYPE html><meta charset="utf-8">' +
      '<style>body{margin:8px;font-family:system-ui,sans-serif;}' +
      'a{display:block;padding:12px;background:#f3f4f6;' +
      'border:1px solid #d0d7de;border-radius:8px;color:#1f2328;' +
      'font-weight:600;text-decoration:none;}</style>' +
      `<a href="${page2Url}" target="_top">` +
      'Sandboxed iframe top-level link &rarr; Page 2</a>';
  }
})();
