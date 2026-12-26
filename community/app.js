const $ = s => document.querySelector(s), M = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let me = null, info = { spaces: [], roles: [], decisions: {} }, cur = null, seq = 0;
const plural = (n, w) => `${n} ${n === 1 ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w === 'person' ? 'people' : w + 's'}`;
const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? plural(Math.floor(m / 60), 'hour') + ' ago' : m < 43200 ? plural(Math.floor(m / 1440), 'day') + ' ago' : new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }); };
const I = { dots: '<path d="M5.5 12h.01M12 12h.01M18.500 12h.01" stroke-width="3"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', plus: '<path d="M12 5v14M5 12h14"/>', star: '<path d="M12 3.5 14.6 9l6 .8-4.4 4.1 1.1 6L12 17l-5.3 2.9 1.1-6L3.4 9.800l6-.8z"/>', heart: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 8 2C20 15 12 20 12 20z"/>', grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2"/>', phone: '<path d="M6 3.500h3l1.500 4-2 1.500a11 11 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 5.500a2 2 0 0 1 2-2z"/>', book: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V19.500"/>', list: '<path d="m4 6 1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6.500h8M12 12.500h8M12 18.500h8"/>', eye: '<path d="M4 18 8.500 6h1L14 18M5.500 14h7M15 18l2.500-7h1L21 18M16 15.500h4"/>', reply: '<path d="M9 7 4 12l5 5M4 12h9a7 7 0 0 1 7 7"/>', user: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>', shield: '<path d="M12 3.500 5 6v6c0 4.500 3 7.300 7 8.500 4-1.200 7-4 7-8.500V6z"/>' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const flower = (n, c, eye, rx = 5.6) => Array.from({ length: n }, (_, i) => `<ellipse cy="-10" rx="${rx}" ry="9.5" transform="rotate(${i * 360 / n})" fill="${c}"/>`).join('') + `<circle r="4.800" fill="${eye}"/>`;
const TINT = { new: ['#ffbf64', '#a51f50'], trials: ['#f15b72', '#ffbf64'], treatment: ['#c86b9a', '#ffe1a8'], spread: ['#a0588c', '#ffbf64'], after: ['#ff8a65', '#381c34'], carers: ['#e58aa6', '#381c34'], daily: ['#d99a3d', '#381c34'] };
const petal = (id, cl = 'pt') => { const [a, b] = TINT[id] || ['#f15b72', '#ffbf64']; return `<svg class="${cl}" viewBox="-22 -22 44 44" aria-hidden="true">${flower(8, a, b)}</svg>`; };
// Short ages for phones, so a line of details doesn't break after a number.
const brief = t => ago(t).replace(/ min ago/, 'm ago').replace(/ hours? ago/, 'h ago').replace(/ days? ago/, 'd ago');
const when = t => `<span class="dk">${ago(t)}</span><span class="ph">${brief(t)}</span>`;
const PAL = [['#ffd3c2', '#a51f50', '#fff'], ['#ffe1a8', '#b34a22', '#fff'], ['#dfe8d2', '#47683d', '#fff'], ['#381c34', '#ff9db4', '#381c34'], ['#fbc4cf', '#7a2a4f', '#fff'], ['#dcd6f2', '#54408f', '#fff'], ['#f15b72', '#fff0e6', '#8b1741'], ['#cfe6e6', '#1f6470', '#fff'], ['#47683d', '#ffe1a8', '#35512c'], ['#ffbf64', '#381c34', '#fff'], ['#1f6470', '#ffc9b3', '#174c55'], ['#f3d3e2', '#c2417a', '#fff']];
const lookOf = name => { let h = 7; for (const c of name.toLowerCase()) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return (h >>> 4) % 12; };
const av = (name, size = '', look = -1) => { let h = 7; for (const c of name.toLowerCase()) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; const [bg, a, ink] = PAL[look >= 0 ? look : (h >>> 4) % 12], n = 5 + (h >>> 8) % 4; return `<svg class="av ${size}" viewBox="-28 -28 56 56" aria-hidden="true"><rect x="-28" y="-28" width="56" height="56" rx="28" fill="${bg}"/><g transform="rotate(${(h >>> 12) % 60})">${Array.from({ length: n }, (_, i) => `<circle cy="-12.500" r="${11.8 - n * .75}" transform="rotate(${i * 360 / n})" fill="${a}"/>`).join('')}<circle r="13" fill="${a}"/></g>${esc(name[0].toUpperCase()).replace(/^(.*)$/, `<text y="7" text-anchor="middle" fill="${ink}">$1</text>`)}</svg>`; };

const call = async (p, d) => {
  const n = seq, early = !d && (n === 1 || (n === 0 && p === 'me')) && pending.get(p);
  pending.delete(p);
  const r = await (early && early.session === saved.get() ? early.request : send(p, d));
  return (!d && !/^(me$|name\?|export$)/.test(p) || p === 'search') && n !== seq ? new Promise(() => {}) : r; };
let tt; const toast = s => { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 4500); };
const busy = (b, on) => b.setAttribute('aria-disabled', on);
const currentRoute = () => here() + (/^\/[tu]\//.test(here()) ? '' : location.search);
const swap = u => { history.replaceState(0, '', publicURL(u)); return route(); };
const go = u => { if (u !== currentRoute()) (keep(), history.pushState(0, '', publicURL(u))); return route(); };
const draft = { get: k => { try { return JSON.parse(sessionStorage.getItem('d:' + k)) || {}; } catch { return {}; } }, set: (k, v) => { try { v ? sessionStorage.setItem('d:' + k, JSON.stringify(v)) : sessionStorage.removeItem('d:' + k); return true; } catch { return false; } } };
const space = id => info.spaces.find(s => s.id === id) || { name: '' };
const name = n => `<a href="/community/?u=${encodeURIComponent(n)}">${esc(n)}</a>`;
const RULES = [['Share your story, not instructions', 'Say what helped you. Leave treatment decisions to each person and their care team.'], ["Don't guess trial treatment groups", "Comparing notes on a trial you're in now can spoil its results."], ['Protect privacy', 'Leave out full names, hospital numbers and contact details, yours and other people\'s.'], ['Be kind', 'People arrive here on hard days. Disagree gently.'], ["Don't sell or recruit", 'That includes supplements, surveys and fundraising.']];
const why = r => (r || 'other').split(',').map(x => REASON[x]).join(', ');
const REASON = { danger: 'Someone may be in danger', private: 'Shows private details', medical: 'Gives unsafe medical advice', unblind: 'Could reveal trial treatment groups', unkind: 'Unkind or abusive', selling: 'Selling or recruiting', other: 'Something else' };

function chrome(path, sp) {
  // Keep mobile navigation in the page flow while composing.
  const tabs = $('#tabs');
  if (path === '/new' && me) M.after(tabs);
  else if (tabs.parentElement !== document.body) $('#toast').before(tabs);
  document.body.classList.toggle('in', !!me);
  $('#forumActions').innerHTML = `<form id="find" role="search">${ic('search')}<input name="q" type="search" aria-label="Search the community" placeholder="Search" maxlength="80" value="${esc(here() === '/search' ? draft.get('search').q || '' : '')}"></form>${me ? `<a class="btn wide" href="/community/new${path.startsWith('/s/') && sp ? '?space=' + sp : ''}"${path === '/new' ? ' aria-current="page"' : ''}>${ic('plus')}Post</a><a class="btn ib dot wide" href="/community/inbox" aria-label="Inbox${info.unread ? ', ' + info.unread + ' with new replies' : ''}">${ic('bell')}${info.unread ? `<b>${info.unread}</b>` : ''}</a><a class="wide" href="/community/?u=${encodeURIComponent(me.name)}" aria-label="Your profile">${av(me.name, '', me.look)}</a>` : accessToken() ? `<a class="btn ib" href="/community/inbox" aria-label="Notifications">${ic("bell")}</a>` : `<a class="btn txt" href="/community/signin">Sign in</a>`}`;
  const phonePath = /^\/(conversations|search)$/.test(path) ? '/' : /^\/(review|edit|comfort)$/.test(path) && me ? '/u/' + encodeURIComponent(me.name) : path, cu = c => c ? ' aria-current="page"' : '';
  $('#side').innerHTML = `<a href="/community/"${cu(path === '/')}>${ic('home')}All categories</a><a href="/community/conversations"${cu(path === '/conversations')}>${ic('list')}All conversations</a>${me?.reviewer ? `<a href="/community/review"${cu(path === '/review')}>${ic('shield')}Review queue<span class="n">${info.queue || ''}</span></a>` : ''}<h2>Categories</h2>${info.spaces.map(s => `<a href="/community/s/${s.id}"${cu(sp === s.id)}>${petal(s.id)}${esc(s.name.replace('Money, travel and', 'Money and'))}<span class="n">${s.count > 4 ? s.count : ''}</span></a>`).join('')}`;
  $('#tabs').innerHTML = !me ? '' : [['/', 'home', 'Home'], ['/new', 'plus', 'Post'], ['/inbox', 'bell', 'Inbox'], ['/u/' + encodeURIComponent(me.name), 'user', 'You']].map(([u, i, t]) => `<a href="${publicURL(u)}"${cu(phonePath === u)} aria-label="${t}${i === 'bell' && info.unread ? `, ${info.unread} new` : i === 'user' && info.queue ? `, ${info.queue} to review` : ''}"><span class="dot">${i === 'user' && me ? av(me.name, '', me.look) : ic(i)}${i === 'bell' && info.unread ? `<b>${info.unread}</b>` : i === 'user' && info.queue ? `<b>${info.queue}</b>` : ''}</span>${t}</a>`).join('');
}
const howCard = () => '<section class="how"><h2>Look out for each other</h2><p>If a post worries you, report it. Three reports hide a post until we check it.</p></section>';
const helpful = (t, l) => l.length ? `<section><h2>${t}</h2><ul>${l.map(x => `<li><a href="/community/?t=${x.id}">${esc(x.title)}</a><br><small>${x.replies ? plural(x.replies, 'reply') : 'No replies yet'}</small></li>`).join('')}</ul></section>` : '';
const empty = (h, p, b = '', t = 'h2') => `<div class="empty">${petal('trials')}<${t}>${h}</${t}><p>${p}</p>${b}</div>`;
// Only retain timestamps. Separate guest and signed-in reads, and clear on sign-out.
const readKey = () => 'eva.forum.read.' + (me ? 'member' : 'guest');
const recentSince = () => Date.now() - 7 * 86400000;
const sessionReads = new Map();
function readTimes() {
  const key = readKey();
  if (!sessionReads.has(key)) {
    let data;
    try { data = JSON.parse(localStorage.getItem(key)); } catch {}
    sessionReads.set(key, data && typeof data === 'object' && !Array.isArray(data) ? data : {});
  }
  return sessionReads.get(key);
}
function clearReads() {
  for (const key of ['eva.forum.read.member','eva.forum.read.guest']) {
    sessionReads.delete(key);
    try { localStorage.removeItem(key); } catch {}
  }
}
function markRead(p) {
  const reads = readTimes();
  const activity = Math.max(p.created, ...p.replies.map(r => r.created));
  reads[p.created] = Math.max(reads[p.created] || 0, activity);
  const cutoff = recentSince();
  for (const key in reads) if (reads[key] < cutoff) delete reads[key];
  try { localStorage.setItem(readKey(), JSON.stringify(reads)); } catch {}
}
function unread(p) {
  const active = p.active || p.created;
  if (active < recentSince() || !p.replies || active <= (readTimes()[p.created] || 0)) return '';
  return '<span class="unreadDot" title="Unread replies"><span class="vh">Unread replies. </span></span>';
}
addEventListener('storage', e => {
  if (e.key === readKey() || e.key === null) sessionReads.delete(readKey());
});
const row = (p, sp) => `<article class="row"><div class="activity"><time datetime="${new Date(p.active || p.created).toISOString()}"><span class="vh">Last posted </span>${when(p.active || p.created)}</time>${av(p.name, '', p.look)}</div><div>${sp === p.space && !p.fresh ? '' : `<div class="meta tag">${sp === p.space ? '' : `<a href="/community/s/${p.space}">${petal(p.space)}${esc(space(p.space).name)}</a>`}${p.fresh ? `<span class="nw">${p.fresh} new</span>` : ''}</div>`}<h3><a href="/community/?t=${p.id}${p.hit ? '#r-' + p.hit : ''}">${esc(p.title)}</a></h3>${p.body ? `<p>${p.hit ? '<b>In a reply:</b> ' : ''}${esc(p.body)}</p>` : ''}<div class="meta">${name(p.name)}${p.host ? auto : ''}${p.role ? `<span class="dk">${esc(p.role)}</span>` : ''}${p.replies && p.people[0] ? `<span class="dk">Last reply by ${p.people[0].name === p.name ? 'author' : esc(p.people[0].name)}</span>` : ''}${p.replies ? `<span class="ph">${unread(p)}${plural(p.replies, 'reply')}</span>` : ''}${p.replies || p.mine ? '' : `<a class="first ph" href="/community/?t=${p.id}#reply">Be the first to reply</a>`}</div></div><div class="cnt">${p.replies ? `<b>${unread(p)}${p.replies}</b> ${p.replies === 1 ? 'reply' : 'replies'}<div class="stack">${p.people.filter(n => n.name !== p.name).slice(0, 3).map(n => av(n.name, 's', n.look)).join('')}</div>` : p.mine ? 'No replies yet' : `<a class="first" href="/community/?t=${p.id}#reply">Be the first to reply</a>`}</div></article>`;
const lines = l => `<div class="lines">${l.map(([u, i, t, n]) => `<a href="${publicURL(u)}">${ic(i)}<span><b>${t}</b>${n ? `<small>${n}</small>` : ''}</span></a>`).join('')}</div>`;
function afterPaint(visit, task) {
  requestAnimationFrame(() => setTimeout(() => { if (visit === seq) task(); }, 0));
}
function categoryRows(space, posts) {
  if (!posts.length) return `<a class="boardEmpty" href="/community/new?space=${space.id}">Start the first conversation</a>`;
  return posts.map(p => `<a class="boardPost" href="/community/?t=${esc(p.id)}">
    <span>${esc(p.title)}${p.fresh ? ` <span class="nw">${p.fresh} new</span>` : ''}</span>
    <small>${unread(p)}${plural(p.replies, 'reply')}</small></a>`).join('');
}
// Evaluate public threads without opening them as a member or marking them read.
async function trialResponseStats(read,now=Date.now()){
 const day=86400000,threads=new Map(),pages=new Set(),waiting=[],times=[]
 let cursor=0,missing=0,partial=false
 do{
  if(pages.has(cursor)||pages.size>=30){partial=true;break}
  pages.add(cursor)
  const page=await read(cursor?'feed?sort=latest&from='+encodeURIComponent(cursor):'feed')
  if(!Array.isArray(page.items))throw Error('Feed unavailable')
  for(const p of page.items){
   if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(p.id)||p.gone||p.team||p.host||!p.name||!Number.isFinite(p.created)||p.created>now)continue
   if(p.space==='trials'||/\b(?:trials?|research stud(?:y|ies)|NCT\d{8}|ACTRN\d{14})\b/i.test(p.title+' '+(p.body||'')))threads.set(p.id,p)
  }
  cursor=page.next
 }while(cursor)
 const needs=[]
 for(const p of threads.values()){
  if(p.replies===0)waiting.push(p)
  else needs.push(p)
 }
 // Bound fan-out on large feeds. Unknowns must never count as unanswered.
 const limit=Math.max(0,42-pages.size)
 missing=Math.max(0,needs.length-limit)
 needs.length=Math.min(limit,needs.length)
 async function scan(){
  while(needs.length){
   const p=needs.shift()
   try{
    const t=await read('thread/'+p.id)
    if(t.gone||!Array.isArray(t.replies)||t.id!==p.id)throw Error('Thread unavailable')
    const first=t.replies.filter(r=>!r.gone&&!r.host&&r.name&&r.name.toLowerCase()!==p.name.toLowerCase()&&Number.isFinite(r.created)&&r.created>=p.created&&r.created<=now).sort((a,b)=>a.created-b.created)[0]
    if(!first)waiting.push(p)
    else if(p.created>=now-30*day)times.push(first.created-p.created)
   }catch{missing++}
  }
 }
 await Promise.all([scan(),scan(),scan()])
 times.sort((a,b)=>a-b)
 waiting.sort((a,b)=>a.created-b.created)
 const mid=Math.floor(times.length/2)
 return {waiting,overdue:waiting.filter(x=>now-x.created>=day).length,answered:times.length,median:times.length?(times[mid]+times[Math.floor((times.length-1)/2)])/2:null,missing,partial}
}
function supportDuration(ms){
 if(ms===null)return 'No replies yet'
 if(ms<60000)return '<1 min'
 if(ms<3600000)return Math.round(ms/60000)+' min'
 return ms<86400000?(ms/3600000).toFixed(1)+' h':(ms/86400000).toFixed(1)+' days'
}
function mountSupportQueue(){
 if(!(me?.reviewer||me?.staff||me?.name==='EvaSupport'))return
 const box=document.createElement('section')
 box.className='card'
 box.id='supportQueue'
 box.innerHTML='<h2>Trial questions</h2><p role="status">Checking for replies…</p>'
 M.prepend(box)
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),15000)
 const read=async path=>{
  if(!box.isConnected)throw Error()
  const res=await fetch(API+B+'/api/'+path,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal})
  if(!res.ok)throw Error()
  return res.json()
 }
 trialResponseStats(read).then(s=>{
  if(!box.isConnected)return
  const row=p=>`<article class="row"><div><h3><a href="/community/?t=${p.id}">${esc(p.title)}</a></h3><small>Waiting ${esc(supportDuration(Math.max(0,Date.now()-p.created)))}</small></div><a class="btn" href="/community/?t=${p.id}#reply">Reply</a></article>`
  const incomplete=s.missing||s.partial
  box.innerHTML=`<div class="hd"><h2>Trial questions</h2><button class="txt" type="button">Refresh</button></div>
   ${incomplete?'<p role="status">Partial results. Some conversations could not be checked.</p>':''}
   <p><strong>${s.waiting.length} waiting</strong> · ${s.overdue} over 24 hours</p>
   ${s.waiting.slice(0,3).map(row).join('')}
   ${s.waiting.length>3?'<details><summary>Show '+(s.waiting.length-3)+' more</summary>'+s.waiting.slice(3).map(row).join('')+'</details>':''}
   <small>Median time to first reply · ${s.answered?esc(supportDuration(s.median))+' across '+s.answered+' answered questions opened in the last 30 days':'No answered questions from the last 30 days'}</small>`
 }).catch(()=>{box.innerHTML='<h2>Trial questions</h2><p>Couldn’t load the queue.</p><button class="txt" type="button">Try again</button>'}).finally(()=>clearTimeout(timer))
 box.onclick=e=>{if(e.target.closest('button')){box.remove();mountSupportQueue()}}
}

async function home() {
  const visit = seq;
  const spaces = info.spaces;
  M.innerHTML = `<header class="boardTop">
    <div class="boardIntro">
      <h1>Welcome to the <em>Eva community</em></h1>
      <p>A place to talk about breast cancer, share experiences or just read at your own pace.</p>
      <div class="boardActions">
        <a class="btn" href="/community/conversations">Browse posts <span aria-hidden="true">→</span></a>
        <a class="btn" href="/community/new">${ic('plus')}Ask a question</a>
      </div>
    </div>
    <svg class="boardScene" viewBox="0 0 510 300" aria-hidden="true">
      <path fill="#fff3e9" d="M69 123q19-30 36 0 31-60 66 0zM378 67q32-56 60 0 20-31 39 0z"/>
      <circle cx="303" cy="161" r="105" fill="#ffbd63"/>
      <g stroke="#803d37" stroke-width="4" stroke-linecap="round" fill="none">
        <path d="M252 148q9 13 18 0m49 0q9 13 18 0m-58 24q15 16 30 0"/>
      </g>
      <g fill="#f69062"><ellipse cx="246" cy="169" rx="14" ry="7"/><ellipse cx="342" cy="169" rx="14" ry="7"/></g>
      <path fill="#ed99a4" d="M30 300Q132 116 325 234Q445 147 510 181V300Z"/>
      <path fill="#cf5576" d="M0 300Q136 202 304 246Q426 202 510 207V300Z"/>
      <path fill="#ffda9e" d="M82 300Q132 250 320 237Q222 258 179 300Z"/>
      <path fill="#93244d" d="M159 300Q364 165 510 235V300Z"/>
      <g transform="translate(399 249) scale(.82)">${flower(8,'#ffddca','#ffac4f')}</g>
      <g transform="translate(453 268) scale(.56)">${flower(8,'#ffb9b1','#ffdc87')}</g>
      <g transform="translate(359 277) scale(.48)">${flower(8,'#ffd9bf','#ffac4f')}</g>
    </svg>
  </header>
    <div class="boards">${spaces.map(s => `<section>
      <h2><a href="/community/s/${s.id}">${petal(s.id)}<span>${esc(s.name)}</span>
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a></h2>
      <div class="boardRows" aria-busy="true"><span class="boardLoading">Loading discussions…</span></div>
    </section>`).join('')}</div>
    ${me?.reviewer ? '<div class="boardLinks"><a href="/community/review">Review queue</a></div>' : ''}`;
  mountSupportQueue();
  const rows = M.querySelectorAll('.boardRows');
  // One feed request covers small forums. Only fetch missing previews if paginated.
  const page = await call('feed').catch(() => null);
  if (seq !== visit) return;
  spaces.forEach(async (s, i) => {
    const el = rows[i];
    let posts = page?.items.filter(p => p.space === s.id).slice(0, 3);
    if (page?.next && posts.length < 3) {
      const extra = await call('feed?space=' + s.id).catch(() => null);
      if (visit !== seq) return;
      posts = extra ? extra.items.slice(0, 3) : posts.length ? posts : null;
    }
    el.innerHTML = posts ? categoryRows(s, posts) : `<a class="boardEmpty" href="/community/s/${s.id}">View discussions</a>`;
    el.removeAttribute('aria-busy');
  });
  return 'Breast cancer forums';
}
// Match public discussion topics locally. Never send text or alter questionnaire answers.
const trialTopics = [
  ['Triple-negative', /\b(?:tnbc|triple[ -]?negative)\b/i],
  ['HER2-positive', /\bher[ -]?2(?:[ -]?(?:positive|pos)\b|\+)/i],
  ['HER2-negative', /\bher[ -]?2[ -]?(?:negative|neg)\b/i],
  ['HER2-low', /\bher[ -]?2[ -]?low\b/i],
  ['Early breast cancer', /\bearly[ -](?:stage\b|(?:invasive )?breast cancer)/i],
  ['Metastatic', /\b(?:metastatic|stage (?:4|iv)|(?:has|have) spread|mbc)\b/i],
  ['BRCA', /\bbrca[12]?\b/i],
  ['PIK3CA', /\bpik3ca\b/i],
  ['Fertility', /\bfertility\b/i],
  ['Radiation', /\b(?:radiotherapy|radiation)\b/i]
];
function discussionTopics(text) {
  const matches = trialTopics.filter(([,pattern]) => pattern.test(text));
  // Do not choose a subtype when a discussion compares several.
  if (matches.filter(t => trialTopics.indexOf(t) < 4).length > 1 ||
      matches.includes(trialTopics[4]) && matches.includes(trialTopics[5])) return [];
  return matches;
}
let stopStudyResize;
const topicDefaults = {spread: 'Metastatic', new: 'Early breast cancer'};
// Reconcile markers on browser Back and changes from other tabs without reloading the thread.
function syncForumSaves() {
  const panel = document.querySelector('.studyPanel');
  if (!panel?.querySelector('[data-shortlist]')) return;
  let ids = new Set();
  try {
    const bookmarks = JSON.parse(localStorage.getItem('eva.registry.bookmarks.1') || '[]');
    if (Array.isArray(bookmarks)) ids = new Set(bookmarks);
  } catch { /* Private browsing can disable storage. */ }
  let matched = false;
  for (const marker of panel.querySelectorAll('[data-saved-trial]')) {
    marker.hidden = !ids.has(marker.dataset.savedTrial);
    if (!marker.hidden) matched = true;
  }
  panel.querySelector('[data-shortlist]').hidden = !matched;
}
addEventListener('pageshow', syncForumSaves);
addEventListener('storage', e => {
  if (e.key === null || e.key === 'eva.registry.bookmarks.1') syncForumSaves();
});

function addTrialEmailLinks(hits,region){
 const base='https://eva-visit-counts.khalaresearch.chatgpt.site'
 const first=hits.firstChild
 const panel=hits.closest('.studyPanel')
 if(!panel)return
 const ready=panel.emailReady??=fetch(base+'/alert-ready',{credentials:'omit',referrerPolicy:'no-referrer'})
  .then(r=>r.ok?r.json():null).catch(()=>null)
 ready.then(status=>{
  if(!status?.enabled||!hits.isConnected||hits.firstChild!==first)return
  const create=(topic,label,context)=>{
   const link=document.createElement('a')
   link.className='studyAll'
   link.rel='noreferrer'
   link.href='/community/inbox?topic='+encodeURIComponent(topic)
   link.textContent=label
   if(context)link.setAttribute('aria-label',label+' · '+context)
   return link
  }
  const rows=hits.querySelectorAll('a.studyHit')
  for(const row of rows){
   const id=new URL(row.href).searchParams.get('id')
   if(/^NCT\d{8}$/.test(id))row.after(create(id,'Email trial updates',row.querySelector('strong')?.textContent))
  }
  if(!rows.length)hits.append(create(region||'Australia',region?'Email all '+region+' trial updates':'Email all Australian trial updates'))
 })
}
function studyPanel(p, category) {
  if (p && (p.gone || Safety.flags([p.title,p.body].join(' ')).length)) return;
  const text = p ? [p.title,p.body].join(' ').replace(/[‐‑–]/g, '-') : '';
  const topics = p ? discussionTopics(text) : trialTopics.filter(([name]) => name === topicDefaults[category]);
  const general = !topics.length;
  if (general && (p ? !/\b(?:trials?|research studies|clinical studies|her[ -]?2)\b/i.test(text) && p.space !== 'trials' : category !== 'trials')) return;
  const panel = document.createElement('details');
  panel.className = 'studyPanel';
  const heading = general ? 'Explore Australian trials' : 'Trials on this topic';
  panel.innerHTML = `<summary>${ic('search')}<span>${heading}</span></summary>
    <div class="studyContent">
      <label>Study topic<select><option value="">All topics</option>${trialTopics.map(([name],i) => `<option value="${i}">${name}</option>`).join('')}</select></label>
      <label class="studyRegion">Location<select><option value="">All Australia</option>${['ACT','NSW','NT','QLD','SA','TAS','VIC','WA'].map(state => `<option>${state}</option>`).join('')}</select></label>
      <div class="studyHits" aria-live="polite"></div>
      <div data-shortlist hidden><a class="studyAll" href="/saved.html">View saved trials →</a></div>
      <a class="studyAll" href="/trials.html">Browse all trials →</a>
    </div>`;
  const select = panel.querySelector('select'), hits = panel.querySelector('.studyHits');
  if (topics.length) {
    const opt = document.createElement('option');
    opt.textContent = topics.map(t => t[0]).join(' · ');
    opt.value = 'topic';
    if (topics.length > 1) select.prepend(opt);
    select.value = topics.length > 1 ? 'topic' : String(trialTopics.indexOf(topics[0]));
  }
  const region = panel.querySelector('.studyRegion select');
  function labelTopic() {
    const topic = select.selectedOptions[0]?.textContent;
    panel.querySelector('summary span').textContent = select.value && topic
      ? 'Trials · ' + topic : 'Explore Australian trials';
  }
  let request = 0, directory;
  async function loadDirectory() {
    const res = await fetch('/studies.json', {credentials:'omit',referrerPolicy:'no-referrer'});
    if (!res.ok) throw Error();
    const data = await res.json();
    const age = Date.now() - Date.parse(data.asOf);
    if (!Number.isFinite(age) || age > 7 * 86400000) throw Error();
    return data.studies;
  }
  async function show() {
    labelTopic();
    panel.querySelector('[data-shortlist]').hidden = true;
    const ticket = ++request;
    const filters = select.value === 'topic' ? topics : select.value ? [trialTopics[select.value]] : [];
    hits.textContent = 'Finding studies…';
    try {
      const studies = await (directory ||= loadDirectory());
      if (ticket !== request || !panel.isConnected) return;
      const named = l => l.hospital && l.state && (!region.value || l.state === region.value);
      const list = studies.filter(s => /^NCT\d{8}$/.test(s.id) &&
        s.locations.some(named) &&
        filters.every(([label,pattern]) => pattern.test(['Radiation','Fertility'].includes(label) ? s.name + ' ' + s.what : s.who)))
        .sort((a,b) => b.updated.localeCompare(a.updated));
      const card = s => {
        const sites = s.locations.filter(named);
        const states = [...new Set(sites.map(l => l.state))];
        const place = sites.length === 1
          ? [sites[0].city, sites[0].state].filter(Boolean).join(', ')
          : region.value ? region.value + ' · ' + sites.length + ' sites'
          : states.join(' · ');
        return `<a class="studyHit" href="/trial.html?id=${s.id}&amp;from=community"><strong><span data-saved-trial="${s.id}" hidden>✓ Saved · </span>${esc(s.name)}</strong><small>${esc(s.who)}</small><small>${esc(place)} · View study →</small></a>`;
      };
      hits.innerHTML = list.length ? `<small>Check eligibility and available places with the study team.</small>${list.slice(0,3).map(card).join('')}${list.length > 3 ? `<details><summary>Show ${list.length-3} more</summary>${list.slice(3).map(card).join('')}</details>` : ''}` : '<small>No close matches in this list. Try a different topic or location.</small>' + (region.value ? '<button type="button" class="txt" data-anywhere>Search all Australia</button>' : '');
      addTrialEmailLinks(hits,region.value);
      syncForumSaves();
      if (restore) {
        const target = [...hits.querySelectorAll('.studyHit')].find(a => new URL(a.href).searchParams.get('id') === restore);
        restore = null;
        if (target) {
          const more = target.closest('.studyHits details');
          if (more) more.open = true;
          target.focus({preventScroll:true});
          target.scrollIntoView({block:'center'});
        }
      }
    } catch {
      if (ticket !== request) return;
      directory = null;
      hits.innerHTML = '<small>Related studies are unavailable right now.</small> <button class="txt" type="button" data-study-retry>Try again</button>';
    }
  }
  const previous = history.state?.trialPanel;
  let restore = previous?.id;
  if (previous) {
    const {trialPanel, ...rest} = history.state;
    history.replaceState(rest, '');
    select.value = previous.topic;
    region.value = previous.region;
  }
  labelTopic();
  region.onchange = select.onchange = () => { restore = null; show(); };
  hits.onclick = e => {
    if (e.target.closest('[data-study-retry]')) {
      show().then(() => (hits.querySelector('.studyHit,button') || select).focus());
    }
    if (e.target.closest('[data-anywhere]')) { region.value = ''; region.onchange(); }
  };
  panel.ontoggle = () => { if (panel.open && !request) show(); };
  panel.addEventListener('click', e => {
    const link = e.target.closest('.studyHit');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    const id = new URL(link.href).searchParams.get('id');
    history.replaceState({...history.state, trialPanel:{id, topic:select.value, region:region.value}}, '');
    try { sessionStorage.setItem('eva.study.entry', JSON.stringify([id,Date.now(),!!p,region.value])); } catch {}
  });
  const placePanel = () => {
    if (p && matchMedia('(min-width:1081px)').matches) $('#rail').prepend(panel);
    else (p ? M.querySelector('article.card') : M.querySelector('.feedHead')).after(panel);
  };
  placePanel();
  panel.open = !!previous || (p && !general && matchMedia('(min-width:1081px)').matches);
  if (p) {
    const mq = matchMedia('(min-width:1081px)');
    stopStudyResize?.();
    mq.addEventListener('change',placePanel);
    stopStudyResize = () => mq.removeEventListener('change',placePanel);
  }
}

function feedHeader(s) {
  const topics = info.spaces.map(x => `<option value="${x.id}"${s?.id === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `<div class="crumb"><a href="/community/">All categories</a></div><div class="feedHead"><h1>${s ? esc(s.name) : 'Breast cancer conversations'}</h1>
    <div class="feedActions"><select id="topic" aria-label="Browse topics"><option value="">All topics</option>${topics}</select>
    <a class="btn go" href="/community/new${s ? '?space=' + s.id : ''}">${ic('plus')}Start a conversation</a></div></div>`;
}
async function feed(sp) {
  const visit = seq;
  let loose = false;
  const q = new URLSearchParams(location.search), searching = here() === '/search',  term = searching ? draft.get('search').q || '' : '', sort = q.get('sort') || 'latest', role = info.roles.includes(q.get('role')) ? q.get('role') : '', s = sp && space(sp), base = searching ? '/search' : sp ? '/s/' + sp : '/conversations', get = f => !searching && !sp && !role && sort === 'latest' && !f ? call('feed') : searching ? call('search', { q: term, sort, role, from: f, loose }) : call('feed?' + new URLSearchParams({ space: sp || '', sort, role, from: f }));
  if (searching && !term) { M.innerHTML = empty('Search the community', 'Type a word or a question in the box above.', '', 'h1'); return 'Search'; }
  if (searching && Safety.stops(term) && q.get('anyway') !== '1') { M.innerHTML = '<h1>Before the results</h1>' + Safety.card(term) + '<p><a href="/community/search?anyway=1">Show forum results anyway</a></p>'; return 'Search'; }
  const d = await get(0);
  loose = !!d.loose;
  const link = k => base + '?' + new URLSearchParams({ ...(q.get('anyway') && { anyway: 1 }), ...(role && { role }), ...(k !== 'latest' && { sort: k }) });
  M.innerHTML = `${term ? Safety.card(term) : ''}${term ? `<h1>Results for “${esc(term)}”</h1>${loose ? '<p class="m">Nothing has all of those words. These have some of them.</p>' : ''}` : feedHeader(s)}${term && !d.items.length ? '' : `<div class="bar"><select id="feedSort" aria-label="Sort conversations">${[['latest', 'Latest'], ['top', 'Helpful'], ['unanswered', 'Unanswered'], ...(me ? [['following', 'Following']] : [])].map(([k, t]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${t}</option>`).join('')}</select><select id="who" aria-label="Posts from">${info.roles.map(r => `<option value="${esc(r)}"${r === role ? ' selected' : ''}>${esc(r || 'From everyone')}</option>`).join('')}</select></div>`}<h2 class="vh">Conversations</h2><div id="list">${d.items.map(p => row(p, sp)).join('') || (term ? empty('Nothing found', 'Try fewer or simpler words, or ask the community.', `<a class="btn go" href="/community/new" data-carry="${esc(term)}">Write a post</a><div class="picks">${info.spaces.map(s => `<a class="chip" href="/community/s/${s.id}">${esc(s.name)}</a>`).join('')}</div>`) : role ? empty('Nothing here yet', 'Nobody in that group has started a conversation here.') : sort === 'following' ? empty('Nothing here yet', "Follow a conversation and it will show up here.") : sort === 'unanswered' ? empty('Everyone has a reply', 'Thank you for looking out for people.') : empty('Start the first conversation', 'Ask something, or share what today was like.', `<a class="btn go" href="/community/new${sp ? '?space=' + sp : ''}">Write a post</a>`))}</div><p id="more"></p>`;
  const sortMenu = $('#feedSort');
  if (sortMenu) sortMenu.onchange = () => go(link(sortMenu.value)).then(() => $('#feedSort')?.focus());
  const topic = $('#topic');
  if (topic) topic.onchange = () => go(topic.value ? '/s/' + topic.value : '/conversations');
  const more = n => { $('#more').innerHTML = n ? '<br><button>Show more</button>' : ''; const b = $('#more button'); if (b) b.onclick = async () => { b.disabled = true; try { const x = await get(n); const had = $('#list').children.length; $('#list').insertAdjacentHTML('beforeend', x.items.map(p => row(p, sp)).join('')); $('#list').children[had]?.querySelector('h3 a').focus(); more(x.next); } catch (e) { b.disabled = false; toast(e.message); } }; }; more(d.next);
  $('#rail').innerHTML = s ? starters(sp, d.items) : '';
  if (s) studyPanel(null, sp);
  afterPaint(visit, () => {
    if (sort !== 'unanswered') call('feed?sort=unanswered&space=' + (sp || '')).then(un => {
      if (seq === visit) $('#rail').insertAdjacentHTML('afterbegin', helpful('Waiting for a reply', un.items.filter(x => !d.items.some(y => y.id === x.id)).slice(0, 3)));
    }).catch(() => {});
  });
  const w = $('#who'); if (w) w.onchange = () => { const x = new URLSearchParams(location.search); w.value ? x.set('role', w.value) : x.delete('role'); go(base + (x.size ? '?' + x : '')).then(() => $('#who')?.focus()); };
  return term ? 'Search' : s ? s.name : '';
}
const starters = (sp, l = []) => `<section><h2>Start one of these</h2><ul class="start">${STARTERS[sp].filter(x => !l.some(y => y.title.toLowerCase() === x.toLowerCase())).map(x => `<li><a href="/community/new?${esc(new URLSearchParams({ space: sp, title: x }))}">${esc(x)}</a></li>`).join('')}</ul></section>`;
const STARTERS = { new: ['What should I ask at my first appointment?', 'How did you tell your family?', 'What helped in the first week?'], trials: ['How did you raise a trial with your oncologist?', 'What was the first trial visit like?', 'What do you wish you knew before joining a trial?'], treatment: ['What helped with tiredness during treatment?', 'What did you pack for a day of chemo?', 'How did you sleep on steroids?'], spread: ['How do you get through scan week?', 'How do you plan ahead when things change?', 'What do you say when people ask how you are?'], after: ['How long until you felt like yourself?', 'How did you go back to work?', 'How do you handle worry before check-ups?'], carers: ['What helped the person you care for most?', 'How do you look after yourself too?', 'How did you talk to the kids?'], daily: ['How do you manage long drives to treatment?', 'What help did you find with travel costs?', 'How did you handle time off work?'] };
const isNew = r => cur.seen && r.created > cur.seen && !r.mine;
// Everyone sees this under a fresh post that sounds urgent, because the writer may have closed the page.
const urgent = p => { if (p.gone || Date.now() - p.created > 1728e5) return ''; const f = Safety.flags(`${p.title || ''} ${p.body}`), l = f.includes('overdose') ? 'If anyone has taken too much medicine, call Poisons Information on <a href="tel:131126">13 11 26</a>. If they are unwell, call <a href="tel:000">000</a>.' : f.includes('crisis') ? 'If someone might be in danger, call <a href="tel:000">000</a>. Lifeline is on <a href="tel:131114">13 11 14</a>, day and night.' : f.includes('danger') ? '1800RESPECT is on <a href="tel:1800737732">1800 737 732</a>, day and night. In danger now? Call <a href="tel:000">000</a>.' : f.includes('urgent') ? 'If this is happening now, call the treatment team or <a href="tel:000">000</a>. Don’t wait for replies.' : ''; return l && `<p class="urg">${ic('phone')}<span>${l}</span></p>`; };
const auto = '<span class="op">Automated host</span>';
const by = (p, op, top) => p.gone ? '' : `<div class="by">${av(p.name, '', p.look)}<div>${name(p.name)}${op && !p.team ? '<span class="op">Author</span>' : ''}${p.parent && isNew(p) ? '<span class="nw">New</span>' : ''}${p.team ? '<span class="op">Eva</span>' : ''}${p.host ? auto : ''}${top ? '<span class="tip">Most helpful</span>' : ''}<small>${p.role ? esc(p.role) + ' · ' : ''}<time datetime="${new Date(p.created).toISOString()}">${when(p.created)}</time>${p.edited ? ' · edited' : ''}</small></div></div>`;
const acts = (p, top) => p.gone ? '' : `<div class="acts">${p.mine ? (p.helped + p.hugs ? `<span class="m own">${p.helped ? `<span>${ic('star')}${p.helped} helpful</span>` : ''}${p.hugs ? `<span>${ic('heart')}${p.hugs} with you</span>` : ''}</span>` : '') : `<button data-react="helped" data-id="${p.id}" aria-pressed="${!!p.i_helped}">${ic('star')}Helpful<span>${p.helped || ''}</span></button><button data-react="with" data-id="${p.id}" aria-pressed="${!!p.i_with}">${ic('heart')}With you<span>${p.hugs || ''}</span></button>`}${top ? (!p.mine ? `<button class="go" data-write>${ic('reply')}Reply</button>` : me ? `<button data-write>${ic('reply')}Add a reply</button>` : '') : `<button class="txt" data-quote="${p.id}">${ic('reply')}Reply</button>`}<details class="more"><summary aria-label="More options for ${esc(p.name)}'s post">${ic('dots')}</summary><div><button data-link="${top ? 'thread' : p.id}">Copy link</button>${p.mine ? `<button data-edit="${p.id}">Edit</button><button data-del="${p.id}">Delete</button>` : `<button data-report="${p.id}">Report</button>`}</div></details></div>`;
let watch, seen; let order = 'old', note = '';
const best = p => { const l = [...p.replies].filter(r => r.helped > 1 && r.body.length > 40 && r.name !== p.name).sort((a, b) => b.helped - a.helped).slice(0, 2); return p.replies.length > 9 && l.length ? `<section class="best"><h2>What members found helpful</h2><ul>${l.map(r => `<li>${av(r.name, '', r.look)}<div><a href="#r-${r.id}">${esc(r.body.length > 90 ? r.body.slice(0, 90).replace(/\s+\S*$/, '') + '…' : r.body)}</a><small>${esc(r.name)}${r.role ? ' · ' + esc(r.role) : ''}</small></div></li>`).join('')}</ul><small>Members' own words, not medical advice.</small></section>` : ''; };
function replies() {
  const l = [...cur.replies]; if (order === 'top') l.sort((a, b) => b.helped + b.hugs - a.helped - a.hugs);
  const t = l.length > 2 && [...l].filter(r => r.helped > 1 && r.name !== cur.name).sort((a, b) => b.helped - a.helped)[0];
  // The reply form can sit under a reply, so step it out before redrawing the list, then put it back.
  const form = $('#reply'), q = $('#qt [data-q]')?.dataset.q; if (form && $('#reps').contains(form)) $('#reps').after(form);
  // Keep a single reading column within each branch, even for long exchanges.
  const posts = new Map(cur.replies.map(r => [r.id, r]));
  const roots = new Map(), groups = new Map();
  for (const r of cur.replies) {
    let root = r;
    const path = new Set();
    while (posts.has(root.quote) && !roots.has(root.id) && !path.has(root.id)) {
      path.add(root.id);
      root = posts.get(root.quote);
    }
    root = roots.get(root.id) || root;
    roots.set(root.id, root);
    for (const id of path) roots.set(id, root);
    if (!groups.has(root.id)) groups.set(root.id, []);
    if (r !== root) groups.get(root.id).push(r);
  }
  const expanded = new Map([...document.querySelectorAll('#reps .branch')].map(el => [el.dataset.root, el.open]));
  function renderReply(r) {
    const parent = posts.get(r.quote);
    const context = parent && !parent.gone && parent !== r
      ? `<a class="to" href="#r-${parent.id}">${ic('reply')}Replying to ${esc(parent.name)}</a>`
      : r.quote ? '<small>The previous reply is unavailable.</small>' : '';
    return `<article class="rep${isNew(r) ? ' fresh' : ''}" id="r-${r.id}" tabindex="-1">
      ${by(r, r.name === cur.name, t && t.id === r.id)}
      ${context}<div class="body">${esc(r.body)}</div>${urgent(r)}${acts(r)}
    </article>`;
  }
  $('#reps').innerHTML = l.filter(r => groups.has(r.id)).map(r => {
    const children = groups.get(r.id), fresh = children.filter(isNew).length;
    const open = expanded.get(r.id) ?? (children.length <= 2 || groups.size === 1);
    return `<div class="response">${renderReply(r)}${children.length ? `
      <details class="branch" data-root="${r.id}"${open ? ' open' : ''}>
        <summary><span>${plural(children.length, 'reply')}</span>${fresh ? `<span class="nw">${fresh} new</span>` : ''}</summary>
        <div class="exchange">${children.map(renderReply).join('')}</div>
      </details>` : ''}</div>`;
  }).join('');
  if (q) quote(q);
}
function replyHash(id) {
  const prefix = id.slice(0,8);
  return cur.replies.filter(r => r.id.startsWith(prefix)).length === 1 ? '#' + prefix : '#r-' + id;
}
async function thread(id) {
  cur = await call('thread/' + encodeURIComponent(id)); order = 'old'; const p = cur, notes = note ? Safety.card(note) : ''; note = ''; const d = draft.get(id), s = space(p.space);
  M.innerHTML = `<div class="crumb"><a href="/community/">All categories</a><span aria-hidden="true">/</span><a href="/community/s/${p.space}">${esc(s.name)}</a></div><article class="card"><h1>${esc(p.title)}</h1>${by(p)}${p.body ? `<div class="body">${esc(p.body)}</div>` : ''}${urgent(p)}${acts(p, true)}</article>${notes}${best(p)}<div class="hd" id="rh" tabindex="-1"><h2>${p.replies.length ? plural(p.replies.length, 'reply') : 'No replies yet'}</h2><div class="acts rt">${p.replies.some(isNew) ? '<button class="txt" data-jump>Jump to new</button>' : p.replies.length > 10 ? '<button class="txt" data-latest>Jump to latest</button>' : ''}${p.replies.length > 2 ? '<label class="ord">Sort <select id="ord"><option value="old">Oldest first</option><option value="top">Most helpful</option></select></label>' : ''}${me ? `<button data-follow aria-pressed="${p.following}">${ic('bell')}<span>${p.following ? 'Following' : 'Follow'}</span></button>` : ''}</div></div><div id="reps"></div>${p.gone ? '<p class="note jn">The author deleted this post, so it is closed to new replies. Other people\'s replies are still here.</p>' : `<form id="reply" class="card" data-f="replies"><div id="qt"></div><label><span id="rl">Add a reply</span><textarea name="body" required minlength="2" maxlength="4000" placeholder="Share what helped you, or just say you're here">${esc(d.body || '')}</textarea></label><p class="err" role="alert"></p><div class="hd"><small>Anyone can read this. <span class="left"></span></small><button class="go">${me?'Post reply':'Continue to sign in'}</button></div></form><button id="say" data-write>${ic('reply')}Add a reply</button>`}`;
  const ppl = [...new Map([p, ...p.replies].filter(x => !x.gone).map(x => [x.name, x])).values()]; $('#rail').innerHTML = `<section class="nophone"><h2>In this conversation</h2><div class="ppl">${ppl.slice(0, 12).map(x => `<a href="/community/?u=${encodeURIComponent(x.name)}">${av(x.name, '', x.look)}<span>${esc(x.name)}<small>${esc((x.host ? 'Automated host' : x.role) || 'Member')}</small></span></a>`).join('')}</div></section>` + helpful('More in ' + esc(s.name), p.related); replies(); if ($('#ord')) $('#ord').onchange = e => { order = e.target.value; replies(); }; if (d.quote) quote(d.quote); watch?.disconnect(); if ($('#reply')) { watch = new IntersectionObserver(([e]) => document.body.classList.toggle('replying', e.isIntersecting)); watch.observe($('#reply')); const top = $('main article.card>.acts'); if (top) { seen?.disconnect(); seen = new IntersectionObserver(([e]) => document.body.classList.toggle('opening', e.isIntersecting || e.boundingClientRect.top > 0)); seen.observe(top); } } if (p.seen) refresh();
  const study=linkedTrial(p)
  if(study)M.querySelector('.crumb').innerHTML='<a href="/community/">← Back to forum</a>'
  const actions=study&&p.body?[...p.body.matchAll(/^View ([A-Za-z0-9 -]{1,48}) \[(NCT\d{8}|ACTRN\d{14})\]$/gm)]:[]
  if(actions.length>1){
    const body=M.querySelector('article.card .body')
    const content=document.createDocumentFragment()
    let start=0
    for(const match of actions){
      const id=match[2],a=document.createElement('a')
      a.className='btn go trialCta'
      a.textContent='View '+match[1]+' →'
      a.href='/trial.html?id='+id+'&from=community'
      a.rel='noreferrer'
      a.addEventListener('click',()=>{
        try{sessionStorage.setItem('eva.study.entry',JSON.stringify([id,Date.now(),true,'']))}catch{}
      })
      // Each standalone trial name starts a section ending at its matching link.
      const chunk=p.body.slice(start,match.index)
      const marker=match[1]+'\n'
      const pos=chunk.lastIndexOf(marker)
      const [question,details,...lines]=chunk.slice(pos+marker.length).trim().split('\n')
      if(pos>=0 && (!pos||chunk[pos-1]==='\n') && question && details && lines.join('').trim()){
        const section=document.createElement('section')
        section.className='trialSection'
        const title=document.createElement('h2')
        title.id='study-section-'+match.index
        section.setAttribute('aria-labelledby',title.id)
        title.innerHTML=petal(['trials','new','treatment'][content.childElementCount%3],'studyFlower')
        title.append(match[1])
        const lead=document.createElement('h3')
        lead.textContent=question
        const meta=document.createElement('p')
        meta.className='studyMeta'
        meta.textContent=details
        section.append(title,lead,meta)
        for(const text of lines.join('\n').trim().split(/\n{2,}/)){
          const para=document.createElement('p')
          para.textContent=text
          section.append(para)
        }
        section.append(a)
        content.append(chunk.slice(0,pos).trim(),section)
      }else content.append(chunk,a)
      start=match.index+match[0].length
    }
    // Avoid repeating a trailing list of names already shown as headings.
    if(content.childElementCount===actions.length){
      const names=actions.map(m=>m[1])
      const suffix=' — '+names.slice(0,-1).join(', ')+' and '+names.at(-1)
      if(p.title.endsWith(suffix)&&p.title.length>suffix.length){
        M.querySelector('article.card h1').textContent=p.title.slice(0,-suffix.length)
      }
    }
    const closing=p.body.slice(start)
    content.append(content.lastChild?.nodeName==='SECTION'?closing.trimStart():closing)
    body.replaceChildren(content)
    if(!p.mine)forumMetric('d')
  }else if(study){
    const heading=M.querySelector('h1')
    const site=announcementSites[p.id]
    const locationKey=site?.study===study?site.location:null
    const href='/trial.html?id='+study+'&from=community'+(locationKey?'#'+encodeURIComponent(JSON.stringify(locationKey)):'')
    heading.textContent=p.title.replace(' ['+study+']','')
    const cta=document.createElement('a')
    cta.href=href
    cta.rel='noreferrer'
    cta.className='btn go trialCta'
    cta.textContent=locationKey?'View trial at '+locationKey[0]:'View trial'
    cta.addEventListener('click',()=>{
      try{sessionStorage.setItem('eva.study.entry',JSON.stringify([study,Date.now(),true,'']))}catch{}
    })
    const card=heading.closest('article')
    const row=document.createElement('div')
    row.className='trialAction'
    row.append(cta)
    card.querySelector('.acts')?.before(row)
    if(!p.mine)forumMetric('d')
  }else if(!p.gone && !Safety.flags([p.title,p.body].join(' ')).length){
    // Never send post text, IDs or member information to a tool.
    const idea=[
      [/\b(travel costs?|parking fees?|travel expenses|travel assistance)\b/i,'What might visits cost?','Add up return trips, parking and overnight stays.','Estimate my costs','/tools/travel-costs/'],
      [/\b(pathology reports?|pathology results?)\b/i,'Reading a pathology report?','Choose a term in a sample report to see what it means.','Explore the sample','/tools/pathology-report/'],
      [/\b(financial help|financial assistance|money worries)\b/i,'Looking for financial help?','See Australian services that help with costs and travel.','Find support','/resources/#costs'],
      [/\b(questions to ask|first appointment|first oncology visit)\b/i,'Getting ready for an appointment?','Build a short list to take to your doctor.','Choose questions','/tools/appointment-questions/'],
      [/\bHER[ -]?2[ -]?low\b/i,'What does HER2-low mean?','Read about this test result and the research behind it.','Read the HER2-low section','/research/state-of-breast-cancer/#her2-low']
    ].find(([pattern])=>pattern.test(p.title))
    if(idea && !/\btrials?\b/i.test(p.title)){
      const [,heading,copy,action,path]=idea
      const helper=document.createElement('details')
      helper.className='studyPanel'
      helper.innerHTML=`<summary><span>${heading}</span></summary><div class="studyContent"><p>${copy}</p><a class="studyAll" rel="noreferrer" href="${path}">${action} →</a></div>`
      M.querySelector('article.card').after(helper)
    }else studyPanel(p)
  }
  const hash = location.hash;
  const timestamp=/^#at-(\d{12,14})$/.exec(hash)
  const hits = timestamp ? p.replies.filter(r=>!r.gone&&r.created===Number(timestamp[1])) : p.replies.filter(r => hash === '#r-' + r.id || hash === '#' + r.id.slice(0,8));
  const selected = hits.length === 1 ? replyHash(hits[0].id) : timestamp ? '' : hash;
  history.replaceState(history.state, '', shortPath(p.id) + selected);
  if (hash && !hits.length && hash !== '#reply') toast('This reply is unavailable.');
  if(!p.gone&&me&&(p.mine||p.following||p.replies.some(x=>x.mine))){
    const link=document.createElement('a')
    link.href='/community/inbox#evaMember'
    link.className='btn txt'
    link.textContent='Reply notifications'
    M.querySelector('article.card').after(link)
  }
  if (!p.gone) { markRead(p); evaCount('c'); }
  return p.title;
}
const save = (n, t) => { const u = URL.createObjectURL(new Blob([t])), l = document.createElement('a'); l.href = u; l.download = n; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); };
function revealReply(el) {
  const branch = el && el.closest('.branch');
  if (branch) branch.open = true;
}
const focusPost = id => { const el = document.getElementById('r-' + id) || M; revealReply(el); el.scrollIntoView({ block: el === M ? 'start' : 'center' }); el.focus({ preventScroll: true }); };
let back = '', pend = null, joinFor = '';
const finish = async () => { if (pend) await call('react', pend).catch(() => {}); pend = null; };
function showKey(h, r) {
  const destination = back;
  back = '';
  $('#rail').innerHTML = '';
  const next = destination.endsWith('#reply') ? 'Review your reply'
    : destination.startsWith('/new') ? 'Review your post'
    : destination ? 'Return to conversation' : 'Browse conversations';
  M.innerHTML = `<div class="keyPage">
    <h1>${h}</h1>
    <p>Save your private key to sign in again. Eva can’t recover it. Never share it in a post.</p>
    <form id="kf">
      <input type="hidden" name="username" autocomplete="username" value="${esc(r.name)}">
      <label>Sign-in key<input class="key" id="key" name="password" autocomplete="new-password" readonly value="${esc(r.key)}"></label>
    </form>
    <div class="acts"><button data-copy>Copy key</button><button data-dl="${esc(r.name)}">Download key</button></div>
    <p id="keyStatus" role="status">Keep it in a password manager or somewhere private.</p>
    <label class="ck"><input type="checkbox" id="kept"><span>I've saved my key somewhere safe</span></label>
    <div id="next"><button class="go" disabled>${next} →</button></div>
  </div>`;
  M.after($('#tabs'));
  const button = $('#next button');
  $('#kept').onchange = e => { button.disabled = !e.target.checked; };
  button.onclick = async () => {
    if (!$('#kept').checked) return;
    button.disabled = true;
    try {
      if (!me) await refresh();
      if (!me) return swap('/signin');
      await finish();
      await swap(destination || '/');
    } catch {
      $('#keyStatus').textContent = 'Your account is created. Check your connection and try again.';
      button.disabled = false;
    }
  };
  M.focus();
  scrollTo(0, 0);
}
const forget = () => { clearReads(); try { localStorage.removeItem('eva-questions'); Object.keys(sessionStorage).filter(k => k.startsWith('d:')).forEach(k => sessionStorage.removeItem(k)); } catch {} };
const quote = id => { const r = cur.replies.find(x => x.id === id), form = $('#reply'), under = r && document.getElementById('r-' + id); if (!form) return; if (under) { revealReply(under); under.append(form); } else if ($('#reps').contains(form)) $('#reps').after(form); $('#rl').textContent = r ? 'Reply to ' + r.name : 'Add a reply'; $('#qt').innerHTML = r ? `<div class="qt" data-q="${id}"><button type="button" class="txt" data-unquote="${id}">Cancel</button></div>` : ''; };
const roleSel = v => `<label>Which fits you best? <small>Optional. Shown beside your posts.</small><select name="role">${info.roles.map(r => `<option value="${esc(r)}"${r === v ? ' selected' : ''}>${esc(r || 'Prefer not to say')}</option>`).join('')}</select></label>`;
const PROFILE = (look, dr = draft.get('profile'), v = dr.look === undefined ? look : +dr.look) => `<h1>Edit profile</h1><form data-f="profile"><fieldset class="looks"><legend>Choose your flower</legend>${PAL.map((_, i) => `<label><input type="radio" name="look" value="${i}"${v === i ? ' checked' : ''} aria-label="Flower ${i + 1}">${av(me.name, '', i)}</label>`).join('')}</fieldset>${roleSel(dr.role ?? me.role)}<label>About you <small>Optional. Anyone can read this.</small><textarea name="bio" maxlength="300">${esc(draft.get('profile').bio ?? me.bio)}</textarea></label><p class="err" role="alert"></p><div class="acts"><button class="go">Save</button><a class="btn" href="/community/?u=${encodeURIComponent(me.name)}">Cancel</a></div></form>`;
const SPACE = sp => `<label>Category<select name="space" required><option value="">Choose a category</option>${info.spaces.map(s => `<option value="${s.id}"${s.id === sp ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>`;
// Public records are resolved locally. The URL carries a registry ID only.
const catalogues=new Map()
async function publicStudyName(id){
 if(!validStudy(id))return ''
 const path=id.startsWith('ACTRN')?'/anzctr.json':'/studies.json'
 if(!catalogues.has(path))catalogues.set(path,fetch(path,{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json()).then(d=>new Map(d.studies.map(x=>[x.id,x.name]))).catch(()=>{catalogues.delete(path);return new Map()}))
 return (await catalogues.get(path)).get(id)||''
}
function labelStudies(root){
 for(const a of root.querySelectorAll('[data-public-study]')){
  publicStudyName(a.dataset.publicStudy).then(name=>{if(a.isConnected&&name)a.textContent=name})
 }
}
const studyBack=id=>`<a href="/trial.html?id=${id}&amp;from=community" rel="noreferrer">← <span data-public-study="${id}">${id}</span></a>`
// Pin a location only for an announcement reviewed against its registry record.
const announcementSites={
 'b200c807-fe5c-4f85-958d-b04611be978f':{study:'NCT04889924',location:['GenesisCare Norwest','Sydney','2153']}
}
const linkedTrial=p=>p&&!p.gone&&p.space==='trials'&&(p.title+' '+(p.body||'')).match(/\b(NCT\d{8}|ACTRN\d{14})\b/i)?.[1].toUpperCase()
function questionPage(id){
 const key='study:'+id,d=draft.get(key)
 $('#rail').replaceChildren()
 M.innerHTML=`<p>${studyBack(id)}</p><h1>Ask about this trial</h1>
 <form data-f="studyQuestion" data-study="${id}">
 <label>Your question<textarea required minlength="10" maxlength="4000" rows="5" name="body" placeholder="What would you like to ask other patients?">${esc(d.body||'')}</textarea></label>
 <p class="m">Public in Clinical trials · ${id}<br>Leave out personal details.</p>
 <p class="err" role="alert"></p><button class="go">${me?'Publish question':'Continue to sign in'}</button>
 <p class="m" role="status">${me?'Posting as '+esc(me.name):'You’ll review your question before it goes public.'}</p>
 </form>`
 labelStudies(M)
 return 'Ask about this trial'
}
function forumMetric(code){
 try{
  if(location.origin!=='https://evahealth.com.au'||self!==top||navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1')return
  const key='eva.ux.1',v=JSON.parse(sessionStorage.getItem(key)),now=Date.now()
  if(!v||!v.flags.includes('v')||v.flags.includes(code)||v.until<=now||v.day!==new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(now))return
  v.flags+=code
  sessionStorage.setItem(key,JSON.stringify(v))
  fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/ux',{method:'POST',body:v.device+code,credentials:'omit',keepalive:true,redirect:'error',referrerPolicy:'no-referrer'}).catch(()=>{})
 }catch{}
}

const V = {
  new() {
    const study=new URLSearchParams(location.search).get('study')
    if(study&&validStudy(study))return questionPage(study)
    const d = draft.get('new'), ps = new URLSearchParams(location.search), sp = ps.get('space') || d.space || ''; if (ps.get('title')) { d.title = ps.get('title'); if (sp) d.space = sp; draft.set('new', d); history.replaceState(0, '', B + '/new'); last = '/new'; } $('#rail').innerHTML = `<div id="sim" aria-live="polite"></div><section><h2>Before you post</h2><ul><li>Say it in your own words. There's no right way to post.</li><li>Say where you are in treatment, if you're comfortable.</li><li>Leave out names, hospital numbers and contact details.</li></ul></section><section><h2>Need help now?</h2><p>Replies can take a while. Call <a href="tel:000">000</a> in an emergency, or <a href="tel:131114">Lifeline on 13 11 14</a>.</p></section>`;
    M.innerHTML = `<h1>Start a conversation</h1><form data-f="posts" id="np">${SPACE(sp)}<label>Title <small id="title-length">10–140 characters</small><input name="title" id="nt" aria-describedby="title-length" required minlength="10" maxlength="140" placeholder="Sum it up in one line" value="${esc(d.title || '')}"></label><label>Details <small>Optional</small><textarea name="body" maxlength="4000" rows="4">${esc(d.body || '')}</textarea></label><p class="err" role="alert"></p><div class="hd"><small>Anyone can read this. Leave out personal contact details. <span class="left"></span></small><button type="submit" class="go">${me?'Publish post':'Continue to sign in'}</button></div><small id="kept-draft" role="status">${d.title || d.body ? 'Draft restored in this tab.' : ''}</small></form>`; return 'Start a conversation'; },
  join(legacy=false) {
    if (me) return swap('/');
    $('#rail').replaceChildren();
    const h = joinFor || { '/new': 'Join to post', '/inbox': 'Join to see your conversations' }[here()] || 'Join the community';
    if(!legacy){
      if(accessToken())return resumeEmail(true).catch(()=>emailEntry(h,true))
      return emailEntry(h,true)
    }
    joinFor = '';
    M.innerHTML = `<h1>${esc(h)}</h1>
      <p class="joinIntro">${accessToken()?'Your email is verified. Choose a public username.':'No real name needed. <a href="/community/signin">Sign in instead</a>'}</p>
      <form data-f="join">
        <label>Choose a username
          <small>3–24 letters, numbers, - or _. Avoid your real name.</small>
          <input name="name" id="un" aria-describedby="uf" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_\\-]{3,24}" autocomplete="off" autocapitalize="off" spellcheck="false">
        </label>
        <p id="uf" class="m" role="status"></p>
        <input type="hidden" name="role" value="">
        <details class="joinRules"><summary>Community rules</summary><ul>${RULES.map(r => `<li>${r[0]}</li>`).join('')}</ul></details>
        <label class="ck"><input type="checkbox" name="agree" required><span>I agree to the community rules and understand my posts are public and may reveal health information. <a href="/community/privacy" target="_blank" rel="noopener noreferrer">Privacy ↗</a></span></label>
        <p class="err" role="alert"></p>
        ${accessToken()?'<label class="ck"><input name="linkEmail" type="checkbox" checked><span>Link my profile to my verified email. Eva stores an encrypted copy of my forum key for future sign-ins.</span></label>':''}
        <button class="go">Join</button>
        ${accessToken()?'':'<small>Next, save your private sign-in key.</small>'}
      </form>`;
    return 'Join';
  },
  signin(legacy=false) { if (me) return swap('/inbox'); if(!legacy)return accessToken()?swap('/inbox'):emailEntry(); M.innerHTML = `<h1>Welcome back</h1><form data-f="signin"><div class="kf"><label>Sign-in key <small>The key you saved when you joined.</small><input name="key" id="sk" type="password" required autocomplete="current-password" autocapitalize="off" spellcheck="false"></label><button type="button" class="txt" data-show="1">Show key</button></div><p class="err" role="alert"></p><button class="go">Sign in</button></form><br><p>New here? <a href="/community/join">Join the community</a></p>`; return 'Sign in'; },
  async inbox() {
    if(!me&&!accessToken())return emailEntry('Your notifications')
    if(!me){
      M.innerHTML='<h1>Notifications</h1>'+accountBox
      await accountInbox()
      return 'Notifications'
    }
     const [{ items: l, held, at }, un] = await Promise.all([call('notices'), call('feed?sort=unanswered')]); $('#rail').innerHTML = helpful('Waiting for a reply', un.items.slice(0, 4)); M.innerHTML = `<h1>Notifications</h1>${accountBox}<h2>Community</h2><p class="m">Posts you started, replied to or follow.</p>${l.some(n => n.fresh) ? `<button data-read="${at}">Mark all as read</button>` : ''}${held.map(h => `<div class="note"><b>${h.state === 'review' ? 'Your post is hidden while we check it' : 'Your post was removed'}</b><br>"${esc(h.words)}"<br><small>Reported for: ${esc(why(h.reasons))}. </small>${h.state === 'removed' && !h.appealed ? `<br><br><button data-appeal="${h.id}">Ask for another review</button>` : h.state === 'removed' ? '<br><small>This decision is final.</small>' : ''}<br><button data-del="${h.id}">Delete it</button></div>`).join('')}<h2 class="vh">Conversations</h2>${l.map(n => `<article class="row">${n.last ? av(n.last, '', n.look) : petal('trials', 'av')}<div><h3><a href="/community/?t=${esc(n.id)}${n.fresh&&Number.isSafeInteger(n.active)?'#at-'+n.active:''}">${esc(n.title)}</a></h3>${n.words ? `<p>${esc(n.words)}</p>` : ''}<div class="meta">${n.fresh ? `<span class="chip hl">${n.fresh} new</span>` : ''}<span>${n.last ? `${esc(n.last)} replied` : 'No replies yet'}</span><span>${ago(n.active)}</span>${n.mine ? '<span>You started this</span>' : ''}</div></div></article>`).join('') || empty('Nothing here yet', 'When you post, reply or follow, the conversation appears here.', '<a class="btn go" href="/community/">Browse conversations</a>')}`; accountInbox(); return 'Notifications'; },
  guidelines: () => swap('/'),
  edit() { if (!me) return V.join(); $('#rail').innerHTML = ''; const mineLook = me.look >= 0 ? me.look : lookOf(me.name); M.innerHTML = PROFILE(mineLook); return 'Edit profile'; },
  privacy() {
    const account = me ? `<a href="/community/?u=${encodeURIComponent(me.name)}">Open your profile</a>` : '<a href="/community/signin">Sign in to manage your profile</a>';
    const sections = [
      ['public', 'Who can see what I post?', `<p>Anyone with a link can read discussions, replies and public profiles without signing in. Your username appears alongside your posts. Your profile can show your recent contributions, when you joined, and any role or bio you add.</p>
      <p>Choose a username you don’t use elsewhere. Leave out full names, dates of birth, hospital numbers and contact details. Even a combination of a small town, a clinic and an appointment date can identify someone.</p>
      <p>We ask search engines not to index the forum. That cannot prevent screenshots, copies or links shared outside Eva.</p>`],
      ['account', 'What information does Eva collect?', `<p>You can read without an account. To join, choose a username. Email sign-in is optional. Your address stays private. We don’t ask for your legal name, phone number or date of birth. Your profile details are optional.</p>
      <p>Eva stores your account, posts and replies, plus your reactions, follows, reports and muted accounts. These help us display conversations, update your inbox and moderate the forum. Following a discussion lets Eva track which replies are new for you.</p>
      <p>Health information you choose to share in a post is public. Don’t paste reports, prescriptions or someone else’s medical history into a discussion.</p>`],
      ['moderation', 'Who reviews posts and reports?', `<p>EvaSupport is the forum moderator account. We use automated tools to read public discussions and publish some EvaSupport replies. Posts are public even before a moderator sees them.</p>
      <p>Reviewers can see reported posts and the reasons given. The author can see the reason in their inbox, but not who reported them. Three reports can hide a post pending review. A report about private details can prompt earlier removal.</p>
      <p>We may remove posts or close accounts for safety or legal reasons. The forum isn’t monitored continuously. For an emergency in Australia, call <a href="tel:000">000</a>.</p>`],
      ['report', 'How do I report exposed personal details?', `<p>Open the post or reply, select the three dots, then choose <strong>Report</strong>. Select the option for private details. You can report exposed personal details without signing in.</p>
      <p>If it’s your own post, use <strong>Edit</strong> or <strong>Delete</strong> in the same menu. Avoid repeating the details in a reply or quoting the post.</p>`],
      ['device', 'What stays on my device?', `<p>This browser remembers your sign-in session, text size and colour settings. Drafts are stored in the current tab. Signing out clears your sign-in and forum drafts. On a shared device, sign out before leaving.</p>
      <p>A red dot beside the reply count means there are replies you haven’t seen in this browser. The forum stores time stamps for discussions you open, without copying titles or messages into the read list. Dots cover the last seven days. Older entries are cleared the next time you open a discussion.</p>
      <button type="button" id="clearReads">Clear forum read markers</button><p id="readsStatus" role="status"></p>
      <p>The forum stores a hash of your sign-in key. When you link your email, the account service also stores an encrypted copy of that key to sign you in. Without a link, save your key privately. Get a new one from your profile while signed in.</p>
      <p>Eva stores your email, selected trial IDs, notification choices and linked username until you remove them. Verified email opens existing active alerts for that address. Codes expire after ten minutes and email sessions last up to a day in this tab. Your forum session can last longer. Sign out on shared devices.</p>
      <p>Community email reminders use a protected forum session to check for unread activity. Manage or stop emails, unlink your profile or delete the email account in Notifications. Deleting a forum profile alone leaves trial subscriptions in place.</p>`],
      ['counts', 'How are visits counted?', `<p>Eva counts forum visits, discussion opens and moves to the trial finder or a study page. We use these totals to understand which parts of Eva people use. Your tab remembers which actions it counted until 30 minutes of inactivity.</p>
      <p>The counter sends an event code without your post, username, study ID, page link or health answers. It skips counting when your browser sends Global Privacy Control or Do Not Track. Like other web requests, the connection can expose technical details such as your IP address to the service provider.</p>`],
      ['providers', 'Which services handle my information?', `<p>GitHub Pages serves the website. Cloudflare runs the community service that handles accounts and discussions. Eva uses GitHub Actions to publish moderator replies and an OpenAI-hosted service for accounts, alerts and visit counts. Resend delivers sign-in codes and emails. Automated moderation can process public posts using OpenAI services.</p>
      <p>These services may process data outside Australia. We haven’t confirmed every processing location. See the privacy notices for <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a>, <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> and <a href="https://openai.com/policies/privacy-policy/">OpenAI</a>.</p>`],
      ['control', 'How do I access, correct or delete my data?', `<p>${account}. Choose <strong>Download my data</strong> to save a copy of your forum data as a JSON file. Store the file somewhere private. Choose <strong>Edit profile</strong> to change your role or bio.</p>
      <p>Use the three dots on your own contribution to edit or delete it. Deleting a discussion you started removes your text and your own replies there. Other people’s replies can remain.</p>
      <p>To leave, open your profile and choose <strong>Delete account</strong>. This permanently removes your account, posts and replies from the forum. Download your data first if you want a copy.</p>`],
      ['retention', 'How long is information kept?', `<p>Posts can stay public until you delete them, close your account or a moderator removes them. Backup copies may remain for up to 30 days. Eva keeps a hash of retired usernames to prevent reuse.</p>
      <p>Removing something from Eva can’t remove copies other people have already made or shared.</p>`],
      ['concerns', 'Where can I raise a privacy concern?', `<p>For exposed personal information, <a href="#report">report the post directly</a>. Don’t publish a complaint containing your health or contact details on the forum.</p>
      <p>The Office of the Australian Information Commissioner explains <a href="https://www.oaic.gov.au/privacy/privacy-complaints">how to make a privacy complaint</a> and when it may be able to help.</p>`]
    ];
    M.innerHTML = `<article class="privacyPage"><div class="crumb"><a href="/community/">Community forum</a></div>
      <h1>Forum privacy</h1><p class="m">Updated 25 December 2026</p>
      <p><strong>This is a public forum.</strong> Anyone can read your posts. Use a nickname and share only what you’re comfortable making public.</p>
      <nav id="faq" aria-label="Privacy questions" tabindex="-1"><h2>Frequently asked questions</h2>
      ${sections.map(([id, q]) => `<a href="#${id}">${q}<span aria-hidden="true">↓</span></a>`).join('')}</nav>
      ${sections.map(([id, q, body]) => `<section><h2 id="${id}" tabindex="-1">${q}</h2>${body}<a class="faqBack" href="#faq">Back to questions ↑</a></section>`).join('')}
    </article>`;
    $('#clearReads').onclick = () => { clearReads(); $('#readsStatus').textContent = 'Read markers cleared. Recent replies will show as unread.'; };
    return 'Forum privacy';
  },
  comfort() { const c = document.documentElement.classList, seg = (n, t, o, v) => `<fieldset class="seg s3"><legend>${t}</legend>${o.map(([k, l]) => `<label><input type="radio" name="${n}" value="${k}"${k === v ? ' checked' : ''}>${l}</label>`).join('')}</fieldset>`; let t = ''; try { t = localStorage.getItem('eva-theme') || ''; } catch {} M.innerHTML = `<h1>Reading comfort</h1><p class="m">Saved on this device.</p><form id="cf">${seg('size', 'Text size', [['', 'Standard'], ['l', 'Large'], ['xl', 'Larger']], c.contains('size-xl') ? 'xl' : c.contains('size-l') ? 'l' : '')}${seg('theme', 'Colours', [['', 'Light'], ['dark', 'Dark']], t === 'dark' ? t : '')}</form><div class="card"><h2>How it looks</h2><p>Share what helped you. Leave treatment decisions to each person and their care team.</p></div>`; return 'Reading comfort'; },
  spaces: home,
  saved: () => swap('/'),
  decisions: () => swap('/'), help: () => swap('/'), words: () => swap('/'), questions: () => swap('/'),
  home, conversations: () => feed(''), search: () => feed(''),
  async review() { const l = await call('review'); $('#rail').innerHTML = `<section><h2>Our guidelines</h2><ul>${RULES.map(r => `<li>${r[0]}</li>`).join('')}</ul></section>`; M.innerHTML = `<h1>Review queue</h1><p class="m">Does each post follow our guidelines? Three votes decide. You won't see posts you reported.</p><h2 class="vh">Posts to review</h2>${l.map(p => `<article class="card rq"><div class="meta"><span class="chip hl">${esc(why(p.reasons))}</span>${p.appealed ? '<span class="chip">Second review</span>' : ''}<span>${p.parent ? 'Reply' : 'Post'} in ${esc(space(p.space).name)} · ${ago(p.created)}</span></div>${p.title ? `<h3>${esc(p.title)}</h3>` : ''}<div class="body">${esc(p.body)}</div>${p.thread ? `<div class="quo">In reply to <b>${esc(p.thread)}</b><br>${esc(p.thread_body)}</div>` : ''}<div class="acts"><button data-vote="${p.id}" data-keep="1">Keep it up</button><button data-vote="${p.id}">Take it down</button><span class="m">${p.votes} of 3 votes in</span></div></article>`).join('') || empty('All caught up', 'There is nothing to review right now.')}`; mountSupportQueue(); return 'Review queue'; }
};
async function profile(n) {
  const p = await call('member/' + n);
  const started = p.posts.filter(x => !x.parent).length;
  const filters = [['all', 'All', p.posts.length], ['started', 'Started', started], ['replies', 'Replies', p.posts.length - started]];
  const owner = p.mine && me;
  M.innerHTML = `<section class="memberHead">
    <div class="memberIntro">${av(p.name, 'l', p.look)}
      <div><h1>${esc(p.name)}</h1>
        ${p.host ? '<p>Automated host</p>' : p.role ? `<p>${esc(p.role)}</p>` : ''}
        <small>Joined ${new Date(p.created).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}</small>
      </div>
      ${owner ? '<div class="memberActions"><a class="btn" href="/community/edit">Edit profile</a><button aria-expanded="false" aria-controls="memberSettings" id="settingsToggle">Settings</button></div>' : ''}
    </div>
    ${p.bio ? `<div class="body">${esc(p.bio)}</div>` : ''}
    ${p.spaces.length || p.thanks ? `<div class="memberTopics">
      ${p.spaces.map(x => `<a href="/community/s/${x}">${petal(x)}${esc(space(x).name)}</a>`).join('')}
      ${p.thanks ? `<span>${ic('star')}${p.thanks} helpful ${p.thanks === 1 ? 'vote' : 'votes'}</span>` : ''}
    </div>` : ''}
    ${owner ? `<section id="memberSettings" hidden>
      ${lines([...(me.reviewer ? [['/review', 'shield', 'Review queue', info.queue ? plural(info.queue, 'post') + ' waiting for your vote' : 'Nothing waiting']] : []), ['/comfort', 'eye', 'Reading comfort', 'Text size and dark mode']])}
      <h2>Account and sign-in</h2>
      <p class="m">Lost your key? Get a new one here while you are signed in.</p>
      <p><a href="/community/inbox">Email sign-in and notifications</a></p><div class="acts"><button data-newkey>Get a new sign-in key</button><button data-export>Download my data</button><button data-out>Sign out everywhere</button></div>
      <button class="txt" data-leave>Delete account</button>
    </section>` : ''}
  </section>
  <section class="memberFeed"><h2>Recent activity</h2>
    ${p.posts.length ? `<div class="memberFilters" role="group" aria-label="Filter recent activity">
      ${filters.map(([key,label,count]) => `<button data-kind="${key}" aria-pressed="${key === 'all'}">${label} <span>${count}</span></button>`).join('')}
    </div>` : ''}
    <div id="memberPosts" aria-live="polite"></div>
  </section>
  ${me && !p.mine ? `<div class="acts far"><button data-mute="${esc(p.name)}">${p.muted ? 'Unmute' : 'Mute'} ${esc(p.name)}</button><small>${p.muted ? "You won't see their posts." : 'Hides their posts from you. They are not told.'}</small></div>` : ''}`;
  if (owner) $('#settingsToggle').onclick = e => {
    const panel = $('#memberSettings');
    panel.hidden = !panel.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
  };
  function activity(kind) {
    const items = p.posts.filter(x => kind === 'all' || (x.parent ? 'replies' : 'started') === kind);
    $('#memberPosts').innerHTML = items.map(x => `<article>
      <div class="memberMeta"><span>${x.parent ? ic('reply') + 'Replied' : ic('list') + 'Started'}</span><small>${ago(x.created)}</small></div>
      <h3><a href="/community/?t=${x.thread_id}${x.parent ? '#r-' + x.id : ''}">${esc(x.thread)}</a></h3>
      ${x.body ? `<p>${esc(x.body)}</p>` : ''}
    </article>`).join('') || `<p class="m">${kind === 'all' ? 'Nothing posted yet.' : kind === 'started' ? 'No conversations started recently.' : 'No recent replies.'}</p>`;
  }
  const buttons = M.querySelectorAll('.memberFilters button');
  for (const button of buttons) button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    activity(button.dataset.kind);
  };
  activity('all');
  V.mine = p; return p.name;
}
async function refresh() { const r = await call('me'); me = r.me; info = r; const x = here(); chrome(x, x.startsWith('/s/') ? x.slice(3) : cur && x.startsWith('/t/') ? cur.space : ''); }
let last = '';
const spots = {}, keep = () => { spots[currentRoute()] = scrollY; }; history.scrollRestoration = 'manual';
async function route(first) {
  const prev = last;
  if (/^\/(join|signin)$/.test(here())) { if (/^\/(t\/|new)/.test(last)) back = last;
    if(first===true&&typeof history.state?.draftRoute==='string'&&/^\/(?:new(?:\?|$)|t\/[a-f0-9-]{36}#reply$)/.test(history.state.draftRoute))back=history.state.draftRoute;
    if(back&&here()==='/join')history.replaceState({draftRoute:back},''); } else { pend = null; back = ''; } last = currentRoute();
  $('#toast').classList.remove('on');
  const n = ++seq, x = here(), [, a, b] = x.split('/'); cur = null;
  stopStudyResize?.(); stopStudyResize = null;
  if (first !== true) refresh().catch(() => {}); chrome(x, a === 's' ? b : ''); $('#rail').innerHTML = '';
  document.body.classList.toggle('directory', !a || a === 'spaces' || a === 'home');
  const promo=$('#evaFooter .closing'); if(promo)promo.hidden=['join','signin','new','inbox'].includes(a)
  const own = Object.hasOwn(V, a); if (!own || a === 'inbox') M.innerHTML = '<div class="sk"></div>'.repeat(4);
  let t = ''; try { t = a === 't' ? await thread(b) : a === 'u' ? await profile(b) : own && a !== 'mine' ? await V[a]() : a === 's' && !space(b).id || a && a !== 's' ? (M.innerHTML = empty('Page not found', 'It may have moved.', '<a class="btn go" href="/community/">Go home</a>', 'h1'), '') : a === 's' ? await feed(b) : await home(); }
  catch (e) {
    if (n !== seq) return;
    if (a === 't' && [404,410].includes(e.status)) M.innerHTML = empty('Conversation unavailable', 'It may have been removed.', '<a class="btn go" href="/community/">All conversations</a>', 'h1');
    else M.innerHTML = empty('Sorry', esc(e.message), '<button class="go" data-retry>Try again</button> <a class="btn" href="/community/">Go home</a>', 'h1'); }
  if (n !== seq) return; document.title = (typeof t === 'string' && t ? t + ' · ' : '') + 'Eva community';
  const fragment = location.hash.slice(1);
  const matches = cur && /^[a-f0-9]{8}$/.test(fragment) ? cur.replies.filter(r => r.id.startsWith(fragment)) : [];
  const el = fragment && document.getElementById(matches.length === 1 ? 'r-' + matches[0].id : fragment);
  revealReply(el);
  if (el && el.classList.contains('rep')) el.classList.add('linkedReply'); if (el?.id === 'reply') (el.querySelector('textarea') || el).focus({ preventScroll: true }); el ? el.scrollIntoView({ block: el.classList.contains('rep') || a === 'privacy' ? 'start' : 'center' })  : scrollTo(0, first === 'back' ? spots[currentRoute()] || 0 : 0); if (first !== true && el?.id !== 'reply') ((first === 'back' && prev && $(`main a[href="${B}${CSS.escape(prev).replace(/\\/g, '')}"]`)) || M).focus({ preventScroll: true });
}
const ask = (h, p, btns) => new Promise(ok => { const d = $('#dlg'); d.innerHTML = `<h2 id="dh">${h}</h2><p>${p}</p>${btns}<button class="txt" data-x="" autofocus>Cancel</button>`; d.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { ok(b.dataset.x); d.close(); } }; d.oncancel = () => ok(''); d.showModal(); });

document.addEventListener('submit', async e => {
  const f = e.target; if (f.method === 'dialog') return; e.preventDefault(); const d = Object.fromEntries(new FormData(f)), k = f.dataset.f;
  if (f.id === 'kf') return; if (f.id === 'find') { if (!d.q.trim()) return; draft.set('search', { q: d.q.trim() }); return go('/search'); }
  const b = f.querySelector('.go') || f.querySelector('button'), er = f.querySelector('.err'); if (b.getAttribute('aria-disabled') === 'true') return; busy(b, true); er && (er.textContent = ''); const areas = [...f.querySelectorAll('textarea,input:not([type=radio],[type=checkbox])')].filter(x => !x.readOnly); areas.forEach(x => x.readOnly = true);
  let undo = () => {};
  try {
    if (['posts','studyQuestion','replies'].includes(k)&&!me){
      const reply=k==='replies'
      const name=reply?cur.id:k==='posts'?'new':'study:'+f.dataset.study
      const data=reply?{body:d.body,quote:$('#qt [data-q]')?.dataset.q}:d
      if(!draft.set(name,data))throw Error('Allow storage in this tab to keep your draft while you sign in.')
      last=currentRoute()+(reply?'#reply':'')
      joinFor=reply?'Sign in to reply':'Sign in to post'
      return go('/join')
    }
    if(k==='studyQuestion'){
      const id=f.dataset.study,question=d.body.trim()
      if(!validStudy(id)||question.length<10)throw Error('Please write at least 10 characters.')
      if(!f.isConnected)return
      const first=question.replace(/\s+/g,' ')
      const long=first.length>110
      const title=(long?first.slice(0,108).replace(/\s+\S*$/,'')+'…':first)+' ['+id+']'
      const r=await call('posts',{space:'trials',title,body:long?question:''})
      draft.set('study:'+id)
      forumMetric('q')
      if(!f.isConnected)return toast('Your question is up.')
      f.reset()
      f.querySelector('textarea').value=''
      note=question
      return swap('/t/'+r.id)
    }
    if (k === 'join') {
      const {linkEmail,...fields}=d
      const r=await call('join',{...fields,agree:!!d.agree})
      if(linkEmail&&accessToken()){
        try {
          const result=await accountAPI('link',{name:r.name,key:r.key})
          saved.set(result.session)
          await refresh()
          if(me?.name===r.name){
            const dest=back;back='';await finish()
            return swap(dest||'/inbox')
          }
        }catch{}
        showKey('Save your forum key',r)
        $('#keyStatus').textContent='Your profile was created but email sign-in needs another check. Save this key and open Notifications to check the link.'
        return
      }
      return showKey(`Welcome, ${esc(r.name)}`, r); }
    if (k === 'signin') { await call(k, d); await refresh();
      if(accessToken()&&me&&!me.reviewer&&confirm('Link this forum profile to your verified email? Eva will save an encrypted copy of the forum key for future sign-ins.')){
        try{
          const state=await accountAPI('state')
          if(!state.name)saved.set((await accountAPI('link',{name:me.name,key:d.key})).session)
        }catch{toast('Signed in with your key. Check the email link in Notifications.')}
      }
       await finish(); const b = back; back = ''; return swap(b || (accessToken()?'/inbox':'/')); }
    if (k === 'posts') { draft.set('new'); undo = () => draft.set('new', d); const r = await call(k, d); if (!f.isConnected) return toast('Your post is up.'); note = d.title + '\n' + d.body; return go('/t/' + r.id); }
    if (k === 'replies') { const id = cur.id, q = $('#qt [data-q]')?.dataset.q; draft.set(id); undo = () => { if (!draft.get(id).body) draft.set(id, { body: d.body, quote: q }); }; const r = await call(k, { body: d.body, parent: id, quote: q }); if(linkedTrial(cur))forumMetric('y'); undo = () => {}; f.reset(); if (!f.isConnected) { toast('Your reply is up.'); if (cur?.id === id && !$('#reply textarea')?.value) await thread(id); return; } try { await thread(id); } catch { return toast('Your reply is up. Refresh the page to see it.'); } revealReply(document.getElementById('r-' + r.id)); if (Safety.card(d.body)) { document.getElementById('r-' + r.id).insertAdjacentHTML('beforebegin', Safety.card(d.body)); $('.safe').scrollIntoView({ block: 'center' }); $('.safe').focus({ preventScroll: true }); } else { focusPost(r.id); toast('Your reply is up.'); } return; }
    if (k === 'edit') { const id = cur.id; await call(k, { post: f.dataset.id, body: d.body }); draft.set('e' + f.dataset.id); if (!f.isConnected) return toast('Saved.'); note = d.body; await thread(id); focusPost(f.dataset.id); return toast('Saved.'); }
    if (k === 'profile') { await call(k, d); draft.set('profile'); await refresh(); await go('/u/' + encodeURIComponent(me.name)); toast('Saved.'); }
  } catch (x) { undo(); er && f.isConnected ? er.textContent = x.message : toast(x.message); } finally { busy(b, false); areas.forEach(x => x.readOnly = false); }
});
let st; document.addEventListener('input', e => {
  const f = e.target.form;
  if(f?.dataset.f==='studyQuestion')draft.set('study:'+f.dataset.study,{body:e.target.value})
  if (f?.id === 'np') {
    const saved = draft.set('new', Object.fromEntries(new FormData(f)));
    const status = $('#kept-draft');
    const notice = saved ? 'Draft saved in this tab.' : 'Draft unavailable if you leave this page.';
    if (status.textContent !== notice) status.textContent = notice;
    if (e.target.id === 'nt') {
      clearTimeout(st);
      const title = e.target, q = title.value.trim(), sim = $('#sim');
      sim.replaceChildren();
      if (me && q.length >= title.minLength) st = setTimeout(async () => {
        if (!title.isConnected) return;
        const results = await call('similar', { q }).catch(() => []);
        if (!sim.isConnected || title.value.trim() !== q || !results.length) return;
        sim.innerHTML = `<section><h2>Similar conversations</h2><ul>${results.map(x => `<li><a href="/community/?t=${x.id}">${esc(x.title)}</a> <small>${plural(x.replies, 'reply')}</small></li>`).join('')}</ul></section>`;
      }, 350);
    }
  }
  if (e.target.id === 'un') { clearTimeout(st); const v = e.target.value.trim(); $('#uf').textContent = ''; if (v.length > 2 && e.target.validity.valid) st = setTimeout(async () => { const r = await call('name?q=' + encodeURIComponent(v)).catch(() => 0); if (r && $('#un')?.value.trim() === v) $('#uf').textContent = r.free ? 'That name is free.' : 'That name is taken. Try another.'; }, 350); }
  if (f?.dataset.f === 'profile') draft.set('profile', Object.fromEntries(new FormData(f)));
  if (f?.id === 'cf') { const c = document.documentElement.classList, v = new FormData(f), z = v.get('size'), t = v.get('theme'); c.remove('size-l', 'size-xl'); if (z) c.add('size-' + z); c.toggle('dark', t === 'dark'); try { localStorage.setItem('eva-size', z); localStorage.setItem('eva-theme', t); } catch {} }
  if (e.target.name === 'body' && f) { const n = 4000 - e.target.value.length, o = f.querySelector('.left'); if (o) o.textContent = n < 500 ? `${n} characters left.` : ''; if (f.dataset.f === 'edit') draft.set('e' + f.dataset.id, { body: e.target.value }); }
  if (f?.id === 'reply') draft.set(cur.id, e.target.value.trim() ? { body: e.target.value, quote: $('#qt [data-q]')?.dataset.q } : undefined);
});
document.addEventListener('click', async e => {
  for (const x of document.querySelectorAll('.more[open]')) if (!x.contains(e.target)) x.open = false;
  const a = e.target.closest('a');
  if (a?.getAttribute('href')?.startsWith('#r-')) revealReply(document.getElementById(a.hash.slice(1)));
  if (a && !a.target && a.origin === location.origin && (a.pathname + '/').startsWith(B + '/') && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button) { if (a.getAttribute('href')[0] === '#') return; e.preventDefault();
    if (a.pathname === B + '/new' && here() === '/new' && $('#np')) {
      const title = $('#nt');
      (title.value.trim() ? $('#np textarea') : title).focus();
      return;
    }
    if (!me && cur && a.closest('#reply')) {
      last = here() + '#reply';
      if (a.pathname === B + '/join') joinFor = 'Join to reply';
    }
    return go((a.pathname.slice(B.length) || '/') + a.search + a.hash); }
  const b = e.target.closest('button'); if (!b) return; if (b.closest('.more')) { b.closest('.more').open = false; b.closest('.more').firstElementChild.focus(); } if (b.getAttribute('aria-disabled') === 'true') return; const d = b.dataset, need = () => { if (me) return 1; const w = d.quote && cur?.replies.find(x => x.id === d.quote); joinFor = w ? `Join to reply to ${w.name}` : (d.quote || 'write' in d) ? 'Join to reply' : d.react ? 'Join to support this post' : ''; go('/join'); return 0; };
  const at = seq, gone = m => at !== seq && (m && toast(m), true);
  try {
    if (d.link) {
      await navigator.clipboard.writeText(location.origin + shortPath(cur.id) + (d.link === 'thread' ? '' : replyHash(d.link)));
      return toast('Link copied.');
    }
    if (d.react) { if (!me) pend = { post: d.id, kind: d.react }; if (!need()) return; busy(b, true); const r = await call('react', { post: d.id, kind: d.react }).finally(() => busy(b, false)); b.setAttribute('aria-pressed', r.on); b.querySelector('span').textContent = r.count || ''; if (!cur) return; const x = d.id === cur.id ? cur : cur.replies.find(y => y.id === d.id); if (!x) return; if (d.react === 'helped') { x.helped = r.count; x.i_helped = r.on; } else { x.hugs = r.count; x.i_with = r.on; } }
    else if (d.quote) { quote(d.quote); const t = $('#reply textarea'); draft.set(cur.id, t.value.trim() ? { body: t.value, quote: d.quote } : undefined); t.focus(); $('#reply').scrollIntoView({ block: 'nearest' }); }
    else if ('unquote' in d) { quote(''); draft.set(cur.id, { body: $('#reply textarea').value }); $(`[data-quote="${d.unquote}"]`)?.focus({ preventScroll: true }); }
    else if ('write' in d) { const t = $('#reply textarea'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); }
    else if ('jump' in d) focusPost($('.fresh').id.slice(2));
    else if ('latest' in d) focusPost(cur.replies.at(-1).id);
    else if ('retry' in d) location.reload();
    else if ('follow' in d) { busy(b, true); const r = await call('follow', { post: cur.id }).finally(() => busy(b, false)); b.setAttribute('aria-pressed', r.following); b.querySelector('span').textContent = r.following ? 'Following' : 'Follow'; toast(r.following ? "You'll see new replies in your inbox." : 'You stopped following this.'); }
    else if (d.report) { if (!me) { const y = await ask('Report this post', 'Anyone can flag private details. For anything else, join first.', '<div class="opts"><button data-x="tip">It shows private details</button><button data-x="join">Something else</button></div>'); if (y === 'join') go('/join'); if (y === 'tip') { await call('tip', { post: d.report }); toast('Thank you. We will check it.'); } return; } const y = await ask('What\'s wrong with this post?', 'The person who wrote it won\'t know who reported it.', `<div class="opts">${Object.entries(REASON).map(([k, t]) => `<button data-x="${k}">${t}</button>`).join('')}</div>`); if (!y) return; if (y === 'danger') { if (await ask('If someone is in danger now, call 000', "Members can't respond to emergencies, so this doesn't send a report. A kind reply can help. You can point them to Lifeline on 13 11 14, day and night.", '<div class="acts"><a class="btn go" href="tel:000">Call 000</a><button data-x="y">Reply with support</button></div>')) { if (d.report !== cur.id) quote(d.report); $('#reply textarea').focus(); } return; } const r = await call('report', { post: d.report, reason: y }); if (gone('Thank you. Your report is counted.')) return; if (r.hidden) d.report === cur.id ? await go('/') : await thread(cur.id).then(() => $('#rh').focus()); toast(r.hidden ? 'Thank you. The post is hidden while we check it.' : r.cleared ? 'We already checked this post and kept it. Your report is noted.' : 'Thank you. Your report is counted.'); }
    else if (d.edit) { const p = d.edit === cur.id ? cur : cur.replies.find(x => x.id === d.edit), box = b.closest('article'), old = box.querySelector('.body') || box.querySelector('.by'); box.querySelector('.trialAction')?.remove(); box.querySelector('.acts').remove(); const h = `<form data-f="edit" data-id="${p.id}"><br><label>Edit your post<textarea name="body" maxlength="4000">${esc(draft.get('e' + p.id).body ?? p.body)}</textarea></label><p class="err" role="alert"></p><div class="acts"><button class="go">Save</button><button type="button" data-cancel>Cancel</button></div></form>`; if (old.className === 'body') old.outerHTML = h; else old.insertAdjacentHTML('afterend', h); box.querySelector('textarea').focus(); }
    else if ('cancel' in d) { const x = b.closest('form').dataset.id; draft.set('e' + x); await thread(cur.id); focusPost(x); }
    else if (d.del) { const top = d.del === cur?.id; if (!await ask('Delete this post?', top && cur.replies.length ? "This removes your post, your name and your own replies here. Other people's replies stay. It can't be undone." : "It can't be undone.", '<button class="go" data-x="y">Delete</button>')) return; await call('delete', { post: d.del }); if (gone('Deleted.')) return; if (top) await go('/'); else if (cur) { await thread(cur.id); $('#rh').focus(); } else { await V.inbox(); M.focus(); } toast('Deleted.'); }
    else if (d.vote) { if (!await ask(d.keep ? 'Vote to keep this post?' : 'Vote to take this post down?', 'You can\'t change your vote afterwards.', `<button class="go" data-x="y">${d.keep ? 'Keep it up' : 'Take it down'}</button>`)) return; const r = await call('vote', { post: d.vote, keep: !!d.keep }); await refresh(); if (gone('Your vote is in.')) return; await V.review(); M.focus(); toast(r.state === 'review' ? 'Your vote is in.' : r.state === 'live' ? 'Decided: the post is back up.' : 'Decided: the post is down.'); }
    else if (d.dl) { save('eva-community-key.txt', `Eva community\nUsername: ${d.dl}\nSign-in key: ${$('#key').value}\n`); }
    else if ('newkey' in d) { if (!await ask('Get a new sign-in key?', 'Your old key and any email link will stop working. Save the new key, then unlink and reconnect your profile in Notifications.', '<button class="go" data-x="y">Get a new key</button>')) return; showKey('Your new key', await call('newkey', {})); }
    else if (d.appeal) { if (!await ask('Ask for another review?', 'We will check your post again. You can ask once.', '<button class="go" data-x="y">Ask for another review</button>')) return; await call('appeal', { post: d.appeal }); if (gone('We will take another look.')) return; await V.inbox(); M.focus(); toast('We will take another look.'); }
    else if (d.read) { await call('read', { at: +d.read }); await refresh(); if (gone()) return; await V.inbox(); M.focus(); toast('All marked as read.'); }
    else if ('export' in d) save('eva-community-data.json', JSON.stringify(await call('export'), null, 2));
    else if (d.show) { const i = $('#sk'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'text' ? 'Hide key' : 'Show key'; }
    else if (d.mute) { const r = await call('mute', { name: d.mute }); if (gone(r.muted ? 'Muted.' : 'Unmuted.')) return; await profile(encodeURIComponent(d.mute)); $('[data-mute]').focus(); toast(r.muted ? 'Muted.' : 'Unmuted.'); }
    else if ('copy' in d) {
      const key = $('#key'), status = $('#keyStatus');
      try {
        await navigator.clipboard.writeText(key.value);
        status.textContent = 'Copied. Save it somewhere private before continuing.';
      } catch {
        key.focus(); key.select();
        status.textContent = 'Key selected. Choose Copy or use Download key.';
      }
    }
    else if ('out' in d) { if (!await ask('Sign out on every device?', 'Use your linked email or private key to return.', '<button class="go" data-x="y">Sign out</button>')) return; await endEmail(); await call('signout', {}); forget(); await refresh(); await go('/'); }
    else if ('leave' in d) { if (!await ask('Delete your account?', "This deletes your profile, your posts and your replies. Other people's replies stay. It can't be undone.", '<button class="go" data-x="y">Delete everything</button>')) return; if(accessToken()&&(await accountAPI('state')).name===me.name)await accountAPI('unlink');await call('leave', {}); await endEmail(); forget(); await refresh(); await go('/'); toast('Your account is deleted.'); }
  } catch (x) { toast(x.message); }
});
document.addEventListener('keydown', e => { const m = e.key === 'Escape' && $('.more[open]'); if (m) { m.open = false; m.firstElementChild.focus(); } });
addEventListener('popstate', () => { if (currentRoute() !== last) route('back'); });
// Phone lines, word meanings and the rules must still show when our own service is down.
// The public landing page and thread only need space labels. Never assume
// a signed-in identity. All other routes use the live account metadata.
async function openForum() {
  evaCount('v');
  const guest = API && !saved.get() && (here() === '/' || here() === '/new' || /^\/t\//.test(here()));
  if (guest) {
    info.spaces = [["new", "Newly diagnosed", "First weeks, first questions"], ["trials", "Clinical trials", "Finding, joining and asking about studies"], ["treatment", "Treatment and side effects", "Chemo, surgery, radiation, hormones"], ["spread", "Cancer that has spread", "Living with metastatic breast cancer"], ["after", "Life after treatment", "Work, body, fear of it coming back"], ["carers", "Family and carers", "For the people alongside"], ["daily", "Money, travel and daily life", "The practical side"]].map(([id,name,about]) => ({id,name,about}));
    info.roles = ['', 'Living with breast cancer', 'Finished treatment', 'Family or carer', 'Waiting for results'];
  } else {
    await refresh();
  }
  if (!seq) await route(true);
  if (guest && seq === 1) {
    afterPaint(seq, () => send('me').then(data => { if (seq === 1 && !data.me) info = data; }).catch(() => {}));
  }
}
openForum().finally(() => pending.clear()).catch(e => { chrome(here(), ''); const x = here().slice(1); if (x === 'privacy') V[x](); else M.innerHTML = empty('Sorry', esc(e.message), '<button class="go" data-retry>Try again</button>', 'h1'); });

// Says what is missing beside the field, in our own words, instead of the browser's bubble.
const NEED = { space: 'Choose a category so the right people see this.', title: 'Give it a title of at least 10 characters.', body: 'Write a few words first.', name: 'Choose a username of 3 to 24 letters, numbers, hyphens or underscores.', agree: 'Please tick the box to join.', key: 'Enter your sign-in key.', q: 'Write a question first.' };
document.addEventListener('invalid', e => {
  const t = e.target; e.preventDefault(); if (t.getAttribute('aria-invalid')) return;
  const p = document.createElement('p'); p.className = 'fe'; p.id = 'fe-' + t.name; p.textContent = NEED[t.name] || 'Please fill this in.'; (t.closest('label') || t).after(p);
  t.setAttribute('aria-invalid', 'true'); t.setAttribute('aria-errormessage', p.id); if (t === t.form.querySelector(':invalid')) t.focus();
}, true);
for (const k of ['input', 'change']) document.addEventListener(k, e => { const t = e.target; if (t.getAttribute?.('aria-invalid') && t.validity.valid) { t.removeAttribute('aria-invalid'); document.getElementById('fe-' + t.name)?.remove(); } });
document.addEventListener('click', e => { const a = e.target.closest?.('[data-carry]'); if (a && me) draft.set('new', { ...draft.get('new'), title: a.dataset.carry }); }, true);

// Match the homepage shortcut without loading the registry or the trial finder.
try {
  const ids = JSON.parse(localStorage.getItem('eva.registry.bookmarks.1') || '[]');
  if (ids.some(id => /^NCT\d{8}$/.test(id))) {
    $('#evaFooter .closing h2').textContent = 'Pick up where you left off';
    $('#evaFooter .closing p').textContent = 'Your saved trials are on this browser.';
    $('#evaFooter .myTrialsLink').hidden = false;
    $('#evaFooter .closing .quizLink:not(.myTrialsLink)').hidden = true;
  }
} catch { /* Storage is optional. */ }
