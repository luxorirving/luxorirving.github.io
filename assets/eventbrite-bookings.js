'use strict';

(() => {
  const bookings = document.querySelector('[data-dated-bookings]');
  if (!bookings) return;
  const cards = [...bookings.querySelectorAll('[data-booking-event-end]')];
  let timer;
  const update = () => {
    window.clearTimeout(timer);
    const now = Date.now();
    let next = Infinity;
    cards.forEach((card) => {
      const cutoff = Date.parse(card.dataset.bookingCutoff);
      const end = Date.parse(card.dataset.bookingEventEnd);
      if (!Number.isFinite(cutoff) || !Number.isFinite(end) || cutoff > end) {
        card.hidden = true;
        return;
      }
      const ended = now >= end;
      const closed = now >= cutoff;
      card.hidden = ended;
      const flyer = card.querySelector('[data-booking-flyer]');
      const link = card.querySelector('[data-booking-link]');
      if (flyer && link) {
        if (closed) flyer.removeAttribute('href');
        else flyer.setAttribute('href', link.href);
        link.hidden = closed;
      }
      const fallback = card.querySelector('[data-booking-closed]');
      if (fallback) fallback.hidden = !closed || ended;
      if (!closed) next = Math.min(next, cutoff);
      if (!ended) next = Math.min(next, end);
    });
    bookings.hidden = cards.every((card) => card.hidden);
    if (Number.isFinite(next)) timer = window.setTimeout(update, Math.min(next - now, 2147483647));
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  update();
})();
