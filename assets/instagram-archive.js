'use strict';

for (const toggle of document.querySelectorAll('.ig-post-toggle')) {
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  const source = toggle.dataset.igSrc;
  const label = toggle.dataset.igLabel;
  if (!panel || !label || !/^https:\/\/www\.instagram\.com\/p\/[A-Za-z0-9_-]+\/embed\/$/.test(source || '')) continue;

  const setOpen = (opening) => {
    if (opening) {
      const frame = document.createElement('iframe');
      frame.title = `Instagram image: ${label}`;
      frame.referrerPolicy = 'no-referrer';
      frame.src = source;
      panel.replaceChildren(frame);
    } else {
      panel.replaceChildren();
    }
    panel.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    const action = opening ? 'Hide Instagram image' : 'Show Instagram image';
    toggle.textContent = action;
    toggle.setAttribute('aria-label', `${action}: ${label}`);
  };

  let previewObserver;
  toggle.addEventListener('click', () => {
    previewObserver?.disconnect();
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  toggle.hidden = false;

  if (toggle.hasAttribute('data-ig-preview') && 'IntersectionObserver' in window) {
    previewObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setOpen(true);
    }, { rootMargin: '65px 0px' });
    previewObserver.observe(toggle);
  }
}
