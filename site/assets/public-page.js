(() => {
  const config = JSON.parse(document.getElementById('local-public-routes').textContent);
  const routes = new Set(config.routes);
  const siteOrigins = new Set([location.origin, config.origin]);
  const pathname = (value) => value.endsWith('/') ? value : `${value}/`;
  const locale = location.pathname.startsWith('/ko/') ? '/ko' : '';

  function destination(value) {
    if (!value || value.startsWith('#')) return null;
    const url = new URL(value, location.href);
    if (!siteOrigins.has(url.origin)) return null;
    const path = pathname(url.pathname);
    if (routes.has(path)) return new URL(`${path}${url.search}${url.hash}`, location.origin);
    return new URL(`${url.pathname}${url.search}${url.hash}`, config.origin);
  }

  function updateLink(anchor) {
    if (anchor.hasAttribute('data-official-service')) return;
    const url = destination(anchor.getAttribute('href'));
    if (url && anchor.href !== url.href) anchor.href = url.href;
  }

  const publicSymbols = 'https://trader-api.zeromarkets.org/public/api/offical-website-symbols';
  const openRequest = XMLHttpRequest.prototype.open;
  const fetchRequest = window.fetch.bind(window);
  let marketData;

  function showSnapshotNotice() {
    for (const table of document.querySelectorAll('[data-category]')) {
      if (!table.querySelector('table') || table.querySelector('.local-market-snapshot')) continue;
      const notice = document.createElement('p');
      notice.className = 'local-market-snapshot';
      const date = marketData?.collectedAt?.slice(0, 10);
      const label = locale ? '공개 거래 종목 스냅샷' : 'Public instrument snapshot';
      notice.append(`${label}${date ? ` · ${date} UTC` : ''} · `);
      const link = document.createElement('a');
      link.href = `${config.origin}${locale}/pricing/spreads/`;
      link.target = '_blank';
      link.rel = 'noopener';
      link.dataset.officialService = '';
      link.textContent = locale ? '실시간 시세 보기' : 'View live quotes';
      notice.append(link);
      table.prepend(notice);
    }
  }

  function refreshSnapshotNotice() {
    fetchRequest('/assets/public-data/symbols-index.json').then((response) => response.json()).then((data) => { marketData = data; }).catch(() => {}).finally(() => {
      setTimeout(showSnapshotNotice, 120);
    });
  }

  window.fetch = function (input, options) {
    const url = input instanceof Request ? input.url : String(input);
    if (url !== publicSymbols) return fetchRequest(input, options);
    const local = new URL('/_local-data/public-symbols', location.origin);
    const request = input instanceof Request ? new Request(local, input) : local;
    return fetchRequest(request, options).then((response) => {
      if (response.ok) refreshSnapshotNotice();
      return response;
    });
  };

  XMLHttpRequest.prototype.open = function (method, url, ...settings) {
    if (method.toUpperCase() === 'POST' && String(url) === publicSymbols) {
      this.addEventListener('load', () => {
        if (this.status === 200) refreshSnapshotNotice();
      }, { once: true });
      return openRequest.call(this, 'POST', '/_local-data/public-symbols', ...settings);
    }
    return openRequest.call(this, method, url, ...settings);
  };

  const videoIds = new WeakMap();
  function indexFrame(iframe) {
    try {
      const url = new URL(iframe.getAttribute('src'));
      const frame = iframe.parentElement;
      if (url.hostname === 'eia.autochartist.com' && !frame.querySelector('.public-widget-link')) {
        frame.classList.add('public-widget-frame');
        const link = document.createElement('a');
        link.className = 'public-widget-link';
        link.dataset.officialService = '';
        link.href = `${config.origin}${locale}/tools/economic-calendar/`;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = locale ? '제로마켓에서 경제 캘린더 열기' : 'Open the economic calendar on ZERO Markets';
        frame.append(link);
      }
      if (!/(^|\.)youtube(?:-nocookie)?\.com$/i.test(url.hostname) || !url.pathname.startsWith('/embed/')) return;
      const video = new URL('/watch', 'https://www.youtube.com');
      video.searchParams.set('v', url.pathname.split('/')[2]);
      const control = iframe.closest('[role="button"]') ?? frame;
      videoIds.set(control, video.href);
      control.dataset.localVideo = '';
      frame.classList.add('public-video-frame');
    } catch {
      // The source also embeds services that are not YouTube videos.
    }
  }

  function scan(node) {
    if (!(node instanceof Element)) return;
    if (node.matches('a[href]')) updateLink(node);
    if (node.matches('iframe[src]')) indexFrame(node);
    node.querySelectorAll('a[href]').forEach(updateLink);
    node.querySelectorAll('iframe[src]').forEach(indexFrame);
  }

  window.addEventListener('load', () => {
    setTimeout(() => {
      scan(document.body);
      document.documentElement.dataset.publicLinksReady = '';
      new MutationObserver((changes) => {
        for (const change of changes) {
          if (change.type === 'attributes') scan(change.target);
          else change.addedNodes.forEach(scan);
        }
      }).observe(document.body, { childList: true, subtree: true, attributeFilter: ['href', 'src'] });
    }, 0);
  }, { once: true });

  function playVideo(event, target) {
    const video = target.closest('[data-local-video]');
    if (!video || !videoIds.has(video)) return false;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.open(videoIds.get(video), '_blank', 'noopener');
    return true;
  }

  function switchLocale(event, target) {
    const row = target.matches('span, p, img') ? target.parentElement : target;
    if (!row || row.closest('a') || row.children.length > 3) return false;
    const flag = row.querySelector('img[alt="English"], img[alt="한국어"]');
    if (!flag) return false;
    const korean = flag.alt === '한국어';
    if (korean === Boolean(locale)) return false;
    const base = location.pathname.replace(/^\/ko(?=\/)/, '');
    const path = korean ? `/ko${base}` : base;
    if (!routes.has(path)) return false;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(`${path}${location.search}${location.hash}`);
    return true;
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const anchor = target.closest('a[href]');
    if (anchor) {
      if (anchor.hasAttribute('data-official-service')) return;
      const url = destination(anchor.getAttribute('href'));
      if (!url) return;
      updateLink(anchor);
      const alternate = (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download');
      if (alternate || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(url);
      return;
    }

    if (switchLocale(event, target) || playVideo(event, target)) return;

    const button = target.closest('button');
    const chatButtons = /^(Live chat now|Type your message|Start live chat|실시간 채팅 시작|라이브 채팅 시작)$/i;
    if (button && chatButtons.test(button.textContent.trim())) {
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(`${config.origin}${locale}/support/live-support/`);
    }
  }, true);

  document.addEventListener('keydown', (event) => {
    if (['Enter', ' '].includes(event.key) && event.target instanceof Element) playVideo(event, event.target);
  }, true);

  document.addEventListener('submit', (event) => {
    if (!/\/support\/(?:contact-us|live-support)\/?$/.test(location.pathname)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(`${config.origin}${location.pathname}`);
  }, true);
})();
