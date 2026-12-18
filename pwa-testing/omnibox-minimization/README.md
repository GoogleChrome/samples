# Omnibox Minimization Test Site

Static test site for manual testing of Android Chrome toolbar behavior across
navigations.

## Pages

- `index.html`: Main hub with same-origin links, JS navigation, reload,
  Speculation Rules prerender, same-document navigation, delayed load links,
  cross-origin links, a sandboxed iframe top-level link, `target="_blank"`,
  and an editable text input.
- `page2.html`: Same-origin destination page displaying load timestamp and
  BFCache (`pageshow.persisted`) status, with links back to Page 1,
  `window.history.back()`, and a cross-origin link.
- `short.html`, `overflow-hidden.html`, `overscroll-contain.html`,
  `touch-none.html` (+ `mock-pages.js`): Short and non-scrollable destination
  pages modeled after distinct real-world layouts (order receipt, dark photo
  lightbox, chat app shell with inner `overscroll-behavior-y: contain` thread,
  and interactive draggable map with a `touch-action: none` vs.
  `JS touchmove.preventDefault()` toggle).
- `slow.html` + `sw.js`: Service Worker delays navigation responses to
  `slow.html?delay=<ms>` before commit and displays measured TTFB.
- `prerender.html`: Speculation Rules prerender destination displaying
  `PerformanceNavigationTiming.activationStart`.
