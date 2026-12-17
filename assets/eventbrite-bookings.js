'use strict';

(() => {
  const bookings = document.querySelector('[data-dated-bookings]');
  const cards = [...document.querySelectorAll('[data-booking-event-end]')];
  if (!cards.length) return;
  const bookingLabels = new WeakMap();
  let timer;
  const update = () => {
    window.clearTimeout(timer);
    const now = Date.now();
    let next = Infinity;
    cards.forEach((card) => {
      const cutoff = Date.parse(card.dataset.bookingCutoff);
      const end = Date.parse(card.dataset.bookingEventEnd);
      const invalid = !Number.isFinite(cutoff) || !Number.isFinite(end) || cutoff > end;
      const ended = invalid || now >= end;
      const closed = invalid || now >= cutoff;
      if (!card.hasAttribute('data-booking-preserve-card')) card.hidden = ended;
      const flyer = card.querySelector('[data-booking-flyer]');
      const link = card.querySelector('[data-booking-link]');
      if (flyer && link) {
        if (!bookingLabels.has(flyer)) bookingLabels.set(flyer, flyer.getAttribute('aria-label'));
        if (closed) {
          const href = flyer.dataset.bookingFallbackHref;
          const label = flyer.dataset.bookingFallbackLabel;
          if (href) flyer.setAttribute('href', href);
          else flyer.removeAttribute('href');
          if (label) flyer.setAttribute('aria-label', label);
          else flyer.removeAttribute('aria-label');
        } else {
          flyer.setAttribute('href', link.href);
          const label = bookingLabels.get(flyer);
          if (label) flyer.setAttribute('aria-label', label);
        }
        link.hidden = closed;
      }
      const openNote = card.querySelector('[data-booking-open-only]');
      if (openNote) openNote.hidden = closed;
      const fallback = card.querySelector('[data-booking-closed]');
      if (fallback) fallback.hidden = !closed || ended;
      if (!closed) next = Math.min(next, cutoff);
      if (!ended) next = Math.min(next, end);
    });
    if (bookings) {
      bookings.hidden = [...bookings.querySelectorAll('[data-booking-event-end]')].every((card) => card.hidden);
    }
    if (Number.isFinite(next)) timer = window.setTimeout(update, Math.min(next - now, 2147483647));
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  update();
})();
