'use strict';

(() => {
  const controls = [...document.querySelectorAll('[data-home-reserve]')];
  const bottomBar = document.querySelector('[data-home-sticky]');
  if (!controls.length) return;

  let request;
  let timer;
  let knownCutoffs = [];
  const explicitChicagoTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?-(?:05|06):00$/;
  const time = (value) => explicitChicagoTime.test(value || '') ? Date.parse(value) : NaN;

  function eventbriteLink(anchor) {
    if (!anchor) return null;
    try {
      const url = new URL(anchor.getAttribute('href'));
      if (url.origin !== 'https://www.eventbrite.com' || url.username || url.password || url.search || url.hash) return null;
      return /^\/e\/[a-z0-9]+(?:-[a-z0-9]+)*-(?:registration|tickets)-\d+\/?$/.test(url.pathname) ? url.href : null;
    } catch {
      return null;
    }
  }

  function setVisible(visible) {
    bottomBar?.classList.toggle('has-open-reservations', visible);
    for (const control of controls) control.hidden = !visible;
  }

  function update() {
    if (request) return request;
    window.clearTimeout(timer);
    request = (async () => {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 3500);
      try {
        const response = await fetch('/events', { cache: 'no-cache', signal: controller.signal, redirect: 'error' });
        if (!response.ok) throw new Error('Events unavailable');
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        const hub = doc.querySelector('main #reserve-a-table');
        const now = Date.now();
        const bookings = [];
        const boundaries = [];
        for (const card of hub?.querySelectorAll('[data-booking-event-end]') || []) {
          const cutoff = time(card.dataset.bookingCutoff);
          const end = time(card.dataset.bookingEventEnd);
          const opens = card.hasAttribute('data-booking-opens') ? time(card.dataset.bookingOpens) : -Infinity;
          const button = eventbriteLink(card.querySelector('a[data-booking-link]'));
          const flyer = eventbriteLink(card.querySelector('a[data-booking-flyer]'));
          if (!Number.isFinite(cutoff) || !Number.isFinite(end) || cutoff > end || now >= cutoff || !button || button !== flyer) continue;
          if (card.hasAttribute('data-booking-opens') && (!Number.isFinite(opens) || opens >= cutoff)) continue;
          if (now < opens) {
            boundaries.push(opens);
            continue;
          }
          bookings.push(cutoff);
          boundaries.push(cutoff);
        }
        knownCutoffs = bookings;
        setVisible(bookings.length > 0);
        if (boundaries.length) {
          const next = Math.min(...boundaries);
          timer = window.setTimeout(() => {
            setVisible(knownCutoffs.some((cutoff) => Date.now() < cutoff));
            update();
          }, Math.max(0, Math.min(next - Date.now(), 2147483647)));
        }
      } catch {
        knownCutoffs = [];
        setVisible(false);
      } finally {
        window.clearTimeout(timeout);
      }
    })().finally(() => { request = null; });
    return request;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      setVisible(knownCutoffs.some((cutoff) => Date.now() < cutoff));
      update();
    }
  });
  update();
})();
