// Same-tab funnel. Never pass page data, route parameters or a visitor ID.
function evaCount(action) {
  if (location.origin !== 'https://evahealth.com.au' || navigator.webdriver ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || self !== top) return;
  const key = 'eva.forum.visit';
  try {
    const now = Date.now();
    let {until=0, flags=''} = JSON.parse(sessionStorage.getItem(key) || '{}');
    if (until <= now) flags = '';
    if (!flags && (action === 't' || action === 'f')) return;
    const events = flags ? [] : ['v'];
    if (action !== 'v' && !flags.includes(action)) {
      events.push(action);
      if (action !== 'f' && flags.includes(action === 'c' ? 't' : 'c')) events.push('b');
    }
    sessionStorage.setItem(key, JSON.stringify({until:now + 1800000,flags:flags + events.join('')}));
    for (const code of events) {
      fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/count', {
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
        cache:'no-store', keepalive:true, priority:'low', body:code
      }).catch(() => {});
    }
  } catch { /* No storage, no measurement. */ }
}
