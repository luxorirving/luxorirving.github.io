'use strict';

(() => {
  const id = 'G-N0CDYWZTVL';
  const disable = 'ga-disable-' + id;
  const preferenceKey = 'luxor.analytics.preference.v1';
  const qrKey = 'luxor.analytics.qr-fallback.v1';
  const canonical = 'https://www.luxorirving.com';
  const isLive = window.location.protocol === 'https:' && ['luxorirving.com', 'www.luxorirving.com'].includes(window.location.hostname);
  const routes = {
    '/': 'Home', '/about-us': 'The Lounge', '/contact-us': 'Contact', '/events': 'Events',
    '/location-map': 'Visit', '/christmas-eve-2026': 'Christmas Eve 2026', '/new-years-eve-2026': 'New Year’s Eve 2026',
    '/saturday': 'Saturday Reservations', '/privacy': 'Privacy', '/404': 'Not Found'
  };
  const pathname = window.location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const pagePath = pathname === '/index' ? '/' : Object.hasOwn(routes, pathname) ? pathname : '/404';
  const isQr = pagePath === '/saturday';
  const googleAllowed = navigator.globalPrivacyControl !== true;
  const eventNames = new Set(['page_view', 'call_click', 'directions_click', 'reserve_table_click', 'eventbrite_click', 'saturday_qr_handoff', 'saturday_qr_fallback']);
  const safeReferrers = new Map([
    ['google.com', 'https://www.google.com/'], ['www.google.com', 'https://www.google.com/'],
    ['instagram.com', 'https://www.instagram.com/'], ['www.instagram.com', 'https://www.instagram.com/'],
    ['l.instagram.com', 'https://www.instagram.com/'], ['facebook.com', 'https://www.facebook.com/'],
    ['www.facebook.com', 'https://www.facebook.com/'], ['l.facebook.com', 'https://www.facebook.com/'],
    ['www.eventbrite.com', 'https://www.eventbrite.com/']
  ]);
  const adDenied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let active = false;
  let preference;
  let panel;
  let lastSettingsControl;
  let qrRecorded = false;

  function readPreference() {
    if (!googleAllowed) return 'decline';
    try {
      const v = localStorage.getItem(preferenceKey);
      return v === 'allow' || v === 'decline' ? v : null;
    } catch {
      return null;
    }
  }
  preference = readPreference();
  const previouslyAllowed = preference === 'allow';
  window[disable] = true;

  function pageFields() {
    let referrer = '';
    try {
      const from = new URL(document.referrer);
      if (from.protocol === 'https:') referrer = safeReferrers.get(from.hostname) || '';
    } catch {
      // Keep blank for direct or unrecognized traffic.
    }
    return { page_location: canonical + pagePath, page_referrer: referrer, page_title: routes[pagePath] + ' | Luxor Irving' };
  }

  function emit(name) {
    if (!active || preference !== 'allow' || !eventNames.has(name)) return;
    window.gtag('event', name, { send_to: id, ...pageFields() });
  }

  function clearQrFallback() {
    try { sessionStorage.removeItem(qrKey); } catch {}
  }

  function resumeQrFallback() {
    if (!previouslyAllowed || pagePath !== '/events') return;
    try {
      const timestamp = Number(sessionStorage.getItem(qrKey));
      clearQrFallback();
      const elapsed = Date.now() - timestamp;
      if (window.location.hash === '#weekend-events' && timestamp > 0 && elapsed >= 0 && elapsed < 90_000) emit('saturday_qr_fallback');
    } catch {}
  }

  function start() {
    if (!isLive || !googleAllowed || preference !== 'allow' || active) return;
    active = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ...adDenied, analytics_storage: 'denied' });
    window.gtag('consent', 'update', { ...adDenied, analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('set', { ads_data_redaction: true, url_passthrough: false });
    window.gtag('config', id, {
      ...pageFields(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ignore_referrer: !pageFields().page_referrer,
      cookie_prefix: 'luxor',
      cookie_expires: 7776000,
      cookie_update: false
    });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    document.head.append(script);
    emit('page_view');
    resumeQrFallback();
  }

  function clearAnalyticsCookies() {
    // Remove only the Luxor-prefixed cookies or this site's unprefixed GA4 equivalents.
    const cookies = document.cookie.split(';').map((part) => part.split('=')[0].trim())
      .filter((key) => /^(luxor_ga(?:_|$)|luxor__ga(?:_|$)|_ga$|_ga_N0CDYWZTVL$)/.test(key));
    for (const key of cookies) {
      document.cookie = key + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      if (isLive) document.cookie = key + '=; Max-Age=0; Path=/; Domain=luxorirving.com; Secure; SameSite=Lax';
    }
  }

  function showState() {
    const text = !googleAllowed ? 'Analytics is off because this browser sends a Global Privacy Control signal.'
      : preference === 'allow' ? 'Analytics is on for this browser.'
      : preference === 'decline' ? 'Analytics is off for this browser.' : 'Analytics is off until you choose to allow it.';
    for (const node of document.querySelectorAll('[data-luxor-analytics-status]')) node.textContent = text;
    for (const button of document.querySelectorAll('[data-luxor-consent="allow"]')) button.disabled = !googleAllowed;
  }

  function changePreference(choice) {
    if (!['allow', 'decline', 'reset'].includes(choice) || (choice === 'allow' && !googleAllowed)) return;
    const wasActive = active;
    preference = choice === 'reset' ? null : choice;
    try {
      if (preference) localStorage.setItem(preferenceKey, preference);
      else localStorage.removeItem(preferenceKey);
    } catch {}
    if (preference === 'allow') {
      start();
    } else {
      window[disable] = true;
      active = false;
      clearQrFallback();
      try { clearAnalyticsCookies(); } catch {}
      if (wasActive) {
        // Stop the already-loaded Google script without sending a consent ping.
        window.location.reload();
        return;
      }
    }
    if (panel) panel.hidden = true;
    if (choice === 'reset' && !isQr) showPanel(true);
    else lastSettingsControl?.focus();
    showState();
  }

  function showPanel(focus = false) {
    if (isQr) return;
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'luxor-analytics-panel';
      panel.setAttribute('aria-labelledby', 'luxor-analytics-heading');
      panel.innerHTML = '<h2 id="luxor-analytics-heading" tabindex="-1">Optional analytics</h2><p>With your permission, Luxor uses Google Analytics to count visits and booking-link clicks. Analytics is off unless you allow it. <a href="/privacy">Privacy details</a></p><p class="luxor-analytics-status" data-luxor-analytics-status aria-live="polite"></p><div class="luxor-consent-actions"><button type="button" data-luxor-consent="allow">Allow analytics</button><button type="button" data-luxor-consent="decline">Decline analytics</button></div><button class="luxor-consent-reset" type="button" data-luxor-consent="reset">Reset preference</button>';
      document.body.append(panel);
    }
    panel.hidden = false;
    panel.querySelector('[data-luxor-consent="reset"]').hidden = !preference;
    showState();
    if (focus) panel.querySelector('h2').focus();
  }

  function recordQr(kind) {
    if (!isQr || !isLive || !previouslyAllowed || preference !== 'allow' || qrRecorded) return;
    if (kind === 'handoff') {
      qrRecorded = true;
      emit('saturday_qr_handoff');
    } else if (kind === 'fallback') {
      qrRecorded = true;
      try { sessionStorage.setItem(qrKey, String(Date.now())); }
      catch { emit('saturday_qr_fallback'); }
    }
  }
  window.luxorAnalytics = Object.freeze({ recordQr });

  document.addEventListener('click', (event) => {
    const node = event.target;
    if (!(node instanceof Element)) return;
    const button = node.closest('button[data-luxor-consent]');
    if (button) {
      changePreference(button.dataset.luxorConsent);
      return;
    }
    const anchor = node.closest('a[href]');
    if (!anchor) return;
    if (anchor.hasAttribute('data-luxor-analytics-settings') && !isQr && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      lastSettingsControl = anchor;
      showPanel(true);
      return;
    }
    if (anchor.hasAttribute('data-luxor-qr-fallback')) recordQr('fallback');
    if (preference !== 'allow' || !active) return;
    const raw = anchor.getAttribute('href');
    if (/^tel:\+1(?:6822178488|8175255649)$/.test(raw)) {
      emit('call_click');
      return;
    }
    try {
      const url = new URL(raw, canonical);
      if (url.origin === 'https://www.google.com' && url.pathname.startsWith('/maps/dir') &&
          url.searchParams.get('destination_place_id') === 'ChIJq-3ZgbiDToYRP_580Q7ndtk') emit('directions_click');
      else if (pagePath === '/' && anchor.hasAttribute('data-home-reserve') && raw === '/events#reserve-a-table') emit('reserve_table_click');
      else if (url.origin === 'https://www.eventbrite.com' && url.pathname.startsWith('/e/') &&
        (anchor.hasAttribute('data-booking-link') || anchor.hasAttribute('data-booking-flyer'))) emit('eventbrite_click');
    } catch {
      // Opening the original link never depends on analytics.
    }
  }, { capture: true });

  window.addEventListener('storage', (event) => {
    if (event.key !== preferenceKey && event.key !== null) return;
    const latest = readPreference();
    if (active && latest !== 'allow') {
      preference = latest;
      window[disable] = true;
      active = false;
      clearQrFallback();
      try { clearAnalyticsCookies(); } catch {}
      window.location.reload();
    } else {
      preference = latest;
      if (latest === 'allow') start();
      if (panel) panel.hidden = Boolean(latest);
      if (!latest && !isQr) showPanel();
      showState();
    }
  });

  if (preference === 'allow') start();
  if (!preference && !isQr && pagePath !== '/privacy') showPanel();
  showState();
})();
