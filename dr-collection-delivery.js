/* Collection only: critical CSS + markup conceal providers before first paint. */
(() => {
  'use strict';
  const configs = [
    { host: '.instagram-highlights', target: '.sk-ww-instagram-story-highlights', highlights: true },
    { host: '.instagram-grid', target: '.elfsight-app-149e3c46-7ba9-47e5-b87f-8d51c5619fc4', highlights: false }
  ];
  // Include open shadow roots; the opacity gate also conceals closed roots.
  function rootsOf(target) {
    const roots = [target];
    for (let i = 0; i < roots.length; i++) {
      const root = roots[i];
      if (root.shadowRoot) roots.push(root.shadowRoot);
      for (const el of root.querySelectorAll('*')) if (el.shadowRoot) roots.push(el.shadowRoot);
    }
    return roots;
  }
  function usableImage(img) {
    const rect = img.getBoundingClientRect();
    return img.complete && img.naturalWidth > 48 && img.naturalHeight > 48 && rect.width > 32 && rect.height > 32;
  }
  function hasVisibleMedia(el) {
    if ([...el.querySelectorAll('img')].some(usableImage)) return true;
    for (const child of [el, ...el.querySelectorAll('[style]')]) {
      const bg = getComputedStyle(child).backgroundImage;
      const rect = child.getBoundingClientRect();
      if (bg.includes('url(') && rect.width > 32 && rect.height > 32) return true;
    }
    return false;
  }
  for (const config of configs) {
    const host = document.querySelector(config.host), target = host?.querySelector(config.target);
    const status = host?.querySelector(':scope > .dr-delivery-status'), message = status?.querySelector('span');
    if (!target || !status || !message) continue;
    let done = false, started = false, timeout, poll, revealTimer, viewportObserver, consecutive = 0;
    function ready() {
      const roots = rootsOf(target);
      if (config.highlights) {
        const items = roots.flatMap(root => [...root.querySelectorAll('.sk-posts-story-item')]);
        return items.length > 0 && items.some(hasVisibleMedia);
      }
      return roots.some(root => [...root.querySelectorAll('img')].filter(usableImage).length >= 3 ||
        [...root.querySelectorAll('[class*="post" i]')].filter(el => /(?:post[-_](?:image|media|picture)|(?:image|media)[-_]container)/i.test(el.className?.toString() || '') && hasVisibleMedia(el)).length >= 3);
    }
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timeout); clearInterval(poll); clearTimeout(revealTimer);
      viewportObserver?.disconnect();
      // Remove all temporary styling at once; restore the original provider layout.
      host.classList.remove('dr-delivery-pending');
      status.remove();
    }
    function check() {
      if (done) return;
      if (!ready()) { consecutive = 0; clearTimeout(revealTimer); revealTimer = undefined; return; }
      if (++consecutive >= 2 && !revealTimer) revealTimer = setTimeout(() => {
        revealTimer = undefined;
        if (ready()) finish(); else consecutive = 0;
      }, 250);
    }
    function unavailable() {
      if (done) return;
      message.textContent = 'TEMPORARILY UNAVAILABLE';
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = 'TRY AGAIN';
      retry.addEventListener('click', () => location.reload());
      status.append(retry);
      // Keep checking slowly so late successful provider delivery still recovers.
      clearInterval(poll); poll = setInterval(check, 1500);
    }
    function start() {
      if (started || done) return;
      started = true; viewportObserver?.disconnect();
      check(); poll = setInterval(check, 350); timeout = setTimeout(unavailable, 20000);
    }
    if ('IntersectionObserver' in window) {
      viewportObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) start();
      }, { rootMargin: '200px' });
      viewportObserver.observe(host);
    } else start();
  }
})();
