'use strict';

const embedScriptUrl = 'https://www.instagram.com/embed.js';
const minEmbedWidth = 326;
let embedScript;

function loadInstagramEmbed() {
  if (embedScript) return embedScript;
  embedScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = embedScriptUrl;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return embedScript;
}

function mountInstagram(slot) {
  const permalink = slot.dataset.igPermalink;
  if (!/^https:\/\/www\.instagram\.com\/(?:p|reel)\/[A-Za-z0-9_-]+\/$/.test(permalink || '')) return;
  const nativePost = document.createElement('blockquote');
  nativePost.className = 'instagram-media';
  nativePost.dataset.instgrmPermalink = permalink;
  nativePost.dataset.instgrmVersion = '14';
  nativePost.style.cssText = 'margin:0 auto;max-width:405px;min-width:326px;width:100%;border:0;border-radius:4px';
  slot.classList.add('is-loading');
  slot.append(nativePost);

  let timer;
  let measurement;
  const stop = () => {
    clearTimeout(timer);
    measurement?.disconnect();
  };
  const fallback = () => {
    stop();
    slot.classList.remove('is-loading', 'is-ready');
    slot.replaceChildren();
  };
  timer = window.setTimeout(fallback, 8500);
  if ('ResizeObserver' in window) {
    measurement = new ResizeObserver(() => {
      const frame = slot.querySelector('iframe.instagram-media');
      if (!frame || frame.getBoundingClientRect().height < 100) return;
      frame.title = slot.dataset.igTitle || 'Instagram post';
      slot.classList.replace('is-loading', 'is-ready');
      stop();
    });
    measurement.observe(slot);
  } else {
    fallback();
    return;
  }
  loadInstagramEmbed().then(() => {
    if (!slot.isConnected || !slot.classList.contains('is-loading')) return;
    window.instgrm?.Embeds?.process?.();
  }).catch(fallback);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const slot = target.querySelector('.ig-native-slot');
      if (!slot) continue;
      slot.style.display = 'block';
      const availableWidth = slot.getBoundingClientRect().width;
      slot.style.removeProperty('display');
      if (availableWidth >= minEmbedWidth) mountInstagram(slot);
    }
  }, { rootMargin: '80px 0px' });
  for (const element of document.querySelectorAll('.ig-feature, .ig-archive-spotlight')) observer.observe(element);
}
