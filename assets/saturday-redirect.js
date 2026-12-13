'use strict';

(() => {
  const fallback = '/events#weekend-events';
  const cutoffFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?[+-]\d{2}:\d{2}$/;
  const port = new AbortController();
  const timeout = window.setTimeout(() => port.abort(), 2800);
  const dateValue = (value) => cutoffFormat.test(value || '') ? Date.parse(value) : NaN;
  const eventbrite = (href) => {
    try {
      const url = new URL(href);
      if (url.origin !== 'https://www.eventbrite.com' || url.username || url.password || url.search || url.hash) return null;
      return /^\/e\/[a-z0-9]+(?:-[a-z0-9]+)*-(?:registration|tickets)-\d+\/?$/.test(url.pathname) ? url.href : null;
    } catch {
      return null;
    }
  };

  (async () => {
    let destination = fallback;
    try {
      const response = await fetch('/events', { cache: 'no-store', signal: port.signal, redirect: 'error' });
      if (!response.ok) throw new Error('Events page unavailable');
      const events = new DOMParser().parseFromString(await response.text(), 'text/html');
      const chicagoDay = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Chicago' });
      const now = Date.now();
      const bookings = [];
      const weekend = events.querySelector('#weekend-events [data-dated-bookings]');
      for (const card of weekend?.querySelectorAll('[data-saturday-booking]') || []) {
        const start = dateValue(card.querySelector('time[data-booking-start]')?.getAttribute('datetime'));
        const cutoff = dateValue(card.dataset.bookingCutoff);
        const end = dateValue(card.dataset.bookingEventEnd);
        if (![start, cutoff, end].every(Number.isFinite) || now >= cutoff || cutoff > end || start >= end) continue;
        if (chicagoDay.format(new Date(start)) !== 'Saturday') continue;
        const target = eventbrite(card.querySelector('a[data-booking-link]')?.getAttribute('href'));
        const flyer = eventbrite(card.querySelector('a[data-booking-flyer]')?.getAttribute('href'));
        if (target && target === flyer) bookings.push({ start, target });
      }
      bookings.sort((a, b) => a.start - b.start);
      const [next, conflicting] = bookings;
      if (next && (!conflicting || conflicting.start !== next.start || conflicting.target === next.target)) {
        destination = next.target;
      }
    } catch {
      // The direct Events link on the page stays usable even if the lookup fails.
    } finally {
      window.clearTimeout(timeout);
      try {
        const outcome = destination === fallback ? 'fallback' : 'handoff';
        if (window.luxorAnalytics) window.luxorAnalytics.recordQr(outcome);
        else if (outcome === 'fallback' && navigator.globalPrivacyControl !== true &&
          window.location.protocol === 'https:' && ['luxorirving.com', 'www.luxorirving.com'].includes(window.location.hostname) &&
          localStorage.getItem('luxor.analytics.preference.v1') === 'allow') {
          // Save only a short-lived signal for the same-site Events page when the tag code has not initialized.
          sessionStorage.setItem('luxor.analytics.qr-fallback.v1', String(Date.now()));
        }
      } catch {
        // Analytics never blocks the QR destination.
      }
      window.location.replace(destination);
    }
  })();
})();
