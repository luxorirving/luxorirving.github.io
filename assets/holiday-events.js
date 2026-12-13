'use strict';

(() => {
  const eventList = document.querySelector('[data-event-list]');
  const teaser = document.querySelector('[data-holiday-teaser]');
  const notices = document.querySelectorAll('[data-events-ended]');
  const entries = [...document.querySelectorAll('[data-event-end]')];
  if (!entries.length) return;
  const endClock = (item) => Date.parse(item.dataset.eventEnd);
  const update = () => {
    const now = Date.now();
    let next = Infinity;
    for (const item of entries) {
      const end = endClock(item);
      if (!Number.isFinite(end)) continue;
      const ended = now >= end;
      if (!ended) next = Math.min(next, end);
      if (teaser?.contains(item)) {
        item.hidden = ended;
        continue;
      }
      item.classList.toggle('is-past', ended);
      const status = item.querySelector('[data-event-status]');
      if (status) status.textContent = ended ? 'Past event' : 'Holiday event';
      for (const element of item.querySelectorAll('[data-event-reservation]')) element.hidden = ended;
      if (eventList && ended) eventList.append(item);
    }
    if (teaser) teaser.hidden = !entries.some((item) => teaser.contains(item) && !item.hidden);
    if (eventList) {
      const allEnded = !entries.some((item) => eventList.contains(item) && !item.classList.contains('is-past'));
      notices.forEach((notice) => { notice.hidden = !allEnded; });
    }
    if (Number.isFinite(next)) window.setTimeout(update, Math.max(0, Math.min(next - now, 2147483647)));
  };
  update();
})();
