/* Visit notification: emails which portfolio was opened, when, and the
   visitor's approximate location (city-level, from IP).
   Off until NOTIFY_TO is set. Open any page with ?notrack once to stop
   your own visits from being reported on that browser. */
(() => {
  const NOTIFY_TO = 'rahultammalla@gmail.com';   // FormSubmit address or alias, e.g. 'you@example.com'
  const NAMES = {
    '/': 'Main portfolio (AI + Data)',
    '/ai/': 'AI / FDE portfolio',
    '/de/': 'Data Engineering portfolio',
    '/da/': 'Data Analyst portfolio',
    '/ml/': 'Data Science portfolio',
    '/qa/': 'QA portfolio',
  };

  try {
    if (new URLSearchParams(location.search).has('notrack')) localStorage.setItem('notrack', '1');
    if (!NOTIFY_TO || localStorage.getItem('notrack')) return;
  } catch { if (!NOTIFY_TO) return; }
  if (navigator.webdriver || /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(navigator.userAgent)) return;

  const path = location.pathname.replace(/^\/Portfolio/i, '').replace(/index\.html$/, '') || '/';
  const key = 'visit-sent:' + path;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch {}  // once per tab session

  const portfolio = NAMES[path] || path;
  const when = new Date();

  fetch('https://ipapi.co/json/')
    .then(r => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then(geo => fetch('https://formsubmit.co/ajax/' + NOTIFY_TO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: 'Portfolio opened: ' + portfolio,
        _template: 'table',
        _captcha: 'false',
        Portfolio: portfolio,
        When: when.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET',
        Place: [geo.city, geo.region, geo.country_name].filter(Boolean).join(', ') || 'Unknown',
        Network: geo.org || 'Unknown',
        Came_from: document.referrer || 'Direct / unknown',
        Page: location.href,
      }),
    }))
    .catch(() => {});
})();
