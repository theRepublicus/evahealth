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
  if (!r.ok) throw Object.assign(Error(j.error), {status:r.status}); return j;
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
const known = [/*threadIds*/];
function shortPath(id) {
  if (known.includes(id)) return '/c/' + id.slice(0,8);
  if (!/^[0-9a-f-]{36}$/.test(id)) return '/community/?t=' + encodeURIComponent(id);
  const bytes = id.replaceAll('-','').match(/../g).map(h => String.fromCharCode(parseInt(h,16)));
  return '/c/?' + btoa(bytes.join('')).slice(0,22).replaceAll('+','-').replaceAll('/','_');
}
function here() {
  if (location.pathname.startsWith('/c/')) {
    const key = location.pathname.slice(3).replace(/\.html$/, '');
    const token = location.search.slice(1).split('&')[0];
    if (!key && /^[\w-]{22}$/.test(token)) {
      const hex = Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')+'=='), c => c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
      return '/t/' + hex.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
    }
    const id = known.find(k => k.slice(0,8) === key);
    return id ? '/t/' + id : '/missing';
  }
  const path = location.pathname.slice(B.length).replace(/\.html$/, '') || '/';
  if (path === '/') {
    const params = new URLSearchParams(location.search);
    for (const key of ['t','u']) if (params.get(key)) return '/' + key + '/' + encodeURIComponent(params.get(key));
  }
  return path;
}
if (location.pathname.startsWith('/community/') || location.pathname.startsWith('/c/')) {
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
