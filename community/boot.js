const API = document.querySelector('meta[name=forum-api]')?.content || '';
let held = ''; const saved = { get: () => { try { return localStorage.getItem('eva-forum') || ''; } catch { return held; } }, set: v => { held = v; try { v ? localStorage.setItem('eva-forum', v) : localStorage.removeItem('eva-forum'); } catch {} } };
async function send(p, d) {
  let r, j;
  // On evahealth.com.au the service has its own address, so the sign-in travels in a header. Elsewhere a cookie does it.
  try {
    const t = API && saved.get(), h = { ...(d && { 'content-type': 'application/json' }), ...(t && { authorization: 'Bearer ' + t }) };
    r = await fetch(API + B + '/api/' + p, d ? { method: 'POST', headers: h, body: JSON.stringify(d) } : { headers: h, priority: 'high' }); j = await r.json();
    const s = API && r.headers.get('x-eva-session'); if (s) saved.set(s === 'none' ? '' : s);
  } catch { throw Error("We couldn't connect. Check your internet and try again."); }
  if (!r.ok) throw Error(j.error); return j;
}
// Only reuse in-flight reads on the first route and for the original session.
const pending = new Map();
function startRead(path) {
  const request = send(path);
  request.catch(() => {}); // The route handles errors, even if the request finishes before /me.
  pending.set(path, { session: saved.get(), request });
}
// The forum lives under evahealth.com.au/community. Inside this file, addresses leave that part out.
const B = '/community';
const publicURL = path => B + path.replace(/^\/([tu])\//, '/?$1=');
function here() {
  const path = location.pathname.slice(B.length).replace(/\.html$/, '') || '/';
  if (path === '/') {
    const params = new URLSearchParams(location.search);
    for (const key of ['t','u']) if (params.get(key)) return '/' + key + '/' + encodeURIComponent(params.get(key));
  }
  return path;
}
if (location.pathname.startsWith('/community/')) {
if (!API || saved.get()) startRead('me');
// Accept legacy redirect URLs.
{ const to = new URLSearchParams(location.search).get('go'); if (to?.[0] === '/') history.replaceState(0, '', publicURL(to) + location.hash); }
const initialThread = here().match(/^\/t\/([a-z0-9-]+)\/?$/i);
if (initialThread) startRead('thread/' + initialThread[1]);
if (here() === '/') {
  startRead('feed');
  if (API && saved.get()) startRead('notices');
}
}
