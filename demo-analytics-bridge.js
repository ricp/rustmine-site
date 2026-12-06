(() => {
  'use strict';
  const origin = 'https://demo.rustmine.org';
  if (window.origin !== 'https://rustmine.org' || window === window.top || navigator.globalPrivacyControl === true) return;
  const titles = new Map([
    ['home', 'Home'], ['projects', 'Projects'], ['issues', 'Issues'],
    ['gantt', 'Gantt'], ['spent-time', 'Spent time'],
  ]);
  let started = false;
  window.addEventListener('message', (event) => {
    if (started || event.origin !== origin || event.source !== window.parent ||
        event.data?.type !== 'rustmine-demo-analytics' ||
        !titles.has(event.data.section) ||
        typeof event.data.gaId !== 'string' || !/^G-[A-Z0-9]{6,20}$/.test(event.data.gaId) ||
        typeof event.data.clientId !== 'string' || !/^\d{1,10}\.\d{1,10}$/.test(event.data.clientId)) return;
    started = true;
    start(event.data);
  });

  function start({ clientId, gaId, section }) {
    const title = titles.get(section);
    const fields = {
      page_location: origin + (section === 'home' ? '/' : '/' + section),
      page_title: title,
      page_referrer: '',
    };
    window.dataLayer = [];
    const gtag = window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    gtag('js', new Date());
    gtag('config', gaId, {
      ...fields,
      send_page_view: false,
      client_id: clientId,
      cookie_prefix: 'rustmine_demo',
      cookie_expires: 0,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    gtag('event', 'page_view', { ...fields, send_to: gaId });

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
    document.head.appendChild(tag);
  }
})();
